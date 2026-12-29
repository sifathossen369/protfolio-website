import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, MotionConfig, useScroll, useTransform } from 'motion/react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Code2,
  Download,
  Eye,
  Github,
  Linkedin,
  Mail,
  MessageSquare,
  Workflow,
} from 'lucide-react';
import {
  DEFAULT_EXPERIENCE,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  GITHUB_ORGS,
  TECH_NODES,
  type ProjectItem,
  type SectionId,
} from './data/portfolioData';
import { buildTechnicalSummaryText, computeActiveSection } from './utils/portfolioLogic';
import { buildVCardContent, buildWhatsAppUrl } from './utils/chatAssistant';
import { ProjectPreviewCanvas } from './components/ProjectPreviewCanvas';
import { ProjectDrawer } from './components/ProjectDrawer';
import { RagPipelineSimulator } from './components/RagPipelineSimulator';
import { ExpertiseSection } from './components/ExpertiseSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ContactSection } from './components/ContactSection';

const NAV_LINKS: Array<{ id: SectionId | 'lab'; label: string }> = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'lab', label: 'AI Lab' },
  { id: 'expertise', label: 'Skills' },
  { id: 'experience', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
];

export default function App() {
  const [activeNav, setActiveNav] = useState<string>('home');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const portraitY = useTransform(heroScroll, [0, 1], [0, -40]);
  const orbScale = useTransform(heroScroll, [0, 1], [1, 1.08]);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(window.scrollY / maxScroll);

      const rects = [
        { id: 'home' as const, top: 0, height: window.innerHeight },
        ...['about', 'projects', 'expertise', 'experience', 'contact'].map((id) => {
          const el = document.getElementById(id);
          return el
            ? { id: id as SectionId, top: el.offsetTop, height: el.offsetHeight }
            : null;
        }),
      ].filter((r): r is NonNullable<typeof r> => r !== null);

      setActiveNav(computeActiveSection(rects, window.scrollY, window.innerHeight));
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

  const handleDownloadVCard = useCallback(() => {
    downloadFile(
      buildVCardContent(DEFAULT_PROFILE),
      'text/vcard;charset=utf-8',
      'Md_Sifat_Hossen.vcf'
    );
  }, []);

  const handleDownloadSummary = useCallback(() => {
    downloadFile(
      buildTechnicalSummaryText(
        DEFAULT_PROFILE,
        DEFAULT_PROJECTS,
        DEFAULT_EXPERIENCE,
        TECH_NODES
      ),
      'text/plain;charset=utf-8',
      'Md_Sifat_Hossen_Summary.txt'
    );
  }, []);

  const whatsappHref = buildWhatsAppUrl(
    DEFAULT_PROFILE.phone,
    `Hi ${DEFAULT_PROFILE.name}, I visited your portfolio and would like to connect.`
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[var(--bg)] text-[var(--fg)]">
        {/* Clean Minimal Single-Row Header */}
        <header className="fixed inset-x-0 top-0 z-50 border-b border-[var(--border)] bg-[#0A0909]/85 backdrop-blur-md">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left bg-[var(--accent)]"
            style={{ transform: `scaleX(${Math.max(0, Math.min(1, scrollProgress))})` }}
          />
          <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="inline-flex items-center gap-2.5 font-display text-sm font-bold tracking-[0.16em] text-[var(--fg)] whitespace-nowrap"
            >
              <span aria-hidden="true" className="h-2 w-2 rotate-45 bg-[var(--accent)]" />
              <span>SIFAT HOSSEN</span>
            </button>

            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((link) => {
                const active = activeNav === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => navigateTo(link.id)}
                    className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'text-[var(--fg)]'
                        : 'text-[var(--muted)] hover:text-[var(--fg)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="header-active-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)]"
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90"
            >
              <span>Let&apos;s Talk</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </header>

        <main>
          {/* ==============================================================
              00 · ICONIC BLENDED CUTOUT HERO (Single portrait on entire site)
              ============================================================== */}
          <section
            ref={heroRef}
            id="home"
            className="relative flex min-h-[92vh] scroll-mt-16 flex-col justify-end overflow-hidden pt-20"
          >
            <div aria-hidden="true" className="linear-grid-mask pointer-events-none absolute inset-0 opacity-70" />

            <div className="relative mx-auto grid w-full max-w-[1280px] flex-1 grid-cols-1 items-end gap-10 px-5 pt-10 sm:px-8 lg:grid-cols-12 lg:px-10">
              {/* Left Copy */}
              <div className="relative z-20 flex flex-col justify-center pb-8 lg:col-span-6 lg:self-center lg:pb-16">
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                  className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/80 px-3.5 py-1 font-mono text-[11px] text-[var(--muted)]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                  <span>Web &amp; AI Developer · Aspiring FDE</span>
                </motion.p>

                <motion.h1
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="font-display text-[clamp(2.8rem,6vw,5.2rem)] font-extrabold leading-[0.98] tracking-[-0.04em] text-[var(--fg)]"
                >
                  Md Sifat
                  <br />
                  <span className="text-[var(--accent)]">Hossen.</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.12 }}
                  className="mt-5 max-w-lg text-[15px] leading-relaxed text-[var(--muted)] sm:text-base"
                >
                  Team Leader at <span className="font-semibold text-[var(--fg)]">Team Zulfikar</span>{' '}
                  building AI Agents, Machine Learning models, and modern web platforms
                  from Dhaka, Bangladesh.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.18 }}
                  className="mt-8 flex flex-wrap items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => navigateTo('projects')}
                    className="inline-flex items-center gap-2 rounded-lg bg-[var(--fg)] px-5 py-3 text-xs font-semibold text-[var(--bg)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] sm:text-sm"
                  >
                    <span>View Projects</span>
                    <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateTo('expertise')}
                    className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)]/80 px-5 py-3 text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] sm:text-sm"
                  >
                    <span>Explore Skills</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadSummary}
                    className="inline-flex items-center gap-1.5 px-3 py-3 font-mono text-xs text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Resume Brief</span>
                  </button>
                </motion.div>

                <div className="mt-8 flex items-center gap-5 text-[var(--muted)]">
                  <a href={DEFAULT_PROFILE.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="hover:text-[var(--fg)] transition-colors">
                    <Github className="h-5 w-5" />
                  </a>
                  <a href={DEFAULT_PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-[var(--fg)] transition-colors">
                    <Linkedin className="h-5 w-5" />
                  </a>
                  <a href={`mailto:${DEFAULT_PROFILE.email}`} aria-label="Email" className="hover:text-[var(--fg)] transition-colors">
                    <Mail className="h-5 w-5" />
                  </a>
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="hover:text-[var(--accent)] transition-colors">
                    <MessageSquare className="h-5 w-5" />
                  </a>
                </div>
              </div>

              {/* Right Executive B&W Studio Portrait with Soft Terracotta Halo */}
              <div className="relative z-10 flex items-center justify-center pb-10 lg:col-span-6 lg:justify-end lg:pb-16">
                <div className="relative w-full max-w-[420px]">
                  <motion.div
                    aria-hidden="true"
                    style={{ scale: orbScale }}
                    className="pointer-events-none absolute -inset-6 rounded-full opacity-55 blur-3xl"
                  >
                    <div className="hero-orb-gradient animate-orb-breathe h-full w-full rounded-full" />
                  </motion.div>
                  <motion.div
                    style={{ y: portraitY }}
                    initial={{ opacity: 0, scale: 0.96, y: 18 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                    className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[#0E0E0F] shadow-2xl"
                  >
                    <img
                      src="/images/sifat-portrait-bw.webp"
                      alt="Md Sifat Hossen"
                      className="aspect-square w-full object-cover object-top"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/[0.06]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0A0909]/80 via-[#0A0909]/20 to-transparent"
                    />
                  </motion.div>
                </div>
              </div>
            </div>
          </section>

          {/* ==============================================================
              01 · ABOUT & VERIFIED GITHUB IMPACT (No duplicate photo!)
              ============================================================== */}
          <section
            id="about"
            className="scroll-mt-16 border-t border-[var(--border)] py-20 sm:py-28"
          >
            <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
                <div className="space-y-4 lg:col-span-7">
                  <p className="font-mono text-xs tracking-[0.14em] text-[var(--accent)]">
                    01 · ABOUT
                  </p>
                  <h2 className="font-display text-[clamp(1.9rem,3.6vw,3rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[var(--fg)]">
                    First, solve the problem. Then, write the code.
                  </h2>
                  <p className="max-w-2xl text-[15px] leading-[1.8] text-[var(--muted)] sm:text-base">
                    {DEFAULT_PROFILE.shortBio}
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    {GITHUB_ORGS.map((org) => (
                      <a
                        key={org.name}
                        href={org.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 font-mono text-xs text-[var(--fg)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--accent)]"
                      >
                        <span>{org.name}</span>
                        <span className="text-[var(--subtle)]">· {org.role}</span>
                        <ArrowUpRight className="h-3 w-3 text-[var(--accent)]" />
                      </a>
                    ))}
                  </div>
                </div>

                {/* 3 Crisp Real GitHub Metrics */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
                  {[
                    { metric: '75 Tests · Live', label: 'CivicAudit AI CI & Vercel Deployment' },
                    { metric: 'MAE 8.61 (−73.1%)', label: '64-District Dengue Forecasting Blend' },
                    { metric: '30,660 Rows', label: 'AgriLoan-Risk ML Dataset & Study' },
                  ].map((item) => (
                    <div
                      key={item.metric}
                      className="bento-card rounded-xl px-5 py-4"
                    >
                      <p className="font-display text-lg font-bold text-[var(--accent)]">
                        {item.metric}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--muted)]">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ==============================================================
              02 · FLAGSHIP PROJECTS (3 Real Projects + Live Animated UIs)
              ============================================================== */}
          <section
            id="projects"
            className="scroll-mt-16 border-t border-[var(--border)] py-20 sm:py-28"
          >
            <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
              <div className="space-y-3">
                <p className="font-mono text-xs tracking-[0.14em] text-[var(--accent)]">
                  02 · SELECTED PROJECTS
                </p>
                <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--fg)]">
                  Built &amp; shipped on GitHub.
                </h2>
              </div>

              <div className="mt-12 space-y-8">
                {DEFAULT_PROJECTS.map((project, idx) => {
                  const reverse = idx % 2 === 1;
                  return (
                    <motion.article
                      key={project.id}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      className="bento-card bento-card-hover grid grid-cols-1 overflow-hidden rounded-2xl lg:grid-cols-12"
                    >
                      <div className={`lg:col-span-7 ${reverse ? 'lg:order-2' : 'lg:order-1'}`}>
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          aria-label={`Inspect ${project.title}`}
                          className={`block h-full min-h-[300px] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--bg)] text-left sm:min-h-[360px] lg:border-b-0 ${
                            reverse ? 'lg:border-l' : 'lg:border-r'
                          }`}
                        >
                          <ProjectPreviewCanvas projectId={project.id} />
                        </button>
                      </div>

                      <div
                        className={`flex flex-col justify-between gap-6 p-7 sm:p-9 lg:col-span-5 ${
                          reverse ? 'lg:order-1' : 'lg:order-2'
                        }`}
                      >
                        <div className="space-y-4">
                          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--accent-soft)] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--accent)]">
                            {project.index} · {project.category} · {project.year}
                          </span>
                          <h3 className="font-display text-2xl font-bold leading-snug text-[var(--fg)]">
                            {project.title}
                          </h3>
                          <p className="text-sm leading-relaxed text-[var(--muted)]">
                            {project.summary}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {project.stack.map((tech) => (
                              <span
                                key={tech}
                                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 font-mono text-[11px] text-[var(--fg)]/85"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Case Study</span>
                          </button>

                          <div className="flex items-center gap-4 font-mono text-xs">
                            {project.liveUrl && project.liveUrl !== project.githubUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
                              >
                                <span>Live</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </a>
                            )}
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[var(--muted)] hover:text-[var(--fg)]"
                            >
                              <Code2 className="h-3.5 w-3.5" />
                              <span>GitHub</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ==============================================================
              03 · INTERACTIVE AI LAB (Live LangGraph + RAG Simulator)
              ============================================================== */}
          <section
            id="lab"
            className="scroll-mt-16 border-t border-[var(--border)] py-20 sm:py-28"
          >
            <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
              <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="space-y-3">
                  <p className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] text-[var(--accent)]">
                    <Workflow className="h-3.5 w-3.5" />
                    <span>03 · INTERACTIVE AI LAB</span>
                  </p>
                  <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--fg)]">
                    Live LangGraph &amp; RAG Simulator.
                  </h2>
                </div>
                <p className="max-w-md text-sm text-[var(--muted)]">
                  Click any node or run your own prompt to inspect stateful query routing,
                  retrieval grading, and self-correction edges.
                </p>
              </div>
              <RagPipelineSimulator />
            </div>
          </section>

          {/* ==============================================================
              04 · FULL SKILLS & INTERACTIVE STACK CONSTELLATION
              ============================================================== */}
          <ExpertiseSection />

          {/* ==============================================================
              05 · JOURNEY & ORGANIZATIONS
              ============================================================== */}
          <ExperienceSection
            entries={DEFAULT_EXPERIENCE}
            editMode={false}
            onSaveEntries={() => {}}
            onResetEntries={() => {}}
          />

          {/* ==============================================================
              06 · CONTACT & EXPORTS
              ============================================================== */}
          <ContactSection
            profile={DEFAULT_PROFILE}
            onNavigate={navigateTo}
            onDownloadVCard={handleDownloadVCard}
            onDownloadSummary={handleDownloadSummary}
            onOpenChat={() => window.open(whatsappHref, '_blank', 'noopener,noreferrer')}
          />
        </main>

        {/* Slide-Over Project Drawer */}
        <ProjectDrawer
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      </div>
    </MotionConfig>
  );
}
