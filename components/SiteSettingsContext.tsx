'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';

export interface SiteSettings {
  id?: number;
  company_name: string;
  short_name: string;
  top_bar_tagline: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  footer_description: string;
  logo_url?: string;
  created_at?: string;
  updated_at?: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  company_name: 'SLMS Marine & Offshore Training Center',
  short_name: 'SLMS',
  top_bar_tagline: 'SLMS Marine & Offshore Training Center',
  contact_email: 'info@slmsmarine.com',
  contact_phone: '+91 00000 00000',
  address: 'Navi Mumbai, Maharashtra, India',
  footer_description: 'Accredited Maritime & Offshore Training Institute offering STCW & specialized offshore safety certifications.',
  logo_url: '/ctc-logo.png',
};

interface SiteSettingsContextType {
  settings: SiteSettings;
  loading: boolean;
  refreshSettings: () => Promise<void>;
  updateSettings: (newSettings: Partial<SiteSettings>) => Promise<{ success: boolean; error?: string }>;
}

const SiteSettingsContext = createContext<SiteSettingsContextType>({
  settings: DEFAULT_SITE_SETTINGS,
  loading: false,
  refreshSettings: async () => {},
  updateSettings: async () => ({ success: true }),
});

export const SiteSettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchSettings = useCallback(async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();

      if (!error && data) {
        setSettings({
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
        });
        return;
      }

      // Fallback via server API route
      const res = await fetch('/api/site-settings');
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.settings) {
          setSettings(json.settings);
        }
      }
    } catch (err) {
      console.warn('Failed to load site_settings, retaining defaults:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const updateSettings = async (newSettings: Partial<SiteSettings>): Promise<{ success: boolean; error?: string }> => {
    const updated: SiteSettings = {
      ...settings,
      ...newSettings,
      id: 1,
      updated_at: new Date().toISOString(),
    };

    // Optimistically update UI
    setSettings(updated);

    try {
      // 1. Try updating via server route handler (service role privileged)
      const res = await fetch('/api/site-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.settings) {
          setSettings(json.settings);
          return { success: true };
        }
      }

      // 2. Fallback to direct client-side Supabase upsert
      const supabase = createClient();
      const { data, error } = await supabase
        .from('site_settings')
        .upsert({
          id: 1,
          company_name: updated.company_name,
          short_name: updated.short_name,
          top_bar_tagline: updated.top_bar_tagline,
          contact_email: updated.contact_email,
          contact_phone: updated.contact_phone,
          address: updated.address,
          footer_description: updated.footer_description,
          logo_url: updated.logo_url || DEFAULT_SITE_SETTINGS.logo_url,
          updated_at: updated.updated_at,
        })
        .select()
        .maybeSingle();

      if (error) {
        console.error('Failed to persist site_settings in Supabase:', error);
        return { success: false, error: error.message };
      }

      if (data) {
        setSettings(data);
      }

      return { success: true };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error updating settings';
      console.error('Error saving site_settings:', err);
      return { success: false, error: message };
    }
  };

  return (
    <SiteSettingsContext.Provider value={{ settings, loading, refreshSettings: fetchSettings, updateSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
};

export const useSiteSettings = () => useContext(SiteSettingsContext);
