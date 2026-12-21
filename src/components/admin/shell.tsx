"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Bell, Briefcase, FileText, FolderKanban, Inbox, LayoutDashboard, LogOut, Menu, Palette, ToggleRight, X, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/leads", label: "Leads", icon: Inbox },
  { href: "/admin/proposals", label: "Proposals", icon: FileText },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/portfolio", label: "Portfolio", icon: Palette },
  { href: "/admin/availability", label: "Availability", icon: ToggleRight },
  { href: "/admin/notifications", label: "Notifications", icon: Bell, badge: true },
];

export function AdminShell({ children, unread, signOut, email }: { children: React.ReactNode; unread: number; signOut: () => Promise<void>; email: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav aria-label="Dashboard" className="flex flex-1 flex-col gap-1">
      {NAV.map((n) => {
        const active = n.exact ? path === n.href : path.startsWith(n.href);
        return (
          <Link key={n.href} href={n.href} onClick={() => setOpen(false)}
            className={cn("flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition",
              active ? "bg-brand/20 text-white shadow-[inset_0_0_0_1px_rgba(36,123,255,.45)]" : "text-muted hover:bg-white/[0.06] hover:text-white")}>
            <n.icon size={18} /> {n.label}
            {n.badge && unread > 0 && <span className="ml-auto rounded-full bg-alert px-2 py-0.5 text-[10px] font-bold text-white">{unread > 99 ? "99+" : unread}</span>}
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="mt-6 space-y-2 border-t border-white/10 pt-4">
      <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-muted hover:text-white"><ExternalLink size={16} /> View public site</Link>
      <form action={signOut}><button className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-muted hover:bg-alert/10 hover:text-alert"><LogOut size={16} /> Sign out</button></form>
      <p className="truncate px-3.5 text-[11px] text-white/30">{email}</p>
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="glass sticky top-0 hidden h-screen flex-col rounded-none border-y-0 border-l-0 p-5 lg:flex">
        <Link href="/admin" className="mb-8 flex items-center gap-3 px-1"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-electric font-black shadow-glow-sm">SP</span><span><b className="block leading-tight">Owner Studio</b><span className="text-[11px] text-muted">Dashboard</span></span></Link>
        {nav}{footer}
      </aside>

      <div className="glass sticky top-0 z-40 flex items-center justify-between rounded-none border-x-0 border-t-0 px-4 py-3 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2 font-bold"><Briefcase size={18} className="text-brand" /> Owner Studio</Link>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="relative grid h-10 w-10 place-items-center rounded-xl glass"><Menu size={19} />{unread > 0 && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-alert" />}</button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button aria-label="Close menu" className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="glass absolute inset-y-0 left-0 flex w-[280px] flex-col rounded-none bg-ink p-5">
            <button onClick={() => setOpen(false)} aria-label="Close" className="mb-4 self-end text-muted"><X /></button>{nav}{footer}
          </aside>
        </div>
      )}

      <main className="min-w-0 px-4 py-8 sm:px-8 lg:py-10">{children}</main>
    </div>
  );
}
