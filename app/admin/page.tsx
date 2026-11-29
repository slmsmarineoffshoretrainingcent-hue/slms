'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Users,
  BookOpen,
  FileCheck2,
  Search,
  Plus,
  QrCode as QrIcon,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  UserPlus,
  BookPlus,
  Printer,
  RefreshCw,
  LogOut,
  UserCheck,
  User,
  Sparkles,
  Copy,
  Check,
  Award,
  FileText,
  Download,
  X,
  Share2,
  Pencil,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Power,
  Wand2,
  Eye,
  SlidersHorizontal,
  Building,
  Save,
  RotateCcw,
  Phone,
  Mail,
  MapPin,
  Upload,
  Image as ImageIcon,
  ChevronUp,
  ChevronDown,
  Layers,
  Anchor,
  Flame,
  HeartPulse,
  Stethoscope,
  Lock,
  Compass,
  Star,
  Clock
} from 'lucide-react';
import {
  getCandidates,
  createCandidate,
  updateCandidate,
  deleteCandidate,
  getCourses,
  createCourse,
  updateCourse,
  toggleCourseStatus,
  deleteCourse,
  getCertificates,
  createCertificate,
  updateCertificate,
  deleteCertificate,
  createCandidateAndCertificate,
  updateCertificateStatus,
  Candidate,
  CourseRecord,
  CertificateRecord,
  CertificateStatus
} from '@/lib/certificateManager';
import { generateQRCodeDataURL, downloadQRCodePNG } from '@/lib/qrcode';
import { downloadCertificatePDF } from '@/lib/pdfExport';
import OfficialCertificatePDF from '@/components/OfficialCertificatePDF';
import AdminLoginForm from '@/components/AdminLoginForm';
import { getAdminSession, fetchAdminSession, logoutAdmin, AdminUser } from '@/lib/adminAuthManager';
import { useSiteSettings, DEFAULT_SITE_SETTINGS, SiteSettings } from '@/components/SiteSettingsContext';
import { HeroSlide } from '@/app/api/hero-slides/route';
import { CourseCategory } from '@/app/api/course-categories/route';

export default function AdminPage() {
  const router = useRouter();
  const { settings, updateSettings, refreshSettings } = useSiteSettings();
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<'quick_add' | 'candidates' | 'courses' | 'issuer' | 'directory' | 'settings' | 'hero_slides'>('quick_add');

  // Site / Branding Settings State
  const [brandingForm, setBrandingForm] = useState<SiteSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedMessage, setSettingsSavedMessage] = useState<string | null>(null);
  const [settingsErrorMessage, setSettingsErrorMessage] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [logoInfo, setLogoInfo] = useState<string | null>(null);

  useEffect(() => {
    setBrandingForm(settings);
  }, [settings]);

  // Hero Carousel Slides State
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [loadingHeroSlides, setLoadingHeroSlides] = useState(false);
  const [slideModalOpen, setSlideModalOpen] = useState(false);
  const [slideEditingId, setSlideEditingId] = useState<string | null>(null);
  const [slideTitle, setSlideTitle] = useState('');
  const [slideBadge, setSlideBadge] = useState('');
  const [slideSubtitle, setSlideSubtitle] = useState('');
  const [slideCtaText, setSlideCtaText] = useState('Explore Courses');
  const [slideCtaLink, setSlideCtaLink] = useState('/courses');
  const [slideSecondaryCtaText, setSlideSecondaryCtaText] = useState('');
  const [slideSecondaryCtaLink, setSlideSecondaryCtaLink] = useState('');
  const [slideImageUrl, setSlideImageUrl] = useState('');
  const [slideDisplayOrder, setSlideDisplayOrder] = useState<number>(1);
  const [slideIsActive, setSlideIsActive] = useState(true);
  const [slideImageSizeKB, setSlideImageSizeKB] = useState<number | null>(null);
  const [slideImageCompressing, setSlideImageCompressing] = useState(false);
  const [slideImageError, setSlideImageError] = useState<string | null>(null);
  const [heroSlideSaving, setHeroSlideSaving] = useState(false);
  const [heroSlideSuccess, setHeroSlideSuccess] = useState<string | null>(null);
  const [heroSlideError, setHeroSlideError] = useState<string | null>(null);
  const slideImageInputRef = useRef<HTMLInputElement>(null);

  // State collections
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [courses, setCourses] = useState<CourseRecord[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Candidate Registration Form State
  const [candName, setCandName] = useState('');
  const [candPassport, setCandPassport] = useState('');
  const [candIdentityNumber, setCandIdentityNumber] = useState('');
  const [candSeamanBook, setCandSeamanBook] = useState('');
  const [candRankPosition, setCandRankPosition] = useState('');
  const [candNationality, setCandNationality] = useState('');
  const [candDob, setCandDob] = useState('');
  const [candPlaceOfBirth, setCandPlaceOfBirth] = useState('');
  const [candGender, setCandGender] = useState('');
  const [candEmail, setCandEmail] = useState('');
  const [candPhone, setCandPhone] = useState('');
  const [candAddress, setCandAddress] = useState('');
  const [candEmergencyContact, setCandEmergencyContact] = useState('');
  const [candPhoto, setCandPhoto] = useState('');
  const [isSavingCand, setIsSavingCand] = useState(false);
  const [candError, setCandError] = useState<string | null>(null);

  // Candidate Directory Filter State
  const [candSearch, setCandSearch] = useState('');

  // Edit Candidate Modal State
  const [editingCand, setEditingCand] = useState<Candidate | null>(null);
  const [editCandName, setEditCandName] = useState('');
  const [editCandPassport, setEditCandPassport] = useState('');
  const [editCandIdentityNumber, setEditCandIdentityNumber] = useState('');
  const [editCandSeamanBook, setEditCandSeamanBook] = useState('');
  const [editCandRankPosition, setEditCandRankPosition] = useState('');
  const [editCandNationality, setEditCandNationality] = useState('');
  const [editCandDob, setEditCandDob] = useState('');
  const [editCandPlaceOfBirth, setEditCandPlaceOfBirth] = useState('');
  const [editCandGender, setEditCandGender] = useState('');
  const [editCandEmail, setEditCandEmail] = useState('');
  const [editCandPhone, setEditCandPhone] = useState('');
  const [editCandAddress, setEditCandAddress] = useState('');
  const [editCandEmergencyContact, setEditCandEmergencyContact] = useState('');
  const [editCandPhoto, setEditCandPhoto] = useState('');
  const [isUpdatingCand, setIsUpdatingCand] = useState(false);
  const [editCandError, setEditCandError] = useState<string | null>(null);

  // Delete Candidate Modal State
  const [deletingCand, setDeletingCand] = useState<Candidate | null>(null);
  const [isDeletingCand, setIsDeletingCand] = useState(false);
  const [deleteCandError, setDeleteCandError] = useState<string | null>(null);

  // Course Form & Action State
  const [courseCode, setCourseCode] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCategory, setCourseCategory] = useState('STCW');
  const [courseDesc, setCourseDesc] = useState('');
  const [courseStcwRef, setCourseStcwRef] = useState('STCW Reg. VI/1');
  const [courseDurationHours, setCourseDurationHours] = useState<number>(16);
  const [courseIconName, setCourseIconName] = useState('Anchor');
  const [courseEligibility, setCourseEligibility] = useState('Valid Medical Fitness Certificate & Seafarer ID');
  const [courseSyllabus, setCourseSyllabus] = useState('');
  const [courseDisplayOrder, setCourseDisplayOrder] = useState<number>(0);
  const [courseIsFeatured, setCourseIsFeatured] = useState(true);
  const [courseIsActive, setCourseIsActive] = useState(true);
  const [courseImageUrl, setCourseImageUrl] = useState('/courses/stcw-survival.png');
  const [courseImageSizeKB, setCourseImageSizeKB] = useState<number | null>(null);
  const [courseImageCompressing, setCourseImageCompressing] = useState(false);
  const [courseImageError, setCourseImageError] = useState<string | null>(null);
  const courseImageInputRef = useRef<HTMLInputElement>(null);
  const [isSavingCourse, setIsSavingCourse] = useState(false);

  // Edit Course Modal State
  const [editingCourse, setEditingCourse] = useState<CourseRecord | null>(null);
  const [editCourseCode, setEditCourseCode] = useState('');
  const [editCourseTitle, setEditCourseTitle] = useState('');
  const [editCourseCategory, setEditCourseCategory] = useState('STCW');
  const [editCourseDesc, setEditCourseDesc] = useState('');
  const [editCourseStcwRef, setEditCourseStcwRef] = useState('STCW Reg. VI/1');
  const [editCourseDurationHours, setEditCourseDurationHours] = useState<number>(16);
  const [editCourseIconName, setEditCourseIconName] = useState('Anchor');
  const [editCourseEligibility, setEditCourseEligibility] = useState('Valid Medical Fitness Certificate & Seafarer ID');
  const [editCourseSyllabus, setEditCourseSyllabus] = useState('');
  const [editCourseDisplayOrder, setEditCourseDisplayOrder] = useState<number>(0);
  const [editCourseIsFeatured, setEditCourseIsFeatured] = useState(true);
  const [editCourseIsActive, setEditCourseIsActive] = useState(true);
  const [editCourseImageUrl, setEditCourseImageUrl] = useState('/courses/stcw-survival.png');
  const [editCourseImageSizeKB, setEditCourseImageSizeKB] = useState<number | null>(null);
  const [editCourseImageCompressing, setEditCourseImageCompressing] = useState(false);
  const [editCourseImageError, setEditCourseImageError] = useState<string | null>(null);
  const editCourseImageInputRef = useRef<HTMLInputElement>(null);
  const [isUpdatingCourse, setIsUpdatingCourse] = useState(false);

  // Course Search & Filter State
  const [courseSearch, setCourseSearch] = useState('');
  const [courseFilterCategory, setCourseFilterCategory] = useState('all');
  const [courseFilterStatus, setCourseFilterStatus] = useState<'all' | 'active' | 'disabled' | 'featured'>('all');

  // Delete & Toggle Course State
  const [deletingCourse, setDeletingCourse] = useState<CourseRecord | null>(null);
  const [isDeletingCourse, setIsDeletingCourse] = useState(false);
  const [togglingCourseId, setTogglingCourseId] = useState<string | null>(null);

  // Course Categories State
  const [courseSubTab, setCourseSubTab] = useState<'courses' | 'categories'>('courses');
  const [courseCategories, setCourseCategories] = useState<CourseCategory[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [categorySuccess, setCategorySuccess] = useState<string | null>(null);

  // Add Category Form State
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatDisplayOrder, setNewCatDisplayOrder] = useState<number>(1);
  const [newCatIsActive, setNewCatIsActive] = useState(true);
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  // Edit Category Modal State
  const [editingCategory, setEditingCategory] = useState<CourseCategory | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatDesc, setEditCatDesc] = useState('');
  const [editCatDisplayOrder, setEditCatDisplayOrder] = useState<number>(1);
  const [editCatIsActive, setEditCatIsActive] = useState(true);
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [editCategoryError, setEditCategoryError] = useState<string | null>(null);

  // Delete Category Modal State
  const [deletingCategory, setDeletingCategory] = useState<CourseCategory | null>(null);
  const [isDeletingCategory, setIsDeletingCategory] = useState(false);
  const [deleteCategoryError, setDeleteCategoryError] = useState<string | null>(null);
  const [togglingCatId, setTogglingCatId] = useState<string | null>(null);

  // Standard Issuer Form State
  const [selectedCandId, setSelectedCandId] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [issueDate, setIssueDate] = useState('2026-04-11');
  const [expiryDate, setExpiryDate] = useState('2031-04-10');
  const [isIssuing, setIsIssuing] = useState(false);
  const [issuedCert, setIssuedCert] = useState<CertificateRecord | null>(null);
  const [issuedQr, setIssuedQr] = useState('');

  // Directory Filter State
  const [directorySearch, setDirectorySearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | CertificateStatus>('ALL');

  // Preview Certificate Modal State
  const [previewCert, setPreviewCert] = useState<CertificateRecord | null>(null);

  // Edit Certificate Modal State
  const [editingCert, setEditingCert] = useState<CertificateRecord | null>(null);
  const [editCertName, setEditCertName] = useState('');
  const [editCertPassport, setEditCertPassport] = useState('');
  const [editCertNo, setEditCertNo] = useState('');
  const [editCertCourseId, setEditCertCourseId] = useState('');
  const [editCertSalutation, setEditCertSalutation] = useState('Mr.');
  const [editCertIssueDate, setEditCertIssueDate] = useState('');
  const [editCertExpiryDate, setEditCertExpiryDate] = useState('');
  const [editCertStcw, setEditCertStcw] = useState('');
  const [editCertResolutionNo, setEditCertResolutionNo] = useState('');
  const [editCertResolutionDate, setEditCertResolutionDate] = useState('');
  const [editCertResolutionExpiry, setEditCertResolutionExpiry] = useState('');
  const [editCertStatus, setEditCertStatus] = useState<CertificateStatus>('VALID');
  const [isUpdatingCert, setIsUpdatingCert] = useState(false);

  // Delete Certificate Modal State
  const [deletingCert, setDeletingCert] = useState<CertificateRecord | null>(null);
  const [isDeletingCert, setIsDeletingCert] = useState(false);

  // Comprehensive Quick Add & Certificate Generator State
  const [quickSalutation, setQuickSalutation] = useState('Mr.');
  const [quickCandName, setQuickCandName] = useState('BRIJESH KUMAR KUSHWAHA');
  const [quickCandPassport, setQuickCandPassport] = useState('AB483436');
  const [quickCandPhoto, setQuickCandPhoto] = useState('');
  const [quickCourseId, setQuickCourseId] = useState('');
  const [quickCustomCertNo, setQuickCustomCertNo] = useState('UAG-TC-26-ASE-00417');

  const [quickStcwRegulation, setQuickStcwRegulation] = useState(
    'Regulation III/5, Section A-III/5, Table III/5 of the IMO International Convention on Standards of Training, Certification and Watchkeeping for Seafarers STCW 1978, as amended'
  );
  const [quickResolutionNo, setQuickResolutionNo] = useState('DGGM-CFM-005-2025');
  const [quickResolutionDate, setQuickResolutionDate] = useState('2024-02-06');
  const [quickResolutionExpiry, setQuickResolutionExpiry] = useState('2026-06-12');

  const [quickHeldFrom, setQuickHeldFrom] = useState('2026-03-10');
  const [quickHeldTo, setQuickHeldTo] = useState('2026-04-10');
  const [quickCourseMode, setQuickCourseMode] = useState('Presential');
  const [quickConductedAt, setQuickConductedAt] = useState('AZERBAIJAN');

  const [quickIssueDate, setQuickIssueDate] = useState('2026-04-11');
  const [quickExpiryDate, setQuickExpiryDate] = useState('2031-04-10');
  const [quickValidityText, setQuickValidityText] = useState('(THIS CERTIFICATE IS VALID FOR FIVE (5) YEARS)');
  const [quickRevisionCode, setQuickRevisionCode] = useState('REV. 2/2025');
  const [quickNumericHash, setQuickNumericHash] = useState('35830462448604');

  const [isQuickIssuing, setIsQuickIssuing] = useState(false);
  const [quickIssuedCert, setQuickIssuedCert] = useState<CertificateRecord | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showIssuedModal, setShowIssuedModal] = useState(false);

  // Auto Generator Toast / Feedback state
  const [certNoNotice, setCertNoNotice] = useState<string | null>(null);
  const [resNoNotice, setResNoNotice] = useState<string | null>(null);

  // Helper function to derive course suffix from course record
  const deriveCourseSuffix = (course?: CourseRecord): string => {
    if (!course) return 'ASE';
    const title = course.title || '';
    const code = course.course_code || '';

    // Check if code contains acronym (e.g. ASE from STCW III/5 ASE)
    const codeParts = code.split(/[\s/]+/);
    const alphabeticCodePart = codeParts.find(
      (p) => /^[A-Z]{2,5}$/i.test(p) && p.toUpperCase() !== 'STCW'
    );
    if (alphabeticCodePart) return alphabeticCodePart.toUpperCase();

    // Create acronym from title words
    const stopWords = new Set(['OF', 'AND', 'IN', 'THE', 'FOR', 'WITH', 'BY', 'ON', 'AT', 'TO', 'BASIC', 'ADVANCED', 'STCW']);
    const words = title
      .replace(/[^a-zA-R0-9\s]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 0 && !stopWords.has(w.toUpperCase()));

    if (words.length >= 2) {
      const initials = words.map((w) => w[0].toUpperCase()).join('');
      if (initials.length >= 2 && initials.length <= 5) return initials;
    } else if (words.length === 1) {
      const single = words[0].toUpperCase();
      if (single.length >= 2) return single.slice(0, 4);
    }

    return 'ASE';
  };

  // Certificate Reference Code Auto-Generator: UAG-TC-[YEAR_YY]-[COURSE_SUFFIX]-[5_DIGIT_SEQ]
  const handleGenerateCertCode = () => {
    const yearYY = new Date().getFullYear().toString().slice(-2);

    const selectedCourseObj = courses.find((c) => c.id === quickCourseId) || courses[0];
    const courseSuffix = deriveCourseSuffix(selectedCourseObj);
    const sequence5Digit = Math.floor(1 + Math.random() * 99999).toString().padStart(5, '0');


    const generatedCode = `UAG-TC-${yearYY}-${courseSuffix}-${sequence5Digit}`;
    setQuickCustomCertNo(generatedCode);
    setCertNoNotice('Generated!');
    setTimeout(() => setCertNoNotice(null), 2500);
  };

  // Resolution No Auto-Generator: DGGM-CFM-[3_DIGIT_SEQ]-[YEAR]
  const handleGenerateResolutionNo = () => {
    const sequence3Digit = Math.floor(1 + Math.random() * 999).toString().padStart(3, '0');
    let resYear = '2024';
    if (quickResolutionDate && !isNaN(new Date(quickResolutionDate).getTime())) {
      resYear = new Date(quickResolutionDate).getFullYear().toString();
    } else {
      resYear = new Date().getFullYear().toString();
    }

    const generatedResNo = `DGGM-CFM-${sequence3Digit}-${resYear}`;
    setQuickResolutionNo(generatedResNo);
    setResNoNotice('Generated!');
    setTimeout(() => setResNoNotice(null), 2500);
  };

  useEffect(() => {
    (async () => {
      const session = await fetchAdminSession();
      if (session) {
        setCurrentUser(session);
        loadAllData();
      } else {
        router.push('/login');
      }
      setCheckingAuth(false);
    })();
  }, []);

  const handleLogout = async () => {
    await logoutAdmin();
    setCurrentUser(null);
    router.push('/login');
    router.refresh();
  };

  const deduplicateCandidates = (list: Candidate[]): Candidate[] => {
    return Array.from(
      new Map(
        list
          .filter(Boolean)
          .map((item) => [item.id || `${item.full_name}-${item.passport_id}`, item])
      ).values()
    );
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [cands, crs, certs] = await Promise.all([
        getCandidates(),
        getCourses(),
        getCertificates()
      ]);
      const uniqueCandidates = Array.from(
        new Map(cands.map((item) => [item.id, item])).values()
      );
      setCandidates(uniqueCandidates);
      setCourses(crs);
      setCertificates(certs);

      if (uniqueCandidates.length > 0) setSelectedCandId(uniqueCandidates[0].id);
      const activeCrs = crs.filter((c) => c.is_active !== false);
      if (activeCrs.length > 0) {
        setSelectedCourseId(activeCrs[0].id);
        setQuickCourseId(activeCrs[0].id);
      }
      await Promise.all([fetchHeroSlides(), fetchCategories()]);
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Construct Live Preview Certificate Object
  const selectedCourseObj = courses.find((c) => c.id === quickCourseId) || courses[0];
  const livePreviewCert: CertificateRecord = {
    id: quickIssuedCert?.id || 'live-preview-cert',
    certificate_number: quickCustomCertNo.trim() || 'UAG-TC-26-ASE-00417',
    candidate_id: 'live-cand',
    course_id: quickCourseId,
    salutation: quickSalutation,
    issue_date: quickIssueDate,
    expiry_date: quickExpiryDate,
    status: 'VALID',
    verification_hash: quickIssuedCert?.verification_hash || '35830462448604a7b8c9d0e1f2345678',
    stcw_regulation: quickStcwRegulation,
    resolution_number: quickResolutionNo,
    resolution_date: quickResolutionDate,
    resolution_expiry: quickResolutionExpiry,
    held_from: quickHeldFrom,
    held_to: quickHeldTo,
    course_mode: quickCourseMode,
    conducted_at: quickConductedAt,
    validity_years_text: quickValidityText,
    revision_code: quickRevisionCode,
    numeric_hash: quickNumericHash,
    candidate: {
      id: 'live-cand',
      full_name: quickCandName || 'BRIJESH KUMAR KUSHWAHA',
      passport_id: quickCandPassport || 'AB483436',
      photo_url: quickCandPhoto
    },
    course: selectedCourseObj || {
      id: 'course-0',
      course_code: 'STCW III/5',
      title: 'ABLE SEAFARER ENGINE',
      category: 'STCW Engine'
    }
  };

  // Handle Unified Candidate Registration & Comprehensive Certificate Generation
  const handleQuickIssueCandidateAndCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickCandName.trim() || !quickCandPassport.trim() || !quickCourseId) {
      alert('Please complete Candidate Name, Passport ID, and select a course.');
      return;
    }

    setIsQuickIssuing(true);
    try {
      const { candidate: createdCand, certificate: createdCert } = await createCandidateAndCertificate(
        {
          full_name: quickCandName.trim().toUpperCase(),
          passport_id: quickCandPassport.trim().toUpperCase(),
          photo_url: quickCandPhoto.trim() || undefined
        },
        quickCourseId,
        quickIssueDate,
        quickExpiryDate,
        {
          certificate_number: quickCustomCertNo.trim() || undefined,
          salutation: quickSalutation,
          stcw_regulation: quickStcwRegulation,
          resolution_number: quickResolutionNo,
          resolution_date: quickResolutionDate,
          resolution_expiry: quickResolutionExpiry,
          held_from: quickHeldFrom,
          held_to: quickHeldTo,
          course_mode: quickCourseMode,
          conducted_at: quickConductedAt,
          validity_years_text: quickValidityText,
          revision_code: quickRevisionCode,
          numeric_hash: quickNumericHash
        }
      );

      setCandidates((prev) => deduplicateCandidates([createdCand, ...prev]));
      setCertificates((prev) => [createdCert, ...prev]);
      setQuickIssuedCert(createdCert);
      setIsQuickIssuing(false);
      setShowIssuedModal(true);
    } catch (err: any) {
      console.error('CRITICAL SUPABASE INSERT ERROR:', err);
      alert(`Failed to store certificate: ${err?.message || 'Error generating certificate.'}`);
      setIsQuickIssuing(false);
    } finally {
      setIsQuickIssuing(false);
    }
  };

  // Helper to open candidate form pre-populated from existing candidate list
  const handleSelectCandidateForCert = (cand: Candidate) => {
    setQuickCandName(cand.full_name);
    setQuickCandPassport(cand.passport_id);
    setQuickCandPhoto(cand.photo_url || '');
    setQuickIssuedCert(null);
    setActiveTab('quick_add');
  };

  // Helper to copy verification link to clipboard
  const handleCopyVerificationLink = (hash: string) => {
    if (typeof window === 'undefined') return;
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : 'https://panama-ctc.com');
    const url = `${baseUrl.replace(/\/$/, '')}/verify/${hash}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  // ====================================================================
  // Site & Branding Settings Handlers
  // ====================================================================
  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLogoError(null);
    setLogoUploading(true);

    try {
      const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml'];
      if (!validTypes.includes(file.type) && !file.name.match(/\.(png|jpe?g|webp|svg)$/i)) {
        throw new Error('Unsupported image format. Please select PNG, JPG, SVG, or WebP.');
      }

      if (file.size > 10 * 1024 * 1024) {
        throw new Error('File too large (max 10MB).');
      }

      const compressedBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Failed to read image file from disk.'));
        reader.onload = () => {
          const rawResult = reader.result as string;
          if (!rawResult) {
            reject(new Error('Empty image payload.'));
            return;
          }

          if ((file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) && file.size <= 60 * 1024) {
            resolve(rawResult);
            return;
          }

          const img = new Image();
          img.onload = () => {
            try {
              const maxDimension = 250;
              let width = img.naturalWidth || img.width;
              let height = img.naturalHeight || img.height;

              if (width <= 0 || height <= 0) {
                width = maxDimension;
                height = maxDimension;
              }

              if (width > maxDimension || height > maxDimension) {
                const ratio = Math.min(maxDimension / width, maxDimension / height);
                width = Math.round(width * ratio);
                height = Math.round(height * ratio);
              }

              const canvas = document.createElement('canvas');
              canvas.width = width;
              canvas.height = height;

              const ctx = canvas.getContext('2d');
              if (!ctx) {
                reject(new Error('HTML5 Canvas 2D context not supported.'));
                return;
              }

              ctx.clearRect(0, 0, width, height);
              ctx.drawImage(img, 0, 0, width, height);

              let dataUrl = canvas.toDataURL('image/webp', 0.85);
              if (!dataUrl.startsWith('data:image/webp')) {
                dataUrl = canvas.toDataURL('image/png');
              }

              resolve(dataUrl);
            } catch (err) {
              reject(err);
            }
          };
          img.onerror = () => reject(new Error('Failed to decode image.'));
          img.src = rawResult;
        };
        reader.readAsDataURL(file);
      });

      setBrandingForm((prev) => ({ ...prev, logo_url: compressedBase64 }));
      setLogoInfo('Logo resized and converted to compact WebP.');
      setTimeout(() => setLogoInfo(null), 4000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to process logo';
      setLogoError(message);
    } finally {
      setLogoUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleSaveBrandingSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsSavedMessage(null);
    setSettingsErrorMessage(null);

    try {
      const res = await updateSettings(brandingForm);
      if (res.success) {
        setSettingsSavedMessage('Branding settings saved successfully to Supabase and updated across the site!');
        setTimeout(() => setSettingsSavedMessage(null), 4000);
      } else {
        setSettingsErrorMessage(res.error || 'Failed to save settings to Supabase.');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error saving settings';
      setSettingsErrorMessage(message);
    } finally {
      setSavingSettings(false);
    }
  };

  // ====================================================================
  // Hero Carousel Management Handlers
  // ====================================================================
  const fetchHeroSlides = async () => {
    setLoadingHeroSlides(true);
    try {
      const res = await fetch('/api/hero-slides?all=true');
      if (res.ok) {
        const data = await res.json();
        if (data?.slides) {
          setHeroSlides(data.slides);
        }
      }
    } catch (err) {
      console.error('Error fetching hero slides in admin:', err);
    } finally {
      setLoadingHeroSlides(false);
    }
  };

  // Client-side HTML5 <canvas> compression for Hero Banners:
  // Resizes to max 1280px width (preserving aspect ratio) and exports as image/webp at 0.72 quality (~80-130 KB)
  const handleSlideImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSlideImageError(null);
    setSlideImageCompressing(true);

    try {
      const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
      if (!validTypes.includes(file.type) && !file.name.match(/\.(png|jpe?g|webp)$/i)) {
        throw new Error('Unsupported image format. Please select PNG, JPG, or WebP.');
      }

      if (file.size > 25 * 1024 * 1024) {
        throw new Error('File too large (max 25MB).');
      }

      const { dataUrl, sizeKB } = await new Promise<{ dataUrl: string; sizeKB: number }>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Failed to read image file from disk.'));
        reader.onload = () => {
          const rawResult = reader.result as string;
          if (!rawResult) {
            reject(new Error('Empty image payload.'));
            return;
          }

          const img = new Image();
          img.onerror = () => reject(new Error('Failed to decode image data.'));
          img.onload = () => {
            try {
              const maxWidth = 1280;
              let width = img.naturalWidth || img.width;
              let height = img.naturalHeight || img.height;

              if (width <= 0 || height <= 0) {
                width = 1280;
                height = 720;
              }

              // Resize to max 1280px width (preserving aspect ratio)
              if (width > maxWidth) {
                const ratio = maxWidth / width;
                width = maxWidth;
                height = Math.round(height * ratio);
              }

              const canvas = document.createElement('canvas');
              canvas.width = width;
              canvas.height = height;

              const ctx = canvas.getContext('2d');
              if (!ctx) {
                reject(new Error('HTML5 Canvas 2D context not supported.'));
                return;
              }

              // Draw image on canvas
              ctx.drawImage(img, 0, 0, width, height);

              // Export as image/webp at 0.72 quality
              let exported = canvas.toDataURL('image/webp', 0.72);
              if (!exported.startsWith('data:image/webp')) {
                exported = canvas.toDataURL('image/jpeg', 0.72);
              }

              const byteSize = Math.round((exported.length * 3) / 4);
              const kb = Math.round(byteSize / 1024);

              resolve({ dataUrl: exported, sizeKB: kb });
            } catch (canvasErr) {
              reject(canvasErr);
            }
          };
          img.src = rawResult;
        };
        reader.readAsDataURL(file);
      });

      setSlideImageUrl(dataUrl);
      setSlideImageSizeKB(sizeKB);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error processing image';
      setSlideImageError(msg);
    } finally {
      setSlideImageCompressing(false);
      if (e.target) e.target.value = '';
    }
  };

  // Client-Side Course Image Compression: Max 640px width, WebP 0.75 quality (~35-60 KB)
  const compressCourseImage = async (file: File): Promise<{ dataUrl: string; sizeKB: number }> => {
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(png|jpe?g|webp)$/i)) {
      throw new Error('Unsupported image format. Please select PNG, JPG, or WebP.');
    }

    if (file.size > 25 * 1024 * 1024) {
      throw new Error('File too large (max 25MB).');
    }

    return new Promise<{ dataUrl: string; sizeKB: number }>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read image file from disk.'));
      reader.onload = () => {
        const rawResult = reader.result as string;
        if (!rawResult) {
          reject(new Error('Empty image payload.'));
          return;
        }

        const img = new Image();
        img.onerror = () => reject(new Error('Failed to decode image data.'));
        img.onload = () => {
          try {
            const maxWidth = 640;
            let width = img.naturalWidth || img.width;
            let height = img.naturalHeight || img.height;

            if (width <= 0 || height <= 0) {
              width = 640;
              height = 360;
            }

            if (width > maxWidth) {
              const ratio = maxWidth / width;
              width = maxWidth;
              height = Math.round(height * ratio);
            }

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;

            const ctx = canvas.getContext('2d');
            if (!ctx) {
              reject(new Error('HTML5 Canvas 2D context not supported.'));
              return;
            }

            ctx.drawImage(img, 0, 0, width, height);

            let exported = canvas.toDataURL('image/webp', 0.75);
            if (!exported.startsWith('data:image/webp')) {
              exported = canvas.toDataURL('image/jpeg', 0.75);
            }

            const byteSize = Math.round((exported.length * 3) / 4);
            const kb = Math.round(byteSize / 1024);

            resolve({ dataUrl: exported, sizeKB: kb });
          } catch (canvasErr) {
            reject(canvasErr);
          }
        };
        img.src = rawResult;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleCourseImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'add' | 'edit'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (target === 'add') {
      setCourseImageError(null);
      setCourseImageCompressing(true);
    } else {
      setEditCourseImageError(null);
      setEditCourseImageCompressing(true);
    }

    try {
      const { dataUrl, sizeKB } = await compressCourseImage(file);
      if (target === 'add') {
        setCourseImageUrl(dataUrl);
        setCourseImageSizeKB(sizeKB);
      } else {
        setEditCourseImageUrl(dataUrl);
        setEditCourseImageSizeKB(sizeKB);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to compress course image';
      if (target === 'add') {
        setCourseImageError(msg);
      } else {
        setEditCourseImageError(msg);
      }
    } finally {
      if (target === 'add') {
        setCourseImageCompressing(false);
      } else {
        setEditCourseImageCompressing(false);
      }
      if (e.target) e.target.value = '';
    }
  };

  const renderCourseIconHelper = (iconName?: string, className = "w-4 h-4") => {
    switch (iconName) {
      case 'Flame': return <Flame className={`${className} text-orange-500`} />;
      case 'HeartPulse': return <HeartPulse className={`${className} text-rose-500`} />;
      case 'Stethoscope': return <Stethoscope className={`${className} text-emerald-600`} />;
      case 'Lock': return <Lock className={`${className} text-amber-500`} />;
      case 'Compass': return <Compass className={`${className} text-indigo-600`} />;
      case 'ShieldCheck': return <ShieldCheck className={`${className} text-[#0088CC]`} />;
      default: return <Anchor className={`${className} text-[#0088CC]`} />;
    }
  };

  const handleToggleSlideActive = async (slide: HeroSlide) => {
    const updatedStatus = !slide.is_active;
    setHeroSlides(prev => prev.map(s => s.id === slide.id ? { ...s, is_active: updatedStatus } : s));

    try {
      const res = await fetch('/api/hero-slides', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: slide.id, is_active: updatedStatus })
      });
      if (!res.ok) {
        await fetchHeroSlides();
      }
    } catch {
      await fetchHeroSlides();
    }
  };

  const handleReorderSlide = async (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= heroSlides.length) return;

    const list = [...heroSlides];
    const currentItem = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = currentItem;

    const reorderedWithOrders = list.map((s, idx) => ({
      ...s,
      display_order: idx + 1
    }));

    setHeroSlides(reorderedWithOrders);

    try {
      const reorderPayload = reorderedWithOrders.map(s => ({
        id: s.id,
        display_order: s.display_order
      }));

      await fetch('/api/hero-slides', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reorder: reorderPayload })
      });
    } catch (err) {
      console.error('Failed to save reordered slides:', err);
      await fetchHeroSlides();
    }
  };

  const handleOpenAddSlideModal = () => {
    setSlideEditingId(null);
    setSlideTitle('');
    setSlideBadge('');
    setSlideSubtitle('');
    setSlideCtaText('Explore Courses');
    setSlideCtaLink('/courses');
    setSlideSecondaryCtaText('');
    setSlideSecondaryCtaLink('');
    setSlideImageUrl('');
    setSlideDisplayOrder(heroSlides.length + 1);
    setSlideIsActive(true);
    setSlideImageSizeKB(null);
    setSlideImageError(null);
    setHeroSlideError(null);
    setSlideModalOpen(true);
  };

  const handleOpenEditSlideModal = (slide: HeroSlide) => {
    setSlideEditingId(slide.id);
    setSlideTitle(slide.title);
    setSlideBadge(slide.badge || '');
    setSlideSubtitle(slide.subtitle || '');
    setSlideCtaText(slide.cta_text || '');
    setSlideCtaLink(slide.cta_link || '');
    setSlideSecondaryCtaText(slide.secondary_cta_text || '');
    setSlideSecondaryCtaLink(slide.secondary_cta_link || '');
    setSlideImageUrl(slide.image_url);
    setSlideDisplayOrder(slide.display_order);
    setSlideIsActive(slide.is_active);
    if (slide.image_url.startsWith('data:')) {
      const approxBytes = Math.round((slide.image_url.length * 3) / 4);
      setSlideImageSizeKB(Math.round(approxBytes / 1024));
    } else {
      setSlideImageSizeKB(null);
    }
    setSlideImageError(null);
    setHeroSlideError(null);
    setSlideModalOpen(true);
  };

  const handleSaveHeroSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideTitle.trim()) {
      setHeroSlideError('Please provide a title for the slide.');
      return;
    }
    if (!slideImageUrl.trim()) {
      setHeroSlideError('Please upload an image or provide an image path.');
      return;
    }

    setHeroSlideSaving(true);
    setHeroSlideError(null);

    const payload = {
      id: slideEditingId || undefined,
      title: slideTitle.trim(),
      badge: slideBadge.trim() || null,
      subtitle: slideSubtitle.trim() || null,
      cta_text: slideCtaText.trim() || null,
      cta_link: slideCtaLink.trim() || null,
      secondary_cta_text: slideSecondaryCtaText.trim() || null,
      secondary_cta_link: slideSecondaryCtaLink.trim() || null,
      image_url: slideImageUrl.trim(),
      display_order: Number(slideDisplayOrder) || 1,
      is_active: slideIsActive
    };

    try {
      const res = await fetch('/api/hero-slides', {
        method: slideEditingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save hero slide.');
      }

      setHeroSlideSuccess(
        slideEditingId
          ? 'Hero slide updated successfully!'
          : 'New hero slide published successfully!'
      );
      setTimeout(() => setHeroSlideSuccess(null), 4000);
      setSlideModalOpen(false);
      await fetchHeroSlides();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error saving slide';
      setHeroSlideError(msg);
    } finally {
      setHeroSlideSaving(false);
    }
  };

  const handleDeleteHeroSlide = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this hero slide? This action cannot be undone.')) {
      return;
    }

    try {
      const res = await fetch(`/api/hero-slides?id=${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete hero slide.');
      }

      setHeroSlideSuccess('Hero slide deleted successfully.');
      setTimeout(() => setHeroSlideSuccess(null), 3000);
      setHeroSlides(prev => prev.filter(s => s.id !== id));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error deleting slide';
      setHeroSlideError(msg);
      setTimeout(() => setHeroSlideError(null), 4000);
    }
  };

  // Handle Candidate Creation
  const handleAddCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candName.trim() || !candPassport.trim()) return;

    setIsSavingCand(true);
    setCandError(null);
    try {
      const created = await createCandidate({
        full_name: candName.trim(),
        passport_id: candPassport.trim(),
        identity_number: candIdentityNumber.trim(),
        seaman_book_number: candSeamanBook.trim(),
        rank_position: candRankPosition.trim(),
        nationality: candNationality.trim(),
        date_of_birth: candDob,
        place_of_birth: candPlaceOfBirth.trim(),
        gender: candGender.trim(),
        email: candEmail.trim(),
        phone: candPhone.trim(),
        address: candAddress.trim(),
        emergency_contact: candEmergencyContact.trim(),
        photo_url: candPhoto.trim() || undefined
      });
      setCandidates(deduplicateCandidates([created, ...candidates]));
      setCandName('');
      setCandPassport('');
      setCandIdentityNumber('');
      setCandSeamanBook('');
      setCandRankPosition('');
      setCandNationality('');
      setCandDob('');
      setCandPlaceOfBirth('');
      setCandGender('');
      setCandEmail('');
      setCandPhone('');
      setCandAddress('');
      setCandEmergencyContact('');
      setCandPhoto('');
      alert(`Seafarer registered successfully: ${created.full_name}`);
    } catch (err: any) {
      console.error('Error creating candidate:', err);
      setCandError(err?.message || 'Failed to register seafarer.');
    } finally {
      setIsSavingCand(false);
    }
  };

  // Open Edit Candidate Modal
  const handleOpenEditCandidate = (cand: Candidate) => {
    setEditingCand(cand);
    setEditCandName(cand.full_name || '');
    setEditCandPassport(cand.passport_id || '');
    setEditCandIdentityNumber(cand.identity_number || '');
    setEditCandSeamanBook(cand.seaman_book_number || '');
    setEditCandRankPosition(cand.rank_position || '');
    setEditCandNationality(cand.nationality || '');
    setEditCandDob(cand.date_of_birth || '');
    setEditCandPlaceOfBirth(cand.place_of_birth || '');
    setEditCandGender(cand.gender || '');
    setEditCandEmail(cand.email || '');
    setEditCandPhone(cand.phone || '');
    setEditCandAddress(cand.address || '');
    setEditCandEmergencyContact(cand.emergency_contact || '');
    setEditCandPhoto(cand.photo_url || '');
    setEditCandError(null);
  };

  // Save Candidate Edits
  const handleSaveEditCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCand || !editCandName.trim() || !editCandPassport.trim()) return;

    setIsUpdatingCand(true);
    setEditCandError(null);
    try {
      const updated = await updateCandidate(editingCand.id, {
        full_name: editCandName.trim(),
        passport_id: editCandPassport.trim(),
        identity_number: editCandIdentityNumber.trim(),
        seaman_book_number: editCandSeamanBook.trim(),
        rank_position: editCandRankPosition.trim(),
        nationality: editCandNationality.trim(),
        date_of_birth: editCandDob,
        place_of_birth: editCandPlaceOfBirth.trim(),
        gender: editCandGender.trim(),
        email: editCandEmail.trim(),
        phone: editCandPhone.trim(),
        address: editCandAddress.trim(),
        emergency_contact: editCandEmergencyContact.trim(),
        photo_url: editCandPhoto.trim()
      });

      setCandidates(candidates.map((c) => (c.id === editingCand.id ? { ...c, ...updated } : c)));
      setEditingCand(null);
      alert(`Seafarer details updated successfully for ${updated.full_name}`);
    } catch (err: any) {
      console.error('Error updating candidate:', err);
      setEditCandError(err?.message || 'Failed to update candidate details.');
    } finally {
      setIsUpdatingCand(false);
    }
  };

  // Confirm Delete Candidate
  const handleConfirmDeleteCandidate = async () => {
    if (!deletingCand) return;

    setIsDeletingCand(true);
    setDeleteCandError(null);
    try {
      await deleteCandidate(deletingCand.id);
      setCandidates(candidates.filter((c) => c.id !== deletingCand.id));
      setDeletingCand(null);
      alert(`Seafarer record deleted successfully.`);
    } catch (err: any) {
      console.error('Error deleting candidate:', err);
      setDeleteCandError(err?.message || 'Failed to delete candidate.');
    } finally {
      setIsDeletingCand(false);
    }
  };


  // Handle Course Creation
  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseCode.trim() || !courseTitle.trim()) return;

    setIsSavingCourse(true);
    try {
      const syllabusList = courseSyllabus
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const created = await createCourse({
        course_code: courseCode.trim(),
        title: courseTitle.trim(),
        category: courseCategory.trim() || 'STCW',
        description: courseDesc.trim(),
        stcw_ref: courseStcwRef.trim() || 'STCW Reg. VI/1',
        duration_hours: Number(courseDurationHours) || 16,
        icon_name: courseIconName || 'Anchor',
        image_url: courseImageUrl.trim() || '/courses/stcw-survival.png',
        is_featured: courseIsFeatured,
        display_order: Number(courseDisplayOrder) || 0,
        syllabus: syllabusList,
        eligibility: courseEligibility.trim() || 'Valid Medical Fitness Certificate & Seafarer ID',
        is_active: courseIsActive
      });

      setCourses([created, ...courses]);
      fetchCategories();
      setCourseCode('');
      setCourseTitle('');
      setCourseCategory('STCW');
      setCourseDesc('');
      setCourseStcwRef('STCW Reg. VI/1');
      setCourseDurationHours(16);
      setCourseIconName('Anchor');
      setCourseEligibility('Valid Medical Fitness Certificate & Seafarer ID');
      setCourseSyllabus('');
      setCourseDisplayOrder(0);
      setCourseIsFeatured(true);
      setCourseIsActive(true);
      setCourseImageUrl('/courses/stcw-survival.png');
      setCourseImageSizeKB(null);
      alert(`STCW course registered successfully: ${created.course_code}`);
    } catch (err: any) {
      console.error('Error creating course:', err);
      alert(`Failed to create course: ${err?.message || 'Unknown error'}`);
    } finally {
      setIsSavingCourse(false);
    }
  };

  // Open Edit Course Modal
  const handleOpenEditCourse = (crs: CourseRecord) => {
    setEditingCourse(crs);
    setEditCourseCode(crs.course_code || '');
    setEditCourseTitle(crs.title || '');
    setEditCourseCategory(crs.category || 'STCW');
    setEditCourseDesc(crs.description || '');
    setEditCourseStcwRef(crs.stcw_ref || 'STCW Reg. VI/1');
    setEditCourseDurationHours(crs.duration_hours ?? 16);
    setEditCourseIconName(crs.icon_name || 'Anchor');
    setEditCourseEligibility(crs.eligibility || 'Valid Medical Fitness Certificate & Seafarer ID');
    const syllabusLines = Array.isArray(crs.syllabus)
      ? crs.syllabus.join('\n')
      : typeof crs.syllabus === 'string'
      ? crs.syllabus
      : '';
    setEditCourseSyllabus(syllabusLines);
    setEditCourseDisplayOrder(crs.display_order ?? 0);
    setEditCourseIsFeatured(crs.is_featured !== false);
    setEditCourseIsActive(crs.is_active !== false);
    setEditCourseImageUrl(crs.image_url || '/courses/stcw-survival.png');
    setEditCourseImageSizeKB(null);
    setEditCourseImageError(null);
  };

  // Save Course Edits
  const handleSaveEditCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse || !editCourseCode.trim() || !editCourseTitle.trim()) return;

    setIsUpdatingCourse(true);
    try {
      const syllabusList = editCourseSyllabus
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const updated = await updateCourse(editingCourse.id, {
        course_code: editCourseCode.trim(),
        title: editCourseTitle.trim(),
        category: editCourseCategory.trim(),
        description: editCourseDesc.trim(),
        stcw_ref: editCourseStcwRef.trim() || 'STCW Reg. VI/1',
        duration_hours: Number(editCourseDurationHours) || 16,
        icon_name: editCourseIconName || 'Anchor',
        image_url: editCourseImageUrl.trim() || '/courses/stcw-survival.png',
        is_featured: editCourseIsFeatured,
        display_order: Number(editCourseDisplayOrder) || 0,
        syllabus: syllabusList,
        eligibility: editCourseEligibility.trim() || 'Valid Medical Fitness Certificate & Seafarer ID',
        is_active: editCourseIsActive
      });

      setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      fetchCategories();
      setEditingCourse(null);
    } catch (err: any) {
      console.error('Error updating course:', err);
      alert(`Failed to update course: ${err?.message || 'Unknown error'}`);
    } finally {
      setIsUpdatingCourse(false);
    }
  };

  // Toggle Course Featured Status
  const handleToggleCourseFeatured = async (crs: CourseRecord) => {
    try {
      const nextFeatured = crs.is_featured === false;
      const updated = await updateCourse(crs.id, { is_featured: nextFeatured });
      setCourses((prev) => prev.map((c) => (c.id === updated.id ? { ...c, is_featured: nextFeatured } : c)));
    } catch (err: any) {
      console.error('Error toggling course featured status:', err);
      alert(`Failed to update featured status: ${err?.message || 'Unknown error'}`);
    }
  };

  // Toggle Course Active State (Enable / Disable)
  const handleToggleCourseStatus = async (crs: CourseRecord) => {
    setTogglingCourseId(crs.id);
    try {
      const updated = await toggleCourseStatus(crs.id);
      setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    } catch (err: any) {
      console.error('Error toggling course status:', err);
      alert(`Failed to change status: ${err?.message || 'Unknown error'}`);
    } finally {
      setTogglingCourseId(null);
    }
  };

  // Confirm Delete Course
  const handleConfirmDeleteCourse = async () => {
    if (!deletingCourse) return;

    setIsDeletingCourse(true);
    try {
      await deleteCourse(deletingCourse.id);
      setCourses((prev) => prev.filter((c) => c.id !== deletingCourse.id));

      if (quickCourseId === deletingCourse.id) {
        const remainingActive = courses.filter((c) => c.id !== deletingCourse.id && c.is_active !== false);
        if (remainingActive.length > 0) setQuickCourseId(remainingActive[0].id);
      }
      fetchCategories();
      setDeletingCourse(null);
    } catch (err: any) {
      console.error('Error deleting course:', err);
      alert(`Failed to delete course: ${err?.message || 'Unknown error'}`);
    } finally {
      setIsDeletingCourse(false);
    }
  };

  // Course Categories Handler Functions
  const fetchCategories = async () => {
    setLoadingCategories(true);
    try {
      const res = await fetch('/api/course-categories');
      const data = await res.json();
      if (data.success && Array.isArray(data.categories)) {
        setCourseCategories(data.categories);
        if (data.categories.length > 0 && (!courseCategory || courseCategory === 'STCW')) {
          const activeFirst = data.categories.find((c: CourseCategory) => c.is_active);
          if (activeFirst) {
            setCourseCategory(activeFirst.name);
          }
        }
      }
    } catch (err) {
      console.error('Error fetching course categories:', err);
    } finally {
      setLoadingCategories(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      setCategoryError('Category name is required.');
      return;
    }
    setIsAddingCategory(true);
    setCategoryError(null);
    setCategorySuccess(null);
    try {
      const res = await fetch('/api/course-categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCatName.trim(),
          description: newCatDesc.trim(),
          display_order: Number(newCatDisplayOrder) || (courseCategories.length + 1),
          is_active: newCatIsActive
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to create category.');
      }
      setCategorySuccess(`Category "${data.category?.name || newCatName}" created successfully!`);
      setNewCatName('');
      setNewCatDesc('');
      setNewCatDisplayOrder(courseCategories.length + 2);
      setNewCatIsActive(true);
      await fetchCategories();
      setTimeout(() => setCategorySuccess(null), 4000);
    } catch (err: any) {
      console.error('Add category error:', err);
      setCategoryError(err?.message || 'Failed to create category.');
    } finally {
      setIsAddingCategory(false);
    }
  };

  const handleOpenEditCategory = (cat: CourseCategory) => {
    setEditingCategory(cat);
    setEditCatName(cat.name);
    setEditCatDesc(cat.description || '');
    setEditCatDisplayOrder(cat.display_order ?? 0);
    setEditCatIsActive(cat.is_active !== false);
    setEditCategoryError(null);
  };

  const handleSaveEditCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    if (!editCatName.trim()) {
      setEditCategoryError('Category name is required.');
      return;
    }
    setIsSavingCategory(true);
    setEditCategoryError(null);
    try {
      const res = await fetch(`/api/course-categories?id=${editingCategory.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editCatName.trim(),
          description: editCatDesc.trim(),
          display_order: Number(editCatDisplayOrder) || 0,
          is_active: editCatIsActive
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update category.');
      }
      setEditingCategory(null);
      await fetchCategories();
    } catch (err: any) {
      console.error('Update category error:', err);
      setEditCategoryError(err?.message || 'Failed to update category.');
    } finally {
      setIsSavingCategory(false);
    }
  };

  const handleToggleCategoryActive = async (cat: CourseCategory) => {
    setTogglingCatId(cat.id);
    try {
      const res = await fetch(`/api/course-categories?id=${cat.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          is_active: !cat.is_active
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to toggle category status.');
      }
      await fetchCategories();
    } catch (err: any) {
      console.error('Toggle category status error:', err);
      alert(`Could not toggle status: ${err?.message || 'Unknown error'}`);
    } finally {
      setTogglingCatId(null);
    }
  };

  const handleOpenDeleteCategory = (cat: CourseCategory) => {
    setDeletingCategory(cat);
    setDeleteCategoryError(null);
  };

  const handleConfirmDeleteCategory = async () => {
    if (!deletingCategory) return;
    setIsDeletingCategory(true);
    setDeleteCategoryError(null);
    try {
      const res = await fetch(`/api/course-categories?id=${deletingCategory.id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete category.');
      }
      setDeletingCategory(null);
      await fetchCategories();
    } catch (err: any) {
      console.error('Delete category error:', err);
      setDeleteCategoryError(err?.message || 'Failed to delete category.');
    } finally {
      setIsDeletingCategory(false);
    }
  };

  // Handle Standard Certificate Issue
  const handleIssueCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCandId || !selectedCourseId) return;

    setIsIssuing(true);
    try {
      const cert = await createCertificate(selectedCandId, selectedCourseId, issueDate, expiryDate);
      const qr = await generateQRCodeDataURL(cert.verification_hash);
      setIssuedCert(cert);
      setIssuedQr(qr);
      setCertificates([cert, ...certificates]);
      setIsIssuing(false);
      setShowIssuedModal(true);
    } catch (err: any) {
      console.error('CRITICAL SUPABASE INSERT ERROR:', err);
      alert(`Failed to store certificate: ${err?.message || 'Failed to issue certificate.'}`);
      setIsIssuing(false);
    } finally {
      setIsIssuing(false);
    }
  };

  // Handle Status Update
  const handleStatusChange = async (id: string, newStatus: CertificateStatus) => {
    try {
      await updateCertificateStatus(id, newStatus);
      setCertificates(
        certificates.map((c) => (c.id === id ? { ...c, status: newStatus } : c))
      );
      if (issuedCert && issuedCert.id === id) {
        setIssuedCert({ ...issuedCert, status: newStatus });
      }
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  // Open Edit Certificate Modal
  const handleOpenEditCert = (cert: CertificateRecord) => {
    setEditingCert(cert);
    setEditCertName(cert.candidate?.full_name || '');
    setEditCertPassport(cert.candidate?.passport_id || '');
    setEditCertNo(cert.certificate_number || '');
    setEditCertCourseId(cert.course_id || (courses[0]?.id || ''));
    setEditCertSalutation(cert.salutation || 'Mr.');
    setEditCertIssueDate(cert.issue_date || '');
    setEditCertExpiryDate(cert.expiry_date || '');
    setEditCertStcw(cert.stcw_regulation || '');
    setEditCertResolutionNo(cert.resolution_number || '');
    setEditCertResolutionDate(cert.resolution_date || '');
    setEditCertResolutionExpiry(cert.resolution_expiry || '');
    setEditCertStatus(cert.status || 'VALID');
  };

  // Save Edit Certificate Changes
  const handleSaveEditCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCert) return;

    setIsUpdatingCert(true);
    try {
      const updated = await updateCertificate(editingCert.id, {
        candidate_name: editCertName.trim().toUpperCase(),
        candidate_passport: editCertPassport.trim().toUpperCase(),
        certificate_number: editCertNo.trim(),
        course_id: editCertCourseId,
        salutation: editCertSalutation,
        issue_date: editCertIssueDate,
        expiry_date: editCertExpiryDate,
        stcw_regulation: editCertStcw.trim(),
        resolution_number: editCertResolutionNo.trim(),
        resolution_date: editCertResolutionDate,
        resolution_expiry: editCertResolutionExpiry,
        status: editCertStatus
      });

      setCertificates((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setEditingCert(null);
    } catch (err: any) {
      console.error('Error updating certificate:', err);
      alert(`Failed to update certificate: ${err?.message || 'Unknown error'}`);
    } finally {
      setIsUpdatingCert(false);
    }
  };

  // Confirm Delete Certificate
  const handleConfirmDeleteCert = async () => {
    if (!deletingCert) return;

    setIsDeletingCert(true);
    try {
      await deleteCertificate(deletingCert.id);
      setCertificates((prev) => prev.filter((c) => c.id !== deletingCert.id));
      setDeletingCert(null);
    } catch (err: any) {
      console.error('Error deleting certificate:', err);
      alert(`Failed to delete certificate: ${err?.message || 'Unknown error'}`);
    } finally {
      setIsDeletingCert(false);
    }
  };

  // Filtered Certificates
  const filteredCertificates = certificates.filter((cert) => {
    const matchesStatus = statusFilter === 'ALL' || cert.status === statusFilter;
    const query = directorySearch.toLowerCase().trim();
    const candNameMatch = cert.candidate?.full_name?.toLowerCase().includes(query) || false;
    const candPassMatch = cert.candidate?.passport_id?.toLowerCase().includes(query) || false;
    const certNoMatch = cert.certificate_number?.toLowerCase().includes(query) || false;
    const hashMatch = cert.verification_hash?.toLowerCase().includes(query) || false;
    const courseMatch = cert.course?.title?.toLowerCase().includes(query) || cert.course?.course_code?.toLowerCase().includes(query) || false;

    return matchesStatus && (!query || candNameMatch || candPassMatch || certNoMatch || hashMatch || courseMatch);
  });

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#001D33] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-sky-400">
          <div className="w-10 h-10 border-4 border-sky-400/30 border-t-sky-400 rounded-full animate-spin" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Verifying credentials...
          </span>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <AdminLoginForm
        onSuccess={(user) => {
          setCurrentUser(user);
          loadAllData();
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {/* Top Admin Navigation Bar */}
      <div className="bg-[#002B49] text-white shadow-xl border-b border-sky-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-500/20 border border-sky-400/30 text-sky-400">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-sky-300 block">
                Maritime Administration Portal
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Continental Training Center S.A. & UAG
              </h1>
            </div>
          </div>

          {/* Quick Stat Badges & User Logout */}
          <div className="flex items-center gap-3 text-xs flex-wrap">
            <div className="px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-400" />
              <span className="text-slate-300">Seafarers:</span>
              <strong className="text-white font-mono">{candidates.length}</strong>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span className="text-slate-300">Courses:</span>
              <strong className="text-white font-mono">{courses.length}</strong>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-emerald-400" />
              <span className="text-slate-300">Certificates:</span>
              <strong className="text-white font-mono">{certificates.length}</strong>
            </div>

            {/* Admin User Profile & Logout */}
            <div className="pl-2 border-l border-slate-700/80 flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-sky-950/80 border border-sky-800/60">
                <UserCheck className="w-4 h-4 text-sky-400" />
                <div className="text-left">
                  <span className="text-white font-bold text-xs block leading-none">
                    {currentUser.full_name}
                  </span>
                  <span className="text-[10px] text-sky-300 font-mono">
                    {currentUser.email}
                  </span>
                </div>
              </div>
              <button
                onClick={handleLogout}
                title="Log Out"
                className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-all cursor-pointer flex items-center gap-1 text-xs font-bold"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tab Controls Header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex overflow-x-auto space-x-1 border-t border-sky-900/50">
          <button
            onClick={() => setActiveTab('quick_add')}
            className={`px-5 py-3.5 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === 'quick_add'
              ? 'border-emerald-400 text-emerald-400 bg-emerald-950/50 font-extrabold shadow-inner'
              : 'border-transparent text-emerald-300 hover:text-white hover:bg-emerald-900/20'
              }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            Add Candidate & Generate Cert
          </button>

          <button
            onClick={() => setActiveTab('directory')}
            className={`px-5 py-3.5 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === 'directory'
              ? 'border-sky-400 text-sky-400 bg-sky-900/30'
              : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40'
              }`}
          >
            <FileCheck2 className="w-4 h-4" />
            Certificate Directory ({certificates.length})
          </button>

          <button
            onClick={() => setActiveTab('issuer')}
            className={`px-5 py-3.5 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === 'issuer'
              ? 'border-sky-400 text-sky-400 bg-sky-900/30'
              : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40'
              }`}
          >
            <QrIcon className="w-4 h-4 text-emerald-400" />
            Issue Certificate / Generate QR
          </button>

          <button
            onClick={() => setActiveTab('candidates')}
            className={`px-5 py-3.5 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === 'candidates'
              ? 'border-sky-400 text-sky-400 bg-sky-900/30'
              : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40'
              }`}
          >
            <Users className="w-4 h-4" />
            Seafarers Management ({candidates.length})
          </button>

          <button
            onClick={() => setActiveTab('courses')}
            className={`px-5 py-3.5 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === 'courses'
              ? 'border-sky-400 text-sky-400 bg-sky-900/30'
              : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40'
              }`}
          >
            <BookOpen className="w-4 h-4" />
            Courses Management ({courses.length})
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`px-5 py-3.5 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === 'settings'
              ? 'border-sky-400 text-sky-400 bg-sky-900/30'
              : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40'
              }`}
          >
            <SlidersHorizontal className="w-4 h-4 text-sky-400" />
            Site & Branding Settings
          </button>

          <button
            onClick={() => {
              setActiveTab('hero_slides');
              if (heroSlides.length === 0) fetchHeroSlides();
            }}
            className={`px-5 py-3.5 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === 'hero_slides'
              ? 'border-amber-400 text-amber-300 bg-amber-950/40 font-extrabold shadow-inner'
              : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/40'
              }`}
          >
            <ImageIcon className="w-4 h-4 text-amber-400" />
            Hero Carousel ({heroSlides.length})
          </button>
        </div>

      </div>

      {/* Main Admin Content Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="py-20 text-center space-y-4">
            <div className="w-12 h-12 border-4 border-[#0088CC] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-medium text-slate-600">Loading administrative database...</p>
          </div>
        ) : (
          <>
            {/* TAB 0: COMPREHENSIVE CANDIDATE & CERTIFICATE GENERATOR */}
            {activeTab === 'quick_add' && (
              <div className="space-y-6">
                {/* Header Banner */}
                <div className="bg-gradient-to-r from-[#002B49] via-[#003C66] to-[#0088CC] p-6 rounded-3xl text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-1">
                      <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                      Comprehensive Certificate Generator (Mirroring Official PDF)
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                      Add Candidate Details & Generate Official Certificate
                    </h2>
                    <p className="text-xs text-sky-200 mt-1 max-w-2xl">
                      Fill all seafarer personal details, STCW regulations, Panama resolution numbers, course execution dates, mode, and location. Live preview updates dynamically.
                    </p>
                  </div>
                  {quickIssuedCert && (
                    <button
                      onClick={() => {
                        setQuickIssuedCert(null);
                        setQuickCandName('');
                        setQuickCandPassport('');
                        setQuickCandPhoto('');
                        setQuickCustomCertNo('');
                      }}
                      className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer shadow-md transition-all shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      Issue Another Certificate
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Left Column: Form Inputs (5 cols) */}
                  <div className="lg:col-span-5 bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-6 max-h-[85vh] overflow-y-auto">
                    <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                      <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <UserPlus className="w-5 h-5 text-[#0088CC]" />
                        Certificate Form Details
                      </h3>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        Live Preview Active
                      </span>
                    </div>

                    <form onSubmit={handleQuickIssueCandidateAndCert} className="space-y-4 text-xs">
                      {/* Section 1: Seafarer Personal Details */}
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                        <div className="text-slate-800 font-extrabold text-[11px] uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                          <Users className="w-3.5 h-3.5 text-[#0088CC]" />
                          1. Seafarer Candidate Personal Details
                        </div>

                        <div className="space-y-2">
                          <label className="block font-bold text-slate-700">
                            Select Existing Seafarer / Candidate from Database:
                          </label>
                          <select
                            onChange={(e) => {
                              const candId = e.target.value;
                              if (!candId) return;
                              const cand = candidates.find((c) => c.id === candId);
                              if (cand) {
                                setQuickCandName(cand.full_name || '');
                                setQuickCandPassport(cand.passport_id || '');
                                setQuickCandPhoto(cand.photo_url || '');
                              }
                            }}
                            defaultValue=""
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-semibold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                          >
                            <option value="">-- Pick Candidate from DB --</option>
                            {candidates.map((cand, idx) => (
                              <option key={cand.id ? `${cand.id}-${idx}` : `cand-${idx}`} value={cand.id}>
                                {cand.full_name} ({cand.passport_id})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-1">
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">Prefix:</label>
                            <select
                              value={quickSalutation}
                              onChange={(e) => setQuickSalutation(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                            >
                              <option value="Mr.">Mr.</option>
                              <option value="Ms.">Ms.</option>
                              <option value="Capt.">Capt.</option>
                              <option value="Eng.">Eng.</option>
                            </select>
                          </div>
                          <div className="col-span-2">
                            <label className="block font-bold text-slate-700 mb-1">
                              Full Candidate Name <span className="text-rose-500">*</span>:
                            </label>
                            <input
                              type="text"
                              value={quickCandName}
                              onChange={(e) => setQuickCandName(e.target.value)}
                              placeholder="e.g. BRIJESH KUMAR KUSHWAHA"
                              required
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold uppercase text-slate-900 focus:outline-none focus:border-[#0088CC]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            Passport Number <span className="text-rose-500">*</span>:
                          </label>
                          <input
                            type="text"
                            value={quickCandPassport}
                            onChange={(e) => setQuickCandPassport(e.target.value)}
                            placeholder="e.g. AB483436"
                            required
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono font-bold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                          />
                        </div>
                      </div>

                      {/* Section 2: Course & Certificate Identification */}
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                        <div className="text-slate-800 font-extrabold text-[11px] uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                          <BookOpen className="w-3.5 h-3.5 text-[#0088CC]" />
                          2. STCW Course & Certificate Number
                        </div>

                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            Training Course Title <span className="text-rose-500">*</span>:
                          </label>
                          <select
                            value={quickCourseId}
                            onChange={(e) => {
                              const newCourseId = e.target.value;
                              setQuickCourseId(newCourseId);
                              const selectedCrs = courses.find((c) => c.id === newCourseId);
                              if (selectedCrs && selectedCrs.description) {
                                setQuickStcwRegulation(selectedCrs.description);
                              }
                            }}
                            required
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-semibold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                          >
                            {courses
                              .filter((crs) => crs.is_active !== false)
                              .map((crs) => (
                                <option key={crs.id} value={crs.id}>
                                  [{crs.course_code}] {crs.title}
                                </option>
                              ))}
                          </select>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block font-bold text-slate-700">
                              Certificate Reference Code:
                            </label>
                            {certNoNotice && (
                              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 animate-fade-in flex items-center gap-1">
                                <Check className="w-3 h-3 text-emerald-600" />
                                {certNoNotice}
                              </span>
                            )}
                          </div>
                          <div className="relative flex items-center">
                            <input
                              type="text"
                              value={quickCustomCertNo}
                              onChange={(e) => setQuickCustomCertNo(e.target.value)}
                              placeholder="e.g. UAG-TC-26-ASE-00417"
                              className="w-full pl-3 pr-24 py-2 bg-white border border-slate-300 rounded-xl font-mono font-bold text-slate-900 focus:outline-none focus:border-[#0088CC] focus:ring-1 focus:ring-[#0088CC] transition-all"
                            />
                            <button
                              type="button"
                              onClick={handleGenerateCertCode}
                              title="Auto-generate Certificate Reference Code"
                              className="absolute right-1.5 px-3 py-1 bg-gradient-to-r from-[#0088CC] to-[#006699] hover:from-[#0077BB] hover:to-[#005588] text-white font-bold text-[11px] rounded-lg shadow-sm hover:shadow transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 border border-sky-400/30"
                            >
                              <Wand2 className="w-3.5 h-3.5 text-amber-300" />
                              <span>Auto</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Section 3: Panama Resolutions & STCW Regulations */}
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                        <div className="text-slate-800 font-extrabold text-[11px] uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                          <Award className="w-3.5 h-3.5 text-[#0088CC]" />
                          3. IMO STCW Regulations & Approval Resolution
                        </div>

                        <div>
                          <label className="block font-bold text-slate-700 mb-1">IMO STCW Regulation Clause:</label>
                          <textarea
                            rows={2}
                            value={quickStcwRegulation}
                            onChange={(e) => setQuickStcwRegulation(e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 font-medium focus:outline-none focus:border-[#0088CC]"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <label className="block font-bold text-slate-700">Resolution No:</label>
                              {resNoNotice && (
                                <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 animate-fade-in flex items-center gap-1">
                                  <Check className="w-2.5 h-2.5 text-emerald-600" />
                                  {resNoNotice}
                                </span>
                              )}
                            </div>
                            <div className="relative flex items-center">
                              <input
                                type="text"
                                value={quickResolutionNo}
                                onChange={(e) => setQuickResolutionNo(e.target.value)}
                                placeholder="DGGM-CFM-005-2025"
                                className="w-full pl-2.5 pr-20 py-2 bg-white border border-slate-300 rounded-xl font-mono text-slate-900 text-xs focus:outline-none focus:border-[#0088CC] focus:ring-1 focus:ring-[#0088CC] transition-all"
                              />
                              <button
                                type="button"
                                onClick={handleGenerateResolutionNo}
                                title="Auto-generate Resolution No"
                                className="absolute right-1 px-2.5 py-1 bg-gradient-to-r from-[#0088CC] to-[#006699] hover:from-[#0077BB] hover:to-[#005588] text-white font-bold text-[11px] rounded-lg shadow-sm hover:shadow transition-all flex items-center gap-1 cursor-pointer active:scale-95 border border-sky-400/30"
                              >
                                <Wand2 className="w-3 h-3 text-amber-300" />
                                <span>Auto</span>
                              </button>
                            </div>
                          </div>
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">Resolution Date:</label>
                            <input
                              type="date"
                              value={quickResolutionDate}
                              onChange={(e) => setQuickResolutionDate(e.target.value)}
                              className="w-full px-2 py-2 bg-white border border-slate-300 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                            />
                          </div>
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">Resolution Valid Until:</label>
                            <input
                              type="date"
                              value={quickResolutionExpiry}
                              onChange={(e) => setQuickResolutionExpiry(e.target.value)}
                              className="w-full px-2 py-2 bg-white border border-slate-300 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Section 4: Course Execution & Venue Parameters */}
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                        <div className="text-slate-800 font-extrabold text-[11px] uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                          <FileText className="w-3.5 h-3.5 text-[#0088CC]" />
                          4. Course Execution Dates, Mode & Location
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">Held From Date:</label>
                            <input
                              type="date"
                              value={quickHeldFrom}
                              onChange={(e) => setQuickHeldFrom(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                            />
                          </div>
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">Held To Date:</label>
                            <input
                              type="date"
                              value={quickHeldTo}
                              onChange={(e) => setQuickHeldTo(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">Course Mode:</label>
                            <select
                              value={quickCourseMode}
                              onChange={(e) => setQuickCourseMode(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                            >
                              <option value="Presential">Presential</option>
                              <option value="Online / Distance">Online / Distance</option>
                              <option value="Blended Learning">Blended Learning</option>
                            </select>
                          </div>
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">Conducted At Location:</label>
                            <input
                              type="text"
                              value={quickConductedAt}
                              onChange={(e) => setQuickConductedAt(e.target.value)}
                              placeholder="e.g. AZERBAIJAN"
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold uppercase text-slate-900 focus:outline-none focus:border-[#0088CC]"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Section 5: Issuance Dates & Validity Note */}
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                        <div className="text-slate-800 font-extrabold text-[11px] uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#0088CC]" />
                          5. Issuance Dates, Validity & Barcode Hash
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">Issued Date:</label>
                            <input
                              type="date"
                              value={quickIssueDate}
                              onChange={(e) => setQuickIssueDate(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                            />
                          </div>
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">Valid Until Date:</label>
                            <input
                              type="date"
                              value={quickExpiryDate}
                              onChange={(e) => setQuickExpiryDate(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">Revision Code:</label>
                            <input
                              type="text"
                              value={quickRevisionCode}
                              onChange={(e) => setQuickRevisionCode(e.target.value)}
                              placeholder="REV. 2/2025"
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                            />
                          </div>
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">Numeric Barcode Code:</label>
                            <input
                              type="text"
                              value={quickNumericHash}
                              onChange={(e) => setQuickNumericHash(e.target.value)}
                              placeholder="35830462448604"
                              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Submit Action Button */}
                      <button
                        type="submit"
                        disabled={isQuickIssuing}
                        className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-[#0088CC] hover:from-emerald-700 hover:to-[#0077BB] text-white font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <span className="flex items-center justify-center gap-2">
                          {isQuickIssuing ? (
                            <>
                              <RefreshCw className="w-5 h-5 animate-spin" />
                              <span>Registering Candidate & Generating Certificate...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
                              <span>Save Seafarer & Issue Certificate</span>
                            </>
                          )}
                        </span>
                      </button>
                    </form>
                  </div>

                  {/* Right Column: Dynamic Live Certificate Preview (7 cols) */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-md flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Printer className="w-5 h-5 text-sky-400" />
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider block text-sky-300">
                            Live Certificate Document Preview
                          </span>
                          <span className="text-[10px] text-slate-400">
                            Exact mirror matching the CTC & UAG PDF specs
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => downloadCertificatePDF('live-certificate-export', livePreviewCert.certificate_number || 'Certificate')}
                          className="px-3 py-1.5 bg-gradient-to-r from-[#0088CC] to-[#0066AA] hover:from-[#0077BB] hover:to-[#005599] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-95"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download PDF
                        </button>

                        {quickIssuedCert && (
                          <>
                            <button
                              onClick={() => handleCopyVerificationLink(quickIssuedCert.verification_hash)}
                              className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
                            >
                              {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              {copiedLink ? 'Copied!' : 'Copy Verify URL'}
                            </button>
                            <Link
                              href={`/verify/${quickIssuedCert.verification_hash}`}
                              target="_blank"
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              View Public URL
                            </Link>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Official Certificate Component Render */}
                    <div className="bg-slate-300 p-2 sm:p-4 rounded-3xl overflow-x-auto shadow-inner border border-slate-300">
                      <OfficialCertificatePDF cert={quickIssuedCert || livePreviewCert} id="live-certificate-export" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 1: CERTIFICATE DIRECTORY */}
            {activeTab === 'directory' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h2 className="text-xl font-black text-slate-900">
                      Master Maritime Certificate Registry
                    </h2>
                    <p className="text-xs text-slate-600">
                      Manage, search, revoke, or inspect all issued CTC certificates and cryptographic QR verification hashes.
                    </p>
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto">
                    {/* Search Bar */}
                    <div className="relative flex-1 md:w-72">
                      <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={directorySearch}
                        onChange={(e) => setDirectorySearch(e.target.value)}
                        placeholder="Search candidate, passport, cert #..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#0088CC]"
                      />
                    </div>

                    {/* Status Filter Dropdown */}
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as any)}
                      className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#0088CC]"
                    >
                      <option value="ALL">All Statuses</option>
                      <option value="VALID">VALID</option>
                      <option value="EXPIRED">EXPIRED</option>
                      <option value="REVOKED">REVOKED</option>
                    </select>
                  </div>
                </div>

                {/* Directory Table */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-700 font-extrabold uppercase text-[10px] tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="p-4">Cert # / Hash</th>
                          <th className="p-4">Seafarer Candidate</th>
                          <th className="p-4">STCW Course</th>
                          <th className="p-4">Issue & Expiry</th>
                          <th className="p-4">Status</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {filteredCertificates.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="p-10 text-center text-slate-500">
                              No certificates found matching query.
                            </td>
                          </tr>
                        ) : (
                          filteredCertificates.map((cert) => (
                            <tr key={cert.id} className="hover:bg-slate-50/80 transition-colors">
                              <td className="p-4">
                                <span className="font-mono font-bold text-[#0088CC] block">
                                  {cert.certificate_number}
                                </span>
                                <span className="font-mono text-[10px] text-slate-400">
                                  {cert.verification_hash.substring(0, 14)}...
                                </span>
                              </td>
                              <td className="p-4">
                                <span className="font-bold text-slate-900 block uppercase">
                                  {cert.candidate?.full_name || 'N/A'}
                                </span>
                                <span className="text-[11px] font-mono text-slate-500">
                                  Passport: {cert.candidate?.passport_id || 'N/A'}
                                </span>
                              </td>
                              <td className="p-4">
                                <span className="font-semibold text-slate-800 block">
                                  {cert.course?.title || 'STCW Course'}
                                </span>
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-50 text-[#0088CC] border border-sky-200 inline-block mt-0.5">
                                  {cert.course?.course_code}
                                </span>
                              </td>
                              <td className="p-4 font-mono text-[11px]">
                                <div>Issued: <strong className="text-emerald-700">{cert.issue_date}</strong></div>
                                <div>Expires: <strong className="text-[#0088CC]">{cert.expiry_date || 'N/A'}</strong></div>
                              </td>
                              <td className="p-4">
                                <select
                                  value={cert.status}
                                  onChange={(e) => handleStatusChange(cert.id, e.target.value as CertificateStatus)}
                                  className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border cursor-pointer ${cert.status === 'VALID'
                                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                    : cert.status === 'EXPIRED'
                                      ? 'bg-amber-100 text-amber-800 border-amber-300'
                                      : 'bg-rose-100 text-rose-800 border-rose-300'
                                    }`}
                                >
                                  <option value="VALID">VALID</option>
                                  <option value="EXPIRED">EXPIRED</option>
                                  <option value="REVOKED">REVOKED</option>
                                </select>
                              </td>
                              <td className="p-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  {/* Preview / View Modal Button */}
                                  <button
                                    type="button"
                                    onClick={() => setPreviewCert(cert)}
                                    title="View / Preview Certificate"
                                    className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors cursor-pointer"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>

                                  {/* Edit Modal Button */}
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEditCert(cert)}
                                    title="Edit Certificate Details"
                                    className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 transition-colors cursor-pointer"
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </button>

                                  {/* Delete / Revoke Modal Button */}
                                  <button
                                    type="button"
                                    onClick={() => setDeletingCert(cert)}
                                    title="Delete / Revoke Certificate"
                                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>

                                  {/* Public Verification URL */}
                                  <Link
                                    href={`/verify/${cert.verification_hash}`}
                                    target="_blank"
                                    title="Public Verification Page"
                                    className="p-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-[#0088CC] border border-sky-200 transition-colors inline-flex items-center"
                                  >
                                    <ExternalLink className="w-4 h-4" />
                                  </Link>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ISSUER / GENERATE QR */}
            {activeTab === 'issuer' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                  <div className="border-b border-slate-100 pb-4">
                    <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                      <QrIcon className="w-6 h-6 text-emerald-500" />
                      Issue Certificate to Registered Seafarer
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Select an existing candidate and course to generate a unique digital certificate & verification hash.
                    </p>
                  </div>

                  <form onSubmit={handleIssueCertificate} className="space-y-4 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Select Candidate:</label>
                      <select
                        value={selectedCandId}
                        onChange={(e) => setSelectedCandId(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                      >
                        {candidates.map((cand, idx) => (
                          <option key={cand.id ? `${cand.id}-${idx}` : `cand-${idx}`} value={cand.id}>
                            {cand.full_name} ({cand.passport_id})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Select STCW Course:</label>
                      <select
                        value={selectedCourseId}
                        onChange={(e) => setSelectedCourseId(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                      >
                        {courses
                          .filter((crs) => crs.is_active !== false)
                          .map((crs) => (
                            <option key={crs.id} value={crs.id}>
                              [{crs.course_code}] {crs.title}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Issue Date:</label>
                        <input
                          type="date"
                          value={issueDate}
                          onChange={(e) => setIssueDate(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Expiry Date:</label>
                        <input
                          type="date"
                          value={expiryDate}
                          onChange={(e) => setExpiryDate(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isIssuing}
                      className="w-full py-3.5 bg-[#0088CC] hover:bg-[#0077BB] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="flex items-center gap-2">
                        {isIssuing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <QrIcon className="w-4 h-4" />}
                        <span>{isIssuing ? "Generating Certificate..." : "Generate Certificate & QR Code"}</span>
                      </span>
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-7">
                  {issuedCert ? (
                    <div className="space-y-4">
                      <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-200 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                          <div>
                            <h3 className="text-base font-bold text-emerald-900">Certificate Generated Successfully</h3>
                            <p className="text-xs font-mono text-emerald-700">{issuedCert.certificate_number}</p>
                          </div>
                        </div>

                        <Link
                          href={`/verify/${issuedCert.verification_hash}`}
                          target="_blank"
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Public Verification URL
                        </Link>
                      </div>

                      <OfficialCertificatePDF cert={issuedCert} />
                    </div>
                  ) : (
                    <div className="p-16 bg-white rounded-3xl border border-slate-200 text-center text-slate-400 space-y-3">
                      <QrIcon className="w-12 h-12 stroke-[1.5] mx-auto text-slate-300" />
                      <p className="text-sm font-medium">Select candidate and course on the left to issue a certificate.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: SEAFARERS MANAGEMENT */}
            {activeTab === 'candidates' && (() => {
              const filteredCandidates = candidates.filter((cand) => {
                if (!candSearch.trim()) return true;
                const q = candSearch.toLowerCase();
                return (
                  cand.full_name?.toLowerCase().includes(q) ||
                  cand.passport_id?.toLowerCase().includes(q) ||
                  cand.identity_number?.toLowerCase().includes(q) ||
                  cand.seaman_book_number?.toLowerCase().includes(q) ||
                  cand.rank_position?.toLowerCase().includes(q) ||
                  cand.nationality?.toLowerCase().includes(q) ||
                  cand.place_of_birth?.toLowerCase().includes(q)
                );
              });

              return (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Left Column: Register Seafarer Form */}
                  <div className="lg:col-span-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                    <div className="border-b border-slate-100 pb-4">
                      <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <UserPlus className="w-5 h-5 text-[#0088CC]" />
                        Register Seafarer
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Create a complete Maritime Seafarer profile in Supabase database.
                      </p>
                    </div>

                    {candError && (
                      <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 font-medium flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <span>{candError}</span>
                      </div>
                    )}

                    <form onSubmit={handleAddCandidate} className="space-y-4 text-xs">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          Full Name <span className="text-rose-500">*</span>:
                        </label>
                        <input
                          type="text"
                          value={candName}
                          onChange={(e) => setCandName(e.target.value)}
                          placeholder="e.g. BRIJESH KUMAR KUSHWAHA"
                          required
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold uppercase text-slate-900 focus:outline-none focus:border-[#0088CC]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            Passport Number <span className="text-rose-500">*</span>:
                          </label>
                          <input
                            type="text"
                            value={candPassport}
                            onChange={(e) => setCandPassport(e.target.value)}
                            placeholder="e.g. AB483436"
                            required
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            Seaman's Book / CDC No:
                          </label>
                          <input
                            type="text"
                            value={candSeamanBook}
                            onChange={(e) => setCandSeamanBook(e.target.value)}
                            placeholder="e.g. CDC-928104"
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          Identity Number:
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={candIdentityNumber}
                            onChange={(e) => setCandIdentityNumber(e.target.value)}
                            placeholder="Auto-generated 9-digit ID"
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const random9Digit = Math.floor(100000000 + Math.random() * 900000000).toString();
                              setCandIdentityNumber(random9Digit);
                            }}
                            className="shrink-0 px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-[#0088CC]" />
                            Auto / Generate
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Rank / Position:</label>
                          <input
                            type="text"
                            value={candRankPosition}
                            onChange={(e) => setCandRankPosition(e.target.value)}
                            placeholder="e.g. Able Seafarer Engine"
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Nationality:</label>
                          <input
                            type="text"
                            value={candNationality}
                            onChange={(e) => setCandNationality(e.target.value)}
                            placeholder="e.g. Panamanian"
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Date of Birth:</label>
                          <input
                            type="date"
                            value={candDob}
                            onChange={(e) => setCandDob(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Place of Birth:</label>
                          <input
                            type="text"
                            value={candPlaceOfBirth}
                            onChange={(e) => setCandPlaceOfBirth(e.target.value)}
                            placeholder="e.g. Panama City"
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Gender:</label>
                          <select
                            value={candGender}
                            onChange={(e) => setCandGender(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                          >
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Phone Number:</label>
                          <input
                            type="tel"
                            value={candPhone}
                            onChange={(e) => setCandPhone(e.target.value)}
                            placeholder="+507 6000-0000"
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Email Address:</label>
                        <input
                          type="email"
                          value={candEmail}
                          onChange={(e) => setCandEmail(e.target.value)}
                          placeholder="seafarer@maritime.com"
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Residential Address:</label>
                        <input
                          type="text"
                          value={candAddress}
                          onChange={(e) => setCandAddress(e.target.value)}
                          placeholder="Full Street Address / City / Country"
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Emergency Contact:</label>
                        <input
                          type="text"
                          value={candEmergencyContact}
                          onChange={(e) => setCandEmergencyContact(e.target.value)}
                          placeholder="Name & Contact Phone"
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Photo URL (Optional):</label>
                        <input
                          type="url"
                          value={candPhoto}
                          onChange={(e) => setCandPhoto(e.target.value)}
                          placeholder="https://images.unsplash.com/..."
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSavingCand}
                        className="w-full py-3.5 bg-[#0088CC] hover:bg-[#0077BB] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl cursor-pointer transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {isSavingCand ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Registering Seafarer...</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-4 h-4" />
                            <span>Register Seafarer</span>
                          </>
                        )}
                      </button>
                    </form>
                  </div>

                  {/* Right Column: Registered Seafarers Directory */}
                  <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
                      <div>
                        <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                          <Users className="w-5 h-5 text-[#0088CC]" />
                          Registered Seafarers Directory
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Manage live candidate profiles from Supabase, edit details, or issue certificates.
                        </p>
                      </div>

                      <span className="px-3 py-1 bg-slate-100 text-slate-700 font-bold text-xs rounded-full border border-slate-200 shrink-0">
                        {filteredCandidates.length} Seafarer{filteredCandidates.length === 1 ? '' : 's'}
                      </span>
                    </div>

                    {/* Real-time Search Input */}
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={candSearch}
                        onChange={(e) => setCandSearch(e.target.value)}
                        placeholder="Search seafarers by Name, Passport, CDC No, Identity No, Rank / Position, or Nationality..."
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                      />
                      {candSearch && (
                        <button
                          onClick={() => setCandSearch('')}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 text-xs font-bold"
                        >
                          Clear
                        </button>
                      )}
                    </div>

                    {/* Seafarer Directory Cards / Table */}
                    {filteredCandidates.length === 0 ? (
                      <div className="p-12 border border-dashed border-slate-200 rounded-2xl text-center text-slate-400 space-y-2">
                        <Users className="w-10 h-10 mx-auto text-slate-300 stroke-[1.5]" />
                        <p className="text-xs font-semibold text-slate-600">No seafarers found matching your search.</p>
                        <p className="text-[11px] text-slate-400">Try adjusting your search criteria or register a new seafarer on the left.</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden">
                        {filteredCandidates.map((cand, idx) => (
                          <div key={cand.id ? `${cand.id}-${idx}` : `cand-${idx}`} className="p-4 bg-white hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-3 min-w-0">
                              {cand.photo_url && cand.photo_url.trim() !== '' ? (
                                <img
                                  src={cand.photo_url}
                                  alt={cand.full_name}
                                  className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0"
                                />
                              ) : (
                                <div className="w-11 h-11 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 shrink-0 shadow-inner">
                                  <User className="w-6 h-6 text-slate-400" />
                                </div>
                              )}

                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-extrabold text-slate-900 text-sm uppercase truncate">
                                    {cand.full_name}
                                  </span>
                                  {cand.rank_position && (
                                    <span className="px-2 py-0.5 bg-blue-50 text-[#0088CC] font-bold text-[10px] rounded-md border border-blue-100 truncate">
                                      {cand.rank_position}
                                    </span>
                                  )}
                                  {cand.gender && (
                                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 font-medium text-[10px] rounded-md border border-slate-200">
                                      {cand.gender}
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-2.5 text-xs text-slate-500 flex-wrap">
                                  <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-bold">
                                    Passport: {cand.passport_id}
                                  </span>
                                  {cand.seaman_book_number && (
                                    <span className="font-mono bg-emerald-50 px-2 py-0.5 rounded text-emerald-700 font-bold border border-emerald-100">
                                      CDC: {cand.seaman_book_number}
                                    </span>
                                  )}
                                  {cand.identity_number && (
                                    <span className="font-mono bg-blue-50 px-2 py-0.5 rounded text-[#0088CC] font-bold border border-blue-100">
                                      ID: {cand.identity_number}
                                    </span>
                                  )}
                                  {cand.nationality && <span>Nationality: {cand.nationality}</span>}
                                  {cand.date_of_birth && <span>DOB: {cand.date_of_birth}</span>}
                                  {cand.place_of_birth && <span>POB: {cand.place_of_birth}</span>}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0 self-end md:self-center">
                              {/* Certificates Count Badge */}
                              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold text-[11px] border border-slate-200 flex items-center gap-1">
                                <Award className="w-3.5 h-3.5 text-[#0088CC]" />
                                {cand.certificates_count ?? 0} Certs
                              </span>

                              {/* Quick Link: Issue Certificate */}
                              <button
                                onClick={() => handleSelectCandidateForCert(cand)}
                                title="Issue Certificate to this Candidate"
                                className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs border border-emerald-200 cursor-pointer flex items-center gap-1.5 transition-all"
                              >
                                <FileText className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Issue Cert</span>
                              </button>

                              {/* Edit Button */}
                              <button
                                onClick={() => handleOpenEditCandidate(cand)}
                                title="Edit Candidate Details"
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-[#0088CC] border border-slate-200 cursor-pointer transition-all"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>

                              {/* Delete Button */}
                              <button
                                onClick={() => {
                                  setDeletingCand(cand);
                                  setDeleteCandError(null);
                                }}
                                title="Delete Candidate Record"
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200 cursor-pointer transition-all"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* TAB 4: COURSES MANAGEMENT */}
            {activeTab === 'courses' && (() => {
              const filteredCoursesList = courses.filter((crs) => {
                const q = courseSearch.toLowerCase().trim();
                const title = (crs.title || '').toLowerCase();
                const code = (crs.course_code || '').toLowerCase();
                const cat = (crs.category || '').toLowerCase();
                const stcw = (crs.stcw_ref || '').toLowerCase();

                const matchesSearch =
                  q === '' ||
                  title.includes(q) ||
                  code.includes(q) ||
                  cat.includes(q) ||
                  stcw.includes(q);

                const matchesCategory =
                  courseFilterCategory === 'all' ||
                  cat === courseFilterCategory.toLowerCase() ||
                  courseCategories.some(
                    (c) =>
                      (c.name.toLowerCase() === courseFilterCategory.toLowerCase() ||
                        c.slug.toLowerCase() === courseFilterCategory.toLowerCase()) &&
                      (cat === c.name.toLowerCase() ||
                        cat === c.slug.toLowerCase() ||
                        cat.includes(c.slug.toLowerCase()) ||
                        c.slug.toLowerCase().includes(cat))
                  );

                const isActive = crs.is_active !== false;
                const isFeatured = crs.is_featured !== false;

                let matchesStatus = true;
                if (courseFilterStatus === 'active') matchesStatus = isActive;
                else if (courseFilterStatus === 'disabled') matchesStatus = !isActive;
                else if (courseFilterStatus === 'featured') matchesStatus = isFeatured;

                return matchesSearch && matchesCategory && matchesStatus;
              });

              const iconOptions = [
                'Anchor',
                'Flame',
                'HeartPulse',
                'Stethoscope',
                'Lock',
                'Compass',
                'ShieldCheck'
              ];

              return (
                <div className="space-y-6">
                  {/* Courses & Categories Navigation Switcher */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-2xl bg-sky-50 text-[#0088CC] border border-sky-100">
                        {courseSubTab === 'courses' ? <BookOpen className="w-5 h-5" /> : <Layers className="w-5 h-5" />}
                      </div>
                      <div>
                        <h2 className="text-lg font-black text-slate-900">
                          {courseSubTab === 'courses' ? 'STCW Courses Management' : 'Course Categories Management'}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {courseSubTab === 'courses'
                            ? 'Manage all maritime STCW training courses, syllabus, and dynamic details.'
                            : 'Organize course categories, display ordering, and assignments without hardcoded typos.'}
                        </p>
                      </div>
                    </div>

                    {/* Toggle Pills */}
                    <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200 self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={() => setCourseSubTab('courses')}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                          courseSubTab === 'courses'
                            ? 'bg-white text-[#0088CC] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <BookPlus className="w-4 h-4" />
                        <span>Courses List</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-sky-100 text-[#0088CC] font-black">
                          {courses.length}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCourseSubTab('categories')}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                          courseSubTab === 'categories'
                            ? 'bg-white text-[#0088CC] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Layers className="w-4 h-4" />
                        <span>Manage Categories</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-200 text-slate-800 font-black">
                          {courseCategories.length}
                        </span>
                      </button>
                    </div>
                  </div>

                  {courseSubTab === 'courses' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                      {/* Left Column: Register New Course Form */}
                      <div className="lg:col-span-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                        <div className="border-b border-slate-100 pb-4">
                          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                            <BookPlus className="w-5 h-5 text-[#0088CC]" />
                            Add Maritime Course
                          </h2>
                          <p className="text-xs text-slate-500 mt-1">
                            Register dynamic STCW courses with client-side compressed WebP images and curriculum details.
                          </p>
                        </div>

                        <form onSubmit={handleAddCourse} className="space-y-4 text-xs">
                          {/* Code & Title */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block font-bold text-slate-700 mb-1">
                                STCW Code <span className="text-rose-500">*</span>:
                              </label>
                              <input
                                type="text"
                                value={courseCode}
                                onChange={(e) => setCourseCode(e.target.value)}
                                placeholder="e.g. STCW VI/1-1"
                                required
                                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                              />
                            </div>

                            <div>
                              <label className="block font-bold text-slate-700 mb-1">
                                Category:
                              </label>
                              <select
                                value={courseCategory}
                                onChange={(e) => setCourseCategory(e.target.value)}
                                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                              >
                                {courseCategories.length > 0 ? (
                                  courseCategories
                                    .filter((cat) => cat.is_active)
                                    .map((cat) => (
                                      <option key={cat.id} value={cat.name}>
                                        {cat.name}
                                      </option>
                                    ))
                                ) : (
                                  <>
                                    <option value="STCW Standard">STCW Standard</option>
                                    <option value="Survival (BST)">Survival (BST)</option>
                                    <option value="Firefighting">Firefighting</option>
                                    <option value="First Aid & Medical">First Aid & Medical</option>
                                    <option value="Maritime Security">Maritime Security</option>
                                    <option value="Advanced Courses">Advanced Courses</option>
                                    <option value="STCW Engine">STCW Engine</option>
                                    <option value="STCW Deck">STCW Deck</option>
                                    <option value="Offshore Survival">Offshore Survival</option>
                                  </>
                                )}
                              </select>
                            </div>
                          </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          Course Title <span className="text-rose-500">*</span>:
                        </label>
                        <input
                          type="text"
                          value={courseTitle}
                          onChange={(e) => setCourseTitle(e.target.value)}
                          placeholder="e.g. Personal Survival Techniques at Sea"
                          required
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                        />
                      </div>

                      {/* STCW Regulation & Duration */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            STCW Regulation:
                          </label>
                          <input
                            type="text"
                            value={courseStcwRef}
                            onChange={(e) => setCourseStcwRef(e.target.value)}
                            placeholder="e.g. Sección A-VI/1-1"
                            className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            Duration (Hours):
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={courseDurationHours}
                            onChange={(e) => setCourseDurationHours(Number(e.target.value) || 16)}
                            className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                          />
                        </div>
                      </div>

                      {/* Icon Selector */}
                      <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                          Course Icon:
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {iconOptions.map((iconName) => (
                            <button
                              key={iconName}
                              type="button"
                              onClick={() => setCourseIconName(iconName)}
                              className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-1.5 transition-all cursor-pointer text-[11px] font-bold ${
                                courseIconName === iconName
                                  ? 'bg-[#0088CC] text-white border-[#0088CC] shadow-xs'
                                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                            >
                              {renderCourseIconHelper(iconName, 'w-3.5 h-3.5')}
                              <span>{iconName}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Client-Side Image Compression Uploader */}
                      <div className="space-y-2 pt-1 border-t border-slate-100">
                        <div className="flex items-center justify-between">
                          <label className="block font-bold text-slate-700">
                            Course Image (WebP Compressed):
                          </label>
                          {courseImageSizeKB !== null && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              ~{courseImageSizeKB} KB WebP
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="w-16 h-12 rounded-lg bg-slate-200 overflow-hidden relative shrink-0 border border-slate-300">
                            <img
                              src={courseImageUrl || '/courses/stcw-survival.png'}
                              alt="Course preview"
                              className="w-full h-full object-cover"
                            />
                            {courseImageCompressing && (
                              <div className="absolute inset-0 bg-slate-950/70 flex items-center justify-center">
                                <RefreshCw className="w-4 h-4 text-white animate-spin" />
                              </div>
                            )}
                          </div>

                          <div className="flex-1 space-y-1">
                            <input
                              ref={courseImageInputRef}
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="hidden"
                              onChange={(e) => handleCourseImageUpload(e, 'add')}
                            />
                            <button
                              type="button"
                              onClick={() => courseImageInputRef.current?.click()}
                              disabled={courseImageCompressing}
                              className="px-3 py-1.5 bg-[#0088CC] hover:bg-[#0077BB] text-white rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
                            >
                              <Upload className="w-3.5 h-3.5" />
                              <span>{courseImageCompressing ? 'Compressing...' : 'Upload & Compress Image'}</span>
                            </button>
                            <p className="text-[10px] text-slate-500">
                              HTML5 Canvas auto-resizes to max 640px at 75% WebP quality.
                            </p>
                          </div>
                        </div>

                        {courseImageError && (
                          <p className="text-[11px] text-rose-600 font-semibold">{courseImageError}</p>
                        )}
                      </div>

                      {/* Description */}
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Course Description:</label>
                        <textarea
                          rows={2}
                          value={courseDesc}
                          onChange={(e) => setCourseDesc(e.target.value)}
                          placeholder="Comprehensive STCW course overview..."
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#0088CC]"
                        />
                      </div>

                      {/* Eligibility */}
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Eligibility & Prerequisites:</label>
                        <input
                          type="text"
                          value={courseEligibility}
                          onChange={(e) => setCourseEligibility(e.target.value)}
                          placeholder="e.g. Valid Medical Fitness Certificate & Seafarer ID"
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#0088CC]"
                        />
                      </div>

                      {/* Syllabus (one per line) */}
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          Syllabus / Modules <span className="text-slate-400 font-normal">(One topic per line)</span>:
                        </label>
                        <textarea
                          rows={3}
                          value={courseSyllabus}
                          onChange={(e) => setCourseSyllabus(e.target.value)}
                          placeholder="Ship abandonment & muster stations&#10;Lifejacket & immersion suit donning&#10;Pyrotechnics & signaling"
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[11px] text-slate-900 focus:outline-none focus:border-[#0088CC]"
                        />
                      </div>

                      {/* Display Order & Toggles */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center pt-2 border-t border-slate-100">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Display Order:</label>
                          <input
                            type="number"
                            value={courseDisplayOrder}
                            onChange={(e) => setCourseDisplayOrder(Number(e.target.value) || 0)}
                            className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                          />
                        </div>

                        <div className="flex items-center gap-2 pt-4">
                          <input
                            type="checkbox"
                            id="add_course_is_featured"
                            checked={courseIsFeatured}
                            onChange={(e) => setCourseIsFeatured(e.target.checked)}
                            className="w-4 h-4 text-[#0088CC] rounded focus:ring-0 cursor-pointer"
                          />
                          <label htmlFor="add_course_is_featured" className="font-bold text-slate-700 cursor-pointer select-none">
                            Featured
                          </label>
                        </div>

                        <div className="flex items-center gap-2 pt-4">
                          <input
                            type="checkbox"
                            id="add_course_is_active"
                            checked={courseIsActive}
                            onChange={(e) => setCourseIsActive(e.target.checked)}
                            className="w-4 h-4 text-[#0088CC] rounded focus:ring-0 cursor-pointer"
                          />
                          <label htmlFor="add_course_is_active" className="font-bold text-slate-700 cursor-pointer select-none">
                            Active
                          </label>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isSavingCourse || courseImageCompressing}
                        className="w-full py-3 bg-[#0088CC] hover:bg-[#0077BB] text-white font-extrabold text-xs uppercase tracking-wider rounded-xl cursor-pointer transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {isSavingCourse ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Saving to Supabase...</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4" />
                            <span>Add STCW Course</span>
                          </>
                        )}
                      </button>
                    </form>
                  </div>

                  {/* Right Column: Registered STCW Courses Table */}
                  <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4">
                      <div>
                        <h2 className="text-lg font-black text-slate-900">Manage STCW Courses</h2>
                        <p className="text-xs text-slate-500">
                          Real-time Supabase catalogue powering the Home page, catalog grid, and certificate issuance.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2.5 py-1 rounded-full bg-sky-100 text-[#0088CC] font-bold">
                          {courses.length} Total
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                          {courses.filter((c) => c.is_active !== false).length} Active
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold">
                          {courses.filter((c) => c.is_featured !== false).length} Featured
                        </span>
                      </div>
                    </div>

                    {/* Filter and Search Bar */}
                    <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                      <div className="relative w-full sm:w-72">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={courseSearch}
                          onChange={(e) => setCourseSearch(e.target.value)}
                          placeholder="Search code, title, category..."
                          className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0088CC]"
                        />
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <select
                          value={courseFilterCategory}
                          onChange={(e) => setCourseFilterCategory(e.target.value)}
                          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#0088CC]"
                        >
                          <option value="all">All Categories</option>
                          {courseCategories.map((cat) => (
                            <option key={cat.id} value={cat.name}>
                              {cat.name}
                            </option>
                          ))}
                        </select>

                        <div className="flex rounded-xl bg-slate-100 p-1 text-[11px] font-bold text-slate-600 border border-slate-200">
                          {(['all', 'active', 'featured', 'disabled'] as const).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => setCourseFilterStatus(st)}
                              className={`px-2.5 py-1 rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                                courseFilterStatus === st
                                  ? 'bg-white text-[#0088CC] shadow-xs'
                                  : 'hover:text-slate-900'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto rounded-2xl border border-slate-200">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-700 font-extrabold uppercase text-[10px] tracking-wider border-b border-slate-200">
                          <tr>
                            <th className="p-3">Course</th>
                            <th className="p-3">Category</th>
                            <th className="p-3">Duration</th>
                            <th className="p-3 text-center">Featured</th>
                            <th className="p-3 text-center">Status</th>
                            <th className="p-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                          {filteredCoursesList.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="p-8 text-center text-slate-500">
                                No courses found matching criteria.
                              </td>
                            </tr>
                          ) : (
                            filteredCoursesList.map((crs) => {
                              const isActive = crs.is_active !== false;
                              const isFeatured = crs.is_featured !== false;
                              const isToggling = togglingCourseId === crs.id;
                              const imgPath = crs.image_url || '/courses/stcw-survival.png';

                              return (
                                <tr
                                  key={crs.id}
                                  className={`hover:bg-slate-50/80 transition-colors ${
                                    !isActive ? 'bg-slate-50/50 opacity-75' : ''
                                  }`}
                                >
                                  {/* Thumbnail, Code & Title */}
                                  <td className="p-3">
                                    <div className="flex items-center gap-3">
                                      <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 shadow-xs">
                                        <img
                                          src={imgPath}
                                          alt={crs.title}
                                          className="w-full h-full object-cover"
                                          onError={(e) => {
                                            (e.currentTarget as HTMLImageElement).src = '/courses/stcw-survival.png';
                                          }}
                                        />
                                      </div>
                                      <div>
                                        <span className="font-mono font-bold text-[#0088CC] text-xs block">
                                          {crs.course_code}
                                        </span>
                                        <span className="font-bold text-slate-900 block leading-tight">
                                          {typeof crs.title === 'string' ? crs.title : ((crs.title as any)?.en || (crs.title as any)?.es || '')}
                                        </span>
                                        <span className="text-[11px] text-slate-500 font-mono">
                                          {crs.stcw_ref || 'STCW Reg. VI/1'}
                                        </span>
                                      </div>
                                    </div>
                                  </td>

                                  {/* Category & Icon */}
                                  <td className="p-3 whitespace-nowrap">
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800 text-[10px] font-bold border border-sky-200">
                                      {renderCourseIconHelper(crs.icon_name, 'w-3 h-3')}
                                      <span>{crs.category || 'STCW'}</span>
                                    </span>
                                  </td>

                                  {/* Duration */}
                                  <td className="p-3 whitespace-nowrap text-slate-700 font-semibold">
                                    <span className="flex items-center gap-1">
                                      <Clock className="w-3.5 h-3.5 text-[#0088CC]" />
                                      {crs.duration_hours || 16} hrs
                                    </span>
                                  </td>

                                  {/* Featured Toggle */}
                                  <td className="p-3 text-center whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={() => handleToggleCourseFeatured(crs)}
                                      title={isFeatured ? 'Featured on Home - Click to unfeature' : 'Click to feature on Home'}
                                      className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                                        isFeatured
                                          ? 'bg-amber-50 text-amber-600 border-amber-300 hover:bg-amber-100'
                                          : 'bg-slate-100 text-slate-400 border-slate-200 hover:text-slate-600'
                                      }`}
                                    >
                                      <Star className={`w-4 h-4 ${isFeatured ? 'fill-amber-500' : ''}`} />
                                    </button>
                                  </td>

                                  {/* Status Active/Disabled Toggle */}
                                  <td className="p-3 text-center whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={() => handleToggleCourseStatus(crs)}
                                      disabled={isToggling}
                                      title={isActive ? 'Disable course' : 'Enable course'}
                                      className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border flex items-center gap-1 mx-auto transition-all cursor-pointer ${
                                        isActive
                                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                          : 'bg-slate-200 text-slate-700 border-slate-300'
                                      }`}
                                    >
                                      {isToggling ? (
                                        <RefreshCw className="w-3 h-3 animate-spin" />
                                      ) : isActive ? (
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                                      ) : (
                                        <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                                      )}
                                      <span>{isActive ? 'Active' : 'Disabled'}</span>
                                    </button>
                                  </td>

                                  {/* Actions */}
                                  <td className="p-3 text-right whitespace-nowrap">
                                    <div className="inline-flex items-center gap-1.5">
                                      {/* Edit Button */}
                                      <button
                                        type="button"
                                        onClick={() => handleOpenEditCourse(crs)}
                                        title="Edit course details"
                                        className="p-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-[#0088CC] font-bold border border-sky-200 cursor-pointer transition-all"
                                      >
                                        <Pencil className="w-3.5 h-3.5" />
                                      </button>

                                      {/* Delete Button */}
                                      <button
                                        type="button"
                                        onClick={() => setDeletingCourse(crs)}
                                        title="Delete course from database"
                                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold border border-rose-200 cursor-pointer transition-all"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                  ) : (
                    /* Course Categories Management Sub-View */
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                      {/* Left Column: Add New Category Form */}
                      <div className="lg:col-span-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                        <div className="border-b border-slate-100 pb-4">
                          <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                            <Plus className="w-5 h-5 text-[#0088CC]" />
                            Add New Category
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">
                            Define a dedicated maritime course category with auto-generated slug and display order.
                          </p>
                        </div>

                        {categoryError && (
                          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <span>{categoryError}</span>
                          </div>
                        )}

                        {categorySuccess && (
                          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl text-xs flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>{categorySuccess}</span>
                          </div>
                        )}

                        <form onSubmit={handleAddCategory} className="space-y-4 text-xs">
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">
                              Category Name <span className="text-rose-500">*</span>:
                            </label>
                            <input
                              type="text"
                              value={newCatName}
                              onChange={(e) => setNewCatName(e.target.value)}
                              placeholder="e.g. Offshore Survival"
                              required
                              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                            />
                          </div>

                          <div>
                            <label className="block font-bold text-slate-700 mb-1">
                              Description (Optional):
                            </label>
                            <textarea
                              rows={3}
                              value={newCatDesc}
                              onChange={(e) => setNewCatDesc(e.target.value)}
                              placeholder="Brief description of the course category..."
                              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#0088CC]"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block font-bold text-slate-700 mb-1">
                                Display Order:
                              </label>
                              <input
                                type="number"
                                value={newCatDisplayOrder}
                                onChange={(e) => setNewCatDisplayOrder(Number(e.target.value) || 0)}
                                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                              />
                            </div>

                            <div>
                              <label className="block font-bold text-slate-700 mb-1">
                                Status:
                              </label>
                              <button
                                type="button"
                                onClick={() => setNewCatIsActive(!newCatIsActive)}
                                className={`w-full px-3.5 py-2 rounded-xl font-bold flex items-center justify-between border cursor-pointer transition-all ${
                                  newCatIsActive
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                    : 'bg-slate-100 border-slate-200 text-slate-500'
                                }`}
                              >
                                <span>{newCatIsActive ? 'Active' : 'Disabled'}</span>
                                {newCatIsActive ? (
                                  <ToggleRight className="w-5 h-5 text-emerald-600" />
                                ) : (
                                  <ToggleLeft className="w-5 h-5 text-slate-400" />
                                )}
                              </button>
                            </div>
                          </div>

                          <button
                            type="submit"
                            disabled={isAddingCategory}
                            className="w-full py-3 bg-[#0088CC] hover:bg-[#0077BB] text-white rounded-xl font-extrabold flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all disabled:opacity-50 mt-2"
                          >
                            {isAddingCategory ? (
                              <>
                                <RefreshCw className="w-4 h-4 animate-spin" />
                                <span>Creating Category...</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-4 h-4" />
                                <span>Save Category</span>
                              </>
                            )}
                          </button>
                        </form>
                      </div>

                      {/* Right Column: Categories Table */}
                      <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                          <div>
                            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                              <Layers className="w-5 h-5 text-[#0088CC]" />
                              All Course Categories ({courseCategories.length})
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Dynamic categories stored in Supabase with assigned course tracking.
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => fetchCategories()}
                            disabled={loadingCategories}
                            className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto cursor-pointer transition-all"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${loadingCategories ? 'animate-spin' : ''}`} />
                            <span>Refresh</span>
                          </button>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto border border-slate-100 rounded-2xl">
                          <table className="w-full text-left text-xs text-slate-600">
                            <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
                              <tr>
                                <th className="p-3 w-12 text-center">#</th>
                                <th className="p-3">Category Name</th>
                                <th className="p-3">Slug</th>
                                <th className="p-3">Description</th>
                                <th className="p-3 text-center">Assigned Courses</th>
                                <th className="p-3 text-center">Status</th>
                                <th className="p-3 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {courseCategories.length === 0 ? (
                                <tr>
                                  <td colSpan={7} className="p-8 text-center text-slate-400">
                                    No categories found. Add your first category using the form on the left.
                                  </td>
                                </tr>
                              ) : (
                                courseCategories.map((cat, idx) => (
                                  <tr key={cat.id || idx} className="hover:bg-slate-50/70 transition-colors">
                                    <td className="p-3 text-center font-bold text-slate-400">
                                      {cat.display_order ?? idx + 1}
                                    </td>
                                    <td className="p-3">
                                      <span className="font-bold text-slate-900 block">{cat.name}</span>
                                    </td>
                                    <td className="p-3 font-mono text-[11px] text-slate-500">
                                      <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200">
                                        {cat.slug}
                                      </span>
                                    </td>
                                    <td className="p-3 text-slate-500 max-w-xs truncate">
                                      {cat.description || '—'}
                                    </td>
                                    <td className="p-3 text-center">
                                      <span
                                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-black border ${
                                          (cat.course_count ?? 0) > 0
                                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                                            : 'bg-slate-100 text-slate-500 border-slate-200'
                                        }`}
                                      >
                                        {cat.course_count ?? 0} {cat.course_count === 1 ? 'Course' : 'Courses'}
                                      </span>
                                    </td>
                                    <td className="p-3 text-center">
                                      <button
                                        type="button"
                                        onClick={() => handleToggleCategoryActive(cat)}
                                        disabled={togglingCatId === cat.id}
                                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition-all ${
                                          cat.is_active
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                            : 'bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200'
                                        }`}
                                        title="Click to toggle status"
                                      >
                                        {cat.is_active ? (
                                          <>
                                            <Check className="w-3 h-3" />
                                            <span>Active</span>
                                          </>
                                        ) : (
                                          <>
                                            <X className="w-3 h-3" />
                                            <span>Disabled</span>
                                          </>
                                        )}
                                      </button>
                                    </td>
                                    <td className="p-3 text-right whitespace-nowrap">
                                      <div className="flex items-center justify-end gap-1.5">
                                        <button
                                          type="button"
                                          onClick={() => handleOpenEditCategory(cat)}
                                          className="p-1.5 rounded-lg bg-sky-50 text-[#0088CC] hover:bg-sky-100 transition-colors cursor-pointer"
                                          title="Edit Category"
                                        >
                                          <Pencil className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleOpenDeleteCategory(cat)}
                                          className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                                          title="Delete Category"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* SITE & BRANDING SETTINGS TAB */}
            {activeTab === 'settings' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                {/* Header Banner */}
                <div className="bg-gradient-to-r from-[#002B49] via-[#003B63] to-[#002B49] p-6 sm:p-8 rounded-3xl text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-sky-400 text-xs font-bold uppercase tracking-widest mb-1">
                      <SlidersHorizontal className="w-4 h-4" />
                      Global Organization Configuration
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                      Site & Branding Settings
                    </h2>
                    <p className="text-xs text-sky-200 mt-1 max-w-2xl">
                      Manage institution naming, top-bar announcements, contact channels, campus address, and footer metadata. All changes persist in Supabase and reflect live across the entire website.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await refreshSettings();
                        setSettingsSavedMessage('Refreshed site settings from Supabase.');
                        setTimeout(() => setSettingsSavedMessage(null), 3000);
                      }}
                      className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-all border border-white/20 flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Refresh
                    </button>
                  </div>
                </div>

                {/* Success / Error Messages */}
                {settingsSavedMessage && (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 text-xs flex items-center gap-2.5 shadow-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span className="font-semibold">{settingsSavedMessage}</span>
                  </div>
                )}
                {settingsErrorMessage && (
                  <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-700 text-xs flex items-center gap-2.5 shadow-sm">
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    <span className="font-semibold">{settingsErrorMessage}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Form Left Column */}
                  <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                    <form onSubmit={handleSaveBrandingSettings} className="space-y-5">
                      {/* Logo & Visual Branding Section */}
                      <div className="border-b border-slate-100 pb-5">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="text-sm font-bold uppercase tracking-wider text-[#002B49] flex items-center gap-2">
                            <ImageIcon className="w-4 h-4 text-[#0088CC]" />
                            Institution & Website Logo
                          </h3>
                          {brandingForm.logo_url && brandingForm.logo_url !== '/ctc-logo.png' ? (
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Custom Logo Active
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                              Default Logo (/ctc-logo.png)
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          Upload your organization insignia or logo. It is automatically resized and compressed client-side (max 250×250px) and stored directly in the database.
                        </p>

                        <div className="mt-4 flex flex-col sm:flex-row items-center sm:items-stretch gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                          {/* Live Preview Box */}
                          <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-white border border-slate-200/90 shadow-xs shrink-0 w-32 h-32 relative group">
                            <img
                              src={brandingForm.logo_url || '/ctc-logo.png'}
                              alt="Live Logo Preview"
                              className="w-full h-full object-contain aspect-square transition-transform group-hover:scale-105"
                            />
                            <div className="absolute -bottom-2 bg-slate-900 text-white text-[9px] font-mono px-2 py-0.5 rounded shadow">
                              Live Preview
                            </div>
                          </div>

                          {/* Upload Actions & Controls */}
                          <div className="flex-1 flex flex-col justify-between space-y-3 min-w-0 w-full">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <input
                                  ref={logoInputRef}
                                  type="file"
                                  id="logo-file-input"
                                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                  className="hidden"
                                  onChange={handleLogoFileChange}
                                  disabled={logoUploading}
                                />
                                <button
                                  type="button"
                                  onClick={() => logoInputRef.current?.click()}
                                  disabled={logoUploading}
                                  className="px-4 py-2.5 bg-[#0088CC] hover:bg-[#0077BB] text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
                                >
                                  <Upload className="w-4 h-4" />
                                  <span>{logoUploading ? 'Compressing...' : 'Upload New Logo'}</span>
                                </button>

                                {brandingForm.logo_url && brandingForm.logo_url !== '/ctc-logo.png' && (
                                  <button
                                    type="button"
                                    onClick={() => setBrandingForm(prev => ({ ...prev, logo_url: '/ctc-logo.png' }))}
                                    className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
                                  >
                                    Reset to Default
                                  </button>
                                )}
                              </div>
                              {logoError && <p className="text-[11px] text-rose-600 font-semibold mt-1">{logoError}</p>}
                              {logoInfo && <p className="text-[11px] text-emerald-600 font-semibold mt-1">{logoInfo}</p>}
                            </div>
                            <p className="text-[11px] text-slate-500">
                              Supported formats: PNG, JPG, WebP, SVG. Stored directly as compact WebP base64.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Institution Full Name */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                          Company / Academy Full Legal Name *
                        </label>
                        <input
                          type="text"
                          value={brandingForm.company_name}
                          onChange={(e) => setBrandingForm(prev => ({ ...prev, company_name: e.target.value }))}
                          required
                          className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#0088CC] focus:outline-none font-semibold text-slate-800"
                        />
                      </div>

                      {/* Short Name & Top-Bar Tagline */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                            Short Name / Abbreviation *
                          </label>
                          <input
                            type="text"
                            value={brandingForm.short_name}
                            onChange={(e) => setBrandingForm(prev => ({ ...prev, short_name: e.target.value }))}
                            required
                            className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#0088CC] focus:outline-none font-bold text-slate-800"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                            Top-Bar Announcement Tagline
                          </label>
                          <input
                            type="text"
                            value={brandingForm.top_bar_tagline}
                            onChange={(e) => setBrandingForm(prev => ({ ...prev, top_bar_tagline: e.target.value }))}
                            className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#0088CC] focus:outline-none text-slate-800"
                          />
                        </div>
                      </div>

                      {/* Contact Channels: Email & Phone */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-[#0088CC]" />
                            Official Contact Email *
                          </label>
                          <input
                            type="email"
                            value={brandingForm.contact_email}
                            onChange={(e) => setBrandingForm(prev => ({ ...prev, contact_email: e.target.value }))}
                            required
                            className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#0088CC] focus:outline-none font-mono text-slate-800"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-[#0088CC]" />
                            Official Phone Number *
                          </label>
                          <input
                            type="text"
                            value={brandingForm.contact_phone}
                            onChange={(e) => setBrandingForm(prev => ({ ...prev, contact_phone: e.target.value }))}
                            required
                            className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#0088CC] focus:outline-none font-mono text-slate-800"
                          />
                        </div>
                      </div>

                      {/* Campus Address */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#0088CC]" />
                          Campus Physical Address *
                        </label>
                        <input
                          type="text"
                          value={brandingForm.address}
                          onChange={(e) => setBrandingForm(prev => ({ ...prev, address: e.target.value }))}
                          required
                          className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#0088CC] focus:outline-none text-slate-800"
                        />
                      </div>

                      {/* Footer Description */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                          Footer Organization Summary Description *
                        </label>
                        <textarea
                          rows={3}
                          value={brandingForm.footer_description}
                          onChange={(e) => setBrandingForm(prev => ({ ...prev, footer_description: e.target.value }))}
                          required
                          className="w-full px-4 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#0088CC] focus:outline-none text-slate-800"
                        />
                      </div>

                      {/* Submit Button */}
                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={savingSettings}
                          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#0088CC] to-sky-500 hover:from-[#0077BB] hover:to-sky-600 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-sky-500/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {savingSettings ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              <span>Saving to Database...</span>
                            </>
                          ) : (
                            <>
                              <Save className="w-4 h-4" />
                              <span>Save Branding Settings</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Previews Right Column */}
                  <div className="lg:col-span-5 space-y-6">
                    {/* Header Preview Card */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#002B49] flex items-center gap-2">
                          <Eye className="w-4 h-4 text-[#0088CC]" />
                          Live Header Preview
                        </span>
                      </div>

                      {/* Simulated Top Bar */}
                      <div className="rounded-xl overflow-hidden border border-slate-200 shadow-xs">
                        <div className="bg-[#001D33] px-3 py-1.5 text-slate-300 text-[10px] flex items-center justify-between">
                          <span className="truncate">{brandingForm.top_bar_tagline || 'Announcement Tagline'}</span>
                          <span className="font-mono text-sky-400 shrink-0 ml-2">{brandingForm.contact_phone}</span>
                        </div>
                        {/* Simulated Main Nav */}
                        <div className="bg-white p-3 flex items-center justify-between border-t border-slate-100">
                          <div className="flex items-center space-x-2.5">
                            <img
                              src={brandingForm.logo_url || '/ctc-logo.png'}
                              alt="Header Logo Preview"
                              className="w-8 h-8 object-contain"
                            />
                            <div>
                              <span className="text-xs font-bold text-[#002B49] block leading-tight">
                                {brandingForm.short_name} <span className="text-[#0088CC] font-normal">Training</span>
                              </span>
                              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider line-clamp-1">
                                {brandingForm.company_name || 'Company Name'}
                              </span>
                            </div>
                          </div>
                          <div className="text-[10px] font-bold text-[#0088CC] bg-sky-50 px-2.5 py-1 rounded-md border border-sky-100">
                            Verify
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Footer Simulation Card */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#002B49] flex items-center gap-2">
                          <Eye className="w-4 h-4 text-emerald-600" />
                          Live Footer Preview
                        </span>
                      </div>

                      <div className="rounded-xl overflow-hidden border border-slate-800 bg-[#001D33] p-4 text-slate-300 text-xs space-y-3">
                        <div className="flex items-center space-x-2.5">
                          <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/10 p-1 flex items-center justify-center shrink-0">
                            <img
                              src={brandingForm.logo_url || '/ctc-logo.png'}
                              alt="Footer Logo Preview"
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div>
                            <span className="text-sm font-bold text-white block leading-tight">
                              {brandingForm.short_name} <span className="text-sky-400 font-normal">Training</span>
                            </span>
                            <p className="text-[9px] text-slate-400 uppercase font-semibold">
                              {brandingForm.company_name}
                            </p>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed border-t border-slate-800 pt-2">
                          {brandingForm.footer_description}
                        </p>
                        <div className="pt-2 border-t border-slate-800 space-y-1.5 text-[11px]">
                          <div className="flex items-start gap-2 text-slate-300">
                            <MapPin className="w-3.5 h-3.5 text-[#0088CC] shrink-0 mt-0.5" />
                            <span>{brandingForm.address}</span>
                          </div>
                          <div className="flex items-center gap-2 text-slate-300">
                            <Phone className="w-3.5 h-3.5 text-[#0088CC] shrink-0" />
                            <span>{brandingForm.contact_phone}</span>
                          </div>
                          <div className="flex items-center gap-2 text-slate-300">
                            <Mail className="w-3.5 h-3.5 text-[#0088CC] shrink-0" />
                            <span>{brandingForm.contact_email}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* HERO CAROUSEL MANAGEMENT TAB */}
            {activeTab === 'hero_slides' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                {/* Header Banner */}
                <div className="bg-gradient-to-r from-[#002B49] via-[#003B63] to-[#002B49] p-6 sm:p-8 rounded-3xl text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-widest mb-1">
                      <ImageIcon className="w-4 h-4" />
                      Home Page Hero Banners & Slides
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                      Hero Carousel Management
                    </h2>
                    <p className="text-xs text-sky-200 mt-1 max-w-2xl">
                      Manage home page hero banner slides, titles, badges, and call-to-action buttons. Upload and compress banner images client-side without consuming Supabase Storage buckets.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={fetchHeroSlides}
                      disabled={loadingHeroSlides}
                      className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-all border border-white/20 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loadingHeroSlides ? 'animate-spin' : ''}`} />
                      Refresh
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenAddSlideModal}
                      className="px-4 py-2 bg-gradient-to-r from-[#0088CC] to-sky-500 hover:from-[#0077BB] hover:to-sky-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-sky-500/20 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add Slide
                    </button>
                  </div>
                </div>

                {/* Success / Error Messages */}
                {heroSlideSuccess && (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 text-xs flex items-center gap-2.5 shadow-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span className="font-semibold">{heroSlideSuccess}</span>
                  </div>
                )}
                {heroSlideError && (
                  <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-700 text-xs flex items-center gap-2.5 shadow-sm">
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    <span className="font-semibold">{heroSlideError}</span>
                  </div>
                )}

                {/* Metrics / Overview Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-sky-50 text-[#0088CC] flex items-center justify-center font-black text-xl shrink-0 border border-sky-100">
                      {heroSlides.length}
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Slides</div>
                      <div className="text-sm font-black text-[#002B49] mt-0.5">Configured in Database</div>
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black text-xl shrink-0 border border-emerald-100">
                      {heroSlides.filter(s => s.is_active).length}
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Live Active</div>
                      <div className="text-sm font-black text-emerald-700 mt-0.5">Visible on Home Page</div>
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Storage Optimization</div>
                      <div className="text-xs font-semibold text-slate-700 mt-0.5">WebP 0.72 Base64 (0 Buckets Used)</div>
                    </div>
                  </div>
                </div>

                {/* Slides List */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-black text-[#002B49]">Carousel Slides Order & Display</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Slides are shown on the home page in ascending order of their display sequence. Use the arrow buttons to reorder.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleOpenAddSlideModal}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0088CC] hover:bg-[#0077BB] text-white rounded-xl text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add New Slide
                    </button>
                  </div>

                  {loadingHeroSlides ? (
                    <div className="p-12 text-center text-slate-500 text-xs flex flex-col items-center gap-3">
                      <div className="w-8 h-8 border-3 border-[#0088CC] border-t-transparent rounded-full animate-spin" />
                      Loading hero slides...
                    </div>
                  ) : heroSlides.length === 0 ? (
                    <div className="p-12 text-center text-slate-500 space-y-3">
                      <ImageIcon className="w-12 h-12 text-slate-300 mx-auto" />
                      <p className="text-sm font-bold text-slate-700">No Hero Slides Found</p>
                      <p className="text-xs text-slate-400 max-w-md mx-auto">
                        Add a slide or run the database migration to seed the default home page banners.
                      </p>
                      <button
                        type="button"
                        onClick={handleOpenAddSlideModal}
                        className="px-4 py-2 bg-[#0088CC] text-white rounded-xl text-xs font-bold cursor-pointer"
                      >
                        + Add First Slide
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {heroSlides.map((slide, idx) => {
                        const isBase64 = typeof slide.image_url === 'string' && slide.image_url.startsWith('data:');
                        const approxKB = isBase64 ? Math.round((slide.image_url.length * 3) / 4 / 1024) : null;

                        return (
                          <div
                            key={slide.id}
                            className={`p-5 sm:p-6 transition-colors flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 sm:gap-6 ${
                              !slide.is_active ? 'bg-slate-50/70 opacity-75' : 'hover:bg-slate-50/50'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 min-w-0 flex-1">
                              {/* Reorder Arrows & Order Badge */}
                              <div className="flex sm:flex-col items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleReorderSlide(idx, 'up')}
                                  disabled={idx === 0}
                                  title="Move slide up"
                                  className="p-1 rounded hover:bg-slate-200 text-slate-600 disabled:opacity-25 disabled:hover:bg-transparent cursor-pointer"
                                >
                                  <ChevronUp className="w-4 h-4" />
                                </button>
                                <span className="w-7 h-7 rounded-lg bg-slate-900 text-white font-mono text-xs font-bold flex items-center justify-center">
                                  #{slide.display_order ?? idx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleReorderSlide(idx, 'down')}
                                  disabled={idx === heroSlides.length - 1}
                                  title="Move slide down"
                                  className="p-1 rounded hover:bg-slate-200 text-slate-600 disabled:opacity-25 disabled:hover:bg-transparent cursor-pointer"
                                >
                                  <ChevronDown className="w-4 h-4" />
                                </button>
                              </div>

                              {/* Thumbnail Preview */}
                              <div className="w-36 sm:w-44 h-24 rounded-xl overflow-hidden bg-slate-900 border border-slate-200/80 shadow-xs relative shrink-0 group">
                                <img
                                  src={slide.image_url}
                                  alt={slide.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                                <div className="absolute bottom-1 right-1 bg-slate-900/80 backdrop-blur-xs text-white text-[9px] font-mono px-1.5 py-0.5 rounded">
                                  {isBase64 ? `${approxKB} KB WebP` : 'Static Asset'}
                                </div>
                              </div>

                              {/* Slide Information */}
                              <div className="space-y-1 min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  {slide.badge && (
                                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-sky-50 text-[#0088CC] border border-sky-200">
                                      {slide.badge}
                                    </span>
                                  )}
                                  <span
                                    className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                                      slide.is_active
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        : 'bg-slate-100 text-slate-600 border-slate-200'
                                    }`}
                                  >
                                    {slide.is_active ? 'Active' : 'Inactive'}
                                  </span>
                                </div>

                                <h4 className="text-sm font-black text-[#002B49] truncate">
                                  {slide.title}
                                </h4>

                                {slide.subtitle && (
                                  <p className="text-xs text-slate-500 line-clamp-1 max-w-xl">
                                    {slide.subtitle}
                                  </p>
                                )}

                                {/* Call to action details */}
                                <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-600">
                                  {slide.cta_text && (
                                    <span className="inline-flex items-center gap-1 font-medium bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                                      CTA: <strong>{slide.cta_text}</strong> &rarr; <span className="font-mono text-slate-500">{slide.cta_link || '/courses'}</span>
                                    </span>
                                  )}
                                  {slide.secondary_cta_text && (
                                    <span className="inline-flex items-center gap-1 font-medium bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                                      Secondary: <strong>{slide.secondary_cta_text}</strong> &rarr; <span className="font-mono text-slate-500">{slide.secondary_cta_link || '/verify'}</span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Actions Column */}
                            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                              <button
                                type="button"
                                onClick={() => handleToggleSlideActive(slide)}
                                title={slide.is_active ? 'Deactivate slide' : 'Activate slide'}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border cursor-pointer ${
                                  slide.is_active
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                                }`}
                              >
                                {slide.is_active ? (
                                  <>
                                    <ToggleRight className="w-4 h-4 text-emerald-600" />
                                    <span>Active</span>
                                  </>
                                ) : (
                                  <>
                                    <ToggleLeft className="w-4 h-4 text-slate-400" />
                                    <span>Inactive</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleOpenEditSlideModal(slide)}
                                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-sky-50 text-[#0088CC] hover:bg-sky-100 border border-sky-200 flex items-center gap-1.5 transition-all cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteHeroSlide(slide.id)}
                                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 flex items-center gap-1.5 transition-all cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* ADD / EDIT HERO SLIDE MODAL */}
                {slideModalOpen && (
                  <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 my-8 animate-in zoom-in-95 duration-200">
                      {/* Modal Header */}
                      <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-sky-100 text-[#0088CC] flex items-center justify-center">
                            <ImageIcon className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="text-lg font-black text-[#002B49]">
                              {slideEditingId ? 'Edit Hero Banner Slide' : 'Create New Hero Banner Slide'}
                            </h3>
                            <p className="text-xs text-slate-500">
                              Provide banner headline, action links, and compressed background image.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSlideModalOpen(false)}
                          className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 cursor-pointer"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      {/* Modal Form */}
                      <form onSubmit={handleSaveHeroSlide} className="space-y-5">
                        {/* Error Message inside modal */}
                        {heroSlideError && (
                          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 text-xs flex items-center gap-2">
                            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                            <span>{heroSlideError}</span>
                          </div>
                        )}

                        {/* Banner Image Upload & HTML5 Canvas Compression Section */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                              Banner Image (PNG / JPG / WebP) *
                            </label>
                            {slideImageSizeKB !== null && (
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                ~{slideImageSizeKB} KB WebP Compressed
                              </span>
                            )}
                          </div>

                          {/* Live Image Preview Box */}
                          <div className="relative w-full h-44 rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 flex items-center justify-center group">
                            {slideImageUrl ? (
                              <>
                                <img
                                  src={slideImageUrl}
                                  alt="Slide Preview"
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent flex items-end p-3">
                                  <div className="text-white text-xs space-y-0.5">
                                    <div className="font-bold drop-shadow">
                                      {slideTitle || 'Slide Headline Preview'}
                                    </div>
                                    {slideBadge && (
                                      <span className="inline-block text-[9px] uppercase font-bold bg-[#0088CC] px-2 py-0.5 rounded">
                                        {slideBadge}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </>
                            ) : (
                              <div className="text-center p-6 space-y-2">
                                <ImageIcon className="w-8 h-8 text-slate-500 mx-auto" />
                                <p className="text-xs text-slate-400">
                                  No image selected. Upload a photo or enter a static image URL.
                                </p>
                              </div>
                            )}

                            {slideImageCompressing && (
                              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-white text-xs">
                                <div className="w-6 h-6 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
                                <span>Compressing to WebP 0.72 (max 1280px)...</span>
                              </div>
                            )}
                          </div>

                          {/* Upload controls */}
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                            <input
                              ref={slideImageInputRef}
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="hidden"
                              onChange={handleSlideImageUpload}
                            />
                            <button
                              type="button"
                              onClick={() => slideImageInputRef.current?.click()}
                              disabled={slideImageCompressing}
                              className="px-4 py-2.5 bg-[#0088CC] hover:bg-[#0077BB] text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
                            >
                              <Upload className="w-4 h-4" />
                              <span>{slideImageUrl ? 'Change Banner Image' : 'Upload Banner Image'}</span>
                            </button>

                            <input
                              type="text"
                              value={slideImageUrl}
                              onChange={(e) => {
                                setSlideImageUrl(e.target.value);
                                setSlideImageSizeKB(null);
                              }}
                              placeholder="Or enter static image path (e.g. /ctc-ship-banner.png)"
                              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#0088CC] focus:outline-none font-mono"
                            />
                          </div>

                          {slideImageError && (
                            <p className="text-[11px] text-rose-600 font-semibold">{slideImageError}</p>
                          )}
                          <p className="text-[11px] text-slate-500">
                            Automatic client-side HTML5 canvas compression resizes to max 1280px width preserving aspect ratio at 72% WebP quality (~80–130 KB), preserving database quota.
                          </p>
                        </div>

                        {/* Title & Badge */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                              Slide Title *
                            </label>
                            <input
                              type="text"
                              value={slideTitle}
                              onChange={(e) => setSlideTitle(e.target.value)}
                              placeholder="e.g. SLMS Marine & Offshore Training Center"
                              required
                              className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#0088CC] focus:outline-none font-semibold text-slate-800"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                              Badge Tag (Optional)
                            </label>
                            <input
                              type="text"
                              value={slideBadge}
                              onChange={(e) => setSlideBadge(e.target.value)}
                              placeholder="e.g. STCW & Offshore Certified"
                              className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#0088CC] focus:outline-none text-slate-800"
                            />
                          </div>
                        </div>

                        {/* Subtitle */}
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                            Subtitle / Description (Optional)
                          </label>
                          <textarea
                            value={slideSubtitle}
                            onChange={(e) => setSlideSubtitle(e.target.value)}
                            rows={2}
                            placeholder="Brief description displayed below the headline on the hero carousel..."
                            className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#0088CC] focus:outline-none text-slate-800"
                          />
                        </div>

                        {/* Primary Call to Action */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                              Primary CTA Button Text
                            </label>
                            <input
                              type="text"
                              value={slideCtaText}
                              onChange={(e) => setSlideCtaText(e.target.value)}
                              placeholder="e.g. Explore Courses"
                              className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#0088CC] focus:outline-none text-slate-800"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                              Primary CTA Link URL
                            </label>
                            <input
                              type="text"
                              value={slideCtaLink}
                              onChange={(e) => setSlideCtaLink(e.target.value)}
                              placeholder="e.g. /courses"
                              className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#0088CC] focus:outline-none font-mono text-slate-800"
                            />
                          </div>
                        </div>

                        {/* Secondary Call to Action */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                              Secondary CTA Button Text (Optional)
                            </label>
                            <input
                              type="text"
                              value={slideSecondaryCtaText}
                              onChange={(e) => setSlideSecondaryCtaText(e.target.value)}
                              placeholder="e.g. Verify Certificate"
                              className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#0088CC] focus:outline-none text-slate-800"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                              Secondary CTA Link URL (Optional)
                            </label>
                            <input
                              type="text"
                              value={slideSecondaryCtaLink}
                              onChange={(e) => setSlideSecondaryCtaLink(e.target.value)}
                              placeholder="e.g. /verify"
                              className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#0088CC] focus:outline-none font-mono text-slate-800"
                            />
                          </div>
                        </div>

                        {/* Display Order & Active Checkbox */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-1 border-t border-slate-100">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                              Display Order Sequence
                            </label>
                            <input
                              type="number"
                              value={slideDisplayOrder}
                              onChange={(e) => setSlideDisplayOrder(parseInt(e.target.value, 10) || 1)}
                              min={1}
                              max={99}
                              className="w-32 px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#0088CC] focus:outline-none font-mono text-slate-800"
                            />
                          </div>

                          <div className="flex items-center gap-2 pt-4">
                            <input
                              type="checkbox"
                              id="slide-is-active-check"
                              checked={slideIsActive}
                              onChange={(e) => setSlideIsActive(e.target.checked)}
                              className="w-4 h-4 text-[#0088CC] rounded border-slate-300 focus:ring-[#0088CC]"
                            />
                            <label htmlFor="slide-is-active-check" className="text-xs font-bold text-slate-800 cursor-pointer">
                              Active (Publish immediately on Home Page)
                            </label>
                          </div>
                        </div>

                        {/* Modal Footer Buttons */}
                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => setSlideModalOpen(false)}
                            className="px-5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={heroSlideSaving || slideImageCompressing}
                            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0088CC] to-sky-500 hover:from-[#0077BB] hover:to-sky-600 text-white text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
                          >
                            {heroSlideSaving ? (
                              <>
                                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                <span>Saving...</span>
                              </>
                            ) : (
                              <>
                                <Save className="w-3.5 h-3.5" />
                                <span>{slideEditingId ? 'Save Changes' : 'Publish Slide'}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Certificate Generation Success & Candidate Sharing Action Modal */}
        {showIssuedModal && (quickIssuedCert || issuedCert) && (() => {
          const activeCert = quickIssuedCert || issuedCert!;
          const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : 'https://panama-ctc.com');
          const verifyUrl = `${baseUrl.replace(/\/$/, '')}/verify/${activeCert.verification_hash}`;

          return (
            <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto print:p-0 print:bg-white print:static">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full p-6 sm:p-8 space-y-6 my-8 print:border-none print:shadow-none print:p-0 print:my-0">

                {/* Modal Header (Hidden when printing) */}
                <div className="flex items-start justify-between border-b border-slate-100 pb-4 print:hidden">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-600">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider">
                          Official Certificate Issued
                        </span>
                      </div>
                      <h2 className="text-xl font-black text-slate-900 mt-1">
                        Certificate Registered & Ready to Share
                      </h2>
                      <p className="text-xs text-slate-500 font-mono">
                        {activeCert.certificate_number} &bull; {activeCert.candidate?.full_name}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowIssuedModal(false)}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Sharing & Action Box (Hidden when printing) */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4 print:hidden">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      Direct Candidate Verification Link (Shareable URL):
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        readOnly
                        value={verifyUrl}
                        className="flex-1 px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-mono text-slate-800 focus:outline-none"
                      />
                      <button
                        onClick={() => handleCopyVerificationLink(activeCert.verification_hash)}
                        className="px-4 py-2.5 bg-[#0088CC] hover:bg-[#0077BB] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm transition-all active:scale-95"
                      >
                        {copiedLink ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                        {copiedLink ? 'Copied!' : 'Copy Link'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    {/* Action 1: Download QR PNG */}
                    <button
                      onClick={() => downloadQRCodePNG(activeCert.verification_hash, activeCert.certificate_number)}
                      className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-all active:scale-95"
                    >
                      <Download className="w-4 h-4" />
                      Download QR Code PNG
                    </button>

                    {/* Action 2: Download PDF */}
                    <button
                      onClick={() => downloadCertificatePDF('admin-certificate-export', activeCert.certificate_number || 'Certificate')}
                      className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-all active:scale-95"
                    >
                      <Download className="w-4 h-4 text-sky-400" />
                      Download PDF
                    </button>

                    {/* Action 3: Open Public Page */}
                    <Link
                      href={`/verify/${activeCert.verification_hash}`}
                      target="_blank"
                      className="w-full py-2.5 px-4 bg-white hover:bg-slate-100 text-[#0088CC] font-bold text-xs rounded-xl flex items-center justify-center gap-2 border border-slate-300 shadow-xs cursor-pointer transition-all"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Open Verification Page
                    </Link>
                  </div>
                </div>

                {/* Rendered Official Certificate Preview Component */}
                <div className="bg-slate-200 p-2 sm:p-4 rounded-3xl overflow-x-auto shadow-inner border border-slate-300 print:bg-white print:border-none print:p-0 print:shadow-none">
                  <OfficialCertificatePDF cert={activeCert} id="admin-certificate-export" />
                </div>

                {/* Modal Footer (Hidden when printing) */}
                <div className="flex justify-end pt-2 border-t border-slate-100 print:hidden">
                  <button
                    onClick={() => setShowIssuedModal(false)}
                    className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer transition-all"
                  >
                    Done / Close Window
                  </button>
                </div>

              </div>
            </div>
          );
        })()}

        {/* EDIT COURSE MODAL */}
        {editingCourse && (() => {
          const iconOptions = [
            'Anchor',
            'Flame',
            'HeartPulse',
            'Stethoscope',
            'Lock',
            'Compass',
            'ShieldCheck'
          ];

          return (
            <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-sky-100 border border-sky-200 text-[#0088CC]">
                      <Pencil className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-900">Edit STCW Course</h3>
                      <p className="text-xs text-slate-500 font-mono">{editingCourse.course_code}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingCourse(null)}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveEditCourse} className="space-y-4 text-xs">
                  {/* Code & Category */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        STCW Course Code <span className="text-rose-500">*</span>:
                      </label>
                      <input
                        type="text"
                        value={editCourseCode}
                        onChange={(e) => setEditCourseCode(e.target.value)}
                        required
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Category:</label>
                      <select
                        value={editCourseCategory}
                        onChange={(e) => setEditCourseCategory(e.target.value)}
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                      >
                        {/* Preserve existing category value if it's not present in category list */}
                        {editCourseCategory &&
                          !courseCategories.some(
                            (c) =>
                              c.name.toLowerCase() === editCourseCategory.toLowerCase() ||
                              c.slug.toLowerCase() === editCourseCategory.toLowerCase()
                          ) && (
                            <option value={editCourseCategory}>
                              {editCourseCategory} (Legacy)
                            </option>
                          )}
                        {courseCategories.length > 0 ? (
                          courseCategories.map((cat) => (
                            <option key={cat.id} value={cat.name}>
                              {cat.name} {!cat.is_active ? '(Inactive)' : ''}
                            </option>
                          ))
                        ) : (
                          <>
                            <option value="STCW Standard">STCW Standard</option>
                            <option value="Survival (BST)">Survival (BST)</option>
                            <option value="Firefighting">Firefighting</option>
                            <option value="First Aid & Medical">First Aid & Medical</option>
                            <option value="Maritime Security">Maritime Security</option>
                            <option value="Advanced Courses">Advanced Courses</option>
                            <option value="STCW Engine">STCW Engine</option>
                            <option value="STCW Deck">STCW Deck</option>
                            <option value="Offshore Survival">Offshore Survival</option>
                          </>
                        )}
                      </select>
                    </div>
                  </div>

                  {/* Title */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Course Title <span className="text-rose-500">*</span>:
                    </label>
                    <input
                      type="text"
                      value={editCourseTitle}
                      onChange={(e) => setEditCourseTitle(e.target.value)}
                      required
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                    />
                  </div>

                  {/* STCW Regulation & Duration */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">STCW Regulation / Spec:</label>
                      <input
                        type="text"
                        value={editCourseStcwRef}
                        onChange={(e) => setEditCourseStcwRef(e.target.value)}
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#0088CC]"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Duration (Hours):</label>
                      <input
                        type="number"
                        min="1"
                        value={editCourseDurationHours}
                        onChange={(e) => setEditCourseDurationHours(Number(e.target.value) || 16)}
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                      />
                    </div>
                  </div>

                  {/* Icon Selector */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5">Course Icon:</label>
                    <div className="flex flex-wrap gap-1.5">
                      {iconOptions.map((iconName) => (
                        <button
                          key={iconName}
                          type="button"
                          onClick={() => setEditCourseIconName(iconName)}
                          className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-1.5 transition-all cursor-pointer text-[11px] font-bold ${
                            editCourseIconName === iconName
                              ? 'bg-[#0088CC] text-white border-[#0088CC] shadow-xs'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {renderCourseIconHelper(iconName, 'w-3.5 h-3.5')}
                          <span>{iconName}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Client-Side Image Compression Uploader */}
                  <div className="space-y-2 pt-1 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <label className="block font-bold text-slate-700">Course Image (WebP Compressed):</label>
                      {editCourseImageSizeKB !== null && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          ~{editCourseImageSizeKB} KB WebP
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="w-16 h-12 rounded-lg bg-slate-200 overflow-hidden relative shrink-0 border border-slate-300">
                        <img
                          src={editCourseImageUrl || '/courses/stcw-survival.png'}
                          alt="Edit Course preview"
                          className="w-full h-full object-cover"
                        />
                        {editCourseImageCompressing && (
                          <div className="absolute inset-0 bg-slate-950/70 flex items-center justify-center">
                            <RefreshCw className="w-4 h-4 text-white animate-spin" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 space-y-1">
                        <input
                          ref={editCourseImageInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) => handleCourseImageUpload(e, 'edit')}
                        />
                        <button
                          type="button"
                          onClick={() => editCourseImageInputRef.current?.click()}
                          disabled={editCourseImageCompressing}
                          className="px-3 py-1.5 bg-[#0088CC] hover:bg-[#0077BB] text-white rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{editCourseImageCompressing ? 'Compressing...' : 'Upload & Compress WebP'}</span>
                        </button>
                        <p className="text-[10px] text-slate-500">
                          Resizes to max 640px at 75% WebP (~35-60 KB Base64).
                        </p>
                      </div>
                    </div>

                    {editCourseImageError && (
                      <p className="text-[11px] text-rose-600 font-semibold">{editCourseImageError}</p>
                    )}
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Course Description:</label>
                    <textarea
                      rows={2}
                      value={editCourseDesc}
                      onChange={(e) => setEditCourseDesc(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#0088CC]"
                    />
                  </div>

                  {/* Eligibility */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Eligibility & Prerequisites:</label>
                    <input
                      type="text"
                      value={editCourseEligibility}
                      onChange={(e) => setEditCourseEligibility(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#0088CC]"
                    />
                  </div>

                  {/* Syllabus */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Syllabus / Modules <span className="text-slate-400 font-normal">(One topic per line)</span>:
                    </label>
                    <textarea
                      rows={3}
                      value={editCourseSyllabus}
                      onChange={(e) => setEditCourseSyllabus(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[11px] text-slate-900 focus:outline-none focus:border-[#0088CC]"
                    />
                  </div>

                  {/* Display Order & Toggles */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center pt-2 border-t border-slate-100">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Display Order:</label>
                      <input
                        type="number"
                        value={editCourseDisplayOrder}
                        onChange={(e) => setEditCourseDisplayOrder(Number(e.target.value) || 0)}
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-4">
                      <input
                        type="checkbox"
                        id="edit_course_is_featured"
                        checked={editCourseIsFeatured}
                        onChange={(e) => setEditCourseIsFeatured(e.target.checked)}
                        className="w-4 h-4 text-[#0088CC] rounded focus:ring-0 cursor-pointer"
                      />
                      <label htmlFor="edit_course_is_featured" className="font-bold text-slate-700 cursor-pointer select-none">
                        Featured
                      </label>
                    </div>

                    <div className="flex items-center gap-2 pt-4">
                      <input
                        type="checkbox"
                        id="edit_course_is_active"
                        checked={editCourseIsActive}
                        onChange={(e) => setEditCourseIsActive(e.target.checked)}
                        className="w-4 h-4 text-[#0088CC] rounded focus:ring-0 cursor-pointer"
                      />
                      <label htmlFor="edit_course_is_active" className="font-bold text-slate-700 cursor-pointer select-none">
                        Active
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setEditingCourse(null)}
                      className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isUpdatingCourse || editCourseImageCompressing}
                      className="px-5 py-2.5 rounded-xl bg-[#0088CC] hover:bg-[#0077BB] text-white font-extrabold text-xs cursor-pointer transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
                    >
                      {isUpdatingCourse ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Updating Supabase...</span>
                        </>
                      ) : (
                        <span>Save Changes</span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          );
        })()}

        {/* DELETE COURSE CONFIRMATION MODAL */}
        {deletingCourse && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 sm:p-8 space-y-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-600 mx-auto">
                <AlertTriangle className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-black text-slate-900">Delete STCW Course?</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Are you sure you want to permanently delete course{' '}
                  <strong className="text-slate-900 font-mono">[{deletingCourse.course_code}] {deletingCourse.title}</strong>?
                </p>
                <p className="text-[11px] text-rose-600 font-semibold bg-rose-50 p-2.5 rounded-xl border border-rose-200 mt-2">
                  This action will remove the course record from Supabase database.
                </p>
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingCourse(null)}
                  className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteCourse}
                  disabled={isDeletingCourse}
                  className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs cursor-pointer transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isDeletingCourse ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      <span>Delete Course</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* EDIT COURSE CATEGORY MODAL */}
        {editingCategory && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-sky-100 border border-sky-200 text-[#0088CC]">
                    <Pencil className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900">Edit Category</h3>
                    <p className="text-xs text-slate-500 font-mono">Slug: {editingCategory.slug}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {editCategoryError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{editCategoryError}</span>
                </div>
              )}

              <form onSubmit={handleSaveEditCategory} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Category Name <span className="text-rose-500">*</span>:
                  </label>
                  <input
                    type="text"
                    value={editCatName}
                    onChange={(e) => setEditCatName(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Description:
                  </label>
                  <textarea
                    rows={3}
                    value={editCatDesc}
                    onChange={(e) => setEditCatDesc(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#0088CC]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Display Order:
                    </label>
                    <input
                      type="number"
                      value={editCatDisplayOrder}
                      onChange={(e) => setEditCatDisplayOrder(Number(e.target.value) || 0)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Status:
                    </label>
                    <button
                      type="button"
                      onClick={() => setEditCatIsActive(!editCatIsActive)}
                      className={`w-full px-3.5 py-2 rounded-xl font-bold flex items-center justify-between border cursor-pointer transition-all ${
                        editCatIsActive
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-slate-100 border-slate-200 text-slate-500'
                      }`}
                    >
                      <span>{editCatIsActive ? 'Active' : 'Disabled'}</span>
                      {editCatIsActive ? (
                        <ToggleRight className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <ToggleLeft className="w-5 h-5 text-slate-400" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditingCategory(null)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingCategory}
                    className="px-5 py-2.5 rounded-xl bg-[#0088CC] hover:bg-[#0077BB] text-white font-extrabold cursor-pointer transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
                  >
                    {isSavingCategory ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* DELETE COURSE CATEGORY CONFIRMATION MODAL */}
        {deletingCategory && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 sm:p-8 space-y-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-600 mx-auto">
                <AlertTriangle className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-black text-slate-900">Delete Category?</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Are you sure you want to delete category{' '}
                  <strong className="text-slate-900">"{deletingCategory.name}"</strong>?
                </p>
                <div className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-slate-100 border border-slate-200 text-slate-700 mt-1">
                  Currently assigned: <span className="font-extrabold text-[#0088CC]">{deletingCategory.course_count ?? 0}</span> courses
                </div>
              </div>

              {deleteCategoryError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs text-left flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{deleteCategoryError}</span>
                </div>
              )}

              <div className="flex justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setDeletingCategory(null);
                    setDeleteCategoryError(null);
                  }}
                  className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteCategory}
                  disabled={isDeletingCategory}
                  className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs cursor-pointer transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isDeletingCategory ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      <span>Delete Category</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CERTIFICATE PREVIEW MODAL */}
        {previewCert && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                    <Award className="w-5 h-5 text-[#0088CC]" />
                    Certificate Preview & Actions
                  </h3>
                  <p className="text-xs font-mono text-slate-500 mt-0.5">
                    {previewCert.certificate_number} • Seafarer: {previewCert.candidate?.full_name}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => downloadCertificatePDF('cert-preview-pdf-content', previewCert.certificate_number)}
                    className="px-3 py-1.5 bg-[#0088CC] hover:bg-[#0077BB] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => downloadQRCodePNG(previewCert.verification_hash, previewCert.certificate_number)}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <QrIcon className="w-3.5 h-3.5" />
                    <span>QR</span>
                  </button>

                  <Link
                    href={`/verify/${previewCert.verification_hash}`}
                    target="_blank"
                    className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-[#0088CC] font-bold text-xs border border-sky-200 rounded-xl flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Verify</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setPreviewCert(null)}
                    className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer ml-2"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto bg-slate-50 p-4 rounded-2xl border border-slate-200 flex justify-center">
                <OfficialCertificatePDF cert={previewCert} id="cert-preview-pdf-content" />
              </div>
            </div>
          </div>
        )}

        {/* EDIT CERTIFICATE MODAL */}
        {editingCert && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                    <Pencil className="w-5 h-5 text-amber-600" />
                    Edit Certificate & Candidate Details
                  </h3>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">
                    Cert #: {editingCert.certificate_number}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingCert(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveEditCert} className="space-y-4 text-xs">
                {/* Seafarer Info */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider text-[#0088CC]">
                    1. Seafarer Candidate Information
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Full Candidate Name *:</label>
                      <input
                        type="text"
                        value={editCertName}
                        onChange={(e) => setEditCertName(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl font-bold uppercase text-slate-900 focus:outline-none focus:border-[#0088CC]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Passport Number *:</label>
                      <input
                        type="text"
                        value={editCertPassport}
                        onChange={(e) => setEditCertPassport(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                      />
                    </div>
                  </div>
                </div>

                {/* Certificate Core Details */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider text-[#0088CC]">
                    2. Certificate Specifications
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Certificate Reference #:</label>
                      <input
                        type="text"
                        value={editCertNo}
                        onChange={(e) => setEditCertNo(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold text-[#0088CC] focus:outline-none focus:border-[#0088CC]"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">STCW Course:</label>
                      <select
                        value={editCertCourseId}
                        onChange={(e) => setEditCertCourseId(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl font-semibold text-slate-900 focus:outline-none focus:border-[#0088CC]"
                      >
                        {courses.map((crs) => (
                          <option key={crs.id} value={crs.id}>
                            [{crs.course_code}] {crs.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Issue Date:</label>
                      <input
                        type="date"
                        value={editCertIssueDate}
                        onChange={(e) => setEditCertIssueDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Expiry Date:</label>
                      <input
                        type="date"
                        value={editCertExpiryDate}
                        onChange={(e) => setEditCertExpiryDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">STCW Regulation Text:</label>
                    <textarea
                      rows={2}
                      value={editCertStcw}
                      onChange={(e) => setEditCertStcw(e.target.value)}
                      className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#0088CC]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Resolution No:</label>
                      <input
                        type="text"
                        value={editCertResolutionNo}
                        onChange={(e) => setEditCertResolutionNo(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Resolution Date:</label>
                      <input
                        type="date"
                        value={editCertResolutionDate}
                        onChange={(e) => setEditCertResolutionDate(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Resolution Expiry:</label>
                      <input
                        type="date"
                        value={editCertResolutionExpiry}
                        onChange={(e) => setEditCertResolutionExpiry(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Status:</label>
                    <select
                      value={editCertStatus}
                      onChange={(e) => setEditCertStatus(e.target.value as CertificateStatus)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl font-bold uppercase text-slate-900 focus:outline-none focus:border-[#0088CC]"
                    >
                      <option value="VALID">VALID</option>
                      <option value="EXPIRED">EXPIRED</option>
                      <option value="REVOKED">REVOKED</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditingCert(null)}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdatingCert}
                    className="px-5 py-2.5 rounded-xl bg-[#0088CC] hover:bg-[#0077BB] text-white font-extrabold text-xs cursor-pointer transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
                  >
                    {isUpdatingCert ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Updating Supabase DB...</span>
                      </>
                    ) : (
                      <span>Save Changes</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* DELETE CERTIFICATE CONFIRMATION MODAL */}
        {deletingCert && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 sm:p-8 space-y-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-600 mx-auto">
                <AlertTriangle className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-black text-slate-900">Delete Certificate Record?</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Are you sure you want to permanently delete certificate{' '}
                  <strong className="text-slate-900 font-mono">{deletingCert.certificate_number}</strong> issued to seafarer{' '}
                  <strong className="text-slate-900">{deletingCert.candidate?.full_name}</strong>?
                </p>
                <div className="text-[11px] text-rose-700 bg-rose-50 p-3 rounded-xl border border-rose-200 text-left space-y-1 mt-2">
                  <div className="font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    <span>Permanent Action:</span>
                  </div>
                  <p>This action removes the record directly from Supabase database. Alternatively, you can revoke its validity by setting status to REVOKED.</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingCert(null)}
                  className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer transition-all"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    await handleStatusChange(deletingCert.id, 'REVOKED');
                    setDeletingCert(null);
                  }}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs cursor-pointer transition-all shadow-md"
                >
                  Mark REVOKED
                </button>

                <button
                  type="button"
                  onClick={handleConfirmDeleteCert}
                  disabled={isDeletingCert}
                  className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs cursor-pointer transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isDeletingCert ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      <span>Delete DB</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* EDIT CANDIDATE MODAL */}
        {editingCand && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-6">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Pencil className="w-5 h-5 text-[#0088CC]" />
                  Edit Seafarer Details
                </h3>
                <button
                  onClick={() => setEditingCand(null)}
                  className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {editCandError && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 font-medium flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{editCandError}</span>
                </div>
              )}

              <form onSubmit={handleSaveEditCandidate} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Full Candidate Name <span className="text-rose-500">*</span>:
                  </label>
                  <input
                    type="text"
                    value={editCandName}
                    onChange={(e) => setEditCandName(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold uppercase text-slate-900 focus:outline-none focus:border-[#0088CC]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Passport ID <span className="text-rose-500">*</span>:
                    </label>
                    <input
                      type="text"
                      value={editCandPassport}
                      onChange={(e) => setEditCandPassport(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Seaman's Book / CDC No:
                    </label>
                    <input
                      type="text"
                      value={editCandSeamanBook}
                      onChange={(e) => setEditCandSeamanBook(e.target.value)}
                      placeholder="e.g. CDC-928104"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Identity Number:
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editCandIdentityNumber}
                      onChange={(e) => setEditCandIdentityNumber(e.target.value)}
                      placeholder="e.g. 839201"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-900 focus:outline-none focus:border-[#0088CC]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const random9Digit = Math.floor(100000000 + Math.random() * 900000000).toString();
                        setEditCandIdentityNumber(random9Digit);
                      }}
                      className="shrink-0 px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#0088CC]" />
                      Auto / Generate
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Rank / Position:</label>
                    <input
                      type="text"
                      value={editCandRankPosition}
                      onChange={(e) => setEditCandRankPosition(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Nationality:</label>
                    <input
                      type="text"
                      value={editCandNationality}
                      onChange={(e) => setEditCandNationality(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Date of Birth:</label>
                    <input
                      type="date"
                      value={editCandDob}
                      onChange={(e) => setEditCandDob(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Place of Birth:</label>
                    <input
                      type="text"
                      value={editCandPlaceOfBirth}
                      onChange={(e) => setEditCandPlaceOfBirth(e.target.value)}
                      placeholder="e.g. Panama City"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Gender:</label>
                    <select
                      value={editCandGender}
                      onChange={(e) => setEditCandGender(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Phone Number:</label>
                    <input
                      type="tel"
                      value={editCandPhone}
                      onChange={(e) => setEditCandPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email Address:</label>
                  <input
                    type="email"
                    value={editCandEmail}
                    onChange={(e) => setEditCandEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Residential Address:</label>
                  <input
                    type="text"
                    value={editCandAddress}
                    onChange={(e) => setEditCandAddress(e.target.value)}
                    placeholder="Full Street Address / City / Country"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Emergency Contact:</label>
                  <input
                    type="text"
                    value={editCandEmergencyContact}
                    onChange={(e) => setEditCandEmergencyContact(e.target.value)}
                    placeholder="Name & Contact Phone"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Photo URL:</label>
                  <input
                    type="url"
                    value={editCandPhoto}
                    onChange={(e) => setEditCandPhoto(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-[#0088CC]"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditingCand(null)}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdatingCand}
                    className="px-5 py-2.5 rounded-xl bg-[#0088CC] hover:bg-[#0077BB] text-white font-extrabold text-xs cursor-pointer transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
                  >
                    {isUpdatingCand ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Updating DB...</span>
                      </>
                    ) : (
                      <span>Save Changes</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* DELETE CANDIDATE CONFIRMATION MODAL */}
        {deletingCand && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 sm:p-8 space-y-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-600 mx-auto">
                <AlertTriangle className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-black text-slate-900">Delete Seafarer Record?</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Are you sure you want to permanently delete candidate{' '}
                  <strong className="text-slate-900">{deletingCand.full_name}</strong> (Passport:{' '}
                  <span className="font-mono text-slate-900 font-bold">{deletingCand.passport_id}</span>)?
                </p>
              </div>

              {deleteCandError && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 font-medium text-left flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{deleteCandError}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingCand(null)}
                  className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer transition-all"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleConfirmDeleteCandidate}
                  disabled={isDeletingCand}
                  className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs cursor-pointer transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isDeletingCand ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      <span>Confirm Delete</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ISSUED CERTIFICATE SUCCESS NOTIFICATION MODAL */}
        {showIssuedModal && (quickIssuedCert || issuedCert) && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 sm:p-8 space-y-6 text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto shadow-sm">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs uppercase tracking-widest inline-block">
                  Saved Live to Supabase DB
                </span>
                <h3 className="text-2xl font-black text-slate-900">Certificate Issued Successfully!</h3>
                <p className="text-xs text-slate-600">
                  Ref Code: <strong className="font-mono text-slate-900 font-bold">{(quickIssuedCert || issuedCert)?.certificate_number}</strong>
                  <br />
                  Seafarer: <strong className="text-slate-900 uppercase font-bold">{(quickIssuedCert || issuedCert)?.candidate?.full_name}</strong>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowIssuedModal(false);
                    setPreviewCert(quickIssuedCert || issuedCert);
                  }}
                  className="py-3 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all border border-slate-200"
                >
                  <Eye className="w-4 h-4 text-[#0088CC]" />
                  <span>Preview PDF</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    const certToExport = quickIssuedCert || issuedCert;
                    if (certToExport) {
                      await downloadCertificatePDF('live-certificate-export', certToExport.certificate_number);
                    }
                  }}
                  className="py-3 px-3 rounded-xl bg-[#0088CC] hover:bg-[#0077BB] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-md"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowIssuedModal(false);
                    setActiveTab('directory');
                  }}
                  className="py-3 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-md"
                >
                  <FileCheck2 className="w-4 h-4" />
                  <span>Go to Directory</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

