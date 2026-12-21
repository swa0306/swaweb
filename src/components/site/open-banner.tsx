import Link from "next/link";
import { CheckCircle2, Globe2, Handshake, Laptop, MessageCircle, Rocket, type LucideIcon } from "lucide-react";
import { Magnetic, Reveal } from "@/components/fx";
import { ownerWaLink } from "@/lib/utils";
import type { Availability } from "@/lib/types";

export function OpenBanner({ availability }: { availability: Availability }) {
  const indicators: { on: boolean; label: string; icon: LucideIcon }[] = [
    { on: availability.freelance, label: "Available for Freelance Projects", icon: Rocket },
    { on: availability.collaborations, label: "Open to Collaborations", icon: Handshake },
    { on: availability.remote, label: "Available for Remote Projects", icon: Laptop },
    { on: availability.international, label: "Interested in International Opportunities", icon: Globe2 },
  ];

  if (!availability.open_to_projects) {
    return (
      <section className="px-4 py-16 sm:px-6">
        <Reveal>
          <div className="glass mx-auto max-w-4xl rounded-[2rem] p-8 text-center sm:p-12">
            <span className="badge mx-auto bg-white/10 text-white/70"><span className="h-1.5 w-1.5 rounded-full bg-white/40" /> Currently unavailable</span>
            <h2 className="mt-5 text-2xl font-bold sm:text-3xl">Not taking new projects right now</h2>
            <p className="mx-auto mt-3 max-w-xl text-muted">{availability.unavailable_message}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/hire" className="btn-ghost">Send a message anyway</Link>
              <a href={ownerWaLink("Hi Swarup, I'd like to stay in touch about a future project.")} target="_blank" rel="noopener noreferrer" className="btn-ghost"><MessageCircle size={16} /> WhatsApp</a>
            </div>
          </div>
        </Reveal>
      </section>
    );
  }

  return (
    <section className="px-4 py-16 sm:px-6 md:py-24">
      <Reveal>
        <div className="glass glow-border relative mx-auto max-w-6xl overflow-hidden rounded-[2.2rem] p-8 sm:p-12 lg:p-16">
          <div aria-hidden className="absolute -right-24 -top-24 h-80 w-80 animate-blob rounded-full bg-brand/40 blur-[110px]" />
          <div aria-hidden className="absolute -bottom-24 -left-16 h-64 w-64 animate-blob-slow rounded-full bg-alert/15 blur-[110px]" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <span className="badge bg-emerald-500/15 text-emerald-300">
                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ring rounded-full bg-emerald-400" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" /></span>
                Available now
              </span>
              <h2 className="mt-5 text-4xl font-black uppercase leading-[0.98] tracking-tight sm:text-5xl lg:text-6xl">
                Open to <span className="text-gradient">new opportunities</span>
              </h2>
              <p className="mt-5 max-w-xl leading-relaxed text-white/70">
                I&apos;m currently open to freelance projects, software development collaborations, startup partnerships and exciting technology opportunities.
              </p>
              <div className="mt-8">
                <Magnetic><Link href="/hire" className="btn-primary !px-8 !py-4 text-base uppercase tracking-wide"><Rocket size={18} /> Start a project with me</Link></Magnetic>
              </div>
            </div>
            <ul className="grid gap-3">
              {indicators.filter((x) => x.on).map((x) => (
                <li key={x.label} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-sm font-medium">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/20 text-[#9fd0ff]"><x.icon size={17} /></span>
                  <span className="flex-1">{x.label}</span>
                  <CheckCircle2 size={17} className="text-emerald-400" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
