import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Code2,
  Eye,
  Pencil,
  RotateCcw,
  Workflow,
  X,
} from 'lucide-react';
import type { ProjectCategory, ProjectItem } from '../data/portfolioData';
import { filterProjects, validateProjectDraft } from '../utils/portfolioLogic';
import { ScrollRevealCopy, ScrollRevealHeading } from './ScrollRevealText';
import { RagPipelineSimulator } from './RagPipelineSimulator';
import { ProjectPreviewCanvas } from './ProjectPreviewCanvas';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  editMode: boolean;
  onUpdateProject: (updated: ProjectItem) => void;
  onResetProjects: () => void;
}

const CATEGORIES: ProjectCategory[] = ['All', 'AI & Agents', 'Data & ML'];

interface StackedProjectCardProps {
  project: ProjectItem;
  index: number;
  editMode: boolean;
  onOpenInspector: (project: ProjectItem, startInEdit?: boolean) => void;
  onJumpToSimulator: () => void;
}

/**
 * Scroll-linked 3D Sticky Stacking Digital Showcase Card with
 * rotating conic laser border and live animated telemetry preview.
 */
function StackedProjectCard({
  project,
  index,
  editMode,
  onOpenInspector,
  onJumpToSimulator,
}: StackedProjectCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'start start'],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [48, 0]);

  const stickyTop = 88 + index * 24;

  return (
    <div
      ref={cardRef}
      style={{ top: `${stickyTop}px` }}
      className="lg:sticky mb-8 last:mb-0"
    >
      <motion.article
        style={{ scale, y, opacity: 1, willChange: 'transform' }}
        className="conic-border-shell"
      >
        <div className="conic-border-inner grid grid-cols-1 gap-0 lg:grid-cols-12">
          {/* Left: Live Animated Digital Showcase Stage */}
          <div className="relative lg:col-span-7">
            <button
              type="button"
              onClick={() => onOpenInspector(project, false)}
              aria-label={`Inspect case study for ${project.title}`}
              className="group relative block h-full min-h-[290px] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--bg)] text-left sm:min-h-[340px] lg:border-b-0 lg:border-r lg:min-h-[390px]"
            >
              <ProjectPreviewCanvas projectId={project.id} />

              <div className="absolute right-4 top-4 z-30 opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 translate-y-1">
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--surface)]/95 px-3 py-1 font-mono text-[10px] font-medium text-[var(--accent)] shadow-lg">
                  <span>Open Deep Dive</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </div>
            </button>
          </div>

          {/* Right: Sharp Editorial Details */}
          <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--accent-soft)] px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.06em] uppercase text-[var(--accent)]">
                  <span>{project.index}</span>
                  <span>·</span>
                  <span>{project.category}</span>
                </span>
                <span className="font-mono text-xs text-[var(--subtle)] tabular-nums">
                  {project.year}
                </span>
              </div>

              <h3 className="font-display text-2xl font-bold leading-tight tracking-[-0.02em] text-[var(--fg)] sm:text-[26px]">
                {project.title}
              </h3>

              <p className="text-sm leading-relaxed text-[var(--muted)]">
                {project.summary}
              </p>

              <ul className="space-y-2 border-t border-[var(--border)] pt-4 text-xs leading-relaxed text-[var(--fg)]/85">
                {project.features.slice(0, 2).map((feat, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[var(--border)] bg-[var(--bg)]/80 px-2 py-1 font-mono text-[11px] text-[var(--fg)]/85"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenInspector(project, false)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-fg)] transition-transform hover:-translate-y-0.5"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Case Study</span>
                </button>

                {project.interactiveDemo === 'rag-simulator' && (
                  <button
                    type="button"
                    onClick={onJumpToSimulator}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--accent-soft)] px-3 py-2 text-xs font-medium text-[var(--fg)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
                  >
                    <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Live Graph</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                {project.liveUrl && project.liveUrl !== project.githubUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--accent)] hover:underline"
                  >
                    <span>Live</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs text-[var(--muted)] hover:text-[var(--fg)]"
                >
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
                {editMode && (
                  <button
                    type="button"
                    onClick={() => onOpenInspector(project, true)}
                    aria-label={`Edit ${project.title}`}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] px-2 py-1 font-mono text-[11px] text-[var(--accent)]"
                  >
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export function ProjectsSection({
  projects,
  editMode,
  onUpdateProject,
  onResetProjects,
}: ProjectsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const [draftTitle, setDraftTitle] = useState('');
  const [draftCategory, setDraftCategory] =
    useState<Exclude<ProjectCategory, 'All'>>('AI & Agents');
  const [draftYear, setDraftYear] = useState('');
  const [draftSummary, setDraftSummary] = useState('');
  const [draftProblem, setDraftProblem] = useState('');
  const [draftArchitectureNote, setDraftArchitectureNote] = useState('');
  const [draftStackText, setDraftStackText] = useState('');
  const [draftFeaturesText, setDraftFeaturesText] = useState('');
  const [draftLiveUrl, setDraftLiveUrl] = useState('');
  const [draftGithubUrl, setDraftGithubUrl] = useState('');
  const [draftError, setDraftError] = useState<string | null>(null);

  const visibleProjects = filterProjects(projects, selectedCategory);
  const activeProject = projects.find((p) => p.id === activeProjectId) ?? null;

  useEffect(() => {
    if (!activeProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveProjectId(null);
        setIsEditing(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeProject]);

  const populateEditFields = (project: ProjectItem) => {
    setDraftTitle(project.title);
    setDraftCategory(project.category);
    setDraftYear(project.year);
    setDraftSummary(project.summary);
    setDraftProblem(project.problem);
    setDraftArchitectureNote(project.architectureNote);
    setDraftStackText(project.stack.join(', '));
    setDraftFeaturesText(project.features.join('\n'));
    setDraftLiveUrl(project.liveUrl);
    setDraftGithubUrl(project.githubUrl);
    setDraftError(null);
  };

  const openInspector = (project: ProjectItem, startInEdit = false) => {
    setActiveProjectId(project.id);
    setDraftError(null);
    if (startInEdit && editMode) {
      populateEditFields(project);
      setIsEditing(true);
    } else {
      setIsEditing(false);
    }
  };

  const handleSaveProject = (e: FormEvent) => {
    e.preventDefault();
    if (!activeProject) return;

    const result = validateProjectDraft({
      title: draftTitle,
      category: draftCategory,
      year: draftYear,
      summary: draftSummary,
      problem: draftProblem,
      architectureNote: draftArchitectureNote,
      stackText: draftStackText,
      featuresText: draftFeaturesText,
      liveUrl: draftLiveUrl,
      githubUrl: draftGithubUrl,
    });

    if (!result.valid) {
      setDraftError(result.error);
      return;
    }

    onUpdateProject({
      ...activeProject,
      title: draftTitle.trim(),
      category: draftCategory,
      year: draftYear.trim() || activeProject.year,
      summary: draftSummary.trim() || activeProject.summary,
      problem: draftProblem.trim(),
      architectureNote:
        draftArchitectureNote.trim() || activeProject.architectureNote,
      stack: result.parsedStack,
      features: result.parsedFeatures,
      liveUrl: draftLiveUrl.trim(),
      githubUrl: draftGithubUrl.trim(),
      isPlaceholder: false,
    });

    setIsEditing(false);
    setDraftError(null);
  };

  const jumpToSimulator = () => {
    document.getElementById('rag-simulator')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  };

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative scroll-mt-16 border-t border-[var(--border)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Header + Sliding Filter Bar */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <p className="font-mono text-xs tracking-[0.14em] text-[var(--accent)]">
              02 · INTERACTIVE DIGITAL SHOWCASE
            </p>
            <ScrollRevealHeading
              id="projects-heading"
              text="Featured Systems"
              className="font-display text-[clamp(2.2rem,4.8vw,4.2rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[var(--fg)]"
            />
            <ScrollRevealCopy>
              <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
                Scroll through the stacked showcase cards with live animated system
                telemetry, rotating laser borders, and an interactive LangGraph + RAG
                execution simulator.
              </p>
            </ScrollRevealCopy>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter projects by category"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1"
            >
              {CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedCategory(category)}
                    className={`relative rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'text-[var(--accent-fg)]'
                        : 'text-[var(--muted)] hover:text-[var(--fg)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="project-filter-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-lg bg-[var(--accent)]"
                      />
                    )}
                    <span className="relative z-10">
                      {category === 'All' ? 'All Systems' : category}
                    </span>
                  </button>
                );
              })}
            </div>

            {editMode && (
              <button
                type="button"
                onClick={onResetProjects}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2 text-xs text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--accent)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* 3D Sticky Stacking Digital Showcase Deck */}
        <div className="mt-12 pb-6">
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project, idx) => (
              <StackedProjectCard
                key={project.id}
                project={project}
                index={idx}
                editMode={editMode}
                onOpenInspector={openInspector}
                onJumpToSimulator={jumpToSimulator}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Live Interactive LangGraph + RAG Pipeline Simulator */}
        <div className="mt-16">
          <RagPipelineSimulator />
        </div>
      </div>

      {/* Case Study Lightbox & (?edit=1) Editor */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6"
        >
          <div className="bento-card relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface)] px-6 py-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-[var(--muted)]">
                <span className="text-[var(--accent)]">{activeProject.index}.</span>
                <span>{activeProject.category}</span>
                <span aria-hidden="true">/</span>
                <span>{activeProject.year}</span>
              </div>

              <div className="flex items-center gap-2">
                {editMode && !isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      populateEditFields(activeProject);
                      setIsEditing(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3.5 py-2 text-xs font-medium text-[var(--fg)] hover:border-[var(--border-strong)]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit Project</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setActiveProjectId(null);
                    setIsEditing(false);
                  }}
                  aria-label="Close case study"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto p-6 sm:p-8">
              {!isEditing ? (
                <div className="space-y-7">
                  <div className="space-y-2.5">
                    <h3
                      id="case-study-title"
                      className="font-display text-2xl font-bold tracking-tight text-[var(--fg)] sm:text-3xl"
                    >
                      {activeProject.title}
                    </h3>
                    <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                      {activeProject.summary}
                    </p>
                  </div>

                  <div className="aspect-[16/9] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]">
                    <ProjectPreviewCanvas projectId={activeProject.id} />
                  </div>

                  <div className="grid grid-cols-1 gap-6 border-y border-[var(--border)] py-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <h4 className="font-mono text-xs tracking-[0.1em] text-[var(--accent)]">
                        PROBLEM BEING SOLVED
                      </h4>
                      <p className="text-sm leading-relaxed text-[var(--fg)]/90">
                        {activeProject.problem}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-mono text-xs tracking-[0.1em] text-[var(--accent)]">
                        ARCHITECTURAL APPROACH
                      </h4>
                      <p className="text-sm leading-relaxed text-[var(--fg)]/90">
                        {activeProject.architectureNote}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
                    <div className="space-y-3 md:col-span-7">
                      <h4 className="font-mono text-xs tracking-[0.1em] text-[var(--subtle)]">
                        KEY CAPABILITIES
                      </h4>
                      <ul className="space-y-2.5 text-sm leading-relaxed text-[var(--fg)]/90">
                        {activeProject.features.map((feature, i) => (
                          <li key={i} className="flex items-start gap-3">
                            <span className="font-mono text-xs text-[var(--accent)] tabular-nums">
                              0{i + 1}
                            </span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-5 md:col-span-5">
                      <div className="space-y-2">
                        <h4 className="font-mono text-xs tracking-[0.1em] text-[var(--subtle)]">
                          TECHNOLOGY STACK
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {activeProject.stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-xs text-[var(--fg)]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2.5 pt-2">
                        <a
                          href={activeProject.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-between rounded-lg bg-[var(--fg)] px-4 py-3 text-xs font-semibold text-[var(--bg)] hover:opacity-90"
                        >
                          <span>View GitHub Code</span>
                          <Code2 className="h-4 w-4" aria-hidden="true" />
                        </a>
                        {activeProject.liveUrl !== activeProject.githubUrl && (
                          <a
                            href={activeProject.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-between rounded-lg bg-[var(--accent)] px-4 py-3 text-xs font-semibold text-[var(--accent-fg)] hover:brightness-110"
                          >
                            <span>Open Live Deployment</span>
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSaveProject} className="space-y-5">
                  <div className="space-y-1">
                    <h3
                      id="case-study-title"
                      className="font-display text-2xl font-bold text-[var(--fg)]"
                    >
                      Edit Project Details
                    </h3>
                    <p className="text-xs text-[var(--muted)]">
                      Saved locally in this browser (?edit=1 mode).
                    </p>
                  </div>

                  {draftError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-rose-400/40 bg-rose-950/30 px-4 py-3 text-xs text-rose-200"
                    >
                      {draftError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <label className="block space-y-1.5 text-xs text-[var(--muted)] sm:col-span-2">
                      <span>Project Name</span>
                      <input
                        type="text"
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </label>
                    <label className="block space-y-1.5 text-xs text-[var(--muted)]">
                      <span>Category</span>
                      <select
                        value={draftCategory}
                        onChange={(e) =>
                          setDraftCategory(
                            e.target.value as Exclude<ProjectCategory, 'All'>
                          )
                        }
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                      >
                        <option value="AI & Agents">AI &amp; Agents</option>
                        <option value="Data & ML">Data &amp; ML</option>
                      </select>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <label className="block space-y-1.5 text-xs text-[var(--muted)] sm:col-span-2">
                      <span>Technology Stack (comma-separated)</span>
                      <input
                        type="text"
                        value={draftStackText}
                        onChange={(e) => setDraftStackText(e.target.value)}
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </label>
                    <label className="block space-y-1.5 text-xs text-[var(--muted)]">
                      <span>Year</span>
                      <input
                        type="text"
                        value={draftYear}
                        onChange={(e) => setDraftYear(e.target.value)}
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="block space-y-1.5 text-xs text-[var(--muted)]">
                    <span>Executive Summary</span>
                    <textarea
                      rows={2}
                      value={draftSummary}
                      onChange={(e) => setDraftSummary(e.target.value)}
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block space-y-1.5 text-xs text-[var(--muted)]">
                      <span>Problem Being Solved</span>
                      <textarea
                        rows={3}
                        value={draftProblem}
                        onChange={(e) => setDraftProblem(e.target.value)}
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </label>
                    <label className="block space-y-1.5 text-xs text-[var(--muted)]">
                      <span>Architectural Approach</span>
                      <textarea
                        rows={3}
                        value={draftArchitectureNote}
                        onChange={(e) => setDraftArchitectureNote(e.target.value)}
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="block space-y-1.5 text-xs text-[var(--muted)]">
                    <span>Key Capabilities (one per line)</span>
                    <textarea
                      rows={3}
                      value={draftFeaturesText}
                      onChange={(e) => setDraftFeaturesText(e.target.value)}
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block space-y-1.5 text-xs text-[var(--muted)]">
                      <span>Live Demo URL</span>
                      <input
                        type="url"
                        value={draftLiveUrl}
                        onChange={(e) => setDraftLiveUrl(e.target.value)}
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </label>
                    <label className="block space-y-1.5 text-xs text-[var(--muted)]">
                      <span>GitHub Source URL</span>
                      <input
                        type="url"
                        value={draftGithubUrl}
                        onChange={(e) => setDraftGithubUrl(e.target.value)}
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-end gap-3 border-t border-[var(--border)] pt-4">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="rounded-lg border border-[var(--border)] px-4 py-2 text-xs font-medium text-[var(--muted)]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-[var(--accent-fg)]"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
