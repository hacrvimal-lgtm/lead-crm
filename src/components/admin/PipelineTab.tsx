'use client';

import { useMemo, useState } from 'react';
import {
  Calendar,
  Laptop,
  MessageSquare,
  Phone,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { formatINR } from '@/lib/lead-classifier';
import {
  BUDGET_TIERS,
  LEAD_TAGS,
  PIPELINE_STATUSES,
  type Lead,
  type LeadTag,
  type PipelineStatus,
} from '@/lib/types';
import { buildAdminFollowUpWhatsAppUrl, buildTelUrl } from '@/lib/whatsapp';

interface PipelineTabProps {
  leads: Lead[];
  onLeadUpdated: (updated: Lead) => void;
  onLeadDeleted: (id: string) => void;
}

const TAG_BADGE_STYLES: Record<LeadTag, string> = {
  'SUPER HOT': 'bg-[#B91C1C] text-white',
  HOT: 'bg-amber-100 text-amber-900 border border-amber-200',
  WARM: 'bg-blue-50 text-blue-800 border border-blue-200',
  COLD: 'bg-[#F4F5F7] text-gray-600 border border-gray-200',
};

export function PipelineTab({ leads, onLeadUpdated, onLeadDeleted }: PipelineTabProps) {
  const [statusTab, setStatusTab] = useState<'All' | PipelineStatus>('All');
  const [tagFilter, setTagFilter] = useState<'All' | LeadTag>('All');
  const [budgetFilter, setBudgetFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  // Closed Lead Paid Amount Modal state
  const [closingLead, setClosingLead] = useState<Lead | null>(null);
  const [paidInput, setPaidInput] = useState('');
  const [modalError, setModalError] = useState('');

  // Local call_notes edits
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { All: leads.length };
    for (const s of PIPELINE_STATUSES) counts[s] = 0;
    for (const l of leads) {
      counts[l.pipeline_status] = (counts[l.pipeline_status] || 0) + 1;
    }
    return counts;
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusTab !== 'All' && lead.pipeline_status !== statusTab) return false;
      if (tagFilter !== 'All' && lead.lead_tag !== tagFilter) return false;
      if (budgetFilter !== 'All' && lead.budget_tier !== budgetFilter) return false;
      if (q) {
        const matches =
          lead.name.toLowerCase().includes(q) ||
          lead.phone.toLowerCase().includes(q) ||
          lead.city.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [leads, statusTab, tagFilter, budgetFilter, searchQuery]);

  const patchLead = async (
    id: string,
    payload: Partial<{
      pipeline_status: PipelineStatus;
      paid_amount: number;
      next_followup_date: string | null;
      call_notes: string;
    }>
  ) => {
    setSavingId(id);
    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...payload }),
      });
      const data = await res.json();
      if (res.ok && data.lead) {
        onLeadUpdated(data.lead);
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteLead = async (lead: Lead) => {
    if (!window.confirm(`Delete lead "${lead.name}" (+91 ${lead.phone})? This cannot be undone.`)) {
      return;
    }
    setDeletingId(lead.id);
    setActionError('');
    try {
      const res = await fetch(`/api/admin/leads?id=${encodeURIComponent(lead.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Could not delete lead.');
        return;
      }
      onLeadDeleted(lead.id);
    } catch {
      setActionError('Network error while deleting lead.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleStatusChange = (lead: Lead, nextStatus: PipelineStatus) => {
    if (nextStatus === 'Closed') {
      setClosingLead(lead);
      setPaidInput(lead.paid_amount > 0 ? String(lead.paid_amount) : '');
      setModalError('');
      return;
    }
    patchLead(lead.id, { pipeline_status: nextStatus });
  };

  const confirmCloseLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!closingLead) return;
    const amount = Number(paidInput);
    if (!Number.isFinite(amount) || amount <= 0) {
      setModalError('Enter the exact paid amount (₹) greater than 0.');
      return;
    }
    await patchLead(closingLead.id, {
      pipeline_status: 'Closed',
      paid_amount: amount,
    });
    setClosingLead(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-[#111315]">Lead Pipeline</h2>
        <p className="text-xs text-gray-500">
          Track stages, call or WhatsApp leads in one click, and log closed revenue.
        </p>
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-[#B91C1C]"
        >
          {actionError}
        </div>
      )}

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-gray-200 pb-3">
        {(['All', ...PIPELINE_STATUSES] as const).map((tab) => {
          const active = statusTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusTab(tab)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-[#B91C1C] text-white'
                  : 'bg-[#F4F5F7] text-[#111315] hover:bg-gray-200'
              }`}
            >
              <span>{tab}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  active ? 'bg-white/20 text-white' : 'bg-white text-gray-600'
                }`}
              >
                {statusCounts[tab] || 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filters & Search */}
      <div className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-5">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, phone, or city..."
            className="w-full rounded-lg border border-gray-300 bg-[#F4F5F7] py-2 pr-3 pl-9 text-sm text-[#111315] focus:border-[#B91C1C] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            aria-label="Filter by Lead Tag"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value as 'All' | LeadTag)}
            className="w-full rounded-lg border border-gray-300 bg-[#F4F5F7] px-3 py-2 text-sm text-[#111315] focus:border-[#B91C1C] focus:bg-white focus:outline-none"
          >
            <option value="All">All Tags</option>
            {LEAD_TAGS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-4">
          <select
            aria-label="Filter by Budget Tier"
            value={budgetFilter}
            onChange={(e) => setBudgetFilter(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-[#F4F5F7] px-3 py-2 text-sm text-[#111315] focus:border-[#B91C1C] focus:bg-white focus:outline-none"
          >
            <option value="All">All Budget Tiers</option>
            {BUDGET_TIERS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Leads Table / Cards */}
      {filteredLeads.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
          No leads match the selected filters.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#111315] text-xs font-semibold tracking-wider text-gray-200 uppercase">
                  <th className="px-4 py-3">Lead &amp; Profile</th>
                  <th className="px-4 py-3">Tag &amp; Readiness</th>
                  <th className="px-4 py-3">Contact Actions</th>
                  <th className="px-4 py-3">Pipeline Stage</th>
                  <th className="px-4 py-3">Follow-Up &amp; Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredLeads.map((lead) => {
                  const notesVal =
                    notesDraft[lead.id] !== undefined
                      ? notesDraft[lead.id]
                      : lead.call_notes || '';

                  return (
                    <tr key={lead.id} className="align-top hover:bg-[#F4F5F7]/60">
                      {/* Lead & Profile */}
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-[#111315]">{lead.name}</div>
                        <div className="mt-0.5 font-mono text-xs text-gray-600">
                          +91 {lead.phone} · {lead.city}
                        </div>
                        <div className="mt-1.5 text-xs text-gray-600">
                          <span className="font-medium text-[#111315]">
                            {lead.status_role}
                          </span>{' '}
                          · {lead.goal}
                        </div>
                        {lead.custom_answers &&
                          Object.keys(lead.custom_answers).length > 0 && (
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {Object.entries(lead.custom_answers).map(([k, v]) => (
                                <span
                                  key={k}
                                  className="rounded bg-[#F4F5F7] px-1.5 py-0.5 text-[10px] font-medium text-gray-700"
                                >
                                  {k.replace(/_/g, ' ')}: {v}
                                </span>
                              ))}
                            </div>
                          )}
                        <div className="mt-1 text-[11px] text-gray-400">
                          {new Date(lead.created_at).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </div>
                      </td>

                      {/* Tag & Readiness */}
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-[11px] font-bold tracking-wider uppercase ${
                            TAG_BADGE_STYLES[lead.lead_tag]
                          }`}
                        >
                          {lead.lead_tag}
                        </span>
                        <div className="mt-2 text-xs font-semibold text-[#111315]">
                          {lead.budget_tier}
                        </div>
                        <div className="mt-0.5 text-xs text-gray-600">
                          {lead.timeline}
                        </div>
                        <div className="mt-1 inline-flex items-center gap-1 text-xs text-gray-600">
                          <Laptop className="h-3.5 w-3.5" />
                          Laptop: <strong>{lead.has_laptop ? 'Yes' : 'No'}</strong>
                        </div>
                      </td>

                      {/* One-Click Contact Actions */}
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-2">
                          <a
                            href={buildTelUrl(lead.phone)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#111315] transition hover:border-[#111315] hover:bg-[#F4F5F7]"
                          >
                            <Phone className="h-3.5 w-3.5 text-[#B91C1C]" />
                            Call Now
                          </a>
                          <a
                            href={buildAdminFollowUpWhatsAppUrl(
                              lead.phone,
                              lead.name,
                              lead.budget_tier
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#111315] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1E2226]"
                          >
                            <MessageSquare className="h-3.5 w-3.5 text-green-400" />
                            WhatsApp
                          </a>
                          <button
                            type="button"
                            disabled={deletingId === lead.id}
                            onClick={() => handleDeleteLead(lead)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#B91C1C] transition hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {deletingId === lead.id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </td>

                      {/* Pipeline Stage */}
                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`Pipeline status for ${lead.name}`}
                          disabled={savingId === lead.id}
                          value={lead.pipeline_status}
                          onChange={(e) =>
                            handleStatusChange(lead, e.target.value as PipelineStatus)
                          }
                          className="w-40 rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111315] focus:border-[#B91C1C] focus:outline-none"
                        >
                          {PIPELINE_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>

                        {lead.pipeline_status === 'Closed' && (
                          <button
                            type="button"
                            onClick={() => {
                              setClosingLead(lead);
                              setPaidInput(String(lead.paid_amount || ''));
                              setModalError('');
                            }}
                            className="mt-2 block text-xs font-bold text-[#B91C1C] underline-offset-2 hover:underline"
                          >
                            Paid: {formatINR(lead.paid_amount)} (Edit)
                          </button>
                        )}
                      </td>

                      {/* Follow-Up Date & Call Notes */}
                      <td className="min-w-[210px] px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                          <input
                            type="date"
                            aria-label={`Next follow-up date for ${lead.name}`}
                            value={lead.next_followup_date || ''}
                            onChange={(e) =>
                              patchLead(lead.id, {
                                next_followup_date: e.target.value || null,
                              })
                            }
                            className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-xs text-[#111315] focus:border-[#B91C1C] focus:outline-none"
                          />
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Short call notes..."
                          value={notesVal}
                          onChange={(e) =>
                            setNotesDraft((prev) => ({
                              ...prev,
                              [lead.id]: e.target.value,
                            }))
                          }
                          onBlur={() => {
                            if (notesVal !== (lead.call_notes || '')) {
                              patchLead(lead.id, { call_notes: notesVal });
                            }
                          }}
                          className="mt-2 w-full rounded border border-gray-300 bg-white px-2 py-1 text-xs text-[#111315] placeholder:text-gray-400 focus:border-[#B91C1C] focus:outline-none"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Closed Lead Paid Amount Modal */}
      {closingLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#111315]">
                Mark Lead as Closed
              </h3>
              <button
                type="button"
                onClick={() => setClosingLead(null)}
                className="rounded p-1 text-gray-400 hover:bg-[#F4F5F7] hover:text-[#111315]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-gray-600">
              Enter the exact paid amount (₹) received from{' '}
              <strong>{closingLead.name}</strong> to update the Monthly Revenue Target Bar.
            </p>

            <form onSubmit={confirmCloseLead} className="mt-4 space-y-4">
              {modalError && (
                <p className="rounded bg-red-50 px-3 py-2 text-xs font-medium text-[#B91C1C]">
                  {modalError}
                </p>
              )}

              <div>
                <label
                  htmlFor="exact-paid-amount"
                  className="block text-xs font-semibold text-[#111315] uppercase"
                >
                  Exact Paid Amount (₹)
                </label>
                <input
                  id="exact-paid-amount"
                  type="number"
                  min={1}
                  step="any"
                  autoFocus
                  value={paidInput}
                  onChange={(e) => setPaidInput(e.target.value)}
                  placeholder="e.g., 25000"
                  className="mt-1.5 w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm font-semibold text-[#111315] focus:border-[#B91C1C] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setClosingLead(null)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-semibold text-[#111315] hover:bg-[#F4F5F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#991B1B]"
                >
                  Save &amp; Update Revenue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
