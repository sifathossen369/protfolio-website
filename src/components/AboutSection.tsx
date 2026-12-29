import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Camera,
  Check,
  Copy,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  GITHUB_ORGS,
  TECH_NODES,
  type ProfileData,
  type SectionId,
} from '../data/portfolioData';
import { validatePhotoFile } from '../utils/portfolioLogic';
import { compressImageFileToDataUrl } from '../utils/imageUpload';
import { ScrollRevealCopy, ScrollRevealHeading } from './ScrollRevealText';

interface AboutSectionProps {
  profile: ProfileData;
  editMode: boolean;
  onUpdateProfile: (next: ProfileData) => void;
  onResetProfile: () => void;
  onSelectSkillAndJump: (skillId: string) => void;
  onNavigate: (id: SectionId) => void;
}

export function AboutSection({
  profile,
  editMode,
  onUpdateProfile,
  onResetProfile,
  onSelectSkillAndJump,
}: AboutSectionProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<ProfileData>(profile);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const openEditor = () => {
    setDraft(profile);
    setPhotoError(null);
    setEditing(true);
  };

  const handlePhotoSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const check = validatePhotoFile(file);
    if (!check.valid) {
      setPhotoError(check.error);
      return;
    }

    setPhotoError(null);
    setUploadingPhoto(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      onUpdateProfile({
        ...profile,
        photoUrl: dataUrl,
      });
      setDraft((prev) => ({
        ...prev,
        photoUrl: dataUrl,
      }));
    } catch {
      setPhotoError('Could not load that image. Please try JPG, PNG, or WebP.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = () => {
    setPhotoError(null);
    onUpdateProfile({
      ...profile,
      photoUrl: undefined,
      photoMonochrome: undefined,
    });
    setDraft((prev) => ({
      ...prev,
      photoUrl: undefined,
      photoMonochrome: undefined,
    }));
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...draft,
      name: draft.name.trim() || profile.name,
      role: draft.role.trim() || profile.role,
      email: draft.email.trim() || profile.email,
      phone: draft.phone.trim() || profile.phone,
    });
    setEditing(false);
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(profile.email).catch(() => {});
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative scroll-mt-16 border-t border-[var(--border)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <input
          ref={fileInputRef}
          id="profile-photo-upload"
          type="file"
          accept="image/*"
          onChange={handlePhotoSelect}
          aria-label="Upload your profile photo"
          className="sr-only"
        />

        {/* Airy Editorial Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <p className="font-mono text-xs tracking-[0.16em] text-[var(--accent)]">
              01 · ABOUT
            </p>
            <ScrollRevealHeading
              id="about-heading"
              text="First, solve the problem. Then, write the code."
              className="max-w-2xl font-display text-[clamp(2rem,4vw,3.3rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[var(--fg)]"
            />
          </div>

          {editMode && (
            <button
              type="button"
              onClick={openEditor}
              className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit Profile</span>
            </button>
          )}
        </div>

        {/* Clean, Box-Free 2-Column Editorial Spread (No Duplicate Portrait!) */}
        <div className="mt-14 grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left: Calm Bio & Philosophy */}
          <div className="space-y-8 lg:col-span-7">
            <ScrollRevealCopy className="space-y-5">
              <p className="text-lg leading-[1.75] text-[var(--fg)]/90 sm:text-xl">
                {profile.shortBio}
              </p>
              <p className="text-sm leading-[1.8] text-[var(--muted)] sm:text-[15px]">
                {profile.philosophy}
              </p>
            </ScrollRevealCopy>

            {/* Minimal Core Toolkit List (Hairline-separated, airy) */}
            <div className="border-t border-[var(--border)] pt-7">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-[11px] tracking-[0.12em] text-[var(--subtle)]">
                  CORE TECHNOLOGIES
                </span>
                <span className="font-mono text-[11px] text-[var(--muted)]">
                  Click any skill to trace links
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {TECH_NODES.map((node) => (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => onSelectSkillAndJump(node.id)}
                    className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                      node.statusNote
                        ? 'border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]'
                        : 'border-[var(--border)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]'
                    }`}
                  >
                    {node.shortName || node.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Quiet Hairline-Ruled Identity Details (Zero nested boxes!) */}
          <div className="divide-y divide-[var(--border)] border-y border-[var(--border)] lg:col-span-5">
            <div className="flex items-center justify-between gap-4 py-4">
              <span className="font-mono text-[11px] text-[var(--subtle)]">
                Location
              </span>
              <span className="text-sm font-medium text-[var(--fg)]">
                {profile.location} · {profile.timezone}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 py-4">
              <span className="font-mono text-[11px] text-[var(--subtle)]">
                Email
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 font-mono text-xs text-[var(--fg)] transition-colors hover:text-[var(--accent)]"
              >
                <span>{profile.email}</span>
                {copiedEmail ? (
                  <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[var(--subtle)]" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-4">
              <span className="font-mono text-[11px] text-[var(--subtle)]">
                GitHub
              </span>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs text-[var(--fg)] transition-colors hover:text-[var(--accent)]"
              >
                <span>@sifathossen369</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="flex items-center justify-between gap-4 py-4">
              <span className="font-mono text-[11px] text-[var(--subtle)]">
                LinkedIn
              </span>
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs text-[var(--fg)] transition-colors hover:text-[var(--accent)]"
              >
                <span>md-sifat-hossen</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="py-5">
              <span className="block font-mono text-[11px] text-[var(--subtle)] mb-3">
                Organizations
              </span>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {GITHUB_ORGS.map((org) => (
                  <a
                    key={org.name}
                    href={org.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--fg)] transition-colors hover:text-[var(--accent)]"
                  >
                    <span>{org.name}</span>
                    <ArrowUpRight className="h-3 w-3 text-[var(--subtle)]" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Inline Editor Modal (?edit=1 only) */}
      {editMode && editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <div className="bento-card max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
              <div>
                <h3
                  id="edit-profile-title"
                  className="font-display text-xl font-bold text-[var(--fg)]"
                >
                  Edit Profile &amp; Hero Photo
                </h3>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Saved locally in this browser (?edit=1 mode).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(false)}
                aria-label="Close profile editor"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--fg)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5 text-xs text-[var(--muted)]">
                  <span>Your Name</span>
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
                <label className="block space-y-1.5 text-xs text-[var(--muted)]">
                  <span>Professional Role</span>
                  <input
                    type="text"
                    value={draft.role}
                    onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
                <label className="block space-y-1.5 text-xs text-[var(--muted)]">
                  <span>Location</span>
                  <input
                    type="text"
                    value={draft.location}
                    onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
                <label className="block space-y-1.5 text-xs text-[var(--muted)]">
                  <span>Email Address</span>
                  <input
                    type="email"
                    value={draft.email}
                    onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
                <label className="block space-y-1.5 text-xs text-[var(--muted)]">
                  <span>WhatsApp / Phone</span>
                  <input
                    type="text"
                    value={draft.phone}
                    onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
                <div className="block space-y-1.5 text-xs text-[var(--muted)]">
                  <span>Hero Photo</span>
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingPhoto}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--accent-soft)] px-3 py-2 text-xs font-medium text-[var(--fg)]"
                    >
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{uploadingPhoto ? 'Uploading...' : 'Replace'}</span>
                    </button>
                    {profile.photoUrl && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="rounded-lg border border-[var(--border)] px-3 py-2 text-xs text-[var(--muted)] hover:text-rose-300"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {photoError && (
                <p role="alert" className="font-mono text-xs text-rose-300">
                  {photoError}
                </p>
              )}

              <label className="block space-y-1.5 text-xs text-[var(--muted)]">
                <span>Short Introduction</span>
                <textarea
                  rows={3}
                  value={draft.shortBio}
                  onChange={(e) => setDraft({ ...draft, shortBio: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    onResetProfile();
                    setEditing(false);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--fg)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Defaults</span>
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="rounded-lg border border-[var(--border)] px-4 py-2 text-xs font-medium text-[var(--muted)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-[var(--accent-fg)]"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save Profile</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
