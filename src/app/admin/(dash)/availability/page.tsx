import { Save } from "lucide-react";
import { requireOwner } from "@/lib/supabase/server";
import { PageHeader, Panel } from "@/components/admin/ui";
import { saveAvailability } from "../../actions";
import { defaultAvailability } from "@/lib/defaults";

export const metadata = { title: "Availability" };

export default async function AvailabilityPage() {
  const { sb } = await requireOwner();
  const { data } = await sb.from("availability_settings").select("*").eq("id", 1).maybeSingle();
  const a = { ...defaultAvailability, ...(data ?? {}) };
  const rows = [
    ["freelance", "Available for Freelance Projects"], ["collaborations", "Open to Collaborations"],
    ["remote", "Available for Remote Projects"], ["international", "Interested in International Opportunities"],
  ] as const;

  return (
    <>
      <PageHeader title="Availability" sub="Controls the hero badge, the “Open to new opportunities” banner and the Hire Me form notice." />
      <form action={saveAvailability} className="max-w-2xl space-y-6">
        <Panel className="glow-border">
          <label className="flex cursor-pointer items-center justify-between gap-4">
            <span><span className="block text-xs font-semibold uppercase tracking-widest text-muted">Open to projects</span>
              <span className="mt-1 block text-lg font-bold">Accepting new work</span>
              <span className="text-sm text-muted">Turn OFF to show the unavailable message on the public site.</span></span>
            <span className="relative inline-flex shrink-0">
              <input type="checkbox" name="open_to_projects" defaultChecked={a.open_to_projects} className="peer sr-only" />
              <span className="h-8 w-14 rounded-full bg-white/15 transition peer-checked:bg-brand peer-focus-visible:ring-4 peer-focus-visible:ring-brand/40" />
              <span className="absolute left-1 top-1 h-6 w-6 rounded-full bg-white shadow transition peer-checked:translate-x-6" />
            </span>
          </label>
        </Panel>

        <Panel title="Status indicators (shown when open)">
          <div className="space-y-2">{rows.map(([k, l]) => (
            <label key={k} className="flex cursor-pointer items-center gap-3 rounded-xl bg-white/[0.04] px-4 py-3 text-sm"><input type="checkbox" name={k} defaultChecked={a[k]} className="h-4 w-4 accent-[#247BFF]" />{l}</label>))}</div>
        </Panel>

        <Panel title="Message when unavailable">
          <textarea name="unavailable_message" rows={3} maxLength={400} defaultValue={a.unavailable_message} className="input" aria-label="Unavailable message" />
        </Panel>
        <button className="btn-primary"><Save size={15} /> Save availability</button>
      </form>
    </>
  );
}
