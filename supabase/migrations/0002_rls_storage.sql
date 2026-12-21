-- ============================================================================
-- Migration 0002: Row Level Security + storage buckets
--
-- Model:
--   • Public (anon) can READ only published portfolio content + availability.
--   • Private tables (clients, enquiries, proposals, projects, messages,
--     notifications) have NO public policy → anon/authenticated users can never
--     read or write them directly.
--   • Public enquiry submission and client tracking go through server routes
--     that use the service-role key (server only) after validating input.
--   • The owner (profiles.role = 'owner') can do everything.
-- ============================================================================

do $$
declare t text;
begin
  foreach t in array array['profiles','skills','projects','services','experiences','education',
    'certifications','clients','project_enquiries','proposals','projects_management',
    'project_milestones','messages','notifications','availability_settings']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    -- owner: full access
    execute format('create policy "owner full access" on public.%I for all
                    using (public.is_owner()) with check (public.is_owner())', t);
  end loop;
end $$;

-- ── public read policies (portfolio content only) ─────────────────────────
create policy "public read owner profile" on public.profiles
  for select using (role = 'owner');
create policy "public read active skills" on public.skills
  for select using (is_active);
create policy "public read published projects" on public.projects
  for select using (is_published);
create policy "public read active services" on public.services
  for select using (is_active);
create policy "public read published experiences" on public.experiences
  for select using (is_published);
create policy "public read published education" on public.education
  for select using (is_published);
create policy "public read published certifications" on public.certifications
  for select using (is_published);
create policy "public read availability" on public.availability_settings
  for select using (true);

-- ── storage ───────────────────────────────────────────────────────────────
-- public-assets : avatar, resume, project thumbnails (public read, owner write)
-- enquiry-files : client uploads (PRIVATE; server uploads, owner reads signed URLs)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('public-assets', 'public-assets', true, 10485760,
    array['image/jpeg','image/png','image/webp','application/pdf']),
  ('enquiry-files', 'enquiry-files', false, 5242880,
    array['application/pdf','image/jpeg','image/png','image/webp','text/plain',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "public-assets: anyone can read" on storage.objects
  for select using (bucket_id = 'public-assets');
create policy "public-assets: owner writes" on storage.objects
  for all using (bucket_id = 'public-assets' and public.is_owner())
  with check (bucket_id = 'public-assets' and public.is_owner());
create policy "enquiry-files: owner reads" on storage.objects
  for select using (bucket_id = 'enquiry-files' and public.is_owner());
create policy "enquiry-files: owner deletes" on storage.objects
  for delete using (bucket_id = 'enquiry-files' and public.is_owner());
-- (no insert policy for anon: uploads happen server-side with the service role)
