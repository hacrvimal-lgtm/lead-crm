# EV Cyber Academy — Lead Funnel Landing Page & CRM System

A zero-cost, real-time Next.js + Supabase + Vercel lead qualification funnel (`/`) and protected Admin CRM (`/admin`), built per the **EV Cyber Academy PRD & Technical Specification**.

## Architecture & Features

- **Public Lead Funnel (`/`)**:
  - Dynamic Brand Logo and Founder Portrait (`Vimal — Offensive Security Engineer & Offensive Labs Builder`)
  - Toggleable 16:9 YouTube Strategy Video (`above_form` or `below_form`)
  - Options-based Qualification Lead Form with 10-digit WhatsApp/phone validation and strict price-tier-only Budget Readiness display
  - Server-side Lead Auto-Classification (`SUPER HOT`, `HOT`, `WARM`, `COLD`)
  - Dynamic Post-Submit Thank-You Screen (Paid tiers → WhatsApp pre-filled Strategy Call CTA; `₹0` tier → Join Hacker Hub Community CTA)
  - Live Trust & Social Proof grid (student screenshots + YouTube Shorts embeds)
- **Protected Admin CRM (`/admin`)**:
  - 4-digit PIN gate (default `4101`, editable in Global Settings) backed by an `HttpOnly` signed session cookie
  - **Tab 1 — Overview & Monthly Revenue Tracker**: 4 KPI cards + Monthly Revenue Target progress bar (`SUM(paid_amount)` of `Closed` leads for the current month against `monthly_target`)
  - **Tab 2 — Lead Pipeline**: Stage tabs (`All`, `New`, `Called`, `Meet Booked`, `Offer Sent (24h)`, `Closed`, `Lost`), filters by Tag/Budget/Search, One-Click Call & WhatsApp, `Closed` Exact Paid Amount prompt, follow-up date picker, call notes, and **Supabase Realtime** `INSERT`/`UPDATE` listener with Web Audio chime + Browser Notification alerts
  - **Tab 3 — Trust Proof & Reviews Manager**: Upload/delete student screenshots (`assets` bucket) & add/delete YouTube Shorts
  - **Tab 4 — Dynamic Global Settings**: Upload Brand Logo & Founder Portrait, toggle YouTube URL/position, edit WhatsApp/Hacker Hub links, Thank-You messages, Monthly Target, and Admin PIN

---

## Handover & Deployment Guide (Free Tier)

### 1. Supabase Setup (Free Tier)
1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste the entire contents of [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**.
   - This creates `leads`, `settings` (seeded with `id = 1`, `admin_pin = '4101'`, `whatsapp_number = '9789459354'`, `monthly_target = 200000`), and `reviews`.
   - It also creates the public `assets` Storage bucket and adds `leads` to the `supabase_realtime` publication.
3. From **Project Settings → API**, copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

### 2. Local Development
```bash
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, ADMIN_SESSION_SECRET

npm install
npm run dev
```
- Public Landing Page: `http://localhost:3000/`
- Protected Admin CRM: `http://localhost:3000/admin` (Default PIN: `4101`)

> Note: If `.env.local` is not configured yet, the app runs in an in-memory **Local Demo Mode** so you can preview both `/` and `/admin` immediately.

### 3. Deploy to Vercel (Free Tier)
1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repository in [vercel.com/new](https://vercel.com/new).
3. Add the following **Environment Variables** in Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_SESSION_SECRET` (any random 32+ character string)
4. Click **Deploy**.

### 4. Verification Commands
```bash
npm test
npm run typecheck
npm run build
```
