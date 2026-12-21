# Swarup Patil — Portfolio & Freelancing Platform

A dual-sided full-stack app: a premium liquid-glass **public portfolio**, a **client enquiry portal** with private tracking links, and a private **owner dashboard** (`/admin`) with leads, proposals, project tracking, a portfolio CMS, availability toggle and notification centre.

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Framer Motion · Lucide · Supabase (Postgres, Auth, Storage, RLS) · Resend (email) · optional WhatsApp Business Cloud API · Vercel.

> The site runs **before** Supabase is connected (it shows starter content built from your details). Enquiries, the dashboard and tracking switch on once the steps below are done.

---

## 1. Run locally

```bash
npm install
cp .env.example .env.local     # then fill it in (step 2)
npm run dev                    # http://localhost:3000
```

## 2. Set up Supabase (≈10 min)

1. Create a project at <https://supabase.com>.
2. **SQL Editor** → run, in order:
   - `supabase/migrations/0001_schema.sql` (15 tables, constraints, indexes, triggers)
   - `supabase/migrations/0002_rls_storage.sql` (Row Level Security + storage buckets)
3. **Authentication → Providers → Email** → turn **OFF** "Allow new users to sign up" (this is a single-owner app).
4. **Authentication → Users → Add user** → your email + a strong password (tick *Auto Confirm*).
5. Open `supabase/bootstrap_owner.sql`, replace `REPLACE_WITH_YOUR_LOGIN_EMAIL`, run it. This makes you the owner.
6. **Project Settings → API** → copy the URL, `anon` key and `service_role` key into `.env.local`.
   The `service_role` key is **server-only** — never prefix it with `NEXT_PUBLIC_`, never commit it.
7. Restart the dev server, open `/admin/login`, sign in, go to **Portfolio** and click **Import starter content**. Everything is now editable.

## 3. Email & WhatsApp (optional but recommended)

- **Email:** create a free account at <https://resend.com>, verify your domain, set `RESEND_API_KEY`, `EMAIL_FROM`, `OWNER_EMAIL`. Without a key, emails are skipped (logged) and everything else still works — in-app notifications always work.
- **WhatsApp click-to-chat** works with no setup (floating button, prefilled messages, dashboard buttons).
- **WhatsApp alerts to you** need the Meta WhatsApp Business Cloud API (`WHATSAPP_CLOUD_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`). Meta only allows free-form messages inside a 24-hour window; for reliable alerts create an approved template.

## 4. Deploy

1. Push to GitHub → import in **Vercel**.
2. Add every variable from `.env.example` in *Project Settings → Environment Variables* (set `NEXT_PUBLIC_SITE_URL` to your real domain, e.g. `https://mysiteswa.vercel.app`). `NEXT_PUBLIC_*` values are baked in at build time, so **redeploy after changing them**. If it is missing, the app falls back to Vercel's production URL (never to localhost on Vercel).
3. Deploy. Then in Supabase → Authentication → URL Configuration, set the Site URL to your domain.
4. **Email:** Resend's default sender (`onboarding@resend.dev`) can only email your own account address. Verify a domain in Resend and set `EMAIL_FROM` before expecting client emails to arrive.

### How file uploads work (and why)
Vercel rejects request bodies over 4.5 MB, so files never pass through the app server. The enquiry API saves the text, then returns one-time signed links; the browser uploads each file (up to 5 × 5 MB) straight to the private `enquiry-files` bucket; `/api/enquiries/finalize` then downloads each file, checks its real bytes (PDF/PNG/… signature, size) and only then shows it to you in the dashboard. If an upload fails, the enquiry is still saved and the client is told to send the file by WhatsApp/email.

## How the deal workflow works

| Stage | Where | Statuses |
|---|---|---|
| Enquiry review | `project_enquiries.status` | new → under_review → accepted_for_discussion / info_requested / discussion_scheduled → proposal_sent → converted · rejected · closed |
| Proposal approval | `proposals.status` | draft → sent → accepted / rejected / modification_requested · withdrawn |
| Project execution | `projects_management.status` | **confirmed** (PROJECT CONFIRMED) → in_progress → on_hold · completed · cancelled |

Accepting an enquiry does **not** commit anyone to anything — a project only exists after the *client accepts a proposal*, which atomically creates the project + milestones and notifies both sides.

Clients get a secret tracking link (`/track/<token>`, 256-bit random, `noindex`) by email: they see status, review proposals, accept / decline / request changes, message you, or jump to WhatsApp.

## Security summary

- RLS enabled **and forced** on all 15 tables. Public can only read published portfolio content; client data has no public policy at all.
- Public writes (enquiries, tracking actions) go through server routes that validate with Zod, then use the service-role key (`server-only` module — it cannot be bundled into client code).
- `/admin/*` guarded twice: middleware **and** `requireOwner()` in every page and server action (verifies the JWT with Supabase *and* the owner role).
- Enquiry endpoint: origin check, IP rate limit, honeypot, minimum-fill-time, per-email daily cap, duplicate-content hash, file type + size + **magic-byte** validation, private storage bucket (owner gets 10-minute signed URLs).
- Proposal responses are atomic (`WHERE status = 'sent'`) so a proposal can only be answered once.
- Security headers (HSTS, frame-deny, nosniff, referrer, permissions policy). Emails HTML-escape all user content.
- **Known limit:** the in-memory rate limiter is per serverless instance. For stricter global limits, swap `src/lib/rate-limit.ts` for Upstash Redis.

## Things to review before going live

- **Secondary email:** you supplied `swaruppatil2303@gmial.com` — "gmial" looks like a typo. It is intentionally *not published*. Add the correct address in Admin → Portfolio → Profile.
- **Project descriptions** are short neutral drafts from the project names. Edit them and add tech stack, features, thumbnails and real GitHub / demo links in Admin → Portfolio → Projects. Nothing is invented: buttons only appear when a link exists.
- **CV:** upload your PDF in Profile → "Resume / CV". Until then the button reads *Request CV* (emails you).
- Experience dates are blank because none were provided — fill them in the dashboard.
- Primary email `…@mail.com` is used as given; confirm it is correct.

## Structure

```
src/app/(site)/      public site, /hire, /projects/[slug], /track/[token]
src/app/admin/       login + dashboard (leads, proposals, projects, portfolio, availability, notifications) + server actions
src/app/api/         enquiries, track/[token]
src/components/      site/, admin/, fx.tsx (animation primitives)
src/lib/             supabase clients, validators, notify (email/WhatsApp), rate-limit, defaults
supabase/            migrations + owner bootstrap
```
