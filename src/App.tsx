import { useEffect, useState, type FormEvent } from 'react';
import { motion, MotionConfig } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Github,
  Linkedin,
  Mail,
  MessageSquare,
  Send,
} from 'lucide-react';
import {
  DEFAULT_EXPERIENCE,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  GITHUB_ORGS,
  TECH_NODES,
  type ProjectItem,
} from './data/portfolioData';
import {
  buildTechnicalSummaryText,
  computeActiveSection,
  formatMailtoHref,
  validateContactInquiry,
  type ContactInquiryInput,
} from './utils/portfolioLogic';
import { buildWhatsAppUrl } from './utils/chatAssistant';
import { ProjectDrawer } from './components/ProjectDrawer';

const SECTIONS = [
  { id: 'about' as const, label: 'About' },
  { id: 'projects' as const, label: 'Projects' },
  { id: 'expertise' as const, label: 'Stack' },
  { id: 'experience' as const, label: 'Journey' },
  { id: 'contact' as const, label: 'Contact' },
];

const STACK_GROUPS = [
  {
    label: 'Web & Languages',
    items: ['Python', 'JavaScript', 'React', 'HTML', 'CSS'],
  },
  {
    label: 'Data & ML',
    items: ['Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow', 'PyTorch'],
  },
  {
    label: 'AI & Agents',
    items: ['RAG', 'LangGraph', 'LangChain', 'Langflow', 'CrewAI'],
  },
  {
    label: 'Tools & Track',
    items: ['Git', 'GitHub', 'VS Code', 'FDE (In Progress)'],
  },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<string>('about');
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Subtle contact form state
  const [form, setForm] = useState<ContactInquiryInput>({
    name: '',
    email: '',
    scope: 'AI Agents & ML',
    message: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [sentState, setSentState] = useState<'idle' | 'sending' | 'sent' | 'handoff'>('idle');

  // Quiet scroll-spy for left sidebar nav
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const rects = SECTIONS.map((s) => {
        const el = document.getElementById(s.id);
        return el ? { id: s.id, top: el.offsetTop, height: el.offsetHeight } : null;
      }).filter((r): r is NonNullable<typeof r> => r !== null);
      setActiveSection(computeActiveSection(rects, window.scrollY, window.innerHeight));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(DEFAULT_PROFILE.email).catch(() => {});
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleDownloadSummary = () => {
    const txt = buildTechnicalSummaryText(
      DEFAULT_PROFILE,
      DEFAULT_PROJECTS,
      DEFAULT_EXPERIENCE,
      TECH_NODES
    );
    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Md_Sifat_Hossen_Summary.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const check = validateContactInquiry(form);
    if (!check.valid) {
      const firstErr = Object.values(check.errors).find(Boolean) ?? 'Please fill all fields.';
      setFormError(firstErr);
      return;
    }
    setFormError(null);
    setSentState('sending');
    try {
      const res = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(DEFAULT_PROFILE.email)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim(),
            scope: form.scope,
            message: form.message.trim(),
            _subject: `[Portfolio] ${form.name.trim()}`,
          }),
        }
      );
      setSentState(res.ok ? 'sent' : 'handoff');
    } catch {
      setSentState('handoff');
    }
  };

  const whatsappHref = buildWhatsAppUrl(
    DEFAULT_PROFILE.phone,
    form.message.trim()
      ? `Hi ${DEFAULT_PROFILE.name}, I'm ${form.name.trim()}.\n\n${form.message.trim()}`
      : `Hi ${DEFAULT_PROFILE.name}, I visited your portfolio and would like to connect.`
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[var(--bg)] text-[var(--fg)]">
        {/* Subtle single warm ambient glow at top-left (zero noise) */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 h-[520px] w-[520px] -translate-x-1/3 -translate-y-1/3 rounded-full opacity-[0.09] blur-[120px]"
          style={{ background: 'var(--accent)' }}
        />

        <div className="relative mx-auto flex min-h-screen max-w-[1160px] flex-col px-6 sm:px-10 lg:flex-row lg:gap-20">
          {/* ==============================================================
              LEFT STICKY COLUMN (Brittany Chiang × Paco Coursey inspired)
              Quiet identity, single blended portrait, clean vertical nav
              ============================================================== */}
          <header className="flex flex-col justify-between pt-14 pb-10 lg:sticky lg:top-0 lg:h-screen lg:w-[370px] lg:shrink-0 lg:py-20">
            <div className="space-y-8">
              {/* Single tasteful seamless cutout portrait over subtle accent orb */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex h-36 w-36 items-end justify-center overflow-hidden rounded-full border border-[var(--border)] bg-[var(--surface)]"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-75"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 35%, rgba(240,100,59,0.55) 0%, rgba(19,19,22,0) 72%)',
                  }}
                />
                <img
                  src="/images/sifat-portrait-cutout.webp"
                  alt="Md Sifat Hossen"
                  className="sidebar-portrait-mask relative z-10 h-[94%] w-auto object-contain object-bottom"
                />
              </motion.div>

              {/* Identity */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-3"
              >
                <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-[var(--fg)] sm:text-[42px] sm:leading-[1.05]">
                  {DEFAULT_PROFILE.name}
                </h1>
                <p className="text-[15px] font-medium text-[var(--fg)]/90">
                  Web &amp; AI Developer · Aspiring FDE
                </p>
                <p className="max-w-xs text-sm leading-relaxed text-[var(--muted)]">
                  Building AI agents, machine learning models, and clean web
                  systems with Team Zulfikar from Dhaka, Bangladesh.
                </p>
              </motion.div>

              {/* Quiet Scroll-Spy Vertical Nav (Desktop) */}
              <nav aria-label="Section navigation" className="hidden lg:block pt-4">
                <ul className="space-y-2.5">
                  {SECTIONS.map((s) => {
                    const active = activeSection === s.id;
                    return (
                      <li key={s.id}>
                        <a
                          href={`#${s.id}`}
                          className="group inline-flex items-center gap-3.5 py-1 text-xs font-medium tracking-[0.12em] uppercase transition-colors"
                        >
                          <span
                            aria-hidden="true"
                            className={`h-px transition-all duration-300 ${
                              active
                                ? 'w-12 bg-[var(--accent)]'
                                : 'w-6 bg-[var(--subtle)] group-hover:w-10 group-hover:bg-[var(--fg)]'
                            }`}
                          />
                          <span
                            className={
                              active
                                ? 'text-[var(--fg)]'
                                : 'text-[var(--subtle)] group-hover:text-[var(--fg)]'
                            }
                          >
                            {s.label}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            {/* Bottom Quiet Social Icons */}
            <div className="mt-10 flex items-center gap-5 text-[var(--muted)] lg:mt-0">
              <a
                href={DEFAULT_PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="transition-colors hover:text-[var(--fg)]"
              >
                <Github className="h-[19px] w-[19px]" aria-hidden="true" />
              </a>
              <a
                href={DEFAULT_PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="transition-colors hover:text-[var(--fg)]"
              >
                <Linkedin className="h-[19px] w-[19px]" aria-hidden="true" />
              </a>
              <a
                href={`mailto:${DEFAULT_PROFILE.email}`}
                aria-label="Email"
                className="transition-colors hover:text-[var(--fg)]"
              >
                <Mail className="h-[19px] w-[19px]" aria-hidden="true" />
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="transition-colors hover:text-[var(--accent)]"
              >
                <MessageSquare className="h-[19px] w-[19px]" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={handleDownloadSummary}
                title="Download Technical Summary (.txt)"
                className="ml-auto inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--subtle)] transition-colors hover:text-[var(--fg)]"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Resume Brief</span>
              </button>
            </div>
          </header>

          {/* ==============================================================
              RIGHT SCROLLING EDITORIAL COLUMN
              Generous whitespace, zero nested boxes, effortless scanning
              ============================================================== */}
          <main className="flex-1 pb-24 lg:py-20">
            {/* 01 · ABOUT */}
            <motion.section
              id="about"
              aria-labelledby="about-heading"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="scroll-mt-20 space-y-5 pb-24"
            >
              <h2
                id="about-heading"
                className="font-mono text-xs font-medium tracking-[0.14em] uppercase text-[var(--accent)] lg:sr-only"
              >
                About
              </h2>
              <p className="text-[15px] leading-[1.85] text-[var(--muted)] sm:text-base">
                I&apos;m a developer based in Dhaka focused on practical{' '}
                <span className="text-[var(--fg)] font-medium">AI Agents</span>,{' '}
                <span className="text-[var(--fg)] font-medium">Machine Learning</span>,
                and{' '}
                <span className="text-[var(--fg)] font-medium">Deep Learning</span>. I
                currently lead{' '}
                <a
                  href="https://github.com/TeamZulfikar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--fg)] underline decoration-[var(--border)] underline-offset-4 transition-colors hover:decoration-[var(--accent)]"
                >
                  Team Zulfikar
                </a>
                , building real-world systems around procurement oversight and
                district-level outbreak forecasting.
              </p>
              <p className="text-[15px] leading-[1.85] text-[var(--muted)] sm:text-base">
                I work across Python, LangGraph, LangChain, CrewAI, RAG, TensorFlow,
                PyTorch, Scikit-learn, and React — actively progressing toward{' '}
                <span className="text-[var(--fg)] font-medium">
                  Forward Deployed Engineering (FDE)
                </span>
                . My guiding principle from GitHub:{' '}
                <em className="text-[var(--fg)]/90">
                  &ldquo;First, solve the problem. Then, write the code.&rdquo;
                </em>
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 font-mono text-xs text-[var(--subtle)]">
                {GITHUB_ORGS.map((org) => (
                  <a
                    key={org.name}
                    href={org.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-[var(--fg)]"
                  >
                    <span>{org.name}</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </motion.section>

            {/* 02 · SELECTED PROJECTS (Hover-Spotlight Editorial List) */}
            <section
              id="projects"
              aria-labelledby="projects-heading"
              className="scroll-mt-20 space-y-8 pb-24"
            >
              <h2
                id="projects-heading"
                className="font-mono text-xs font-medium tracking-[0.14em] uppercase text-[var(--accent)]"
              >
                Selected Projects
              </h2>

              <div
                className="space-y-2"
                onMouseLeave={() => setHoveredProjectId(null)}
              >
                {DEFAULT_PROJECTS.map((project, idx) => {
                  const dimmed =
                    hoveredProjectId !== null && hoveredProjectId !== project.id;

                  return (
                    <motion.article
                      key={project.id}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.5,
                        delay: idx * 0.06,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      onMouseEnter={() => setHoveredProjectId(project.id)}
                      className={`group -mx-4 rounded-xl border border-transparent p-4 transition-all duration-300 sm:-mx-5 sm:p-5 ${
                        dimmed
                          ? 'lg:opacity-45'
                          : 'hover:border-[var(--border)] hover:bg-[var(--surface)]/75'
                      }`}
                    >
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:gap-6">
                        <div className="pt-1 font-mono text-[11px] text-[var(--subtle)] sm:col-span-2 tabular-nums">
                          {project.index} · {project.year}
                        </div>

                        <div className="space-y-2.5 sm:col-span-10">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedProject(project)}
                              className="inline-flex items-center gap-1.5 text-left font-display text-lg font-semibold text-[var(--fg)] transition-colors group-hover:text-[var(--accent)]"
                            >
                              <span>{project.title}</span>
                              <ArrowUpRight
                                className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                aria-hidden="true"
                              />
                            </button>
                          </div>

                          <p className="text-sm leading-relaxed text-[var(--muted)]">
                            {project.summary}
                          </p>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <p className="font-mono text-[11px] text-[var(--subtle)]">
                              {project.stack.slice(0, 5).join(' · ')}
                            </p>

                            <div className="flex items-center gap-4 font-mono text-[11px]">
                              {project.liveUrl &&
                                project.liveUrl !== project.githubUrl && (
                                  <a
                                    href={project.liveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[var(--accent)] hover:underline"
                                  >
                                    Live ↗
                                  </a>
                                )}
                              <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[var(--muted)] hover:text-[var(--fg)]"
                              >
                                GitHub ↗
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </section>

            {/* 03 · STACK (Clean Hairline Index — zero cluttered web) */}
            <section
              id="expertise"
              aria-labelledby="stack-heading"
              className="scroll-mt-20 space-y-6 pb-24"
            >
              <h2
                id="stack-heading"
                className="font-mono text-xs font-medium tracking-[0.14em] uppercase text-[var(--accent)]"
              >
                Stack
              </h2>

              <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
                {STACK_GROUPS.map((group) => (
                  <div
                    key={group.label}
                    className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                  >
                    <span className="font-mono text-xs text-[var(--subtle)] sm:col-span-4">
                      {group.label}
                    </span>
                    <p className="text-sm text-[var(--fg)]/90 sm:col-span-8">
                      {group.items.join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 04 · JOURNEY (Quiet Timeline) */}
            <section
              id="experience"
              aria-labelledby="journey-heading"
              className="scroll-mt-20 space-y-8 pb-24"
            >
              <h2
                id="journey-heading"
                className="font-mono text-xs font-medium tracking-[0.14em] uppercase text-[var(--accent)]"
              >
                Journey
              </h2>

              <div className="space-y-10">
                {DEFAULT_EXPERIENCE.map((exp, idx) => (
                  <motion.div
                    key={exp.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: idx * 0.05 }}
                    className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:gap-6"
                  >
                    <p className="pt-1 font-mono text-[11px] text-[var(--subtle)] sm:col-span-3">
                      {exp.period}
                    </p>
                    <div className="space-y-2 sm:col-span-9">
                      <h3 className="font-display text-base font-semibold text-[var(--fg)]">
                        {exp.role}
                      </h3>
                      <p className="font-mono text-xs text-[var(--accent)]">
                        {exp.organization}
                      </p>
                      <p className="text-sm leading-relaxed text-[var(--muted)]">
                        {exp.summary}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* 05 · CONTACT (Minimal & Direct) */}
            <section
              id="contact"
              aria-labelledby="contact-heading"
              className="scroll-mt-20 space-y-8 border-t border-[var(--border)] pt-16"
            >
              <div className="space-y-3">
                <h2
                  id="contact-heading"
                  className="font-mono text-xs font-medium tracking-[0.14em] uppercase text-[var(--accent)]"
                >
                  Contact
                </h2>
                <p className="font-display text-2xl font-bold tracking-tight text-[var(--fg)] sm:text-3xl">
                  Let&apos;s build something useful.
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-xs">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 text-[var(--muted)] transition-colors hover:text-[var(--fg)]"
                  >
                    <span>{DEFAULT_PROFILE.email}</span>
                    {copiedEmail ? (
                      <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                  <span aria-hidden="true" className="text-[var(--subtle)]">
                    ·
                  </span>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--accent)] hover:underline"
                  >
                    WhatsApp {DEFAULT_PROFILE.phone} ↗
                  </a>
                </div>
              </div>

              {sentState === 'sent' || sentState === 'handoff' ? (
                <div className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
                  <p className="font-display text-lg font-semibold text-[var(--fg)]">
                    {sentState === 'sent'
                      ? 'Message sent.'
                      : 'Brief ready to send.'}
                  </p>
                  <p className="text-sm text-[var(--muted)]">
                    {sentState === 'sent'
                      ? `Thanks ${form.name}. Your note was dispatched to ${DEFAULT_PROFILE.email}.`
                      : `Send directly via WhatsApp or your mail app below.`}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[#0B0807]"
                    >
                      Send via WhatsApp
                    </a>
                    <a
                      href={formatMailtoHref(DEFAULT_PROFILE.email, form)}
                      className="rounded-lg border border-[var(--border)] px-4 py-2 text-xs font-medium text-[var(--fg)]"
                    >
                      Open Mail App
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSentState('idle');
                        setForm({ name: '', email: '', scope: 'AI Agents & ML', message: '' });
                      }}
                      className="text-xs text-[var(--muted)] hover:text-[var(--fg)]"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Your name"
                      aria-label="Your name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--fg)] placeholder:text-[var(--subtle)] focus:border-[var(--accent)] focus:outline-none"
                    />
                    <input
                      type="email"
                      placeholder="Email address"
                      aria-label="Email address"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--fg)] placeholder:text-[var(--subtle)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <textarea
                    rows={4}
                    placeholder="Short message about your project or idea..."
                    aria-label="Project message"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--fg)] placeholder:text-[var(--subtle)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  {formError && (
                    <p role="alert" className="text-xs text-rose-400">
                      {formError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={sentState === 'sending'}
                    className="inline-flex items-center gap-2 rounded-lg bg-[var(--fg)] px-5 py-2.5 text-xs font-semibold text-[var(--bg)] transition-colors hover:bg-[var(--accent)] hover:text-[#0B0807] disabled:opacity-60"
                  >
                    <span>{sentState === 'sending' ? 'Sending...' : 'Send Message'}</span>
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </form>
              )}
            </section>

            {/* Quiet Footer */}
            <footer className="mt-20 border-t border-[var(--border)] pt-6 font-mono text-[11px] text-[var(--subtle)]">
              {DEFAULT_PROFILE.name} · {DEFAULT_PROFILE.location} · © {new Date().getFullYear()}
            </footer>
          </main>
        </div>

        {/* Slide-Over Project Case Study Drawer */}
        <ProjectDrawer
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      </div>
    </MotionConfig>
  );
}
