# Deployment Guide

Deploy Nova with **Vercel** (app) + **Supabase** (database & auth). Budget ~15 minutes.

## 1. Create the Supabase project

1. Create a project at [supabase.com/dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor** and run each file in `supabase/migrations/` in order (`0001_init.sql`, then `0002_ai_workspace.sql`).
   - Or via CLI: `supabase link --project-ref <ref>` then `supabase db push` (applies all).
3. From **Project Settings → API**, copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` `public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (**server only**)

## 2. Configure authentication

**Authentication → URL Configuration**

- **Site URL:** `https://your-domain.vercel.app`
- **Redirect URLs:** add
  - `https://your-domain.vercel.app/auth/callback`
  - `http://localhost:3000/auth/callback` (for local dev)

**Google OAuth (optional)** — **Authentication → Providers → Google**

1. In Google Cloud Console create an OAuth client (Web application).
2. Authorized redirect URI: `https://<ref>.supabase.co/auth/v1/callback`
3. Paste the Client ID & Secret into Supabase and enable the provider.

**Email** — under **Providers → Email**, keep "Confirm email" on for production. Nova's sign-up flow handles both the confirm-email and instant-session cases.

## 3. Deploy to Vercel

1. Push the repo to GitHub/GitLab and **Import** it in Vercel. Framework preset auto-detects **Next.js**.
2. Add Environment Variables (Production **and** Preview):

   | Key                             | Value                          |
   | ------------------------------- | ------------------------------ |
   | `NEXT_PUBLIC_SUPABASE_URL`      | your Supabase URL              |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon key                       |
   | `SUPABASE_SERVICE_ROLE_KEY`     | service-role key               |
   | `NEXT_PUBLIC_SITE_URL`          | `https://your-domain.vercel.app` |
   | `GEMINI_API_KEY` *(or `ANTHROPIC_API_KEY`)* | enables real AI generation (optional — offline generator used if unset) |

3. Click **Deploy**.
4. After the first deploy, set the real domain in **both** `NEXT_PUBLIC_SITE_URL` and Supabase **Site URL / Redirect URLs**, then redeploy so OAuth and password-reset links resolve correctly.

## 4. Post-deploy checklist

- [ ] Sign up with email → land on `/dashboard`.
- [ ] Sign in with Google (if enabled).
- [ ] Forgot password → email arrives → reset works.
- [ ] Visiting `/dashboard` while logged out redirects to `/login?redirectTo=…`.
- [ ] Create / rename / favorite / archive / delete a project persists across reloads.
- [ ] A second account cannot see the first account's projects (RLS).

## Local production check

```bash
npm run build && npm run start
```

## Troubleshooting

| Symptom                                    | Fix                                                                 |
| ------------------------------------------ | ------------------------------------------------------------------- |
| OAuth returns to `/login?error=auth_callback_failed` | Redirect URL mismatch — align Supabase URLs with `NEXT_PUBLIC_SITE_URL`. |
| Reset-password email link 404s             | Add `/auth/callback` to Supabase **Redirect URLs**.                 |
| Types collapse to `never` after upgrades   | Keep `@supabase/ssr` ≥ 0.12 with `@supabase/supabase-js` ≥ 2.108.   |
| Edge Runtime `process.version` warning     | Benign — emitted by supabase-js in middleware; safe to ignore.      |
| Generation times out on Vercel             | The `/api/projects/[id]/generate` route sets `maxDuration = 60`; ensure your plan allows it. |
| "Offline mode" badge in the builder        | No AI key detected — set `GEMINI_API_KEY` or `ANTHROPIC_API_KEY` and redeploy. |
| Session not persisting                     | Confirm `middleware.ts` is deployed and its `matcher` covers your routes. |
