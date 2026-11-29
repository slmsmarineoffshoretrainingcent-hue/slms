import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export interface HeroSlide {
  id: string;
  badge?: string | null;
  title: string;
  subtitle?: string | null;
  cta_text?: string | null;
  cta_link?: string | null;
  secondary_cta_text?: string | null;
  secondary_cta_link?: string | null;
  image_url: string;
  display_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

// Fallback seed slides matching HeroCarousel.tsx
export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: '11111111-1111-4111-a111-111111111111',
    badge: 'STCW & Offshore Certified',
    title: 'SLMS Marine & Offshore Training Center',
    subtitle: 'Premier Maritime Academy providing international standard STCW and offshore safety training courses.',
    cta_text: 'Explore Courses',
    cta_link: '/courses',
    secondary_cta_text: 'Verify Certificate',
    secondary_cta_link: '/verify',
    image_url: '/ctc-ship-banner.png',
    display_order: 1,
    is_active: true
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
    image_url: '/ctc-simulator-banner.png',
    display_order: 2,
    is_active: true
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
    image_url: '/courses/stcw-firefighting.png',
    display_order: 3,
    is_active: true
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
    image_url: '/courses/stcw-survival.png',
    display_order: 4,
    is_active: true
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
    image_url: '/courses/stcw-sso.png',
    display_order: 5,
    is_active: true
  }
];

/**
 * GET /api/hero-slides
 * Query params:
 *   ?all=true -> returns all slides (for Admin portal)
 *   default   -> returns only active slides ordered by display_order ASC
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const includeAll = searchParams.get('all') === 'true';

    const supabase = await createClient();
    let query = supabase
      .from('hero_slides')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (!includeAll) {
      query = query.eq('is_active', true);
    }

    const { data, error } = await query;

    if (error) {
      console.warn('GET /api/hero-slides database warning:', error.message);
      // Gracefully fall back to default slides so the carousel never breaks
      const fallback = includeAll
        ? DEFAULT_HERO_SLIDES
        : DEFAULT_HERO_SLIDES.filter(s => s.is_active);
      return NextResponse.json({ success: true, slides: fallback, isFallback: true });
    }

    if (!data || data.length === 0) {
      // If table is empty, return default slides
      const fallback = includeAll
        ? DEFAULT_HERO_SLIDES
        : DEFAULT_HERO_SLIDES.filter(s => s.is_active);
      return NextResponse.json({ success: true, slides: fallback, isFallback: true });
    }

    return NextResponse.json({ success: true, slides: data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown server error';
    console.error('GET /api/hero-slides error:', message);
    return NextResponse.json({ success: true, slides: DEFAULT_HERO_SLIDES, isFallback: true });
  }
}

/**
 * POST /api/hero-slides
 * Create a new hero slide
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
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
    } = body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return NextResponse.json(
        { success: false, error: 'Slide title is required.' },
        { status: 400 }
      );
    }

    if (!image_url || typeof image_url !== 'string' || !image_url.trim()) {
      return NextResponse.json(
        { success: false, error: 'Slide image (static path or Base64 data URL) is required.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Determine display order if not specified
    let orderNum = typeof display_order === 'number' ? display_order : 0;
    if (typeof display_order !== 'number') {
      const { data: maxOrderData } = await supabase
        .from('hero_slides')
        .select('display_order')
        .order('display_order', { ascending: false })
        .limit(1)
        .maybeSingle();

      orderNum = maxOrderData?.display_order ? maxOrderData.display_order + 1 : 1;
    }

    const newSlidePayload = {
      badge: badge?.trim() || null,
      title: title.trim(),
      subtitle: subtitle?.trim() || null,
      cta_text: cta_text !== undefined ? cta_text : 'Explore Courses',
      cta_link: cta_link !== undefined ? cta_link : '/courses',
      secondary_cta_text: secondary_cta_text?.trim() || null,
      secondary_cta_link: secondary_cta_link?.trim() || null,
      image_url: image_url.trim(),
      display_order: orderNum,
      is_active: is_active !== undefined ? Boolean(is_active) : true,
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('hero_slides')
      .insert([newSlidePayload])
      .select()
      .single();

    if (error) {
      console.error('POST /api/hero-slides database error:', error.message);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, slide: data }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create slide';
    console.error('POST /api/hero-slides error:', message);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/hero-slides
 * Update an existing slide or batch reorder
 */
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = await createClient();

    // Batch reorder support: { reorder: [{ id: string, display_order: number }] }
    if (Array.isArray(body.reorder)) {
      const reorderList = body.reorder as { id: string; display_order: number }[];
      for (const item of reorderList) {
        if (item.id && typeof item.display_order === 'number') {
          await supabase
            .from('hero_slides')
            .update({ display_order: item.display_order, updated_at: new Date().toISOString() })
            .eq('id', item.id);
        }
      }
      return NextResponse.json({ success: true, message: 'Slides reordered successfully.' });
    }

    const {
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
    } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Slide ID is required for update.' },
        { status: 400 }
      );
    }

    const updatePayload: Record<string, unknown> = {
      updated_at: new Date().toISOString()
    };

    if (badge !== undefined) updatePayload.badge = badge ? badge.trim() : null;
    if (title !== undefined) {
      if (!title.trim()) {
        return NextResponse.json(
          { success: false, error: 'Title cannot be empty.' },
          { status: 400 }
        );
      }
      updatePayload.title = title.trim();
    }
    if (subtitle !== undefined) updatePayload.subtitle = subtitle ? subtitle.trim() : null;
    if (cta_text !== undefined) updatePayload.cta_text = cta_text ? cta_text.trim() : null;
    if (cta_link !== undefined) updatePayload.cta_link = cta_link ? cta_link.trim() : null;
    if (secondary_cta_text !== undefined) updatePayload.secondary_cta_text = secondary_cta_text ? secondary_cta_text.trim() : null;
    if (secondary_cta_link !== undefined) updatePayload.secondary_cta_link = secondary_cta_link ? secondary_cta_link.trim() : null;
    if (image_url !== undefined) {
      if (!image_url.trim()) {
        return NextResponse.json(
          { success: false, error: 'Image URL cannot be empty.' },
          { status: 400 }
        );
      }
      updatePayload.image_url = image_url.trim();
    }
    if (typeof display_order === 'number') updatePayload.display_order = display_order;
    if (typeof is_active === 'boolean') updatePayload.is_active = is_active;

    const { data, error } = await supabase
      .from('hero_slides')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('PUT /api/hero-slides database error:', error.message);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, slide: data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update slide';
    console.error('PUT /api/hero-slides error:', message);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/hero-slides
 * Delete a slide by ID (query param ?id=... or JSON body { id: '...' })
 */
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    let id = searchParams.get('id');

    if (!id) {
      try {
        const body = await req.json();
        id = body?.id;
      } catch {
        // Body parsing may fail if no body provided
      }
    }

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Slide ID is required for deletion.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { error } = await supabase
      .from('hero_slides')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('DELETE /api/hero-slides database error:', error.message);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, message: 'Slide deleted successfully.', deletedId: id });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to delete slide';
    console.error('DELETE /api/hero-slides error:', message);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
