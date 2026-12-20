import { CheckCircle2, Shield } from 'lucide-react';

interface FounderHeroProps {
  founderImageUrl?: string;
}

export function FounderHero({ founderImageUrl }: FounderHeroProps) {
  return (
    <section className="border-b border-gray-200 bg-[#111315] text-white">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="grid items-center gap-8 md:grid-cols-12">
          <div className="space-y-5 md:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-md border border-[#1E2226] bg-[#1E2226] px-3 py-1.5 text-xs font-medium tracking-wide text-gray-200">
              <Shield className="h-3.5 w-3.5 text-[#B91C1C]" />
              Practical Cybersecurity Career Strategy
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
              Build Real Offensive Security Skills &amp; Enter Cyber Roles With Clarity.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-gray-300 sm:text-base">
              Skip aimless theory and outdated checklists. Complete a quick 60-second
              qualification assessment to map your technical path, lab readiness, and
              career roadmap directly with our engineering team.
            </p>

            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-xs text-gray-300 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#B91C1C]" />
                Hands-on Attack &amp; Defense Labs
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#B91C1C]" />
                Structured Career &amp; Security Roadmap
              </span>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="overflow-hidden rounded-xl border border-[#1E2226] bg-[#1E2226] p-4 shadow-lg sm:p-5">
              <div className="flex items-center gap-4 sm:flex-col sm:items-start">
                {founderImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={founderImageUrl}
                    alt="Vimal — Offensive Security Engineer & Offensive Labs Builder"
                    className="h-20 w-20 shrink-0 rounded-lg border border-white/10 object-cover sm:h-52 sm:w-full"
                  />
                ) : (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#111315] sm:h-48 sm:w-full">
                    <div className="text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#B91C1C]/15 text-lg font-bold text-white ring-1 ring-[#B91C1C]/50 sm:h-16 sm:w-16 sm:text-2xl">
                        V
                      </div>
                      <span className="mt-2 hidden text-xs font-medium tracking-wider text-gray-400 uppercase sm:block">
                        Founder Portrait
                      </span>
                    </div>
                  </div>
                )}

                <div className="min-w-0">
                  <span className="inline-block rounded bg-[#B91C1C]/20 px-2 py-0.5 text-[11px] font-semibold tracking-wider text-red-300 uppercase">
                    Lead Mentor &amp; Founder
                  </span>
                  <h2 className="mt-1.5 text-base font-bold text-white sm:text-lg">
                    Vimal — Offensive Security Engineer &amp; Offensive Labs Builder
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-gray-300">
                    Guiding students, engineers, and businesses through real-world
                    offensive security workflows and practical lab execution.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
