import "server-only";
import { anonClient } from "./supabase/admin";
import {
  defaultAvailability, defaultCertifications, defaultEducation, defaultExperiences,
  defaultProfile, defaultProjects, defaultServices, defaultSkills,
} from "./defaults";
import type { Availability, Profile, Project, PublicData } from "./types";

/** Public portfolio content. Falls back to starter content when Supabase isn't connected or a table is empty. */
export async function getPublicData(): Promise<PublicData> {
  const sb = anonClient();
  const fallback: PublicData = {
    profile: defaultProfile, skills: defaultSkills, projects: defaultProjects, services: defaultServices,
    experiences: defaultExperiences, education: defaultEducation, certifications: defaultCertifications,
    availability: defaultAvailability, live: false,
  };
  if (!sb) return fallback;

  try {
    const [profile, skills, projects, services, experiences, education, certs, avail] = await Promise.all([
      sb.from("profiles").select("*").eq("role", "owner").limit(1).maybeSingle(),
      sb.from("skills").select("*").eq("is_active", true).order("sort_order"),
      sb.from("projects").select("*").eq("is_published", true).order("sort_order"),
      sb.from("services").select("*").eq("is_active", true).order("sort_order"),
      sb.from("experiences").select("*").eq("is_published", true).order("sort_order"),
      sb.from("education").select("*").eq("is_published", true).order("sort_order"),
      sb.from("certifications").select("*").eq("is_published", true).order("sort_order"),
      sb.from("availability_settings").select("*").eq("id", 1).maybeSingle(),
    ]);

    return {
      profile: { ...defaultProfile, ...stripNulls(profile.data) } as Profile,
      skills: skills.data?.length ? skills.data : defaultSkills,
      projects: projects.data?.length ? projects.data : defaultProjects,
      services: services.data?.length ? services.data : defaultServices,
      experiences: experiences.data?.length ? experiences.data : defaultExperiences,
      education: education.data?.length ? education.data : defaultEducation,
      certifications: certs.data?.length ? certs.data : defaultCertifications,
      availability: (avail.data as Availability | null) ?? defaultAvailability,
      live: true,
    };
  } catch {
    return fallback;
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const { projects } = await getPublicData();
  return projects.find((p) => p.slug === slug) ?? null;
}

function stripNulls<T extends Record<string, unknown> | null>(row: T) {
  if (!row) return {};
  return Object.fromEntries(Object.entries(row).filter(([, v]) => v !== null && v !== ""));
}
