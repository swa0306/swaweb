import { NextResponse } from "next/server";
import { adminClient } from "@/lib/supabase/admin";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { MAX_FILE_BYTES, sniffOk } from "@/lib/validators";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TOKEN_RE = /^[A-Za-z0-9_-]{30,64}$/;
const BUCKET = "enquiry-files";
const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

type Attachment = { index?: number; name: string; path: string; size: number; type: string; verified?: boolean };

/**
 * Step 2 of an enquiry with files. The browser has uploaded straight to storage; here the server downloads each
 * file and checks it is really what it claims (size + magic bytes). Valid files become visible to the owner,
 * anything missing or fake is deleted. Safe to call repeatedly.
 */
export async function POST(req: Request) {
  const sb = adminClient();
  if (!sb) return fail("Service unavailable.", 503);

  const origin = req.headers.get("origin"), host = req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return fail("Bad origin.", 403);
  if (!rateLimit(`fin:${clientIp(req.headers)}`, 20, 60 * 60 * 1000).ok) return fail("Too many requests.", 429);

  let token = "";
  try { token = String((await req.json()).token ?? ""); } catch { return fail("Invalid request.", 400); }
  if (!TOKEN_RE.test(token)) return fail("Not found.", 404);

  const { data: enq } = await sb.from("project_enquiries").select("id, attachments").eq("tracking_token", token).maybeSingle();
  if (!enq) return fail("Not found.", 404);

  const list = (Array.isArray(enq.attachments) ? enq.attachments : []) as Attachment[];
  const kept: Attachment[] = [];
  let verified = 0, rejected = 0;

  for (const a of list) {
    if (a.verified !== false) { kept.push(a); continue; } // already verified (or a legacy entry)
    // only paths inside this enquiry's folder are ever touched
    if (!a.path.startsWith(`${enq.id}/`)) { rejected++; continue; }

    const { data: blob, error } = await sb.storage.from(BUCKET).download(a.path);
    if (error || !blob) { rejected++; continue; } // never uploaded → drop the entry

    const file = new File([blob], a.name, { type: a.type });
    if (file.size === 0 || file.size > MAX_FILE_BYTES || !(await sniffOk(file))) {
      await sb.storage.from(BUCKET).remove([a.path]);
      rejected++;
      continue;
    }
    kept.push({ ...a, size: file.size, verified: true });
    verified++;
  }

  await sb.from("project_enquiries").update({ attachments: kept }).eq("id", enq.id);
  return NextResponse.json({ ok: true, verified, rejected });
}
