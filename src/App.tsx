import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { motion, MotionConfig } from 'motion/react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  Github,
  Linkedin,
  Mail,
  MessageSquare,
  Send,
  Sparkles,
  Workflow,
  X,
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
import { buildVCardContent, buildWhatsAppUrl } from './utils/chatAssistant';
import { RagPipelineSimulator } from './components/RagPipelineSimulator';

const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'lab', label: 'AI Lab' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
];

const PROJECT_THEME: Record<
  string,
  { bg: string; badge: string; accent: string; metric: string; metricLabel: string }
> = {
  'civicaudit-ai': {
    bg: 'bg-[#EFEBFD]',
    badge: 'bg-white/90 text-[#4F46E5] border-[#4F46E5]/20',
    accent: '#4F46E5',
    metric: '75 Tests Passing',
    metricLabel: 'FastAPI · MCP · Next.js 16',
  },
  'dengue-forecasting-64': {
    bg: 'bg-[#E2F5EE]',
    badge: 'bg-white/90 text-[#047857] border-[#047857]/20',
    accent: '#047857',
    metric: 'MAE 8.61 (−73.1%)',
    metricLabel: '63 / 64 Districts Outperformed',
  },
  'agri-loan-risk': {
    bg: 'bg-[#FFF0E5]',
    badge: 'bg-white/90 text-[#C2410C] border-[#C2410C]/20',
    accent: '#D9481E',
    metric: '30,660 Observations',
    metricLabel: 'Climate + Financial ML Study',
  },
};

const SKILL_BLOCKS = [
  {
    title: 'Web & Languages',
    subtitle: 'Clean, responsive interfaces & Python backends',
    bg: 'bg-[#E6F2FE]',
    ink: 'text-[#1D4ED8]',
    border: 'border-[#1D4ED8]/15',
    items: ['Python', 'JavaScript', 'React', 'HTML', 'CSS'],
  },
  {
    title: 'Data & Machine Learning',
    subtitle: 'Structured pipelines, EDA & classical modeling',
    bg: 'bg-[#E2F5EE]',
    ink: 'text-[#047857]',
    border: 'border-[#047857]/15',
    items: ['Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow', 'PyTorch'],
  },
  {
    title: 'AI Agents & RAG',
    subtitle: 'Multi-agent graphs, orchestration & grounded LLMs',
    bg: 'bg-[#EFEBFD]',
    ink: 'text-[#4F46E5]',
    border: 'border-[#4F46E5]/15',
    items: ['RAG', 'LangGraph', 'LangChain', 'Langflow', 'CrewAI'],
  },
  {
    title: 'Tools & Active Track',
    subtitle: 'Version control, workflow & engineering growth',
    bg: 'bg-[#FFF0E5]',
    ink: 'text-[#C2410C]',
    border: 'border-[#C2410C]/15',
    items: ['Git', 'GitHub', 'VS Code', 'FDE (In Progress)'],
  },
];

export default function App() {
  const [activeNav, setActiveNav] = useState('about');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const [form, setForm] = useState<ContactInquiryInput>({
    name: '',
    email: '',
    scope: 'AI Agents & RAG',
    message: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [sentState, setSentState] = useState<'idle' | 'sending' | 'sent' | 'handoff'>('idle');

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const rects = NAV_LINKS.map((l) => {
        const el = document.getElementById(l.id);
        return el ? { id: l.id as any, top: el.offsetTop, height: el.offsetHeight } : null;
      }).filter((r): r is NonNullable<typeof r> => r !== null);
      setActiveNav(computeActiveSection(rects, window.scrollY, window.innerHeight));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!selectedProject) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [selectedProject]);

  const navigateTo = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const downloadFile = (content: string, mime: string, name: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadVCard = () =>
    downloadFile(buildVCardContent(DEFAULT_PROFILE), 'text/vcard;charset=utf-8', 'Md_Sifat_Hossen.vcf');

  const handleDownloadSummary = () =>
    downloadFile(
      buildTechnicalSummaryText(DEFAULT_PROFILE, DEFAULT_PROJECTS, DEFAULT_EXPERIENCE, TECH_NODES),
      'text/plain;charset=utf-8',
      'Md_Sifat_Hossen_Summary.txt'
    );

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(DEFAULT_PROFILE.email).catch(() => {});
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const check = validateContactInquiry(form);
    if (!check.valid) {
      setFormError(Object.values(check.errors).find(Boolean) ?? 'Please fill all fields.');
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
      <div className="min-h-screen bg-[#FAF8F4] text-[#18181B]">
        {/* Crisp Editorial Light Header */}
        <header className="sticky top-0 z-40 border-b border-[#18181B]/[0.08] bg-[#FAF8F4]/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1220px] items-center justify-between gap-4 px-5 sm:px-8">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 font-display text-sm font-bold tracking-[0.06em] text-[#18181B]"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#18181B] font-mono text-[11px] font-bold text-[#FAF8F4]">
                S
              </span>
              <span>Sifat Hossen</span>
            </a>

            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1 rounded-full border border-[#18181B]/[0.08] bg-white/80 p-1 shadow-xs">
              {NAV_LINKS.map((link) => {
                const active = activeNav === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => navigateTo(link.id)}
                    className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active ? 'text-white' : 'text-[#52525B] hover:text-[#18181B]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="light-nav-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-[#18181B]"
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => navigateTo('contact')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#D9481E] px-4 py-2 text-xs font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-[#C2410C]"
            >
              <span>Let&apos;s Talk</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1220px] px-5 sm:px-8">
          {/* ==============================================================
              00 · 2026 COLORFUL BENTO EDITORIAL HERO
              Warm Cream + Pastel Color Blocks + B&W Executive Portrait
              ============================================================== */}
          <section id="home" className="editorial-dot-bg pt-10 pb-14 sm:pt-14 sm:pb-20">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Main Hero Copy Block */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col justify-between rounded-3xl border border-[#18181B]/[0.08] bg-white p-8 shadow-xs sm:p-11 lg:col-span-7"
              >
                <div className="space-y-6">
                  <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[#E2F5EE] px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#047857]">
                    <span className="h-2 w-2 rounded-full bg-[#047857] animate-pulse" />
                    <span>Available · Dhaka, Bangladesh</span>
                  </div>

                  <h1 className="font-display text-[clamp(2.5rem,5.2vw,4.35rem)] font-bold leading-[1.02] tracking-[-0.04em] text-[#18181B]">
                    Building{' '}
                    <span className="text-[#4F46E5]">AI Agents</span>,{' '}
                    <span className="text-[#047857]">ML Systems</span> &amp;{' '}
                    <span className="text-[#D9481E]">Modern Web.</span>
                  </h1>

                  <p className="max-w-xl text-[15px] leading-[1.75] text-[#52525B] sm:text-base">
                    I&apos;m <strong className="font-semibold text-[#18181B]">Md Sifat Hossen</strong> —
                    Team Leader at <strong className="font-semibold text-[#18181B]">Team Zulfikar</strong>{' '}
                    and aspiring Forward Deployed Engineer (FDE). Turning complex data into
                    grounded, deployable applications.
                  </p>
                </div>

                <div className="mt-9 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigateTo('projects')}
                    className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-6 py-3 text-xs font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-[#D9481E] sm:text-sm"
                  >
                    <span>Explore Projects</span>
                    <ArrowDownRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('lab')}
                    className="inline-flex items-center gap-2 rounded-full bg-[#EFEBFD] px-5 py-3 text-xs font-semibold text-[#4F46E5] transition-colors hover:bg-[#E2DAFC] sm:text-sm"
                  >
                    <Workflow className="h-4 w-4" />
                    <span>Try AI Lab</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadSummary}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#18181B]/12 px-4 py-3 font-mono text-xs font-medium text-[#52525B] transition-colors hover:border-[#18181B]/30 hover:text-[#18181B]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Resume</span>
                  </button>
                </div>
              </motion.div>

              {/* Right B&W Executive Portrait Framed in Soft Colorful Bento */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#18181B]/[0.08] bg-[#FFF0E5] p-4 sm:p-5 lg:col-span-5"
              >
                <div className="relative overflow-hidden rounded-2xl bg-[#18181B]">
                  <img
                    src="/images/sifat-portrait-bw.webp"
                    alt="Md Sifat Hossen"
                    className="aspect-square w-full object-cover object-top"
                  />
                </div>
                <div className="mt-4 flex items-center justify-between px-1">
                  <div>
                    <p className="font-display text-base font-bold text-[#18181B]">
                      {DEFAULT_PROFILE.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#9A3412]">
                      Web &amp; AI Developer · FDE Track
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={DEFAULT_PROFILE.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#18181B] shadow-xs transition-transform hover:-translate-y-0.5 hover:text-[#D9481E]"
                    >
                      <Github className="h-4 w-4" />
                    </a>
                    <a
                      href={DEFAULT_PROFILE.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#18181B] shadow-xs transition-transform hover:-translate-y-0.5 hover:text-[#4F46E5]"
                    >
                      <Linkedin className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </motion.div>

              {/* Colorful Quick-Stat Bento Row */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-12">
                <div className="rounded-2xl border border-[#4F46E5]/15 bg-[#EFEBFD] p-5">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#4F46E5]">
                    CivicAudit AI · Live
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#18181B]">
                    75 CI Tests
                  </p>
                  <p className="mt-1 text-xs text-[#52525B]">
                    Autonomous procurement audit console &amp; MCP server
                  </p>
                </div>

                <div className="rounded-2xl border border-[#047857]/15 bg-[#E2F5EE] p-5">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#047857]">
                    Dengue Forecasting
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#18181B]">
                    64 Districts · −73.1% MAE
                  </p>
                  <p className="mt-1 text-xs text-[#52525B]">
                    LightGBM + persistence blend outperforming 63/64 districts
                  </p>
                </div>

                <div className="rounded-2xl border border-[#1D4ED8]/15 bg-[#E6F2FE] p-5">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1D4ED8]">
                    AgriLoan-Risk ML
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#18181B]">
                    30,660 Rows
                  </p>
                  <p className="mt-1 text-xs text-[#52525B]">
                    Climate, soil &amp; financial loan-default modeling
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ==============================================================
              01 · ABOUT (Clean Editorial Sand Block — NO duplicate photo)
              ============================================================== */}
          <section id="about" className="scroll-mt-20 py-14">
            <div className="rounded-3xl border border-[#18181B]/[0.08] bg-[#F2EDE4] p-8 sm:p-12">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                <div className="space-y-4 lg:col-span-8">
                  <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#D9481E]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>01 · About Me</span>
                  </p>
                  <h2 className="font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#18181B]">
                    &ldquo;First, solve the problem. Then, write the code.&rdquo;
                  </h2>
                  <p className="max-w-2xl text-[15px] leading-[1.8] text-[#52525B]">
                    {DEFAULT_PROFILE.shortBio}
                  </p>
                </div>

                <div className="space-y-3 lg:col-span-4">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#71717A]">
                    GitHub Organizations
                  </p>
                  <div className="flex flex-col gap-2.5">
                    {GITHUB_ORGS.map((org) => (
                      <a
                        key={org.name}
                        href={org.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded-xl border border-[#18181B]/[0.08] bg-white px-4 py-3 text-sm font-semibold text-[#18181B] transition-all hover:-translate-y-0.5 hover:border-[#D9481E]/40"
                      >
                        <span>
                          {org.name}
                          <span className="ml-2 font-mono text-[11px] font-normal text-[#71717A]">
                            {org.role}
                          </span>
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-[#D9481E]" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ==============================================================
              02 · SELECTED PROJECTS (3 Distinct Color-Blocked Showcase Cards)
              ============================================================== */}
          <section id="projects" className="scroll-mt-20 py-14">
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#4F46E5]">
                  02 · Selected Projects
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.9rem,3.6vw,3rem)] font-bold tracking-[-0.03em] text-[#18181B]">
                  Featured GitHub Work.
                </h2>
              </div>
              <a
                href={DEFAULT_PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-1 font-mono text-xs font-semibold text-[#18181B] underline decoration-[#D9481E] underline-offset-4 hover:text-[#D9481E]"
              >
                <span>View all on GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {DEFAULT_PROJECTS.map((project, idx) => {
                const palette = PROJECT_THEME[project.id] ?? {
                  bg: 'bg-[#F2EDE4]',
                  badge: 'bg-white text-[#18181B] border-[#18181B]/10',
                  accent: '#18181B',
                  metric: project.year,
                  metricLabel: project.category,
                };
                return (
                  <motion.article
                    key={project.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.48, delay: idx * 0.06 }}
                    className={`flex flex-col justify-between rounded-3xl border border-[#18181B]/[0.08] ${palette.bg} p-7 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full border px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${palette.badge}`}
                        >
                          {project.index} · {project.category}
                        </span>
                        <span className="font-mono text-xs text-[#52525B]">
                          {project.year}
                        </span>
                      </div>

                      <div className="rounded-2xl bg-white/85 p-4 border border-[#18181B]/[0.06]">
                        <p
                          className="font-display text-xl font-bold"
                          style={{ color: palette.accent }}
                        >
                          {palette.metric}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#52525B]">
                          {palette.metricLabel}
                        </p>
                      </div>

                      <h3 className="font-display text-xl font-bold leading-snug text-[#18181B]">
                        {project.title}
                      </h3>

                      <p className="text-sm leading-relaxed text-[#52525B]">
                        {project.summary}
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {project.stack.slice(0, 5).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md bg-white/80 px-2.5 py-1 font-mono text-[10px] font-medium text-[#18181B] border border-[#18181B]/[0.06]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#18181B]/[0.08] pt-4">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#18181B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D9481E]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Details</span>
                      </button>

                      <div className="flex items-center gap-3 font-mono text-xs font-medium">
                        {project.liveUrl && project.liveUrl !== project.githubUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline"
                            style={{ color: palette.accent }}
                          >
                            Live ↗
                          </a>
                        )}
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#18181B] hover:text-[#D9481E]"
                        >
                          Code ↗
                        </a>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </section>

          {/* ==============================================================
              03 · COLORFUL SKILLS BENTO (All 19 verified GitHub skills)
              ============================================================== */}
          <section id="skills" className="scroll-mt-20 py-14">
            <div className="mb-8 space-y-2">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#047857]">
                03 · Skills &amp; Stack
              </p>
              <h2 className="font-display text-[clamp(1.9rem,3.6vw,3rem)] font-bold tracking-[-0.03em] text-[#18181B]">
                Tools I build with.
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {SKILL_BLOCKS.map((block, idx) => (
                <motion.div
                  key={block.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05 }}
                  className={`rounded-3xl border ${block.border} ${block.bg} p-7`}
                >
                  <p className={`font-display text-xl font-bold ${block.ink}`}>
                    {block.title}
                  </p>
                  <p className="mt-1 text-sm text-[#52525B]">{block.subtitle}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {block.items.map((item) => (
                      <span
                        key={item}
                        className="rounded-full bg-white px-3.5 py-1.5 font-mono text-xs font-medium text-[#18181B] shadow-2xs border border-[#18181B]/[0.06]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* ==============================================================
              04 · INTERACTIVE AI LAB (Live LangGraph + RAG Simulator)
              ============================================================== */}
          <section id="lab" className="scroll-mt-20 py-14">
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#4F46E5]">
                  04 · Interactive AI Lab
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.9rem,3.6vw,3rem)] font-bold tracking-[-0.03em] text-[#18181B]">
                  Live LangGraph &amp; RAG Demo.
                </h2>
              </div>
              <p className="max-w-md text-sm text-[#52525B]">
                Test stateful query routing, retrieval scoring, and self-correction edges right in your browser.
              </p>
            </div>
            <RagPipelineSimulator />
          </section>

          {/* ==============================================================
              05 · JOURNEY (Clean Light Editorial Timeline)
              ============================================================== */}
          <section id="journey" className="scroll-mt-20 py-14">
            <div className="mb-8 space-y-2">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#D9481E]">
                05 · Journey
              </p>
              <h2 className="font-display text-[clamp(1.9rem,3.6vw,3rem)] font-bold tracking-[-0.03em] text-[#18181B]">
                Experience &amp; Active Track.
              </h2>
            </div>

            <div className="divide-y divide-[#18181B]/[0.09] rounded-3xl border border-[#18181B]/[0.08] bg-white px-7 sm:px-10">
              {DEFAULT_EXPERIENCE.map((exp) => (
                <div
                  key={exp.id}
                  className="grid grid-cols-1 gap-4 py-8 sm:grid-cols-12 sm:gap-8"
                >
                  <div className="sm:col-span-3">
                    <span className="inline-block rounded-full bg-[#F2EDE4] px-3 py-1 font-mono text-[11px] font-medium text-[#52525B]">
                      {exp.period}
                    </span>
                  </div>
                  <div className="space-y-2 sm:col-span-9">
                    <h3 className="font-display text-lg font-bold text-[#18181B]">
                      {exp.role}
                    </h3>
                    <p className="font-mono text-xs font-semibold text-[#D9481E]">
                      {exp.organization}
                    </p>
                    <p className="text-sm leading-relaxed text-[#52525B]">
                      {exp.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ==============================================================
              06 · CONTACT (Warm Peach + White Clean Form)
              ============================================================== */}
          <section id="contact" className="scroll-mt-20 py-14 pb-20">
            <div className="grid grid-cols-1 gap-6 rounded-3xl border border-[#18181B]/[0.08] bg-[#FFF0E5] p-8 sm:p-12 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-8 lg:col-span-5">
                <div className="space-y-4">
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#C2410C]">
                    06 · Contact
                  </p>
                  <h2 className="font-display text-[clamp(2rem,3.8vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#18181B]">
                    Let&apos;s build something great together.
                  </h2>
                  <p className="text-sm leading-relaxed text-[#52525B]">
                    Open to AI/ML projects, RAG &amp; agent workflows, and collaborative web engineering.
                  </p>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="flex w-full items-center justify-between rounded-xl bg-white px-4 py-3 font-mono text-xs text-[#18181B] shadow-2xs transition-colors hover:text-[#D9481E]"
                  >
                    <span className="truncate">{DEFAULT_PROFILE.email}</span>
                    {copiedEmail ? (
                      <Check className="h-4 w-4 shrink-0 text-[#047857]" />
                    ) : (
                      <Copy className="h-4 w-4 shrink-0 text-[#71717A]" />
                    )}
                  </button>

                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-between rounded-xl bg-[#E2F5EE] px-4 py-3 font-mono text-xs font-semibold text-[#047857] border border-[#047857]/20 hover:bg-[#D1EFE4]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" />
                      <span>WhatsApp {DEFAULT_PROFILE.phone}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleDownloadVCard}
                      className="flex-1 rounded-xl border border-[#18181B]/12 bg-white px-3 py-2.5 font-mono text-[11px] font-medium text-[#18181B] hover:border-[#D9481E]"
                    >
                      vCard (.vcf)
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadSummary}
                      className="flex-1 rounded-xl border border-[#18181B]/12 bg-white px-3 py-2.5 font-mono text-[11px] font-medium text-[#18181B] hover:border-[#4F46E5]"
                    >
                      Summary (.txt)
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#18181B]/[0.08] bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
                {sentState === 'sent' || sentState === 'handoff' ? (
                  <div className="space-y-4">
                    <span className="inline-block rounded-full bg-[#E2F5EE] px-3 py-1 font-mono text-xs font-semibold text-[#047857]">
                      {sentState === 'sent' ? 'Message Sent' : 'Brief Prepared'}
                    </span>
                    <h3 className="font-display text-2xl font-bold text-[#18181B]">
                      {sentState === 'sent'
                        ? `Thanks, ${form.name}!`
                        : `Ready to send, ${form.name}.`}
                    </h3>
                    <p className="text-sm text-[#52525B]">
                      {sentState === 'sent'
                        ? `Your message was dispatched to ${DEFAULT_PROFILE.email}.`
                        : 'Send directly via WhatsApp or your email app below.'}
                    </p>
                    <div className="flex flex-wrap gap-3 pt-2">
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full bg-[#047857] px-5 py-2.5 text-xs font-semibold text-white"
                      >
                        Send via WhatsApp
                      </a>
                      <a
                        href={formatMailtoHref(DEFAULT_PROFILE.email, form)}
                        className="rounded-full border border-[#18181B]/15 px-5 py-2.5 text-xs font-semibold text-[#18181B]"
                      >
                        Open Mail App
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setSentState('idle');
                          setForm({ name: '', email: '', scope: 'AI Agents & RAG', message: '' });
                        }}
                        className="px-3 py-2 text-xs text-[#71717A] hover:text-[#18181B]"
                      >
                        New Message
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
                        className="w-full rounded-xl border border-[#18181B]/12 bg-[#FAF8F4] px-4 py-3 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#4F46E5] focus:bg-white focus:outline-none"
                      />
                      <input
                        type="email"
                        placeholder="Email address"
                        aria-label="Email address"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full rounded-xl border border-[#18181B]/12 bg-[#FAF8F4] px-4 py-3 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#4F46E5] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <textarea
                      rows={4}
                      placeholder="Tell me about your AI, ML, RAG, or web project..."
                      aria-label="Project message"
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full rounded-xl border border-[#18181B]/12 bg-[#FAF8F4] px-4 py-3 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#4F46E5] focus:bg-white focus:outline-none"
                    />
                    {formError && (
                      <p role="alert" className="text-xs font-medium text-[#C2410C]">
                        {formError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={sentState === 'sending'}
                      className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#D9481E] disabled:opacity-60"
                    >
                      <span>{sentState === 'sending' ? 'Sending...' : 'Send Message'}</span>
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-[#18181B]/[0.08] py-8">
          <div className="mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-4 px-5 font-mono text-xs text-[#71717A] sm:px-8">
            <span>{DEFAULT_PROFILE.name} · Dhaka, Bangladesh</span>
            <span>© {new Date().getFullYear()} · Built from GitHub</span>
          </div>
        </footer>

        {/* Crisp Light-Mode Case Study Modal */}
        {selectedProject && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/55 backdrop-blur-xs p-4"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#18181B]/10 bg-white p-7 shadow-2xl sm:p-9"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#18181B]/[0.08] pb-5">
                <div>
                  <span className="font-mono text-xs font-semibold text-[#4F46E5]">
                    {selectedProject.index} · {selectedProject.category} · {selectedProject.year}
                  </span>
                  <h3 className="mt-1.5 font-display text-2xl font-bold text-[#18181B]">
                    {selectedProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close details"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FAF8F4] text-[#52525B] hover:bg-[#18181B] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-6 py-6">
                <p className="text-sm leading-relaxed text-[#52525B]">
                  {selectedProject.summary}
                </p>
                <div className="rounded-2xl bg-[#FAF8F4] p-5 space-y-2">
                  <p className="font-mono text-[11px] font-semibold uppercase text-[#D9481E]">
                    Problem
                  </p>
                  <p className="text-sm leading-relaxed text-[#18181B]">
                    {selectedProject.problem}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#EFEBFD] p-5 space-y-2">
                  <p className="font-mono text-[11px] font-semibold uppercase text-[#4F46E5]">
                    Architecture
                  </p>
                  <p className="text-sm leading-relaxed text-[#18181B]">
                    {selectedProject.architectureNote}
                  </p>
                </div>
                <ul className="space-y-2 text-sm text-[#52525B]">
                  {selectedProject.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#047857]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-[#18181B]/[0.08] pt-5">
                {selectedProject.liveUrl &&
                  selectedProject.liveUrl !== selectedProject.githubUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#D9481E] px-5 py-2.5 text-xs font-semibold text-white"
                    >
                      <span>Visit Live App</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#18181B] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>View on GitHub</span>
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
