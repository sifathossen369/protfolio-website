import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'motion/react';
import { Download, Workflow } from 'lucide-react';
import { type ProfileData, type SectionId } from '../data/portfolioData';
import type { SculptureMode } from './ObsidianSculpture';

interface HeroSectionProps {
  profile: ProfileData;
  sculptureMode?: SculptureMode;
  onChangeSculptureMode?: (mode: SculptureMode) => void;
  onNavigate: (id: SectionId) => void;
  onOpenRagDemo: () => void;
  onDownloadSummary: () => void;
}

const ROTATING_PHRASES = [
  'AI AGENTS',
  'ML SYSTEMS',
  'RAG PIPELINES',
  'WEB APPS',
];

const MARQUEE_ITEMS = [
  'CIVICAUDIT AI',
  'DENGUE 64-DISTRICT',
  'AGRILOAN-RISK',
  'TEAM ZULFIKAR',
  'LANGGRAPH',
  'CREWAI',
  'LANGCHAIN',
  'PYTORCH',
  'TENSORFLOW',
  'FASTAPI',
  'REACT',
  'FDE IN PROGRESS',
];

export function HeroSection({
  profile,
  onNavigate,
  onOpenRagDemo,
  onDownloadSummary,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [phraseIdx, setPhraseIdx] = useState(0);

  // Smooth scroll-linked parallax depth
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const orbY = useTransform(scrollYProgress, [0, 1], [0, 42]);
  const orbScale = useTransform(scrollYProgress, [0, 1], [1, 1.09]);
  const nameX = useTransform(scrollYProgress, [0, 1], [0, -28]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % ROTATING_PHRASES.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  const activePhotoUrl = profile.photoUrl || '/images/sifat-portrait-cutout.webp';

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-label="Introduction"
      className="relative flex min-h-screen scroll-mt-16 flex-col justify-between overflow-hidden bg-[var(--bg)] pt-16"
    >
      {/* Subtle architectural grid */}
      <div
        aria-hidden="true"
        className="linear-grid-mask pointer-events-none absolute inset-0 opacity-65"
      />

      {/* Ambient corner aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full blur-[120px] opacity-20"
        style={{ background: 'var(--accent)' }}
      />

      {/* Main Blended Editorial Stage */}
      <div className="relative mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-end px-5 pt-10 sm:px-8 lg:px-12 lg:pt-12">
        <div className="relative grid flex-1 grid-cols-1 items-end lg:grid-cols-12">
          {/* Left Editorial Statement Column */}
          <div className="relative z-20 flex flex-col justify-center pb-8 pt-6 lg:col-span-6 lg:pb-28 lg:pt-0 lg:self-center">
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mb-5 inline-flex w-fit items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/80 px-3.5 py-1.5 font-mono text-[11px] font-medium tracking-[0.1em] uppercase text-[var(--muted)]"
            >
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 rounded-full bg-[var(--accent)] animate-pulse"
              />
              <span>Web &amp; AI Developer · FDE</span>
            </motion.div>

            {/* Kinetic Rotating Display Headline */}
            <h1 className="font-display text-[clamp(2.45rem,5.2vw,4.6rem)] font-extrabold uppercase leading-[0.98] tracking-[-0.03em]">
              <span className="inline-flex h-[1.06em] items-center overflow-hidden align-bottom text-[var(--fg)]">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={ROTATING_PHRASES[phraseIdx]}
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    exit={{ y: '-100%', opacity: 0 }}
                    transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-block text-[var(--fg)]"
                  >
                    {ROTATING_PHRASES[phraseIdx]}
                  </motion.span>
                </AnimatePresence>
              </span>{' '}
              <span className="text-[var(--muted)]/50">that</span>
              <br />
              <motion.span
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="inline-block text-[var(--muted)]/50"
              >
                solve real-world
              </motion.span>
              <br />
              <motion.span
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="inline-block text-[var(--muted)]/50"
              >
                problems
              </motion.span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 max-w-md text-sm leading-relaxed text-[var(--muted)] sm:text-[15px]"
            >
              Team Leader at{' '}
              <span className="font-semibold text-[var(--fg)]">Team Zulfikar</span>{' '}
              building CivicAudit AI, 64-district Dengue Forecasting &amp; ML/RAG
              systems from Dhaka, Bangladesh.
            </motion.p>

            {/* Quick Animated Actions */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 flex flex-wrap items-center gap-3"
            >
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={onOpenRagDemo}
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--accent-soft)] px-4 py-2.5 font-mono text-xs font-medium text-[var(--fg)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
              >
                <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Try RAG Simulator</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={onDownloadSummary}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)]/80 px-4 py-2.5 font-mono text-xs font-medium text-[var(--muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Resume Brief</span>
              </motion.button>
            </motion.div>
          </div>

          {/* Right Seamless Blended Portrait + Breathing Gradient Orb with Parallax */}
          <div className="relative z-10 flex items-end justify-center lg:col-span-6 lg:justify-end">
            <div className="relative flex w-full max-w-[540px] items-end justify-center">
              <motion.div
                aria-hidden="true"
                style={{ y: orbY, scale: orbScale }}
                className="pointer-events-none absolute top-[6%] left-[12%] aspect-square w-[78%] sm:w-[76%]"
              >
                <div className="hero-orb-gradient animate-orb-float h-full w-full rounded-full" />
              </motion.div>

              <motion.img
                src={activePhotoUrl}
                alt={`Portrait of ${profile.name}`}
                style={{ y: portraitY }}
                initial={{ opacity: 0, y: 28, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="hero-portrait-blend relative z-10 h-auto w-[88%] max-h-[620px] object-contain object-bottom sm:w-[82%] lg:w-[92%]"
              />
            </div>
          </div>
        </div>

        {/* Orbiting Rotating-Ring Floating Circular CTA Button */}
        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ scale: 1.09 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onNavigate('contact')}
          aria-label="Hire Me Now — Jump to contact section"
          className="absolute bottom-[13%] left-[44%] z-30 flex h-28 w-28 -translate-x-1/2 items-center justify-center rounded-full sm:h-32 sm:w-32 lg:bottom-[19%] lg:left-[44%]"
        >
          {/* Orbiting SVG Circular Text Ring */}
          <svg
            viewBox="0 0 120 120"
            className="animate-slow-spin pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <path
                id="hire-ring-path"
                d="M 60, 60 m -49, 0 a 49,49 0 1,1 98,0 a 49,49 0 1,1 -98,0"
              />
            </defs>
            <text
              className="fill-[var(--fg)] font-mono text-[8.5px] font-medium uppercase tracking-[0.26em] opacity-75"
            >
              <textPath href="#hire-ring-path" startOffset="0%">
                · OPEN TO BUILD · HIRE ME · LET&apos;S TALK · AI &amp; ML
              </textPath>
            </text>
          </svg>

          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--accent)] text-center font-display text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--accent-fg)] shadow-2xl transition-colors hover:brightness-110 sm:h-22 sm:w-22">
            <span className="leading-tight">
              Hire Me
              <br />
              Now
            </span>
          </span>
        </motion.button>

        {/* Massive Oversized Full-Width Display Name with Subtle Scroll Drift */}
        <motion.div
          style={{ x: nameX }}
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none relative z-20 -mt-12 pb-3 text-center sm:-mt-20 lg:-mt-28 lg:pb-4"
        >
          <p
            aria-label={profile.name}
            className="font-display text-[clamp(3.1rem,11.8vw,10.2rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.04em] text-[var(--fg)] whitespace-nowrap"
          >
            SIFAT HOSSEN
          </p>
        </motion.div>
      </div>

      {/* Infinite Smooth Kinetic Marquee Strip (pauses on hover) */}
      <div
        aria-hidden="true"
        className="relative z-20 overflow-hidden border-t border-[var(--border)] bg-[var(--surface)]/50 py-3.5 backdrop-blur-sm"
      >
        <div className="animate-marquee gap-10">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-3 font-mono text-[11px] font-medium tracking-[0.16em] text-[var(--muted)] whitespace-nowrap"
            >
              <span className="h-1.5 w-1.5 rotate-45 bg-[var(--accent)]" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
