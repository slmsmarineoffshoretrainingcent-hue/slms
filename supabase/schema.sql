-- ====================================================================
-- Continental Training Center S.A. (CTC Panama - Maritime Training Center)
-- PostgreSQL Complete Database Schema for Supabase
-- ====================================================================

-- --------------------------------------------------------------------
-- 0. Required Extensions
-- --------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- --------------------------------------------------------------------
-- 1. Helper Functions & Triggers
-- --------------------------------------------------------------------

-- Function: Automatic updated_at timestamp maintenance
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function: Auto-generate unique 9-digit numeric identity number for seafarers
CREATE OR REPLACE FUNCTION public.generate_9_digit_identity()
RETURNS TRIGGER AS $$
DECLARE
    new_identity VARCHAR(20);
    exists_count INT;
BEGIN
    IF NEW.identity_number IS NULL OR TRIM(NEW.identity_number) = '' THEN
        LOOP
            new_identity := floor(100000000 + random() * 900000000)::text;
            SELECT COUNT(*) INTO exists_count FROM public.candidates WHERE identity_number = new_identity;
            EXIT WHEN exists_count = 0;
        END LOOP;
        NEW.identity_number := new_identity;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- --------------------------------------------------------------------
-- 2. Custom Types / Enums
-- --------------------------------------------------------------------
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'certificate_status') THEN
        CREATE TYPE public.certificate_status AS ENUM ('VALID', 'EXPIRED', 'REVOKED');
    END IF;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- --------------------------------------------------------------------
-- 3. Table: CANDIDATES (Seafarers / Maritime Trainees)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.candidates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(255) NOT NULL,
    passport_id VARCHAR(100) NOT NULL UNIQUE,
    identity_number VARCHAR(100) UNIQUE,
    rank_position VARCHAR(150),
    nationality VARCHAR(100),
    date_of_birth DATE,
    place_of_birth VARCHAR(150),
    seaman_book_number VARCHAR(100),
    gender VARCHAR(20),
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    emergency_contact VARCHAR(255),
    photo_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Idempotent column upgrades for candidates
ALTER TABLE public.candidates
    ADD COLUMN IF NOT EXISTS full_name VARCHAR(255),
    ADD COLUMN IF NOT EXISTS passport_id VARCHAR(100),
    ADD COLUMN IF NOT EXISTS identity_number VARCHAR(100),
    ADD COLUMN IF NOT EXISTS rank_position VARCHAR(150),
    ADD COLUMN IF NOT EXISTS nationality VARCHAR(100),
    ADD COLUMN IF NOT EXISTS date_of_birth DATE,
    ADD COLUMN IF NOT EXISTS place_of_birth VARCHAR(150),
    ADD COLUMN IF NOT EXISTS seaman_book_number VARCHAR(100),
    ADD COLUMN IF NOT EXISTS gender VARCHAR(20),
    ADD COLUMN IF NOT EXISTS email VARCHAR(255),
    ADD COLUMN IF NOT EXISTS phone VARCHAR(50),
    ADD COLUMN IF NOT EXISTS address TEXT,
    ADD COLUMN IF NOT EXISTS emergency_contact VARCHAR(255),
    ADD COLUMN IF NOT EXISTS photo_url TEXT,
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Ensure Unique constraints on passport_id and identity_number
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'candidates_passport_id_key'
    ) THEN
        ALTER TABLE public.candidates ADD CONSTRAINT candidates_passport_id_key UNIQUE (passport_id);
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'candidates_identity_number_key'
    ) THEN
        ALTER TABLE public.candidates ADD CONSTRAINT candidates_identity_number_key UNIQUE (identity_number);
    END IF;
EXCEPTION
    WHEN others THEN null;
END $$;

-- Trigger: auto-generate identity_number on candidate insert
DROP TRIGGER IF EXISTS set_candidate_identity_number ON public.candidates;
CREATE TRIGGER set_candidate_identity_number
    BEFORE INSERT ON public.candidates
    FOR EACH ROW
    EXECUTE FUNCTION public.generate_9_digit_identity();

-- Trigger: updated_at maintenance for candidates
DROP TRIGGER IF EXISTS trg_candidates_updated_at ON public.candidates;
CREATE TRIGGER trg_candidates_updated_at
    BEFORE UPDATE ON public.candidates
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- --------------------------------------------------------------------
-- 4. Table: COURSES (STCW Maritime Courses)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_code VARCHAR(50) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'STCW',
    description TEXT,
    stcw_ref TEXT DEFAULT 'STCW Reg. VI/1',
    duration_hours INT DEFAULT 16,
    icon_name TEXT DEFAULT 'Anchor',
    image_url TEXT DEFAULT '/courses/stcw-survival.png',
    is_featured BOOLEAN DEFAULT true,
    display_order INT DEFAULT 0,
    syllabus JSONB DEFAULT '[]'::jsonb,
    eligibility TEXT DEFAULT 'Valid Medical Fitness Certificate & Seafarer ID',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Idempotent column upgrades for courses
ALTER TABLE public.courses
    ADD COLUMN IF NOT EXISTS course_code VARCHAR(50),
    ADD COLUMN IF NOT EXISTS title VARCHAR(255),
    ADD COLUMN IF NOT EXISTS category VARCHAR(100) DEFAULT 'STCW',
    ADD COLUMN IF NOT EXISTS description TEXT,
    ADD COLUMN IF NOT EXISTS stcw_ref TEXT DEFAULT 'STCW Reg. VI/1',
    ADD COLUMN IF NOT EXISTS duration_hours INT DEFAULT 16,
    ADD COLUMN IF NOT EXISTS icon_name TEXT DEFAULT 'Anchor',
    ADD COLUMN IF NOT EXISTS image_url TEXT DEFAULT '/courses/stcw-survival.png',
    ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT true,
    ADD COLUMN IF NOT EXISTS display_order INT DEFAULT 0,
    ADD COLUMN IF NOT EXISTS syllabus JSONB DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS eligibility TEXT DEFAULT 'Valid Medical Fitness Certificate & Seafarer ID',
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Trigger: updated_at maintenance for courses
DROP TRIGGER IF EXISTS trg_courses_updated_at ON public.courses;
CREATE TRIGGER trg_courses_updated_at
    BEFORE UPDATE ON public.courses
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- --------------------------------------------------------------------
-- 5. Table: CERTIFICATES (Issued Maritime Certification & QR Verification)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    certificate_number VARCHAR(100) NOT NULL UNIQUE,
    candidate_id UUID NOT NULL REFERENCES public.candidates(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
    issue_date DATE NOT NULL,
    expiry_date DATE,
    status public.certificate_status NOT NULL DEFAULT 'VALID',
    verification_hash VARCHAR(255) NOT NULL UNIQUE,
    salutation VARCHAR(20) DEFAULT 'Mr.',
    stcw_regulation TEXT DEFAULT 'Regulation III/5, Section A-III/5, Table III/5 of the IMO International Convention on Standards of Training, Certification and Watchkeeping for Seafarers STCW 1978, as amended',
    resolution_number VARCHAR(100) DEFAULT 'DGGM-CFM-005-2025',
    resolution_date DATE DEFAULT '2024-02-06',
    resolution_expiry DATE DEFAULT '2026-06-12',
    held_from DATE DEFAULT '2026-03-10',
    held_to DATE DEFAULT '2026-04-10',
    course_mode VARCHAR(50) DEFAULT 'Presential',
    conducted_at VARCHAR(150) DEFAULT 'AZERBAIJAN',
    validity_years_text VARCHAR(100) DEFAULT '(THIS CERTIFICATE IS VALID FOR FIVE (5) YEARS)',
    revision_code VARCHAR(50) DEFAULT 'REV. 2/2025',
    numeric_hash VARCHAR(50) DEFAULT '35830462448604',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Idempotent column upgrades for certificates
ALTER TABLE public.certificates
    ADD COLUMN IF NOT EXISTS certificate_number VARCHAR(100),
    ADD COLUMN IF NOT EXISTS candidate_id UUID,
    ADD COLUMN IF NOT EXISTS course_id UUID,
    ADD COLUMN IF NOT EXISTS issue_date DATE,
    ADD COLUMN IF NOT EXISTS expiry_date DATE,
    ADD COLUMN IF NOT EXISTS status public.certificate_status DEFAULT 'VALID',
    ADD COLUMN IF NOT EXISTS verification_hash VARCHAR(255),
    ADD COLUMN IF NOT EXISTS salutation VARCHAR(20) DEFAULT 'Mr.',
    ADD COLUMN IF NOT EXISTS stcw_regulation TEXT DEFAULT 'Regulation III/5, Section A-III/5, Table III/5 of the IMO International Convention on Standards of Training, Certification and Watchkeeping for Seafarers STCW 1978, as amended',
    ADD COLUMN IF NOT EXISTS resolution_number VARCHAR(100) DEFAULT 'DGGM-CFM-005-2025',
    ADD COLUMN IF NOT EXISTS resolution_date DATE DEFAULT '2024-02-06',
    ADD COLUMN IF NOT EXISTS resolution_expiry DATE DEFAULT '2026-06-12',
    ADD COLUMN IF NOT EXISTS held_from DATE DEFAULT '2026-03-10',
    ADD COLUMN IF NOT EXISTS held_to DATE DEFAULT '2026-04-10',
    ADD COLUMN IF NOT EXISTS course_mode VARCHAR(50) DEFAULT 'Presential',
    ADD COLUMN IF NOT EXISTS conducted_at VARCHAR(150) DEFAULT 'AZERBAIJAN',
    ADD COLUMN IF NOT EXISTS validity_years_text VARCHAR(100) DEFAULT '(THIS CERTIFICATE IS VALID FOR FIVE (5) YEARS)',
    ADD COLUMN IF NOT EXISTS revision_code VARCHAR(50) DEFAULT 'REV. 2/2025',
    ADD COLUMN IF NOT EXISTS numeric_hash VARCHAR(50) DEFAULT '35830462448604',
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Ensure conducted_at is VARCHAR(150)
DO $$ 
BEGIN 
    IF EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
          AND table_name = 'certificates' 
          AND column_name = 'conducted_at' 
          AND data_type = 'date'
    ) THEN
        ALTER TABLE public.certificates ALTER COLUMN conducted_at TYPE VARCHAR(150) USING conducted_at::varchar;
    END IF;
END $$;

ALTER TABLE public.certificates ALTER COLUMN conducted_at SET DEFAULT 'AZERBAIJAN';

-- Trigger: updated_at maintenance for certificates
DROP TRIGGER IF EXISTS trg_certificates_updated_at ON public.certificates;
CREATE TRIGGER trg_certificates_updated_at
    BEFORE UPDATE ON public.certificates
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- --------------------------------------------------------------------
-- 6. Table: ADMIN USERS (Admin Portal Authentication)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'admin' CHECK (role IN ('superadmin', 'admin', 'editor')),
    last_login TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Idempotent column upgrades for admin_users
ALTER TABLE public.admin_users
    ADD COLUMN IF NOT EXISTS email VARCHAR(255),
    ADD COLUMN IF NOT EXISTS password_hash TEXT,
    ADD COLUMN IF NOT EXISTS full_name VARCHAR(255),
    ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'admin',
    ADD COLUMN IF NOT EXISTS last_login TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Trigger: updated_at maintenance for admin_users
DROP TRIGGER IF EXISTS trg_admin_users_updated_at ON public.admin_users;
CREATE TRIGGER trg_admin_users_updated_at
    BEFORE UPDATE ON public.admin_users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- --------------------------------------------------------------------
-- 7. High-Performance Indexes for Lookups and Verification
-- --------------------------------------------------------------------
-- Candidates Indexes
CREATE INDEX IF NOT EXISTS idx_candidates_passport_id ON public.candidates(passport_id);
CREATE INDEX IF NOT EXISTS idx_candidates_identity_number ON public.candidates(identity_number);
CREATE INDEX IF NOT EXISTS idx_candidates_seaman_book_number ON public.candidates(seaman_book_number);
CREATE INDEX IF NOT EXISTS idx_candidates_full_name ON public.candidates(full_name);

-- Courses Indexes
CREATE INDEX IF NOT EXISTS idx_courses_course_code ON public.courses(course_code);
CREATE INDEX IF NOT EXISTS idx_courses_is_active ON public.courses(is_active);
CREATE INDEX IF NOT EXISTS idx_courses_display_order ON public.courses(display_order);
CREATE INDEX IF NOT EXISTS idx_courses_is_featured ON public.courses(is_featured);

-- Certificates Indexes
CREATE INDEX IF NOT EXISTS idx_certificates_verification_hash ON public.certificates(verification_hash);
CREATE INDEX IF NOT EXISTS idx_certificates_certificate_number ON public.certificates(certificate_number);
CREATE INDEX IF NOT EXISTS idx_certificates_candidate_id ON public.certificates(candidate_id);
CREATE INDEX IF NOT EXISTS idx_certificates_course_id ON public.certificates(course_id);
CREATE INDEX IF NOT EXISTS idx_certificates_status ON public.certificates(status);

-- Admin Users Indexes
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON public.admin_users(email);

-- --------------------------------------------------------------------
-- 7. Table: SITE_SETTINGS (Global Dynamic Organization Branding)
-- --------------------------------------------------------------------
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

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
    BEFORE UPDATE ON public.site_settings
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- --------------------------------------------------------------------
-- 7.1 Table: HERO_SLIDES (Dynamic Home Page Hero Carousel Slides)
-- --------------------------------------------------------------------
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

CREATE INDEX IF NOT EXISTS idx_hero_slides_display_order ON public.hero_slides(display_order);
CREATE INDEX IF NOT EXISTS idx_hero_slides_is_active ON public.hero_slides(is_active);

DROP TRIGGER IF EXISTS trg_hero_slides_updated_at ON public.hero_slides;
CREATE TRIGGER trg_hero_slides_updated_at
    BEFORE UPDATE ON public.hero_slides
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- --------------------------------------------------------------------
-- 7.2. Table: COURSE_CATEGORIES (Dynamic Maritime Course Categories)
-- --------------------------------------------------------------------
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

-- Idempotent column upgrades for course_categories
ALTER TABLE public.course_categories
    ADD COLUMN IF NOT EXISTS name TEXT,
    ADD COLUMN IF NOT EXISTS slug TEXT,
    ADD COLUMN IF NOT EXISTS description TEXT,
    ADD COLUMN IF NOT EXISTS display_order INT DEFAULT 0,
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW(),
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_course_categories_slug ON public.course_categories(slug);
CREATE INDEX IF NOT EXISTS idx_course_categories_display_order ON public.course_categories(display_order);
CREATE INDEX IF NOT EXISTS idx_course_categories_is_active ON public.course_categories(is_active);

DROP TRIGGER IF EXISTS trg_course_categories_updated_at ON public.course_categories;
CREATE TRIGGER trg_course_categories_updated_at
    BEFORE UPDATE ON public.course_categories
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- --------------------------------------------------------------------
-- 8. Row Level Security (RLS) Configuration
-- --------------------------------------------------------------------
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;

-- 8.0 Site Settings Policies & Permissions
DROP POLICY IF EXISTS "Public Read Access for site_settings" ON public.site_settings;
CREATE POLICY "Public Read Access for site_settings" 
    ON public.site_settings FOR SELECT 
    USING (true);

DROP POLICY IF EXISTS "Full Access for site_settings" ON public.site_settings;
CREATE POLICY "Full Access for site_settings" 
    ON public.site_settings FOR ALL 
    USING (true) 
    WITH CHECK (true);

GRANT ALL ON TABLE public.site_settings TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.site_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.site_settings TO anon;

-- 8.0.1 Hero Slides Policies & Permissions
DROP POLICY IF EXISTS "Public Read Access for active hero_slides" ON public.hero_slides;
CREATE POLICY "Public Read Access for active hero_slides"
    ON public.hero_slides FOR SELECT
    USING (is_active = true);

DROP POLICY IF EXISTS "Full Access for Admin Management on hero_slides" ON public.hero_slides;
CREATE POLICY "Full Access for Admin Management on hero_slides"
    ON public.hero_slides FOR ALL
    USING (true)
    WITH CHECK (true);

GRANT ALL ON TABLE public.hero_slides TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.hero_slides TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.hero_slides TO anon;

-- 8.1 Candidates Policies
DROP POLICY IF EXISTS "Public Read Access for Candidates" ON public.candidates;
CREATE POLICY "Public Read Access for Candidates" 
    ON public.candidates FOR SELECT 
    USING (true);

DROP POLICY IF EXISTS "Full Access for Candidates Management" ON public.candidates;
CREATE POLICY "Full Access for Candidates Management" 
    ON public.candidates FOR ALL 
    USING (true) 
    WITH CHECK (true);

-- 8.2 Courses Policies
GRANT ALL ON TABLE public.courses TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.courses TO authenticated, anon;

DROP POLICY IF EXISTS "Public Read Access for Active Courses" ON public.courses;
CREATE POLICY "Public Read Access for Active Courses" 
    ON public.courses FOR SELECT 
    USING (is_active = true);

DROP POLICY IF EXISTS "Full Access for Courses Management" ON public.courses;
CREATE POLICY "Full Access for Courses Management" 
    ON public.courses FOR ALL 
    USING (true) 
    WITH CHECK (true);

-- 8.2.1 Course Categories Policies
GRANT ALL ON TABLE public.course_categories TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.course_categories TO authenticated, anon;

DROP POLICY IF EXISTS "Public Read Access for Active Categories" ON public.course_categories;
CREATE POLICY "Public Read Access for Active Categories" 
    ON public.course_categories FOR SELECT 
    USING (is_active = true);

DROP POLICY IF EXISTS "Full Access for Categories Management" ON public.course_categories;
CREATE POLICY "Full Access for Categories Management" 
    ON public.course_categories FOR ALL 
    USING (true) 
    WITH CHECK (true);

-- 8.3 Certificates Policies
DROP POLICY IF EXISTS "Public Read Access for Certificate Verification" ON public.certificates;
CREATE POLICY "Public Read Access for Certificate Verification" 
    ON public.certificates FOR SELECT 
    USING (true);

DROP POLICY IF EXISTS "Full Access for Certificate Management" ON public.certificates;
CREATE POLICY "Full Access for Certificate Management" 
    ON public.certificates FOR ALL 
    USING (true) 
    WITH CHECK (true);

-- 8.4 Admin Users Policies
DROP POLICY IF EXISTS "Public Read Access for Admin Login" ON public.admin_users;
CREATE POLICY "Public Read Access for Admin Login" 
    ON public.admin_users FOR SELECT 
    USING (true);

DROP POLICY IF EXISTS "Admin Users Self Update Login Timestamp" ON public.admin_users;
CREATE POLICY "Admin Users Self Update Login Timestamp" 
    ON public.admin_users FOR UPDATE 
    USING (true) 
    WITH CHECK (true);

DROP POLICY IF EXISTS "Full Access for Admin Users Management" ON public.admin_users;
CREATE POLICY "Full Access for Admin Users Management" 
    ON public.admin_users FOR ALL 
    USING (true) 
    WITH CHECK (true);

-- --------------------------------------------------------------------
-- 9. Initial Seed Data (Idempotent)
-- --------------------------------------------------------------------

-- Seed Default Admin User
INSERT INTO public.admin_users (email, password_hash, full_name, role)
VALUES ('admin@ctc.com.pa', 'admin123', 'Administrador General CTC', 'superadmin')
ON CONFLICT (email) DO NOTHING;

-- Seed Default Site Settings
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

-- Seed Default STCW Maritime Courses (Full Dynamic Attributes)
INSERT INTO public.courses (
    course_code,
    title,
    category,
    stcw_ref,
    duration_hours,
    icon_name,
    image_url,
    is_featured,
    display_order,
    syllabus,
    eligibility,
    description,
    is_active
) VALUES 
(
    'STCW VI/1-1',
    'Personal Survival Techniques at Sea',
    'survival',
    'Sección A-VI/1-1',
    16,
    'Anchor',
    '/courses/stcw-survival.png',
    true,
    1,
    '["Ship abandonment & muster stations", "Lifejacket & immersion suit donning", "Inflatable liferaft boarding & righting", "Pyrotechnics & distress signaling", "Hypothermia prevention & cold water survival"]'::jsonb,
    '18+ years old, medical fitness certificate for seafarers.',
    'Theoretical and practical training in ship abandonment, lifejacket use, inflatable liferafts, rescue boats, and emergency pyrotechnics.',
    true
),
(
    'STCW VI/1-2',
    'Basic Fire Prevention and Firefighting',
    'firefighting',
    'Sección A-VI/1-2',
    20,
    'Flame',
    '/courses/stcw-firefighting.png',
    true,
    2,
    '["Fire chemistry & classes of fires", "Self-Contained Breathing Apparatus (SCBA)", "Hose line handling & nozzle techniques", "Search and rescue in smoke-filled spaces", "Fixed firefighting systems operation"]'::jsonb,
    'Physical and medical fitness for high-intensity exercises.',
    'Onboard firefighting tactics, SCBA breathing apparatus operation, portable extinguishers, and hose lines in live fire simulation field.',
    true
),
(
    'STCW VI/1-3',
    'Elementary First Aid',
    'first-aid',
    'Sección A-VI/1-3',
    16,
    'HeartPulse',
    '/courses/stcw-firstaid.png',
    true,
    3,
    '["Cardiopulmonary Resuscitation (CPR)", "Severe bleeding & tourniquet control", "Shock management & patient assessment", "Splinting & burn treatment", "Transporting casualties in tight ship spaces"]'::jsonb,
    'None. Open to crew members and officers.',
    'Primary emergency care onboard, CPR, fracture immobilization, hemorrhage control, and casualty transport.',
    true
),
(
    'STCW VI/1-4',
    'Personal Safety and Social Responsibilities (PSSR)',
    'survival',
    'Sección A-VI/1-4',
    12,
    'ShieldCheck',
    '/courses/stcw-pssr.png',
    true,
    4,
    '["MARPOL & marine pollution prevention", "Onboard working relationships & cultural awareness", "Emergency drill protocols & alarms", "Fatigue management & occupational health", "Enclosed space entry safety"]'::jsonb,
    'None.',
    'Understanding occupational safety standards, marine pollution prevention, human relations at sea, and teamwork.',
    true
),
(
    'STCW VI/3',
    'Advanced Firefighting',
    'firefighting',
    'Sección A-VI/3',
    32,
    'Flame',
    '/courses/stcw-advanced-fire.png',
    true,
    5,
    '["Incident command & team leadership", "Fixed CO2, foam, and water mist systems", "Dangerous goods fires & chemical hazards", "Ventilation control during ship fires", "Fire investigation & reporting"]'::jsonb,
    'Basic Firefighting Certificate (STCW VI/1-2).',
    'Command and control of onboard firefighting operations, squad organization, inspection of fixed CO2/foam systems, and risk analysis.',
    true
),
(
    'STCW VI/4-1',
    'Medical First Aid On Board',
    'first-aid',
    'Sección A-VI/4-1',
    28,
    'Stethoscope',
    '/courses/stcw-medical.png',
    true,
    6,
    '["Telemedical Maritime Assistance Service (TMAS)", "Administering prescription injections", "Emergency suturing & wound closure", "Oxygen therapy & airway management", "Onboard pharmacy & controlled drug register"]'::jsonb,
    'Elementary First Aid (STCW VI/1-3).',
    'Emergency medical care, Telemedical Maritime Assistance Service (TMAS), medicine chest management, and emergency suturing.',
    true
),
(
    'STCW VI/5',
    'Ship Security Officer (SSO)',
    'security',
    'Sección A-VI/5 (Código PBIP / ISPS)',
    24,
    'Lock',
    '/courses/stcw-sso.png',
    true,
    7,
    '["ISPS Code requirements & compliance", "Ship Security Assessment (SSA) & SSP creation", "Anti-piracy procedures in High Risk Areas (HRA)", "Security equipment inspection & testing", "Handling stowaways, bomb threats, and hijacking"]'::jsonb,
    'Minimum 12 months sea service as officer or qualified rating.',
    'Training for ship security officers, anti-piracy risk assessments, Ship Security Plans (SSP), and security equipment inspections.',
    true
),
(
    'STCW VI/6-2',
    'Designated Security Duties (DSD)',
    'security',
    'Sección A-VI/6-2',
    16,
    'ShieldCheck',
    '/courses/stcw-dsd.png',
    true,
    8,
    '["Security levels 1, 2, and 3 protocols", "Gangway access control & visitor searches", "Recognition of weapons and explosive devices", "Crowd management during security emergencies", "Security audit logs and reporting"]'::jsonb,
    'General onboard operations knowledge.',
    'Training for seafarers with designated security duties under the International Ship and Port Facility Security (ISPS) Code.',
    true
),
(
    'STCW VI/2-1',
    'Proficiency in Survival Craft and Rescue Boats (PSCRB)',
    'survival',
    'Sección A-VI/2-1',
    32,
    'Anchor',
    '/courses/stcw-pscrb.png',
    true,
    9,
    '["Enclosed lifeboat launching & recovery", "Lifeboat diesel engine operations", "Fast Rescue Boat (FRB) high-speed maneuvers", "Man overboard (MOB) retrieval at sea", "Emergency locator beacons (EPIRBs & SARTs)"]'::jsonb,
    'STCW VI/1 (Basic Safety Training) + 6 months sea service.',
    'Operation, launching, and recovery of totally enclosed lifeboats, fast rescue boats, outboard engine handling, and survivor recovery.',
    true
),
(
    'STCW II/1 - III/1',
    'Bridge & Engine Room Resource Management (BRM/ERM)',
    'advanced',
    'Sección A-II/1 & A-III/1',
    40,
    'Compass',
    '/courses/stcw-brm.png',
    true,
    10,
    '["Bridge team communication & leadership", "Situational awareness & error chaining", "Crisis management & emergency decision making", "Workload and fatigue mitigation", "Simulated heavy weather navigation & failure drills"]'::jsonb,
    'Deck or Engine Officer / Graduated Cadet.',
    'Simulator training for deck and engine officers focusing on leadership, crisis decision making, fatigue management, and safe navigation.',
    true
),
(
    'STCW III/5',
    'ABLE SEAFARER ENGINE',
    'advanced',
    'STCW Reg. III/5',
    40,
    'Anchor',
    '/courses/stcw-brm.png',
    true,
    11,
    '["Engine room watchkeeping duties", "Auxiliary machinery operation & maintenance", "Fuel, oil, and bilge transfer procedures", "Electrical systems & troubleshooting", "Safety & emergency response in machinery spaces"]'::jsonb,
    'Engine rating with sea service.',
    'Training course fulfilling Regulation III/5, Section A-III/5, Table III/5 of the IMO STCW 1978 as amended.',
    true
)
ON CONFLICT (course_code) DO UPDATE SET
    stcw_ref = COALESCE(public.courses.stcw_ref, EXCLUDED.stcw_ref),
    duration_hours = COALESCE(public.courses.duration_hours, EXCLUDED.duration_hours),
    icon_name = COALESCE(public.courses.icon_name, EXCLUDED.icon_name),
    image_url = COALESCE(public.courses.image_url, EXCLUDED.image_url),
    is_featured = COALESCE(public.courses.is_featured, EXCLUDED.is_featured),
    display_order = COALESCE(public.courses.display_order, EXCLUDED.display_order),
    syllabus = CASE 
        WHEN public.courses.syllabus IS NULL OR public.courses.syllabus = '[]'::jsonb 
        THEN EXCLUDED.syllabus 
        ELSE public.courses.syllabus 
    END,
    eligibility = COALESCE(public.courses.eligibility, EXCLUDED.eligibility);

-- Seed Default Hero Carousel Slides (Idempotent)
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

-- Seed Default Course Categories (Idempotent)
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

-- Dynamically seed any distinct category values already present in public.courses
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

-- --------------------------------------------------------------------
-- 10. Table & Column Documentation Comments
-- --------------------------------------------------------------------
COMMENT ON TABLE public.candidates IS 'Stores seafarer personal information, passport IDs, 9-digit identity numbers, ranks, and CDC records.';
COMMENT ON TABLE public.courses IS 'Stores maritime training course definitions, STCW regulations, codes, and operational status.';
COMMENT ON TABLE public.course_categories IS 'Stores maritime course categories, slugs, display orders, and active statuses.';
COMMENT ON TABLE public.certificates IS 'Stores issued maritime certificates, AMP resolution metadata, QR verification hashes, and validity status.';
COMMENT ON TABLE public.admin_users IS 'Stores administrator credentials, access roles, and last login timestamps for the CTC administration portal.';
COMMENT ON TABLE public.site_settings IS 'Global dynamic organization branding, contact info, and header/footer configuration for SLMS.';
COMMENT ON TABLE public.hero_slides IS 'Dynamic hero banner slides for the home page carousel with optional client-side compressed WebP base64 images.';

-- --------------------------------------------------------------------
-- 11. Reload PostgREST Schema Cache
-- --------------------------------------------------------------------
NOTIFY pgrst, 'reload schema';
