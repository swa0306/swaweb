import { NextResponse } from "next/server";
import { adminClient } from "@/lib/supabase/admin";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { messageSchema, proposalResponseSchema } from "@/lib/validators";
import { esc, notifyOwner, sendEmail, trackingUrl } from "@/lib/notify";
import { formatMoney } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TOKEN_RE = /^[A-Za-z0-9_-]{30,64}$/;
const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

type Ctx = { params: Promise<{ token: string }> };

export async function POST(req: Request, { params }: Ctx) {
  const { token } = await params;
  if (!TOKEN_RE.test(token)) return fail("Not found.", 404);
  const sb = adminClient();
  if (!sb) return fail("Service unavailable.", 503);

  const origin = req.headers.get("origin"), host = req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return fail("Bad origin.", 403);
  if (!rateLimit(`trk:${clientIp(req.headers)}:${token.slice(0, 8)}`, 20, 10 * 60 * 1000).ok) return fail("Too many requests. Please wait a few minutes.", 429);

  const { data: enquiry } = await sb.from("project_enquiries").select("id, public_id, name, email, client_id, category, status").eq("tracking_token", token).maybeSingle();
  if (!enquiry) return fail("Not found.", 404);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return fail("Invalid request.", 400); }

  // ── client → owner message ────────────────────────────────────────────────
  if (body.type === "message") {
    const m = messageSchema.safeParse({ body: body.body });
    if (!m.success) return fail("Please enter a message (max 2000 characters).", 422);
    const { count } = await sb.from("messages").select("id", { count: "exact", head: true })
      .eq("enquiry_id", enquiry.id).eq("sender", "client").gte("created_at", new Date(Date.now() - 3600_000).toISOString());
    if ((count ?? 0) >= 15) return fail("Message limit reached for now. Please try again in an hour.", 429);
    await sb.from("messages").insert({ enquiry_id: enquiry.id, sender: "client", body: m.data.body });
    await notifyOwner({ type: "client_message", enquiryId: enquiry.id, title: `New message on ${enquiry.public_id}`, body: `${enquiry.name}: ${m.data.body.slice(0, 240)}` });
    return NextResponse.json({ ok: true });
  }

  // ── client → proposal decision ────────────────────────────────────────────
  if (body.type === "proposal") {
    const r = proposalResponseSchema.safeParse(body);
    if (!r.success || typeof body.proposalId !== "string") return fail("Invalid request.", 422);
    const { action, note } = r.data;
    if (action === "modify" && note.length < 5) return fail("Please describe the changes you'd like.", 422);

    const next = action === "accept" ? "accepted" : action === "reject" ? "rejected" : "modification_requested";
    // The status guard makes this atomic: a proposal can only be answered once while it is "sent".
    const { data: updated } = await sb.from("proposals")
      .update({ status: next, client_response_note: note || null, responded_at: new Date().toISOString() })
      .eq("id", body.proposalId).eq("enquiry_id", enquiry.id).eq("status", "sent")
      .select("*").maybeSingle();
    if (!updated) return fail("This proposal is no longer awaiting a response.", 409);

    if (action === "accept") {
      const { data: project } = await sb.from("projects_management").insert({
        enquiry_id: enquiry.id, proposal_id: updated.id, client_id: enquiry.client_id, title: updated.title,
        status: "confirmed", progress: 0, deadline: updated.est_completion, budget: updated.cost, currency: updated.currency,
        deliverables: updated.deliverables,
      }).select("id").single();
      const ms = Array.isArray(updated.milestones) ? updated.milestones : [];
      if (project && ms.length) {
        await sb.from("project_milestones").insert(ms.map((x: { title?: string; amount?: number; due?: string }, i: number) => ({
          project_id: project.id, title: String(x.title ?? `Milestone ${i + 1}`), amount: x.amount ?? null, due_date: x.due || null, sort_order: i,
        })));
      }
      await sb.from("project_enquiries").update({ status: "converted" }).eq("id", enquiry.id);
    }

    const labels = { accept: "accepted", reject: "rejected", modify: "requested changes to" } as const;
    await Promise.allSettled([
      notifyOwner({
        type: action === "accept" ? "proposal_accepted" : action === "reject" ? "proposal_rejected" : "proposal_modification",
        enquiryId: enquiry.id,
        title: action === "accept" ? `🎉 PROJECT CONFIRMED — ${updated.title}` : `${enquiry.name} ${labels[action]} proposal v${updated.version}`,
        body: `${enquiry.public_id} · ${formatMoney(updated.cost, updated.currency)}${note ? `\n“${note.slice(0, 300)}”` : ""}`,
      }),
      sendEmail({
        to: enquiry.email,
        subject: action === "accept" ? `Project confirmed — ${updated.title}` : `We received your response — ${enquiry.public_id}`,
        title: action === "accept" ? "PROJECT CONFIRMED 🎉" : "Response received",
        html: action === "accept"
          ? `<p>Thank you, ${esc(enquiry.name)}! You accepted <b>${esc(updated.title)}</b> (${formatMoney(updated.cost, updated.currency)}). The project is now confirmed and I'll be in touch about the next steps.</p>`
          : `<p>Thanks ${esc(enquiry.name)} — I've recorded that you ${labels[action]} the proposal <b>${esc(updated.title)}</b>. I'll follow up shortly.</p>`,
        cta: { label: "View my project", href: trackingUrl(token) },
      }),
    ]);
    return NextResponse.json({ ok: true, status: next });
  }

  return fail("Unknown action.", 400);
}
