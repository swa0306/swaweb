import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CalendarClock, CheckCircle2, CircleDashed, FileText, HelpCircle, MessageCircle } from "lucide-react";
import { adminClient } from "@/lib/supabase/admin";
import { ENQUIRY_LABEL, PROJECT_LABEL, PROPOSAL_LABEL } from "@/lib/types";
import { formatDate, formatMoney, ownerWaLink } from "@/lib/utils";
import { MessageBox, ProposalActions } from "@/components/site/track-actions";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Track your enquiry", robots: { index: false, follow: false } };

const TOKEN_RE = /^[A-Za-z0-9_-]{30,64}$/;
type Milestone = { title?: string; amount?: number; due?: string };

export default async function TrackPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!TOKEN_RE.test(token)) notFound();
  const sb = adminClient();
  if (!sb) notFound();

  const { data: enq } = await sb.from("project_enquiries").select("*").eq("tracking_token", token).maybeSingle();
  if (!enq) notFound();

  const [{ data: proposals }, { data: messages }, { data: project }] = await Promise.all([
    sb.from("proposals").select("*").eq("enquiry_id", enq.id).neq("status", "draft").order("version", { ascending: false }),
    sb.from("messages").select("*").eq("enquiry_id", enq.id).order("created_at"),
    sb.from("projects_management").select("*, project_milestones(*)").eq("enquiry_id", enq.id).maybeSingle(),
  ]);

  const current = proposals?.find((p) => p.status !== "withdrawn");
  const stages = [
    { label: "Enquiry received", done: true },
    { label: "Under review", done: !["new"].includes(enq.status) },
    { label: "Proposal", done: ["proposal_sent", "converted"].includes(enq.status) || Boolean(current) },
    { label: "Confirmed", done: Boolean(project) },
  ];

  return (
    <div className="px-4 pb-24 pt-32 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <header>
          <span className="eyebrow">Enquiry tracker</span>
          <h1 className="font-mono text-4xl font-black tracking-wider">{enq.public_id}</h1>
          <p className="mt-2 text-muted">{enq.category} · submitted {formatDate(enq.created_at)}</p>
        </header>

        {/* progress */}
        <div className="glass glow-border rounded-3xl p-6">
          <ol className="grid grid-cols-4 gap-2">
            {stages.map((s, i) => (
              <li key={s.label} className="text-center">
                <span className={cn("mx-auto grid h-10 w-10 place-items-center rounded-full border", s.done ? "border-brand bg-brand text-white shadow-glow-sm" : "border-white/15 text-white/30")}>
                  {s.done ? <CheckCircle2 size={19} /> : <CircleDashed size={19} />}
                </span>
                <p className={cn("mt-2 text-[11px] leading-tight sm:text-xs", s.done ? "text-white" : "text-white/40")}>{s.label}</p>
                {i < 3 && <span className="sr-only">then</span>}
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="badge bg-brand/15 text-[#9fd0ff]">Enquiry: {ENQUIRY_LABEL[enq.status]}</span>
            {current && <span className="badge bg-white/10 text-white/80">Proposal: {PROPOSAL_LABEL[current.status]}</span>}
            {project && <span className="badge bg-emerald-500/15 text-emerald-300">Project: {PROJECT_LABEL[project.status]}</span>}
          </div>
        </div>

        {enq.status === "info_requested" && enq.info_request && (
          <div className="rounded-3xl border border-amber-400/30 bg-amber-400/10 p-6">
            <p className="mb-1 flex items-center gap-2 font-semibold text-amber-200"><HelpCircle size={18} /> Swarup needs a bit more information</p>
            <p className="whitespace-pre-wrap text-sm text-white/85">{enq.info_request}</p>
            <p className="mt-3 text-xs text-white/50">Reply using the message box below.</p>
          </div>
        )}
        {enq.discussion_at && enq.status === "discussion_scheduled" && (
          <div className="glass flex items-center gap-4 rounded-3xl p-6"><CalendarClock className="text-[#7cc0ff]" /><div><p className="font-semibold">Discussion scheduled</p><p className="text-sm text-muted">{formatDate(enq.discussion_at, true)} (IST)</p></div></div>
        )}
        {enq.status === "rejected" && <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 text-sm text-muted">Thanks for your interest. Unfortunately I can&apos;t take this project on right now. Feel free to reach out again in the future.</div>}

        {/* proposal */}
        {current && (
          <section className="glass rounded-3xl p-6 sm:p-8" aria-labelledby="prop">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="prop" className="flex items-center gap-2 text-xl font-bold"><FileText size={20} className="text-[#7cc0ff]" /> Proposal v{current.version}</h2>
              <span className="badge bg-white/10">{PROPOSAL_LABEL[current.status]}</span>
            </div>
            <h3 className="mt-4 text-2xl font-black">{current.title}</h3>
            {current.description && <p className="mt-2 whitespace-pre-wrap text-muted">{current.description}</p>}
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/[0.05] p-4"><dt className="text-xs uppercase tracking-widest text-muted">Estimated cost</dt><dd className="mt-1 text-2xl font-black text-gradient">{formatMoney(current.cost, current.currency)}</dd></div>
              <div className="rounded-2xl bg-white/[0.05] p-4"><dt className="text-xs uppercase tracking-widest text-muted">Estimated completion</dt><dd className="mt-1 text-2xl font-black">{formatDate(current.est_completion)}</dd></div>
            </dl>
            {current.scope && <div className="mt-6"><h4 className="mb-2 font-semibold">Scope of work</h4><p className="whitespace-pre-wrap text-sm text-muted">{current.scope}</p></div>}
            {current.deliverables?.length > 0 && <div className="mt-6"><h4 className="mb-2 font-semibold">Deliverables</h4><ul className="space-y-1.5 text-sm text-muted">{current.deliverables.map((d: string) => <li key={d} className="flex gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#7cc0ff]" />{d}</li>)}</ul></div>}
            {Array.isArray(current.milestones) && current.milestones.length > 0 && (
              <div className="mt-6"><h4 className="mb-2 font-semibold">Payment milestones</h4>
                <ul className="divide-y divide-white/10 rounded-2xl border border-white/10 text-sm">
                  {(current.milestones as Milestone[]).map((m, i) => (
                    <li key={i} className="flex items-center justify-between gap-3 px-4 py-3"><span>{m.title}{m.due && <span className="ml-2 text-xs text-muted">due {formatDate(m.due)}</span>}</span><b>{formatMoney(m.amount, current.currency)}</b></li>
                  ))}
                </ul></div>
            )}
            {current.terms && <details className="mt-6 rounded-2xl border border-white/10 p-4"><summary className="cursor-pointer font-semibold">Terms &amp; conditions</summary><p className="mt-3 whitespace-pre-wrap text-sm text-muted">{current.terms}</p></details>}
            {current.client_response_note && current.status !== "sent" && <p className="mt-5 rounded-xl bg-white/[0.05] p-4 text-sm"><b>Your note:</b> {current.client_response_note}</p>}
            {current.status === "sent" && <ProposalActions token={token} proposalId={current.id} />}
            {current.status === "modification_requested" && <p className="mt-5 text-sm text-muted">Your change request was sent. I&apos;ll share a revised proposal soon.</p>}
          </section>
        )}

        {/* project */}
        {project && (
          <section className="glass glow-border rounded-3xl p-6 sm:p-8">
            <span className="badge bg-emerald-500/15 text-emerald-300">{PROJECT_LABEL[project.status]}</span>
            <h2 className="mt-3 text-2xl font-black">{project.title}</h2>
            <div className="mt-5"><div className="mb-2 flex justify-between text-sm"><span className="text-muted">Progress</span><b>{project.progress}%</b></div>
              <div className="h-3 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-brand to-brand-electric shadow-glow-sm transition-all" style={{ width: `${project.progress}%` }} /></div></div>
            {project.project_milestones?.length > 0 && (
              <ul className="mt-6 space-y-2 text-sm">
                {[...project.project_milestones].sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order).map((m: { id: string; title: string; status: string; due_date: string | null }) => (
                  <li key={m.id} className="flex items-center gap-3 rounded-xl bg-white/[0.05] px-4 py-3">
                    {m.status === "done" ? <CheckCircle2 size={17} className="text-emerald-400" /> : <CircleDashed size={17} className="text-white/40" />}
                    <span className={m.status === "done" ? "text-white/60 line-through" : ""}>{m.title}</span>
                    {m.due_date && <span className="ml-auto text-xs text-muted">{formatDate(m.due_date)}</span>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* messages */}
        <section className="glass rounded-3xl p-6 sm:p-8" aria-labelledby="msgs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="msgs" className="text-xl font-bold">Messages</h2>
            <a href={ownerWaLink(`Hi Swarup, this is ${enq.name} regarding enquiry ${enq.public_id}.`)} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm"><MessageCircle size={14} /> Continue on WhatsApp</a>
          </div>
          <ul className="mt-5 space-y-3">
            {messages?.length ? messages.map((m) => (
              <li key={m.id} className={cn("max-w-[88%] rounded-2xl px-4 py-3 text-sm", m.sender === "client" ? "ml-auto bg-brand/25" : "bg-white/[0.07]")}>
                <p className="whitespace-pre-wrap">{m.body}</p>
                <p className="mt-1 text-[10px] text-white/40">{m.sender === "client" ? "You" : "Swarup"} · {formatDate(m.created_at, true)}</p>
              </li>
            )) : <li className="text-sm text-muted">No messages yet.</li>}
          </ul>
          <MessageBox token={token} />
        </section>

        <details className="glass rounded-3xl p-6 text-sm">
          <summary className="cursor-pointer font-semibold">Your submitted details</summary>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            {[["Name", enq.name], ["Email", enq.email], ["WhatsApp", enq.whatsapp], ["Budget", enq.budget], ["Deadline", enq.deadline]].map(([k, v]) => <div key={k}><dt className="text-xs uppercase tracking-widest text-muted">{k}</dt><dd>{v}</dd></div>)}
            <div className="sm:col-span-2"><dt className="text-xs uppercase tracking-widest text-muted">Requirements</dt><dd className="whitespace-pre-wrap">{enq.description}</dd></div>
          </dl>
        </details>
      </div>
    </div>
  );
}
