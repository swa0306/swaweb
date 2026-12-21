import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, Github } from "lucide-react";
import { getPublicData } from "@/lib/data";
import { ProjectThumb } from "@/components/site/project-thumb";
import { Reveal } from "@/components/fx";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const { projects } = await getPublicData();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getPublicData()).projects.find((x) => x.slug === slug);
  if (!p) return {};
  return { title: p.name, description: p.summary ?? undefined, alternates: { canonical: `/projects/${p.slug}` } };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const { projects } = await getPublicData();
  const idx = projects.findIndex((x) => x.slug === slug);
  if (idx === -1) notFound();
  const p = projects[idx];
  const next = projects[(idx + 1) % projects.length];

  return (
    <article className="px-4 pb-24 pt-32 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <Link href="/#projects" className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-white"><ArrowLeft size={16} /> All projects</Link>

        <Reveal>
          <div className="glass glow-border mt-6 overflow-hidden rounded-[2rem] p-2">
            <ProjectThumb name={p.name} src={p.thumbnail_url} className="aspect-[16/8] rounded-[1.6rem]" />
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            {p.status && <span className="badge bg-brand/15 text-[#9fd0ff]"><span className="h-1.5 w-1.5 rounded-full bg-brand" />{p.status}</span>}
          </div>
          <h1 className="mt-4 text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">{p.name}</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">{p.description || p.summary}</p>
          {(p.github_url || p.demo_url) && (
            <div className="mt-7 flex flex-wrap gap-3">
              {p.github_url && <a href={p.github_url} target="_blank" rel="noopener noreferrer" className="btn-ghost"><Github size={16} /> View repository</a>}
              {p.demo_url && <a href={p.demo_url} target="_blank" rel="noopener noreferrer" className="btn-primary"><ExternalLink size={16} /> Live demo</a>}
            </div>
          )}
        </Reveal>

        {p.tech.length > 0 && (
          <Reveal><section className="mt-12"><h2 className="mb-4 text-xl font-bold">Tech stack</h2>
            <ul className="flex flex-wrap gap-2">{p.tech.map((t) => <li key={t} className="chip !px-4 !py-2 text-sm">{t}</li>)}</ul></section></Reveal>
        )}

        {p.features.length > 0 && (
          <Reveal><section className="mt-12"><h2 className="mb-4 text-xl font-bold">Key features</h2>
            <ul className="grid gap-3 sm:grid-cols-2">{p.features.map((f) => (
              <li key={f} className="glass flex items-start gap-3 rounded-2xl p-4 text-sm"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#7cc0ff]" />{f}</li>
            ))}</ul></section></Reveal>
        )}

        <Reveal>
          <div className="glass mt-14 flex flex-col items-start justify-between gap-5 rounded-3xl p-7 sm:flex-row sm:items-center">
            <div><h2 className="text-xl font-bold">Want something like this built?</h2><p className="mt-1 text-sm text-muted">Tell me about your idea and get a tracked quote.</p></div>
            <Link href={`/hire?service=${encodeURIComponent(p.name)}`} className="btn-primary shrink-0">Start a project <ArrowRight size={16} /></Link>
          </div>
        </Reveal>

        {next.slug !== p.slug && (
          <Link href={`/projects/${next.slug}`} className="glass glass-hover mt-6 flex items-center justify-between rounded-2xl p-5">
            <span><span className="block text-xs uppercase tracking-widest text-muted">Next project</span><span className="font-semibold">{next.name}</span></span>
            <ArrowRight size={18} />
          </Link>
        )}
      </div>
    </article>
  );
}
