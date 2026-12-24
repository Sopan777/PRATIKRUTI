interface SignatureChipsProps {
  signature: string;
}

export function SignatureChips({ signature }: SignatureChipsProps) {
  const parts = signature.split(' · ').map(s => s.trim());
  
  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {parts.map((part, i) => (
        <span
          key={i}
          className="px-4 py-2 bg-saffron/10 text-saffron border border-saffron/30 rounded-full text-sm font-semibold"
        >
          {part}
        </span>
      ))}
    </div>
  );
}
