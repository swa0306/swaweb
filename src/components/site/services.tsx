import Link from "next/link";
import { ArrowRight, Brain, Bug, Code2, Database, Flame, Globe, Server, Smartphone, type LucideIcon } from "lucide-react";
import { Reveal, TiltCard } from "@/components/fx";
import type { Service } from "@/lib/types";

export const SERVICE_ICONS: Record<string, LucideIcon> = {
  smartphone: Smartphone, bug: Bug, globe: Globe, server: Server, flame: Flame, brain: Brain, database: Database, code: Code2,
};

export function Services({ services }: { services: Service[] }) {
  return (
    <section id="services" className="px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <span className="eyebrow">Freelancing services</span>
          <h2 className="h-section max-w-4xl uppercase">Let&apos;s build something <span className="text-gradient">amazing together.</span></h2>
          <p className="mt-5 max-w-2xl text-muted">Pick a service to start a quote. Every enquiry gets a tracking link so you can follow its progress, review my proposal and chat — all in one place.</p>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => {
            const Icon = SERVICE_ICONS[s.icon] ?? Code2;
            return (
              <Reveal key={s.id} delay={(i % 4) * 0.07}>
                <TiltCard className="rounded-3xl" max={7}>
                  <div className="glass glass-hover group flex h-full flex-col rounded-3xl p-6">
                    <span className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand to-brand-electric text-white shadow-glow-sm transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                      <Icon size={25} />
                    </span>
                    <h3 className="text-lg font-bold leading-snug">{s.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{s.description}</p>
                    <ul className="mt-4 flex flex-wrap gap-1.5">{s.technologies.map((t) => <li key={t} className="chip !py-0.5 text-[11px]">{t}</li>)}</ul>
                    <Link href={`/hire?service=${encodeURIComponent(s.title)}`} className="btn-ghost btn-sm mt-5 w-full justify-between">
                      Get a Quote <ArrowRight size={14} className="transition group-hover:translate-x-1" />
                    </Link>
                  </div>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
