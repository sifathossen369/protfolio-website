import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { computeTiltTransform, type TiltTransform } from '../utils/motionEffects';

interface TiltFrameProps {
  children: ReactNode;
  className?: string;
  maxDeg?: number;
}

const REST_TILT: TiltTransform = {
  rotateX: 0,
  rotateY: 0,
  glareX: 50,
  glareY: 50,
};

/**
 * Tactile 3D perspective tilt + subtle warm molten-brass specular sheen
 * on desktop hover. Respects touch devices and prefers-reduced-motion.
 */
export function TiltFrame({
  children,
  className = '',
  maxDeg = 4.8,
}: TiltFrameProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState<TiltTransform>(REST_TILT);
  const [hovering, setHovering] = useState(false);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
    setTilt(computeTiltTransform(nx, ny, maxDeg));
    if (!hovering) setHovering(true);
  };

  const handlePointerLeave = () => {
    setHovering(false);
    setTilt(REST_TILT);
  };

  return (
    <div
      ref={frameRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      data-tilted={hovering ? 'true' : 'false'}
      style={{
        transform: `perspective(1100px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        transition: hovering
          ? 'transform 110ms cubic-bezier(0.22, 1, 0.36, 1)'
          : 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
        transformStyle: 'preserve-3d',
      }}
      className={`relative will-change-transform ${className}`}
    >
      {children}
      {/* Subtle warm champagne-brass specular sheen following cursor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovering ? 1 : 0,
          background: `radial-gradient(420px circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(214, 158, 82, 0.16), rgba(244, 240, 232, 0.03) 38%, transparent 70%)`,
        }}
      />
    </div>
  );
}
