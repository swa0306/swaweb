"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight, Brain, Download, Mail, Rocket, Smartphone, Sparkles } from "lucide-react";
import { Magnetic } from "@/components/fx";
import type { Availability, Profile } from "@/lib/types";

const PHRASES = [
  "Building Intelligent Digital Experiences.",
  "Turning Ideas Into Real Products.",
  "Developing AI-Powered Applications.",
  "Creating Solutions That Matter.",
];

function Typewriter() {
  const reduce = useReducedMotion();
  const [text, setText] = useState(reduce ? PHRASES[0] : "");
  useEffect(() => {
    if (reduce) { setText(PHRASES[0]); return; }
    let i = 0, j = 0, del = false, t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const full = PHRASES[i];
      j += del ? -1 : 1;
      setText(full.slice(0, j));
      let wait = del ? 28 : 55;
      if (!del && j === full.length) { del = true; wait = 1800; }
      else if (del && j === 0) { del = false; i = (i + 1) % PHRASES.length; wait = 350; }
      t = setTimeout(tick, wait);
    };
    t = setTimeout(tick, 600);
    return () => clearTimeout(t);
  }, [reduce]);
  return (
    <p className="caret min-h-[2.6em] text-xl font-medium text-white/90 sm:min-h-[1.6em] sm:text-2xl" aria-live="off">
      {text}
      <span className="sr-only">{PHRASES.join(" ")}</span>
    </p>
  );
}

export function Hero({ profile, availability }: { profile: Profile; availability: Availability }) {
  const photo = profile.avatar_url || "/images/swarup.jpg";
  const cvHref = profile.resume_url || `mailto:${profile.email ?? ""}?subject=${encodeURIComponent("CV request")}`;
  const hasCv = Boolean(profile.resume_url);

  return (
    <section id="top" className="relative flex min-h-[100svh] items-center overflow-hidden px-4 pb-16 pt-28 sm:px-6 lg:pt-24">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8">
        {/* ── left ── */}
        <div className="order-2 lg:order-1">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="glass inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-xs font-medium text-white/85">
              <span className="relative flex h-2.5 w-2.5">
                {availability.open_to_projects && <span className="absolute inline-flex h-full w-full animate-ring rounded-full bg-emerald-400" />}
                <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${availability.open_to_projects ? "bg-emerald-400" : "bg-white/30"}`} />
              </span>
              {availability.open_to_projects ? "Open to new projects" : "Currently booked"}
            </span>
          </motion.div>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, duration: 0.6 }} className="mt-7 text-lg text-muted sm:text-xl">
            Hello, I&apos;m <span className="font-semibold text-white">Swarup</span> 👋
          </motion.p>

          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14, duration: 0.7 }}
            className="mt-2 text-[clamp(3rem,9.5vw,6.6rem)] font-black leading-[0.92] tracking-[-0.04em]">
            <span className="block">SWARUP</span>
            <span className="text-gradient block">PATIL.</span>
          </motion.h1>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-5 flex items-center gap-3">
            <span className="h-px w-10 bg-brand" />
            <h2 className="text-sm font-semibold uppercase tracking-[0.28em] text-[#7cc0ff] sm:text-base">AI &amp; Software Developer</h2>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-7"><Typewriter /></motion.div>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-4 max-w-xl text-base leading-relaxed text-muted">
            {profile.intro}
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="mt-9 flex flex-wrap items-center gap-3">
            <Magnetic><a href="#projects" className="btn-primary">Explore My Work <ArrowDownRight size={17} /></a></Magnetic>
            <Magnetic><Link href="/hire" className="btn-ghost"><Rocket size={16} /> Hire Me</Link></Magnetic>
            <Magnetic>
              <a href={cvHref} {...(hasCv ? { download: true, target: "_blank", rel: "noopener" } : {})} className="btn-ghost">
                {hasCv ? <Download size={16} /> : <Mail size={16} />} {hasCv ? "Download CV" : "Request CV"}
              </a>
            </Magnetic>
          </motion.div>
        </div>

        {/* ── right: photo ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative order-1 mx-auto w-full max-w-[340px] sm:max-w-[400px] lg:order-2 lg:max-w-[440px]"
        >
          <div aria-hidden className="absolute -inset-10 animate-blob rounded-full bg-brand/35 blur-[90px]" />
          <div className="glass glow-border relative rounded-[2.4rem] p-2.5 shadow-glow">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.9rem] bg-ink-2">
              <Image src={photo} alt="Portrait of Swarup Sharad Patil" fill priority sizes="(max-width:640px) 340px, 440px" className="object-cover object-[50%_12%]" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-brand/10" />
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-2xl glass px-4 py-3">
                <div>
                  <p className="text-sm font-bold leading-tight">Swarup Sharad Patil</p>
                  <p className="text-[11px] text-muted">{profile.location}</p>
                </div>
                <Sparkles size={18} className="text-[#7cc0ff]" />
              </div>
            </div>
          </div>

          <div className="glass absolute -left-4 top-10 hidden animate-float items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold sm:flex lg:-left-10">
            <Smartphone size={15} className="text-[#7cc0ff]" /> Android &amp; Kotlin
          </div>
          <div className="glass absolute -right-3 top-1/3 hidden animate-float-slow items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold sm:flex lg:-right-8">
            <Brain size={15} className="text-[#7cc0ff]" /> AI Integration
          </div>
          <div className="glass absolute -bottom-3 left-8 hidden animate-float items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold [animation-delay:-3s] sm:flex lg:-left-6">
            <span className="h-2 w-2 rounded-full bg-alert" /> Next.js · FastAPI
          </div>
        </motion.div>
      </div>

      <a href="#about" aria-label="Scroll to about" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 md:block">
        <span className="flex h-10 w-6 justify-center rounded-full border border-white/25 pt-2">
          <span className="h-2 w-1 animate-float rounded-full bg-white/70" />
        </span>
      </a>
    </section>
  );
}
