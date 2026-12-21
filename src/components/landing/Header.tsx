'use client';

import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';

interface BrandLogoProps {
  logoUrl?: string;
  size?: 'sm' | 'md';
  darkSurface?: boolean;
}

export function BrandLogo({
  logoUrl,
  size = 'md',
  darkSurface = true,
}: BrandLogoProps) {
  const dim = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';

  return (
    <div className="flex items-center gap-3">
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoUrl}
          alt="EV Cyber Academy Logo"
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className={`${dim} rounded-md object-contain bg-white/5 p-0.5`}
        />
      ) : (
        <div
          className={`${dim} flex items-center justify-center rounded-md border ${
            darkSurface
              ? 'border-[#1E2226] bg-[#1E2226] text-white'
              : 'border-gray-200 bg-[#111315] text-white'
          }`}
        >
          <ShieldCheck className="h-5 w-5 text-[#B91C1C]" />
        </div>
      )}
      <div className="leading-tight">
        <span
          className={`block text-sm font-bold tracking-tight sm:text-base ${
            darkSurface ? 'text-white' : 'text-[#111315]'
          }`}
        >
          EV Cyber Academy
        </span>
        <span
          className={`block text-[11px] font-medium tracking-wider uppercase ${
            darkSurface ? 'text-gray-400' : 'text-gray-500'
          }`}
        >
          Offensive Security &amp; Labs
        </span>
      </div>
    </div>
  );
}

interface HeaderProps {
  brandLogoUrl?: string;
}

export function Header({ brandLogoUrl }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0E1013]/95 text-white shadow-lg backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="focus:outline-none">
          <BrandLogo logoUrl={brandLogoUrl} darkSurface />
        </Link>
        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-[#1A1D21] px-3 py-1 text-xs font-semibold text-gray-200 sm:inline-flex">
            <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
            Practical Training
          </span>
          <button
            type="button"
            onClick={() => {
              window.dispatchEvent(new CustomEvent('ev-open-lead-popup'));
            }}
            className="rounded-md bg-[#B91C1C] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#DC2626] sm:text-sm"
          >
            Check Eligibility
          </button>
        </div>
      </div>
    </header>
  );
}
