import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Command, Menu, Pencil, X } from 'lucide-react';
import {
  NAV_ITEMS,
  THEME_OPTIONS,
  type SectionId,
  type ThemeId,
} from '../data/portfolioData';

interface FloatingNavProps {
  activeSection: SectionId;
  scrollProgress: number;
  editMode: boolean;
  theme: ThemeId;
  onChangeTheme: (next: ThemeId) => void;
  onExitEditMode: () => void;
  onNavigate: (id: SectionId) => void;
  onOpenCommandPalette: () => void;
}

export function FloatingNav({
  activeSection,
  scrollProgress,
  editMode,
  theme,
  onChangeTheme,
  onExitEditMode,
  onNavigate,
  onOpenCommandPalette,
}: FloatingNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleLinkClick = (id: SectionId) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-[#F4F0E8]/[0.08] bg-[#070709]/80 backdrop-blur-md">
        {/* Scroll progress hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-[#D69E52]/90"
          style={{ transform: `scaleX(${Math.max(0, Math.min(1, scrollProgress))})` }}
        />

        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
          {/* Left: Minimal wordmark + optional edit-mode indicator */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('home');
              }}
              className="inline-flex items-center gap-2.5 font-display text-sm font-bold tracking-[0.18em] text-[#F4F0E8] whitespace-nowrap transition-colors hover:text-[#D69E52]"
            >
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 rotate-45 bg-[#D69E52]"
              />
              <span>SIFAT HOSSEN</span>
            </a>

            {editMode && (
              <button
                type="button"
                onClick={onExitEditMode}
                title="Click to return to clean visitor view"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D69E52]/50 bg-[#D69E52]/15 px-2.5 py-1 font-mono text-[10px] font-medium text-[#E6B46C] transition-colors hover:bg-[#D69E52] hover:text-[#070709]"
              >
                <Pencil className="h-2.5 w-2.5" aria-hidden="true" />
                <span>Edit Mode · Exit</span>
              </button>
            )}
          </div>

          {/* Center: Clean Linear-style nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 rounded-full border border-[#F4F0E8]/[0.07] bg-[#0B0B0F]/80 px-2 py-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--muted)] hover:text-[var(--fg)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Right: Theme Switcher + Command Palette + Contact CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Color theme switcher"
              className="hidden lg:inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1"
            >
              {THEME_OPTIONS.map((opt) => {
                const active = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    title={`Switch to ${opt.label} theme`}
                    onClick={() => onChangeTheme(opt.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[10px] transition-colors ${
                      active
                        ? 'bg-[var(--fg)] text-[var(--bg)] font-semibold'
                        : 'text-[var(--muted)] hover:text-[var(--fg)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full border border-black/20"
                      style={{ backgroundColor: opt.swatch }}
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenCommandPalette}
              aria-label="Open quick command menu"
              className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-[#F4F0E8]/[0.1] bg-[#0B0B0F] px-3 py-1.5 font-mono text-[11px] text-[#A29D95] transition-colors hover:border-[#D69E52]/50 hover:text-[#F4F0E8]"
            >
              <Command className="h-3 w-3 text-[#D69E52]" aria-hidden="true" />
              <span>Menu</span>
              <kbd className="rounded border border-[#F4F0E8]/15 px-1 py-0.5 text-[10px] text-[#6E6A64]">
                ⌘K
              </kbd>
            </button>

            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('contact');
              }}
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg bg-[#F4F0E8] px-3.5 py-2 text-xs font-semibold tracking-[0.02em] text-[#070709] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#D69E52]"
            >
              <span>Let&apos;s Talk</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#F4F0E8]/15 text-[#F4F0E8] transition-colors hover:border-[#D69E52] md:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-40 flex flex-col justify-between bg-[#070709]/98 backdrop-blur-lg px-6 pb-10 pt-24 md:hidden"
        >
          <nav aria-label="Mobile sections" className="flex flex-col divide-y divide-[#F4F0E8]/[0.08]">
            {NAV_ITEMS.map((item, idx) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  className="flex items-baseline justify-between py-4 transition-colors"
                >
                  <span
                    className={`font-display text-2xl font-semibold tracking-tight ${
                      isActive ? 'text-[#D69E52]' : 'text-[#F4F0E8]'
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="font-mono text-xs text-[#6E6A64] tabular-nums">
                    0{idx + 1}
                  </span>
                </a>
              );
            })}
          </nav>

          <div className="space-y-3 pt-6">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenCommandPalette();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#F4F0E8]/15 px-5 py-3 text-xs font-mono text-[#A29D95]"
            >
              <Command className="h-3.5 w-3.5 text-[#D69E52]" aria-hidden="true" />
              <span>Command Palette</span>
            </button>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('contact');
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#F4F0E8] px-6 py-3.5 text-sm font-semibold text-[#070709]"
            >
              <span>Let&apos;s Talk</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </>
  );
}
