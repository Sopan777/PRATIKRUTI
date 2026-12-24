import { ScaleItem } from '../lib/types';

interface LikertRowProps {
  questionNumber: number;
  text: string;
  scale: ScaleItem[];
  value?: number;
  onChange: (value: number) => void;
  autoFocus?: boolean;
}

export function LikertRow({ questionNumber, text, scale, value, onChange, autoFocus }: LikertRowProps) {
  return (
    <div className="mb-6 p-4 bg-ivory rounded-xl border border-earth/10">
      <div className="mb-3">
        <span className="text-sm font-semibold text-saffron">Q{questionNumber}</span>
        <p className="text-ink mt-1">{text}</p>
      </div>
      
      <div
        role="radiogroup"
        aria-label={`Question ${questionNumber}`}
        className="flex flex-wrap gap-2 md:gap-3"
      >
        {scale.map((item) => {
          const isSelected = value === item.value;
          const id = `q${questionNumber}-${item.value}`;
          
          return (
            <label
              key={item.value}
              htmlFor={id}
              className={`
                flex-1 min-w-[60px] px-3 py-2 rounded-lg text-center cursor-pointer
                transition-all duration-200 border-2
                ${
                  isSelected
                    ? 'bg-saffron text-white border-saffron shadow-md'
                    : 'bg-white border-earth/20 hover:border-saffron/50 hover:bg-saffron/5'
                }
              `}
            >
              <input
                type="radio"
                id={id}
                name={`question-${questionNumber}`}
                value={item.value}
                checked={isSelected}
                onChange={() => onChange(item.value)}
                className="sr-only"
                autoFocus={autoFocus && item.value === 1}
              />
              <div className="text-lg font-semibold">{item.value}</div>
              <div className="text-xs mt-1 hidden sm:block">{item.label}</div>
              <div className="text-xs mt-1 sm:hidden">
                {item.label.split(' ')[0]}
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}
