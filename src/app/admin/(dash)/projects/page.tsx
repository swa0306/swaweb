import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { requireOwner } from "@/lib/supabase/server";
import { EmptyState, PageHeader, Panel, StatusBadge } from "@/components/admin/ui";
import { addMilestone, deleteMilestone, setMilestoneStatus, updateProject } from "../../actions";
import { PROJECT_LABEL } from "@/lib/types";
import { formatDate, formatMoney, waLink } from "@/lib/utils";

export const metadata = { title: "Projects" };

type MS = { id: string; title: string; amount: number | null; due_date: string | null; status: string; sort_order: number };

export default async function ProjectsPage() {
  const { sb } = await requireOwner();
  const { data: projects } = await sb
    .from("projects_management")
    .select("*, project_milestones(*), project_enquiries(id, public_id, name, email, whatsapp)")
    .order("created_at", { ascending: false });

  return (
    <>
      <PageHeader title="Projects" sub="Created automatically when a client accepts a proposal — status PROJECT CONFIRMED." />
      {projects?.length ? (
        <div className="space-y-6">
          {projects.map((p) => {
            const c = p.project_enquiries;
            const ms = ([...(p.project_milestones ?? [])] as MS[]).sort((a, b) => a.sort_order - b.sort_order);
            return (
              <Panel key={p.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold">{p.title}</h2>
                    <p className="mt-1 text-sm text-muted">
                      {c?.name} · <a href={`mailto:${c?.email}`} className="hover:text-white">{c?.email}</a> ·{" "}
                      <a href={waLink(c?.whatsapp ?? "", `Hi ${c?.name}, an update on "${p.title}".`)} target="_blank" rel="noopener noreferrer" className="text-[#25D366] hover:underline">WhatsApp</a> ·{" "}
                      <Link href={`/admin/leads/${c?.id}`} className="font-mono text-xs text-[#9fd0ff] hover:underline">{c?.public_id}</Link>
                    </p>
                  </div>
                  <StatusBadge status={p.status} label={PROJECT_LABEL[p.status]} />
                </div>

                <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
                  <div className="rounded-2xl bg-white/[0.05] p-4"><dt className="text-[11px] uppercase tracking-widest text-muted">Budget</dt><dd className="mt-1 text-lg font-bold">{formatMoney(p.budget, p.currency)}</dd></div>
                  <div className="rounded-2xl bg-white/[0.05] p-4"><dt className="text-[11px] uppercase tracking-widest text-muted">Deadline</dt><dd className="mt-1 text-lg font-bold">{formatDate(p.deadline)}</dd></div>
                  <div className="rounded-2xl bg-white/[0.05] p-4"><dt className="text-[11px] uppercase tracking-widest text-muted">Progress</dt><dd className="mt-1 text-lg font-bold">{p.progress}%</dd></div>
                </dl>
                <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-brand to-brand-electric" style={{ width: `${p.progress}%` }} /></div>

                {p.deliverables?.length > 0 && (
                  <div className="mt-5"><h3 className="mb-2 text-[11px] uppercase tracking-widest text-muted">Deliverables</h3>
                    <ul className="flex flex-wrap gap-2">{p.deliverables.map((d: string) => <li key={d} className="chip">{d}</li>)}</ul></div>
                )}

                <form action={updateProject} className="mt-6 grid gap-3 sm:grid-cols-4">
                  <input type="hidden" name="id" value={p.id} />
                  <div><label className="label" htmlFor={`st-${p.id}`}>Status</label>
                    <select id={`st-${p.id}`} name="status" defaultValue={p.status} className="input">{Object.entries(PROJECT_LABEL).map(([k, v]) => <option key={k} value={k} className="bg-ink-2">{v}</option>)}</select></div>
                  <div><label className="label" htmlFor={`pg-${p.id}`}>Progress %</label><input id={`pg-${p.id}`} name="progress" type="number" min={0} max={100} defaultValue={p.progress} className="input" /></div>
                  <div><label className="label" htmlFor={`dl-${p.id}`}>Deadline</label><input id={`dl-${p.id}`} name="deadline" type="date" defaultValue={p.deadline ?? ""} className="input" /></div>
                  <div className="flex items-end"><button className="btn-primary w-full">Save &amp; notify client</button></div>
                  <div className="sm:col-span-4"><label className="label" htmlFor={`nt-${p.id}`}>Internal notes</label><textarea id={`nt-${p.id}`} name="notes" rows={2} defaultValue={p.notes ?? ""} className="input resize-none" /></div>
                </form>

                <h3 className="mb-3 mt-8 font-semibold">Milestones</h3>
                {ms.length ? (
                  <ul className="space-y-2">
                    {ms.map((m) => (
                      <li key={m.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-white/[0.05] px-4 py-3 text-sm">
                        <span className="min-w-0 flex-1 font-medium">{m.title}</span>
                        <span className="text-xs text-muted">{m.amount != null ? formatMoney(m.amount, p.currency) : ""} {m.due_date ? `· due ${formatDate(m.due_date)}` : ""}</span>
                        <form action={setMilestoneStatus} className="flex items-center gap-2"><input type="hidden" name="id" value={m.id} />
                          <select name="status" defaultValue={m.status} aria-label={`Status of ${m.title}`} className="input !w-auto !py-1.5 text-xs">{["pending", "in_progress", "done"].map((s) => <option key={s} value={s} className="bg-ink-2">{s.replace("_", " ")}</option>)}</select>
                          <button className="btn-ghost btn-sm">Update</button></form>
                        <form action={deleteMilestone}><input type="hidden" name="id" value={m.id} /><button aria-label={`Delete ${m.title}`} className="text-muted hover:text-alert"><Trash2 size={16} /></button></form>
                      </li>
                    ))}
                  </ul>
                ) : <p className="text-sm text-muted">No milestones yet.</p>}
                <form action={addMilestone} className="mt-3 grid gap-2 sm:grid-cols-[1fr_130px_150px_auto]">
                  <input type="hidden" name="project_id" value={p.id} />
                  <input name="title" required placeholder="New milestone" aria-label="Milestone title" className="input" />
                  <input name="amount" type="number" min="0" placeholder="Amount" aria-label="Amount" className="input" />
                  <input name="due" type="date" aria-label="Due date" className="input" />
                  <button className="btn-ghost"><Plus size={15} /> Add</button>
                </form>
              </Panel>
            );
          })}
        </div>
      ) : <Panel><EmptyState title="No confirmed projects yet" hint="When a client accepts one of your proposals, it appears here as PROJECT CONFIRMED." /></Panel>}
    </>
  );
}
