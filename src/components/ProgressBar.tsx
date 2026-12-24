interface ProgressBarProps {
  current: number;
  total: number;
  sectionIndex: number;
  totalSections: number;
}

export function ProgressBar({ current, total, sectionIndex, totalSections }: ProgressBarProps) {
  const percent = Math.round((current / total) * 100);
  
  return (
    <div className="sticky top-0 z-10 bg-ivory border-b border-earth/20 px-4 py-3">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-2 text-sm text-ink/70">
          <span>Section {sectionIndex + 1} of {totalSections}</span>
          <span>{current}/{total} answered</span>
        </div>
        <div className="h-2 bg-sandal rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-saffron to-turmeric transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
