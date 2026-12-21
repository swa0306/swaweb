import Link from "next/link";
import { Background } from "@/components/fx";

export default function NotFound() {
  return (
    <main className="relative grid min-h-screen place-items-center px-6 text-center">
      <Background />
      <div className="relative z-10">
        <p className="text-gradient text-[clamp(6rem,22vw,13rem)] font-black leading-none tracking-tighter">404</p>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">This page drifted out of orbit</h1>
        <p className="mx-auto mt-3 max-w-md text-muted">The link may be broken or the page may have moved. Let&apos;s get you back on track.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">Back to home</Link>
          <Link href="/hire" className="btn-ghost">Start a project</Link>
        </div>
      </div>
    </main>
  );
}
