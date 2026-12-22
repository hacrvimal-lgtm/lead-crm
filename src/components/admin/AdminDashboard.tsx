'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  ExternalLink,
  Kanban,
  ListChecks,
  LogOut,
  RefreshCw,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import Link from 'next/link';
import { BrandLogo } from '@/components/landing/Header';
import {
  playLeadNotificationChime,
  triggerBrowserLeadNotification,
} from '@/lib/sound';
import { getPublicSupabaseClient } from '@/lib/supabase';
import {
  DEFAULT_ADMIN_SETTINGS,
  type FormQuestion,
  type GlobalSettings,
  type Lead,
  type ReviewItem,
} from '@/lib/types';
import { FormBuilderTab } from './FormBuilderTab';
import { OverviewTab } from './OverviewTab';
import { PinLogin } from './PinLogin';
import { PipelineTab } from './PipelineTab';
import { ReviewsTab } from './ReviewsTab';
import { SettingsTab } from './SettingsTab';

type AdminTab = 'overview' | 'pipeline' | 'form_builder' | 'reviews' | 'settings';

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  initialBrandLogoUrl?: string;
  supabaseConfigured: boolean;
}

export function AdminDashboard({
  initialAuthenticated,
  initialBrandLogoUrl,
  supabaseConfigured,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [questions, setQuestions] = useState<FormQuestion[]>([]);
  const [questionsTableMissing, setQuestionsTableMissing] = useState(false);
  const [settings, setSettings] = useState<GlobalSettings>(DEFAULT_ADMIN_SETTINGS);
  const [loading, setLoading] = useState(initialAuthenticated);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notifPermission, setNotifPermission] = useState<string>('default');
  const [liveStatus, setLiveStatus] = useState<'connected' | 'demo' | 'connecting'>(
    supabaseConfigured ? 'connecting' : 'demo'
  );
  const [schemaMissing, setSchemaMissing] = useState(false);

  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifPermission(Notification.permission);
    }
  }, []);

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [leadsRes, reviewsRes, settingsRes, questionsRes] = await Promise.all([
        fetch('/api/admin/leads', { cache: 'no-store' }),
        fetch('/api/admin/reviews', { cache: 'no-store' }),
        fetch('/api/admin/settings', { cache: 'no-store' }),
        fetch('/api/admin/questions', { cache: 'no-store' }),
      ]);

      if (leadsRes.status === 401) {
        setAuthenticated(false);
        return;
      }

      const [leadsData, reviewsData, settingsData, questionsData] = await Promise.all([
        leadsRes.json(),
        reviewsRes.json(),
        settingsRes.json(),
        questionsRes.json(),
      ]);

      if (leadsData.leads) setLeads(leadsData.leads);
      setSchemaMissing(Boolean(leadsData.schemaMissing));
      if (reviewsData.reviews) setReviews(reviewsData.reviews);
      if (settingsData.settings) setSettings(settingsData.settings);
      if (questionsData.questions) setQuestions(questionsData.questions);
      setQuestionsTableMissing(Boolean(questionsData.tableMissing));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      loadAllAdminData();
    }
  }, [authenticated, loadAllAdminData]);

  // Supabase Realtime subscription on `leads` (INSERT & UPDATE)
  useEffect(() => {
    if (!authenticated || !supabaseConfigured) return;

    const supabase = getPublicSupabaseClient();
    if (!supabase) return;

    const channel = supabase
      .channel('ev-leads-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'leads' },
        (payload) => {
          const newLead = payload.new as Lead;
          setLeads((prev) => {
            if (prev.some((item) => item.id === newLead.id)) return prev;
            return [{ ...newLead, paid_amount: Number(newLead.paid_amount ?? 0) }, ...prev];
          });

          if (soundEnabledRef.current) {
            playLeadNotificationChime();
          }
          triggerBrowserLeadNotification(
            newLead.name,
            newLead.lead_tag,
            newLead.budget_tier
          );
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'leads' },
        (payload) => {
          const updatedLead = payload.new as Lead;
          setLeads((prev) =>
            prev.map((item) =>
              item.id === updatedLead.id
                ? { ...updatedLead, paid_amount: Number(updatedLead.paid_amount ?? 0) }
                : item
            )
          );
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'leads' },
        (payload) => {
          const deletedId = (payload.old as { id?: string })?.id;
          if (deletedId) {
            setLeads((prev) => prev.filter((item) => item.id !== deletedId));
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setLiveStatus('connected');
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setLiveStatus('connecting');
        }
      });

    return () => {
      supabase.removeChannel(channel).catch(() => {});
    };
  }, [authenticated, supabaseConfigured]);

  const requestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      playLeadNotificationChime();
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/session', { method: 'DELETE' });
    setAuthenticated(false);
  };

  if (!authenticated) {
    return (
      <PinLogin
        brandLogoUrl={settings.brand_logo_url || initialBrandLogoUrl}
        onSuccess={() => setAuthenticated(true)}
      />
    );
  }

  const navItems: { id: AdminTab; label: string; icon: typeof BarChart3 }[] = [
    { id: 'overview', label: 'Overview & Target', icon: BarChart3 },
    { id: 'pipeline', label: 'Lead Pipeline', icon: Kanban },
    { id: 'form_builder', label: 'Form Builder', icon: ListChecks },
    { id: 'reviews', label: 'Trust Proof & Reviews', icon: Award },
    { id: 'settings', label: 'Global Settings', icon: Settings },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F5F7] md:flex-row">
      {/* Dark Charcoal Sidebar */}
      <aside className="w-full shrink-0 border-b border-[#1E2226] bg-[#111315] text-white md:w-64 md:border-r md:border-b-0">
        <div className="flex items-center justify-between border-b border-[#1E2226] px-5 py-4">
          <BrandLogo
            logoUrl={settings.brand_logo_url || initialBrandLogoUrl}
            size="sm"
            darkSurface
          />
          <button
            type="button"
            onClick={handleLogout}
            title="Lock Admin CRM"
            className="rounded-md p-1.5 text-gray-400 hover:bg-[#1E2226] hover:text-white md:hidden"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 md:flex-col">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-xs font-semibold transition md:w-full md:text-sm ${
                  active
                    ? 'bg-[#B91C1C] text-white'
                    : 'text-gray-300 hover:bg-[#1E2226] hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden border-t border-[#1E2226] p-4 md:mt-auto md:block">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between rounded-lg border border-[#1E2226] bg-[#1E2226] px-3 py-2 text-xs font-medium text-gray-200 hover:border-gray-600"
          >
            <span>Open Public Landing</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-[#1E2226] px-3 py-2 text-xs font-medium text-gray-400 hover:bg-[#1E2226] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Lock Dashboard
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1">
        {/* Top Utility Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                liveStatus === 'connected'
                  ? 'bg-green-50 text-green-700'
                  : liveStatus === 'demo'
                  ? 'bg-amber-50 text-amber-800'
                  : 'bg-[#F4F5F7] text-gray-600'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  liveStatus === 'connected'
                    ? 'bg-green-600'
                    : liveStatus === 'demo'
                    ? 'bg-amber-500'
                    : 'bg-gray-400'
                }`}
              />
              {liveStatus === 'connected'
                ? 'Realtime Live Sync Active'
                : liveStatus === 'demo'
                ? 'Local Demo Mode (Configure .env.local for Supabase)'
                : 'Connecting Realtime...'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {notifPermission !== 'granted' && (
              <button
                type="button"
                onClick={requestNotifications}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#111315] hover:bg-[#F4F5F7]"
              >
                <Bell className="h-3.5 w-3.5 text-[#B91C1C]" />
                Enable Browser Alerts
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playLeadNotificationChime();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#111315] hover:bg-[#F4F5F7]"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[#B91C1C]" />
                  Sound On
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-gray-400" />
                  Sound Muted
                </>
              )}
            </button>

            <button
              type="button"
              onClick={loadAllAdminData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#111315] hover:bg-[#F4F5F7]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl p-4 sm:p-6">
          {schemaMissing && (
            <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 sm:text-sm">
              <strong className="font-bold">Supabase Tables Not Initialized Yet:</strong>{' '}
              Run <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">supabase/schema.sql</code> in your Supabase{' '}
              <strong>SQL Editor → New Query</strong> to create <code className="font-mono">leads</code>,{' '}
              <code className="font-mono">settings</code>, <code className="font-mono">reviews</code>, and the{' '}
              <code className="font-mono">assets</code> bucket, then click Refresh.
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewTab leads={leads} settings={settings} />
          )}

          {activeTab === 'pipeline' && (
            <PipelineTab
              leads={leads}
              onLeadUpdated={(updated) =>
                setLeads((prev) =>
                  prev.map((l) => (l.id === updated.id ? updated : l))
                )
              }
              onLeadDeleted={(id) =>
                setLeads((prev) => prev.filter((l) => l.id !== id))
              }
            />
          )}

          {activeTab === 'form_builder' && (
            <FormBuilderTab
              questions={questions}
              tableMissing={questionsTableMissing}
              onQuestionsChanged={setQuestions}
            />
          )}

          {activeTab === 'reviews' && (
            <ReviewsTab reviews={reviews} onReviewsChanged={setReviews} />
          )}

          {activeTab === 'settings' && (
            <SettingsTab settings={settings} onSettingsSaved={setSettings} />
          )}
        </main>
      </div>
    </div>
  );
}
