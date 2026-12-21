'use client';

import { Award, CheckCircle2, Shield } from 'lucide-react';

interface FounderHeroProps {
  founderImageUrl?: string;
}

export function FounderHero({ founderImageUrl }: FounderHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#0E1013] text-white">
      {/* Subtle crimson spotlight behind founder & cool charcoal depth on left (matches reference UI) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-10 h-[420px] w-[420px] rounded-full bg-[#B91C1C]/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 h-[320px] w-[320px] rounded-full bg-[#1E2226]/70 blur-3xl"
      />

      <div className="relative mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid items-center gap-10 md:grid-cols-12">
          {/* Left Column: Simple, Bold Headline + CTA */}
          <div className="space-y-5 md:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-[#B91C1C]/15 px-3.5 py-1.5 text-xs font-bold tracking-wide text-red-300">
              <Shield className="h-3.5 w-3.5 text-[#EF4444]" />
              Practical Cybersecurity Training
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
              Learn Real Hacking &amp;{' '}
              <span className="text-[#EF4444]">Get Cyber Job Ready.</span>
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-gray-300 sm:text-base">
              No boring theory. Take a quick 1-minute check to find your right path and
              talk directly with our team.
            </p>

            {/* Primary High-Contrast CTA */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('ev-open-lead-popup'));
                }}
                className="inline-flex items-center justify-center rounded-lg bg-[#B91C1C] px-8 py-4 text-sm font-extrabold tracking-wide text-white shadow-[0_0_24px_rgba(185,28,28,0.45)] transition hover:bg-[#DC2626] active:scale-[0.99] sm:text-base"
              >
                Apply Now
              </button>
              <span className="text-xs font-medium text-gray-400">
                Takes less than 1 minute · Step-by-step check
              </span>
            </div>

            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#1A1D21] px-3.5 py-2.5 text-xs font-semibold text-gray-100 shadow-sm sm:text-sm">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#EF4444]" />
                Real Hands-on Labs
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#1A1D21] px-3.5 py-2.5 text-xs font-semibold text-gray-100 shadow-sm sm:text-sm">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#EF4444]" />
                Clear Career Roadmap
              </div>
            </div>
          </div>

          {/* Right Column: Sculpted Crimson-Outlined Founder Portrait + Floating Glass Badge + Dotted Arrow + Nameplate */}
          <div className="md:col-span-5">
            <div className="relative mx-auto max-w-sm pt-2 pb-6">
              {/* Soft Crimson Glow Halo */}
              <div
                aria-hidden="true"
                className="absolute inset-4 rounded-full bg-gradient-to-tr from-[#B91C1C]/40 via-[#B91C1C]/15 to-transparent blur-2xl"
              />

              {/* Organic Blob Frame with Crimson Outline */}
              <div className="relative mx-auto aspect-[4/4.3] w-full max-w-[340px] overflow-hidden rounded-[44%_56%_48%_52%/42%_44%_56%_58%] border-[3px] border-[#DC2626] bg-[#16191D] shadow-[0_0_40px_rgba(185,28,28,0.3)]">
                {founderImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={founderImageUrl}
                    alt="Vimal — Offensive Security Engineer & Offensive Labs Builder"
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#1E2226] via-[#14171A] to-[#0E1013] px-6 text-center">
                    <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#DC2626]/60 bg-[#0E1013] text-4xl font-extrabold text-white shadow-lg">
                      V
                    </div>
                    <span className="mt-3 text-xs font-bold tracking-wider text-gray-400 uppercase">
                      Upload Founder Photo in Admin
                    </span>
                  </div>
                )}

                {/* Bottom readability fade */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0E1013]/90 via-[#0E1013]/40 to-transparent"
                />
              </div>

              {/* Dotted Curved Arrow pointing directly AT the 50+ Stat Badge */}
              <div className="absolute top-[50%] left-0 z-20 flex items-center gap-1.5 sm:-left-12">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 64 42"
                  className="h-7 w-9 shrink-0 text-white/90 sm:h-9 sm:w-12"
                  fill="none"
                >
                  <path
                    d="M6 28C16 8 38 6 56 21"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeDasharray="4 4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M47 21L57 22L53 12"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <div className="rounded-xl border border-white/20 bg-[#1A1D21]/85 px-4 py-2.5 text-white shadow-2xl backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 shrink-0 text-[#EF4444]" />
                    <span className="text-2xl font-extrabold tracking-tight text-white">
                      50+
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-bold tracking-wide text-red-300 uppercase">
                    Trained 50+ Professionals
                  </p>
                </div>
              </div>

              {/* Bottom Nameplate Overlay */}
              <div className="relative z-20 mx-auto -mt-8 w-[92%] rounded-xl border border-[#DC2626]/50 bg-[#111315]/95 px-4 py-3 text-center shadow-xl backdrop-blur-sm">
                <p className="text-sm font-extrabold tracking-tight text-white sm:text-base">
                  Vimal — Offensive Security Engineer &amp; Offensive Labs Builder
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
