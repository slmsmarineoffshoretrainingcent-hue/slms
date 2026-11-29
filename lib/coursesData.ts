export interface LocalizedString {
  es: string;
  en: string;
  [key: string]: any;
}

export interface Course {
  id: string;
  code: string;
  course_code?: string;
  title: { es: string; en: string };
  category: string;
  categoryLabel: { es: string; en: string };
  durationHours: number;
  duration_hours?: number;
  durationDays: string;
  stcwRef: string;
  stcw_ref?: string;
  ampApproved: boolean;
  description: { es: string; en: string };
  prerequisites: { es: string; en: string };
  eligibility?: string;
  syllabus?: string[];
  icon: string;
  icon_name?: string;
  image: string;
  image_url?: string;
  is_featured?: boolean;
  isFeatured?: boolean;
  display_order?: number;
  displayOrder?: number;
  is_active?: boolean;
  isActive?: boolean;
  created_at?: string;
  updated_at?: string;
}

export const CATEGORY_LABELS: Record<string, { es: string; en: string }> = {
  survival: { es: 'Supervivencia Marítima', en: 'Maritime Survival' },
  firefighting: { es: 'Lucha Contra Incendios', en: 'Firefighting' },
  'first-aid': { es: 'Primeros Auxilios', en: 'First Aid & Medical' },
  security: { es: 'Protección Marítima', en: 'Maritime Security' },
  advanced: { es: 'Cursos Avanzados', en: 'Advanced Courses' },
  stcw: { es: 'Entrenamiento STCW', en: 'STCW Training' },
  'stcw engine': { es: 'Máquinas STCW', en: 'STCW Engine' },
  'stcw deck': { es: 'Cubierta STCW', en: 'STCW Deck' },
  'stcw survival': { es: 'Supervivencia STCW', en: 'STCW Survival' },
  'stcw firefighting': { es: 'Lucha Contra Incendios STCW', en: 'STCW Firefighting' },
  'stcw first aid': { es: 'Primeros Auxilios STCW', en: 'STCW First Aid' },
  'stcw security': { es: 'Protección Marítima STCW', en: 'STCW Security' },
  'stcw medical': { es: 'Médico STCW', en: 'STCW Medical' }
};

/**
 * Normalizes raw course records (from Supabase DB or static JSON) into a robust,
 * backward-compatible Course object where title, categoryLabel, description, and
 * prerequisites safely support [lang] ('es' | 'en') indexing as well as string coercion.
 */
export function normalizeCourse(raw: any): Course {
  if (!raw) return {} as Course;

  // 1. Normalize Title: supports course.title[lang] and String(course.title)
  let titleObj: { es: string; en: string };
  if (typeof raw.title === 'object' && raw.title !== null) {
    const es = raw.title.es || raw.title.en || '';
    const en = raw.title.en || raw.title.es || '';
    titleObj = { es, en };
  } else {
    const str = typeof raw.title === 'string' ? raw.title : '';
    titleObj = { es: str, en: str };
  }
  // Attach toString so templates like `${course.title}` or string contexts output cleanly
  Object.defineProperty(titleObj, 'toString', {
    value: function () {
      return this.en || this.es || '';
    },
    enumerable: false,
    configurable: true
  });

  // 2. Normalize Description: supports course.description[lang]
  let descObj: { es: string; en: string };
  if (typeof raw.description === 'object' && raw.description !== null) {
    const es = raw.description.es || raw.description.en || '';
    const en = raw.description.en || raw.description.es || '';
    descObj = { es, en };
  } else {
    const str = typeof raw.description === 'string' ? raw.description : '';
    descObj = { es: str, en: str };
  }
  Object.defineProperty(descObj, 'toString', {
    value: function () {
      return this.en || this.es || '';
    },
    enumerable: false,
    configurable: true
  });

  // 3. Category & Category Label
  const rawCat = (raw.category || 'STCW').toLowerCase();
  let catLabelObj: { es: string; en: string };
  if (typeof raw.categoryLabel === 'object' && raw.categoryLabel !== null) {
    catLabelObj = {
      es: raw.categoryLabel.es || raw.categoryLabel.en || raw.category || 'STCW',
      en: raw.categoryLabel.en || raw.categoryLabel.es || raw.category || 'STCW'
    };
  } else {
    catLabelObj = CATEGORY_LABELS[rawCat] || {
      es: raw.category || 'STCW',
      en: raw.category || 'STCW'
    };
  }

  // 4. Hours & Days
  const durationHours = Number(raw.duration_hours ?? raw.durationHours ?? 16) || 16;
  const durationDays = raw.durationDays || `${Math.max(1, Math.ceil(durationHours / 8))} Días / Days`;

  // 5. STCW Ref, Code, and IDs
  const code = raw.course_code || raw.code || 'STCW';
  const id = String(raw.id || raw.code || code);
  const stcwRef = raw.stcw_ref || raw.stcwRef || 'STCW Reg. VI/1';

  // 6. Icon & Image
  const icon = raw.icon_name || raw.icon || 'Anchor';
  const image = raw.image_url || raw.image || '/courses/stcw-survival.png';

  // 7. Syllabus
  let syllabus: string[] = [];
  if (Array.isArray(raw.syllabus)) {
    syllabus = raw.syllabus.map((s: any) => String(s).trim()).filter(Boolean);
  } else if (typeof raw.syllabus === 'string') {
    try {
      const parsed = JSON.parse(raw.syllabus);
      if (Array.isArray(parsed)) {
        syllabus = parsed.map((s: any) => String(s).trim()).filter(Boolean);
      } else {
        syllabus = raw.syllabus.split('\n').map((s: string) => s.trim()).filter(Boolean);
      }
    } catch {
      syllabus = raw.syllabus.split('\n').map((s: string) => s.trim()).filter(Boolean);
    }
  }

  // 8. Eligibility & Prerequisites
  const eligibility = raw.eligibility || (
    typeof raw.prerequisites === 'string'
      ? raw.prerequisites
      : raw.prerequisites?.en || raw.prerequisites?.es || 'Valid Medical Fitness Certificate & Seafarer ID'
  );
  const prerequisitesObj = typeof raw.prerequisites === 'object' && raw.prerequisites !== null
    ? {
      es: raw.prerequisites.es || eligibility,
      en: raw.prerequisites.en || eligibility
    }
    : { es: eligibility, en: eligibility };

  const isFeatured = raw.is_featured !== undefined ? Boolean(raw.is_featured) : (raw.isFeatured !== undefined ? Boolean(raw.isFeatured) : true);
  const displayOrder = Number(raw.display_order ?? raw.displayOrder ?? 0);
  const isActive = raw.is_active !== undefined ? Boolean(raw.is_active) : (raw.isActive !== undefined ? Boolean(raw.isActive) : true);

  return {
    id,
    code,
    course_code: code,
    title: titleObj,
    category: raw.category || 'STCW',
    categoryLabel: catLabelObj,
    durationHours,
    duration_hours: durationHours,
    durationDays,
    stcwRef,
    stcw_ref: stcwRef,
    ampApproved: true,
    description: descObj,
    prerequisites: prerequisitesObj,
    eligibility,
    syllabus,
    icon,
    icon_name: icon,
    image,
    image_url: image,
    is_featured: isFeatured,
    isFeatured,
    display_order: displayOrder,
    displayOrder,
    is_active: isActive,
    isActive,
    created_at: raw.created_at,
    updated_at: raw.updated_at
  };
}

export const mapDbCourseToCourse = normalizeCourse;

export const COURSES_DATA: Course[] = [
  normalizeCourse({
    id: 'stcw-bst-01',
    code: 'STCW VI/1-1',
    course_code: 'STCW VI/1-1',
    title: {
      es: 'Técnicas de Supervivencia Personal en el Mar',
      en: 'Personal Survival Techniques at Sea'
    },
    category: 'survival',
    categoryLabel: { es: 'Supervivencia Marítima', en: 'Maritime Survival' },
    durationHours: 16,
    duration_hours: 16,
    durationDays: '2 Días / Days',
    stcwRef: 'Sección A-VI/1-1',
    stcw_ref: 'Sección A-VI/1-1',
    ampApproved: true,
    description: {
      es: 'Entrenamiento teórico-práctico en abandono de buque, uso de chalecos salvavidas, balsas salvavidas inflables, botes de rescate y pirotecnia de emergencia.',
      en: 'Theoretical and practical training in ship abandonment, lifejacket use, inflatable liferafts, rescue boats, and emergency pyrotechnics.'
    },
    prerequisites: {
      es: 'Mayor de 18 años, examen médico de aptitud física para embarque.',
      en: '18+ years old, medical fitness certificate for seafarers.'
    },
    eligibility: '18+ years old, medical fitness certificate for seafarers.',
    syllabus: [
      'Ship abandonment & muster stations',
      'Lifejacket & immersion suit donning',
      'Inflatable liferaft boarding & righting',
      'Pyrotechnics & distress signaling',
      'Hypothermia prevention & cold water survival'
    ],
    icon: 'Anchor',
    icon_name: 'Anchor',
    image: '/courses/stcw-survival.png',
    image_url: '/courses/stcw-survival.png',
    is_featured: true,
    display_order: 1,
    is_active: true
  }),
  normalizeCourse({
    id: 'stcw-bff-02',
    code: 'STCW VI/1-2',
    course_code: 'STCW VI/1-2',
    title: {
      es: 'Prevención y Lucha Contra Incendios (Básico)',
      en: 'Basic Fire Prevention and Firefighting'
    },
    category: 'firefighting',
    categoryLabel: { es: 'Lucha Contra Incendios', en: 'Firefighting' },
    durationHours: 20,
    duration_hours: 20,
    durationDays: '2.5 Días / Days',
    stcwRef: 'Sección A-VI/1-2',
    stcw_ref: 'Sección A-VI/1-2',
    ampApproved: true,
    description: {
      es: 'Tácticas de extinción de incendios a bordo, manejo de equipos de respiración autónoma (ERA), extintores portátiles y mangueras en campo de fuego simulado.',
      en: 'Onboard firefighting tactics, SCBA breathing apparatus operation, portable extinguishers, and hose lines in live fire simulation field.'
    },
    prerequisites: {
      es: 'Aptitud física y médica para realizar esfuerzos intensos.',
      en: 'Physical and medical fitness for high-intensity exercises.'
    },
    eligibility: 'Physical and medical fitness for high-intensity exercises.',
    syllabus: [
      'Fire chemistry & classes of fires',
      'Self-Contained Breathing Apparatus (SCBA)',
      'Hose line handling & nozzle techniques',
      'Search and rescue in smoke-filled spaces',
      'Fixed firefighting systems operation'
    ],
    icon: 'Flame',
    icon_name: 'Flame',
    image: '/courses/stcw-firefighting.png',
    image_url: '/courses/stcw-firefighting.png',
    is_featured: true,
    display_order: 2,
    is_active: true
  }),
  normalizeCourse({
    id: 'stcw-fa-03',
    code: 'STCW VI/1-3',
    course_code: 'STCW VI/1-3',
    title: {
      es: 'Primeros Auxilios Elementales',
      en: 'Elementary First Aid'
    },
    category: 'first-aid',
    categoryLabel: { es: 'Primeros Auxilios', en: 'First Aid & Medical' },
    durationHours: 16,
    duration_hours: 16,
    durationDays: '2 Días / Days',
    stcwRef: 'Sección A-VI/1-3',
    stcw_ref: 'Sección A-VI/1-3',
    ampApproved: true,
    description: {
      es: 'Atención primaria de emergencia a bordo, reanimación cardiopulmonar (RCP), inmovilización de fracturas, control de hemorragias y rescate de heridos.',
      en: 'Primary emergency care onboard, CPR, fracture immobilization, hemorrhage control, and casualty transport.'
    },
    prerequisites: {
      es: 'Ninguno. Abierto a tripulación y oficiales.',
      en: 'None. Open to crew members and officers.'
    },
    eligibility: 'None. Open to crew members and officers.',
    syllabus: [
      'Cardiopulmonary Resuscitation (CPR)',
      'Severe bleeding & tourniquet control',
      'Shock management & patient assessment',
      'Splinting & burn treatment',
      'Transporting casualties in tight ship spaces'
    ],
    icon: 'HeartPulse',
    icon_name: 'HeartPulse',
    image: '/courses/stcw-firstaid.png',
    image_url: '/courses/stcw-firstaid.png',
    is_featured: true,
    display_order: 3,
    is_active: true
  }),
  normalizeCourse({
    id: 'stcw-pssr-04',
    code: 'STCW VI/1-4',
    course_code: 'STCW VI/1-4',
    title: {
      es: 'Seguridad Personal y Responsabilidades Sociales',
      en: 'Personal Safety and Social Responsibilities (PSSR)'
    },
    category: 'survival',
    categoryLabel: { es: 'Supervivencia Marítima', en: 'Maritime Survival' },
    durationHours: 12,
    duration_hours: 12,
    durationDays: '1.5 Días / Days',
    stcwRef: 'Sección A-VI/1-4',
    stcw_ref: 'Sección A-VI/1-4',
    ampApproved: true,
    description: {
      es: 'Comprensión de normas de seguridad laboral, prevención de la contaminación marina, relaciones laborales en el mar y trabajo en equipo.',
      en: 'Understanding occupational safety standards, marine pollution prevention, human relations at sea, and teamwork.'
    },
    prerequisites: {
      es: 'Ninguno.',
      en: 'None.'
    },
    eligibility: 'None.',
    syllabus: [
      'MARPOL & marine pollution prevention',
      'Onboard working relationships & cultural awareness',
      'Emergency drill protocols & alarms',
      'Fatigue management & occupational health',
      'Enclosed space entry safety'
    ],
    icon: 'ShieldCheck',
    icon_name: 'ShieldCheck',
    image: '/courses/stcw-pssr.png',
    image_url: '/courses/stcw-pssr.png',
    is_featured: true,
    display_order: 4,
    is_active: true
  }),
  normalizeCourse({
    id: 'stcw-aff-05',
    code: 'STCW VI/3',
    course_code: 'STCW VI/3',
    title: {
      es: 'Avanzado en Lucha Contra Incendios',
      en: 'Advanced Firefighting'
    },
    category: 'firefighting',
    categoryLabel: { es: 'Lucha Contra Incendios', en: 'Firefighting' },
    durationHours: 32,
    duration_hours: 32,
    durationDays: '4 Días / Days',
    stcwRef: 'Sección A-VI/3',
    stcw_ref: 'Sección A-VI/3',
    ampApproved: true,
    description: {
      es: 'Comando y control de operaciones de extinción de incendios a bordo, organización de cuadrillas de ataque, inspección de sistemas fijos de CO2/espuma y análisis de riesgos.',
      en: 'Command and control of onboard firefighting operations, squad organization, inspection of fixed CO2/foam systems, and risk analysis.'
    },
    prerequisites: {
      es: 'Certificado de Lucha Contra Incendios Básico (STCW VI/1-2).',
      en: 'Basic Firefighting Certificate (STCW VI/1-2).'
    },
    eligibility: 'Basic Firefighting Certificate (STCW VI/1-2).',
    syllabus: [
      'Incident command & team leadership',
      'Fixed CO2, foam, and water mist systems',
      'Dangerous goods fires & chemical hazards',
      'Ventilation control during ship fires',
      'Fire investigation & reporting'
    ],
    icon: 'Flame',
    icon_name: 'Flame',
    image: '/courses/stcw-advanced-fire.png',
    image_url: '/courses/stcw-advanced-fire.png',
    is_featured: true,
    display_order: 5,
    is_active: true
  }),
  normalizeCourse({
    id: 'stcw-med-06',
    code: 'STCW VI/4-1',
    course_code: 'STCW VI/4-1',
    title: {
      es: 'Primeros Auxilios Médicos a Bordo',
      en: 'Medical First Aid On Board'
    },
    category: 'first-aid',
    categoryLabel: { es: 'Primeros Auxilios', en: 'First Aid & Medical' },
    durationHours: 28,
    duration_hours: 28,
    durationDays: '3.5 Días / Days',
    stcwRef: 'Sección A-VI/4-1',
    stcw_ref: 'Sección A-VI/4-1',
    ampApproved: true,
    description: {
      es: 'Aplicación de medicina de urgencia, consulta médica por radio (TMAS), administración de medicamentos del botiquín reglamentario e suturas de emergencia.',
      en: 'Emergency medical care, Telemedical Maritime Assistance Service (TMAS), medicine chest management, and emergency suturing.'
    },
    prerequisites: {
      es: 'Primeros Auxilios Elementales (STCW VI/1-3).',
      en: 'Elementary First Aid (STCW VI/1-3).'
    },
    eligibility: 'Elementary First Aid (STCW VI/1-3).',
    syllabus: [
      'Telemedical Maritime Assistance Service (TMAS)',
      'Administering prescription injections',
      'Emergency suturing & wound closure',
      'Oxygen therapy & airway management',
      'Onboard pharmacy & controlled drug register'
    ],
    icon: 'Stethoscope',
    icon_name: 'Stethoscope',
    image: '/courses/stcw-medical.png',
    image_url: '/courses/stcw-medical.png',
    is_featured: true,
    display_order: 6,
    is_active: true
  }),
  normalizeCourse({
    id: 'stcw-sso-07',
    code: 'STCW VI/5',
    course_code: 'STCW VI/5',
    title: {
      es: 'Oficial de Protección del Buque (OPB / SSO)',
      en: 'Ship Security Officer (SSO)'
    },
    category: 'security',
    categoryLabel: { es: 'Protección Marítima', en: 'Maritime Security' },
    durationHours: 24,
    duration_hours: 24,
    durationDays: '3 Días / Days',
    stcwRef: 'Sección A-VI/5 (Código PBIP / ISPS)',
    stcw_ref: 'Sección A-VI/5 (Código PBIP / ISPS)',
    ampApproved: true,
    description: {
      es: 'Formación para oficiales a cargo de la seguridad del buque, evaluación de riesgos de piratería, planes de protección del buque (PPB) e inspección de equipos de seguridad.',
      en: 'Training for ship security officers, anti-piracy risk assessments, Ship Security Plans (SSP), and security equipment inspections.'
    },
    prerequisites: {
      es: 'Mínimo 12 meses de tiempo de embarque como oficial o marinero cualificado.',
      en: 'Minimum 12 months sea service as officer or qualified rating.'
    },
    eligibility: 'Minimum 12 months sea service as officer or qualified rating.',
    syllabus: [
      'ISPS Code requirements & compliance',
      'Ship Security Assessment (SSA) & SSP creation',
      'Anti-piracy procedures in High Risk Areas (HRA)',
      'Security equipment inspection & testing',
      'Handling stowaways, bomb threats, and hijacking'
    ],
    icon: 'Lock',
    icon_name: 'Lock',
    image: '/courses/stcw-sso.png',
    image_url: '/courses/stcw-sso.png',
    is_featured: true,
    display_order: 7,
    is_active: true
  }),
  normalizeCourse({
    id: 'stcw-dsd-08',
    code: 'STCW VI/6-2',
    course_code: 'STCW VI/6-2',
    title: {
      es: 'Formación en Protección con Deberes Específicos (DSD)',
      en: 'Designated Security Duties (DSD)'
    },
    category: 'security',
    categoryLabel: { es: 'Protección Marítima', en: 'Maritime Security' },
    durationHours: 16,
    duration_hours: 16,
    durationDays: '2 Días / Days',
    stcwRef: 'Sección A-VI/6-2',
    stcw_ref: 'Sección A-VI/6-2',
    ampApproved: true,
    description: {
      es: 'Capacitación para marinos designados para tareas específicas de guardia y protección según el Código Internacional para la Protección de los Buques y de las Instalaciones Portuarias (PBIP).',
      en: 'Training for seafarers with designated security duties under the International Ship and Port Facility Security (ISPS) Code.'
    },
    prerequisites: {
      es: 'Conocimiento general de operaciones a bordo.',
      en: 'General onboard operations knowledge.'
    },
    eligibility: 'General onboard operations knowledge.',
    syllabus: [
      'Security levels 1, 2, and 3 protocols',
      'Gangway access control & visitor searches',
      'Recognition of weapons and explosive devices',
      'Crowd management during security emergencies',
      'Security audit logs and reporting'
    ],
    icon: 'ShieldCheck',
    icon_name: 'ShieldCheck',
    image: '/courses/stcw-dsd.png',
    image_url: '/courses/stcw-dsd.png',
    is_featured: true,
    display_order: 8,
    is_active: true
  }),
  normalizeCourse({
    id: 'stcw-pscrb-09',
    code: 'STCW VI/2-1',
    course_code: 'STCW VI/2-1',
    title: {
      es: 'Embarcaciones de Supervivencia y Botes de Rescate',
      en: 'Proficiency in Survival Craft and Rescue Boats (PSCRB)'
    },
    category: 'survival',
    categoryLabel: { es: 'Supervivencia Marítima', en: 'Maritime Survival' },
    durationHours: 32,
    duration_hours: 32,
    durationDays: '4 Días / Days',
    stcwRef: 'Sección A-VI/2-1',
    stcw_ref: 'Sección A-VI/2-1',
    ampApproved: true,
    description: {
      es: 'Operación, arriado y recuperación de botes salvavidas cerrados, botes de rescate rápidos, maniobras de motores fuera de borda y rescate de náufragos.',
      en: 'Operation, launching, and recovery of totally enclosed lifeboats, fast rescue boats, outboard engine handling, and survivor recovery.'
    },
    prerequisites: {
      es: 'STCW VI/1 (Formación Básica de Seguridad) + 6 meses de embarque.',
      en: 'STCW VI/1 (Basic Safety Training) + 6 months sea service.'
    },
    eligibility: 'STCW VI/1 (Basic Safety Training) + 6 months sea service.',
    syllabus: [
      'Enclosed lifeboat launching & recovery',
      'Lifeboat diesel engine operations',
      'Fast Rescue Boat (FRB) high-speed maneuvers',
      'Man overboard (MOB) retrieval at sea',
      'Emergency locator beacons (EPIRBs & SARTs)'
    ],
    icon: 'Anchor',
    icon_name: 'Anchor',
    image: '/courses/stcw-pscrb.png',
    image_url: '/courses/stcw-pscrb.png',
    is_featured: true,
    display_order: 9,
    is_active: true
  }),
  normalizeCourse({
    id: 'stcw-brm-10',
    code: 'STCW II/1 - III/1',
    course_code: 'STCW II/1 - III/1',
    title: {
      es: 'Gestión de Recursos en el Puente y Máquinas (BRM / ERM)',
      en: 'Bridge & Engine Room Resource Management (BRM/ERM)'
    },
    category: 'advanced',
    categoryLabel: { es: 'Cursos Avanzados', en: 'Advanced Courses' },
    durationHours: 40,
    duration_hours: 40,
    durationDays: '5 Días / Days',
    stcwRef: 'Sección A-II/1 & A-III/1',
    stcw_ref: 'Sección A-II/1 & A-III/1',
    ampApproved: true,
    description: {
      es: 'Capacitación en simulador para oficiales náuticos y de máquinas. Enfoque en liderazgo, toma de decisiones en crisis, fatiga, comunicación efectiva y navegación segura.',
      en: 'Simulator training for deck and engine officers focusing on leadership, crisis decision making, fatigue management, and safe navigation.'
    },
    prerequisites: {
      es: 'Oficial de cubierta o máquinas / Cadete graduado.',
      en: 'Deck or Engine Officer / Graduated Cadet.'
    },
    eligibility: 'Deck or Engine Officer / Graduated Cadet.',
    syllabus: [
      'Bridge team communication & leadership',
      'Situational awareness & error chaining',
      'Crisis management & emergency decision making',
      'Workload and fatigue mitigation',
      'Simulated heavy weather navigation & failure drills'
    ],
    icon: 'Compass',
    icon_name: 'Compass',
    image: '/courses/stcw-brm.png',
    image_url: '/courses/stcw-brm.png',
    is_featured: true,
    display_order: 10,
    is_active: true
  })
];

export interface SampleCertificate {
  certificateNo: string;
  hash: string;
  seafarerName: string;
  passportId: string;
  seamanBookNo: string;
  nationality: string;
  courseCode: string;
  courseTitle: string;
  issueDate: string;
  expiryDate: string;
  ampResolutionNo: string;
  status: 'Valid' | 'Expired' | 'Pending Renewal';
}

export const SAMPLE_CERTIFICATES: SampleCertificate[] = [
  {
    certificateNo: 'SLMS-2025-08492',
    hash: 'a7b8c9d0e1f234567890abcdef123456',
    seafarerName: 'CARLOS EDURADO BENÍTEZ ACOSTA',
    passportId: 'PA-84920194',
    seamanBookNo: 'SB-49201',
    nationality: 'International',
    courseCode: 'STCW VI/1-2',
    courseTitle: 'Prevención y Lucha Contra Incendios (Basic Firefighting)',
    issueDate: '2024-03-15',
    expiryDate: '2029-03-14',
    ampResolutionNo: 'RES-2023-4819',
    status: 'Valid'
  },
  {
    certificateNo: 'SLMS-2025-11029',
    hash: 'f9e8d7c6b5a432109876fedcba654321',
    seafarerName: 'MARÍA FERNANDA ROJAS MORALES',
    passportId: 'PA-92810482',
    seamanBookNo: 'SB-92810',
    nationality: 'International',
    courseCode: 'STCW VI/5',
    courseTitle: 'Oficial de Protección del Buque (Ship Security Officer - SSO)',
    issueDate: '2024-06-10',
    expiryDate: '2029-06-09',
    ampResolutionNo: 'RES-2023-4819',
    status: 'Valid'
  },
  {
    certificateNo: 'SLMS-2024-03194',
    hash: '1234567890abcdef1234567890abcdef',
    seafarerName: 'JOHNATHAN ARTHUR SMITH',
    passportId: 'US-93821094',
    seamanBookNo: 'US-SB-84920',
    nationality: 'United States (US)',
    courseCode: 'STCW VI/2-1',
    courseTitle: 'Embarcaciones de Supervivencia y Botes de Rescate (PSCRB)',
    issueDate: '2022-01-20',
    expiryDate: '2027-01-19',
    ampResolutionNo: 'RES-2023-4819',
    status: 'Valid'
  }
];
