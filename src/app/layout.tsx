import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { SITE_URL } from "@/lib/utils";

const title = "Swarup Patil | AI & Software Developer | Freelance Developer";
const description =
  "Explore the portfolio of Swarup Sharad Patil, an AI & Software Developer specializing in Android applications, modern web development, backend systems and intelligent digital solutions.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s | Swarup Patil" },
  description,
  keywords: ["Swarup Patil", "AI developer", "Android developer", "freelance developer", "Next.js", "Kotlin", "Python", "India"],
  authors: [{ name: "Swarup Sharad Patil" }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", url: SITE_URL, title, description, siteName: "Swarup Patil",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Swarup Patil — AI & Software Developer" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#050608", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
