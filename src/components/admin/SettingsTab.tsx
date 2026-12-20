'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, Save, Upload } from 'lucide-react';
import type { GlobalSettings } from '@/lib/types';

interface SettingsTabProps {
  settings: GlobalSettings;
  onSettingsSaved: (updated: GlobalSettings) => void;
}

export function SettingsTab({ settings, onSettingsSaved }: SettingsTabProps) {
  const [form, setForm] = useState<GlobalSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<'brand' | 'founder' | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const handleImageUpload = async (
    file: File | undefined,
    folder: 'brand' | 'founder'
  ) => {
    if (!file) return;
    setStatusMsg(null);
    setUploadingField(folder);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', folder);

      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: 'err', text: data.error || 'Image upload failed.' });
        return;
      }

      if (folder === 'brand') {
        setForm((prev) => ({ ...prev, brand_logo_url: data.url }));
      } else {
        setForm((prev) => ({ ...prev, founder_image_url: data.url }));
      }
      setStatusMsg({
        type: 'ok',
        text: 'Image uploaded! Click "Save Global Settings" below to publish.',
      });
    } catch {
      setStatusMsg({ type: 'err', text: 'Upload error. Please try again.' });
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setSaving(true);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: 'err', text: data.error || 'Failed to save settings.' });
        return;
      }
      onSettingsSaved(data.settings);
      setForm(data.settings);
      setStatusMsg({ type: 'ok', text: 'Global settings saved and synced live.' });
    } catch {
      setStatusMsg({ type: 'err', text: 'Network error while saving settings.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#111315]">
            Dynamic Global Settings
          </h2>
          <p className="text-xs text-gray-500">
            Configure brand assets, YouTube placement, WhatsApp links, thank-you messages,
            revenue goal, and Admin PIN.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#991B1B] disabled:opacity-70"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save Global Settings
        </button>
      </div>

      {statusMsg && (
        <div
          className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-xs font-medium ${
            statusMsg.type === 'ok'
              ? 'border-green-200 bg-green-50 text-green-800'
              : 'border-red-200 bg-red-50 text-[#B91C1C]'
          }`}
        >
          {statusMsg.type === 'ok' && <CheckCircle2 className="h-4 w-4" />}
          {statusMsg.text}
        </div>
      )}

      {/* Brand Assets */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-[#111315]">Brand Logo</h3>
          <p className="mt-0.5 text-xs text-gray-500">
            Shown on Landing Page header, Admin Login, and Dashboard sidebar.
          </p>

          {form.brand_logo_url && (
            <div className="mt-3 flex items-center gap-3 rounded-lg bg-[#111315] p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.brand_logo_url}
                alt="Brand Logo Preview"
                className="h-12 w-12 rounded object-contain bg-white/10 p-1"
              />
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, brand_logo_url: '' }))}
                className="text-xs font-medium text-red-300 hover:underline"
              >
                Remove
              </button>
            </div>
          )}

          <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 bg-[#F4F5F7] px-3.5 py-2 text-xs font-semibold text-[#111315] hover:bg-gray-200">
            {uploadingField === 'brand' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            Upload Brand Logo
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleImageUpload(e.target.files?.[0], 'brand')}
            />
          </label>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-[#111315]">
            Founder Image (Vimal)
          </h3>
          <p className="mt-0.5 text-xs text-gray-500">
            Displayed inside the Hero Founder card on the public landing page.
          </p>

          {form.founder_image_url && (
            <div className="mt-3 flex items-center gap-3 rounded-lg bg-[#F4F5F7] p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.founder_image_url}
                alt="Founder Portrait Preview"
                className="h-14 w-14 rounded-lg object-cover"
              />
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, founder_image_url: '' }))}
                className="text-xs font-medium text-[#B91C1C] hover:underline"
              >
                Remove
              </button>
            </div>
          )}

          <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 bg-[#F4F5F7] px-3.5 py-2 text-xs font-semibold text-[#111315] hover:bg-gray-200">
            {uploadingField === 'founder' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            Upload Founder Portrait
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleImageUpload(e.target.files?.[0], 'founder')}
            />
          </label>
        </div>
      </div>

      {/* Video & Links */}
      <div className="grid gap-6 rounded-xl border border-gray-200 bg-white p-5 shadow-xs md:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-[#111315] uppercase">
            Landing Page YouTube Video URL
          </label>
          <input
            type="url"
            value={form.youtube_video_url}
            onChange={(e) =>
              setForm((p) => ({ ...p, youtube_video_url: e.target.value }))
            }
            placeholder="https://www.youtube.com/watch?v=..."
            className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#B91C1C] focus:outline-none"
          />
        </div>

        <div>
          <span className="block text-xs font-semibold text-[#111315] uppercase">
            YouTube Video Placement
          </span>
          <div className="mt-1.5 grid grid-cols-2 gap-2.5">
            {[
              { value: 'above_form' as const, label: 'Above Form' },
              { value: 'below_form' as const, label: 'Below Form' },
            ].map((pos) => (
              <button
                key={pos.value}
                type="button"
                onClick={() => setForm((p) => ({ ...p, youtube_position: pos.value }))}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                  form.youtube_position === pos.value
                    ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                    : 'border-gray-200 bg-[#F4F5F7] text-[#111315]'
                }`}
              >
                {pos.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#111315] uppercase">
            Primary WhatsApp / Call Number (10-digit)
          </label>
          <input
            type="text"
            maxLength={10}
            value={form.whatsapp_number}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                whatsapp_number: e.target.value.replace(/\D/g, '').slice(0, 10),
              }))
            }
            className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono focus:border-[#B91C1C] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#111315] uppercase">
            Hacker Hub WhatsApp Community Link
          </label>
          <input
            type="url"
            value={form.hacker_hub_link}
            onChange={(e) =>
              setForm((p) => ({ ...p, hacker_hub_link: e.target.value }))
            }
            placeholder="https://chat.whatsapp.com/..."
            className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#B91C1C] focus:outline-none"
          />
        </div>
      </div>

      {/* Thank-You Screen Messages */}
      <div className="grid gap-6 rounded-xl border border-gray-200 bg-white p-5 shadow-xs md:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-[#111315] uppercase">
            Thank-You Message (Paid Tiers: ₹499 – ₹1,00,000+)
          </label>
          <textarea
            rows={3}
            value={form.thankyou_paid_msg}
            onChange={(e) =>
              setForm((p) => ({ ...p, thankyou_paid_msg: e.target.value }))
            }
            className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#B91C1C] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#111315] uppercase">
            Thank-You Message (₹0 Limited Learning Tier)
          </label>
          <textarea
            rows={3}
            value={form.thankyou_free_msg}
            onChange={(e) =>
              setForm((p) => ({ ...p, thankyou_free_msg: e.target.value }))
            }
            className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#B91C1C] focus:outline-none"
          />
        </div>
      </div>

      {/* Target & Security */}
      <div className="grid gap-6 rounded-xl border border-gray-200 bg-white p-5 shadow-xs md:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-[#111315] uppercase">
            Monthly Revenue Target (₹)
          </label>
          <input
            type="number"
            min={0}
            value={form.monthly_target}
            onChange={(e) =>
              setForm((p) => ({ ...p, monthly_target: Number(e.target.value) || 0 }))
            }
            className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono focus:border-[#B91C1C] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#111315] uppercase">
            Admin Login PIN (4 digits)
          </label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={form.admin_pin}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                admin_pin: e.target.value.replace(/\D/g, '').slice(0, 4),
              }))
            }
            className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono tracking-widest focus:border-[#B91C1C] focus:outline-none"
          />
        </div>
      </div>
    </form>
  );
}
