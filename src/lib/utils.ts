import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

// Order: explicit setting → Vercel's automatic production domain → localhost (dev only).
// The Vercel fallback means emails, canonical/OG tags and the sitemap never point at localhost after a deploy,
// even if NEXT_PUBLIC_SITE_URL was forgotten. Still set NEXT_PUBLIC_SITE_URL to your final custom domain.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");
export const OWNER_WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919765745006").replace(/\D/g, "");

/** Normalise any phone input to international digits (wa.me format, no "+"). */
export function toWaNumber(input: string | null | undefined): string {
  return (input ?? "").replace(/\D/g, "").replace(/^00/, "");
}

export function waLink(number: string, text?: string) {
  const n = toWaNumber(number);
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export const ownerWaLink = (text?: string) => waLink(OWNER_WHATSAPP, text);

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatDate(d: string | Date | null | undefined, withTime = false) {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Asia/Kolkata",
  });
}

export function formatMoney(amount: number | string | null | undefined, currency = "INR") {
  if (amount === null || amount === undefined || amount === "") return "—";
  const n = Number(amount);
  if (Number.isNaN(n)) return "—";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
}

export const lines = (s: FormDataEntryValue | null | undefined): string[] =>
  String(s ?? "")
    .split(/\r?\n|,/)
    .map((x) => x.trim())
    .filter(Boolean);
