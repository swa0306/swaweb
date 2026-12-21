import type { Metadata } from "next";
import { Background } from "@/components/fx";
import { AdminShell } from "@/components/admin/shell";
import { requireOwner } from "@/lib/supabase/server";
import { logout } from "../actions";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s · Owner Studio" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const { sb, user } = await requireOwner();
  const { count } = await sb.from("notifications").select("id", { count: "exact", head: true }).eq("is_read", false);
  return (
    <>
      <Background />
      <div className="relative z-[1]"><AdminShell unread={count ?? 0} signOut={logout} email={user.email ?? ""}>{children}</AdminShell></div>
    </>
  );
}
