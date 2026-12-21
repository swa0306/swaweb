import { cn } from "@/lib/utils";
import type { FieldDef } from "@/lib/admin-schema";

export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-3xl font-black tracking-tight sm:text-4xl">{title}</h1>{sub && <p className="mt-1 text-sm text-muted">{sub}</p>}</div>
      {children}
    </div>
  );
}

export function Panel({ title, children, className, action }: { title?: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <section className={cn("glass rounded-3xl p-5 sm:p-6", className)}>
      {(title || action) && <div className="mb-4 flex items-center justify-between gap-3">{title && <h2 className="text-lg font-bold">{title}</h2>}{action}</div>}
      {children}
    </section>
  );
}

const TONES: Record<string, string> = {
  new: "bg-brand/20 text-[#9fd0ff]", under_review: "bg-white/10 text-white/80", accepted_for_discussion: "bg-emerald-500/15 text-emerald-300",
  info_requested: "bg-amber-400/15 text-amber-200", discussion_scheduled: "bg-violet-400/15 text-violet-200", proposal_sent: "bg-sky-400/15 text-sky-200",
  converted: "bg-emerald-500/20 text-emerald-300", rejected: "bg-alert/15 text-alert", closed: "bg-white/10 text-white/50",
  draft: "bg-white/10 text-white/70", sent: "bg-sky-400/15 text-sky-200", accepted: "bg-emerald-500/20 text-emerald-300",
  modification_requested: "bg-amber-400/15 text-amber-200", withdrawn: "bg-white/10 text-white/40",
  confirmed: "bg-emerald-500/20 text-emerald-300", in_progress: "bg-brand/20 text-[#9fd0ff]", on_hold: "bg-amber-400/15 text-amber-200",
  completed: "bg-emerald-500/15 text-emerald-200", cancelled: "bg-alert/15 text-alert",
};
export function StatusBadge({ status, label }: { status: string; label?: string }) {
  return <span className={cn("badge", TONES[status] ?? "bg-white/10")}>{label ?? status.replace(/_/g, " ")}</span>;
}

export function StatCard({ label, value, hint, accent }: { label: string; value: number | string; hint?: string; accent?: boolean }) {
  return (
    <div className={cn("glass glass-hover rounded-3xl p-5", accent && "glow-border")}>
      <p className="text-xs font-semibold uppercase tracking-widest text-muted">{label}</p>
      <p className="mt-2 text-4xl font-black tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-white/40">{hint}</p>}
    </div>
  );
}

export function BarChart({ data, height = 160 }: { data: { label: string; value: number }[]; height?: number }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div role="img" aria-label={data.map((d) => `${d.label}: ${d.value}`).join(", ")} className="flex items-end gap-3" style={{ height }}>
      {data.map((d) => (
        <div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
          <span className="text-xs font-bold tabular-nums">{d.value}</span>
          <div className="w-full rounded-t-xl bg-gradient-to-t from-brand/40 to-brand-electric shadow-glow-sm" style={{ height: `${Math.max(4, (d.value / max) * 100)}%`, minHeight: 4 }} />
          <span className="text-[11px] text-muted">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function HBars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.label}>
          <div className="mb-1 flex justify-between text-xs"><span className="text-muted">{d.label}</span><b className="tabular-nums">{d.value}</b></div>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-brand to-brand-electric" style={{ width: `${(d.value / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return <div className="rounded-2xl border border-dashed border-white/15 px-6 py-12 text-center"><p className="font-semibold">{title}</p>{hint && <p className="mt-1 text-sm text-muted">{hint}</p>}</div>;
}

/** Server-rendered input for a declarative field definition. */
export function FieldInput({ f, value, idPrefix }: { f: FieldDef; value: unknown; idPrefix: string }) {
  const id = `${idPrefix}-${f.name}`;
  const v = Array.isArray(value) ? value.join("\n") : value == null ? "" : String(value);
  if (f.type === "bool") {
    return (
      <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-white/[0.04] px-4 py-3 text-sm">
        <input type="checkbox" name={f.name} defaultChecked={value === undefined ? true : Boolean(value)} className="h-4 w-4 accent-[#247BFF]" /> {f.label}
      </label>
    );
  }
  return (
    <div className={f.type === "textarea" || f.type === "list" ? "sm:col-span-2" : ""}>
      <label htmlFor={id} className="label">{f.label}{f.required && " *"}</label>
      {f.type === "textarea" || f.type === "list" ? (
        <textarea id={id} name={f.name} defaultValue={v} rows={f.type === "list" ? 3 : 4} className="input resize-y" />
      ) : f.type === "select" ? (
        <select id={id} name={f.name} defaultValue={v || f.options?.[0]} className="input">{f.options?.map((o) => <option key={o} value={o} className="bg-ink-2">{o}</option>)}</select>
      ) : f.type === "image" ? (
        <div className="space-y-2">
          <input id={id} name={f.name} defaultValue={v} placeholder="Paste a link, or upload below" className="input" />
          <input type="file" name={`${f.name}__file`} accept={f.name === "resume_url" ? ".pdf,image/*" : "image/*"} className="block w-full text-xs text-muted file:mr-3 file:rounded-full file:border-0 file:bg-brand/20 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white" />
        </div>
      ) : (
        <input id={id} name={f.name} defaultValue={v} required={f.required} type={f.type === "number" ? "number" : f.type === "url" ? "url" : "text"} className="input" />
      )}
      {f.hint && <p className="mt-1 text-xs text-white/40">{f.hint}</p>}
    </div>
  );
}
