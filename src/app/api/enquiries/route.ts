import { NextResponse } from "next/server";
import { randomBytes, randomInt } from "node:crypto";
import { adminClient } from "@/lib/supabase/admin";
import { clientIp, rateLimit, sha256 } from "@/lib/rate-limit";
import { enquirySchema, fileMetaSchema, safeFileName, validateMeta, type FileMeta } from "@/lib/validators";
import { notifyOwner, sendEmail, trackingUrl, esc } from "@/lib/notify";
import { ownerWaLink } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ID_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no look-alikes (0/O, 1/I)
const publicId = () => "ENQ-" + Array.from({ length: 6 }, () => ID_CHARS[randomInt(ID_CHARS.length)]).join("");
const fail = (error: string, status: number, extra?: Record<string, unknown>) => NextResponse.json({ ok: false, error, ...extra }, { status });

/**
 * Logs the REAL database error to the server terminal and, outside production only,
 * returns a plain-English diagnosis so setup mistakes are easy to spot.
 */
function dbFail(stage: string, e: { code?: string; message?: string; details?: string; hint?: string }) {
  console.error(`[enquiry:${stage}] code=${e.code} message=${e.message} details=${e.details ?? ""} hint=${e.hint ?? ""}`);
  const text = `${e.code ?? ""} ${e.message ?? ""}`.toLowerCase();
  let detail = `Database error (${e.code ?? "no code"}): ${e.message ?? "unknown"}`;
  if (e.code === "PGRST205" || e.code === "42P01" || text.includes("does not exist") || text.includes("schema cache")) {
    detail = "The database tables don't exist yet. Run supabase/migrations/0001_schema.sql and then 0002_rls_storage.sql in the Supabase SQL Editor.";
  } else if (text.includes("invalid api key") || text.includes("jwt") || text.includes("fetch failed")) {
    detail = "Supabase rejected the connection. Check NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local (no quotes or spaces), then restart npm run dev.";
  } else if (e.code === "42501" || text.includes("row-level security") || text.includes("permission denied")) {
    detail = "Supabase blocked the write. SUPABASE_SERVICE_ROLE_KEY is most likely the anon/public key — it must be the service_role (secret) key.";
  } else if (e.code === "23514" || e.code === "23502") {
    detail = `A database rule rejected the data: ${e.message}`;
  }
  return fail("Could not save your enquiry. Please try again.", 500, process.env.NODE_ENV !== "production" ? { detail } : {});
}

export async function POST(req: Request) {
  const sb = adminClient();
  if (!sb) return fail("The enquiry system is not configured yet. Please contact me on WhatsApp or email.", 503);

  // 1 ── cheap request-level defences ────────────────────────────────────────
  // Files no longer travel through this route (they upload straight to storage), so the body is text-only.
  if (Number(req.headers.get("content-length") ?? 0) > 64 * 1024) return fail("Request too large.", 413);
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return fail("Bad origin.", 403);

  const ip = clientIp(req.headers);
  const rl = rateLimit(`enq:${ip}`, 4, 60 * 60 * 1000);
  if (!rl.ok) return fail("Too many submissions from your network. Please try again later.", 429, { retryAfter: rl.retryAfter });

  let form: FormData;
  try { form = await req.formData(); } catch { return fail("Invalid form data.", 400); }

  // 2 ── bot traps: honeypot + minimum fill time ────────────────────────────
  // The trap field has a deliberately meaningless name so browser/password-manager autofill never fills it
  // (the old name "website" could be autofilled, which silently dropped real enquiries).
  if (String(form.get("hp_k3v9") ?? "") !== "") return NextResponse.json({ ok: true, publicId: "ENQ-OK", trackingUrl: "/", uploads: [] }); // silently drop bots
  const elapsed = Date.now() - Number(form.get("t") ?? 0);
  if (!Number.isFinite(elapsed) || elapsed < 4000) return fail("Please take a moment to review your details, then submit again.", 400);

  // 3 ── server-side validation ─────────────────────────────────────────────
  const parsed = enquirySchema.safeParse({
    name: form.get("name"), email: form.get("email"), whatsapp: form.get("whatsapp"),
    category: form.get("category"), description: form.get("description"),
    budget: form.get("budget"), deadline: form.get("deadline"),
  });
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    parsed.error.issues.forEach((i) => { fields[String(i.path[0])] ??= i.message; });
    return fail("Please fix the highlighted fields.", 422, { fields });
  }
  const input = parsed.data;

  // Declared file metadata only — the bytes are uploaded by the browser straight to storage, then verified in /finalize.
  let fileMeta: FileMeta[] = [];
  try {
    const parsedMeta = fileMetaSchema.safeParse(JSON.parse(String(form.get("files_meta") || "[]")));
    if (!parsedMeta.success) return fail("You can attach up to 5 files, 5 MB each.", 422);
    fileMeta = parsedMeta.data;
  } catch { return fail("Invalid file list.", 422); }
  for (const m of fileMeta) { const err = validateMeta(m); if (err) return fail(err, 422); }

  // 4 ── abuse / duplicate protection backed by the database ────────────────
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const contentHash = sha256(`${input.email}|${input.category}|${input.description.toLowerCase().replace(/\s+/g, " ")}`);

  const { data: dup } = await sb.from("project_enquiries").select("public_id").eq("content_hash", contentHash).gte("created_at", since).limit(1);
  if (dup?.length) return fail(`This enquiry was already received (${dup[0].public_id}). Check your email for the tracking link.`, 409);

  const { count } = await sb.from("project_enquiries").select("id", { count: "exact", head: true }).eq("email", input.email).gte("created_at", since);
  if ((count ?? 0) >= 3) return fail("You've reached the daily limit of enquiries for this email. I'll get back to you soon!", 429);

  // 5 ── persist ────────────────────────────────────────────────────────────
  const { data: client, error: cErr } = await sb
    .from("clients").upsert({ name: input.name, email: input.email, whatsapp: input.whatsapp }, { onConflict: "email" }).select("id").single();
  if (cErr) return dbFail("client", cErr);

  const token = randomBytes(32).toString("base64url");
  let enquiry: { id: string; public_id: string } | null = null;
  for (let attempt = 0; attempt < 5 && !enquiry; attempt++) {
    const { data, error } = await sb.from("project_enquiries").insert({
      public_id: publicId(), tracking_token: token, client_id: client.id,
      name: input.name, email: input.email, whatsapp: input.whatsapp, category: input.category,
      description: input.description, budget: input.budget, deadline: input.deadline,
      content_hash: contentHash, ip_hash: sha256(ip + (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").slice(-8)),
    }).select("id, public_id").single();
    if (!error) enquiry = data;
    else if (error.code !== "23505") return dbFail("enquiry", error);
  }
  if (!enquiry) return fail("Could not generate an enquiry ID. Please try again.", 500);

  // 6 ── private file storage: issue one-time signed upload URLs ──────────────
  // The browser uploads straight to Supabase (no Vercel 4.5 MB body limit). Entries start as verified:false and
  // are only shown to the owner after /api/enquiries/finalize has downloaded and checked the real file bytes.
  const attachments: { index: number; name: string; path: string; size: number; type: string; verified: boolean }[] = [];
  const uploads: { index: number; path: string; token: string }[] = [];
  for (const [index, m] of fileMeta.entries()) {
    const path = `${enquiry.id}/${randomBytes(6).toString("hex")}-${safeFileName(m.name)}`;
    const { data: signed, error } = await sb.storage.from("enquiry-files").createSignedUploadUrl(path);
    if (error || !signed) { console.error("[enquiry:signed-upload]", error?.message); continue; }
    attachments.push({ index, name: m.name, path, size: m.size, type: m.type, verified: false });
    uploads.push({ index, path, token: signed.token });
  }
  if (attachments.length) await sb.from("project_enquiries").update({ attachments }).eq("id", enquiry.id);

  // 7 ── notifications (never block the response on these failing) ─────────
  const link = trackingUrl(token);
  await Promise.allSettled([
    notifyOwner({
      type: "new_enquiry", enquiryId: enquiry.id,
      title: `New enquiry ${enquiry.public_id}: ${input.category}`,
      body: `${input.name} · ${input.budget} · ${input.deadline}\n${input.description.slice(0, 220)}${uploads.length ? `\n📎 ${uploads.length} attachment(s) uploading — visible on the lead page in a few seconds` : ""}`,
    }),
    sendEmail({
      to: input.email, subject: `We received your enquiry ${enquiry.public_id}`, title: "Your project enquiry is in ✅",
      html: `<p>Hi ${esc(input.name)},</p><p>Thanks for reaching out about a <b>${esc(input.category)}</b> project. Your enquiry <b>${enquiry.public_id}</b> is now <b>awaiting review</b>. I'll respond as soon as I can.</p><p>Use your private tracking link to follow progress, review proposals and message me. Keep it safe — anyone with the link can view this enquiry.</p>`,
      cta: { label: "Track my enquiry", href: link },
    }),
  ]);

  return NextResponse.json({
    ok: true, publicId: enquiry.public_id, trackingUrl: link, token, uploads, requestedFiles: fileMeta.length,
    whatsapp: ownerWaLink(`Hi Swarup, I just submitted enquiry ${enquiry.public_id} on your website.`),
  });
}
