import Link from "next/link";
import { Bell, CheckCheck, FileCheck2, FileX2, FolderKanban, Inbox, MessageSquare, PencilLine, type LucideIcon } from "lucide-react";
import { requireOwner } from "@/lib/supabase/server";
import { EmptyState, PageHeader, Panel } from "@/components/admin/ui";
import { markAllRead, markRead } from "../../actions";
import { cn, formatDate } from "@/lib/utils";

export const metadata = { title: "Notifications" };

const ICON: Record<string, LucideIcon> = {
  new_enquiry: Inbox, client_message: MessageSquare, proposal_accepted: FileCheck2,
  proposal_rejected: FileX2, proposal_modification: PencilLine, project_update: FolderKanban,
};

export default async function NotificationsPage() {
  const { sb } = await requireOwner();
  const { data } = await sb.from("notifications").select("*").order("created_at", { ascending: false }).limit(100);
  const unread = data?.filter((n) => !n.is_read).length ?? 0;

  return (
    <>
      <PageHeader title="Notifications" sub={unread ? `${unread} unread` : "You're all caught up."}>
        {unread > 0 && <form action={markAllRead}><button className="btn-ghost btn-sm"><CheckCheck size={14} /> Mark all read</button></form>}
      </PageHeader>
      <Panel className="!p-0">
        {data?.length ? (
          <ul className="divide-y divide-white/[0.06]">
            {data.map((n) => {
              const Icon = ICON[n.type] ?? Bell;
              return (
                <li key={n.id} className={cn("flex items-start gap-4 px-5 py-4", !n.is_read && "bg-brand/[0.07]")}>
                  <span className={cn("mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl", n.type === "proposal_accepted" ? "bg-emerald-500/15 text-emerald-300" : n.type === "proposal_rejected" ? "bg-alert/15 text-alert" : "bg-brand/15 text-[#9fd0ff]")}><Icon size={18} /></span>
                  <div className="min-w-0 flex-1">
                    <Link href={n.link ?? "/admin"} className="font-semibold hover:text-[#9fd0ff]">{n.title}</Link>
                    {n.body && <p className="mt-0.5 line-clamp-2 whitespace-pre-line text-sm text-muted">{n.body}</p>}
                    <p className="mt-1 text-xs text-white/40">{formatDate(n.created_at, true)}</p>
                  </div>
                  {!n.is_read && <form action={markRead}><input type="hidden" name="id" value={n.id} /><button className="btn-ghost btn-sm">Mark read</button></form>}
                </li>
              );
            })}
          </ul>
        ) : <div className="p-6"><EmptyState title="No notifications yet" hint="New enquiries, messages and proposal responses will show up here." /></div>}
      </Panel>
    </>
  );
}
