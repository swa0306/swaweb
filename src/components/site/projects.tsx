import Link from "next/link";
import { ArrowUpRight, ExternalLink, Github } from "lucide-react";
import { Reveal, TiltCard } from "@/components/fx";
import { ProjectThumb } from "./project-thumb";
import type { Project } from "@/lib/types";

export function Projects({ projects }: { projects: Project[] }) {
  return (
    <section id="projects" className="px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <span className="eyebrow">Selected work</span>
          <h2 className="h-section max-w-3xl">Projects that turn <span className="text-gradient">ideas into software.</span></h2>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p, i) => (
            <Reveal key={p.id} delay={(i % 3) * 0.08}>
              <TiltCard className="rounded-[1.7rem]">
                <article className="glass glass-hover group flex h-full flex-col overflow-hidden rounded-[1.7rem]">
                  <Link href={`/projects/${p.slug}`} className="block" aria-label={`View ${p.name}`}>
                    <ProjectThumb name={p.name} src={p.thumbnail_url} className="aspect-[16/10] transition-transform duration-700 group-hover:scale-[1.04]" />
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <h3 className="text-xl font-bold leading-snug">
                        <Link href={`/projects/${p.slug}`} className="after:absolute after:inset-0 after:content-['']">{p.name}</Link>
                      </h3>
                      <ArrowUpRight className="mt-1 shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#7cc0ff]" size={20} />
                    </div>
                    {p.status && <span className="badge mb-3 w-fit bg-brand/15 text-[#9fd0ff]"><span className="h-1.5 w-1.5 rounded-full bg-brand" />{p.status}</span>}
                    <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{p.summary}</p>
                    {p.tech.length > 0 && (
                      <ul className="mt-4 flex flex-wrap gap-1.5">{p.tech.slice(0, 5).map((t) => <li key={t} className="chip !py-0.5 text-[11px]">{t}</li>)}</ul>
                    )}
                    {(p.github_url || p.demo_url) && (
                      <div className="relative z-10 mt-5 flex gap-2">
                        {p.github_url && <a href={p.github_url} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm"><Github size={14} /> GitHub</a>}
                        {p.demo_url && <a href={p.demo_url} target="_blank" rel="noopener noreferrer" className="btn-primary btn-sm"><ExternalLink size={14} /> Live demo</a>}
                      </div>
                    )}
                  </div>
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
