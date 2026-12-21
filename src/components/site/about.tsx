import { Compass, GraduationCap, Globe2, Lightbulb } from "lucide-react";
import { CountUp, Reveal } from "@/components/fx";
import type { Education, Profile } from "@/lib/types";

export function About({
  profile, education, projectCount, techCount,
}: { profile: Profile; education: Education[]; projectCount: number; techCount: number }) {
  // Only verified numbers: the diploma score you supplied + live counts from your own data.
  const score = education.map((e) => e.score).find((s) => s && /^\d+(\.\d+)?%$/.test(s));
  const stats = [
    ...(score ? [{ v: parseFloat(score), d: 2, s: "%", l: "Diploma score" }] : []),
    { v: projectCount, d: 0, s: "", l: "Portfolio projects" },
    { v: techCount, d: 0, s: "", l: "Technologies" },
    { v: education.length, d: 0, s: "", l: "Academic programmes" },
  ];

  const blocks = [
    { icon: Compass, title: "My journey", text: profile.about_journey },
    { icon: Lightbulb, title: "How I solve problems", text: profile.about_approach },
    { icon: Globe2, title: "Freelancing & international work", text: profile.about_freelance },
  ].filter((b) => b.text);

  return (
    <section id="about" className="relative px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <span className="eyebrow">About me</span>
          <h2 className="h-section max-w-3xl">Student of AI. <span className="text-gradient">Builder of products.</span></h2>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            {blocks.map((b, i) => (
              <Reveal key={b.title} delay={i * 0.08}>
                <div className="glass glass-hover rounded-3xl p-6 sm:p-7">
                  <div className="mb-3 flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/15 text-[#7cc0ff]"><b.icon size={19} /></span>
                    <h3 className="text-lg font-semibold">{b.title}</h3>
                  </div>
                  <p className="leading-relaxed text-muted">{b.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="space-y-4">
            <Reveal delay={0.1}>
              <div className="glass glow-border rounded-3xl p-6 sm:p-7">
                <div className="mb-5 flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/15 text-[#7cc0ff]"><GraduationCap size={19} /></span>
                  <h3 className="text-lg font-semibold">Education</h3>
                </div>
                <ul className="space-y-5">
                  {education.map((e) => (
                    <li key={e.id} className="relative border-l border-white/10 pl-5">
                      <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand shadow-glow-sm" />
                      <p className="font-semibold leading-snug">{e.degree}</p>
                      {e.institution && <p className="mt-1 text-sm text-muted">{e.institution}</p>}
                      {e.university && <p className="text-sm text-muted">{e.university}</p>}
                      <p className="mt-2 flex flex-wrap gap-2">
                        {e.end_label && <span className="chip">{e.end_label}</span>}
                        {e.score && <span className="chip !border-brand/40 !bg-brand/15 text-[#9fd0ff]">{e.score}</span>}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <div className="grid grid-cols-2 gap-4">
              {stats.map((s, i) => (
                <Reveal key={s.l} delay={0.15 + i * 0.06}>
                  <div className="glass rounded-2xl p-5 text-center">
                    <p className="text-gradient text-3xl font-black tabular-nums sm:text-4xl"><CountUp to={s.v} decimals={s.d} suffix={s.s} /></p>
                    <p className="mt-1 text-xs text-muted">{s.l}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
