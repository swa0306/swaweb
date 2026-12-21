import Link from "next/link";
import { Download, Plus, Save, Trash2 } from "lucide-react";
import { requireOwner } from "@/lib/supabase/server";
import { EmptyState, FieldInput, PageHeader, Panel } from "@/components/admin/ui";
import { deleteRow, importStarter, saveProfile, saveRow } from "../../actions";
import { PROFILE_FIELDS, TABLES } from "@/lib/admin-schema";
import { defaultProfile } from "@/lib/defaults";
import { cn } from "@/lib/utils";

export const metadata = { title: "Portfolio" };

export default async function PortfolioAdmin({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = "profile" } = await searchParams;
  const { sb, user } = await requireOwner();
  const def = TABLES[tab];

  const tabs = [["profile", "Profile & contact"], ...Object.entries(TABLES).map(([k, v]) => [k, v.label])];

  let content: React.ReactNode;
  if (tab === "profile" || !def) {
    const { data } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();
    const profile: Record<string, unknown> = { ...defaultProfile, ...(data ?? {}) };
    content = (
      <Panel title="Profile, about & contact">
        <form action={saveProfile} className="grid gap-4 sm:grid-cols-2">
          {PROFILE_FIELDS.map((f) => <FieldInput key={f.name} f={f} value={profile[f.name]} idPrefix="pf" />)}
          <div className="sm:col-span-2"><button className="btn-primary"><Save size={15} /> Save profile</button></div>
        </form>
      </Panel>
    );
  } else {
    const { data: rows } = await sb.from(tab).select("*").order(def.orderBy);
    content = (
      <div className="space-y-4">
        <Panel title={`Add ${def.singular}`}>
          <details className="group">
            <summary className="btn-primary btn-sm w-fit cursor-pointer list-none"><Plus size={14} /> New {def.singular}</summary>
            <form action={saveRow} className="mt-5 grid gap-4 sm:grid-cols-2">
              <input type="hidden" name="table" value={tab} />
              {def.fields.map((f) => <FieldInput key={f.name} f={f} value={undefined} idPrefix={`new-${tab}`} />)}
              <div className="sm:col-span-2"><button className="btn-primary"><Save size={15} /> Create</button></div>
            </form>
          </details>
        </Panel>

        {rows?.length ? rows.map((r) => (
          <Panel key={r.id} className={cn(!r[def.flag] && "opacity-60")}>
            <details>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                <span><b>{def.title(r)}</b>{def.subtitle?.(r) && <span className="ml-2 text-sm text-muted">{def.subtitle(r)}</span>}</span>
                <span className="flex items-center gap-2">{!r[def.flag] && <span className="badge bg-white/10 text-white/60">Hidden</span>}<span className="btn-ghost btn-sm">Edit</span></span>
              </summary>
              <form action={saveRow} className="mt-5 grid gap-4 sm:grid-cols-2">
                <input type="hidden" name="table" value={tab} /><input type="hidden" name="id" value={r.id} />
                {def.fields.map((f) => <FieldInput key={f.name} f={f} value={r[f.name]} idPrefix={r.id} />)}
                <div className="flex flex-wrap gap-3 sm:col-span-2"><button className="btn-primary"><Save size={15} /> Save changes</button></div>
              </form>
              <form action={deleteRow} className="mt-3"><input type="hidden" name="table" value={tab} /><input type="hidden" name="id" value={r.id} />
                <button className="btn-danger btn-sm"><Trash2 size={14} /> Delete permanently</button></form>
            </details>
          </Panel>
        )) : (
          <Panel>
            <EmptyState title={`No ${def.label.toLowerCase()} saved yet`} hint="The public site is showing built-in starter content until you save your own." />
            <form action={importStarter} className="mt-5 text-center"><button className="btn-primary"><Download size={15} /> Import starter content into the database</button>
              <p className="mt-2 text-xs text-white/40">Fills every empty table with the details you supplied, so you can edit them here.</p></form>
          </Panel>
        )}
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Portfolio" sub="Everything on the public website is editable here. Changes go live within a minute." />
      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map(([k, l]) => <Link key={k} href={`/admin/portfolio?tab=${k}`} className={cn("rounded-full border px-4 py-2 text-xs font-semibold transition", tab === k || (!def && k === "profile") ? "border-brand bg-brand text-white" : "border-white/10 bg-white/[0.04] text-muted hover:text-white")}>{l}</Link>)}
      </div>
      {content}
    </>
  );
}
