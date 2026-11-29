-- ====================================================================
-- Continental Training Center S.A. (CTC Panama - Maritime Training Portal)
-- PostgreSQL Complete Idempotent Migration Script for Supabase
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

-- Certificates Indexes
CREATE INDEX IF NOT EXISTS idx_certificates_verification_hash ON public.certificates(verification_hash);
CREATE INDEX IF NOT EXISTS idx_certificates_certificate_number ON public.certificates(certificate_number);
CREATE INDEX IF NOT EXISTS idx_certificates_candidate_id ON public.certificates(candidate_id);
CREATE INDEX IF NOT EXISTS idx_certificates_course_id ON public.certificates(course_id);
CREATE INDEX IF NOT EXISTS idx_certificates_status ON public.certificates(status);

-- Admin Users Indexes
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON public.admin_users(email);

-- --------------------------------------------------------------------
-- 8. Row Level Security (RLS) Configuration
-- --------------------------------------------------------------------
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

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
DROP POLICY IF EXISTS "Public Read Access for Courses" ON public.courses;
CREATE POLICY "Public Read Access for Courses" 
    ON public.courses FOR SELECT 
    USING (true);

DROP POLICY IF EXISTS "Full Access for Courses Management" ON public.courses;
CREATE POLICY "Full Access for Courses Management" 
    ON public.courses FOR ALL 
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

-- Seed Default STCW Maritime Courses
INSERT INTO public.courses (course_code, title, category, description, is_active)
VALUES 
    ('STCW III/5', 'ABLE SEAFARER ENGINE', 'STCW Engine', 'Training course fulfilling Regulation III/5, Section A-III/5, Table III/5 of the IMO STCW 1978 as amended.', true),
    ('STCW VI/1-1', 'Personal Survival Techniques at Sea', 'STCW Survival', 'Theoretical and practical training in ship abandonment, lifejacket use, inflatable liferafts, rescue boats, and emergency pyrotechnics.', true),
    ('STCW VI/1-2', 'Prevención y Lucha Contra Incendios (Basic Firefighting)', 'STCW Firefighting', 'Entrenamiento en extinción de incendios a bordo, uso de ERA y mangueras.', true),
    ('STCW VI/1-3', 'Elementary First Aid', 'STCW First Aid', 'Primary emergency care onboard, CPR, fracture immobilization, hemorrhage control, and casualty transport.', true),
    ('STCW VI/1-4', 'Personal Safety and Social Responsibilities (PSSR)', 'STCW Survival', 'Understanding occupational safety standards, marine pollution prevention, human relations at sea, and teamwork.', true),
    ('STCW VI/5', 'Oficial de Protección del Buque (Ship Security Officer - SSO)', 'STCW Security', 'Evaluación de riesgos de piratería y planes de protección del buque.', true),
    ('STCW VI/2-1', 'Embarcaciones de Supervivencia y Botes de Rescate (PSCRB)', 'STCW Survival', 'Operación y arriado de botes salvavidas y rescate en mar.', true),
    ('STCW VI/3', 'Avanzado en Lucha Contra Incendios (Advanced Firefighting)', 'STCW Firefighting', 'Comando y control de operaciones de extinción de incendios a bordo, organización de cuadrillas de ataque.', true),
    ('STCW VI/4-1', 'Primeros Auxilios Médicos a Bordo (Medical First Aid)', 'STCW First Aid', 'Aplicación de medicina de urgencia, consulta médica por radio (TMAS), administración de medicamentos reglamentarios.', true)
ON CONFLICT (course_code) DO NOTHING;

-- --------------------------------------------------------------------
-- 10. Table & Column Documentation Comments
-- --------------------------------------------------------------------
COMMENT ON TABLE public.candidates IS 'Stores seafarer personal information, passport IDs, 9-digit identity numbers, ranks, and CDC records.';
COMMENT ON TABLE public.courses IS 'Stores maritime training course definitions, STCW regulations, codes, and operational status.';
COMMENT ON TABLE public.certificates IS 'Stores issued maritime certificates, AMP resolution metadata, QR verification hashes, and validity status.';
COMMENT ON TABLE public.admin_users IS 'Stores administrator credentials, access roles, and last login timestamps for the CTC administration portal.';

-- --------------------------------------------------------------------
-- 11. Reload PostgREST Schema Cache
-- --------------------------------------------------------------------
NOTIFY pgrst, 'reload schema';
