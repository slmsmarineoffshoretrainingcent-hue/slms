import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { COURSES_DATA } from '@/lib/coursesData';

export interface CourseCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  display_order: number;
  is_active: boolean;
  course_count?: number;
  created_at?: string;
  updated_at?: string;
}

// Fallback categories if database table is not yet migrated
export const DEFAULT_COURSE_CATEGORIES: CourseCategory[] = [
  {
    id: 'c1111111-1111-4111-a111-111111111111',
    name: 'STCW Standard',
    slug: 'stcw-standard',
    description: 'Standard mandatory STCW convention maritime training courses.',
    display_order: 1,
    is_active: true
  },
  {
    id: 'c2222222-2222-4222-a222-222222222222',
    name: 'Survival (BST)',
    slug: 'survival-bst',
    description: 'Personal survival techniques, life raft operations, and sea survival.',
    display_order: 2,
    is_active: true
  },
  {
    id: 'c3333333-3333-4333-a333-333333333333',
    name: 'Firefighting',
    slug: 'firefighting',
    description: 'Basic and advanced fire prevention, SCBA, and live fire drills.',
    display_order: 3,
    is_active: true
  },
  {
    id: 'c4444444-4444-4444-a444-444444444444',
    name: 'First Aid & Medical',
    slug: 'first-aid-medical',
    description: 'Elementary first aid, medical first aid onboard, and CPR training.',
    display_order: 4,
    is_active: true
  },
  {
    id: 'c5555555-5555-4555-a555-555555555555',
    name: 'Maritime Security',
    slug: 'maritime-security',
    description: 'ISPS code security training, DSD, and Ship Security Officer certifications.',
    display_order: 5,
    is_active: true
  },
  {
    id: 'c6666666-6666-4666-a666-666666666666',
    name: 'Advanced Courses',
    slug: 'advanced-courses',
    description: 'Specialized bridge and engine room resource management simulator training.',
    display_order: 6,
    is_active: true
  },
  {
    id: 'c7777777-7777-4777-a777-777777777777',
    name: 'STCW Engine',
    slug: 'stcw-engine',
    description: 'Marine engineering watchkeeping and machinery operation qualifications.',
    display_order: 7,
    is_active: true
  },
  {
    id: 'c8888888-8888-4888-a888-888888888888',
    name: 'STCW Deck',
    slug: 'stcw-deck',
    description: 'Deck department navigation, seamanship, and watchkeeping qualifications.',
    display_order: 8,
    is_active: true
  },
  {
    id: 'c9999999-9999-4999-a999-999999999999',
    name: 'Offshore Survival',
    slug: 'offshore-survival',
    description: 'Offshore oil & gas safety induction and emergency response courses.',
    display_order: 9,
    is_active: true
  }
];

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'category';
}

export function isCourseInCategory(courseCatRaw: string | null | undefined, cat: { name: string; slug: string }): boolean {
  if (!courseCatRaw) return false;
  const courseCat = courseCatRaw.toLowerCase().trim();
  const catName = cat.name.toLowerCase().trim();
  const catSlug = cat.slug.toLowerCase().trim();

  if (courseCat === catName || courseCat === catSlug) return true;

  const courseCatSlug = generateSlug(courseCatRaw);
  if (courseCatSlug === catSlug || courseCatSlug === generateSlug(cat.name)) return true;

  // Additional match for legacy partial labels (e.g. 'survival' vs 'Survival (BST)')
  if (catSlug.includes(courseCatSlug) || courseCatSlug.includes(catSlug)) return true;

  return false;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const activeOnly = searchParams.get('activeOnly') === 'true' || searchParams.get('active_only') === 'true';

  try {
    const supabase = await createClient();

    // Query categories from Supabase
    let catQuery = supabase
      .from('course_categories')
      .select('*')
      .order('display_order', { ascending: true })
      .order('name', { ascending: true });

    if (activeOnly) {
      catQuery = catQuery.eq('is_active', true);
    }

    const { data: catData, error: catError } = await catQuery;

    // Query courses for live assigned course counts
    const { data: coursesData } = await supabase
      .from('courses')
      .select('id, category, course_code, title');

    const coursePool = (coursesData && coursesData.length > 0)
      ? coursesData
      : COURSES_DATA.map(c => ({ id: c.id, category: c.category, course_code: c.code, title: c.title.en }));

    // Fallback if table does not exist or errors
    if (catError || !catData || catData.length === 0) {
      if (catError) {
        console.warn('Supabase course_categories error, using default categories:', catError.message);
      }
      let fallbackList = DEFAULT_COURSE_CATEGORIES;
      if (activeOnly) {
        fallbackList = fallbackList.filter(c => c.is_active);
      }
      const withCounts = fallbackList.map(cat => ({
        ...cat,
        course_count: coursePool.filter(c => isCourseInCategory(c.category, cat)).length
      }));

      return NextResponse.json({
        success: true,
        categories: withCounts,
        fallback: true
      });
    }

    const categoriesWithCounts: CourseCategory[] = catData.map(cat => ({
      ...cat,
      display_order: cat.display_order ?? 0,
      is_active: cat.is_active ?? true,
      course_count: coursePool.filter(c => isCourseInCategory(c.category, cat)).length
    }));

    return NextResponse.json({
      success: true,
      categories: categoriesWithCounts
    });
  } catch (error: any) {
    console.warn('Exception in course-categories GET:', error?.message);
    let fallbackList = DEFAULT_COURSE_CATEGORIES;
    if (activeOnly) {
      fallbackList = fallbackList.filter(c => c.is_active);
    }
    return NextResponse.json({
      success: true,
      categories: fallbackList.map(cat => ({
        ...cat,
        course_count: 0
      })),
      fallback: true
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description = '', display_order = 0, is_active = true, slug: customSlug } = body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json(
        { success: false, error: 'Category name is required.' },
        { status: 400 }
      );
    }

    const trimmedName = name.trim();
    let slug = customSlug ? generateSlug(customSlug) : generateSlug(trimmedName);

    const supabase = await createClient();

    // Check duplicate name
    const { data: existingName } = await supabase
      .from('course_categories')
      .select('id')
      .ilike('name', trimmedName)
      .limit(1);

    if (existingName && existingName.length > 0) {
      return NextResponse.json(
        { success: false, error: `A category named "${trimmedName}" already exists.` },
        { status: 409 }
      );
    }

    // Ensure unique slug
    const { data: existingSlugs } = await supabase
      .from('course_categories')
      .select('slug')
      .like('slug', `${slug}%`);

    if (existingSlugs && existingSlugs.length > 0) {
      const slugSet = new Set(existingSlugs.map(s => s.slug));
      let candidate = slug;
      let counter = 1;
      while (slugSet.has(candidate)) {
        candidate = `${slug}-${counter}`;
        counter++;
      }
      slug = candidate;
    }

    const payload = {
      name: trimmedName,
      slug,
      description: description ? String(description).trim() : '',
      display_order: Number(display_order) || 0,
      is_active: Boolean(is_active)
    };

    const { data, error } = await supabase
      .from('course_categories')
      .insert([payload])
      .select()
      .single();

    if (error) {
      console.warn('Supabase insert category error:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      category: data,
      message: `Category "${trimmedName}" created successfully.`
    });
  } catch (error: any) {
    console.error('Exception in course-categories POST:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const body = await request.json();
    const id = searchParams.get('id') || body.id;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Category ID is required for updating.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const updatePayload: Record<string, any> = {};

    if (body.name !== undefined) {
      const trimmedName = String(body.name).trim();
      if (!trimmedName) {
        return NextResponse.json(
          { success: false, error: 'Category name cannot be empty.' },
          { status: 400 }
        );
      }

      // Check if another category has the same name
      const { data: conflict } = await supabase
        .from('course_categories')
        .select('id')
        .ilike('name', trimmedName)
        .neq('id', id)
        .limit(1);

      if (conflict && conflict.length > 0) {
        return NextResponse.json(
          { success: false, error: `Another category named "${trimmedName}" already exists.` },
          { status: 409 }
        );
      }

      updatePayload.name = trimmedName;

      // Update slug if requested or if slug field not explicitly locked
      if (body.slug) {
        updatePayload.slug = generateSlug(body.slug);
      }
    }

    if (body.description !== undefined) {
      updatePayload.description = String(body.description).trim();
    }

    if (body.display_order !== undefined) {
      updatePayload.display_order = Number(body.display_order) || 0;
    }

    if (body.is_active !== undefined) {
      updatePayload.is_active = Boolean(body.is_active);
    }

    updatePayload.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('course_categories')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.warn('Supabase update category error:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      category: data,
      message: 'Category updated successfully.'
    });
  } catch (error: any) {
    console.error('Exception in course-categories PUT:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    let id = searchParams.get('id');

    if (!id) {
      try {
        const body = await request.json();
        id = body.id;
      } catch {
        // Body parsing optional if id is in query params
      }
    }

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Category ID is required for deletion.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // 1. Fetch category details
    const { data: category, error: catError } = await supabase
      .from('course_categories')
      .select('*')
      .eq('id', id)
      .single();

    if (catError || !category) {
      return NextResponse.json(
        { success: false, error: 'Category not found or already deleted.' },
        { status: 404 }
      );
    }

    // 2. Check if any course is assigned to this category
    const { data: courses, error: courseError } = await supabase
      .from('courses')
      .select('id, course_code, title, category');

    const courseList = (courses && courses.length > 0)
      ? courses
      : COURSES_DATA.map(c => ({ id: c.id, category: c.category, course_code: c.code, title: c.title.en }));

    const assignedCourses = courseList.filter(c => isCourseInCategory(c.category, category));

    if (assignedCourses.length > 0) {
      const previewList = assignedCourses
        .slice(0, 3)
        .map(c => `"${c.course_code || c.title}"`)
        .join(', ');
      const extraCount = assignedCourses.length > 3 ? ` and ${assignedCourses.length - 3} more` : '';

      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete category "${category.name}" because ${assignedCourses.length} course(s) (${previewList}${extraCount}) are currently assigned to it. Please reassign or remove these courses first before deleting this category.`
        },
        { status: 409 }
      );
    }

    // 3. Safe to delete
    const { error: deleteError } = await supabase
      .from('course_categories')
      .delete()
      .eq('id', id);

    if (deleteError) {
      console.warn('Supabase delete category error:', deleteError);
      return NextResponse.json(
        { success: false, error: deleteError.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Category "${category.name}" was successfully deleted.`
    });
  } catch (error: any) {
    console.error('Exception in course-categories DELETE:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
