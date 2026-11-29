-- ====================================================================
-- SLMS Marine & Offshore Training Center
-- Migration: Site Settings & Organization Branding
-- ====================================================================

-- 1. Create site_settings table (single-row config with id = 1)
CREATE TABLE IF NOT EXISTS public.site_settings (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    company_name TEXT NOT NULL DEFAULT 'SLMS Marine & Offshore Training Center',
    short_name TEXT NOT NULL DEFAULT 'SLMS',
    top_bar_tagline TEXT NOT NULL DEFAULT 'SLMS Marine & Offshore Training Center',
    contact_email TEXT NOT NULL DEFAULT 'info@slmsmarine.com',
    contact_phone TEXT NOT NULL DEFAULT '+91 00000 00000',
    address TEXT NOT NULL DEFAULT 'Navi Mumbai, Maharashtra, India',
    footer_description TEXT NOT NULL DEFAULT 'Accredited Maritime & Offshore Training Institute offering STCW & specialized offshore safety certifications.',
    logo_url TEXT DEFAULT '/ctc-logo.png',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Trigger for updated_at
DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
    BEFORE UPDATE ON public.site_settings
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- 3. Seed initial default row if missing
INSERT INTO public.site_settings (
    id,
    company_name,
    short_name,
    top_bar_tagline,
    contact_email,
    contact_phone,
    address,
    footer_description,
    logo_url
) VALUES (
    1,
    'SLMS Marine & Offshore Training Center',
    'SLMS',
    'SLMS Marine & Offshore Training Center',
    'info@slmsmarine.com',
    '+91 00000 00000',
    'Navi Mumbai, Maharashtra, India',
    'Accredited Maritime & Offshore Training Institute offering STCW & specialized offshore safety certifications.',
    '/ctc-logo.png'
)
ON CONFLICT (id) DO NOTHING;

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies
DROP POLICY IF EXISTS "Public Read Access for site_settings" ON public.site_settings;
CREATE POLICY "Public Read Access for site_settings"
    ON public.site_settings FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Public / Admin Update Access for site_settings" ON public.site_settings;
CREATE POLICY "Public / Admin Update Access for site_settings"
    ON public.site_settings FOR ALL
    USING (true)
    WITH CHECK (true);

-- 6. Grant Permissions for anon, authenticated, and service_role
GRANT ALL ON TABLE public.site_settings TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.site_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.site_settings TO anon;

-- 7. Comments
COMMENT ON TABLE public.site_settings IS 'Global dynamic organization branding, contact info, and header/footer configuration for SLMS.';

-- 8. Reload Schema Cache
NOTIFY pgrst, 'reload schema';
