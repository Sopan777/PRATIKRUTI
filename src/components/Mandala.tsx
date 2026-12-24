export function Mandala({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g opacity="0.15">
        {/* Outer circle */}
        <circle cx="100" cy="100" r="90" stroke="currentColor" strokeWidth="1" />
        
        {/* Middle circles */}
        <circle cx="100" cy="100" r="70" stroke="currentColor" strokeWidth="1" />
        <circle cx="100" cy="100" r="50" stroke="currentColor" strokeWidth="1" />
        
        {/* Center circle */}
        <circle cx="100" cy="100" r="30" stroke="currentColor" strokeWidth="1.5" />
        
        {/* Petals - 8 directions */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
          const rad = (angle * Math.PI) / 180;
          const x1 = 100 + Math.cos(rad) * 30;
          const y1 = 100 + Math.sin(rad) * 30;
          const x2 = 100 + Math.cos(rad) * 90;
          const y2 = 100 + Math.sin(rad) * 90;
          
          return (
            <line
              key={angle}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth="1"
            />
          );
        })}
        
        {/* Decorative arcs */}
        {[0, 60, 120, 180, 240, 300].map((angle) => {
          const rad = (angle * Math.PI) / 180;
          const cx = 100 + Math.cos(rad) * 60;
          const cy = 100 + Math.sin(rad) * 60;
          
          return (
            <circle
              key={angle}
              cx={cx}
              cy={cy}
              r="15"
              stroke="currentColor"
              strokeWidth="0.5"
              fill="none"
            />
          );
        })}
      </g>
    </svg>
  );
}
