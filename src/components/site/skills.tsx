"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BrainCircuit, Database, LayoutTemplate, Server, Smartphone, Terminal, Wrench, Layers, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/fx";
import { cn } from "@/lib/utils";
import type { Skill } from "@/lib/types";

const ICONS: Record<string, LucideIcon> = {
  Programming: Terminal, Frontend: LayoutTemplate, Android: Smartphone, Backend: Server,
  Database: Database, "AI & ML": BrainCircuit, Tools: Wrench,
};

export function Skills({ skills }: { skills: Skill[] }) {
  const groups = useMemo(() => {
    const m = new Map<string, Skill[]>();
    skills.forEach((s) => m.set(s.category, [...(m.get(s.category) ?? []), s]));
    return [...m.entries()];
  }, [skills]);
  const [active, setActive] = useState<string>("All");
  const visible = active === "All" ? groups : groups.filter(([c]) => c === active);

  return (
    <section id="skills" className="px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <span className="eyebrow">Skills &amp; technologies</span>
          <h2 className="h-section max-w-3xl">The toolkit behind <span className="text-gradient">every build.</span></h2>
        </Reveal>

        <div role="tablist" aria-label="Skill categories" className="-mx-4 mt-10 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          {["All", ...groups.map(([c]) => c)].map((c) => (
            <button
              key={c} role="tab" aria-selected={active === c} onClick={() => setActive(c)}
              className={cn(
                "shrink-0 rounded-full border px-5 py-2.5 text-sm font-medium transition",
                active === c ? "border-brand bg-brand text-white shadow-glow-sm" : "border-white/10 bg-white/[0.04] text-muted hover:text-white",
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <motion.div layout className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map(([cat, items]) => {
              const Icon = ICONS[cat] ?? Layers;
              return (
                <motion.div
                  layout key={cat}
                  initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.35 }}
                  className="glass glass-hover group rounded-3xl p-6"
                >
                  <div className="mb-5 flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand/30 to-brand-electric/10 text-[#9fd0ff] transition-transform duration-500 group-hover:rotate-[10deg] group-hover:scale-110">
                      <Icon size={20} />
                    </span>
                    <h3 className="text-lg font-semibold">{cat}</h3>
                  </div>
                  <ul className="flex flex-wrap gap-2">
                    {items.map((s) => (
                      <li key={s.id} className="chip transition hover:-translate-y-0.5 hover:border-brand/60 hover:bg-brand/15 hover:text-white">{s.name}</li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
