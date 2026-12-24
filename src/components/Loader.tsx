import { useEffect, useState } from 'react';
import { Mandala } from './Mandala';

const messages = [
  'Balancing your doshas…',
  'Aligning your gunas…',
  'Reading your archetypes…',
  'Weaving your character signature…',
  'Consulting the Pratikruti model…',
];

export function Loader() {
  const [messageIndex, setMessageIndex] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 2500);
    
    return () => clearInterval(interval);
  }, []);
  
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
      <div className="relative w-32 h-32 mb-6">
        <div className="absolute inset-0 animate-spin" style={{ animationDuration: '3s' }}>
          <Mandala className="w-full h-full text-saffron" />
        </div>
      </div>
      <p className="text-lg text-ink/70 animate-pulse">{messages[messageIndex]}</p>
    </div>
  );
}
