interface ScoreBarProps {
  label: string;
  percent: number;
  isPrimary?: boolean;
}

export function ScoreBar({ label, percent, isPrimary }: ScoreBarProps) {
  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-2">
        <span className={`font-semibold ${isPrimary ? 'text-saffron' : 'text-ink'}`}>
          {label}
          {isPrimary && <span className="ml-2 text-xs text-saffron/70">(Primary)</span>}
        </span>
        <span className="text-sm font-bold text-ink">{percent}%</span>
      </div>
      <div className="h-3 bg-sandal rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${
            isPrimary ? 'bg-gradient-to-r from-saffron to-turmeric' : 'bg-sage/60'
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
