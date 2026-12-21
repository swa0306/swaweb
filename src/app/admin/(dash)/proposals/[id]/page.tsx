import Link from "next/link";
import { notFound } from "next/navigation";
import { Save, Send, Trash2, Undo2 } from "lucide-react";
import { requireOwner } from "@/lib/supabase/server";
import { PageHeader, Panel, StatusBadge } from "@/components/admin/ui";
import { deleteProposal, saveProposal, sendProposal, withdrawProposal } from "../../../actions";
import { PROPOSAL_LABEL } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Proposal" };

export default async function ProposalEditor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { sb } = await requireOwner();
  const { data: p } = await sb.from("proposals").select("*, project_enquiries(id, public_id, name, budget, deadline)").eq("id", id).maybeSingle();
  if (!p) notFound();

  const editable = ["draft", "modification_requested", "withdrawn"].includes(p.status);
  const ms = (Array.isArray(p.milestones) ? p.milestones : []) as { title: string; amount: number; due: string }[];
  const msText = ms.map((m) => `${m.title} | ${m.amount} | ${m.due ?? ""}`).join("\n");

  return (
    <>
      <Link href={`/admin/leads/${p.enquiry_id}`} className="mb-4 inline-block text-sm text-muted hover:text-white">← Back to lead ({p.project_enquiries?.public_id})</Link>
      <PageHeader title={`Proposal v${p.version}`} sub={`For ${p.project_enquiries?.name} · client budget: ${p.project_enquiries?.budget} · deadline: ${p.project_enquiries?.deadline}`}>
        <StatusBadge status={p.status} label={PROPOSAL_LABEL[p.status]} />
      </PageHeader>

      {p.status === "modification_requested" && p.client_response_note && <div className="mb-6 rounded-3xl border border-amber-400/30 bg-amber-400/10 p-5 text-sm"><b className="text-amber-200">Client requested changes:</b><p className="mt-1 whitespace-pre-wrap">{p.client_response_note}</p></div>}
      {p.status === "rejected" && <div className="mb-6 rounded-3xl border border-alert/30 bg-alert/10 p-5 text-sm"><b className="text-alert">Client declined{p.responded_at ? ` on ${formatDate(p.responded_at)}` : ""}.</b>{p.client_response_note && <p className="mt-1 whitespace-pre-wrap">{p.client_response_note}</p>}</div>}
      {p.status === "accepted" && <div className="mb-6 rounded-3xl border border-emerald-400/30 bg-emerald-500/10 p-5 text-sm text-emerald-200"><b>PROJECT CONFIRMED</b> — accepted {formatDate(p.responded_at, true)}. <Link href="/admin/projects" className="underline">Manage the project →</Link></div>}

      <form action={saveProposal}>
        <fieldset disabled={!editable} className="space-y-6 disabled:opacity-70">
          <input type="hidden" name="id" value={p.id} />
          <Panel title="Overview">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="label" htmlFor="title">Project title *</label><input id="title" name="title" required defaultValue={p.title} className="input" /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="description">Project description</label><textarea id="description" name="description" rows={4} defaultValue={p.description ?? ""} className="input" /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="scope">Scope of work</label><textarea id="scope" name="scope" rows={5} defaultValue={p.scope ?? ""} className="input" placeholder="What is included — and what is not." /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="deliverables">Deliverables (one per line)</label><textarea id="deliverables" name="deliverables" rows={4} defaultValue={(p.deliverables ?? []).join("\n")} className="input" /></div>
            </div>
          </Panel>
          <Panel title="Cost & timeline">
            <div className="grid gap-4 sm:grid-cols-3">
              <div><label className="label" htmlFor="cost">Estimated cost</label><input id="cost" name="cost" type="number" min="0" step="0.01" defaultValue={p.cost ?? ""} className="input" /></div>
              <div><label className="label" htmlFor="currency">Currency</label><select id="currency" name="currency" defaultValue={p.currency} className="input">{["INR", "USD", "EUR", "GBP", "AED", "AUD", "CAD"].map((c) => <option key={c} className="bg-ink-2">{c}</option>)}</select></div>
              <div><label className="label" htmlFor="est_completion">Estimated completion</label><input id="est_completion" name="est_completion" type="date" defaultValue={p.est_completion ?? ""} className="input" /></div>
              <div className="sm:col-span-3"><label className="label" htmlFor="milestones">Payment milestones</label>
                <textarea id="milestones" name="milestones" rows={4} defaultValue={msText} className="input font-mono text-xs" placeholder={"Advance | 10000 | 2027-01-10\nMid-way delivery | 15000 | 2027-02-05\nFinal handover | 15000 | 2027-02-28"} />
                <p className="mt-1 text-xs text-white/40">One per line: <code>Title | amount | due date (YYYY-MM-DD)</code></p></div>
            </div>
          </Panel>
          <Panel title="Terms & conditions"><textarea name="terms" rows={6} defaultValue={p.terms ?? ""} className="input" placeholder="Payment terms, revisions, ownership, support period, cancellation…" aria-label="Terms and conditions" /></Panel>
        </fieldset>

        <div className="mt-6 flex flex-wrap gap-3">
          {editable && <button className="btn-ghost"><Save size={15} /> Save draft</button>}
        </div>
      </form>

      <div className="mt-3 flex flex-wrap gap-3">
        {editable && <form action={sendProposal}><input type="hidden" name="id" value={p.id} /><button className="btn-primary"><Send size={15} /> {p.status === "draft" ? "Send to client" : "Send revised proposal"}</button></form>}
        {p.status === "draft" && <form action={deleteProposal}><input type="hidden" name="id" value={p.id} /><button className="btn-danger"><Trash2 size={15} /> Delete draft</button></form>}
        {["sent", "modification_requested"].includes(p.status) && <form action={withdrawProposal}><input type="hidden" name="id" value={p.id} /><button className="btn-ghost"><Undo2 size={15} /> Withdraw</button></form>}
      </div>
      {editable && <p className="mt-3 text-xs text-white/40">Save your edits first, then send. Sending emails the client and publishes the proposal in their tracker.</p>}
    </>
  );
}
