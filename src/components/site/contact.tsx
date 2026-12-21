import Link from "next/link";
import { Download, Github, Linkedin, Mail, MapPin, MessageCircle, Phone, ArrowUpRight, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/fx";
import { waLink } from "@/lib/utils";
import type { Profile } from "@/lib/types";

function Card({ icon: Icon, label, value, href, external }: { icon: LucideIcon; label: string; value: string; href?: string; external?: boolean }) {
  const inner = (
    <div className="glass glass-hover group flex h-full items-center gap-4 rounded-2xl p-5">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand/15 text-[#9fd0ff] transition group-hover:bg-brand group-hover:text-white"><Icon size={20} /></span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">{label}</p>
        <p className="mt-0.5 truncate font-medium">{value}</p>
      </div>
      {href && <ArrowUpRight size={18} className="text-muted transition group-hover:text-white" />}
    </div>
  );
  if (!href) return inner;
  return <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="block">{inner}</a>;
}

export function Contact({ profile }: { profile: Profile }) {
  const wa = profile.whatsapp || profile.phone || "";
  return (
    <section id="contact" className="px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <span className="eyebrow">Contact</span>
          <h2 className="h-section max-w-3xl">Have an idea? <span className="text-gradient">Let&apos;s talk.</span></h2>
        </Reveal>
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {profile.email && <Reveal><Card icon={Mail} label="Email" value={profile.email} href={`mailto:${profile.email}`} /></Reveal>}
          {profile.secondary_email && <Reveal delay={0.05}><Card icon={Mail} label="Alternate email" value={profile.secondary_email} href={`mailto:${profile.secondary_email}`} /></Reveal>}
          {wa && <Reveal delay={0.1}><Card icon={MessageCircle} label="WhatsApp" value={profile.phone ?? `+${wa}`} href={waLink(wa, "Hi Swarup, I found your portfolio and would like to discuss a project.")} external /></Reveal>}
          {profile.phone && <Reveal delay={0.15}><Card icon={Phone} label="Phone" value={profile.phone} href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`} /></Reveal>}
          {profile.linkedin_url && <Reveal delay={0.2}><Card icon={Linkedin} label="LinkedIn" value="Swarup Patil" href={profile.linkedin_url} external /></Reveal>}
          {profile.github_url && <Reveal delay={0.22}><Card icon={Github} label="GitHub" value={profile.github_url.replace("https://", "")} href={profile.github_url} external /></Reveal>}
          {profile.location && <Reveal delay={0.25}><Card icon={MapPin} label="Location" value={profile.location} /></Reveal>}
        </div>
        <Reveal delay={0.2}>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/hire" className="btn-primary">Start a project</Link>
            {profile.resume_url && <a href={profile.resume_url} target="_blank" rel="noopener" download className="btn-ghost"><Download size={16} /> Download CV</a>}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
