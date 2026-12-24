import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Logo from './Logo';

const messages = [
  'Balancing your doshas…',
  'Aligning your gunas…',
  'Reading your archetypes…',
  'Weaving your character signature…',
  'Consulting the Pratikruti model…',
  'Preparing your insights…',
];

export function Loader() {
  const [messageIndex, setMessageIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  
  useEffect(() => {
    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 3000);
    
    const timeInterval = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    
    return () => {
      clearInterval(messageInterval);
      clearInterval(timeInterval);
    };
  }, []);
  
  // Rough progress estimate (most AI calls take 10-30s)
  const estimatedTotal = 30;
  const progress = Math.min((elapsed / estimatedTotal) * 100, 95);
  
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
      {/* Blooming lotus animation */}
      <motion.div
        className="mb-8"
        initial={{ scale: 0.8, opacity: 0.5 }}
        animate={{ scale: [0.8, 1, 0.8], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Logo size={96} variant="mark" />
      </motion.div>
      
      {/* Rotating message */}
      <div className="h-8 mb-6">
        <AnimatePresence mode="wait">
          <motion.p
            key={messageIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="text-lg text-ink/70 text-center"
          >
            {messages[messageIndex]}
          </motion.p>
        </AnimatePresence>
      </div>
      
      {/* Progress bar */}
      <div className="w-full max-w-md">
        <div className="h-2 bg-sandal rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-saffron to-turmeric"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <p className="text-xs text-sage text-center mt-2">
          {elapsed}s elapsed
        </p>
      </div>
    </div>
  );
}
