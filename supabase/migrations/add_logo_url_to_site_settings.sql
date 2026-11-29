-- ====================================================================
-- SLMS Marine & Offshore Training Center
-- Migration: Add logo_url to public.site_settings
-- ====================================================================

-- 1. Safely add logo_url column with default '/ctc-logo.png'
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
          AND table_name = 'site_settings' 
          AND column_name = 'logo_url'
    ) THEN
        ALTER TABLE public.site_settings 
        ADD COLUMN logo_url TEXT DEFAULT '/ctc-logo.png';
    END IF;
END $$;

-- 2. Backfill existing row(s) where logo_url is NULL or empty
UPDATE public.site_settings
SET logo_url = '/ctc-logo.png'
WHERE logo_url IS NULL OR TRIM(logo_url) = '';

-- 3. Re-grant permissions to anon, authenticated, and service_role
GRANT ALL ON TABLE public.site_settings TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.site_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.site_settings TO anon;

-- 4. Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';
