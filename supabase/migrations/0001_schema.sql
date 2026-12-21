-- ============================================================================
-- Swarup Patil — Portfolio & Freelancing Platform
-- Migration 0001: schema, constraints, indexes, triggers
-- Run in Supabase → SQL Editor (or `supabase db push`).
-- ============================================================================

create extension if not exists pgcrypto;

-- ── helpers ────────────────────────────────────────────────────────────────
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ── 1. profiles ────────────────────────────────────────────────────────────
-- One row per authenticated user. Only role = 'owner' may use /admin.
create table public.profiles (
  id               uuid primary key references auth.users(id) on delete cascade,
  role             text not null default 'owner' check (role in ('owner')),
  full_name        text not null default 'Swarup Sharad Patil',
  headline         text,
  tagline          text,
  intro            text,
  about_journey    text,
  about_approach   text,
  about_freelance  text,
  email            text,
  secondary_email  text,
  phone            text,
  whatsapp         text,
  linkedin_url     text,
  github_url       text,
  location         text,
  avatar_url       text,
  resume_url       text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- Owner check used by every RLS policy. SECURITY DEFINER so it can read profiles
-- without recursing through profiles' own policies.
create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'owner');
$$;

-- ── 2. skills ──────────────────────────────────────────────────────────────
create table public.skills (
  id          uuid primary key default gen_random_uuid(),
  category    text not null,
  name        text not null,
  sort_order  int  not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  unique (category, name)
);

-- ── 3. projects (public portfolio showcase) ───────────────────────────────
create table public.projects (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name           text not null,
  summary        text,
  description    text,
  tech           text[] not null default '{}',
  status         text,
  features       text[] not null default '{}',
  thumbnail_url  text,
  github_url     text check (github_url is null or github_url ~ '^https://'),
  demo_url       text check (demo_url   is null or demo_url   ~ '^https://'),
  sort_order     int not null default 0,
  is_published   boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ── 4. services ────────────────────────────────────────────────────────────
create table public.services (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  description   text,
  icon          text not null default 'code',
  technologies  text[] not null default '{}',
  sort_order    int not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);

-- ── 5. experiences (experience, volunteering, competitions, presentations) ─
create table public.experiences (
  id            uuid primary key default gen_random_uuid(),
  kind          text not null default 'experience'
                check (kind in ('experience','volunteering','competition','presentation')),
  title         text not null,
  organization  text,
  description   text,
  start_label   text,
  end_label     text,
  sort_order    int not null default 0,
  is_published  boolean not null default true,
  created_at    timestamptz not null default now()
);

-- ── 6. education ───────────────────────────────────────────────────────────
create table public.education (
  id            uuid primary key default gen_random_uuid(),
  degree        text not null,
  institution   text,
  university    text,
  detail        text,
  score         text,
  start_label   text,
  end_label     text,
  sort_order    int not null default 0,
  is_published  boolean not null default true,
  created_at    timestamptz not null default now()
);

-- ── 7. certifications ──────────────────────────────────────────────────────
create table public.certifications (
  id              uuid primary key default gen_random_uuid(),
  title           text not null,
  issuer          text,
  issued_label    text,
  credential_url  text check (credential_url is null or credential_url ~ '^https://'),
  sort_order      int not null default 0,
  is_published    boolean not null default true,
  created_at      timestamptz not null default now()
);

-- ── 8. clients ─────────────────────────────────────────────────────────────
create table public.clients (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text not null unique,
  whatsapp    text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── 9. project_enquiries ───────────────────────────────────────────────────
-- Enquiry review status ONLY. Proposal approval and project execution are
-- tracked in their own tables/columns (see 10 and 11).
create table public.project_enquiries (
  id               uuid primary key default gen_random_uuid(),
  public_id        text not null unique,        -- e.g. ENQ-7K2M9Q (shown to client)
  tracking_token   text not null unique,        -- secret in the tracking link
  client_id        uuid references public.clients(id) on delete set null,
  name             text not null,
  email            text not null,
  whatsapp         text not null,
  category         text not null check (category in
                   ('Android Application','Website Development','AI/ML Project',
                    'Backend Development','API Integration','Custom Software','Other')),
  description      text not null check (char_length(description) between 20 and 5000),
  budget           text,
  deadline         text,
  attachments      jsonb not null default '[]'::jsonb,
  status           text not null default 'new' check (status in
                   ('new','under_review','accepted_for_discussion','info_requested',
                    'discussion_scheduled','proposal_sent','converted','rejected','closed')),
  info_request     text,
  discussion_at    timestamptz,
  owner_notes      text,
  content_hash     text not null,
  ip_hash          text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index on public.project_enquiries (status, created_at desc);
create index on public.project_enquiries (email, created_at desc);
create index on public.project_enquiries (content_hash, created_at desc);
create index on public.project_enquiries (client_id);

-- ── 10. proposals ──────────────────────────────────────────────────────────
create table public.proposals (
  id                    uuid primary key default gen_random_uuid(),
  enquiry_id            uuid not null references public.project_enquiries(id) on delete cascade,
  version               int  not null default 1,
  title                 text not null,
  description           text,
  scope                 text,
  deliverables          text[] not null default '{}',
  cost                  numeric(12,2) check (cost is null or cost >= 0),
  currency              text not null default 'INR' check (char_length(currency) = 3),
  est_completion        date,
  milestones            jsonb not null default '[]'::jsonb,  -- [{title, amount, due}]
  terms                 text,
  status                text not null default 'draft' check (status in
                        ('draft','sent','accepted','rejected','modification_requested','withdrawn')),
  client_response_note  text,
  sent_at               timestamptz,
  responded_at          timestamptz,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  unique (enquiry_id, version)
);
create index on public.proposals (enquiry_id, status);

-- ── 11. projects_management (execution tracking, created on acceptance) ───
create table public.projects_management (
  id            uuid primary key default gen_random_uuid(),
  enquiry_id    uuid not null references public.project_enquiries(id) on delete restrict,
  proposal_id   uuid not null unique references public.proposals(id) on delete restrict,
  client_id     uuid references public.clients(id) on delete set null,
  title         text not null,
  status        text not null default 'confirmed' check (status in
                ('confirmed','in_progress','on_hold','completed','cancelled')),
  progress      int  not null default 0 check (progress between 0 and 100),
  deadline      date,
  budget        numeric(12,2),
  currency      text not null default 'INR',
  deliverables  text[] not null default '{}',
  notes         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index on public.projects_management (status);

-- ── 12. project_milestones ─────────────────────────────────────────────────
create table public.project_milestones (
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid not null references public.projects_management(id) on delete cascade,
  title       text not null,
  amount      numeric(12,2) check (amount is null or amount >= 0),
  due_date    date,
  status      text not null default 'pending' check (status in ('pending','in_progress','done')),
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);
create index on public.project_milestones (project_id, sort_order);

-- ── 13. messages ───────────────────────────────────────────────────────────
create table public.messages (
  id          uuid primary key default gen_random_uuid(),
  enquiry_id  uuid not null references public.project_enquiries(id) on delete cascade,
  sender      text not null check (sender in ('client','owner')),
  body        text not null check (char_length(body) between 1 and 3000),
  read_at     timestamptz,
  created_at  timestamptz not null default now()
);
create index on public.messages (enquiry_id, created_at);

-- ── 14. notifications (owner notification centre) ─────────────────────────
create table public.notifications (
  id          uuid primary key default gen_random_uuid(),
  type        text not null check (type in
              ('new_enquiry','client_message','proposal_accepted','proposal_rejected',
               'proposal_modification','project_update')),
  title       text not null,
  body        text,
  link        text,
  enquiry_id  uuid references public.project_enquiries(id) on delete cascade,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);
create index on public.notifications (is_read, created_at desc);

-- ── 15. availability_settings (single row) ────────────────────────────────
create table public.availability_settings (
  id                   int primary key default 1 check (id = 1),
  open_to_projects     boolean not null default true,
  freelance            boolean not null default true,
  collaborations       boolean not null default true,
  remote               boolean not null default true,
  international        boolean not null default true,
  unavailable_message  text not null default
    'I am not taking on new projects right now. You can still send a message and I will reply when my schedule opens up.',
  updated_at           timestamptz not null default now()
);
insert into public.availability_settings (id) values (1) on conflict do nothing;

-- ── updated_at triggers ────────────────────────────────────────────────────
do $$
declare t text;
begin
  foreach t in array array['profiles','projects','clients','project_enquiries','proposals',
                           'projects_management','availability_settings']
  loop
    execute format('create trigger trg_%1$s_updated before update on public.%1$s
                    for each row execute function public.set_updated_at()', t);
  end loop;
end $$;
