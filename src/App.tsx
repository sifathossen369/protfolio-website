import { lazy, Suspense, useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, MotionConfig, useScroll, useTransform } from 'motion/react';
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
import { TiltFrame } from './components/TiltFrame';
import { MagneticButton } from './components/MagneticButton';
import { ScrollRevealHeading } from './components/ScrollRevealText';
import { ProjectPreviewCanvas } from './components/ProjectPreviewCanvas';
import { RagPipelineSimulator } from './components/RagPipelineSimulator';
import { SpotlightCard } from './components/ui/SpotlightCard';
import { BorderBeam } from './components/ui/BorderBeam';
import { SkillsMarquee } from './components/ui/SkillsMarquee';

const LazyHero3DAccent = lazy(() =>
  import('./components/Hero3DAccent').then((m) => ({ default: m.Hero3DAccent }))
);

type PaletteId = 'obsidian' | 'daylight' | 'olive';

const PALETTES: Array<{ id: PaletteId; label: string; dot: string; secondary: string }> = [
  { id: 'obsidian', label: 'Obsidian Emerald', dot: '#34D399', secondary: '#60A5FA' },
  { id: 'daylight', label: 'Pure Daylight', dot: '#4F46E5', secondary: '#06B6D4' },
  { id: 'olive', label: 'Warm Stone Olive', dot: '#445A32', secondary: '#C4A46A' },
];

const ALL_SKILLS_ROW_1 = [
  'Python', 'LangGraph', 'LangChain', 'RAG', 'CrewAI',
  'PyTorch', 'TensorFlow', 'Scikit-learn', 'React', 'JavaScript',
];
const ALL_SKILLS_ROW_2 = [
  'Langflow', 'Pandas', 'NumPy', 'HTML', 'CSS',
  'Git', 'GitHub', 'VS Code', 'FDE (In Progress)',
];

const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'lab', label: 'AI Lab' },
  { id: 'journey', label: 'Journey' },
];

const SKILL_GROUPS = [
  { index: '01', title: 'Web & Languages', items: ['Python', 'JavaScript', 'React', 'HTML', 'CSS'] },
  { index: '02', title: 'Data & Machine Learning', items: ['Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow', 'PyTorch'] },
  { index: '03', title: 'AI Agents & RAG', items: ['RAG', 'LangGraph', 'LangChain', 'Langflow', 'CrewAI'] },
  { index: '04', title: 'Tools & Active Track', items: ['Git', 'GitHub', 'VS Code', 'FDE (In Progress)'] },
];

export default function App() {
  const [palette, setPalette] = useState<PaletteId>(() => {
    if (typeof window === 'undefined') return 'obsidian';
    const saved = window.localStorage.getItem('sifat_v3_palette');
    if (saved === 'obsidian' || saved === 'daylight' || saved === 'olive') return saved;
    return 'obsidian';
  });
  const [activeNav, setActiveNav] = useState('about');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2400);
  }, []);

  const [form, setForm] = useState<ContactInquiryInput>({
    name: '',
    email: '',
    scope: 'AI Agents & RAG',
    message: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [sentState, setSentState] = useState<'idle' | 'sending' | 'sent' | 'handoff'>('idle');

  const activePaletteObj = PALETTES.find((p) => p.id === palette) ?? PALETTES[0];

  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const cardParallaxY = useTransform(heroScroll, [0, 1], [0, -34]);
  const titleParallaxY = useTransform(heroScroll, [0, 1], [0, 26]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', palette);
    window.localStorage.setItem('sifat_v3_palette', palette);
  }, [palette]);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(window.scrollY / max);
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
    showToast(`Copied ${DEFAULT_PROFILE.email}`);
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
      if (res.ok) showToast('Message sent successfully!');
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
      <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] transition-colors duration-300">
        {/* Crisp Minimal Header with Sliding Nav Pill & Discreet 3-Dot Theme Switcher */}
        <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[var(--accent)]"
            style={{ transform: `scaleX(${Math.max(0, Math.min(1, scrollProgress))})` }}
          />
          <div className="mx-auto flex h-16 max-w-[1220px] items-center justify-between gap-4 px-5 sm:px-8">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-display text-sm font-bold tracking-[0.04em] text-[var(--accent)]"
            >
              Sifat Hossen
            </a>

            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)]/80 p-1">
              {NAV_LINKS.map((link) => {
                const active = activeNav === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => navigateTo(link.id)}
                    className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active ? 'text-[var(--accent-fg)]' : 'text-[var(--muted)] hover:text-[var(--fg)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="editorial-nav-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[var(--accent)]"
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-3">
              {/* Ultra-clean 3-Dot Palette Switcher */}
              <div
                role="group"
                aria-label="Theme palette"
                className="flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5"
              >
                {PALETTES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    title={p.label}
                    aria-label={`Switch to ${p.label} theme`}
                    aria-pressed={palette === p.id}
                    onClick={() => setPalette(p.id)}
                    className={`h-3.5 w-3.5 rounded-full transition-transform ${
                      palette === p.id ? 'scale-125 ring-2 ring-[var(--fg)]/40 ring-offset-1 ring-offset-[var(--surface)]' : 'opacity-70 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: p.dot }}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => navigateTo('contact')}
                className="rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90"
              >
                Contact
              </button>
            </div>
          </div>
        </header>

        <main className="relative mx-auto max-w-[1220px] px-5 sm:px-8">
          {/* Subtle architectural hairline grid fading behind hero */}
          <div
            aria-hidden="true"
            className="linear-grid-mask pointer-events-none fixed inset-x-0 top-0 -z-0 h-[680px] opacity-60"
          />

          {/* ==============================================================
              00 · FLAGSHIP OBSIDIAN HERO + THREE.JS 3D SCULPTURE
              Seamless cutout portrait emerging directly from canvas (no frame)
              ============================================================== */}
          <section
            ref={heroRef}
            id="home"
            className="relative grid grid-cols-1 items-end gap-8 pt-10 sm:pt-14 lg:grid-cols-12 lg:gap-6"
          >
            {/* Interactive 3D geometric WebGL accent orbiting behind portrait */}
            <div className="pointer-events-none absolute right-0 top-0 h-[380px] w-[380px] opacity-75 sm:h-[480px] sm:w-[480px] lg:-right-12 lg:-top-6 lg:h-[580px] lg:w-[580px]">
              <Suspense fallback={null}>
                <LazyHero3DAccent
                  accentHex={activePaletteObj.dot}
                  secondaryHex={activePaletteObj.secondary}
                />
              </Suspense>
            </div>

            {/* Atmospheric radial aura behind portrait */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-[6%] h-[360px] w-[360px] rounded-full opacity-40 blur-3xl sm:h-[440px] sm:w-[440px] lg:h-[500px] lg:w-[500px]"
              style={{
                background: `radial-gradient(circle, ${activePaletteObj.dot}3d 0%, transparent 72%)`,
              }}
            />

            {/* Left Editorial Title Column with Scroll Parallax */}
            <motion.div
              style={{ y: titleParallaxY }}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 space-y-6 pb-10 lg:col-span-6 lg:pb-16"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/80 px-3.5 py-1.5 backdrop-blur-sm">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent)]" />
                </span>
                <span className="font-mono text-[11px] font-medium text-[var(--muted)]">
                  Web &amp; AI Developer · <span className="text-[var(--fg)]">Team Zulfikar</span>
                </span>
              </div>

              <h1 className="font-display text-[clamp(3.3rem,6.9vw,5.6rem)] font-bold leading-[1.01] tracking-[-0.045em] text-[var(--fg)]">
                Md Sifat
                <br />
                <span className="text-gradient">Hossen</span>
              </h1>

              <div className="max-w-lg space-y-2 text-[15px] leading-relaxed text-[var(--muted)]">
                <p>
                  Building autonomous <span className="font-medium text-[var(--fg)]">AI Agents</span>,{' '}
                  <span className="font-medium text-[var(--fg)]">Machine Learning</span> pipelines &amp;
                  modern web systems — aspiring Forward Deployed Engineer (FDE).
                </p>
                <p className="font-mono text-xs text-[var(--subtle)]">
                  &ldquo;First, solve the problem. Then, write the code.&rdquo;
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <MagneticButton
                  onClick={() => navigateTo('projects')}
                  className="gap-1.5 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-[var(--accent-fg)] shadow-lg shadow-[var(--accent)]/20 hover:opacity-95"
                >
                  <span>View Projects</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </MagneticButton>
                <MagneticButton
                  onClick={handleDownloadSummary}
                  className="gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)]/80 px-4 py-2.5 font-mono text-xs font-medium text-[var(--fg)] backdrop-blur-sm hover:border-[var(--accent)]/60"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Resume Brief</span>
                </MagneticButton>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-5">
                <div className="flex items-center gap-4 text-[var(--muted)]">
                  <a href={DEFAULT_PROFILE.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="transition-colors hover:text-[var(--accent)]">
                    <Github className="h-4 w-4" />
                  </a>
                  <a href={DEFAULT_PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="transition-colors hover:text-[var(--accent)]">
                    <Linkedin className="h-4 w-4" />
                  </a>
                  <a href={`mailto:${DEFAULT_PROFILE.email}`} aria-label="Email" className="transition-colors hover:text-[var(--accent)]">
                    <Mail className="h-4 w-4" />
                  </a>
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="transition-colors hover:text-[var(--accent)]">
                    <MessageSquare className="h-4 w-4" />
                  </a>
                </div>
                <span className="font-mono text-[11px] text-[var(--subtle)]">
                  Dhaka, Bangladesh · UTC+6
                </span>
              </div>
            </motion.div>

            {/* Right Seamless Cutout Portrait — ZERO frame, ZERO box, blends into canvas */}
            <motion.div
              style={{ y: cardParallaxY }}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex items-end justify-center lg:col-span-6 lg:justify-end"
            >
              <div className="relative -mt-12 w-full max-w-[440px] sm:-mt-16 sm:max-w-[470px] lg:-mt-24 lg:max-w-[515px]">
                <img
                  src="/images/sifat-portrait-cutout.webp"
                  alt="Md Sifat Hossen"
                  className="pointer-events-none mx-auto block w-full select-none object-contain object-bottom transition-[filter] duration-300"
                  style={{
                    WebkitMaskImage:
                      'linear-gradient(to bottom, #000 0%, #000 84%, transparent 100%)',
                    maskImage:
                      'linear-gradient(to bottom, #000 0%, #000 84%, transparent 100%)',
                    filter:
                      palette === 'obsidian'
                        ? 'grayscale(15%) contrast(1.07) brightness(0.97) drop-shadow(0 24px 48px rgba(0,0,0,0.65))'
                        : 'contrast(1.04) saturate(0.95) drop-shadow(0 20px 42px rgba(30,34,27,0.16))',
                  }}
                />
              </div>
            </motion.div>
          </section>

          {/* Key Metrics Strip with Magic UI Animated Border Beam */}
          <motion.section
            aria-label="Key verified metrics"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22 }}
            className="relative z-20 -mt-3 mb-6 grid grid-cols-2 gap-4 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]/92 px-6 py-5 backdrop-blur-md sm:grid-cols-4 sm:gap-6 sm:px-8"
          >
            <BorderBeam duration={9} />
            <div>
              <p className="font-display text-xl font-bold tracking-tight text-[var(--accent)]">75 Tests</p>
              <p className="font-mono text-[11px] text-[var(--subtle)]">CivicAudit AI CI</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold tracking-tight text-[var(--accent)]">64 Districts</p>
              <p className="font-mono text-[11px] text-[var(--subtle)]">−73.1% Lower MAE</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold tracking-tight text-[var(--accent)]">30,660</p>
              <p className="font-mono text-[11px] text-[var(--subtle)]">AgriLoan Observations</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold tracking-tight text-[var(--accent)]">19 Skills</p>
              <p className="font-mono text-[11px] text-[var(--subtle)]">AI · ML · Web Stack</p>
            </div>
          </motion.section>

          {/* Infinite Dual-Row Skills Marquee (Magic UI Style) */}
          <section aria-label="Skills ticker" className="relative z-10 mb-8 space-y-1">
            <SkillsMarquee items={ALL_SKILLS_ROW_1} speedSeconds={26} />
            <SkillsMarquee items={ALL_SKILLS_ROW_2} reverse speedSeconds={30} />
          </section>

          {/* ==============================================================
              01 · ABOUT
              ============================================================== */}
          <section id="about" className="scroll-mt-20 py-14">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55 }}
            >
              <SpotlightCard className="p-8 sm:p-11">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-4">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                    01 · About
                  </p>
                  <ScrollRevealHeading
                    text="Thoughtful engineering, measurable outcomes."
                    className="font-display text-2xl font-bold leading-snug text-[var(--fg)] sm:text-3xl"
                  />
                </div>
                <div className="space-y-5 lg:col-span-8">
                  <p className="text-[15px] leading-[1.85] text-[var(--muted)]">
                    {DEFAULT_PROFILE.shortBio}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    {GITHUB_ORGS.map((org) => (
                      <a
                        key={org.name}
                        href={org.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        <span>{org.name}</span>
                        <span className="font-mono text-[10px] font-normal text-[var(--subtle)]">
                          · {org.role}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ))}
                  </div>
                </div>
                </div>
              </SpotlightCard>
            </motion.div>
          </section>

          {/* ==============================================================
              02 · SELECTED PROJECTS (3D Tilt Cards + Live Animated UI Previews)
              ============================================================== */}
          <section id="projects" className="scroll-mt-20 py-14">
            <div className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                  02 · Selected Projects
                </p>
                <ScrollRevealHeading
                  text="Interactive Case Studies."
                  className="mt-1.5 font-display text-3xl font-bold tracking-[-0.03em] text-[var(--fg)] sm:text-4xl"
                />
              </div>
              <a
                href={DEFAULT_PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-1 font-mono text-xs font-medium text-[var(--accent)] hover:underline"
              >
                <span>All repositories</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="space-y-8">
              {DEFAULT_PROJECTS.map((project, idx) => {
                const reverse = idx % 2 === 1;
                return (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.14 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <TiltFrame maxDeg={2.8} className="rounded-2xl">
                      <article className="olive-shadow grid grid-cols-1 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] lg:grid-cols-12">
                        <div className={`lg:col-span-7 ${reverse ? 'lg:order-2' : 'lg:order-1'}`}>
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            aria-label={`Inspect ${project.title}`}
                            className={`block h-full min-h-[290px] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--bg-soft)] text-left sm:min-h-[340px] lg:border-b-0 ${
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
                            <div className="flex items-center justify-between font-mono text-[11px] text-[var(--subtle)]">
                              <span className="rounded bg-[var(--accent-soft)] px-2.5 py-0.5 font-semibold text-[var(--accent)]">
                                {project.index} · {project.category}
                              </span>
                              <span>{project.year}</span>
                            </div>
                            <h3 className="font-display text-2xl font-bold leading-snug text-[var(--fg)]">
                              {project.title}
                            </h3>
                            <p className="text-sm leading-relaxed text-[var(--muted)]">
                              {project.summary}
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {project.stack.slice(0, 6).map((tech) => (
                                <span
                                  key={tech}
                                  className="rounded-md border border-[var(--border)] bg-[var(--bg-soft)] px-2.5 py-1 font-mono text-[10px] font-medium text-[var(--fg)]"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
                            <MagneticButton
                              onClick={() => setSelectedProject(project)}
                              className="gap-1.5 rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-fg)]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>Case Study</span>
                            </MagneticButton>

                            <div className="flex items-center gap-3 font-mono text-xs font-medium">
                              {project.liveUrl && project.liveUrl !== project.githubUrl && (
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
                                Code ↗
                              </a>
                            </div>
                          </div>
                        </div>
                      </article>
                    </TiltFrame>
                  </motion.div>
                );
              })}
            </div>
          </section>

          {/* ==============================================================
              03 · SKILLS & STACK
              ============================================================== */}
          <section id="skills" className="scroll-mt-20 py-14">
            <div className="mb-8 space-y-1.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                03 · Skills &amp; Stack
              </p>
              <ScrollRevealHeading
                text="Verified Toolkit."
                className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--fg)] sm:text-4xl"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {SKILL_GROUPS.map((group, idx) => (
                <motion.div
                  key={group.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05 }}
                  whileHover={{ y: -3 }}
                >
                  <SpotlightCard className="h-full p-7">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-bold text-[var(--fg)]">
                        {group.title}
                      </h3>
                      <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                        {group.index}
                      </span>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {group.items.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-[var(--border)] bg-[var(--bg-soft)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </SpotlightCard>
                </motion.div>
              ))}
            </div>
          </section>

          {/* ==============================================================
              04 · INTERACTIVE AI LAB
              ============================================================== */}
          <section id="lab" className="scroll-mt-20 py-14">
            <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                  04 · Interactive AI Lab
                </p>
                <ScrollRevealHeading
                  text="LangGraph & RAG Demo."
                  className="mt-1.5 font-display text-3xl font-bold tracking-[-0.03em] text-[var(--fg)] sm:text-4xl"
                />
              </div>
              <p className="max-w-md text-sm text-[var(--muted)]">
                Try any scenario to trace stateful query routing, retrieval grading, and fallback edges.
              </p>
            </div>
            <div className="relative overflow-hidden rounded-2xl border border-[var(--border)]">
              <BorderBeam duration={11} />
              <RagPipelineSimulator />
            </div>
          </section>

          {/* ==============================================================
              05 · JOURNEY
              ============================================================== */}
          <section id="journey" className="scroll-mt-20 py-14">
            <div className="mb-8 space-y-1.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                05 · Journey
              </p>
              <ScrollRevealHeading
                text="Experience & Track."
                className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--fg)] sm:text-4xl"
              />
            </div>

            <div className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-7 sm:px-10">
              {DEFAULT_EXPERIENCE.map((exp, idx) => (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className="grid grid-cols-1 gap-4 py-7 sm:grid-cols-12 sm:gap-8"
                >
                  <div className="sm:col-span-3">
                    <span className="inline-block rounded bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--accent)]">
                      {exp.period}
                    </span>
                  </div>
                  <div className="space-y-1.5 sm:col-span-9">
                    <h3 className="font-display text-lg font-bold text-[var(--fg)]">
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

          {/* ==============================================================
              06 · CONTACT
              ============================================================== */}
          <section id="contact" className="scroll-mt-20 py-14 pb-20">
            <div className="olive-shadow grid grid-cols-1 gap-8 rounded-3xl bg-[var(--accent-dark)] p-8 text-[#FAFAF7] sm:p-12 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-8 lg:col-span-5">
                <div className="space-y-3">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D6DEC9]">
                    06 · Contact
                  </p>
                  <h2 className="font-display text-3xl font-bold leading-tight sm:text-4xl">
                    Let&apos;s build something thoughtful together.
                  </h2>
                  <p className="text-sm leading-relaxed text-white/80">
                    Reach out for AI Agents, Machine Learning, RAG systems, or web projects.
                  </p>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="flex w-full items-center justify-between rounded-lg bg-white/10 px-4 py-3 font-mono text-xs text-white transition-colors hover:bg-white/15"
                  >
                    <span className="truncate">{DEFAULT_PROFILE.email}</span>
                    {copiedEmail ? (
                      <Check className="h-4 w-4 text-white" />
                    ) : (
                      <Copy className="h-4 w-4 text-white/80" />
                    )}
                  </button>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-between rounded-lg bg-white px-4 py-3 font-mono text-xs font-semibold text-[#1E221B] hover:opacity-95"
                  >
                    <span>WhatsApp {DEFAULT_PROFILE.phone}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadVCard}
                      className="flex-1 rounded-lg border border-white/25 px-3 py-2 font-mono text-[11px] text-white hover:bg-white/10"
                    >
                      vCard (.vcf)
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadSummary}
                      className="flex-1 rounded-lg border border-white/25 px-3 py-2 font-mono text-[11px] text-white hover:bg-white/10"
                    >
                      Summary (.txt)
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[var(--surface)] p-6 text-[var(--fg)] sm:p-8 lg:col-span-7">
                {sentState === 'sent' || sentState === 'handoff' ? (
                  <div className="space-y-4">
                    <span className="inline-block rounded bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--accent)]">
                      {sentState === 'sent' ? 'Message Sent' : 'Ready to Send'}
                    </span>
                    <h3 className="font-display text-2xl font-bold">
                      Thanks, {form.name}.
                    </h3>
                    <p className="text-sm text-[var(--muted)]">
                      {sentState === 'sent'
                        ? `Dispatched directly to ${DEFAULT_PROFILE.email}.`
                        : 'Send directly via WhatsApp or your mail app below.'}
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-[var(--accent-fg)]"
                      >
                        Send via WhatsApp
                      </a>
                      <a
                        href={formatMailtoHref(DEFAULT_PROFILE.email, form)}
                        className="rounded-md border border-[var(--border)] px-5 py-2.5 text-xs font-semibold text-[var(--fg)]"
                      >
                        Open Mail App
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setSentState('idle');
                          setForm({ name: '', email: '', scope: 'AI Agents & RAG', message: '' });
                        }}
                        className="text-xs text-[var(--muted)]"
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
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] px-4 py-3 text-sm text-[var(--fg)] placeholder:text-[var(--subtle)] focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:outline-none"
                      />
                      <input
                        type="email"
                        placeholder="Email address"
                        aria-label="Email address"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] px-4 py-3 text-sm text-[var(--fg)] placeholder:text-[var(--subtle)] focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:outline-none"
                      />
                    </div>
                    <textarea
                      rows={4}
                      placeholder="Short outline of your project or idea..."
                      aria-label="Project message"
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] px-4 py-3 text-sm text-[var(--fg)] placeholder:text-[var(--subtle)] focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:outline-none"
                    />
                    {formError && (
                      <p role="alert" className="text-xs font-medium text-amber-600">
                        {formError}
                      </p>
                    )}
                    <MagneticButton
                      type="submit"
                      className="gap-2 rounded-md bg-[var(--accent)] px-6 py-3 text-xs font-semibold text-[var(--accent-fg)]"
                    >
                      <span>{sentState === 'sending' ? 'Sending...' : 'Send Message'}</span>
                      <Send className="h-3.5 w-3.5" />
                    </MagneticButton>
                  </form>
                )}
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-[var(--border)] py-7">
          <div className="mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-4 px-5 font-mono text-xs text-[var(--subtle)] sm:px-8">
            <span>{DEFAULT_PROFILE.name} · Dhaka, Bangladesh</span>
            <span>© {new Date().getFullYear()} · GitHub Portfolio</span>
          </div>
        </footer>

        {/* Case Study Modal */}
        {selectedProject && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7 shadow-2xl sm:p-9"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
                <div>
                  <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                    {selectedProject.index} · {selectedProject.category} · {selectedProject.year}
                  </span>
                  <h3 className="mt-1 font-display text-2xl font-bold text-[var(--fg)]">
                    {selectedProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[var(--bg-soft)] text-[var(--fg)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-5 py-6">
                <p className="text-sm leading-relaxed text-[var(--muted)]">
                  {selectedProject.summary}
                </p>
                <div className="rounded-xl bg-[var(--bg-soft)] p-4 space-y-1.5">
                  <p className="font-mono text-[10px] font-semibold uppercase text-[var(--accent)]">
                    Problem
                  </p>
                  <p className="text-sm leading-relaxed text-[var(--fg)]">
                    {selectedProject.problem}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--accent-soft)] p-4 space-y-1.5">
                  <p className="font-mono text-[10px] font-semibold uppercase text-[var(--accent)]">
                    Architecture
                  </p>
                  <p className="text-sm leading-relaxed text-[var(--fg)]">
                    {selectedProject.architectureNote}
                  </p>
                </div>
                <ul className="space-y-2 text-sm text-[var(--muted)]">
                  {selectedProject.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-[var(--border)] pt-4">
                {selectedProject.liveUrl &&
                  selectedProject.liveUrl !== selectedProject.githubUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-[var(--accent-fg)]"
                    >
                      <span>Visit Live App</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-soft)] px-5 py-2.5 text-xs font-semibold text-[var(--fg)]"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>View on GitHub</span>
                </a>
              </div>
            </motion.div>
          </div>
        )}
        {/* Sleek Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-[var(--accent)]/40 bg-[var(--surface)] px-4 py-2.5 font-mono text-xs font-medium text-[var(--fg)] shadow-2xl"
            >
              <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>{toast}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
