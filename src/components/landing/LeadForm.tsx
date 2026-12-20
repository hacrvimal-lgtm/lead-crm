'use client';

import { useEffect, useState } from 'react';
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
  BUDGET_TIERS,
  LEAD_GOALS,
  STATUS_ROLES,
  TIMELINES,
} from '@/lib/types';

interface ThankYouResult {
  isPaid: boolean;
  thankYouMessage: string;
  whatsappUrl: string | null;
  hackerHubLink: string | null;
}

const TOTAL_STEPS = 8;

const BUDGET_GRAPH_DATA = [
  { tier: BUDGET_TIERS[0], shortLabel: '₹0', barHeightPct: 22, fillPct: 14 },
  { tier: BUDGET_TIERS[1], shortLabel: '₹499+', barHeightPct: 38, fillPct: 32 },
  { tier: BUDGET_TIERS[2], shortLabel: '₹5K+', barHeightPct: 58, fillPct: 54 },
  { tier: BUDGET_TIERS[3], shortLabel: '₹10K+', barHeightPct: 78, fillPct: 78 },
  { tier: BUDGET_TIERS[4], shortLabel: '₹50K+', barHeightPct: 100, fillPct: 100 },
] as const;

const STATUS_ICONS: Record<string, typeof GraduationCap> = {
  'College Student': GraduationCap,
  Fresher: UserCheck,
  'Working Professional': Briefcase,
  'Business Owner': Building2,
  'Just Exploring': Compass,
};

const GOAL_ICONS: Record<string, typeof Briefcase> = {
  'Career/Job in Cyber Security': Briefcase,
  'Practical Hacking & Bug Bounty': Terminal,
  'Company Security Check': ShieldAlert,
  'Limited Basics Learning': BookOpen,
};

const TIMELINE_META: Record<string, { icon: typeof Zap; meterPct: number }> = {
  'Immediate / Next 7 days': { icon: Zap, meterPct: 100 },
  'Within 30 days': { icon: CalendarClock, meterPct: 60 },
  'Just Exploring': { icon: Compass, meterPct: 25 },
};

export function LeadForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [statusRole, setStatusRole] = useState<string>('');
  const [goal, setGoal] = useState<string>('');
  const [budgetTier, setBudgetTier] = useState<string>('');
  const [hoveredBudgetIdx, setHoveredBudgetIdx] = useState<number | null>(null);
  const [timeline, setTimeline] = useState<string>('');
  const [hasLaptop, setHasLaptop] = useState<boolean | null>(null);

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

  const normalizePhone = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
    if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
    return digits;
  };

  const goNextStep = () => {
    setError('');
    if (step === 1 && name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (step === 2) {
      const normalized = normalizePhone(phone);
      if (!/^[0-9]{10}$/.test(normalized)) {
        setError('Please enter a valid 10-digit WhatsApp / phone number.');
        return;
      }
    }
    if (step === 3 && city.trim().length < 2) {
      setError('Please enter your city.');
      return;
    }
    if (step === 4 && !statusRole) {
      setError('Please select your current status.');
      return;
    }
    if (step === 5 && !goal) {
      setError('Please select your main goal.');
      return;
    }
    if (step === 6 && !budgetTier) {
      setError('Please select your budget readiness on the graph.');
      return;
    }
    if (step === 7 && !timeline) {
      setError('Please select your timeline.');
      return;
    }

    setStep((prev) => Math.min(TOTAL_STEPS, prev + 1));
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');

    const normalizedPhone = normalizePhone(phone);
    if (!name.trim() || name.trim().length < 2) {
      setStep(1);
      setError('Please enter your full name.');
      return;
    }
    if (!/^[0-9]{10}$/.test(normalizedPhone)) {
      setStep(2);
      setError('Please enter a valid 10-digit WhatsApp / phone number.');
      return;
    }
    if (!city.trim() || city.trim().length < 2) {
      setStep(3);
      setError('Please enter your city.');
      return;
    }
    if (!statusRole) {
      setStep(4);
      setError('Please select your current status.');
      return;
    }
    if (!goal) {
      setStep(5);
      setError('Please select your main goal.');
      return;
    }
    if (!budgetTier) {
      setStep(6);
      setError('Please select your budget readiness.');
      return;
    }
    if (!timeline) {
      setStep(7);
      setError('Please select your preferred timeline.');
      return;
    }
    if (hasLaptop === null) {
      setError('Please indicate whether you have a laptop available.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: normalizedPhone,
          city: city.trim(),
          status_role: statusRole,
          goal,
          budget_tier: budgetTier,
          timeline,
          has_laptop: hasLaptop,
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

  const progressPercent = Math.round((step / TOTAL_STEPS) * 100);
  const selectedBudgetIdx = BUDGET_GRAPH_DATA.findIndex((b) => b.tier === budgetTier);
  const activeGraphIdx =
    hoveredBudgetIdx !== null ? hoveredBudgetIdx : selectedBudgetIdx;

  return (
    <>
      {/* Landing Page Qualification Trigger Card */}
      <section id="apply-form" className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {thankYou ? (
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
                  Thank You, {name.trim()}
                </h2>
              </div>
            </div>

            <div className="mt-5 rounded-lg border border-gray-200 bg-[#F4F5F7] p-4 sm:p-5">
              <p className="text-sm leading-relaxed font-medium text-[#111315] sm:text-base">
                {thankYou.thankYouMessage}
              </p>
            </div>

            <div className="mt-6">
              {thankYou.isPaid && thankYou.whatsappUrl ? (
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
              ) : (
                <a
                  href={thankYou.hackerHubLink || 'https://chat.whatsapp.com/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#111315] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1E2226]"
                >
                  <ShieldCheck className="h-4 w-4 text-[#B91C1C]" />
                  Join Hacker Hub Community
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="bg-[#111315] px-6 py-6 text-white sm:px-8 sm:py-7">
              <span className="text-[11px] font-semibold tracking-wider text-red-400 uppercase">
                60-Second Qualification Assessment
              </span>
              <h2 className="mt-1.5 text-xl font-bold sm:text-2xl">
                Check Your Cybersecurity Track Eligibility
              </h2>
              <p className="mt-2 max-w-xl text-sm text-gray-300">
                Answer 8 quick questions one-by-one to check your readiness and unlock
                your next step with our team.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setIsOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#991B1B] active:scale-[0.99] sm:text-base"
                >
                  Start Qualification Assessment
                  <ArrowRight className="h-4 w-4" />
                </button>
                <span className="text-xs text-gray-400">
                  Takes less than 1 minute · Step-by-step guided check
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 1-by-1 Popup Wizard Modal */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="popup-step-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-xs"
        >
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-2xl">
            {/* Modal Header + Progress */}
            <div className="sticky top-0 z-10 bg-[#111315] px-5 py-4 text-white sm:px-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-gray-300 uppercase">
                  {thankYou ? 'Completed' : `Question ${step} of ${TOTAL_STEPS}`}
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

            {/* Modal Body */}
            <div className="p-5 sm:p-7">
              {thankYou ? (
                <div key="thank-you" className="animate-pop-in space-y-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-700">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold tracking-wider text-[#B91C1C] uppercase">
                        Qualification Complete
                      </span>
                      <h3 id="popup-step-title" className="mt-1 text-xl font-bold text-[#111315]">
                        Thank You, {name.trim()}
                      </h3>
                    </div>
                  </div>

                  <div className="rounded-lg border border-gray-200 bg-[#F4F5F7] p-4">
                    <p className="text-sm leading-relaxed font-medium text-[#111315]">
                      {thankYou.thankYouMessage}
                    </p>
                  </div>

                  {thankYou.isPaid && thankYou.whatsappUrl ? (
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
                  ) : (
                    <a
                      href={thankYou.hackerHubLink || 'https://chat.whatsapp.com/'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#111315] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1E2226]"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#B91C1C]" />
                      Join Hacker Hub Community
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (step < TOTAL_STEPS) {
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

                  {/* Step 1: Full Name */}
                  {step === 1 && (
                    <div key="step-1" className="animate-pop-in space-y-4">
                      <div>
                        <label
                          id="popup-step-title"
                          htmlFor="popup-name"
                          className="block text-lg font-bold text-[#111315]"
                        >
                          What is your full name?
                        </label>
                        <p className="mt-1 text-xs text-gray-500">
                          Enter your name to begin your qualification check.
                        </p>
                      </div>
                      <input
                        id="popup-name"
                        type="text"
                        autoFocus
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Karthik Raja"
                        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-base text-[#111315] placeholder:text-gray-400 focus:border-[#B91C1C] focus:ring-1 focus:ring-[#B91C1C] focus:outline-none"
                      />
                    </div>
                  )}

                  {/* Step 2: Phone / WhatsApp */}
                  {step === 2 && (
                    <div key="step-2" className="animate-pop-in space-y-4">
                      <div>
                        <label
                          id="popup-step-title"
                          htmlFor="popup-phone"
                          className="block text-lg font-bold text-[#111315]"
                        >
                          What is your WhatsApp / Phone number?
                        </label>
                        <p className="mt-1 text-xs text-gray-500">
                          Enter a valid 10-digit mobile number.
                        </p>
                      </div>
                      <div className="flex rounded-lg border border-gray-300 bg-white focus-within:border-[#B91C1C] focus-within:ring-1 focus-within:ring-[#B91C1C]">
                        <span className="inline-flex items-center border-r border-gray-200 bg-[#F4F5F7] px-3.5 text-sm font-semibold text-gray-600">
                          +91
                        </span>
                        <input
                          id="popup-phone"
                          type="tel"
                          inputMode="numeric"
                          autoFocus
                          maxLength={10}
                          value={phone}
                          onChange={(e) =>
                            setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                          }
                          placeholder="9876543210"
                          className="w-full rounded-r-lg px-4 py-3 text-base text-[#111315] placeholder:text-gray-400 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* Step 3: City */}
                  {step === 3 && (
                    <div key="step-3" className="animate-pop-in space-y-4">
                      <div>
                        <label
                          id="popup-step-title"
                          htmlFor="popup-city"
                          className="block text-lg font-bold text-[#111315]"
                        >
                          Which city are you located in?
                        </label>
                        <p className="mt-1 text-xs text-gray-500">
                          Helps us tailor timing and regional context.
                        </p>
                      </div>
                      <input
                        id="popup-city"
                        type="text"
                        autoFocus
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g., Chennai"
                        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-base text-[#111315] placeholder:text-gray-400 focus:border-[#B91C1C] focus:ring-1 focus:ring-[#B91C1C] focus:outline-none"
                      />
                    </div>
                  )}

                  {/* Step 4: Current Status (Interactive Icon Cards) */}
                  {step === 4 && (
                    <div key="step-4" className="animate-pop-in space-y-3">
                      <div>
                        <h3 id="popup-step-title" className="text-lg font-bold text-[#111315]">
                          What is your current status?
                        </h3>
                        <p className="mt-0.5 text-xs text-gray-500">
                          Tap an option to select, then continue.
                        </p>
                      </div>
                      <div className="space-y-2">
                        {STATUS_ROLES.map((option) => {
                          const selected = statusRole === option;
                          const Icon = STATUS_ICONS[option] || UserCheck;
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => {
                                setError('');
                                setStatusRole(option);
                              }}
                              className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-sm font-semibold transition active:scale-[0.99] ${
                                selected
                                  ? 'border-[#B91C1C] bg-[#B91C1C] text-white shadow-sm'
                                  : 'border-gray-200 bg-[#F4F5F7] text-[#111315] hover:border-gray-400 hover:bg-white'
                              }`}
                            >
                              <span className="flex items-center gap-3">
                                <Icon
                                  className={`h-4 w-4 ${
                                    selected ? 'text-white' : 'text-[#B91C1C]'
                                  }`}
                                />
                                {option}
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
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Step 5: Main Goal (Interactive Icon Cards) */}
                  {step === 5 && (
                    <div key="step-5" className="animate-pop-in space-y-3">
                      <div>
                        <h3 id="popup-step-title" className="text-lg font-bold text-[#111315]">
                          What is your main goal?
                        </h3>
                        <p className="mt-0.5 text-xs text-gray-500">
                          Choose the primary outcome you want to achieve.
                        </p>
                      </div>
                      <div className="space-y-2">
                        {LEAD_GOALS.map((option) => {
                          const selected = goal === option;
                          const Icon = GOAL_ICONS[option] || ShieldCheck;
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => {
                                setError('');
                                setGoal(option);
                              }}
                              className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-sm font-semibold transition active:scale-[0.99] ${
                                selected
                                  ? 'border-[#B91C1C] bg-[#B91C1C] text-white shadow-sm'
                                  : 'border-gray-200 bg-[#F4F5F7] text-[#111315] hover:border-gray-400 hover:bg-white'
                              }`}
                            >
                              <span className="flex items-center gap-3">
                                <Icon
                                  className={`h-4 w-4 ${
                                    selected ? 'text-white' : 'text-[#B91C1C]'
                                  }`}
                                />
                                {option}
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
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Step 6: Budget Readiness — Interactive Ascending Bar Graph + Price Tiers ONLY */}
                  {step === 6 && (
                    <div key="step-6" className="animate-pop-in space-y-4">
                      <div>
                        <h3 id="popup-step-title" className="text-lg font-bold text-[#111315]">
                          What is your budget readiness?
                        </h3>
                        <p className="mt-0.5 text-xs text-gray-500">
                          Click any bar on the graph or tap a price tier below.
                        </p>
                      </div>

                      {/* Interactive Ascending Bar Chart */}
                      <div className="rounded-xl border border-[#1E2226] bg-[#111315] p-4 text-white">
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-gray-400 uppercase">
                            <BarChart3 className="h-3.5 w-3.5 text-[#B91C1C]" />
                            Investment Scale
                          </span>
                          <span className="rounded bg-[#1E2226] px-2.5 py-1 text-xs font-bold text-white">
                            {activeGraphIdx >= 0
                              ? BUDGET_GRAPH_DATA[activeGraphIdx].tier
                              : 'Tap a bar'}
                          </span>
                        </div>

                        <div className="relative grid h-32 grid-cols-5 items-end gap-2.5 border-b border-white/10 px-1 pt-4 pb-2">
                          {/* Subtle horizontal chart gridlines */}
                          <div className="pointer-events-none absolute inset-x-0 top-4 border-t border-dashed border-white/10" />
                          <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-white/10" />

                          {BUDGET_GRAPH_DATA.map((item, idx) => {
                            const isSelected = budgetTier === item.tier;
                            const isFilled = activeGraphIdx >= 0 && idx <= activeGraphIdx;

                            return (
                              <button
                                key={item.tier}
                                type="button"
                                aria-label={`Select ${item.tier}`}
                                onMouseEnter={() => setHoveredBudgetIdx(idx)}
                                onMouseLeave={() => setHoveredBudgetIdx(null)}
                                onClick={() => {
                                  setError('');
                                  setBudgetTier(item.tier);
                                }}
                                className="group relative flex h-full flex-col items-center justify-end focus:outline-none"
                              >
                                <div
                                  style={{ height: `${item.barHeightPct}%` }}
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

                        <div className="mt-2 grid grid-cols-5 gap-2.5 text-center">
                          {BUDGET_GRAPH_DATA.map((item, idx) => {
                            const isSelected = budgetTier === item.tier;
                            const isActive = activeGraphIdx === idx;
                            return (
                              <button
                                key={item.tier}
                                type="button"
                                onClick={() => {
                                  setError('');
                                  setBudgetTier(item.tier);
                                }}
                                className={`rounded py-0.5 text-[11px] font-bold transition ${
                                  isSelected
                                    ? 'text-red-400'
                                    : isActive
                                    ? 'text-white'
                                    : 'text-gray-400 hover:text-gray-200'
                                }`}
                              >
                                {item.shortLabel}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Synced Horizontal Meter Price-Tier Cards */}
                      <div className="space-y-2">
                        {BUDGET_GRAPH_DATA.map((item, idx) => {
                          const selected = budgetTier === item.tier;
                          return (
                            <button
                              key={item.tier}
                              type="button"
                              onMouseEnter={() => setHoveredBudgetIdx(idx)}
                              onMouseLeave={() => setHoveredBudgetIdx(null)}
                              onClick={() => {
                                setError('');
                                setBudgetTier(item.tier);
                              }}
                              className={`relative w-full overflow-hidden rounded-lg border px-4 py-2.5 text-left transition active:scale-[0.99] ${
                                selected
                                  ? 'border-[#B91C1C] bg-white ring-1 ring-[#B91C1C]'
                                  : 'border-gray-200 bg-[#F4F5F7] hover:border-gray-400 hover:bg-white'
                              }`}
                            >
                              {/* Proportional bar fill */}
                              <span
                                style={{ width: `${item.fillPct}%` }}
                                className={`pointer-events-none absolute inset-y-0 left-0 transition-all duration-300 ${
                                  selected ? 'bg-[#B91C1C]/12' : 'bg-gray-300/30'
                                }`}
                              />
                              <span className="relative flex items-center justify-between text-xs font-bold text-[#111315] sm:text-sm">
                                <span>{item.tier}</span>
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
                  )}

                  {/* Step 7: Timeline (Interactive Scale Cards) */}
                  {step === 7 && (
                    <div key="step-7" className="animate-pop-in space-y-3">
                      <div>
                        <h3 id="popup-step-title" className="text-lg font-bold text-[#111315]">
                          What is your preferred timeline?
                        </h3>
                        <p className="mt-0.5 text-xs text-gray-500">
                          Select how soon you want to get started.
                        </p>
                      </div>
                      <div className="space-y-2.5">
                        {TIMELINES.map((option) => {
                          const selected = timeline === option;
                          const meta = TIMELINE_META[option] || {
                            icon: CalendarClock,
                            meterPct: 50,
                          };
                          const Icon = meta.icon;
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => {
                                setError('');
                                setTimeline(option);
                              }}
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
                                  {option}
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
                                  style={{ width: `${meta.meterPct}%` }}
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
                  )}

                  {/* Step 8: Laptop Available? */}
                  {step === 8 && (
                    <div key="step-8" className="animate-pop-in space-y-4">
                      <div>
                        <h3
                          id="popup-step-title"
                          className="flex items-center gap-2 text-lg font-bold text-[#111315]"
                        >
                          <Laptop className="h-5 w-5 text-[#B91C1C]" />
                          Do you have a laptop available?
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                          Final step — select Yes or No and submit your assessment.
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { label: 'Yes', value: true },
                          { label: 'No', value: false },
                        ].map((opt) => {
                          const selected = hasLaptop === opt.value;
                          return (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() => {
                                setError('');
                                setHasLaptop(opt.value);
                              }}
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
                  )}

                  {/* Footer Controls */}
                  <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4">
                    {step > 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setError('');
                          setStep((prev) => Math.max(1, prev - 1));
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3.5 py-2 text-xs font-semibold text-[#111315] transition hover:bg-[#F4F5F7]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back
                      </button>
                    ) : (
                      <span />
                    )}

                    {step < TOTAL_STEPS ? (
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
