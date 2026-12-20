import { Flame, Snowflake, Target, TrendingUp, Users } from 'lucide-react';
import { calculateMonthlyRevenue, formatINR } from '@/lib/lead-classifier';
import type { GlobalSettings, Lead } from '@/lib/types';

interface OverviewTabProps {
  leads: Lead[];
  settings: GlobalSettings;
}

export function OverviewTab({ leads, settings }: OverviewTabProps) {
  const totalLeads = leads.length;
  const superHotCount = leads.filter((l) => l.lead_tag === 'SUPER HOT').length;
  const hotCount = leads.filter((l) => l.lead_tag === 'HOT').length;
  const coldCount = leads.filter((l) => l.lead_tag === 'COLD').length;

  const monthlyRevenue = calculateMonthlyRevenue(leads);
  const target = Number(settings.monthly_target) || 200000;
  const rawPct = target > 0 ? Math.round((monthlyRevenue / target) * 100) : 0;
  const barPct = Math.min(100, Math.max(0, rawPct));

  const currentMonthLabel = new Intl.DateTimeFormat('en-IN', {
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-[#111315]">
          Conversion Overview &amp; Revenue Tracker
        </h2>
        <p className="text-xs text-gray-500">
          Live lead breakdown and monthly closed revenue progress.
        </p>
      </div>

      {/* 4 Simple KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-gray-500 uppercase">
              Total Leads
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
