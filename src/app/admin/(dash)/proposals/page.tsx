import Link from "next/link";
import { requireOwner } from "@/lib/supabase/server";
import { EmptyState, PageHeader, Panel, StatusBadge } from "@/components/admin/ui";
import { PROPOSAL_LABEL } from "@/lib/types";
import { formatDate, formatMoney } from "@/lib/utils";

export const metadata = { title: "Proposals" };

export default async function Proposals() {
  const { sb } = await requireOwner();
  const { data } = await sb.from("proposals").select("*, project_enquiries(public_id, name)").order("created_at", { ascending: false });
  return (
    <>
      <PageHeader title="Proposals" sub="Create proposals from a lead. Clients accept, decline or request changes from their tracker." />
      <Panel className="!p-0 overflow-hidden">
        {data?.length ? (
          <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-white/10 text-[11px] uppercase tracking-widest text-muted"><tr>{["Proposal", "Client", "Cost", "Completion", "Sent", "Status"].map((h) => <th key={h} className="px-5 py-4 font-semibold">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-white/[0.06]">
              {data.map((p) => (
                <tr key={p.id} className="hover:bg-white/[0.03]">
                  <td className="px-5 py-4"><Link href={`/admin/proposals/${p.id}`} className="font-medium hover:text-[#9fd0ff]">{p.title}</Link><p className="text-xs text-muted">v{p.version}</p></td>
                  <td className="px-5 py-4 text-muted">{p.project_enquiries?.name}<p className="font-mono text-xs text-[#9fd0ff]">{p.project_enquiries?.public_id}</p></td>
                  <td className="px-5 py-4">{formatMoney(p.cost, p.currency)}</td>
                  <td className="px-5 py-4 text-muted">{formatDate(p.est_completion)}</td>
                  <td className="px-5 py-4 text-muted">{formatDate(p.sent_at)}</td>
                  <td className="px-5 py-4"><StatusBadge status={p.status} label={PROPOSAL_LABEL[p.status]} /></td>
                </tr>))}
            </tbody></table></div>
        ) : <div className="p-6"><EmptyState title="No proposals yet" hint="Open a lead and click “New” under Proposals." /></div>}
      </Panel>
    </>
  );
}
