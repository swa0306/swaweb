/** Declarative description of the portfolio tables the owner can manage from /admin/portfolio. */
export type FieldType = "text" | "textarea" | "list" | "number" | "bool" | "url" | "image" | "select";
export interface FieldDef { name: string; label: string; type: FieldType; options?: string[]; hint?: string; required?: boolean }
export interface TableDef {
  label: string;
  singular: string;
  fields: FieldDef[];
  title: (r: Record<string, unknown>) => string;
  subtitle?: (r: Record<string, unknown>) => string;
  flag: string; // visibility column
  orderBy: string;
}

const s = (v: unknown) => (v == null ? "" : String(v));

export const TABLES: Record<string, TableDef> = {
  skills: {
    label: "Skills", singular: "skill", flag: "is_active", orderBy: "sort_order",
    title: (r) => s(r.name), subtitle: (r) => s(r.category),
    fields: [
      { name: "category", label: "Category", type: "text", required: true, hint: "e.g. Programming, Frontend, Android" },
      { name: "name", label: "Skill", type: "text", required: true },
      { name: "sort_order", label: "Order", type: "number" },
      { name: "is_active", label: "Visible on site", type: "bool" },
    ],
  },
  projects: {
    label: "Projects", singular: "project", flag: "is_published", orderBy: "sort_order",
    title: (r) => s(r.name), subtitle: (r) => s(r.status),
    fields: [
      { name: "name", label: "Project name", type: "text", required: true },
      { name: "slug", label: "URL slug", type: "text", hint: "Leave blank to generate from the name" },
      { name: "status", label: "Status", type: "text", hint: "e.g. In development, Completed, Prototype" },
      { name: "summary", label: "Short summary (cards)", type: "textarea" },
      { name: "description", label: "Full description (project page)", type: "textarea" },
      { name: "tech", label: "Technology stack", type: "list", hint: "One per line or comma-separated" },
      { name: "features", label: "Key features", type: "list", hint: "One per line" },
      { name: "thumbnail_url", label: "Thumbnail", type: "image" },
      { name: "github_url", label: "GitHub repository URL", type: "url", hint: "Only add a real https:// link" },
      { name: "demo_url", label: "Live demo URL", type: "url", hint: "Leave empty if there is no demo" },
      { name: "sort_order", label: "Order", type: "number" },
      { name: "is_published", label: "Published", type: "bool" },
    ],
  },
  services: {
    label: "Services", singular: "service", flag: "is_active", orderBy: "sort_order",
    title: (r) => s(r.title), subtitle: (r) => s(r.icon),
    fields: [
      { name: "title", label: "Service title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "icon", label: "Icon", type: "select", options: ["smartphone", "bug", "globe", "server", "flame", "brain", "database", "code"] },
      { name: "technologies", label: "Technologies", type: "list" },
      { name: "sort_order", label: "Order", type: "number" },
      { name: "is_active", label: "Active (shown on site)", type: "bool" },
    ],
  },
  experiences: {
    label: "Experience", singular: "entry", flag: "is_published", orderBy: "sort_order",
    title: (r) => s(r.title), subtitle: (r) => s(r.kind),
    fields: [
      { name: "kind", label: "Type", type: "select", options: ["experience", "volunteering", "competition", "presentation"] },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "organization", label: "Organization", type: "text" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "start_label", label: "Start (e.g. Jun 2025)", type: "text" },
      { name: "end_label", label: "End (e.g. Aug 2025 / Present)", type: "text" },
      { name: "sort_order", label: "Order", type: "number" },
      { name: "is_published", label: "Published", type: "bool" },
    ],
  },
  education: {
    label: "Education", singular: "entry", flag: "is_published", orderBy: "sort_order",
    title: (r) => s(r.degree), subtitle: (r) => s(r.institution),
    fields: [
      { name: "degree", label: "Degree / programme", type: "text", required: true },
      { name: "institution", label: "Institution", type: "text" },
      { name: "university", label: "University / board", type: "text" },
      { name: "score", label: "Score (e.g. 87.24%)", type: "text" },
      { name: "detail", label: "Details", type: "textarea" },
      { name: "start_label", label: "Start", type: "text" },
      { name: "end_label", label: "End / status", type: "text" },
      { name: "sort_order", label: "Order", type: "number" },
      { name: "is_published", label: "Published", type: "bool" },
    ],
  },
  certifications: {
    label: "Certifications", singular: "certification", flag: "is_published", orderBy: "sort_order",
    title: (r) => s(r.title), subtitle: (r) => s(r.issuer),
    fields: [
      { name: "title", label: "Certification", type: "text", required: true },
      { name: "issuer", label: "Issuer", type: "text" },
      { name: "issued_label", label: "Issued (e.g. Mar 2026)", type: "text" },
      { name: "credential_url", label: "Credential URL", type: "url" },
      { name: "sort_order", label: "Order", type: "number" },
      { name: "is_published", label: "Published", type: "bool" },
    ],
  },
};

export const PROFILE_FIELDS: FieldDef[] = [
  { name: "full_name", label: "Full name", type: "text", required: true },
  { name: "headline", label: "Headline", type: "text" },
  { name: "intro", label: "Hero intro (short)", type: "textarea" },
  { name: "about_journey", label: "About — my journey", type: "textarea" },
  { name: "about_approach", label: "About — problem-solving approach", type: "textarea" },
  { name: "about_freelance", label: "About — freelancing & international work", type: "textarea" },
  { name: "email", label: "Primary email", type: "text" },
  { name: "secondary_email", label: "Secondary email", type: "text", hint: "Double-check the spelling before publishing" },
  { name: "phone", label: "Phone (display)", type: "text" },
  { name: "whatsapp", label: "WhatsApp number (digits, with country code)", type: "text", hint: "e.g. 919765745006" },
  { name: "linkedin_url", label: "LinkedIn URL", type: "url" },
  { name: "github_url", label: "GitHub profile URL", type: "url" },
  { name: "location", label: "Location", type: "text" },
  { name: "avatar_url", label: "Profile photo", type: "image" },
  { name: "resume_url", label: "Resume / CV (PDF)", type: "image" },
];
