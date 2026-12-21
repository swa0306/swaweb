"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { createSessionClient, requireOwner } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { sendEmail, trackingUrl, esc } from "@/lib/notify";
import { ENQUIRY_STATUSES, PROJECT_LABEL } from "@/lib/types";
import { PROFILE_FIELDS, TABLES, type FieldDef } from "@/lib/admin-schema";
import { lines, slugify, formatDate, formatMoney } from "@/lib/utils";
import { safeFileName, sniffOk } from "@/lib/validators";
import {
  defaultCertifications, defaultEducation, defaultExperiences, defaultProjects, defaultServices, defaultSkills,
} from "@/lib/defaults";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const uuid = (fd: FormData, k = "id") => {
  const v = str(fd, k);
  if (!/^[0-9a-f-]{36}$/i.test(v)) throw new Error("Invalid id");
  return v;
};

/* ───────────────────────────── auth ───────────────────────────── */

export async function login(_prev: { error?: string } | undefined, fd: FormData): Promise<{ error?: string }> {
  const ip = clientIp(await headers());
  if (!rateLimit(`login:${ip}`, 8, 15 * 60 * 1000).ok) return { error: "Too many attempts. Try again in a few minutes." };
  const email = str(fd, "email"), password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  const sb = await createSessionClient();
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "Invalid email or password." };

  const { data: p } = await sb.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (p?.role !== "owner") {
    await sb.auth.signOut();
    return { error: "This account is not authorised for the dashboard." };
  }
  const next = str(fd, "next");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout() {
  const sb = await createSessionClient();
  await sb.auth.signOut();
  redirect("/admin/login");
}

/* ───────────────────────────── helpers ───────────────────────────── */

async function clientInfo(enquiryId: string) {
  const sb = adminClient();
  if (!sb) return null;
  const { data } = await sb.from("project_enquiries").select("id, public_id, name, email, tracking_token").eq("id", enquiryId).single();
  return data;
}

async function emailClient(enquiryId: string, subject: string, title: string, html: string, cta = "Open my tracker") {
  const c = await clientInfo(enquiryId);
  if (!c) return;
  await sendEmail({ to: c.email, subject, title, html, cta: { label: cta, href: trackingUrl(c.tracking_token) } });
}

async function uploadPublic(sb: Awaited<ReturnType<typeof createSessionClient>>, file: File, folder: string, allowPdf: boolean) {
  const okTypes = ["image/jpeg", "image/png", "image/webp", ...(allowPdf ? ["application/pdf"] : [])];
  if (!okTypes.includes(file.type) || file.size > 8 * 1024 * 1024 || !(await sniffOk(file))) {
    throw new Error(`Upload rejected: use ${allowPdf ? "PDF/JPG/PNG/WEBP" : "JPG/PNG/WEBP"} up to 8 MB.`);
  }
  const path = `${folder}/${Date.now()}-${randomBytes(3).toString("hex")}-${safeFileName(file.name)}`;
  const { error } = await sb.storage.from("public-assets").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return sb.storage.from("public-assets").getPublicUrl(path).data.publicUrl;
}

function httpsOrNull(v: string) {
  if (!v) return null;
  try { const u = new URL(v); if (u.protocol === "https:") return u.toString(); } catch { /* fallthrough */ }
  throw new Error(`"${v}" must be a valid https:// link.`);
}

async function readFields(sb: Awaited<ReturnType<typeof createSessionClient>>, fields: FieldDef[], fd: FormData, folder: string) {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    const raw = str(fd, f.name);
    switch (f.type) {
      case "bool": out[f.name] = fd.get(f.name) === "on"; break;
      case "number": out[f.name] = Number.isFinite(parseInt(raw, 10)) ? parseInt(raw, 10) : 0; break;
      case "list": out[f.name] = lines(raw); break;
      case "url": out[f.name] = httpsOrNull(raw); break;
      case "image": {
        const file = fd.get(`${f.name}__file`);
        out[f.name] = file instanceof File && file.size > 0 ? await uploadPublic(sb, file, folder, f.name === "resume_url") : raw || null;
        break;
      }
      default:
        if (f.required && !raw) throw new Error(`${f.label} is required.`);
        out[f.name] = raw || null;
    }
  }
  return out;
}

/* ───────────────────────────── leads ───────────────────────────── */

export async function setEnquiryStatus(fd: FormData) {
  const { sb } = await requireOwner();
  const id = uuid(fd), status = str(fd, "status");
  if (!(ENQUIRY_STATUSES as readonly string[]).includes(status)) throw new Error("Invalid status");
  await sb.from("project_enquiries").update({ status }).eq("id", id);
  if (status === "accepted_for_discussion") {
    await emailClient(id, "Your enquiry has been accepted for discussion", "Good news! 🎉", "<p>I've reviewed your enquiry and I'd like to discuss it with you. I'll reach out shortly with next steps — feel free to message me from your tracker.</p>");
  } else if (status === "rejected") {
    await emailClient(id, "Update on your enquiry", "Update on your enquiry", "<p>Thank you for considering me. Unfortunately I'm unable to take this project on right now. I really appreciate your interest and wish you every success.</p>");
  }
  revalidatePath("/admin", "layout");
}

export async function requestInfo(fd: FormData) {
  const { sb } = await requireOwner();
  const id = uuid(fd), text = str(fd, "text");
  if (text.length < 3) throw new Error("Write what information you need.");
  await sb.from("project_enquiries").update({ status: "info_requested", info_request: text }).eq("id", id);
  await sb.from("messages").insert({ enquiry_id: id, sender: "owner", body: text.slice(0, 3000) });
  await emailClient(id, "A few more details needed for your project", "I need a bit more information", `<p style="white-space:pre-wrap">${esc(text)}</p><p>Please reply from your tracker.</p>`, "Reply in tracker");
  revalidatePath(`/admin/leads/${id}`);
}

export async function scheduleDiscussion(fd: FormData) {
  const { sb } = await requireOwner();
  const id = uuid(fd), when = str(fd, "when"), note = str(fd, "note");
  const d = new Date(`${when}:00+05:30`); // dashboard time is entered in IST
  if (!when || Number.isNaN(d.getTime())) throw new Error("Pick a valid date and time.");
  await sb.from("project_enquiries").update({ status: "discussion_scheduled", discussion_at: d.toISOString() }).eq("id", id);
  if (note) await sb.from("messages").insert({ enquiry_id: id, sender: "owner", body: note.slice(0, 3000) });
  await emailClient(id, "Discussion scheduled for your project", "Let's talk! 📅", `<p>I've scheduled a discussion for <b>${formatDate(d, true)} IST</b>.</p>${note ? `<p style="white-space:pre-wrap">${esc(note)}</p>` : ""}`);
  revalidatePath(`/admin/leads/${id}`);
}

export async function ownerMessage(fd: FormData) {
  const { sb } = await requireOwner();
  const id = uuid(fd), body = str(fd, "body");
  if (!body) return;
  await sb.from("messages").insert({ enquiry_id: id, sender: "owner", body: body.slice(0, 3000) });
  await emailClient(id, "New message about your project", "You have a new message", `<p style="white-space:pre-wrap">${esc(body.slice(0, 600))}</p>`, "Read & reply");
  revalidatePath(`/admin/leads/${id}`);
}

export async function saveNotes(fd: FormData) {
  const { sb } = await requireOwner();
  const id = uuid(fd);
  await sb.from("project_enquiries").update({ owner_notes: str(fd, "notes").slice(0, 5000) || null }).eq("id", id);
  revalidatePath(`/admin/leads/${id}`);
}

/* ───────────────────────────── proposals ───────────────────────────── */

export async function createProposal(fd: FormData) {
  const { sb } = await requireOwner();
  const enquiryId = uuid(fd, "enquiry_id");
  const { data: e } = await sb.from("project_enquiries").select("category, description, name").eq("id", enquiryId).single();
  const { data: last } = await sb.from("proposals").select("version").eq("enquiry_id", enquiryId).order("version", { ascending: false }).limit(1);
  const { data, error } = await sb.from("proposals").insert({
    enquiry_id: enquiryId, version: (last?.[0]?.version ?? 0) + 1,
    title: `${e?.category ?? "Project"} for ${e?.name ?? "client"}`, description: e?.description?.slice(0, 1200) ?? null,
  }).select("id").single();
  if (error) throw new Error(error.message);
  redirect(`/admin/proposals/${data.id}`);
}

function parseMilestones(text: string) {
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
    const [title, amount, due] = l.split("|").map((x) => x.trim());
    const n = Number(String(amount ?? "").replace(/[^\d.]/g, ""));
    return { title: title || "Milestone", amount: amount && Number.isFinite(n) ? n : 0, due: /^\d{4}-\d{2}-\d{2}$/.test(due ?? "") ? due : "" };
  });
}

export async function saveProposal(fd: FormData) {
  const { sb } = await requireOwner();
  const id = uuid(fd);
  const cost = str(fd, "cost");
  const title = str(fd, "title");
  if (!title) throw new Error("Title is required.");
  const { error } = await sb.from("proposals").update({
    title, description: str(fd, "description") || null, scope: str(fd, "scope") || null,
    deliverables: str(fd, "deliverables").split(/\r?\n/).map((x) => x.trim()).filter(Boolean),
    cost: cost ? Number(cost) : null, currency: (str(fd, "currency") || "INR").toUpperCase().slice(0, 3),
    est_completion: str(fd, "est_completion") || null, milestones: parseMilestones(str(fd, "milestones")),
    terms: str(fd, "terms") || null,
  }).eq("id", id).in("status", ["draft", "modification_requested", "withdrawn"]);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/proposals/${id}`);
}

export async function sendProposal(fd: FormData) {
  const { sb } = await requireOwner();
  const id = uuid(fd);
  const { data: p } = await sb.from("proposals").select("*").eq("id", id).single();
  if (!p) throw new Error("Proposal not found");
  if (!p.cost || !p.est_completion) throw new Error("Add an estimated cost and completion date before sending.");
  // previous live versions are superseded
  await sb.from("proposals").update({ status: "withdrawn" }).eq("enquiry_id", p.enquiry_id).neq("id", id).in("status", ["sent", "modification_requested"]);
  await sb.from("proposals").update({ status: "sent", sent_at: new Date().toISOString(), responded_at: null, client_response_note: null }).eq("id", id);
  await sb.from("project_enquiries").update({ status: "proposal_sent" }).eq("id", p.enquiry_id);
  await emailClient(p.enquiry_id, `Project proposal: ${p.title}`, "Your proposal is ready 📄",
    `<p><b>${esc(p.title)}</b></p><p>Estimated cost: <b>${formatMoney(p.cost, p.currency)}</b><br>Estimated completion: <b>${formatDate(p.est_completion)}</b></p><p>Review the full scope, deliverables and payment milestones, then accept, request changes or decline — all from your tracker.</p>`, "Review proposal");
  revalidatePath("/admin", "layout");
  redirect(`/admin/leads/${p.enquiry_id}`);
}

export async function withdrawProposal(fd: FormData) {
  const { sb } = await requireOwner();
  const id = uuid(fd);
  await sb.from("proposals").update({ status: "withdrawn" }).eq("id", id).in("status", ["sent", "modification_requested"]);
  revalidatePath("/admin/proposals");
  revalidatePath(`/admin/proposals/${id}`);
}

export async function deleteProposal(fd: FormData) {
  const { sb } = await requireOwner();
  await sb.from("proposals").delete().eq("id", uuid(fd)).eq("status", "draft");
  revalidatePath("/admin/proposals");
  redirect("/admin/proposals");
}

/* ───────────────────────────── projects ───────────────────────────── */

export async function updateProject(fd: FormData) {
  const { sb } = await requireOwner();
  const id = uuid(fd);
  const status = str(fd, "status");
  if (!Object.keys(PROJECT_LABEL).includes(status)) throw new Error("Invalid status");
  const progress = Math.max(0, Math.min(100, parseInt(str(fd, "progress"), 10) || 0));
  const { data: before } = await sb.from("projects_management").select("status, progress, enquiry_id, title").eq("id", id).single();
  await sb.from("projects_management").update({ status, progress, deadline: str(fd, "deadline") || null, notes: str(fd, "notes") || null }).eq("id", id);
  if (before && (before.status !== status || before.progress !== progress)) {
    await emailClient(before.enquiry_id, `Project update: ${before.title}`, "Project update",
      `<p><b>${esc(before.title)}</b> is now <b>${PROJECT_LABEL[status]}</b> — ${progress}% complete.</p>`, "View progress");
  }
  revalidatePath("/admin/projects");
}

export async function addMilestone(fd: FormData) {
  const { sb } = await requireOwner();
  const project_id = uuid(fd, "project_id"), title = str(fd, "title");
  if (!title) return;
  const amount = str(fd, "amount");
  await sb.from("project_milestones").insert({ project_id, title, amount: amount ? Number(amount) : null, due_date: str(fd, "due") || null, sort_order: Date.now() % 1_000_000 });
  revalidatePath("/admin/projects");
}

export async function setMilestoneStatus(fd: FormData) {
  const { sb } = await requireOwner();
  const status = str(fd, "status");
  if (!["pending", "in_progress", "done"].includes(status)) throw new Error("Invalid status");
  await sb.from("project_milestones").update({ status }).eq("id", uuid(fd));
  revalidatePath("/admin/projects");
}

export async function deleteMilestone(fd: FormData) {
  const { sb } = await requireOwner();
  await sb.from("project_milestones").delete().eq("id", uuid(fd));
  revalidatePath("/admin/projects");
}

/* ───────────────────────────── portfolio CMS ───────────────────────────── */

export async function saveProfile(fd: FormData) {
  const { sb, user } = await requireOwner();
  const values = await readFields(sb, PROFILE_FIELDS, fd, "profile");
  for (const k of ["email", "secondary_email"]) {
    const v = values[k] as string | null;
    if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) throw new Error(`"${v}" is not a valid email address.`);
  }
  if (values.whatsapp) values.whatsapp = String(values.whatsapp).replace(/\D/g, "");
  const { error } = await sb.from("profiles").upsert({ id: user.id, role: "owner", ...values });
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  revalidatePath("/admin/portfolio");
}

export async function saveRow(fd: FormData) {
  const { sb } = await requireOwner();
  const table = str(fd, "table");
  const def = TABLES[table];
  if (!def) throw new Error("Unknown table");
  const values = await readFields(sb, def.fields, fd, table);
  if (table === "projects") {
    values.slug = slugify(String(values.slug || values.name || ""));
    if (!values.slug) throw new Error("Project needs a name.");
  }
  const id = str(fd, "id");
  const { error } = id
    ? await sb.from(table).update(values).eq("id", uuid(fd))
    : await sb.from(table).insert(values);
  if (error) throw new Error(error.code === "23505" ? "That entry already exists (duplicate slug or name)." : error.message);
  revalidatePath("/", "layout");
  revalidatePath(`/admin/portfolio`);
}

export async function deleteRow(fd: FormData) {
  const { sb } = await requireOwner();
  const table = str(fd, "table");
  if (!TABLES[table]) throw new Error("Unknown table");
  await sb.from(table).delete().eq("id", uuid(fd));
  revalidatePath("/", "layout");
  revalidatePath("/admin/portfolio");
}

/** One-click import of the starter content for any EMPTY portfolio table. */
export async function importStarter() {
  const { sb } = await requireOwner();
  const strip = <T extends { id?: string }>(rows: T[]) => rows.map(({ id: _id, ...r }) => r);
  const seeds: Record<string, unknown[]> = {
    skills: strip(defaultSkills), projects: strip(defaultProjects), services: strip(defaultServices),
    experiences: strip(defaultExperiences), education: strip(defaultEducation), certifications: strip(defaultCertifications),
  };
  for (const [table, rows] of Object.entries(seeds)) {
    const { count } = await sb.from(table).select("id", { count: "exact", head: true });
    if (!count) await sb.from(table).insert(rows);
  }
  revalidatePath("/", "layout");
  revalidatePath("/admin/portfolio");
}

/* ───────────────────────────── availability & notifications ───────────────────────────── */

export async function saveAvailability(fd: FormData) {
  const { sb } = await requireOwner();
  const { error } = await sb.from("availability_settings").upsert({
    id: 1,
    open_to_projects: fd.get("open_to_projects") === "on",
    freelance: fd.get("freelance") === "on", collaborations: fd.get("collaborations") === "on",
    remote: fd.get("remote") === "on", international: fd.get("international") === "on",
    unavailable_message: str(fd, "unavailable_message").slice(0, 400) || "I am not taking on new projects right now.",
  });
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  revalidatePath("/admin/availability");
}

export async function markRead(fd: FormData) {
  const { sb } = await requireOwner();
  await sb.from("notifications").update({ is_read: true }).eq("id", uuid(fd));
  revalidatePath("/admin", "layout");
}

export async function markAllRead() {
  const { sb } = await requireOwner();
  await sb.from("notifications").update({ is_read: true }).eq("is_read", false);
  revalidatePath("/admin", "layout");
}
