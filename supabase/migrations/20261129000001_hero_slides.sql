-- ====================================================================
-- SLMS Marine & Offshore Training Center
-- Migration: Hero Carousel Slides Table & Idempotent Seed
-- File: 20261129000001_hero_slides.sql
-- ====================================================================

-- 1. Create hero_slides table
CREATE TABLE IF NOT EXISTS public.hero_slides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    badge TEXT,
    title TEXT NOT NULL,
    subtitle TEXT,
    cta_text TEXT DEFAULT 'Explore Courses',
    cta_link TEXT DEFAULT '/courses',
    secondary_cta_text TEXT,
    secondary_cta_link TEXT,
    image_url TEXT NOT NULL,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Trigger for updated_at
DROP TRIGGER IF EXISTS trg_hero_slides_updated_at ON public.hero_slides;
CREATE TRIGGER trg_hero_slides_updated_at
    BEFORE UPDATE ON public.hero_slides
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- 3. Seed initial default slides from HeroCarousel.tsx (Idempotent)
INSERT INTO public.hero_slides (
    id,
    badge,
    title,
    subtitle,
    cta_text,
    cta_link,
    secondary_cta_text,
    secondary_cta_link,
    image_url,
    display_order,
    is_active
) VALUES 
(
    '11111111-1111-4111-a111-111111111111',
    'STCW & Offshore Certified',
    'SLMS Marine & Offshore Training Center',
    'Premier Maritime Academy providing international standard STCW and offshore safety training courses.',
    'Explore Courses',
    '/courses',
    'Verify Certificate',
    '/verify',
    '/ctc-ship-banner.png',
    1,
    true
),
(
    '22222222-2222-4222-a222-222222222222',
    'Advanced Simulation',
    'State-of-the-Art Maritime Simulators',
    'Realistic bridge and engine room simulation compliant with IMO model courses.',
    'View Facilities',
    '/about',
    'Contact Us',
    '/contact',
    '/ctc-simulator-banner.png',
    2,
    true
),
(
    '33333333-3333-4333-a333-333333333333',
    'Safety & Emergency',
    'Advanced Firefighting & Safety Drills',
    'Hands-on live fire combat, BA compressor training, and smoke chamber simulations.',
    'Firefighting Courses',
    '/courses',
    'Enroll Now',
    '/courses',
    '/courses/stcw-firefighting.png',
    3,
    true
),
(
    '44444444-4444-4444-a444-444444444444',
    'Survival at Sea',
    'Personal Survival Techniques & PSCRB',
    'Lifeboat maneuvering, immersion suits, liferaft launching and open water rescue.',
    'Survival Courses',
    '/courses',
    'Course Schedule',
    '/courses',
    '/courses/stcw-survival.png',
    4,
    true
),
(
    '55555555-5555-4555-a555-555555555555',
    'ISPS Code',
    'Ship Security Officer (SSO) & Security Drills',
    'Comprehensive maritime security awareness, anti-piracy, and ship protection officer programs.',
    'Security Courses',
    '/courses',
    'Contact Registrar',
    '/contact',
    '/courses/stcw-sso.png',
    5,
    true
)
ON CONFLICT (id) DO NOTHING;

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies
-- Allow public reading of active slides
DROP POLICY IF EXISTS "Public Read Access for active hero_slides" ON public.hero_slides;
CREATE POLICY "Public Read Access for active hero_slides"
    ON public.hero_slides FOR SELECT
    USING (is_active = true);

-- Allow full access for admin and service_role management
DROP POLICY IF EXISTS "Full Access for Admin Management on hero_slides" ON public.hero_slides;
CREATE POLICY "Full Access for Admin Management on hero_slides"
    ON public.hero_slides FOR ALL
    USING (true)
    WITH CHECK (true);

-- 6. Grant Permissions for anon, authenticated, and service_role
GRANT ALL ON TABLE public.hero_slides TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.hero_slides TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.hero_slides TO anon;

-- 7. Comments
COMMENT ON TABLE public.hero_slides IS 'Dynamic hero banner slides for the home page carousel with optional client-side compressed WebP base64 images.';

-- 8. Reload Schema Cache
NOTIFY pgrst, 'reload schema';
