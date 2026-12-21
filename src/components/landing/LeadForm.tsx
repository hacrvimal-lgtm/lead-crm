'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  Compass,
  ExternalLink,
  GraduationCap,
  Laptop,
  Loader2,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import {
  DEFAULT_FORM_QUESTIONS,
  type FormQuestion,
} from '@/lib/types';

interface ThankYouResult {
  isPaid: boolean;
  thankYouMessage: string;
  whatsappUrl: string | null;
  hackerHubLink: string | null;
}

interface LeadFormProps {
  initialQuestions?: FormQuestion[];
}

const OPTION_ICONS: Record<string, typeof GraduationCap> = {
  'College Student': GraduationCap,
  Fresher: UserCheck,
  'Working Professional': Briefcase,
  'Business Owner': Building2,
  'Just Exploring': Compass,
  'Career/Job in Cyber Security': Briefcase,
  'Practical Hacking & Bug Bounty': Terminal,
  'Company Security Check': ShieldAlert,
  'Limited Basics Learning': BookOpen,
};

const TIMELINE_ICONS = [Zap, CalendarClock, Compass];

export function LeadForm({ initialQuestions }: LeadFormProps) {
  const questions = useMemo(() => {
    const source =
      initialQuestions && initialQuestions.length > 0
        ? initialQuestions
        : DEFAULT_FORM_QUESTIONS;
    return [...source]
      .filter((q) => q.status === 'published')
      .sort((a, b) => a.step_number - b.step_number || a.sort_order - b.sort_order);
  }, [initialQuestions]);

  // Group questions by step_number dynamically
  const steps = useMemo(() => {
    const map = new Map<number, FormQuestion[]>();
    for (const q of questions) {
      const list = map.get(q.step_number) ?? [];
      list.push(q);
      map.set(q.step_number, list);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a - b)
      .map(([, items]) => items);
  }, [questions]);

  const totalSteps = Math.max(1, steps.length);

  const [isOpen, setIsOpen] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({});
  const [hoveredBudgetIdx, setHoveredBudgetIdx] = useState<number | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [thankYou, setThankYou] = useState<ThankYouResult | null>(null);

  useEffect(() => {
    const handleOpen = () => {
      setError('');
      setIsOpen(true);
    };
    window.addEventListener('ev-open-lead-popup', handleOpen);
    return () => window.removeEventListener('ev-open-lead-popup', handleOpen);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const setFieldValue = (key: string, val: string) => {
    setError('');
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  const normalizePhone = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
    if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
    return digits;
  };

  const validateQuestions = (qs: FormQuestion[]): string | null => {
    for (const q of qs) {
      const raw = (values[q.field_key] || '').trim();
      if (q.input_type === 'phone') {
        const normalized = normalizePhone(raw);
        if (q.is_required && !/^[0-9]{10}$/.test(normalized)) {
          return 'Please enter a valid 10-digit WhatsApp / phone number.';
        }
        continue;
      }
      if (q.is_required && !raw) {
        return `Please answer: ${q.question_text}`;
      }
      if (q.input_type === 'text' && q.is_required && raw.length < 2) {
        return `Please enter a valid ${q.question_text.toLowerCase()}.`;
      }
    }
    return null;
  };

  const currentStepQuestions = steps[stepIdx] ?? [];

  const goNextStep = () => {
    const err = validateQuestions(currentStepQuestions);
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setStepIdx((prev) => Math.min(totalSteps - 1, prev + 1));
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const err = validateQuestions(currentStepQuestions);
    if (err) {
      setError(err);
      return;
    }

    const coreKeys = new Set([
      'name',
      'phone',
      'city',
      'status_role',
      'goal',
      'budget_tier',
      'timeline',
      'has_laptop',
    ]);
    const customAnswers: Record<string, string> = {};
    for (const [k, v] of Object.entries(values)) {
      if (!coreKeys.has(k) && v.trim()) {
        customAnswers[k] = v.trim();
      }
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: (values.name || '').trim(),
          phone: normalizePhone(values.phone || ''),
          city: (values.city || '').trim(),
          status_role: (values.status_role || '').trim(),
          goal: (values.goal || '').trim(),
          budget_tier: (values.budget_tier || '').trim(),
          timeline: (values.timeline || '').trim(),
          has_laptop: values.has_laptop === 'true',
          custom_answers: customAnswers,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Submission failed. Please try again.');
        return;
      }

      setThankYou({
        isPaid: Boolean(data.isPaid),
        thankYouMessage: data.thankYouMessage,
        whatsappUrl: data.whatsappUrl,
        hackerHubLink: data.hackerHubLink,
      });
    } catch {
      setError('Network error while submitting. Please check your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const progressPercent = Math.round(((stepIdx + 1) / totalSteps) * 100);
  const displayName = (values.name || '').trim();

  const renderQuestion = (q: FormQuestion, compact: boolean) => {
    const val = values[q.field_key] || '';

    if (q.input_type === 'text') {
      return (
        <div key={q.id}>
          <label
            htmlFor={`q-${q.id}`}
            className={`block ${
              compact
                ? 'text-xs font-semibold text-[#111315] uppercase'
                : 'text-lg font-bold text-[#111315]'
            }`}
          >
            {q.question_text}
            {q.is_required && ' *'}
          </label>
          {!compact && q.helper_text && (
            <p className="mt-1 text-xs text-gray-500">{q.helper_text}</p>
          )}
          <input
            id={`q-${q.id}`}
            type="text"
            value={val}
            onChange={(e) => setFieldValue(q.field_key, e.target.value)}
            placeholder={q.helper_text || 'Type your answer...'}
            className={`${
              compact ? 'mt-1 py-2.5 text-sm' : 'mt-2 py-3 text-base'
            } w-full rounded-lg border border-gray-300 bg-white px-3.5 text-[#111315] placeholder:text-gray-400 focus:border-[#B91C1C] focus:ring-1 focus:ring-[#B91C1C] focus:outline-none`}
          />
        </div>
      );
    }

    if (q.input_type === 'phone') {
      return (
        <div key={q.id}>
          <label
            htmlFor={`q-${q.id}`}
            className={`block ${
              compact
                ? 'text-xs font-semibold text-[#111315] uppercase'
                : 'text-lg font-bold text-[#111315]'
            }`}
          >
            {q.question_text}
            {q.is_required && ' *'}
          </label>
          <div
            className={`${
              compact ? 'mt-1' : 'mt-2'
            } flex rounded-lg border border-gray-300 bg-white focus-within:border-[#B91C1C] focus-within:ring-1 focus-within:ring-[#B91C1C]`}
          >
            <span className="inline-flex items-center border-r border-gray-200 bg-[#F4F5F7] px-2.5 text-xs font-semibold text-gray-600">
              +91
            </span>
            <input
              id={`q-${q.id}`}
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={val}
              onChange={(e) =>
                setFieldValue(q.field_key, e.target.value.replace(/\D/g, '').slice(0, 10))
              }
              placeholder="9876543210"
              className="w-full rounded-r-lg px-3 py-2.5 text-sm text-[#111315] placeholder:text-gray-400 focus:outline-none"
            />
          </div>
        </div>
      );
    }

    if (q.input_type === 'budget_graph') {
      const opts = q.options;
      const selectedIdx = opts.findIndex((o) => o.value === val);
      const activeIdx = hoveredBudgetIdx !== null ? hoveredBudgetIdx : selectedIdx;

      return (
        <div key={q.id} className="space-y-4">
          <div>
            <h3 className="text-lg font-bold text-[#111315]">{q.question_text}</h3>
            {q.helper_text && (
              <p className="mt-0.5 text-xs text-gray-500">{q.helper_text}</p>
            )}
          </div>

          <div className="rounded-xl border border-[#1E2226] bg-[#111315] p-4 text-white">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-gray-400 uppercase">
                <BarChart3 className="h-3.5 w-3.5 text-[#B91C1C]" />
                Investment Scale
              </span>
              <span className="rounded bg-[#1E2226] px-2.5 py-1 text-xs font-bold text-white">
                {activeIdx >= 0 ? opts[activeIdx].label : 'Tap a bar'}
              </span>
            </div>

            <div
              style={{
                gridTemplateColumns: `repeat(${Math.max(1, opts.length)}, minmax(0, 1fr))`,
              }}
              className="relative grid h-32 items-end gap-2.5 border-b border-white/10 px-1 pt-4 pb-2"
            >
              <div className="pointer-events-none absolute inset-x-0 top-4 border-t border-dashed border-white/10" />
              <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-white/10" />

              {opts.map((opt, idx) => {
                const isSelected = val === opt.value;
                const isFilled = activeIdx >= 0 && idx <= activeIdx;
                const heightPct = Math.max(
                  20,
                  Math.round(((idx + 1) / Math.max(1, opts.length)) * 100)
                );

                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-label={`Select ${opt.label}`}
                    onMouseEnter={() => setHoveredBudgetIdx(idx)}
                    onMouseLeave={() => setHoveredBudgetIdx(null)}
                    onClick={() => setFieldValue(q.field_key, opt.value)}
                    className="group relative flex h-full flex-col items-center justify-end focus:outline-none"
                  >
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-md border transition-all duration-200 ${
                        isSelected
                          ? 'border-red-300 bg-[#B91C1C] shadow-[0_0_16px_rgba(185,28,28,0.55)]'
                          : isFilled
                          ? 'border-red-400/50 bg-[#B91C1C]/70'
                          : 'border-white/10 bg-[#1E2226] group-hover:border-red-400/40 group-hover:bg-[#B91C1C]/40'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div
              style={{
                gridTemplateColumns: `repeat(${Math.max(1, opts.length)}, minmax(0, 1fr))`,
              }}
              className="mt-2 grid gap-2.5 text-center"
            >
              {opts.map((opt, idx) => {
                const isSelected = val === opt.value;
                const isActive = activeIdx === idx;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFieldValue(q.field_key, opt.value)}
                    className={`truncate rounded py-0.5 text-[11px] font-bold transition ${
                      isSelected
                        ? 'text-red-400'
                        : isActive
                        ? 'text-white'
                        : 'text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    {opt.shortLabel || opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            {opts.map((opt, idx) => {
              const selected = val === opt.value;
              const fillPct =
                opt.meterPct ??
                Math.round(((idx + 1) / Math.max(1, opts.length)) * 100);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onMouseEnter={() => setHoveredBudgetIdx(idx)}
                  onMouseLeave={() => setHoveredBudgetIdx(null)}
                  onClick={() => setFieldValue(q.field_key, opt.value)}
                  className={`relative w-full overflow-hidden rounded-lg border px-4 py-2.5 text-left transition active:scale-[0.99] ${
                    selected
                      ? 'border-[#B91C1C] bg-white ring-1 ring-[#B91C1C]'
                      : 'border-gray-200 bg-[#F4F5F7] hover:border-gray-400 hover:bg-white'
                  }`}
                >
                  <span
                    style={{ width: `${fillPct}%` }}
                    className={`pointer-events-none absolute inset-y-0 left-0 transition-all duration-300 ${
                      selected ? 'bg-[#B91C1C]/12' : 'bg-gray-300/30'
                    }`}
                  />
                  <span className="relative flex items-center justify-between text-xs font-bold text-[#111315] sm:text-sm">
                    <span>{opt.label}</span>
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                          : 'border-gray-300 bg-white text-transparent'
                      }`}
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (q.input_type === 'timeline_meter') {
      return (
        <div key={q.id} className="space-y-3">
          <div>
            <h3 className="text-lg font-bold text-[#111315]">{q.question_text}</h3>
            {q.helper_text && (
              <p className="mt-0.5 text-xs text-gray-500">{q.helper_text}</p>
            )}
          </div>
          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const selected = val === opt.value;
              const Icon = TIMELINE_ICONS[idx % TIMELINE_ICONS.length];
              const meterPct = opt.meterPct ?? 50;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFieldValue(q.field_key, opt.value)}
                  className={`relative w-full overflow-hidden rounded-lg border px-4 py-3.5 text-left transition active:scale-[0.99] ${
                    selected
                      ? 'border-[#B91C1C] bg-[#B91C1C] text-white shadow-sm'
                      : 'border-gray-200 bg-[#F4F5F7] text-[#111315] hover:border-gray-400 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-3 text-sm font-semibold">
                      <Icon
                        className={`h-4 w-4 ${
                          selected ? 'text-white' : 'text-[#B91C1C]'
                        }`}
                      />
                      {opt.label}
                    </span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        selected
                          ? 'border-white bg-white text-[#B91C1C]'
                          : 'border-gray-300 bg-white text-transparent'
                      }`}
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  </div>
                  <div
                    className={`mt-2.5 h-1.5 w-full overflow-hidden rounded-full ${
                      selected ? 'bg-white/25' : 'bg-gray-200'
                    }`}
                  >
                    <div
                      style={{ width: `${meterPct}%` }}
                      className={`h-full rounded-full ${
                        selected ? 'bg-white' : 'bg-[#B91C1C]/70'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (q.input_type === 'boolean') {
      const opts =
        q.options.length > 0
          ? q.options
          : [
              { id: 'yes', label: 'Yes', value: 'true' },
              { id: 'no', label: 'No', value: 'false' },
            ];
      return (
        <div key={q.id} className="space-y-4">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold text-[#111315]">
              <Laptop className="h-5 w-5 text-[#B91C1C]" />
              {q.question_text}
            </h3>
            {q.helper_text && (
              <p className="mt-1 text-xs text-gray-500">{q.helper_text}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {opts.map((opt) => {
              const selected = val === opt.value;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFieldValue(q.field_key, opt.value)}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-4 text-center text-base font-bold transition active:scale-[0.98] ${
                    selected
                      ? 'border-[#B91C1C] bg-[#B91C1C] text-white shadow-sm'
                      : 'border-gray-200 bg-[#F4F5F7] text-[#111315] hover:border-gray-400 hover:bg-white'
                  }`}
                >
                  {selected && <Check className="h-4 w-4 stroke-[3]" />}
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    // Default: 'options'
    return (
      <div key={q.id} className={compact ? 'space-y-1.5' : 'space-y-3'}>
        {compact ? (
          <span className="block text-xs font-semibold text-[#111315] uppercase">
            {q.question_text}
            {q.is_required && ' *'}
          </span>
        ) : (
          <div>
            <h3 className="text-lg font-bold text-[#111315]">{q.question_text}</h3>
            {q.helper_text && (
              <p className="mt-0.5 text-xs text-gray-500">{q.helper_text}</p>
            )}
          </div>
        )}
        <div className={compact ? 'grid grid-cols-2 gap-2' : 'space-y-2'}>
          {q.options.map((opt) => {
            const selected = val === opt.value;
            const Icon = OPTION_ICONS[opt.label] || ShieldCheck;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFieldValue(q.field_key, opt.value)}
                className={`flex items-center justify-between rounded-lg border transition active:scale-[0.99] ${
                  compact ? 'px-3 py-2 text-xs' : 'w-full px-4 py-3 text-sm'
                } text-left font-semibold ${
                  selected
                    ? 'border-[#B91C1C] bg-[#B91C1C] text-white shadow-sm'
                    : 'border-gray-200 bg-[#F4F5F7] text-[#111315] hover:border-gray-400 hover:bg-white'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      selected ? 'text-white' : 'text-[#B91C1C]'
                    }`}
                  />
                  <span className="truncate">{opt.label}</span>
                </span>
                {!compact && (
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      selected
                        ? 'border-white bg-white text-[#B91C1C]'
                        : 'border-gray-300 bg-white text-transparent'
                    }`}
                  >
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Landing Page Qualification Trigger Card */}
      <section id="apply-form" className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {thankYou ? (
          !thankYou.isPaid ? (
            <div className="rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm sm:p-8">
              <p className="text-base font-bold text-[#111315] sm:text-lg">
                Limited learning only
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-700">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-xs font-semibold tracking-wider text-[#B91C1C] uppercase">
                    Application Recorded
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-[#111315] sm:text-2xl">
                    Thank You, {displayName}
                  </h2>
                </div>
              </div>

              <div className="mt-5 rounded-lg border border-gray-200 bg-[#F4F5F7] p-4 sm:p-5">
                <p className="text-sm leading-relaxed font-medium text-[#111315] sm:text-base">
                  {thankYou.thankYouMessage}
                </p>
              </div>

              {thankYou.whatsappUrl && (
                <div className="mt-6">
                  <a
                    href={thankYou.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#991B1B]"
                  >
                    <MessageSquare className="h-4 w-4" />
                    Confirm Strategy Call on WhatsApp
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              )}
            </div>
          )
        ) : (
          <div className="overflow-hidden rounded-2xl border border-white/10 border-l-4 border-l-[#DC2626] bg-[#1A1D21] shadow-xl">
            <div className="px-6 py-6 text-white sm:px-8 sm:py-7">
              <span className="inline-block rounded-full border border-red-500/30 bg-[#B91C1C]/15 px-3 py-1 text-[11px] font-bold tracking-wider text-red-300 uppercase">
                60-Second Check
              </span>
              <h2 className="mt-2.5 text-xl font-extrabold text-white sm:text-2xl">
                Are You Ready for Cybersecurity?
              </h2>
              <p className="mt-2 max-w-xl text-sm text-gray-300">
                Enter your details first, then pick a few quick options.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setIsOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-7 py-3.5 text-sm font-bold text-white shadow-[0_0_20px_rgba(185,28,28,0.4)] transition hover:bg-[#DC2626] active:scale-[0.99] sm:text-base"
                >
                  Apply Now
                </button>
                <span className="text-xs font-medium text-gray-400">
                  Takes less than 1 minute
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Dynamic Multi-Step Popup Wizard Modal */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-xs"
        >
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-2xl">
            <div className="sticky top-0 z-10 bg-[#111315] px-5 py-4 text-white sm:px-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-gray-300 uppercase">
                  {thankYou ? 'Completed' : `Step ${stepIdx + 1} of ${totalSteps}`}
                </span>
                <button
                  type="button"
                  aria-label="Close assessment popup"
                  onClick={() => setIsOpen(false)}
                  className="rounded-md p-1 text-gray-400 transition hover:bg-[#1E2226] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {!thankYou && (
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#1E2226]">
                  <div
                    className="h-full rounded-full bg-[#B91C1C] transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              )}
            </div>

            <div className="p-5 sm:p-7">
              {thankYou ? (
                !thankYou.isPaid ? (
                  <div key="thank-you-free" className="animate-pop-in py-4 text-center">
                    <p className="text-base font-bold text-[#111315] sm:text-lg">
                      Limited learning only
                    </p>
                  </div>
                ) : (
                  <div key="thank-you" className="animate-pop-in space-y-5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-700">
                        <CheckCircle2 className="h-6 w-6" />
                      </div>
                      <div>
                        <span className="text-xs font-semibold tracking-wider text-[#B91C1C] uppercase">
                          Qualification Complete
                        </span>
                        <h3 className="mt-1 text-xl font-bold text-[#111315]">
                          Thank You, {displayName}
                        </h3>
                      </div>
                    </div>

                    <div className="rounded-lg border border-gray-200 bg-[#F4F5F7] p-4">
                      <p className="text-sm leading-relaxed font-medium text-[#111315]">
                        {thankYou.thankYouMessage}
                      </p>
                    </div>

                    {thankYou.whatsappUrl && (
                      <a
                        href={thankYou.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#991B1B]"
                      >
                        <MessageSquare className="h-4 w-4" />
                        Confirm Strategy Call on WhatsApp
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                )
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (stepIdx < totalSteps - 1) {
                      goNextStep();
                    } else {
                      handleSubmit();
                    }
                  }}
                >
                  {error && (
                    <div
                      role="alert"
                      className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
                    >
                      {error}
                    </div>
                  )}

                  <div key={`step-${stepIdx}`} className="animate-pop-in space-y-4">
                    {currentStepQuestions.length > 1 && (
                      <div>
                        <h3 className="text-lg font-bold text-[#111315]">
                          Your Basic Details
                        </h3>
                        <p className="mt-0.5 text-xs text-gray-500">
                          Fill these once to get started.
                        </p>
                      </div>
                    )}

                    <div className={currentStepQuestions.length > 1 ? 'space-y-3' : 'space-y-4'}>
                      {currentStepQuestions.map((q) =>
                        renderQuestion(q, currentStepQuestions.length > 1)
                      )}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4">
                    {stepIdx > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setError('');
                          setStepIdx((prev) => Math.max(0, prev - 1));
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3.5 py-2 text-xs font-semibold text-[#111315] transition hover:bg-[#F4F5F7]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back
                      </button>
                    ) : (
                      <span />
                    )}

                    {stepIdx < totalSteps - 1 ? (
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#B91C1C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#991B1B]"
                      >
                        Next
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#991B1B] disabled:opacity-70"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          'Submit Qualification Form'
                        )}
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
