import type { Lead, LeadTag } from './types';

export interface LeadClassificationInput {
  budget_tier: string;
  timeline: string;
  has_laptop: boolean;
}

/**
 * Normalizes a phone input and returns a strict 10-digit Indian mobile number,
 * or null if invalid. Handles optional +91 / 91 / 0 prefixes cleanly.
 */
export function normalizeIndianPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  let normalized = digits;

  if (digits.length === 12 && digits.startsWith('91')) {
    normalized = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    normalized = digits.slice(1);
  }

  if (!/^[0-9]{10}$/.test(normalized)) {
    return null;
  }
  return normalized;
}

/**
 * Implements Section 5: Lead Auto-Classification Rules (On Submit)
 *
 * - SUPER HOT: Budget ₹50,000–₹1,00,000+ OR (₹10,000–₹50,000 + Immediate timeline + Laptop Yes)
 * - HOT:       Budget ₹5,000–₹10,000 OR (₹499–₹999 + Immediate/7 days + Laptop Yes)
 *              (Also ₹10,000–₹50,000 + Within 30 days + Laptop Yes)
 * - WARM:      Budget ₹499–₹999 + Timeline within 30 days (with Laptop Yes)
 * - COLD:      Budget ₹0 (Limited Learning Only) / Just Exploring / Laptop No
 */
export function classifyLead(input: LeadClassificationInput): LeadTag {
  const budget = input.budget_tier.trim();
  const timeline = input.timeline.trim();
  const hasLaptop = Boolean(input.has_laptop);

  const isFreeTier = budget.startsWith('₹0');
  const isTopTier = budget.includes('50,000 – ₹1,00,000') || budget.includes('50,000–₹1,00,000');
  const isHighTier = budget.includes('10,000 – ₹50,000') || budget.includes('10,000–₹50,000');
  const isMidTier = budget.includes('5,000 – ₹10,000') || budget.includes('5,000–₹10,000');
  const isEntryPaidTier = budget.includes('499 – ₹999') || budget.includes('499–₹999');

  const isImmediate =
    timeline === 'Immediate / Next 7 days' ||
    timeline === 'Immediate' ||
    timeline === 'Next 7 days';
  const isWithin30Days = timeline === 'Within 30 days';
  const isExploring = timeline === 'Just Exploring';

  if (isFreeTier) {
    return 'COLD';
  }

  // Highest tier unconditionally qualifies as SUPER HOT per PRD rule
  if (isTopTier) {
    return 'SUPER HOT';
  }

  if (isHighTier) {
    if (isImmediate && hasLaptop) {
      return 'SUPER HOT';
    }
    if (isWithin30Days && hasLaptop) {
      return 'HOT';
    }
    return 'COLD';
  }

  if (isMidTier) {
    if (!hasLaptop || isExploring) {
      return 'COLD';
    }
    return 'HOT';
  }

  if (isEntryPaidTier) {
    if (!hasLaptop || isExploring) {
      return 'COLD';
    }
    if (isImmediate) {
      return 'HOT';
    }
    if (isWithin30Days) {
      return 'WARM';
    }
  }

  return 'COLD';
}

export function isPaidBudgetTier(budgetTier: string): boolean {
  return !budgetTier.trim().startsWith('₹0');
}

/**
 * Sums `paid_amount` of all `Closed` leads whose `created_at` falls in the
 * specified reference month/year (defaults to current month).
 */
export function calculateMonthlyRevenue(
  leads: Pick<Lead, 'pipeline_status' | 'paid_amount' | 'created_at'>[],
  referenceDate: Date = new Date()
): number {
  const targetYear = referenceDate.getUTCFullYear();
  const targetMonth = referenceDate.getUTCMonth();

  return leads.reduce((sum, lead) => {
    if (lead.pipeline_status !== 'Closed') {
      return sum;
    }
    const created = new Date(lead.created_at);
    if (Number.isNaN(created.getTime())) {
      return sum;
    }
    if (
      created.getUTCFullYear() === targetYear &&
      created.getUTCMonth() === targetMonth
    ) {
      const amount = Number(lead.paid_amount) || 0;
      return sum + (amount > 0 ? amount : 0);
    }
    return sum;
  }, 0);
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export type LeadDateRange = 'all' | 'this_month' | 'last_month' | 'last_90_days';

export function filterLeadsByDateRange<T extends Pick<Lead, 'created_at'>>(
  leads: T[],
  range: LeadDateRange,
  referenceDate: Date = new Date()
): T[] {
  if (range === 'all') return leads;

  const refYear = referenceDate.getUTCFullYear();
  const refMonth = referenceDate.getUTCMonth();

  if (range === 'this_month') {
    return leads.filter((lead) => {
      const d = new Date(lead.created_at);
      if (Number.isNaN(d.getTime())) return false;
      return d.getUTCFullYear() === refYear && d.getUTCMonth() === refMonth;
    });
  }

  if (range === 'last_month') {
    const prevMonth = refMonth === 0 ? 11 : refMonth - 1;
    const prevYear = refMonth === 0 ? refYear - 1 : refYear;
    return leads.filter((lead) => {
      const d = new Date(lead.created_at);
      if (Number.isNaN(d.getTime())) return false;
      return d.getUTCFullYear() === prevYear && d.getUTCMonth() === prevMonth;
    });
  }

  // last_90_days
  const cutoffMs = referenceDate.getTime() - 90 * 24 * 60 * 60 * 1000;
  return leads.filter((lead) => {
    const d = new Date(lead.created_at);
    if (Number.isNaN(d.getTime())) return false;
    return d.getTime() >= cutoffMs && d.getTime() <= referenceDate.getTime() + 60_000;
  });
}
