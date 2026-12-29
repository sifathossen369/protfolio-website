export interface TiltTransform {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
}

/**
 * Computes subtle 3D perspective tilt angles and specular glare coordinates
 * from normalized pointer offsets in [-1, 1].
 */
export function computeTiltTransform(
  nx: number,
  ny: number,
  maxDeg = 5.5
): TiltTransform {
  const cx = Math.max(-1, Math.min(1, nx));
  const cy = Math.max(-1, Math.min(1, ny));

  return {
    rotateX: Number((-cy * maxDeg).toFixed(2)),
    rotateY: Number((cx * maxDeg).toFixed(2)),
    glareX: Number((((cx + 1) / 2) * 100).toFixed(1)),
    glareY: Number((((cy + 1) / 2) * 100).toFixed(1)),
  };
}

/**
 * Splits a headline string into clean words for masked kinetic word-reveal choreography.
 */
export function splitWordsForReveal(text: string): string[] {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Determines whether the brief cinematic intro curtain should be skipped immediately
 * (for reduced-motion accessibility or direct ?autostart=1 entry).
 */
export function shouldSkipIntro(
  search: string,
  prefersReducedMotion: boolean
): boolean {
  if (prefersReducedMotion) return true;
  try {
    const params = new URLSearchParams(search);
    return params.get('autostart') === '1';
  } catch {
    return false;
  }
}
