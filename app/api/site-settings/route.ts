import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { DEFAULT_SITE_SETTINGS } from '@/components/SiteSettingsContext';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (error) {
      console.warn('GET /api/site-settings supabase warning:', error.message);
      return NextResponse.json({ success: true, settings: DEFAULT_SITE_SETTINGS });
    }

    if (!data) {
      return NextResponse.json({ success: true, settings: DEFAULT_SITE_SETTINGS });
    }

    return NextResponse.json({
      success: true,
      settings: {
        id: data.id ?? 1,
        company_name: data.company_name || DEFAULT_SITE_SETTINGS.company_name,
        short_name: data.short_name || DEFAULT_SITE_SETTINGS.short_name,
        top_bar_tagline: data.top_bar_tagline || DEFAULT_SITE_SETTINGS.top_bar_tagline,
        contact_email: data.contact_email || DEFAULT_SITE_SETTINGS.contact_email,
        contact_phone: data.contact_phone || DEFAULT_SITE_SETTINGS.contact_phone,
        address: data.address || DEFAULT_SITE_SETTINGS.address,
        footer_description: data.footer_description || DEFAULT_SITE_SETTINGS.footer_description,
        logo_url: data.logo_url || DEFAULT_SITE_SETTINGS.logo_url,
        created_at: data.created_at,
        updated_at: data.updated_at,
      }
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown server error';
    console.error('GET /api/site-settings error:', message);
    return NextResponse.json({ success: true, settings: DEFAULT_SITE_SETTINGS });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = await createClient();

    const payload = {
      id: 1,
      company_name: body.company_name || DEFAULT_SITE_SETTINGS.company_name,
      short_name: body.short_name || DEFAULT_SITE_SETTINGS.short_name,
      top_bar_tagline: body.top_bar_tagline || DEFAULT_SITE_SETTINGS.top_bar_tagline,
      contact_email: body.contact_email || DEFAULT_SITE_SETTINGS.contact_email,
      contact_phone: body.contact_phone || DEFAULT_SITE_SETTINGS.contact_phone,
      address: body.address || DEFAULT_SITE_SETTINGS.address,
      footer_description: body.footer_description || DEFAULT_SITE_SETTINGS.footer_description,
      logo_url: body.logo_url || DEFAULT_SITE_SETTINGS.logo_url,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('site_settings')
      .upsert(payload)
      .select()
      .maybeSingle();

    if (error) {
      console.error('POST /api/site-settings error:', error.message);
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      settings: data || payload,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update settings';
    console.error('POST /api/site-settings error:', message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  return POST(req);
}
