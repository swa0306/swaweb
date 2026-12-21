import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { requireOwner } from "@/lib/supabase/server";
import { BarChart, EmptyState, HBars, PageHeader, Panel, StatCard, StatusBadge } from "@/components/admin/ui";
import { ENQUIRY_LABEL } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default async function Overview() {
  const { sb } = await requireOwner();
  const head = { count: "exact" as const, head: true };
  const PENDING = ["new", "under_review", "info_requested", "accepted_for_discussion", "discussion_scheduled"];

  const [total, fresh, pending, accepted, active, done, recent, all] = await Promise.all([
    sb.from("project_enquiries").select("id", head),
    sb.from("project_enquiries").select("id", head).eq("status", "new"),
    sb.from("project_enquiries").select("id", head).in("status", PENDING),
    sb.from("proposals").select("id", head).eq("status", "accepted"),
    sb.from("projects_management").select("id", head).in("status", ["confirmed", "in_progress", "on_hold"]),
    sb.from("projects_management").select("id", head).eq("status", "completed"),
    sb.from("project_enquiries").select("id, public_id, name, category, status, created_at").order("created_at", { ascending: false }).limit(6),
    sb.from("project_enquiries").select("status, created_at").gte("created_at", new Date(Date.now() - 200 * 864e5).toISOString()),
  ]);

  // enquiries per month, last 6 months (real data only)
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (5 - i));
    return { key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleString("en", { month: "short" }), value: 0 };
  });
  const byStatus = new Map<string, number>();
  (all.data ?? []).forEach((r) => {
    const d = new Date(r.created_at);
    const m = months.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (m) m.value++;
    byStatus.set(r.status, (byStatus.get(r.status) ?? 0) + 1);
  });

  return (
    <>
      <PageHeader title="Overview" sub="Live numbers from your database." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total enquiries" value={total.count ?? 0} />
        <StatCard label="New leads" value={fresh.count ?? 0} accent={(fresh.count ?? 0) > 0} hint="Awaiting first review" />
        <StatCard label="Pending" value={pending.count ?? 0} hint="In the pipeline" />
        <StatCard label="Accepted proposals" value={accepted.count ?? 0} />
        <StatCard label="Active projects" value={active.count ?? 0} />
        <StatCard label="Completed" value={done.count ?? 0} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Panel title="Enquiries — last 6 months"><BarChart data={months} /></Panel>
        <Panel title="Pipeline by status">
          {byStatus.size ? <HBars data={[...byStatus.entries()].map(([k, v]) => ({ label: ENQUIRY_LABEL[k] ?? k, value: v }))} /> : <EmptyState title="No data yet" hint="Charts fill in as enquiries arrive." />}
        </Panel>
      </div>

      <Panel title="Recent enquiries" className="mt-6" action={<Link href="/admin/leads" className="text-sm text-[#7cc0ff] hover:underline">View all</Link>}>
        {recent.data?.length ? (
          <ul className="divide-y divide-white/10">
            {recent.data.map((r) => (
              <li key={r.id}>
                <Link href={`/admin/leads/${r.id}`} className="flex flex-wrap items-center gap-3 py-3.5 transition hover:bg-white/[0.03]">
                  <span className="font-mono text-xs text-[#9fd0ff]">{r.public_id}</span>
                  <span className="font-medium">{r.name}</span>
                  <span className="hidden text-sm text-muted sm:inline">{r.category}</span>
                  <span className="ml-auto flex items-center gap-3"><StatusBadge status={r.status} label={ENQUIRY_LABEL[r.status]} /><span className="hidden text-xs text-muted md:inline">{formatDate(r.created_at)}</span><ArrowUpRight size={16} className="text-muted" /></span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <EmptyState title="No enquiries yet" hint="They will appear here the moment someone submits the Hire Me form." />}
      </Panel>
    </>
  );
}
