-- ====================================================================
-- SLMS Marine & Offshore Training Center
-- Migration: Dynamic Courses Full Upgrade & Idempotent Seed
-- File: 20261129000002_dynamic_courses_full.sql
-- ====================================================================

-- 1. Safely Alter public.courses Table (Idempotent ADD COLUMN IF NOT EXISTS)
-- Preserves existing id UUIDs and certificates.course_id foreign keys
ALTER TABLE public.courses
    ADD COLUMN IF NOT EXISTS stcw_ref TEXT DEFAULT 'STCW Reg. VI/1',
    ADD COLUMN IF NOT EXISTS duration_hours INT DEFAULT 16,
    ADD COLUMN IF NOT EXISTS icon_name TEXT DEFAULT 'Anchor',
    ADD COLUMN IF NOT EXISTS image_url TEXT DEFAULT '/courses/stcw-survival.png',
    ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT true,
    ADD COLUMN IF NOT EXISTS display_order INT DEFAULT 0,
    ADD COLUMN IF NOT EXISTS syllabus JSONB DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS eligibility TEXT DEFAULT 'Valid Medical Fitness Certificate & Seafarer ID';

-- 2. Indexes for Performance and Filtering
CREATE INDEX IF NOT EXISTS idx_courses_display_order ON public.courses(display_order);
CREATE INDEX IF NOT EXISTS idx_courses_is_featured ON public.courses(is_featured);
CREATE INDEX IF NOT EXISTS idx_courses_is_active ON public.courses(is_active);
CREATE INDEX IF NOT EXISTS idx_courses_course_code ON public.courses(course_code);

-- 3. Grants and Row-Level Security
GRANT ALL ON TABLE public.courses TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.courses TO authenticated, anon;

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public Read Access for Active Courses" ON public.courses;
CREATE POLICY "Public Read Access for Active Courses" 
    ON public.courses FOR SELECT 
    USING (is_active = true);

DROP POLICY IF EXISTS "Full Access for Courses Management" ON public.courses;
CREATE POLICY "Full Access for Courses Management" 
    ON public.courses FOR ALL 
    USING (true) 
    WITH CHECK (true);

-- 4. Seed Initial Default STCW Courses from coursesData.ts (Idempotent)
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

-- 5. Backfill any existing records with missing default column values
UPDATE public.courses
SET 
    stcw_ref = COALESCE(stcw_ref, 'STCW Reg. VI/1'),
    duration_hours = COALESCE(duration_hours, 16),
    icon_name = COALESCE(icon_name, 'Anchor'),
    image_url = COALESCE(image_url, '/courses/stcw-survival.png'),
    is_featured = COALESCE(is_featured, true),
    display_order = COALESCE(display_order, 0),
    syllabus = COALESCE(syllabus, '[]'::jsonb),
    eligibility = COALESCE(eligibility, 'Valid Medical Fitness Certificate & Seafarer ID')
WHERE stcw_ref IS NULL 
   OR duration_hours IS NULL 
   OR icon_name IS NULL 
   OR image_url IS NULL 
   OR is_featured IS NULL 
   OR display_order IS NULL 
   OR syllabus IS NULL 
   OR eligibility IS NULL;

-- 6. Reload PostgREST Schema Cache
NOTIFY pgrst, 'reload schema';
