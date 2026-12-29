interface BorderBeamProps {
  duration?: number;
  className?: string;
}

export function BorderBeam({ duration = 8, className = '' }: BorderBeamProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] ${className}`}
      style={{
        padding: '1px',
        WebkitMask:
          'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'exclude',
      }}
    >
      <div
        className="animate-border-beam absolute left-1/2 top-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2"
        style={{
          animationDuration: `${duration}s`,
          background:
            'conic-gradient(from 0deg, transparent 0deg, transparent 275deg, var(--accent) 320deg, var(--accent-2, var(--accent)) 345deg, transparent 360deg)',
        }}
      />
    </div>
  );
}
