interface LogoProps {
  size?: number;
  variant?: 'full' | 'mark';
  className?: string;
}

export default function Logo({ size = 48, variant = 'mark', className = '' }: LogoProps) {
  if (variant === 'mark') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="petal-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E07A1F" />
            <stop offset="100%" stopColor="#E9B44C" />
          </linearGradient>
          <radialGradient id="mandala-gradient" cx="50%" cy="50%" r="50%">
            <stop offset="70%" stopColor="transparent" />
            <stop offset="100%" stopColor="#5B7F3A" opacity="0.3" />
          </radialGradient>
        </defs>
        
        {/* Mandala ring */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="url(#mandala-gradient)"
          strokeWidth="1"
        />
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="#5B7F3A"
          strokeWidth="0.5"
          opacity="0.4"
        />
        
        {/* Lotus petals (5) */}
        <g transform="translate(50, 50)">
          {[0, 72, 144, 216, 288].map((angle, i) => (
            <path
              key={i}
              d="M 0,-28 Q -8,-18 -6,-8 L 0,-3 L 6,-8 Q 8,-18 0,-28 Z"
              fill="url(#petal-gradient)"
              stroke="#E07A1F"
              strokeWidth="0.5"
              transform={`rotate(${angle})`}
            />
          ))}
        </g>
        
        {/* Center circle */}
        <circle
          cx="50"
          cy="50"
          r="8"
          fill="#5B7F3A"
        />
      </svg>
    );
  }

  // Full variant with wordmark
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="petal-gradient-full" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E07A1F" />
            <stop offset="100%" stopColor="#E9B44C" />
          </linearGradient>
          <radialGradient id="mandala-gradient-full" cx="50%" cy="50%" r="50%">
            <stop offset="70%" stopColor="transparent" />
            <stop offset="100%" stopColor="#5B7F3A" opacity="0.3" />
          </radialGradient>
        </defs>
        
        <circle cx="50" cy="50" r="45" fill="none" stroke="url(#mandala-gradient-full)" strokeWidth="1" />
        <circle cx="50" cy="50" r="42" fill="none" stroke="#5B7F3A" strokeWidth="0.5" opacity="0.4" />
        
        <g transform="translate(50, 50)">
          {[0, 72, 144, 216, 288].map((angle, i) => (
            <path
              key={i}
              d="M 0,-28 Q -8,-18 -6,-8 L 0,-3 L 6,-8 Q 8,-18 0,-28 Z"
              fill="url(#petal-gradient-full)"
              stroke="#E07A1F"
              strokeWidth="0.5"
              transform={`rotate(${angle})`}
            />
          ))}
        </g>
        
        <circle cx="50" cy="50" r="8" fill="#5B7F3A" />
      </svg>
      <div className="font-serif text-2xl tracking-wide text-ink" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
        Pratikruti
      </div>
    </div>
  );
}
