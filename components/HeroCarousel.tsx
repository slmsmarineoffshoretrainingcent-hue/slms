'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ArrowRight
} from 'lucide-react';

export interface SlideItem {
  id: string | number;
  badge?: string | null;
  title: string;
  subtitle?: string | null;
  cta_text?: string | null;
  cta_link?: string | null;
  secondary_cta_text?: string | null;
  secondary_cta_link?: string | null;
  image: string;
  alt: string;
}

// Immediate initial fallback state to ensure zero layout shift or blank screen
const DEFAULT_HERO_SLIDES: SlideItem[] = [
  {
    id: '11111111-1111-4111-a111-111111111111',
    badge: 'STCW & Offshore Certified',
    title: 'SLMS Marine & Offshore Training Center',
    subtitle: 'Premier Maritime Academy providing international standard STCW and offshore safety training courses.',
    cta_text: 'Explore Courses',
    cta_link: '/courses',
    secondary_cta_text: 'Verify Certificate',
    secondary_cta_link: '/verify',
    image: '/ctc-ship-banner.png',
    alt: 'SLMS Marine & Offshore Training Center'
  },
  {
    id: '22222222-2222-4222-a222-222222222222',
    badge: 'Advanced Simulation',
    title: 'State-of-the-Art Maritime Simulators',
    subtitle: 'Realistic bridge and engine room simulation compliant with IMO model courses.',
    cta_text: 'View Facilities',
    cta_link: '/about',
    secondary_cta_text: 'Contact Us',
    secondary_cta_link: '/contact',
    image: '/ctc-simulator-banner.png',
    alt: 'Maritime Simulators'
  },
  {
    id: '33333333-3333-4333-a333-333333333333',
    badge: 'Safety & Emergency',
    title: 'Advanced Firefighting & Safety Drills',
    subtitle: 'Hands-on live fire combat, BA compressor training, and smoke chamber simulations.',
    cta_text: 'Firefighting Courses',
    cta_link: '/courses',
    secondary_cta_text: 'Enroll Now',
    secondary_cta_link: '/courses',
    image: '/courses/stcw-firefighting.png',
    alt: 'STCW Firefighting Training'
  },
  {
    id: '44444444-4444-4444-a444-444444444444',
    badge: 'Survival at Sea',
    title: 'Personal Survival Techniques & PSCRB',
    subtitle: 'Lifeboat maneuvering, immersion suits, liferaft launching and open water rescue.',
    cta_text: 'Survival Courses',
    cta_link: '/courses',
    secondary_cta_text: 'Course Schedule',
    secondary_cta_link: '/courses',
    image: '/courses/stcw-survival.png',
    alt: 'STCW Survival Training'
  },
  {
    id: '55555555-5555-4555-a555-555555555555',
    badge: 'ISPS Code',
    title: 'Ship Security Officer (SSO) & Security Drills',
    subtitle: 'Comprehensive maritime security awareness, anti-piracy, and ship protection officer programs.',
    cta_text: 'Security Courses',
    cta_link: '/courses',
    secondary_cta_text: 'Contact Registrar',
    secondary_cta_link: '/contact',
    image: '/courses/stcw-sso.png',
    alt: 'STCW Maritime Security'
  }
];

const AUTOPLAY_DURATION = 5000;

export default function HeroCarousel() {
  const [slides, setSlides] = useState<SlideItem[]>(DEFAULT_HERO_SLIDES);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch active slides from Supabase API dynamically
  useEffect(() => {
    let isMounted = true;

    async function fetchSlides() {
      try {
        const res = await fetch('/api/hero-slides');
        if (!res.ok) return;

        const data = await res.json();
        if (data?.success && Array.isArray(data.slides) && data.slides.length > 0) {
          if (isMounted) {
            interface ApiHeroSlide {
              id: string | number;
              badge?: string | null;
              title: string;
              subtitle?: string | null;
              cta_text?: string | null;
              cta_link?: string | null;
              secondary_cta_text?: string | null;
              secondary_cta_link?: string | null;
              image_url?: string;
              image?: string;
              alt?: string;
            }

            const formattedSlides: SlideItem[] = data.slides.map((s: ApiHeroSlide) => ({
              id: s.id,
              badge: s.badge || null,
              title: s.title || 'SLMS Maritime Academy',
              subtitle: s.subtitle || null,
              cta_text: s.cta_text || null,
              cta_link: s.cta_link || '/courses',
              secondary_cta_text: s.secondary_cta_text || null,
              secondary_cta_link: s.secondary_cta_link || null,
              image: s.image_url || s.image || '/ctc-ship-banner.png',
              alt: s.title || s.alt || 'SLMS Hero Banner'
            }));

            setSlides(formattedSlides);
          }
        }
      } catch (err) {
        console.warn('HeroCarousel: unable to fetch dynamic slides, using fallback:', err);
      }
    }

    fetchSlides();

    return () => {
      isMounted = false;
    };
  }, []);

  const totalSlides = slides.length || 1;

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
    setProgress(0);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
    setProgress(0);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index % totalSlides);
    setProgress(0);
  };

  useEffect(() => {
    if (!isPlaying || totalSlides <= 1) {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      return;
    }

    const stepMs = 50;
    const increment = (stepMs / AUTOPLAY_DURATION) * 100;

    progressIntervalRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          nextSlide();
          return 0;
        }
        return prev + increment;
      });
    }, stepMs);

    return () => {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, [isPlaying, currentSlide, totalSlides]);

  return (
    <section
      className="relative w-full h-[480px] sm:h-[560px] lg:h-[620px] overflow-hidden select-none bg-slate-950 border-b border-slate-200"
      onMouseEnter={() => setIsPlaying(false)}
      onMouseLeave={() => setIsPlaying(true)}
      aria-label="Home page hero banner carousel"
    >
      {/* Background Images & Text Carousel */}
      {slides.map((slide, index) => {
        const isActive = index === currentSlide;
        const isBase64 = typeof slide.image === 'string' && (slide.image.startsWith('data:') || slide.image.startsWith('blob:'));

        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isActive
                ? 'opacity-100 z-10 pointer-events-auto'
                : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {/* Banner Background Image (supports static path and Base64 data URLs) */}
            <Image
              src={slide.image}
              alt={slide.alt}
              fill
              priority={index === 0}
              unoptimized={isBase64}
              className="object-cover object-center"
            />

            {/* Readability Gradients */}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/45 to-transparent sm:from-slate-950/80 sm:via-slate-950/40" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/20" />

            {/* Overlay Text & Call to Action Buttons */}
            <div className="absolute inset-0 z-20 flex items-center">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                <div className="max-w-xl sm:max-w-2xl lg:max-w-3xl space-y-3 sm:space-y-4">
                  {slide.badge && (
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-sky-400/40 backdrop-blur-md text-sky-300 text-xs font-bold uppercase tracking-wider shadow-lg">
                      <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
                      <span>{slide.badge}</span>
                    </div>
                  )}

                  {slide.title && (
                    <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight sm:leading-tight lg:leading-[1.15] drop-shadow-lg">
                      {slide.title}
                    </h1>
                  )}

                  {slide.subtitle && (
                    <p className="text-xs sm:text-sm lg:text-base text-slate-200 leading-relaxed max-w-xl drop-shadow line-clamp-3">
                      {slide.subtitle}
                    </p>
                  )}

                  {(slide.cta_text || slide.secondary_cta_text) && (
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      {slide.cta_text && (
                        <Link
                          href={slide.cta_link || '/courses'}
                          className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl bg-[#0088CC] hover:bg-[#0077BB] text-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-[#0088CC]/30 hover:scale-[1.02] transition-all cursor-pointer"
                        >
                          <span>{slide.cta_text}</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      )}

                      {slide.secondary_cta_text && (
                        <Link
                          href={slide.secondary_cta_link || '/verify'}
                          className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl bg-slate-900/70 hover:bg-slate-900/90 text-white font-bold text-xs sm:text-sm uppercase tracking-wider border border-white/20 backdrop-blur-md hover:scale-[1.02] transition-all cursor-pointer"
                        >
                          <span>{slide.secondary_cta_text}</span>
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Progress Bar Top Line */}
      <div className="absolute top-0 left-0 w-full h-1 bg-white/20 z-30">
        <div
          className="h-full bg-[#0088CC] transition-all duration-75 ease-linear shadow-[0_0_8px_#0088CC]"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Navigation Arrow - Left */}
      <button
        onClick={prevSlide}
        aria-label="Previous slide"
        className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-slate-900/60 hover:bg-[#0088CC] text-white backdrop-blur-md transition-all border border-white/20 hover:border-[#0088CC] hover:scale-110 shadow-xl focus:outline-none group cursor-pointer"
      >
        <ChevronLeft className="w-6 h-6 group-hover:-translate-x-0.5 transition-transform" />
      </button>

      {/* Navigation Arrow - Right */}
      <button
        onClick={nextSlide}
        aria-label="Next slide"
        className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-slate-900/60 hover:bg-[#0088CC] text-white backdrop-blur-md transition-all border border-white/20 hover:border-[#0088CC] hover:scale-110 shadow-xl focus:outline-none group cursor-pointer"
      >
        <ChevronRight className="w-6 h-6 group-hover:translate-x-0.5 transition-transform" />
      </button>

      {/* Pause/Play Autoplay Indicator Button */}
      <button
        onClick={() => setIsPlaying(!isPlaying)}
        aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
        className="absolute top-5 right-5 z-30 p-2 rounded-lg bg-slate-900/60 hover:bg-slate-800 text-slate-300 hover:text-white backdrop-blur-md transition-all border border-white/15 text-xs flex items-center gap-1.5 px-3 cursor-pointer"
      >
        {isPlaying ? (
          <Pause className="w-4 h-4 text-sky-400" />
        ) : (
          <Play className="w-4 h-4 text-emerald-400 fill-emerald-400" />
        )}
      </button>

      {/* Slide Indicators (Dots) at Bottom */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 sm:gap-3 bg-slate-900/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/15">
        {slides.map((slide, idx) => (
          <button
            key={slide.id}
            onClick={() => goToSlide(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`transition-all duration-300 rounded-full cursor-pointer ${
              idx === currentSlide
                ? 'w-8 h-2.5 bg-[#0088CC] shadow-[0_0_8px_#0088CC]'
                : 'w-2.5 h-2.5 bg-white/40 hover:bg-white/80'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
