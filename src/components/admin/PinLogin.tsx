'use client';

import { useState } from 'react';
import { Loader2, Lock } from 'lucide-react';
import { BrandLogo } from '@/components/landing/Header';

interface PinLoginProps {
  brandLogoUrl?: string;
  onSuccess: () => void;
}

export function PinLogin({ brandLogoUrl, onSuccess }: PinLoginProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!/^[0-9]{4}$/.test(pin)) {
      setError('Enter your 4-digit Admin PIN.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/admin/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Incorrect PIN.');
        return;
      }

      onSuccess();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#111315] px-4">
      <div className="w-full max-w-sm rounded-xl border border-[#1E2226] bg-white p-7 shadow-xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandLogo logoUrl={brandLogoUrl} darkSurface={false} />
          <div className="mt-5 flex h-11 w-11 items-center justify-center rounded-full bg-[#F4F5F7] text-[#111315]">
            <Lock className="h-5 w-5 text-[#B91C1C]" />
          </div>
          <h1 className="mt-3 text-lg font-bold text-[#111315]">
            Admin CRM Access
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            Enter your 4-digit security PIN to continue.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-center text-xs font-medium text-[#B91C1C]"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="admin-pin" className="sr-only">
              4-digit Admin PIN
            </label>
            <input
              id="admin-pin"
              type="password"
              inputMode="numeric"
              autoFocus
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="••••"
              className="w-full rounded-lg border border-gray-300 bg-[#F4F5F7] px-4 py-3 text-center font-mono text-2xl font-bold tracking-[0.6em] text-[#111315] placeholder:tracking-normal focus:border-[#B91C1C] focus:bg-white focus:ring-1 focus:ring-[#B91C1C] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#991B1B] disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              'Unlock CRM Dashboard'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
