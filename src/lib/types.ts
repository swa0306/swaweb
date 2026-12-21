export interface Profile {
  id?: string;
  full_name: string;
  headline: string | null;
  tagline: string | null;
  intro: string | null;
  about_journey: string | null;
  about_approach: string | null;
  about_freelance: string | null;
  email: string | null;
  secondary_email: string | null;
  phone: string | null;
  whatsapp: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  location: string | null;
  avatar_url: string | null;
  resume_url: string | null;
}

export interface Skill { id: string; category: string; name: string; sort_order: number; is_active: boolean }

export interface Project {
  id: string; slug: string; name: string; summary: string | null; description: string | null;
  tech: string[]; status: string | null; features: string[]; thumbnail_url: string | null;
  github_url: string | null; demo_url: string | null; sort_order: number; is_published: boolean;
}

export interface Service {
  id: string; title: string; description: string | null; icon: string;
  technologies: string[]; sort_order: number; is_active: boolean;
}

export interface Experience {
  id: string; kind: "experience" | "volunteering" | "competition" | "presentation";
  title: string; organization: string | null; description: string | null;
  start_label: string | null; end_label: string | null; sort_order: number; is_published: boolean;
}

export interface Education {
  id: string; degree: string; institution: string | null; university: string | null;
  detail: string | null; score: string | null; start_label: string | null; end_label: string | null;
  sort_order: number; is_published: boolean;
}

export interface Certification {
  id: string; title: string; issuer: string | null; issued_label: string | null;
  credential_url: string | null; sort_order: number; is_published: boolean;
}

export interface Availability {
  open_to_projects: boolean; freelance: boolean; collaborations: boolean;
  remote: boolean; international: boolean; unavailable_message: string;
}

export interface PublicData {
  profile: Profile;
  skills: Skill[];
  projects: Project[];
  services: Service[];
  experiences: Experience[];
  education: Education[];
  certifications: Certification[];
  availability: Availability;
  live: boolean; // true when data came from Supabase
}

export const ENQUIRY_STATUSES = [
  "new", "under_review", "accepted_for_discussion", "info_requested",
  "discussion_scheduled", "proposal_sent", "converted", "rejected", "closed",
] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const ENQUIRY_LABEL: Record<string, string> = {
  new: "New", under_review: "Under review", accepted_for_discussion: "Accepted for discussion",
  info_requested: "Information requested", discussion_scheduled: "Discussion scheduled",
  proposal_sent: "Proposal sent", converted: "Converted to project", rejected: "Declined", closed: "Closed",
};

export const PROPOSAL_LABEL: Record<string, string> = {
  draft: "Draft", sent: "Awaiting your decision", accepted: "Accepted", rejected: "Rejected",
  modification_requested: "Modification requested", withdrawn: "Withdrawn",
};

export const PROJECT_LABEL: Record<string, string> = {
  confirmed: "PROJECT CONFIRMED", in_progress: "In progress", on_hold: "On hold",
  completed: "Completed", cancelled: "Cancelled",
};

export const CATEGORIES = [
  "Android Application", "Website Development", "AI/ML Project", "Backend Development",
  "API Integration", "Custom Software", "Other",
] as const;

export const BUDGETS = [
  "Under ₹25,000 (≈ $300)", "₹25,000 – ₹75,000 (≈ $300 – $900)", "₹75,000 – ₹2,00,000 (≈ $900 – $2,400)",
  "Above ₹2,00,000 (≈ $2,400+)", "Not sure yet — let's discuss",
] as const;

export const DEADLINES = [
  "As soon as possible", "Within 2 weeks", "Within 1 month", "1 – 3 months", "3+ months", "Flexible",
] as const;
