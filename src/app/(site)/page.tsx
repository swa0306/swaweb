import { getPublicData } from "@/lib/data";
import { SITE_URL } from "@/lib/utils";
import { Hero } from "@/components/site/hero";
import { About } from "@/components/site/about";
import { Skills } from "@/components/site/skills";
import { Projects } from "@/components/site/projects";
import { Journey } from "@/components/site/journey";
import { Services } from "@/components/site/services";
import { OpenBanner } from "@/components/site/open-banner";
import { Contact } from "@/components/site/contact";

export const revalidate = 60;

export default async function HomePage() {
  const d = await getPublicData();
  const techCount = new Set(d.skills.map((s) => s.name.toLowerCase())).size;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: d.profile.full_name,
    jobTitle: "AI & Software Developer",
    url: SITE_URL,
    image: `${SITE_URL}/images/swarup.jpg`,
    email: d.profile.email ? `mailto:${d.profile.email}` : undefined,
    telephone: d.profile.phone ?? undefined,
    address: { "@type": "PostalAddress", addressRegion: "Maharashtra", addressCountry: "IN" },
    sameAs: [d.profile.linkedin_url, d.profile.github_url].filter(Boolean),
    alumniOf: d.education.map((e) => ({ "@type": "EducationalOrganization", name: e.institution ?? e.degree })),
    knowsAbout: [...new Set(d.skills.map((s) => s.name))],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Hero profile={d.profile} availability={d.availability} />
      <About profile={d.profile} education={d.education} projectCount={d.projects.length} techCount={techCount} />
      <Skills skills={d.skills} />
      <Projects projects={d.projects} />
      <Journey experiences={d.experiences} education={d.education} certifications={d.certifications} />
      <Services services={d.services} />
      <OpenBanner availability={d.availability} />
      <Contact profile={d.profile} />
    </>
  );
}
