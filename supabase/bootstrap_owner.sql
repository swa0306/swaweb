-- ============================================================================
-- Make YOUR login the portfolio owner. Run ONCE after migrations.
--
-- 1. Supabase → Authentication → Providers → Email: DISABLE "Allow new users to sign up".
-- 2. Supabase → Authentication → Users → "Add user" → your email + a strong password
--    (tick "Auto Confirm User").
-- 3. Replace the email below with that exact email, then run this script.
-- ============================================================================

insert into public.profiles (id, role, full_name, headline, email, phone, whatsapp, linkedin_url, location)
select id, 'owner', 'Swarup Sharad Patil',
       'AI & Software Developer | Android Developer | Aspiring Freelancer',
       'patilswarup60@mail.com', '+91 9765745006', '919765745006',
       'https://www.linkedin.com/in/swarup-patil-468709314/', 'Maharashtra, India'
from auth.users
where email = 'REPLACE_WITH_YOUR_LOGIN_EMAIL'
on conflict (id) do update set role = 'owner';
