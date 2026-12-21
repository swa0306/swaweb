import { Award, BriefcaseBusiness, GraduationCap, HeartHandshake, Mic2, Trophy, ExternalLink, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/fx";
import type { Certification, Education, Experience } from "@/lib/types";

const KIND: Record<Experience["kind"], { icon: LucideIcon; label: string }> = {
  experience: { icon: BriefcaseBusiness, label: "Experience" },
  volunteering: { icon: HeartHandshake, label: "Volunteering" },
  presentation: { icon: Mic2, label: "Presentation" },
  competition: { icon: Trophy, label: "Competition" },
};

type Item = { key: string; icon: LucideIcon; tag: string; title: string; sub?: string | null; meta?: string; text?: string | null; badge?: string | null };

export function Journey({ experiences, education, certifications }: { experiences: Experience[]; education: Education[]; certifications: Certification[] }) {
  const items: Item[] = [
    ...education.map((e): Item => ({
      key: `ed-${e.id}`, icon: GraduationCap, tag: "Education", title: e.degree,
      sub: [e.institution, e.university].filter(Boolean).join(" · "),
      meta: [e.start_label, e.end_label].filter(Boolean).join(" — "), text: e.detail, badge: e.score,
    })),
    ...experiences.map((x): Item => ({
      key: `ex-${x.id}`, icon: KIND[x.kind].icon, tag: KIND[x.kind].label, title: x.title, sub: x.organization,
      meta: [x.start_label, x.end_label].filter(Boolean).join(" — "), text: x.description,
    })),
  ];

  return (
    <section id="journey" className="px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <span className="eyebrow">Experience &amp; education</span>
          <h2 className="h-section max-w-3xl">The path so far, <span className="text-gradient">still being written.</span></h2>
        </Reveal>

        <ol className="relative mt-14 space-y-6 before:absolute before:left-[19px] before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-gradient-to-b before:from-brand before:via-white/10 before:to-transparent md:before:left-1/2">
          {items.map((it, i) => (
            <li key={it.key} className={`relative pl-14 md:w-1/2 md:pl-0 ${i % 2 === 0 ? "md:pr-14" : "md:ml-auto md:pl-14"}`}>
              <span className={`absolute left-0 top-5 grid h-10 w-10 place-items-center rounded-full border border-brand/50 bg-ink text-[#9fd0ff] shadow-glow-sm ${i % 2 === 0 ? "md:left-auto md:right-[-20px]" : "md:left-[-20px]"}`}>
                <it.icon size={17} />
              </span>
              <Reveal delay={0.05} y={20}>
                <div className="glass glass-hover rounded-3xl p-6">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="badge bg-brand/15 text-[#9fd0ff]">{it.tag}</span>
                    {it.meta && <span className="text-xs text-muted">{it.meta}</span>}
                    {it.badge && <span className="badge bg-emerald-500/15 text-emerald-300">{it.badge}</span>}
                  </div>
                  <h3 className="text-lg font-bold leading-snug">{it.title}</h3>
                  {it.sub && <p className="mt-1 text-sm text-[#9fd0ff]/90">{it.sub}</p>}
                  {it.text && <p className="mt-3 text-sm leading-relaxed text-muted">{it.text}</p>}
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        {certifications.length > 0 && (
          <div className="mt-16">
            <Reveal><h3 className="mb-5 flex items-center gap-2 text-xl font-bold"><Award className="text-[#7cc0ff]" size={22} /> Certifications</h3></Reveal>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {certifications.map((c, i) => (
                <Reveal key={c.id} delay={i * 0.06}>
                  <div className="glass glass-hover flex items-start gap-4 rounded-2xl p-5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand/15 text-[#9fd0ff]"><Award size={20} /></span>
                    <div className="min-w-0">
                      <p className="font-semibold leading-snug">{c.title}</p>
                      <p className="mt-0.5 text-sm text-muted">{[c.issuer, c.issued_label].filter(Boolean).join(" · ")}</p>
                      {c.credential_url && (
                        <a href={c.credential_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-[#7cc0ff] hover:underline">
                          View credential <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
