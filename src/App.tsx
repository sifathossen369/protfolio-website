import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { motion, MotionConfig } from 'motion/react';
import {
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
];

const PROJECT_METRICS: Record<string, { value: string; note: string }> = {
  'civicaudit-ai': {
    value: '75 Tests Passing',
    note: 'FastAPI · MCP Server · Next.js 16',
  },
  'dengue-forecasting-64': {
    value: 'MAE 8.61 (−73.1%)',
    note: 'Beats baseline in 63 / 64 districts',
  },
  'agri-loan-risk': {
    value: '30,660 Rows',
    note: 'Climate + financial ML study',
  },
};

const SKILL_GROUPS = [
  {
    index: '01',
    title: 'Web & Languages',
    items: ['Python', 'JavaScript', 'React', 'HTML', 'CSS'],
  },
  {
    index: '02',
    title: 'Data & Machine Learning',
    items: ['Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow', 'PyTorch'],
  },
  {
    index: '03',
    title: 'AI Agents & RAG',
    items: ['RAG', 'LangGraph', 'LangChain', 'Langflow', 'CrewAI'],
  },
  {
    index: '04',
    title: 'Tools & Active Track',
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
      const rects = [...NAV_LINKS, { id: 'contact', label: 'Contact' }]
        .map((l) => {
          const el = document.getElementById(l.id);
          return el ? { id: l.id as any, top: el.offsetTop, height: el.offsetHeight } : null;
        })
        .filter((r): r is NonNullable<typeof r> => r !== null);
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
      <div className="min-h-screen bg-[#E2E0D9] text-[#1E221B]">
        {/* Crisp Minimal Navigation Bar */}
        <header className="sticky top-0 z-40 border-b border-[#1E221B]/[0.09] bg-[#E2E0D9]/88 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-display text-sm font-bold tracking-[0.04em] text-[#445A32]"
            >
              Sifat Hossen
            </a>

            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
              {NAV_LINKS.map((link) => {
                const active = activeNav === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => navigateTo(link.id)}
                    className={`text-xs font-medium transition-colors ${
                      active
                        ? 'text-[#445A32] font-semibold'
                        : 'text-[#565C50] hover:text-[#1E221B]'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => navigateTo('contact')}
              className="rounded-md bg-[#445A32] px-4 py-2 text-xs font-semibold text-[#FAFAF7] transition-colors hover:bg-[#2E3E22]"
            >
              Contact
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1200px] px-5 sm:px-8">
          {/* ==============================================================
              00 · KOLO KEVIN-INSPIRED EDITORIAL SHOWCASE HERO
              Warm Stone Canvas + Forest Olive Highlight Name + Floating Card
              ============================================================== */}
          <section
            id="home"
            className="grid grid-cols-1 items-center gap-12 py-14 sm:py-20 lg:grid-cols-12 lg:gap-10"
          >
            {/* Left Editorial Title Column */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6 lg:col-span-5"
            >
              <div className="space-y-1.5">
                <span className="editorial-strip font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#565C50]">
                  Web &amp; AI Developer
                </span>
                <br />
                <span className="editorial-strip font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#565C50]">
                  Portfolio
                </span>
              </div>

              <h1 className="font-display text-[clamp(3.1rem,6.2vw,4.9rem)] font-bold leading-[1.06] tracking-[-0.04em] text-[#445A32]">
                <span className="editorial-strip">Md Sifat</span>
                <br />
                <span className="editorial-strip mt-1.5">Hossen</span>
              </h1>

              <div className="space-y-1.5 pt-1 text-[15px] leading-snug text-[#565C50]">
                <p>
                  <span className="editorial-strip">AI Agents, Machine Learning</span>
                </p>
                <p>
                  <span className="editorial-strip">&amp; Modern Web Engineering</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigateTo('projects')}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#445A32] px-5 py-2.5 text-xs font-semibold text-[#FAFAF7] transition-colors hover:bg-[#2E3E22]"
                >
                  <span>View Projects</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSummary}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#FAFAF7] px-4 py-2.5 font-mono text-xs font-medium text-[#1E221B] border border-[#1E221B]/12 transition-colors hover:border-[#445A32]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Resume Brief</span>
                </button>
              </div>

              <div className="flex items-center gap-4 pt-2 text-[#565C50]">
                <a
                  href={DEFAULT_PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="hover:text-[#445A32] transition-colors"
                >
                  <Github className="h-4 w-4" />
                </a>
                <a
                  href={DEFAULT_PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="hover:text-[#445A32] transition-colors"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
                <a
                  href={`mailto:${DEFAULT_PROFILE.email}`}
                  aria-label="Email"
                  className="hover:text-[#445A32] transition-colors"
                >
                  <Mail className="h-4 w-4" />
                </a>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="hover:text-[#445A32] transition-colors"
                >
                  <MessageSquare className="h-4 w-4" />
                </a>
              </div>
            </motion.div>

            {/* Right Floating White Browser-Style Showcase Frame (Matching Reference!) */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              <div className="olive-shadow overflow-hidden rounded-2xl border border-[#1E221B]/12 bg-[#FAFAF7]">
                {/* Mini Browser Top Bar */}
                <div className="flex items-center justify-between border-b border-[#1E221B]/[0.08] bg-[#F2F0EA] px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#D0CCC2]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#D0CCC2]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#D0CCC2]" />
                    <span className="ml-3 rounded bg-white px-2.5 py-0.5 font-mono text-[10px] text-[#565C50]">
                      github.com/sifathossen369
                    </span>
                  </div>
                  <span className="rounded bg-[#445A32] px-2 py-0.5 font-mono text-[9px] font-semibold text-[#FAFAF7]">
                    Dhaka, BD
                  </span>
                </div>

                {/* Inner Editorial Cover Card */}
                <div className="grid grid-cols-1 gap-0 sm:grid-cols-12">
                  <div className="relative overflow-hidden bg-[#1E221B] sm:col-span-6">
                    <img
                      src="/images/sifat-portrait-bw.webp"
                      alt="Md Sifat Hossen"
                      className="h-full min-h-[280px] w-full object-cover object-top"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2E3E22]/75 via-transparent to-transparent" />
                    <p className="absolute bottom-4 left-4 right-4 font-display text-sm font-semibold leading-snug text-[#FAFAF7]">
                      &ldquo;First, solve the problem. Then, write the code.&rdquo;
                    </p>
                  </div>

                  <div className="flex flex-col justify-between gap-5 p-6 sm:col-span-6">
                    <div className="space-y-3">
                      <span className="inline-block rounded bg-[#E2E8D8] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#445A32]">
                        Team Leader · Team Zulfikar
                      </span>
                      <h2 className="font-display text-xl font-bold leading-snug text-[#1E221B]">
                        Building grounded AI systems for real-world impact.
                      </h2>
                      <p className="text-xs leading-relaxed text-[#565C50]">
                        Focused on LangGraph, LangChain, CrewAI, RAG, Machine Learning,
                        and clean full-stack web delivery — aspiring Forward Deployed
                        Engineer (FDE).
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 border-t border-[#1E221B]/[0.09] pt-4">
                      <div>
                        <p className="font-display text-base font-bold text-[#445A32]">
                          75 Tests
                        </p>
                        <p className="font-mono text-[10px] text-[#70766A]">
                          CivicAudit AI
                        </p>
                      </div>
                      <div>
                        <p className="font-display text-base font-bold text-[#445A32]">
                          64 Districts
                        </p>
                        <p className="font-mono text-[10px] text-[#70766A]">
                          −73.1% MAE
                        </p>
                      </div>
                      <div>
                        <p className="font-display text-base font-bold text-[#445A32]">
                          30,660
                        </p>
                        <p className="font-mono text-[10px] text-[#70766A]">
                          AgriLoan Rows
                        </p>
                      </div>
                      <div>
                        <p className="font-display text-base font-bold text-[#445A32]">
                          19 Skills
                        </p>
                        <p className="font-mono text-[10px] text-[#70766A]">
                          AI · ML · Web
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </section>

          {/* ==============================================================
              01 · ABOUT
              ============================================================== */}
          <section id="about" className="scroll-mt-20 py-12">
            <div className="rounded-2xl border border-[#1E221B]/[0.1] bg-[#FAFAF7] p-8 sm:p-11">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-4">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#445A32]">
                    01 · About
                  </p>
                  <h2 className="font-display text-2xl font-bold leading-snug text-[#1E221B] sm:text-3xl">
                    Thoughtful engineering, measurable outcomes.
                  </h2>
                </div>
                <div className="space-y-5 lg:col-span-8">
                  <p className="text-[15px] leading-[1.85] text-[#565C50]">
                    {DEFAULT_PROFILE.shortBio}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    {GITHUB_ORGS.map((org) => (
                      <a
                        key={org.name}
                        href={org.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#1E221B]/12 bg-[#ECEAE3] px-3.5 py-2 text-xs font-semibold text-[#1E221B] transition-colors hover:border-[#445A32] hover:text-[#445A32]"
                      >
                        <span>{org.name}</span>
                        <span className="font-mono text-[10px] font-normal text-[#70766A]">
                          · {org.role}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ==============================================================
              02 · SELECTED PROJECTS
              ============================================================== */}
          <section id="projects" className="scroll-mt-20 py-14">
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#445A32]">
                  02 · Selected Projects
                </p>
                <h2 className="mt-1.5 font-display text-3xl font-bold tracking-[-0.03em] text-[#1E221B] sm:text-4xl">
                  Built on GitHub.
                </h2>
              </div>
              <a
                href={DEFAULT_PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-1 font-mono text-xs font-medium text-[#445A32] hover:underline"
              >
                <span>All repositories</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {DEFAULT_PROJECTS.map((project, idx) => {
                const metric = PROJECT_METRICS[project.id];
                return (
                  <motion.article
                    key={project.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.45, delay: idx * 0.06 }}
                    className="flex flex-col justify-between rounded-2xl border border-[#1E221B]/[0.1] bg-[#FAFAF7] p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#445A32]/45 hover:shadow-lg"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between font-mono text-[11px] text-[#70766A]">
                        <span className="font-semibold text-[#445A32]">
                          {project.index} · {project.category}
                        </span>
                        <span>{project.year}</span>
                      </div>

                      {metric && (
                        <div className="rounded-xl bg-[#ECEAE3] px-4 py-3">
                          <p className="font-display text-lg font-bold text-[#445A32]">
                            {metric.value}
                          </p>
                          <p className="font-mono text-[10px] text-[#565C50]">
                            {metric.note}
                          </p>
                        </div>
                      )}

                      <h3 className="font-display text-xl font-bold leading-snug text-[#1E221B]">
                        {project.title}
                      </h3>

                      <p className="text-sm leading-relaxed text-[#565C50]">
                        {project.summary}
                      </p>

                      <p className="font-mono text-[11px] leading-relaxed text-[#70766A]">
                        {project.stack.slice(0, 5).join(' · ')}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#1E221B]/[0.09] pt-4">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#445A32] px-3.5 py-2 text-xs font-semibold text-[#FAFAF7] hover:bg-[#2E3E22]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Case Study</span>
                      </button>

                      <div className="flex items-center gap-3 font-mono text-xs font-medium">
                        {project.liveUrl && project.liveUrl !== project.githubUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#445A32] hover:underline"
                          >
                            Live ↗
                          </a>
                        )}
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#565C50] hover:text-[#1E221B]"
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
              03 · SKILLS & STACK
              ============================================================== */}
          <section id="skills" className="scroll-mt-20 py-14">
            <div className="mb-8 space-y-1.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#445A32]">
                03 · Skills &amp; Stack
              </p>
              <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#1E221B] sm:text-4xl">
                Verified Toolkit.
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.title}
                  className="rounded-2xl border border-[#1E221B]/[0.1] bg-[#FAFAF7] p-7"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold text-[#1E221B]">
                      {group.title}
                    </h3>
                    <span className="font-mono text-xs font-semibold text-[#445A32]">
                      {group.index}
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-[#1E221B]/10 bg-[#ECEAE3] px-3 py-1.5 font-mono text-xs font-medium text-[#1E221B]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ==============================================================
              04 · INTERACTIVE AI LAB
              ============================================================== */}
          <section id="lab" className="scroll-mt-20 py-14">
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#445A32]">
                  04 · Interactive AI Lab
                </p>
                <h2 className="mt-1.5 font-display text-3xl font-bold tracking-[-0.03em] text-[#1E221B] sm:text-4xl">
                  LangGraph &amp; RAG Demo.
                </h2>
              </div>
              <p className="max-w-md text-sm text-[#565C50]">
                Try any scenario to see stateful query routing, retrieval grading, and fallback edges.
              </p>
            </div>
            <RagPipelineSimulator />
          </section>

          {/* ==============================================================
              05 · JOURNEY
              ============================================================== */}
          <section id="journey" className="scroll-mt-20 py-14">
            <div className="mb-8 space-y-1.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#445A32]">
                05 · Journey
              </p>
              <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#1E221B] sm:text-4xl">
                Experience &amp; Track.
              </h2>
            </div>

            <div className="divide-y divide-[#1E221B]/[0.09] rounded-2xl border border-[#1E221B]/[0.1] bg-[#FAFAF7] px-7 sm:px-10">
              {DEFAULT_EXPERIENCE.map((exp) => (
                <div
                  key={exp.id}
                  className="grid grid-cols-1 gap-4 py-7 sm:grid-cols-12 sm:gap-8"
                >
                  <div className="sm:col-span-3">
                    <span className="inline-block rounded bg-[#E2E8D8] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#445A32]">
                      {exp.period}
                    </span>
                  </div>
                  <div className="space-y-1.5 sm:col-span-9">
                    <h3 className="font-display text-lg font-bold text-[#1E221B]">
                      {exp.role}
                    </h3>
                    <p className="font-mono text-xs text-[#445A32]">
                      {exp.organization}
                    </p>
                    <p className="text-sm leading-relaxed text-[#565C50]">
                      {exp.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ==============================================================
              06 · CONTACT (Deep Forest Olive Signature Closing Section)
              ============================================================== */}
          <section id="contact" className="scroll-mt-20 py-14 pb-20">
            <div className="grid grid-cols-1 gap-8 rounded-3xl bg-[#2E3E22] p-8 text-[#FAFAF7] sm:p-12 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-8 lg:col-span-5">
                <div className="space-y-3">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D6DEC9]">
                    06 · Contact
                  </p>
                  <h2 className="font-display text-3xl font-bold leading-tight sm:text-4xl">
                    Let&apos;s build something thoughtful together.
                  </h2>
                  <p className="text-sm leading-relaxed text-[#D6DEC9]/90">
                    Reach out for AI Agents, Machine Learning, RAG systems, or web projects.
                  </p>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="flex w-full items-center justify-between rounded-lg bg-white/10 px-4 py-3 font-mono text-xs text-[#FAFAF7] transition-colors hover:bg-white/15"
                  >
                    <span className="truncate">{DEFAULT_PROFILE.email}</span>
                    {copiedEmail ? (
                      <Check className="h-4 w-4 text-[#D6DEC9]" />
                    ) : (
                      <Copy className="h-4 w-4 text-[#D6DEC9]" />
                    )}
                  </button>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-between rounded-lg bg-[#D6DEC9] px-4 py-3 font-mono text-xs font-semibold text-[#1E221B] hover:bg-white"
                  >
                    <span>WhatsApp {DEFAULT_PROFILE.phone}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadVCard}
                      className="flex-1 rounded-lg border border-white/20 px-3 py-2 font-mono text-[11px] text-[#FAFAF7] hover:bg-white/10"
                    >
                      vCard (.vcf)
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadSummary}
                      className="flex-1 rounded-lg border border-white/20 px-3 py-2 font-mono text-[11px] text-[#FAFAF7] hover:bg-white/10"
                    >
                      Summary (.txt)
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[#FAFAF7] p-6 text-[#1E221B] sm:p-8 lg:col-span-7">
                {sentState === 'sent' || sentState === 'handoff' ? (
                  <div className="space-y-4">
                    <span className="inline-block rounded bg-[#E2E8D8] px-2.5 py-1 font-mono text-xs font-semibold text-[#445A32]">
                      {sentState === 'sent' ? 'Message Sent' : 'Ready to Send'}
                    </span>
                    <h3 className="font-display text-2xl font-bold">
                      Thanks, {form.name}.
                    </h3>
                    <p className="text-sm text-[#565C50]">
                      {sentState === 'sent'
                        ? `Dispatched directly to ${DEFAULT_PROFILE.email}.`
                        : 'Send directly via WhatsApp or your mail app below.'}
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md bg-[#445A32] px-5 py-2.5 text-xs font-semibold text-[#FAFAF7]"
                      >
                        Send via WhatsApp
                      </a>
                      <a
                        href={formatMailtoHref(DEFAULT_PROFILE.email, form)}
                        className="rounded-md border border-[#1E221B]/15 px-5 py-2.5 text-xs font-semibold text-[#1E221B]"
                      >
                        Open Mail App
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setSentState('idle');
                          setForm({ name: '', email: '', scope: 'AI Agents & RAG', message: '' });
                        }}
                        className="text-xs text-[#70766A]"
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
                        className="w-full rounded-lg border border-[#1E221B]/12 bg-[#ECEAE3]/60 px-4 py-3 text-sm text-[#1E221B] placeholder:text-[#70766A] focus:border-[#445A32] focus:bg-white focus:outline-none"
                      />
                      <input
                        type="email"
                        placeholder="Email address"
                        aria-label="Email address"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full rounded-lg border border-[#1E221B]/12 bg-[#ECEAE3]/60 px-4 py-3 text-sm text-[#1E221B] placeholder:text-[#70766A] focus:border-[#445A32] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <textarea
                      rows={4}
                      placeholder="Short outline of your project or idea..."
                      aria-label="Project message"
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full rounded-lg border border-[#1E221B]/12 bg-[#ECEAE3]/60 px-4 py-3 text-sm text-[#1E221B] placeholder:text-[#70766A] focus:border-[#445A32] focus:bg-white focus:outline-none"
                    />
                    {formError && (
                      <p role="alert" className="text-xs font-medium text-[#7C4A15]">
                        {formError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={sentState === 'sending'}
                      className="inline-flex items-center gap-2 rounded-md bg-[#445A32] px-6 py-3 text-xs font-semibold text-[#FAFAF7] transition-colors hover:bg-[#2E3E22] disabled:opacity-60"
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

        <footer className="border-t border-[#1E221B]/[0.09] py-7">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 font-mono text-xs text-[#70766A] sm:px-8">
            <span>{DEFAULT_PROFILE.name} · Dhaka, Bangladesh</span>
            <span>© {new Date().getFullYear()} · GitHub Portfolio</span>
          </div>
        </footer>

        {/* Case Study Modal */}
        {selectedProject && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E221B]/55 backdrop-blur-xs p-4"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#1E221B]/12 bg-[#FAFAF7] p-7 shadow-2xl sm:p-9"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#1E221B]/[0.09] pb-4">
                <div>
                  <span className="font-mono text-xs font-semibold text-[#445A32]">
                    {selectedProject.index} · {selectedProject.category} · {selectedProject.year}
                  </span>
                  <h3 className="mt-1 font-display text-2xl font-bold text-[#1E221B]">
                    {selectedProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#ECEAE3] text-[#1E221B] hover:bg-[#445A32] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-5 py-6">
                <p className="text-sm leading-relaxed text-[#565C50]">
                  {selectedProject.summary}
                </p>
                <div className="rounded-xl bg-[#ECEAE3] p-4 space-y-1.5">
                  <p className="font-mono text-[10px] font-semibold uppercase text-[#445A32]">
                    Problem
                  </p>
                  <p className="text-sm leading-relaxed text-[#1E221B]">
                    {selectedProject.problem}
                  </p>
                </div>
                <div className="rounded-xl bg-[#E2E8D8] p-4 space-y-1.5">
                  <p className="font-mono text-[10px] font-semibold uppercase text-[#2E3E22]">
                    Architecture
                  </p>
                  <p className="text-sm leading-relaxed text-[#1E221B]">
                    {selectedProject.architectureNote}
                  </p>
                </div>
                <ul className="space-y-2 text-sm text-[#565C50]">
                  {selectedProject.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#445A32]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-[#1E221B]/[0.09] pt-4">
                {selectedProject.liveUrl &&
                  selectedProject.liveUrl !== selectedProject.githubUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#445A32] px-5 py-2.5 text-xs font-semibold text-[#FAFAF7]"
                    >
                      <span>Visit Live App</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#1E221B]/15 bg-white px-5 py-2.5 text-xs font-semibold text-[#1E221B]"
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
