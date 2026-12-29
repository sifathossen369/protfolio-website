import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Code2, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';

interface ProjectDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
}

/**
 * Quiet, editorial case-study slide-over drawer (inspired by Paco / Rauno / Linear).
 */
export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  useEffect(() => {
    if (!project) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-project-title"
          className="fixed inset-0 z-50 flex justify-end"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-[3px]"
          />

          {/* Slide-over panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className="relative z-10 flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-[var(--border)] bg-[#0F0F12] px-7 py-8 sm:px-10"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-5">
              <span className="font-mono text-xs text-[var(--subtle)]">
                {project.index} · {project.category} · {project.year}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--muted)] transition-colors hover:bg-white/[0.06] hover:text-[var(--fg)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-8 py-8">
              <div className="space-y-3">
                <h2
                  id="drawer-project-title"
                  className="font-display text-2xl font-bold leading-snug tracking-tight text-[var(--fg)] sm:text-3xl"
                >
                  {project.title}
                </h2>
                <p className="text-sm leading-relaxed text-[var(--muted)] sm:text-[15px]">
                  {project.summary}
                </p>
              </div>

              <div className="space-y-2 border-t border-[var(--border)] pt-6">
                <h3 className="font-mono text-[11px] tracking-[0.1em] uppercase text-[var(--subtle)]">
                  Problem
                </h3>
                <p className="text-sm leading-relaxed text-[var(--fg)]/85">
                  {project.problem}
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-mono text-[11px] tracking-[0.1em] uppercase text-[var(--subtle)]">
                  Architecture
                </h3>
                <p className="text-sm leading-relaxed text-[var(--fg)]/85">
                  {project.architectureNote}
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="font-mono text-[11px] tracking-[0.1em] uppercase text-[var(--subtle)]">
                  Key Highlights
                </h3>
                <ul className="space-y-2.5 text-sm leading-relaxed text-[var(--fg)]/85">
                  {project.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="font-mono text-[11px] tracking-[0.1em] uppercase text-[var(--subtle)]">
                  Stack
                </h3>
                <p className="font-mono text-xs leading-relaxed text-[var(--muted)]">
                  {project.stack.join(' · ')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-6">
              {project.liveUrl && project.liveUrl !== project.githubUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-[#0B0807] transition-opacity hover:opacity-90"
                >
                  <span>Visit Live App</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-4 py-2.5 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>View on GitHub</span>
              </a>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
