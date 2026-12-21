import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarClock, FileText, HelpCircle, MessageCircle, Paperclip, Plus, Send, ThumbsDown, ThumbsUp, Search } from "lucide-react";
import { requireOwner } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin";
import { PageHeader, Panel, StatusBadge } from "@/components/admin/ui";
import { createProposal, ownerMessage, requestInfo, saveNotes, scheduleDiscussion, setEnquiryStatus } from "../../../actions";
import { ENQUIRY_LABEL, PROPOSAL_LABEL } from "@/lib/types";
import { cn, formatDate, formatMoney, waLink } from "@/lib/utils";
import { trackingUrl } from "@/lib/notify";

export const metadata = { title: "Lead" };

export default async function LeadDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { sb } = await requireOwner();
  const { data: l } = await sb.from("project_enquiries").select("*").eq("id", id).maybeSingle();
  if (!l) notFound();

  const [{ data: messages }, { data: proposals }, { data: project }] = await Promise.all([
    sb.from("messages").select("*").eq("enquiry_id", id).order("created_at"),
    sb.from("proposals").select("*").eq("enquiry_id", id).order("version", { ascending: false }),
    sb.from("projects_management").select("id, status, progress").eq("enquiry_id", id).maybeSingle(),
  ]);

  // Private files → short-lived signed URLs (owner session only)
  const admin = adminClient();
  const files = await Promise.all(
    // only files the server has verified (real bytes checked) are ever offered; legacy entries have no flag
    ((l.attachments as { name: string; path: string; size: number; verified?: boolean }[]) ?? []).filter((f) => f.verified !== false).map(async (f) => ({
      ...f, url: admin ? (await admin.storage.from("enquiry-files").createSignedUrl(f.path, 600)).data?.signedUrl : undefined,
    })),
  );
  const wa = waLink(l.whatsapp, `Hi ${l.name}, this is Swarup regarding your enquiry ${l.public_id}.`);

  const btn = (status: string, label: string, Icon: typeof ThumbsUp, cls = "btn-ghost") => (
    <form action={setEnquiryStatus}><input type="hidden" name="id" value={l.id} /><input type="hidden" name="status" value={status} />
      <button className={cn(cls, "btn-sm")} disabled={l.status === status}><Icon size={14} /> {label}</button></form>
  );

  return (
    <>
      <Link href="/admin/leads" className="mb-4 inline-block text-sm text-muted hover:text-white">← All leads</Link>
      <PageHeader title={l.name} sub={`${l.public_id} · submitted ${formatDate(l.created_at, true)}`}>
        <div className="flex items-center gap-3"><StatusBadge status={l.status} label={ENQUIRY_LABEL[l.status]} /></div>
      </PageHeader>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Panel title="Enquiry details">
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              {[["Email", <a key="e" href={`mailto:${l.email}`} className="text-[#9fd0ff] hover:underline">{l.email}</a>], ["WhatsApp", <a key="w" href={wa} target="_blank" rel="noopener noreferrer" className="text-[#25D366] hover:underline">{l.whatsapp}</a>],
                ["Category", l.category], ["Budget", l.budget], ["Deadline", l.deadline], ["Tracking link", <a key="t" href={trackingUrl(l.tracking_token)} target="_blank" rel="noopener noreferrer" className="break-all text-xs text-[#9fd0ff] hover:underline">Open client view</a>]].map(([k, v]) => (
                <div key={String(k)}><dt className="text-[11px] uppercase tracking-widest text-muted">{k}</dt><dd className="mt-0.5">{v}</dd></div>))}
            </dl>
            <h3 className="mb-1 mt-6 text-[11px] uppercase tracking-widest text-muted">Requirements</h3>
            <p className="whitespace-pre-wrap rounded-2xl bg-white/[0.04] p-4 text-sm leading-relaxed">{l.description}</p>
            {files.length > 0 && (
              <div className="mt-5"><h3 className="mb-2 text-[11px] uppercase tracking-widest text-muted">Attachments</h3>
                <ul className="space-y-2">{files.map((f) => <li key={f.path}><a href={f.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl bg-white/[0.05] px-4 py-3 text-sm hover:bg-white/10"><Paperclip size={15} className="text-[#7cc0ff]" />{f.name}<span className="ml-auto text-xs text-muted">{(f.size / 1024).toFixed(0)} KB</span></a></li>)}</ul>
                <p className="mt-2 text-xs text-white/40">Links expire after 10 minutes.</p></div>
            )}
          </Panel>

          <Panel title="Messages">
            <ul className="space-y-3">
              {messages?.length ? messages.map((m) => (
                <li key={m.id} className={cn("max-w-[88%] rounded-2xl px-4 py-3 text-sm", m.sender === "owner" ? "ml-auto bg-brand/25" : "bg-white/[0.07]")}>
                  <p className="whitespace-pre-wrap">{m.body}</p><p className="mt-1 text-[10px] text-white/40">{m.sender === "owner" ? "You" : l.name} · {formatDate(m.created_at, true)}</p></li>
              )) : <li className="text-sm text-muted">No messages yet.</li>}
            </ul>
            <form action={ownerMessage} className="mt-4 space-y-2"><input type="hidden" name="id" value={l.id} />
              <textarea name="body" rows={3} required maxLength={3000} className="input resize-none" placeholder="Reply to the client (they get an email + see it in their tracker)…" aria-label="Reply" />
              <button className="btn-primary btn-sm"><Send size={14} /> Send reply</button></form>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Review actions">
            <div className="flex flex-wrap gap-2">
              {btn("under_review", "Mark reviewing", Search)}
              {btn("accepted_for_discussion", "Accept for discussion", ThumbsUp, "btn-primary")}
              {btn("rejected", "Reject", ThumbsDown, "btn-danger")}
              {btn("closed", "Close", Plus)}
            </div>
            <p className="mt-3 text-xs text-white/40">Accepting an enquiry is <b>not</b> a commercial commitment — that only happens when the client accepts a proposal.</p>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm mt-4 w-full"><MessageCircle size={14} className="text-[#25D366]" /> Contact on WhatsApp</a>
          </Panel>

          <Panel title="Request information">
            <form action={requestInfo} className="space-y-2"><input type="hidden" name="id" value={l.id} />
              <textarea name="text" rows={3} required className="input resize-none" placeholder="What do you need to know? e.g. target platforms, existing designs, API access…" aria-label="Information needed" />
              <button className="btn-ghost btn-sm"><HelpCircle size={14} /> Send request</button></form>
          </Panel>

          <Panel title="Schedule a discussion">
            <form action={scheduleDiscussion} className="space-y-2"><input type="hidden" name="id" value={l.id} />
              <label className="label" htmlFor="when">Date &amp; time (IST)</label>
              <input id="when" type="datetime-local" name="when" required className="input" defaultValue={l.discussion_at ? new Date(new Date(l.discussion_at).getTime() + 5.5 * 3600e3).toISOString().slice(0, 16) : ""} />
              <input name="note" className="input" placeholder="Optional note / meeting link" />
              <button className="btn-ghost btn-sm"><CalendarClock size={14} /> Schedule &amp; notify</button></form>
          </Panel>

          <Panel title="Proposals" action={
            <form action={createProposal}><input type="hidden" name="enquiry_id" value={l.id} /><button className="btn-primary btn-sm"><Plus size={14} /> New</button></form>}>
            {proposals?.length ? <ul className="space-y-2">{proposals.map((p) => (
              <li key={p.id}><Link href={`/admin/proposals/${p.id}`} className="flex items-center gap-3 rounded-xl bg-white/[0.05] px-4 py-3 text-sm hover:bg-white/10"><FileText size={15} className="text-[#7cc0ff]" />v{p.version} · {formatMoney(p.cost, p.currency)}<span className="ml-auto"><StatusBadge status={p.status} label={PROPOSAL_LABEL[p.status]} /></span></Link></li>))}</ul>
              : <p className="text-sm text-muted">No proposals yet.</p>}
            {project && <Link href="/admin/projects" className="mt-3 block rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">Project: {project.status.replace("_", " ")} · {project.progress}% →</Link>}
          </Panel>

          <Panel title="Private notes">
            <form action={saveNotes} className="space-y-2"><input type="hidden" name="id" value={l.id} />
              <textarea name="notes" rows={4} defaultValue={l.owner_notes ?? ""} className="input resize-none" placeholder="Only visible to you" aria-label="Private notes" />
              <button className="btn-ghost btn-sm">Save notes</button></form>
          </Panel>
        </div>
      </div>
    </>
  );
}
