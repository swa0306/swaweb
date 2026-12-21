import Link from "next/link";
import { requireOwner } from "@/lib/supabase/server";
import { EmptyState, PageHeader, Panel, StatusBadge } from "@/components/admin/ui";
import { ENQUIRY_LABEL, ENQUIRY_STATUSES } from "@/lib/types";
import { cn, formatDate, waLink } from "@/lib/utils";
import { MessageCircle } from "lucide-react";

export const metadata = { title: "Leads" };

export default async function Leads({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { sb } = await requireOwner();
  const { status, q } = await searchParams;
  let query = sb.from("project_enquiries").select("*").order("created_at", { ascending: false }).limit(200);
  if (status && (ENQUIRY_STATUSES as readonly string[]).includes(status)) query = query.eq("status", status);
  if (q) { const s = q.replace(/[%,()]/g, " ").slice(0, 60); query = query.or(`name.ilike.%${s}%,email.ilike.%${s}%,public_id.ilike.%${s}%`); }
  const { data: leads } = await query;

  return (
    <>
      <PageHeader title="Leads" sub="Every enquiry submitted through the Hire Me portal." />
      <div className="mb-5 flex flex-wrap gap-2">
        {[["", "All"], ...ENQUIRY_STATUSES.map((s) => [s, ENQUIRY_LABEL[s]])].map(([v, l]) => (
          <Link key={v} href={v ? `/admin/leads?status=${v}` : "/admin/leads"}
            className={cn("rounded-full border px-4 py-2 text-xs font-semibold transition", (status ?? "") === v ? "border-brand bg-brand text-white" : "border-white/10 bg-white/[0.04] text-muted hover:text-white")}>{l}</Link>
        ))}
      </div>
      <form className="mb-5"><input name="q" defaultValue={q} placeholder="Search by name, email or enquiry ID…" className="input max-w-md" aria-label="Search leads" />{status && <input type="hidden" name="status" value={status} />}</form>

      <Panel className="!p-0 overflow-hidden">
        {leads?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-white/10 text-[11px] uppercase tracking-widest text-muted"><tr>
                {["ID", "Client", "Category", "Budget", "Deadline", "Submitted", "Status", ""].map((h) => <th key={h} className="px-5 py-4 font-semibold">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-white/[0.06]">
                {leads.map((l) => (
                  <tr key={l.id} className="transition hover:bg-white/[0.03]">
                    <td className="px-5 py-4 font-mono text-xs text-[#9fd0ff]"><Link href={`/admin/leads/${l.id}`}>{l.public_id}</Link></td>
                    <td className="px-5 py-4"><Link href={`/admin/leads/${l.id}`} className="font-medium hover:text-[#9fd0ff]">{l.name}</Link><p className="text-xs text-muted">{l.email}</p></td>
                    <td className="px-5 py-4 text-muted">{l.category}</td>
                    <td className="px-5 py-4 text-muted">{l.budget}</td>
                    <td className="px-5 py-4 text-muted">{l.deadline}</td>
                    <td className="px-5 py-4 text-muted">{formatDate(l.created_at)}</td>
                    <td className="px-5 py-4"><StatusBadge status={l.status} label={ENQUIRY_LABEL[l.status]} /></td>
                    <td className="px-5 py-4"><a href={waLink(l.whatsapp, `Hi ${l.name}, this is Swarup regarding your enquiry ${l.public_id}.`)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${l.name}`} className="grid h-9 w-9 place-items-center rounded-full bg-[#25D366]/15 text-[#25D366] hover:bg-[#25D366] hover:text-white"><MessageCircle size={16} /></a></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="p-6"><EmptyState title="No leads match" hint="Try a different filter or search." /></div>}
      </Panel>
    </>
  );
}
