'use client';

import { useMemo, useState } from 'react';
import { Calendar, Flame, Snowflake, Target, TrendingUp, Users } from 'lucide-react';
import {
  calculateMonthlyRevenue,
  filterLeadsByDateRange,
  formatINR,
  type LeadDateRange,
} from '@/lib/lead-classifier';
import type { GlobalSettings, Lead } from '@/lib/types';

interface OverviewTabProps {
  leads: Lead[];
  settings: GlobalSettings;
}

const DATE_RANGE_OPTIONS: { id: LeadDateRange; label: string }[] = [
  { id: 'this_month', label: 'This Month' },
  { id: 'last_month', label: 'Last Month' },
  { id: 'last_90_days', label: 'Last 90 Days' },
  { id: 'all', label: 'All Time' },
];

export function OverviewTab({ leads, settings }: OverviewTabProps) {
  const [dateRange, setDateRange] = useState<LeadDateRange>('all');

  const filteredLeads = useMemo(
    () => filterLeadsByDateRange(leads, dateRange),
    [leads, dateRange]
  );

  const totalLeads = filteredLeads.length;
  const superHotCount = filteredLeads.filter((l) => l.lead_tag === 'SUPER HOT').length;
  const hotCount = filteredLeads.filter((l) => l.lead_tag === 'HOT').length;
  const coldCount = filteredLeads.filter((l) => l.lead_tag === 'COLD').length;

  const periodClosedRevenue = useMemo(
    () =>
      filteredLeads.reduce(
        (sum, l) =>
          l.pipeline_status === 'Closed' ? sum + (Number(l.paid_amount) || 0) : sum,
        0
      ),
    [filteredLeads]
  );

  // Quick summary counts for all ranges
  const thisMonthCount = useMemo(
    () => filterLeadsByDateRange(leads, 'this_month').length,
    [leads]
  );
  const lastMonthCount = useMemo(
    () => filterLeadsByDateRange(leads, 'last_month').length,
    [leads]
  );
  const last90Count = useMemo(
    () => filterLeadsByDateRange(leads, 'last_90_days').length,
    [leads]
  );

  const monthlyRevenue = calculateMonthlyRevenue(leads);
  const target = Number(settings.monthly_target) || 200000;
  const rawPct = target > 0 ? Math.round((monthlyRevenue / target) * 100) : 0;
  const barPct = Math.min(100, Math.max(0, rawPct));

  const currentMonthLabel = new Intl.DateTimeFormat('en-IN', {
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const activeRangeLabel =
    DATE_RANGE_OPTIONS.find((r) => r.id === dateRange)?.label || 'All Time';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#111315]">
            Conversion Overview &amp; Revenue Tracker
          </h2>
          <p className="text-xs text-gray-500">
            Showing metrics for <strong>{activeRangeLabel}</strong> · Closed revenue in
            period: <strong>{formatINR(periodClosedRevenue)}</strong>
          </p>
        </div>

        {/* Date Range Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-gray-200 bg-white p-1 shadow-xs">
          <Calendar className="ml-2 h-3.5 w-3.5 text-gray-400" />
          {DATE_RANGE_OPTIONS.map((opt) => {
            const active = dateRange === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDateRange(opt.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#B91C1C] text-white'
                    : 'text-[#111315] hover:bg-[#F4F5F7]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Simple KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-gray-500 uppercase">
              Total Leads ({activeRangeLabel})
            </span>
            <Users className="h-4 w-4 text-[#111315]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#111315]">{totalLeads}</p>
        </div>

        <div className="rounded-xl border border-red-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center rounded bg-[#B91C1C] px-2 py-0.5 text-[11px] font-bold tracking-wider text-white uppercase">
              SUPER HOT
            </span>
            <Flame className="h-4 w-4 text-[#B91C1C]" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#B91C1C]">{superHotCount}</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold tracking-wider text-amber-800 uppercase">
              HOT
            </span>
            <TrendingUp className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#111315]">{hotCount}</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center rounded bg-[#F4F5F7] px-2 py-0.5 text-[11px] font-bold tracking-wider text-gray-600 uppercase">
              COLD
            </span>
            <Snowflake className="h-4 w-4 text-gray-500" />
          </div>
          <p className="mt-3 text-3xl font-bold text-[#111315]">{coldCount}</p>
        </div>
      </div>

      {/* Period Comparison Strip */}
      <div className="grid gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setDateRange('this_month')}
          className={`rounded-xl border bg-white p-4 text-left transition ${
            dateRange === 'this_month'
              ? 'border-[#B91C1C] ring-1 ring-[#B91C1C]'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <span className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
            This Month
          </span>
          <p className="mt-1 text-2xl font-bold text-[#111315]">{thisMonthCount} Leads</p>
        </button>

        <button
          type="button"
          onClick={() => setDateRange('last_month')}
          className={`rounded-xl border bg-white p-4 text-left transition ${
            dateRange === 'last_month'
              ? 'border-[#B91C1C] ring-1 ring-[#B91C1C]'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <span className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
            Last Month
          </span>
          <p className="mt-1 text-2xl font-bold text-[#111315]">{lastMonthCount} Leads</p>
        </button>

        <button
          type="button"
          onClick={() => setDateRange('last_90_days')}
          className={`rounded-xl border bg-white p-4 text-left transition ${
            dateRange === 'last_90_days'
              ? 'border-[#B91C1C] ring-1 ring-[#B91C1C]'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <span className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
            Last 90 Days
          </span>
          <p className="mt-1 text-2xl font-bold text-[#111315]">{last90Count} Leads</p>
        </button>
      </div>

      {/* Monthly Revenue Target Bar */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-[#B91C1C]" />
              <span className="text-xs font-bold tracking-wider text-gray-500 uppercase">
                Monthly Revenue Target ({currentMonthLabel})
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[#111315] sm:text-3xl">
                {formatINR(monthlyRevenue)}
              </span>
              <span className="text-sm font-medium text-gray-500">
                / {formatINR(target)} goal
              </span>
            </div>
          </div>

          <div className="rounded-lg bg-[#F4F5F7] px-4 py-2 text-right">
            <span className="block text-[11px] font-semibold text-gray-500 uppercase">
              Achieved
            </span>
            <span className="text-xl font-bold text-[#B91C1C]">{rawPct}%</span>
          </div>
        </div>

        <div className="mt-4 h-3.5 w-full overflow-hidden rounded-full bg-[#F4F5F7]">
          <div
            className="h-full rounded-full bg-[#B91C1C] transition-all duration-500"
            style={{ width: `${barPct}%` }}
          />
        </div>

        <p className="mt-2.5 text-xs text-gray-500">
          Calculated automatically from the sum of{' '}
          <code className="rounded bg-[#F4F5F7] px-1 py-0.5 font-mono text-[11px]">
            paid_amount
          </code>{' '}
          for all leads marked <strong>Closed</strong> in the current month.
        </p>
      </div>
    </div>
  );
}
