import type { Metadata } from "next";
import { ShieldCheck, Clock, FileSearch } from "lucide-react";
import { HireForm } from "@/components/site/hire-form";
import { getPublicData } from "@/lib/data";
import { Reveal } from "@/components/fx";

export const metadata: Metadata = {
  title: "Start a project",
  description: "Tell Swarup Patil about your project. Get a tracked enquiry, a proposal and direct communication in one place.",
  alternates: { canonical: "/hire" },
};
export const revalidate = 60;

export default async function HirePage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  const { availability } = await getPublicData();
  const steps = [
    { icon: FileSearch, t: "1 · Submit", d: "Share your idea, budget and timeline." },
    { icon: Clock, t: "2 · Review", d: "I review it and reply — usually with questions or a proposal." },
    { icon: ShieldCheck, t: "3 · Confirm", d: "Accept the proposal and the project is confirmed." },
  ];
  return (
    <div className="px-4 pb-24 pt-32 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <span className="eyebrow">Client portal</span>
          <h1 className="text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">Let&apos;s build <span className="text-gradient">your project.</span></h1>
          <p className="mt-4 max-w-xl text-muted">Fill in the details below. You&apos;ll get a private tracking link to follow your enquiry, review my proposal and message me directly.</p>
        </Reveal>
        <ol className="mt-8 grid gap-3 sm:grid-cols-3">
          {steps.map((s) => (
            <li key={s.t} className="glass rounded-2xl p-4"><s.icon size={18} className="text-[#7cc0ff]" /><p className="mt-2 text-sm font-bold">{s.t}</p><p className="mt-0.5 text-xs text-muted">{s.d}</p></li>
          ))}
        </ol>
        <div className="mt-8">
          <HireForm initialService={service?.slice(0, 120)} open={availability.open_to_projects} closedMessage={availability.unavailable_message} />
        </div>
      </div>
    </div>
  );
}
