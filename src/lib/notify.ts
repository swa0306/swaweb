import "server-only";
import { SITE_URL } from "./utils";
import { adminClient } from "./supabase/admin";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Branded, escaped HTML email shell. */
function shell(title: string, bodyHtml: string, cta?: { label: string; href: string }) {
  return `<!doctype html><html><body style="margin:0;background:#050608;font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#fff">
  <div style="max-width:560px;margin:0 auto;padding:32px 20px">
    <div style="font-size:13px;letter-spacing:.18em;color:#247BFF;font-weight:700">SWARUP PATIL</div>
    <div style="margin-top:14px;padding:28px;border:1px solid rgba(255,255,255,.12);border-radius:20px;background:#0A0D14">
      <h1 style="margin:0 0 14px;font-size:21px;line-height:1.3">${esc(title)}</h1>
      <div style="font-size:15px;line-height:1.65;color:#C7CCD6">${bodyHtml}</div>
      ${cta ? `<a href="${cta.href}" style="display:inline-block;margin-top:22px;padding:12px 22px;border-radius:999px;background:#247BFF;color:#fff;text-decoration:none;font-weight:600">${esc(cta.label)}</a>` : ""}
    </div>
    <div style="margin-top:18px;font-size:12px;color:#7C8494">AI &amp; Software Developer · Maharashtra, India</div>
  </div></body></html>`;
}

export async function sendEmail(opts: { to: string; subject: string; title: string; html: string; cta?: { label: string; href: string }; replyTo?: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn(`[email skipped — RESEND_API_KEY not set] to=${opts.to} subject="${opts.subject}"`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "Swarup Patil <onboarding@resend.dev>",
        to: [opts.to],
        subject: opts.subject,
        html: shell(opts.title, opts.html, opts.cta),
        ...(opts.replyTo ? { reply_to: opts.replyTo } : {}),
      }),
    });
    if (!res.ok) console.error("[email failed]", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("[email error]", e);
    return false;
  }
}

/** Optional: WhatsApp Business Cloud API alert to the OWNER. No-ops when not configured. */
export async function sendOwnerWhatsApp(text: string) {
  const token = process.env.WHATSAPP_CLOUD_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const to = (process.env.OWNER_WHATSAPP_TO || "").replace(/\D/g, "");
  if (!token || !phoneId || !to) return false;
  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body: text.slice(0, 900) } }),
    });
    if (!res.ok) console.error("[whatsapp failed]", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("[whatsapp error]", e);
    return false;
  }
}

type NotifType = "new_enquiry" | "client_message" | "proposal_accepted" | "proposal_rejected" | "proposal_modification" | "project_update";

/** Creates the in-app notification AND emails (+ optional WhatsApp) the owner. */
export async function notifyOwner(n: { type: NotifType; title: string; body?: string; enquiryId?: string; link?: string }) {
  const sb = adminClient();
  const link = n.link ?? (n.enquiryId ? `/admin/leads/${n.enquiryId}` : "/admin/notifications");
  if (sb) {
    await sb.from("notifications").insert({ type: n.type, title: n.title, body: n.body ?? null, link, enquiry_id: n.enquiryId ?? null });
  }
  const to = process.env.OWNER_EMAIL;
  await Promise.allSettled([
    to
      ? sendEmail({ to, subject: n.title, title: n.title, html: `<p>${esc(n.body ?? "")}</p>`, cta: { label: "Open dashboard", href: `${SITE_URL}${link}` } })
      : Promise.resolve(false),
    sendOwnerWhatsApp(`${n.title}${n.body ? `\n${n.body}` : ""}\n${SITE_URL}${link}`),
  ]);
}

export const trackingUrl = (token: string) => `${SITE_URL}/track/${token}`;
export { esc };
