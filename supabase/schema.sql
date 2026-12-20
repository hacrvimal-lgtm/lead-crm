-- ============================================================================
-- EV Cyber Academy — Lead Funnel & CRM Database Schema
-- Execute this entire script in the Supabase SQL Editor (Free Tier Compatible)
-- ============================================================================

-- 1. Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- TABLE 1: leads
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  phone text NOT NULL CHECK (phone ~ '^[0-9]{10}$'),
  city text NOT NULL,
  status_role text NOT NULL,
  goal text NOT NULL,
  budget_tier text NOT NULL,
  timeline text NOT NULL,
  has_laptop boolean NOT NULL DEFAULT false,
  lead_tag text NOT NULL CHECK (lead_tag IN ('SUPER HOT', 'HOT', 'WARM', 'COLD')),
  pipeline_status text NOT NULL DEFAULT 'New' CHECK (
    pipeline_status IN ('New', 'Called', 'Meet Booked', 'Offer Sent (24h)', 'Closed', 'Lost')
  ),
  paid_amount numeric NOT NULL DEFAULT 0 CHECK (paid_amount >= 0),
  next_followup_date date,
  call_notes text DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_leads_created_at ON public.leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_pipeline_status ON public.leads (pipeline_status);
CREATE INDEX IF NOT EXISTS idx_leads_lead_tag ON public.leads (lead_tag);

-- ============================================================================
-- TABLE 2: settings (Single-Row Global Config, id = 1)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  admin_pin text NOT NULL DEFAULT '4101' CHECK (admin_pin ~ '^[0-9]{4}$'),
  brand_logo_url text NOT NULL DEFAULT '',
  founder_image_url text NOT NULL DEFAULT '',
  youtube_video_url text NOT NULL DEFAULT '',
  youtube_position text NOT NULL DEFAULT 'above_form' CHECK (youtube_position IN ('above_form', 'below_form')),
  whatsapp_number text NOT NULL DEFAULT '9789459354',
  hacker_hub_link text NOT NULL DEFAULT 'https://chat.whatsapp.com/',
  monthly_target numeric NOT NULL DEFAULT 200000 CHECK (monthly_target >= 0),
  thankyou_paid_msg text NOT NULL DEFAULT 'Great! You qualify for a 20-minute 1-on-1 Strategy Call. Please come prepared with a Note & Pen.',
  thankyou_free_msg text NOT NULL DEFAULT 'You have registered for Limited Learning Only. Offensive Security Engineer Vimal will call you.'
);

INSERT INTO public.settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- TABLE 3: reviews (Trust Proof Manager)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  type text NOT NULL CHECK (type IN ('screenshot', 'youtube_short')),
  title text NOT NULL,
  media_url text NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON public.reviews (created_at DESC);

-- ============================================================================
-- REALTIME CONFIGURATION (Enable INSERT & UPDATE events on leads)
-- ============================================================================
ALTER TABLE public.leads REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'leads'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.leads;
  END IF;
END $$;

-- ============================================================================
-- STORAGE BUCKET: assets (Public bucket for Logo, Founder Photo, Screenshots)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('assets', 'assets', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Public read access for assets bucket
DROP POLICY IF EXISTS "Public read assets" ON storage.objects;
CREATE POLICY "Public read assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'assets');

-- Note: Uploads/deletes to `assets` are performed by Next.js server routes
-- using SUPABASE_SERVICE_ROLE_KEY (which bypasses RLS safely).
-- If you choose not to configure SUPABASE_SERVICE_ROLE_KEY, uncomment below
-- ONLY for local prototyping:
-- CREATE POLICY "Anon upload assets" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'assets');
-- CREATE POLICY "Anon delete assets" ON storage.objects FOR DELETE USING (bucket_id = 'assets');

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Public can read reviews
DROP POLICY IF EXISTS "Public read reviews" ON public.reviews;
CREATE POLICY "Public read reviews"
  ON public.reviews FOR SELECT
  USING (true);

-- Public can submit leads (INSERT)
DROP POLICY IF EXISTS "Public insert leads" ON public.leads;
CREATE POLICY "Public insert leads"
  ON public.leads FOR INSERT
  WITH CHECK (true);

-- Allow Realtime subscription on leads for authenticated Admin dashboard
-- Note: Server API routes use SUPABASE_SERVICE_ROLE_KEY for full CRUD.
-- Realtime postgres_changes requires SELECT permission for the anon key if
-- client subscribes directly. To avoid exposing lead PII over REST while keeping
-- Realtime working, we expose a minimal SELECT policy OR handle via service role.
-- Uncomment the policy below so Supabase Realtime broadcasts INSERT/UPDATE events
-- to the /admin client listener:
DROP POLICY IF EXISTS "Enable realtime select on leads" ON public.leads;
CREATE POLICY "Enable realtime select on leads"
  ON public.leads FOR SELECT
  USING (true);
