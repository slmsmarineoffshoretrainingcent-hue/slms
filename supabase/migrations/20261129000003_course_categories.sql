-- ====================================================================
-- SLMS Marine & Offshore Training Center
-- Migration: Course Categories Management System
-- File: 20261129000003_course_categories.sql
-- ====================================================================

-- 1. Create public.course_categories Table (Idempotent)
CREATE TABLE IF NOT EXISTS public.course_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Idempotent column upgrades in case table already existed
ALTER TABLE public.course_categories
    ADD COLUMN IF NOT EXISTS name TEXT,
    ADD COLUMN IF NOT EXISTS slug TEXT,
    ADD COLUMN IF NOT EXISTS description TEXT,
    ADD COLUMN IF NOT EXISTS display_order INT DEFAULT 0,
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW(),
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 2. Indexes for Performance and Filtering
CREATE INDEX IF NOT EXISTS idx_course_categories_slug ON public.course_categories(slug);
CREATE INDEX IF NOT EXISTS idx_course_categories_display_order ON public.course_categories(display_order);
CREATE INDEX IF NOT EXISTS idx_course_categories_is_active ON public.course_categories(is_active);

-- 3. Grants and Row-Level Security
GRANT ALL ON TABLE public.course_categories TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.course_categories TO authenticated, anon;

ALTER TABLE public.course_categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public Read Access for Active Categories" ON public.course_categories;
CREATE POLICY "Public Read Access for Active Categories" 
    ON public.course_categories FOR SELECT 
    USING (is_active = true);

DROP POLICY IF EXISTS "Full Access for Categories Management" ON public.course_categories;
CREATE POLICY "Full Access for Categories Management" 
    ON public.course_categories FOR ALL 
    USING (true) 
    WITH CHECK (true);

-- 4. Trigger for updated_at
DROP TRIGGER IF EXISTS trg_course_categories_updated_at ON public.course_categories;
CREATE TRIGGER trg_course_categories_updated_at
    BEFORE UPDATE ON public.course_categories
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- 5. Seed Default Categories (Idempotent ON CONFLICT (name) DO NOTHING)
INSERT INTO public.course_categories (
    name,
    slug,
    description,
    display_order,
    is_active
) VALUES 
(
    'STCW Standard',
    'stcw-standard',
    'Standard mandatory STCW convention maritime training courses.',
    1,
    true
),
(
    'Survival (BST)',
    'survival-bst',
    'Personal survival techniques, life raft operations, and sea survival.',
    2,
    true
),
(
    'Firefighting',
    'firefighting',
    'Basic and advanced fire prevention, SCBA, and live fire drills.',
    3,
    true
),
(
    'First Aid & Medical',
    'first-aid-medical',
    'Elementary first aid, medical first aid onboard, and CPR training.',
    4,
    true
),
(
    'Maritime Security',
    'maritime-security',
    'ISPS code security training, DSD, and Ship Security Officer certifications.',
    5,
    true
),
(
    'Advanced Courses',
    'advanced-courses',
    'Specialized bridge and engine room resource management simulator training.',
    6,
    true
),
(
    'STCW Engine',
    'stcw-engine',
    'Marine engineering watchkeeping and machinery operation qualifications.',
    7,
    true
),
(
    'STCW Deck',
    'stcw-deck',
    'Deck department navigation, seamanship, and watchkeeping qualifications.',
    8,
    true
),
(
    'Offshore Survival',
    'offshore-survival',
    'Offshore oil & gas safety induction and emergency response courses.',
    9,
    true
)
ON CONFLICT (name) DO NOTHING;

-- 6. Dynamically seed any distinct category values already present in public.courses
DO $$
DECLARE
    r RECORD;
    v_slug TEXT;
    v_base_slug TEXT;
    v_counter INT;
BEGIN
    FOR r IN (
        SELECT DISTINCT TRIM(category) AS cat_name 
        FROM public.courses 
        WHERE category IS NOT NULL AND TRIM(category) <> ''
    ) LOOP
        -- Only insert if name doesn't already exist
        IF NOT EXISTS (
            SELECT 1 FROM public.course_categories 
            WHERE LOWER(name) = LOWER(r.cat_name)
        ) THEN
            v_base_slug := LOWER(REGEXP_REPLACE(REGEXP_REPLACE(r.cat_name, '[^a-zA-Z0-9]+', '-', 'g'), '^-+|-+$', '', 'g'));
            IF v_base_slug = '' OR v_base_slug IS NULL THEN
                v_base_slug := 'category';
            END IF;
            
            v_slug := v_base_slug;
            v_counter := 1;
            
            WHILE EXISTS (SELECT 1 FROM public.course_categories WHERE slug = v_slug) LOOP
                v_slug := v_base_slug || '-' || v_counter;
                v_counter := v_counter + 1;
            END LOOP;

            INSERT INTO public.course_categories (
                name,
                slug,
                description,
                display_order,
                is_active
            ) VALUES (
                r.cat_name,
                v_slug,
                'Category imported from existing course catalog: ' || r.cat_name,
                10 + v_counter,
                true
            )
            ON CONFLICT (name) DO NOTHING;
        END IF;
    END LOOP;
END $$;

-- 7. Comments
COMMENT ON TABLE public.course_categories IS 'Stores maritime course categories, slugs, display orders, and active statuses.';

-- 8. Reload PostgREST Schema Cache
NOTIFY pgrst, 'reload schema';
