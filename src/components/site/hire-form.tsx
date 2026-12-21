"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Copy, FileUp, Loader2, MessageCircle, Send, X } from "lucide-react";
import { BUDGETS, CATEGORIES, DEADLINES } from "@/lib/types";
import { cn } from "@/lib/utils";
import { browserClient } from "@/lib/supabase/browser";

const MAX_FILES = 5, MAX_MB = 5;
type Done = { publicId: string; trackingUrl: string; whatsapp: string; uploaded: number; failed: number };
type SignedUpload = { index: number; path: string; token: string };

function Field({ label, error, children, hint }: { label: string; error?: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-white/40">{hint}</p>}
      {error && <p role="alert" className="mt-1.5 flex items-center gap-1 text-xs text-alert"><AlertCircle size={12} /> {error}</p>}
    </div>
  );
}

export function HireForm({ initialService, open, closedMessage }: { initialService?: string; open: boolean; closedMessage: string }) {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [done, setDone] = useState<Done | null>(null);
  const [copied, setCopied] = useState(false);
  const [drag, setDrag] = useState(false);
  const [progress, setProgress] = useState("");
  const started = useRef(Date.now());
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { started.current = Date.now(); }, []);

  const guessCategory = () => {
    const s = (initialService ?? "").toLowerCase();
    if (/android|firebase/.test(s)) return "Android Application";
    if (/web/.test(s)) return "Website Development";
    if (/ai|ml/.test(s)) return "AI/ML Project";
    if (/backend|api/.test(s)) return "Backend Development";
    if (/database|software/.test(s)) return "Custom Software";
    return "";
  };

  function addFiles(list: FileList | File[]) {
    const next = [...files];
    for (const f of Array.from(list)) {
      if (next.length >= MAX_FILES) { setError(`You can attach up to ${MAX_FILES} files.`); break; }
      if (f.size > MAX_MB * 1024 * 1024) { setError(`"${f.name}" is larger than ${MAX_MB} MB.`); continue; }
      if (!next.some((x) => x.name === f.name && x.size === f.size)) next.push(f);
    }
    setFiles(next);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(""); setFields({}); setBusy(true);
    const fd = new FormData(e.currentTarget);
    fd.delete("files");
    fd.set("t", String(started.current));
    // Files are NOT sent to our server (Vercel caps request bodies at 4.5 MB). We send only their metadata,
    // then upload each file straight to storage using a one-time signed link the server returns.
    fd.set("files_meta", JSON.stringify(files.map((f) => ({ name: f.name, size: f.size, type: f.type }))));
    try {
      const res = await fetch("/api/enquiries", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({ ok: false, error: "The server returned an unexpected response. Please try again." }));
      if (!res.ok || !json.ok) { setError((json.error ?? "Something went wrong.") + (json.detail ? ` — ${json.detail}` : "")); setFields(json.fields ?? {}); return; }

      // The enquiry is saved at this point. Upload attachments; a failure here must never lose the enquiry.
      const uploads: SignedUpload[] = json.uploads ?? [];
      let ok = 0;
      if (uploads.length) {
        const sb = browserClient();
        for (const [i, u] of uploads.entries()) {
          setProgress(`Uploading file ${i + 1} of ${uploads.length}…`);
          const file = files[u.index];
          if (!sb || !file) continue;
          const { error: upErr } = await sb.storage.from("enquiry-files").uploadToSignedUrl(u.path, u.token, file, { contentType: file.type });
          if (!upErr) ok++; else console.warn("file upload failed:", upErr.message);
        }
        setProgress("Checking files…");
        await fetch("/api/enquiries/finalize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: json.token }) }).catch(() => null);
      }
      const requested: number = json.requestedFiles ?? 0;
      setDone({ publicId: json.publicId, trackingUrl: json.trackingUrl, whatsapp: json.whatsapp, uploaded: ok, failed: Math.max(0, requested - ok) });
    } catch { setError("Network error — please check your connection and try again."); }
    finally { setBusy(false); setProgress(""); }
  }

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="glass glow-border rounded-[2rem] p-8 text-center sm:p-12">
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.15 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 size={44} />
        </motion.span>
        <h2 className="mt-6 text-3xl font-black">Enquiry submitted!</h2>
        <p className="mx-auto mt-3 max-w-md text-muted">Your request is now <b className="text-white">awaiting review</b>. I&apos;ve emailed you a confirmation with your private tracking link.</p>
        <div className="mx-auto mt-7 max-w-sm rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <p className="text-xs uppercase tracking-widest text-muted">Your enquiry ID</p>
          <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-[#9fd0ff]">{done.publicId}</p>
          {done.uploaded > 0 && <p className="mt-1 text-xs text-muted">{done.uploaded} file(s) attached securely</p>}
        </div>
        {done.failed > 0 && (
          <p role="status" className="mx-auto mt-4 max-w-sm rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-100">
            Your enquiry was saved, but {done.failed} file(s) couldn&apos;t be uploaded. Please send them to me on WhatsApp or by email and mention <b>{done.publicId}</b>.
          </p>
        )}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href={done.trackingUrl.replace(/^https?:\/\/[^/]+/, "")} className="btn-primary">Track my enquiry</Link>
          <button className="btn-ghost" onClick={async () => { await navigator.clipboard.writeText(done.trackingUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
            <Copy size={15} /> {copied ? "Copied!" : "Copy link"}
          </button>
          <a href={done.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-ghost"><MessageCircle size={15} /> WhatsApp me</a>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="glass glow-border space-y-6 rounded-[2rem] p-6 sm:p-10" noValidate>
      {!open && <div role="status" className="rounded-2xl border border-alert/30 bg-alert/10 p-4 text-sm text-white/85"><b className="text-alert">Heads up:</b> {closedMessage}</div>}
      {/* honeypot — invisible to people, irresistible to bots */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Leave this field empty<input name="hp_k3v9" tabIndex={-1} autoComplete="off" data-lpignore="true" data-1p-ignore="true" /></label></div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" error={fields.name}><input name="name" required minLength={2} maxLength={80} autoComplete="name" className="input" placeholder="Jane Doe" /></Field>
        <Field label="Email" error={fields.email}><input name="email" type="email" required autoComplete="email" className="input" placeholder="you@company.com" /></Field>
        <Field label="WhatsApp (with country code)" error={fields.whatsapp} hint="e.g. +1 415 555 0123"><input name="whatsapp" type="tel" required autoComplete="tel" className="input" placeholder="+91 98765 43210" /></Field>
        <Field label="Project category" error={fields.category}>
          <select name="category" required defaultValue={guessCategory()} className="input appearance-none">
            <option value="" disabled>Select a category</option>
            {CATEGORIES.map((c) => <option key={c} value={c} className="bg-ink-2">{c}</option>)}
          </select>
        </Field>
        <Field label="Estimated budget" error={fields.budget}>
          <select name="budget" required defaultValue="" className="input appearance-none">
            <option value="" disabled>Select a range</option>
            {BUDGETS.map((c) => <option key={c} value={c} className="bg-ink-2">{c}</option>)}
          </select>
        </Field>
        <Field label="Expected deadline" error={fields.deadline}>
          <select name="deadline" required defaultValue="" className="input appearance-none">
            <option value="" disabled>Select a timeline</option>
            {DEADLINES.map((c) => <option key={c} value={c} className="bg-ink-2">{c}</option>)}
          </select>
        </Field>
      </div>

      <Field label="Project requirements" error={fields.description} hint="What are you building, who is it for, and what does success look like? (min. 20 characters)">
        <textarea name="description" required minLength={20} maxLength={5000} rows={6} className="input resize-y"
          defaultValue={initialService ? `I'm interested in: ${initialService}.\n\n` : ""} placeholder="Describe your idea, key features, platforms, references…" />
      </Field>

      <div>
        <label className="label">Reference files (optional)</label>
        <div
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()} role="button" tabIndex={0}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
          className={cn("flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition", drag ? "border-brand bg-brand/10" : "border-white/15 hover:border-brand/60 hover:bg-white/[0.03]")}
        >
          <FileUp className="text-[#7cc0ff]" />
          <p className="text-sm"><b>Click to upload</b> or drag &amp; drop</p>
          <p className="text-xs text-white/40">PDF, DOC/DOCX, TXT, JPG, PNG, WEBP · up to {MAX_FILES} files · {MAX_MB} MB each</p>
          <input ref={inputRef} type="file" name="files" hidden multiple accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.webp" onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }} />
        </div>
        <ul className="mt-3 space-y-2">
          <AnimatePresence>
            {files.map((f) => (
              <motion.li key={f.name + f.size} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex items-center justify-between rounded-xl bg-white/[0.05] px-4 py-2.5 text-sm">
                <span className="truncate">{f.name} <span className="text-white/40">· {(f.size / 1024).toFixed(0)} KB</span></span>
                <button type="button" onClick={() => setFiles(files.filter((x) => x !== f))} aria-label={`Remove ${f.name}`} className="ml-3 text-muted hover:text-alert"><X size={16} /></button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>

      {error && <p role="alert" className="flex items-start gap-2 rounded-xl border border-alert/30 bg-alert/10 p-3.5 text-sm text-alert"><AlertCircle size={16} className="mt-0.5 shrink-0" />{error}</p>}

      <button disabled={busy} className="btn-primary w-full !py-4 text-base">
        {busy ? <><Loader2 className="animate-spin" size={18} /> {progress || "Submitting…"}</> : <><Send size={17} /> Submit enquiry</>}
      </button>
      <p className="text-center text-xs text-white/40">Your details are stored securely and only used to respond to this enquiry.</p>
    </form>
  );
}
