'use client';

import {
  Briefcase,
  Building2,
  Compass,
  GraduationCap,
  Terminal,
  UserCheck,
} from 'lucide-react';

const AUDIENCE_CARDS = [
  {
    icon: GraduationCap,
    title: 'College Students',
    subtitle: 'Learn real skills, not just notes',
  },
  {
    icon: UserCheck,
    title: 'Freshers',
    subtitle: 'Get ready for your first cyber job',
  },
  {
    icon: Briefcase,
    title: 'Working Professionals',
    subtitle: 'Move into cybersecurity roles',
  },
  {
    icon: Terminal,
    title: 'Bug Bounty Learners',
    subtitle: 'Find real bugs step by step',
  },
  {
    icon: Building2,
    title: 'Business Owners',
    subtitle: 'Keep your company data safe',
  },
  {
    icon: Compass,
    title: 'Career Switchers',
    subtitle: 'Start fresh with a clear plan',
  },
] as const;

export function AudienceHighlights() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="grid items-start gap-6 rounded-2xl border border-white/10 bg-[#15181C] p-6 shadow-xl sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <span className="inline-block rounded-full border border-red-500/30 bg-[#B91C1C]/15 px-3 py-1 text-[11px] font-bold tracking-wider text-red-300 uppercase">
            Who Is This For?
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white">
            This Is For You If You Are{' '}
            <span className="text-[#EF4444]">Ready to Learn</span>
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-gray-300">
            Simple steps. Real labs. Pick your path and start today.
          </p>
          <button
            type="button"
            onClick={() => {
              window.dispatchEvent(new CustomEvent('ev-open-lead-popup'));
            }}
            className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#B91C1C] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#DC2626]"
          >
            Apply Now
          </button>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-8">
          {AUDIENCE_CARDS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-[#1E2226] p-4 transition hover:border-[#DC2626]/60 hover:bg-[#23282E]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-500/30 bg-[#B91C1C]/15 text-[#EF4444]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{item.title}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-gray-300">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
