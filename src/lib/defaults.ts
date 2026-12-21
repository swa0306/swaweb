/**
 * Starter content built ONLY from facts supplied by the owner.
 * - Used as a graceful fallback before Supabase is connected, and
 * - importable into the database from Admin → Portfolio → "Import starter content".
 * Project descriptions are short, neutral drafts — edit them (and add tech stack,
 * features, GitHub/demo links) in the dashboard. No links, stats or reviews are invented.
 */
import type { Availability, Certification, Education, Experience, Profile, Project, Service, Skill } from "./types";

export const defaultProfile: Profile = {
  full_name: "Swarup Sharad Patil",
  headline: "AI & Software Developer | Android Developer | Aspiring Freelancer",
  tagline: "AI & Software Developer",
  intro:
    "I build intelligent, scalable and user-focused digital solutions — from Android apps to AI-powered products and modern web platforms.",
  about_journey:
    "I am an Artificial Intelligence and Data Science student who enjoys transforming ideas into practical digital products through technology, creativity and problem-solving. I am building my professional journey through independent projects, technical learning and real-world development experience, including Android development internship work.",
  about_approach:
    "I start from the problem, not the stack: understand the user, break the work into small shippable pieces, build it cleanly, then test and refine. Debugging and iteration are where I learn the most.",
  about_freelance:
    "My goal is to collaborate with startups, businesses and international clients to develop innovative software solutions — remote-friendly, communicative and focused on delivering something that genuinely works.",
  email: "patilswarup60@mail.com",
  // The secondary address supplied was "swaruppatil2303@gmial.com" — "gmial" looks like a typo of "gmail".
  // It is intentionally NOT published until verified. Set it in Admin → Portfolio → Profile.
  secondary_email: null,
  phone: "+91 9765745006",
  whatsapp: "919765745006",
  linkedin_url: "https://www.linkedin.com/in/swarup-patil-468709314/",
  github_url: null,
  location: "Maharashtra, India",
  avatar_url: null,
  resume_url: null,
};

const sk = (category: string, names: string[]): Skill[] =>
  names.map((name, i) => ({ id: `${category}-${name}`, category, name, sort_order: i, is_active: true }));

export const defaultSkills: Skill[] = [
  ...sk("Programming", ["Python", "Java", "Kotlin", "C++", "SQL"]),
  ...sk("Frontend", ["HTML", "CSS", "JavaScript", "React", "Next.js"]),
  ...sk("Android", ["Android Studio", "Kotlin", "XML", "Firebase"]),
  ...sk("Backend", ["Spring Boot", "FastAPI", "REST APIs"]),
  ...sk("Database", ["PostgreSQL", "Firebase", "Room Database"]),
  ...sk("AI & ML", ["Gemini API", "Machine Learning", "Deep Learning", "AI Integration"]),
  ...sk("Tools", ["Git", "GitHub", "VS Code", "Android Studio"]),
];

const proj = (
  i: number,
  slug: string,
  name: string,
  summary: string,
  status = "Portfolio project",
): Project => ({
  id: `p-${slug}`, slug, name, summary, description: summary, tech: [], status, features: [],
  thumbnail_url: null, github_url: null, demo_url: null, sort_order: i, is_published: true,
});

export const defaultProjects: Project[] = [
  proj(0, "edusphere", "EduSphere", "An education-focused project built to make learning and academic workflows simpler."),
  proj(1, "connectsms", "ConnectSMS", "A messaging-oriented project focused on connecting people through SMS."),
  proj(2, "alpha-ai", "Alpha AI", "An AI-powered project exploring intelligent assistance and automation."),
  proj(3, "datasentry-ai", "DataSentry AI", "An AI project centred on monitoring and protecting data."),
  proj(4, "smartlife", "SmartLife", "A smart everyday-life project designed to make daily routines easier."),
  proj(
    5,
    "smart-river-pollution-monitoring-network",
    "Smart River Pollution Monitoring Network",
    "A monitoring network concept for tracking river pollution with connected technology.",
  ),
  proj(6, "nexora", "Nexora", "A software project from my portfolio — details coming soon."),
];

export const defaultServices: Service[] = [
  { id: "s1", title: "Android Application Development", icon: "smartphone", sort_order: 0, is_active: true,
    description: "Native Android apps with clean Material Design interfaces, built to be fast and maintainable.",
    technologies: ["Kotlin", "Java", "Android Studio", "XML"] },
  { id: "s2", title: "Android Bug Fixing & Improvements", icon: "bug", sort_order: 1, is_active: true,
    description: "Diagnose crashes and UI issues, refactor rough edges and improve the apps you already have.",
    technologies: ["Kotlin", "Java", "Debugging", "RecyclerView"] },
  { id: "s3", title: "Website Development", icon: "globe", sort_order: 2, is_active: true,
    description: "Responsive, modern websites and web apps that load fast and look professional on every device.",
    technologies: ["React", "Next.js", "JavaScript", "CSS"] },
  { id: "s4", title: "Backend API Development", icon: "server", sort_order: 3, is_active: true,
    description: "Secure, well-structured REST APIs and backend services for web and mobile products.",
    technologies: ["Spring Boot", "FastAPI", "REST APIs", "Python"] },
  { id: "s5", title: "Firebase Integration", icon: "flame", sort_order: 4, is_active: true,
    description: "Authentication, realtime data, storage and notifications wired into your app with Firebase.",
    technologies: ["Firebase", "Android", "Auth", "Firestore"] },
  { id: "s6", title: "AI Integration", icon: "brain", sort_order: 5, is_active: true,
    description: "Add practical AI features — assistants, automation and smart workflows — to your product.",
    technologies: ["Gemini API", "Machine Learning", "Python"] },
  { id: "s7", title: "Database Integration", icon: "database", sort_order: 6, is_active: true,
    description: "Design schemas and connect your application to reliable, well-indexed databases.",
    technologies: ["PostgreSQL", "SQL", "Room Database", "Firebase"] },
  { id: "s8", title: "Custom Software Development", icon: "code", sort_order: 7, is_active: true,
    description: "Tailor-made software for your specific workflow, from idea and planning to delivery.",
    technologies: ["Python", "Java", "C++", "SQL"] },
];

export const defaultExperiences: Experience[] = [
  { id: "e1", kind: "experience", title: "Android Development Intern", organization: null, sort_order: 0, is_published: true,
    start_label: null, end_label: null,
    description: "UI/UX implementation, Firebase integration, RecyclerView, REST API integration, Material Design components, application debugging and development." },
  { id: "e2", kind: "volunteering", title: "Technova Volunteer", organization: "Technova", sort_order: 1, is_published: true,
    start_label: null, end_label: null, description: "Volunteered in organising and supporting the Technova technical event." },
  { id: "e3", kind: "presentation", title: "Technical Presentations", organization: null, sort_order: 2, is_published: true,
    start_label: null, end_label: null, description: "Presented technical topics and projects to peers and faculty." },
  { id: "e4", kind: "competition", title: "Coding Competitions", organization: null, sort_order: 3, is_published: true,
    start_label: null, end_label: null, description: "Participated in coding competitions to sharpen problem-solving skills." },
];

export const defaultEducation: Education[] = [
  { id: "ed1", degree: "B.Tech — Artificial Intelligence & Data Science", institution: "Dr. D. Y. Patil Technical Campus, Talegaon, Pune",
    university: "Savitribai Phule Pune University", detail: null, score: null, start_label: null, end_label: "Currently pursuing",
    sort_order: 0, is_published: true },
  { id: "ed2", degree: "Diploma in Computer Engineering", institution: "D. Y. Patil Polytechnic, Kolhapur",
    university: null, detail: null, score: "87.24%", start_label: null, end_label: "Completed", sort_order: 1, is_published: true },
];

export const defaultCertifications: Certification[] = [
  { id: "c1", title: "LinkedIn Learning Certification", issuer: "LinkedIn Learning", issued_label: null,
    credential_url: null, sort_order: 0, is_published: true },
];

export const defaultAvailability: Availability = {
  open_to_projects: true, freelance: true, collaborations: true, remote: true, international: true,
  unavailable_message:
    "I am not taking on new projects right now. You can still send a message and I will reply when my schedule opens up.",
};
