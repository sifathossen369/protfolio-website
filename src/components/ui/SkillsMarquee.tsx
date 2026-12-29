interface SkillsMarqueeProps {
  items: string[];
  reverse?: boolean;
  speedSeconds?: number;
}

export function SkillsMarquee({
  items,
  reverse = false,
  speedSeconds = 28,
}: SkillsMarqueeProps) {
  const track = [...items, ...items];

  return (
    <div
      className="group relative flex overflow-hidden py-1.5"
      style={{
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, #000 10%, #000 90%, transparent 100%)',
        maskImage:
          'linear-gradient(to right, transparent 0%, #000 10%, #000 90%, transparent 100%)',
      }}
    >
      <div
        className={`flex shrink-0 items-center gap-3 pr-3 ${
          reverse ? 'animate-marquee-reverse' : 'animate-marquee'
        } group-hover:[animation-play-state:paused]`}
        style={{ animationDuration: `${speedSeconds}s` }}
      >
        {track.map((skill, idx) => (
          <span
            key={`${skill}-${idx}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/90 px-4 py-1.5 font-mono text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)]/60 hover:text-[var(--accent)]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            {skill}
          </span>
        ))}
      </div>
      <div
        aria-hidden="true"
        className={`flex shrink-0 items-center gap-3 pr-3 ${
          reverse ? 'animate-marquee-reverse' : 'animate-marquee'
        } group-hover:[animation-play-state:paused]`}
        style={{ animationDuration: `${speedSeconds}s` }}
      >
        {track.map((skill, idx) => (
          <span
            key={`${skill}-dup-${idx}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/90 px-4 py-1.5 font-mono text-xs font-medium text-[var(--fg)] transition-colors hover:border-[var(--accent)]/60 hover:text-[var(--accent)]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            {skill}
          </span>
        ))}
      </div>
    </div>
  );
}
