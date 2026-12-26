interface LogoProps {
  size?: number;
  variant?: 'full' | 'mark';
  className?: string;
  /** Put the mark on a light circle, for use on dark backgrounds. */
  onDark?: boolean;
}

// Lotus-and-mandala mark generated with Google Flow (see scripts/make-logo.mjs).
function Mark({ size, onDark }: { size: number; onDark?: boolean }) {
  const img = (
    <img
      src="/logo-mark.webp"
      width={onDark ? Math.round(size * 0.82) : size}
      height={onDark ? Math.round(size * 0.82) : size}
      alt=""
      aria-hidden="true"
      decoding="async"
      draggable={false}
      style={{ display: 'block', objectFit: 'contain' }}
    />
  );
  if (!onDark) return img;
  return (
    <span
      className="inline-flex items-center justify-center rounded-full bg-ivory shadow-sm"
      style={{ width: size, height: size }}
    >
      {img}
    </span>
  );
}

export default function Logo({ size = 48, variant = 'mark', className = '', onDark }: LogoProps) {
  if (variant === 'mark') {
    return (
      <span className={`inline-block ${className}`} role="img" aria-label="Pratikruti">
        <Mark size={size} onDark={onDark} />
      </span>
    );
  }

  return (
    <div className={`flex items-center gap-3 ${className}`} role="img" aria-label="Pratikruti">
      <Mark size={size} onDark={onDark} />
      <div
        className={`font-serif text-2xl tracking-wide ${onDark ? 'text-ivory' : 'text-ink'}`}
        style={{ fontFamily: 'Cormorant Garamond, serif' }}
      >
        Pratikruti
      </div>
    </div>
  );
}
