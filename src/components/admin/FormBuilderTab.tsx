'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  CORE_FIELD_KEYS,
  type FormQuestion,
  type QuestionInputType,
  type QuestionOption,
} from '@/lib/types';

interface FormBuilderTabProps {
  questions: FormQuestion[];
  tableMissing: boolean;
  onQuestionsChanged: (questions: FormQuestion[]) => void;
}

const INPUT_TYPE_LABELS: Record<QuestionInputType, string> = {
  text: 'Text Input',
  phone: '10-Digit Phone',
  options: 'Options List',
  budget_graph: 'Money Bar Graph',
  timeline_meter: 'Timeline Meter',
  boolean: 'Yes / No',
};

const CORE_SET = new Set<string>(CORE_FIELD_KEYS);

function sortList(items: FormQuestion[]): FormQuestion[] {
  return [...items].sort(
    (a, b) => a.step_number - b.step_number || a.sort_order - b.sort_order
  );
}

export function FormBuilderTab({
  questions,
  tableMissing,
  onQuestionsChanged,
}: FormBuilderTabProps) {
  const [editing, setEditing] = useState<FormQuestion | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [publishingAll, setPublishingAll] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const draftCount = questions.filter((q) => q.status === 'draft').length;

  const openCreateModal = () => {
    const maxStep = questions.reduce((m, q) => Math.max(m, q.step_number), 1);
    setIsNew(true);
    setFeedback(null);
    setEditing({
      id: '',
      created_at: new Date().toISOString(),
      step_number: maxStep + 1,
      sort_order: 1,
      field_key: '',
      question_text: '',
      helper_text: '',
      input_type: 'options',
      options: [
        { id: `opt-${Date.now()}-1`, label: 'Option 1', value: 'Option 1' },
        { id: `opt-${Date.now()}-2`, label: 'Option 2', value: 'Option 2' },
      ],
      is_required: true,
      status: 'draft',
    });
  };

  const openEditModal = (q: FormQuestion) => {
    setIsNew(false);
    setFeedback(null);
    setEditing({
      ...q,
      options: q.options.map((o) => ({ ...o })),
    });
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.question_text.trim()) {
      setFeedback({ type: 'err', text: 'Question text is required.' });
      return;
    }

    setBusyId(isNew ? 'new' : editing.id);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/questions', {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Could not save question.' });
        return;
      }

      const saved = data.question as FormQuestion;
      if (isNew) {
        onQuestionsChanged(sortList([...questions, saved]));
      } else {
        onQuestionsChanged(
          sortList(questions.map((q) => (q.id === saved.id ? saved : q)))
        );
      }
      setEditing(null);
      setFeedback({
        type: 'ok',
        text: isNew ? 'Question created as Draft.' : 'Question updated.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDuplicate = async (source: FormQuestion) => {
    setBusyId(source.id);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'duplicate', sourceId: source.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Duplicate failed.' });
        return;
      }
      onQuestionsChanged(sortList([...questions, data.question as FormQuestion]));
      setFeedback({ type: 'ok', text: `Duplicated "${source.question_text}" as Draft.` });
    } finally {
      setBusyId(null);
    }
  };

  const handleTogglePublish = async (q: FormQuestion) => {
    const nextStatus = q.status === 'published' ? 'draft' : 'published';
    setBusyId(q.id);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/questions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: q.id, status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Status update failed.' });
        return;
      }
      onQuestionsChanged(
        sortList(questions.map((item) => (item.id === q.id ? data.question : item)))
      );
      setFeedback({
        type: 'ok',
        text:
          nextStatus === 'published'
            ? `"${q.question_text}" is now live.`
            : `"${q.question_text}" moved to Draft.`,
      });
    } finally {
      setBusyId(null);
    }
  };

  const handlePublishAll = async () => {
    setPublishingAll(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/questions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'publish_all' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Publish all failed.' });
        return;
      }
      onQuestionsChanged(sortList(data.questions || []));
      setFeedback({ type: 'ok', text: 'All draft questions published live!' });
    } finally {
      setPublishingAll(false);
    }
  };

  const handleReorder = async (q: FormQuestion, direction: 'up' | 'down') => {
    const delta = direction === 'up' ? -1 : 1;
    const nextOrder = Math.max(1, q.sort_order + delta);
    setBusyId(q.id);
    try {
      const res = await fetch('/api/admin/questions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: q.id, sort_order: nextOrder }),
      });
      const data = await res.json();
      if (res.ok && data.question) {
        onQuestionsChanged(
          sortList(questions.map((item) => (item.id === q.id ? data.question : item)))
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (q: FormQuestion) => {
    const msg = CORE_SET.has(q.field_key)
      ? `"${q.question_text}" is a core scoring field. Delete it anyway?`
      : `Delete "${q.question_text}"?`;
    if (!window.confirm(msg)) return;

    setBusyId(q.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/questions?id=${encodeURIComponent(q.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json();
        setFeedback({ type: 'err', text: data.error || 'Delete failed.' });
        return;
      }
      onQuestionsChanged(questions.filter((item) => item.id !== q.id));
      setFeedback({ type: 'ok', text: 'Question deleted.' });
    } finally {
      setBusyId(null);
    }
  };

  // Option editing helpers inside modal
  const updateOption = (idx: number, patch: Partial<QuestionOption>) => {
    if (!editing) return;
    const next = editing.options.map((opt, i) => (i === idx ? { ...opt, ...patch } : opt));
    setEditing({ ...editing, options: next });
  };

  const duplicateOption = (idx: number) => {
    if (!editing) return;
    const src = editing.options[idx];
    const copy: QuestionOption = {
      ...src,
      id: `opt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      label: `${src.label} (Copy)`,
      value: `${src.value} (Copy)`,
    };
    const next = [...editing.options];
    next.splice(idx + 1, 0, copy);
    setEditing({ ...editing, options: next });
  };

  const removeOption = (idx: number) => {
    if (!editing) return;
    setEditing({ ...editing, options: editing.options.filter((_, i) => i !== idx) });
  };

  const addOption = () => {
    if (!editing) return;
    const n = editing.options.length + 1;
    setEditing({
      ...editing,
      options: [
        ...editing.options,
        {
          id: `opt-${Date.now()}`,
          label: `Option ${n}`,
          value: `Option ${n}`,
          shortLabel: editing.input_type === 'budget_graph' ? `Tier ${n}` : undefined,
          meterPct:
            editing.input_type === 'budget_graph' || editing.input_type === 'timeline_meter'
              ? 50
              : undefined,
        },
      ],
    });
  };

  const moveOption = (idx: number, dir: -1 | 1) => {
    if (!editing) return;
    const target = idx + dir;
    if (target < 0 || target >= editing.options.length) return;
    const next = [...editing.options];
    [next[idx], next[target]] = [next[target], next[idx]];
    setEditing({ ...editing, options: next });
  };

  const hasOptionsType =
    editing &&
    (editing.input_type === 'options' ||
      editing.input_type === 'budget_graph' ||
      editing.input_type === 'timeline_meter' ||
      editing.input_type === 'boolean');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#111315]">
            Dynamic Form Builder
          </h2>
          <p className="text-xs text-gray-500">
            Create, edit, duplicate, reorder, and publish qualification questions &amp; options.
            Only <strong>Published</strong> questions appear on the live landing page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {draftCount > 0 && (
            <button
              type="button"
              disabled={publishingAll}
              onClick={handlePublishAll}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#111315] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E2226] disabled:opacity-70"
            >
              {publishingAll ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Eye className="h-3.5 w-3.5 text-green-400" />
              )}
              Publish All Drafts ({draftCount})
            </button>
          )}
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#991B1B]"
          >
            <Plus className="h-4 w-4" />
            Add Question
          </button>
        </div>
      </div>

      {tableMissing && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          <strong>`form_questions` table not found yet.</strong> Re-run the updated{' '}
          <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">supabase/schema.sql</code>{' '}
          in Supabase SQL Editor to enable saving custom questions live.
        </div>
      )}

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium ${
            feedback.type === 'ok'
              ? 'border-green-200 bg-green-50 text-green-800'
              : 'border-red-200 bg-red-50 text-[#B91C1C]'
          }`}
        >
          {feedback.type === 'ok' && <CheckCircle2 className="h-4 w-4" />}
          {feedback.text}
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-3">
        {questions.map((q) => {
          const isCore = CORE_SET.has(q.field_key);
          const busy = busyId === q.id;
          return (
            <div
              key={q.id}
              className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#111315] px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                      Step {q.step_number}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                        q.status === 'published'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {q.status}
                    </span>
                    <span className="rounded bg-[#F4F5F7] px-2 py-0.5 text-[10px] font-semibold text-gray-600">
                      {INPUT_TYPE_LABELS[q.input_type]}
                    </span>
                    {isCore && (
                      <span className="rounded border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-[#B91C1C]">
                        Core Field ({q.field_key})
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 text-sm font-bold text-[#111315]">
                    {q.question_text}
                    {q.is_required && <span className="ml-1 text-[#B91C1C]">*</span>}
                  </h3>
                  {q.helper_text && (
                    <p className="mt-0.5 text-xs text-gray-500">{q.helper_text}</p>
                  )}

                  {q.options.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {q.options.map((opt) => (
                        <span
                          key={opt.id}
                          className="rounded-md border border-gray-200 bg-[#F4F5F7] px-2.5 py-1 text-[11px] font-medium text-[#111315]"
                        >
                          {opt.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleReorder(q, 'up')}
                    title="Move Up"
                    className="rounded-md border border-gray-200 p-1.5 text-gray-600 hover:bg-[#F4F5F7] disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleReorder(q, 'down')}
                    title="Move Down"
                    className="rounded-md border border-gray-200 p-1.5 text-gray-600 hover:bg-[#F4F5F7] disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleTogglePublish(q)}
                    className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
                      q.status === 'published'
                        ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                        : 'border-green-200 bg-green-50 text-green-800 hover:bg-green-100'
                    }`}
                  >
                    {q.status === 'published' ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        Unpublish
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        Publish
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => openEditModal(q)}
                    className="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111315] hover:bg-[#F4F5F7]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleDuplicate(q)}
                    className="inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111315] hover:bg-[#F4F5F7]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Duplicate
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleDelete(q)}
                    className="rounded-md border border-red-200 bg-white p-1.5 text-[#B91C1C] hover:bg-red-50 disabled:opacity-40"
                    title="Delete Question"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Question Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-6">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-gray-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-bold text-[#111315]">
                {isNew ? 'Create New Question' : 'Edit Question'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded p-1 text-gray-400 hover:bg-[#F4F5F7] hover:text-[#111315]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestion} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#111315] uppercase">
                  Question Text *
                </label>
                <input
                  type="text"
                  required
                  value={editing.question_text}
                  onChange={(e) =>
                    setEditing({ ...editing, question_text: e.target.value })
                  }
                  placeholder="e.g., Which college are you studying in?"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#B91C1C] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111315] uppercase">
                  Helper Text / Placeholder
                </label>
                <input
                  type="text"
                  value={editing.helper_text}
                  onChange={(e) =>
                    setEditing({ ...editing, helper_text: e.target.value })
                  }
                  placeholder="Optional short subtitle or input placeholder"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#B91C1C] focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#111315] uppercase">
                    Step Number
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editing.step_number}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        step_number: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#B91C1C] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111315] uppercase">
                    Input Type
                  </label>
                  <select
                    value={editing.input_type}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        input_type: e.target.value as QuestionInputType,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-[#B91C1C] focus:outline-none"
                  >
                    {Object.entries(INPUT_TYPE_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111315] uppercase">
                    Status
                  </label>
                  <select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        status: e.target.value === 'published' ? 'published' : 'draft',
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-[#B91C1C] focus:outline-none"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published (Live)</option>
                  </select>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#111315]">
                <input
                  type="checkbox"
                  checked={editing.is_required}
                  onChange={(e) =>
                    setEditing({ ...editing, is_required: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-gray-300 accent-[#B91C1C]"
                />
                Required question
              </label>

              {/* Options Manager */}
              {hasOptionsType && (
                <div className="space-y-2 rounded-lg border border-gray-200 bg-[#F4F5F7] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#111315] uppercase">
                      Options ({editing.options.length})
                    </span>
                    <button
                      type="button"
                      onClick={addOption}
                      className="inline-flex items-center gap-1 rounded bg-[#111315] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#1E2226]"
                    >
                      <Plus className="h-3 w-3" />
                      Add Option
                    </button>
                  </div>

                  <div className="space-y-2">
                    {editing.options.map((opt, idx) => (
                      <div
                        key={opt.id}
                        className="flex flex-wrap items-center gap-2 rounded-lg border border-gray-200 bg-white p-2"
                      >
                        <input
                          type="text"
                          value={opt.label}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateOption(idx, {
                              label: val,
                              value: editing.input_type === 'boolean' ? opt.value : val,
                            });
                          }}
                          placeholder="Option label"
                          className="min-w-[160px] flex-1 rounded border border-gray-300 px-2.5 py-1.5 text-xs focus:border-[#B91C1C] focus:outline-none"
                        />

                        {editing.input_type === 'budget_graph' && (
                          <input
                            type="text"
                            value={opt.shortLabel || ''}
                            onChange={(e) =>
                              updateOption(idx, { shortLabel: e.target.value })
                            }
                            placeholder="Short (₹5K+)"
                            className="w-24 rounded border border-gray-300 px-2 py-1.5 text-xs focus:border-[#B91C1C] focus:outline-none"
                          />
                        )}

                        {(editing.input_type === 'budget_graph' ||
                          editing.input_type === 'timeline_meter') && (
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={opt.meterPct ?? 50}
                            onChange={(e) =>
                              updateOption(idx, {
                                meterPct: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                              })
                            }
                            title="Graph bar percentage (0–100)"
                            className="w-16 rounded border border-gray-300 px-2 py-1.5 text-xs focus:border-[#B91C1C] focus:outline-none"
                          />
                        )}

                        <button
                          type="button"
                          onClick={() => moveOption(idx, -1)}
                          className="rounded border border-gray-200 p-1 text-gray-500 hover:bg-[#F4F5F7]"
                          title="Move option up"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveOption(idx, 1)}
                          className="rounded border border-gray-200 p-1 text-gray-500 hover:bg-[#F4F5F7]"
                          title="Move option down"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateOption(idx)}
                          className="rounded border border-gray-200 p-1 text-gray-600 hover:bg-[#F4F5F7]"
                          title="Duplicate option"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeOption(idx)}
                          className="rounded border border-red-200 p-1 text-[#B91C1C] hover:bg-red-50"
                          title="Remove option"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-semibold text-[#111315] hover:bg-[#F4F5F7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId !== null}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#991B1B] disabled:opacity-70"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
