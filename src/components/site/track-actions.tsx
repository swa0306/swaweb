"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, Loader2, Pencil, Send, X } from "lucide-react";

async function post(token: string, payload: unknown) {
  const res = await fetch(`/api/track/${token}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok && json.ok, error: (json.error as string) ?? "Something went wrong." };
}

export function MessageBox({ token }: { token: string }) {
  const router = useRouter();
  const [text, setText] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  async function send(e: React.FormEvent) {
    e.preventDefault(); if (!text.trim()) return;
    setBusy(true); setErr("");
    const r = await post(token, { type: "message", body: text });
    setBusy(false);
    if (r.ok) { setText(""); router.refresh(); } else setErr(r.error);
  }
  return (
    <form onSubmit={send} className="mt-4 space-y-2">
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={2000} className="input resize-none" placeholder="Write a message to Swarup…" aria-label="Message" />
      {err && <p role="alert" className="flex items-center gap-1 text-xs text-alert"><AlertCircle size={12} />{err}</p>}
      <button disabled={busy || !text.trim()} className="btn-primary btn-sm">{busy ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Send message</button>
    </form>
  );
}

export function ProposalActions({ token, proposalId }: { token: string; proposalId: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<null | "reject" | "modify" | "accept">(null);
  const [note, setNote] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");

  async function submit() {
    if (!mode) return;
    setBusy(true); setErr("");
    const r = await post(token, { type: "proposal", proposalId, action: mode, note });
    setBusy(false);
    if (r.ok) { setMode(null); router.refresh(); } else setErr(r.error);
  }

  return (
    <div className="mt-6">
      {!mode ? (
        <div className="flex flex-wrap gap-3">
          <button onClick={() => setMode("accept")} className="btn-primary"><Check size={16} /> Accept proposal</button>
          <button onClick={() => setMode("modify")} className="btn-ghost"><Pencil size={15} /> Request changes</button>
          <button onClick={() => setMode("reject")} className="btn-danger"><X size={15} /> Decline</button>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <p className="font-semibold">
            {mode === "accept" && "Confirm you accept this proposal and its terms?"}
            {mode === "modify" && "What would you like changed?"}
            {mode === "reject" && "Decline this proposal?"}
          </p>
          {mode === "accept" && <p className="mt-1 text-sm text-muted">The project will be marked <b className="text-white">PROJECT CONFIRMED</b> and we&apos;ll agree the next steps.</p>}
          {mode !== "accept" && <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={2000} className="input mt-3 resize-none" placeholder={mode === "modify" ? "Scope, price, timeline, terms…" : "Optional — tell me why (helps me improve)"} />}
          {err && <p role="alert" className="mt-2 flex items-center gap-1 text-xs text-alert"><AlertCircle size={12} />{err}</p>}
          <div className="mt-4 flex gap-3">
            <button onClick={submit} disabled={busy} className={mode === "reject" ? "btn-danger btn-sm" : "btn-primary btn-sm"}>{busy && <Loader2 size={14} className="animate-spin" />} Confirm</button>
            <button onClick={() => { setMode(null); setErr(""); }} className="btn-ghost btn-sm">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
