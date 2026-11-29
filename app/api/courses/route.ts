import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { COURSES_DATA } from '@/lib/coursesData';

function getFallbackCourses(activeOnly: boolean, featuredOnly: boolean) {
  let list = COURSES_DATA.map((c) => ({
    id: c.id,
    course_code: c.code,
    title: c.title.en,
    category: c.category,
    description: c.description.en,
    stcw_ref: c.stcwRef || 'STCW Reg. VI/1',
    duration_hours: c.durationHours || 16,
    icon_name: c.icon || 'Anchor',
    image_url: c.image || '/courses/stcw-survival.png',
    is_featured: c.is_featured ?? true,
    display_order: c.display_order ?? 0,
    syllabus: c.syllabus || [],
    eligibility: c.eligibility || c.prerequisites.en || 'Valid Medical Fitness Certificate & Seafarer ID',
    is_active: c.is_active ?? true,
    created_at: new Date().toISOString()
  }));

  if (activeOnly) {
    list = list.filter((c) => c.is_active !== false);
  }
  if (featuredOnly) {
    list = list.filter((c) => c.is_featured === true);
  }

  return list.sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const activeOnly = searchParams.get('activeOnly') === 'true' || searchParams.get('active_only') === 'true';
  const featuredOnly = searchParams.get('featuredOnly') === 'true' || searchParams.get('featured_only') === 'true';

  try {
    const supabase = await createClient();
    let query = supabase
      .from('courses')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (activeOnly) {
      query = query.eq('is_active', true);
    }
    if (featuredOnly) {
      query = query.eq('is_featured', true);
    }

    const { data, error } = await query;

    if (error || !data || data.length === 0) {
      if (error) {
        console.warn('Supabase fetch courses error, falling back to COURSES_DATA:', error.message);
      }
      return NextResponse.json({
        success: true,
        courses: getFallbackCourses(activeOnly, featuredOnly),
        fallback: true
      });
    }

    // Standardize courses and ensure defaults for null fields
    const courses = data.map((course) => ({
      ...course,
      stcw_ref: course.stcw_ref || 'STCW Reg. VI/1',
      duration_hours: course.duration_hours ?? 16,
      icon_name: course.icon_name || 'Anchor',
      image_url: course.image_url || '/courses/stcw-survival.png',
      is_featured: course.is_featured ?? true,
      display_order: course.display_order ?? 0,
      syllabus: Array.isArray(course.syllabus) ? course.syllabus : [],
      eligibility: course.eligibility || 'Valid Medical Fitness Certificate & Seafarer ID',
      is_active: course.is_active ?? true
    }));

    return NextResponse.json({ success: true, courses });
  } catch (error: any) {
    console.warn('Exception fetching courses in API route, falling back to COURSES_DATA:', error?.message);
    return NextResponse.json({
      success: true,
      courses: getFallbackCourses(activeOnly, featuredOnly),
      fallback: true
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      course_code,
      title,
      category = 'STCW',
      description = '',
      stcw_ref = 'STCW Reg. VI/1',
      duration_hours = 16,
      icon_name = 'Anchor',
      image_url = '/courses/stcw-survival.png',
      is_featured = true,
      display_order = 0,
      syllabus = [],
      eligibility = 'Valid Medical Fitness Certificate & Seafarer ID',
      is_active = true
    } = body;

    if (!course_code?.trim() || !title?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Course code and title are required.' },
        { status: 400 }
      );
    }

    const parsedSyllabus = Array.isArray(syllabus)
      ? syllabus
      : typeof syllabus === 'string'
      ? syllabus.split('\n').map((s: string) => s.trim()).filter(Boolean)
      : [];

    const coursePayload = {
      course_code: course_code.trim(),
      title: title.trim(),
      category: category.trim() || 'STCW',
      description: description.trim(),
      stcw_ref: stcw_ref.trim() || 'STCW Reg. VI/1',
      duration_hours: Number(duration_hours) || 16,
      icon_name: icon_name.trim() || 'Anchor',
      image_url: image_url.trim() || '/courses/stcw-survival.png',
      is_featured: Boolean(is_featured),
      display_order: Number(display_order) || 0,
      syllabus: parsedSyllabus,
      eligibility: eligibility.trim() || 'Valid Medical Fitness Certificate & Seafarer ID',
      is_active: Boolean(is_active)
    };

    const supabase = await createClient();
    const { data, error } = await supabase
      .from('courses')
      .insert([coursePayload])
      .select()
      .single();

    if (error) {
      console.warn('Supabase insert course error:', error);
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, course: data });
  } catch (error: any) {
    console.error('Error creating course in API route:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const body = await request.json();
    const id = searchParams.get('id') || body.id;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Course ID is required.' },
        { status: 400 }
      );
    }

    const updatePayload: Record<string, any> = {};
    if (body.course_code !== undefined) updatePayload.course_code = body.course_code.trim();
    if (body.title !== undefined) updatePayload.title = body.title.trim();
    if (body.category !== undefined) updatePayload.category = body.category.trim();
    if (body.description !== undefined) updatePayload.description = body.description.trim();
    if (body.stcw_ref !== undefined) updatePayload.stcw_ref = body.stcw_ref.trim();
    if (body.duration_hours !== undefined) updatePayload.duration_hours = Number(body.duration_hours) || 16;
    if (body.icon_name !== undefined) updatePayload.icon_name = body.icon_name.trim();
    if (body.image_url !== undefined) updatePayload.image_url = body.image_url.trim();
    if (body.is_featured !== undefined) updatePayload.is_featured = Boolean(body.is_featured);
    if (body.display_order !== undefined) updatePayload.display_order = Number(body.display_order) || 0;
    if (body.eligibility !== undefined) updatePayload.eligibility = body.eligibility.trim();
    if (body.is_active !== undefined) updatePayload.is_active = Boolean(body.is_active);

    if (body.syllabus !== undefined) {
      updatePayload.syllabus = Array.isArray(body.syllabus)
        ? body.syllabus
        : typeof body.syllabus === 'string'
        ? body.syllabus.split('\n').map((s: string) => s.trim()).filter(Boolean)
        : [];
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from('courses')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.warn('Supabase update course error:', error);
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, course: data });
  } catch (error: any) {
    console.error('Error updating course in API route:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    let id = searchParams.get('id');

    if (!id) {
      try {
        const body = await request.json();
        id = body?.id;
      } catch {
        // no body
      }
    }

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Course ID is required.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { error } = await supabase
      .from('courses')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Supabase Delete Error:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Course deleted successfully'
    });
  } catch (err: any) {
    console.error('Error deleting course:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
