import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { ownerWaLink } from "@/lib/utils";

export function Footer({ name }: { name: string }) {
  return (
    <footer className="border-t border-white/10 px-4 py-10 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-muted sm:flex-row">
        <p>© {new Date().getFullYear()} {name}. Built with Next.js &amp; Supabase.</p>
        <nav aria-label="Footer" className="flex items-center gap-5">
          <Link href="/hire" className="hover:text-white">Hire me</Link>
          <a href="/#projects" className="hover:text-white">Projects</a>
          <a href="/#contact" className="hover:text-white">Contact</a>
          <Link href="/admin/login" className="hover:text-white">Owner login</Link>
        </nav>
      </div>
    </footer>
  );
}

export function WhatsAppFab() {
  return (
    <a
      href={ownerWaLink("Hi Swarup, I found your portfolio and I'd like to discuss a project.")}
      target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#25D366] p-3.5 text-white sm:p-4 shadow-[0_10px_40px_-6px_rgba(37,211,102,0.7)] transition hover:scale-105 active:scale-95 sm:bottom-7 sm:right-7"
    >
      <span aria-hidden className="absolute inset-0 -z-10 animate-ring rounded-full bg-[#25D366]/60" />
      <MessageCircle size={24} fill="currentColor" />
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-300 group-hover:max-w-[120px] group-hover:pr-1 sm:block">Chat with me</span>
    </a>
  );
}
