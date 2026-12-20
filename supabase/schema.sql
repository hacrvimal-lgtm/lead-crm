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

-- Public read/upload/delete policies for assets bucket
-- (Allows Next.js server routes using either SUPABASE_SERVICE_ROLE_KEY or publishable key)
DROP POLICY IF EXISTS "Public read assets" ON storage.objects;
CREATE POLICY "Public read assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'assets');

DROP POLICY IF EXISTS "Allow upload assets" ON storage.objects;
CREATE POLICY "Allow upload assets"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'assets');

DROP POLICY IF EXISTS "Allow update assets" ON storage.objects;
CREATE POLICY "Allow update assets"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'assets');

DROP POLICY IF EXISTS "Allow delete assets" ON storage.objects;
CREATE POLICY "Allow delete assets"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'assets');

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Reviews: public read + admin route write/delete
DROP POLICY IF EXISTS "Public read reviews" ON public.reviews;
CREATE POLICY "Public read reviews"
  ON public.reviews FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Allow insert reviews" ON public.reviews;
CREATE POLICY "Allow insert reviews"
  ON public.reviews FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow delete reviews" ON public.reviews;
CREATE POLICY "Allow delete reviews"
  ON public.reviews FOR DELETE
  USING (true);

-- Leads: public insert + admin/realtime select & update
DROP POLICY IF EXISTS "Public insert leads" ON public.leads;
CREATE POLICY "Public insert leads"
  ON public.leads FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Enable realtime select on leads" ON public.leads;
CREATE POLICY "Enable realtime select on leads"
  ON public.leads FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Allow update leads" ON public.leads;
CREATE POLICY "Allow update leads"
  ON public.leads FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Settings: single-row global config (id = 1)
-- Note: For production hardening, set SUPABASE_SERVICE_ROLE_KEY in Vercel
-- and remove the anon SELECT/UPDATE policies on `settings` so admin_pin stays server-only.
DROP POLICY IF EXISTS "Allow read settings" ON public.settings;
CREATE POLICY "Allow read settings"
  ON public.settings FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Allow insert settings" ON public.settings;
CREATE POLICY "Allow insert settings"
  ON public.settings FOR INSERT
  WITH CHECK (id = 1);

DROP POLICY IF EXISTS "Allow update settings" ON public.settings;
CREATE POLICY "Allow update settings"
  ON public.settings FOR UPDATE
  USING (id = 1)
  WITH CHECK (id = 1);

-- Refresh PostgREST schema cache immediately
NOTIFY pgrst, 'reload schema';
