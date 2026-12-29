import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { Check, Pencil, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import type { ExperienceEntry } from '../data/portfolioData';
import { validateExperienceDraft } from '../utils/portfolioLogic';
import { ScrollRevealCopy, ScrollRevealHeading } from './ScrollRevealText';

interface ExperienceSectionProps {
  entries: ExperienceEntry[];
  editMode: boolean;
  onSaveEntries: (next: ExperienceEntry[]) => void;
  onResetEntries: () => void;
}

export function ExperienceSection({
  entries,
  editMode,
  onSaveEntries,
  onResetEntries,
}: ExperienceSectionProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const [period, setPeriod] = useState('');
  const [role, setRole] = useState('');
  const [organization, setOrganization] = useState('');
  const [summary, setSummary] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const openEdit = (entry: ExperienceEntry) => {
    setIsAdding(false);
    setEditingId(entry.id);
    setPeriod(entry.period);
    setRole(entry.role);
    setOrganization(entry.organization);
    setSummary(entry.summary);
    setHighlightsText(entry.highlights.join('\n'));
    setFormError(null);
  };

  const openAdd = () => {
    setEditingId(null);
    setIsAdding(true);
    setPeriod('');
    setRole('');
    setOrganization('');
    setSummary('');
    setHighlightsText('');
    setFormError(null);
  };

  const closeForm = () => {
    setEditingId(null);
    setIsAdding(false);
    setFormError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const check = validateExperienceDraft({ period, role, organization, summary });
    if (!check.valid) {
      setFormError(check.error);
      return;
    }

    const highlights = highlightsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (isAdding) {
      const nextEntry: ExperienceEntry = {
        id: `exp-${Date.now()}`,
        period: period.trim(),
        role: role.trim(),
        organization: organization.trim(),
        summary: summary.trim(),
        highlights:
          highlights.length > 0
            ? highlights
            : ['Document key architectural contributions for this role.'],
        isPlaceholder: false,
      };
      onSaveEntries([nextEntry, ...entries]);
    } else if (editingId) {
      onSaveEntries(
        entries.map((entry) =>
          entry.id === editingId
            ? {
                ...entry,
                period: period.trim(),
                role: role.trim(),
                organization: organization.trim(),
                summary: summary.trim(),
                highlights:
                  highlights.length > 0 ? highlights : entry.highlights,
                isPlaceholder: false,
              }
            : entry
        )
      );
    }

    closeForm();
  };

  const handleDelete = (id: string) => {
    onSaveEntries(entries.filter((e) => e.id !== id));
  };

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative scroll-mt-16 border-t border-[#F4F0E8]/[0.08] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <p className="font-mono text-xs tracking-[0.14em] text-[#D69E52]">
              05 · ENGINEERING TRAJECTORY
            </p>
            <ScrollRevealHeading
              id="experience-heading"
              text="Experience & FDE Track"
              className="font-display text-[clamp(2rem,4.4vw,3.8rem)] font-bold leading-[1.03] tracking-[-0.03em] text-[#F4F0E8]"
            />
            <ScrollRevealCopy>
              <p className="max-w-2xl text-sm leading-relaxed text-[#A29D95]">
                Active progress across FDE, applied machine learning pipelines, and
                retrieval-augmented agent workflows.
              </p>
            </ScrollRevealCopy>
          </div>

          {editMode && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openAdd}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D69E52]/60 bg-[#D69E52]/10 px-4 py-2 text-xs font-semibold text-[#F4F0E8] hover:bg-[#D69E52] hover:text-[#070709]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Entry</span>
              </button>
              <button
                type="button"
                onClick={onResetEntries}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#F4F0E8]/15 px-3 py-2 text-xs text-[#A29D95] hover:text-[#F4F0E8]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          )}
        </div>

        {/* Inline Add / Edit Drawer (?edit=1 only) */}
        {editMode && (isAdding || editingId) && (
          <form
            onSubmit={handleSubmit}
            className="bento-card mt-8 rounded-2xl border-[#D69E52]/40 p-6 sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-[#F4F0E8]/10 pb-4">
              <h3 className="font-display text-lg font-bold text-[#F4F0E8]">
                {isAdding ? 'Add Experience Entry' : 'Edit Experience Entry'}
              </h3>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Cancel editing experience"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#F4F0E8]/15 text-[#A29D95] hover:text-[#F4F0E8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-rose-400/40 bg-rose-950/30 px-4 py-3 text-xs text-rose-200"
              >
                {formError}
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label className="block space-y-1.5 text-xs text-[#A29D95]">
                <span>Period</span>
                <input
                  type="text"
                  placeholder="e.g. 2025 — Present"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="w-full rounded-lg border border-[#F4F0E8]/15 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F4F0E8] focus:border-[#D69E52] focus:outline-none"
                />
              </label>
              <label className="block space-y-1.5 text-xs text-[#A29D95]">
                <span>Role Title</span>
                <input
                  type="text"
                  placeholder="e.g. AI / ML Engineer"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-lg border border-[#F4F0E8]/15 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F4F0E8] focus:border-[#D69E52] focus:outline-none"
                />
              </label>
              <label className="block space-y-1.5 text-xs text-[#A29D95]">
                <span>Organization</span>
                <input
                  type="text"
                  placeholder="e.g. Independent Lab"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="w-full rounded-lg border border-[#F4F0E8]/15 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F4F0E8] focus:border-[#D69E52] focus:outline-none"
                />
              </label>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-xs text-[#A29D95]">
                <span>Role Summary</span>
                <textarea
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full rounded-lg border border-[#F4F0E8]/15 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F4F0E8] focus:border-[#D69E52] focus:outline-none"
                />
              </label>
              <label className="block space-y-1.5 text-xs text-[#A29D95]">
                <span>Key Highlights (one per line)</span>
                <textarea
                  rows={3}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  className="w-full rounded-lg border border-[#F4F0E8]/15 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F4F0E8] focus:border-[#D69E52] focus:outline-none"
                />
              </label>
            </div>

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg border border-[#F4F0E8]/15 px-4 py-2 text-xs font-medium text-[#A29D95] hover:text-[#F4F0E8]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F0E8] px-5 py-2 text-xs font-semibold text-[#070709] hover:bg-[#D69E52]"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save Entry</span>
              </button>
            </div>
          </form>
        )}

        {/* Bento Timeline Cards */}
        <div className="mt-10 grid grid-cols-1 gap-4">
          {entries.map((entry, idx) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.05 }}
              className="bento-card rounded-2xl p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
                <div className="space-y-1.5 lg:col-span-4">
                  <span className="inline-block rounded-full border border-[#D69E52]/35 bg-[#D69E52]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#D69E52] tabular-nums">
                    {entry.period}
                  </span>
                  <p className="pt-1 font-mono text-xs text-[#A29D95]">
                    {entry.organization}
                  </p>
                </div>

                <div className={`space-y-3 ${editMode ? 'lg:col-span-6' : 'lg:col-span-8'}`}>
                  <h3 className="font-display text-xl font-bold text-[#F4F0E8] sm:text-2xl">
                    {entry.role}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A29D95]">
                    {entry.summary}
                  </p>
                  <ul className="space-y-2 pt-1 text-sm text-[#F4F0E8]/90">
                    {entry.highlights.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D69E52]"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {editMode && (
                  <div className="flex items-start gap-2 lg:col-span-2 lg:justify-end">
                    <button
                      type="button"
                      onClick={() => openEdit(entry)}
                      aria-label={`Edit ${entry.role}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#F4F0E8]/15 px-3 py-2 text-xs text-[#A29D95] hover:border-[#D69E52] hover:text-[#F4F0E8]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(entry.id)}
                      aria-label={`Remove ${entry.role}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#F4F0E8]/15 text-[#6E6A64] hover:border-rose-400/60 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
