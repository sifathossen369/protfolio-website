import { Fragment, useRef, type ReactNode } from 'react';
import { motion, useInView } from 'motion/react';
import { splitWordsForReveal } from '../utils/motionEffects';

interface ScrollRevealHeadingProps {
  id?: string;
  text: string;
  highlightWords?: string[];
  className?: string;
  as?: 'h2' | 'h3';
  stagger?: number;
}

/**
 * Editorial scroll-triggered kinetic heading: observes the parent heading box
 * via IntersectionObserver so every word reliably rises out of its architectural
 * clip mask with staggered kinetic motion when scrolled into view.
 */
export function ScrollRevealHeading({
  id,
  text,
  highlightWords = [],
  className = '',
  as = 'h2',
  stagger = 0.036,
}: ScrollRevealHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const isInView = useInView(headingRef, { once: true, amount: 'some' });
  const words = splitWordsForReveal(text);
  const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));
  const Tag = as;

  return (
    <Tag ref={headingRef} id={id} className={className}>
      {words.map((word, idx) => {
        const isHighlighted = highlightSet.has(word.toLowerCase());
        return (
          <Fragment key={`${word}-${idx}`}>
            <span className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
              <motion.span
                initial={{ y: '108%', opacity: 0 }}
                animate={
                  isInView
                    ? { y: '0%', opacity: 1 }
                    : { y: '108%', opacity: 0 }
                }
                transition={{
                  duration: 0.62,
                  delay: Math.min(idx * stagger, 0.42),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`inline-block ${isHighlighted ? 'text-[#D69E52]' : ''}`}
              >
                {word}
              </motion.span>
            </span>
            {idx < words.length - 1 ? ' ' : ''}
          </Fragment>
        );
      })}
    </Tag>
  );
}

interface ScrollRevealCopyProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Subtle editorial blur-to-crisp scroll entrance for body copy, kickers, and metadata blocks.
 */
export function ScrollRevealCopy({
  children,
  className = '',
  delay = 0.06,
}: ScrollRevealCopyProps) {
  const copyRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(copyRef, { once: true, amount: 'some' });

  return (
    <motion.div
      ref={copyRef}
      initial={{ opacity: 0, y: 16, filter: 'blur(3px)' }}
      animate={
        isInView
          ? { opacity: 1, y: 0, filter: 'blur(0px)' }
          : { opacity: 0, y: 16, filter: 'blur(3px)' }
      }
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
