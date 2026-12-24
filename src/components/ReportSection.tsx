import { ReactNode } from 'react';

interface ReportSectionProps {
  title: string;
  children: ReactNode;
}

export function ReportSection({ title, children }: ReportSectionProps) {
  return (
    <div className="bg-ivory rounded-2xl p-6 shadow-md print-break-inside-avoid">
      <h3 className="text-2xl font-heading font-bold text-saffron mb-4">{title}</h3>
      {children}
    </div>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <span
          key={i}
          className="px-3 py-1.5 bg-sandal rounded-lg text-sm text-ink border border-earth/10"
        >
          {item}
        </span>
      ))}
    </div>
  );
}
