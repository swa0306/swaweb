import Image from "next/image";

/** Real thumbnail if the owner uploaded one; otherwise a deterministic branded cover (never a fake screenshot). */
export function ProjectThumb({ name, src, className = "" }: { name: string; src?: string | null; className?: string }) {
  if (src) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image src={src} alt={`${name} thumbnail`} fill sizes="(max-width:768px) 100vw, 420px" className="object-cover" />
      </div>
    );
  }
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  const hue = 205 + (h % 40); // stay within the blue family
  const initials = name.split(/\s+/).map((w) => w[0]).join("").slice(0, 3).toUpperCase();
  return (
    <div
      className={`relative isolate overflow-hidden ${className}`}
      style={{ background: `linear-gradient(135deg, hsl(${hue} 90% 14%), hsl(${hue + 12} 85% 30%) 60%, hsl(${hue - 8} 100% 52%))` }}
      role="img" aria-label={`${name} cover`}
    >
      <svg aria-hidden className="absolute inset-0 h-full w-full opacity-30" xmlns="http://www.w3.org/2000/svg">
        <defs><pattern id={`g-${h}`} width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="white" strokeOpacity=".35" strokeWidth="1" /></pattern></defs>
        <rect width="100%" height="100%" fill={`url(#g-${h})`} />
      </svg>
      <div aria-hidden className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/20 blur-3xl" />
      <div aria-hidden className="absolute -bottom-12 left-6 h-36 w-36 rounded-full bg-alert/25 blur-3xl" />
      <span className="absolute inset-0 grid place-items-center text-6xl font-black tracking-tighter text-white/90 drop-shadow-[0_8px_30px_rgba(0,0,0,.4)] sm:text-7xl">{initials}</span>
    </div>
  );
}
