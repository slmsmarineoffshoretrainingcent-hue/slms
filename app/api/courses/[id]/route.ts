import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    if (!id) {
      return NextResponse.json({ success: false, error: 'Course ID is required.' }, { status: 400 });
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

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Course ID is required' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Delete course record from Supabase courses table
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
      message: 'Course deleted successfully',
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
