import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import Logo from '../components/Logo';
import Footer from '../components/Footer';
import { Mandala } from '../components/Mandala';
import { hasProgress, clearProgress } from '../lib/storage';

export function Landing() {
  const navigate = useNavigate();
  const [showResume, setShowResume] = useState(hasProgress());
  const [step, setStep] = useState<'hero' | 'choose'>('hero');
  
  useEffect(() => {
    // Respect prefers-reduced-motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      document.documentElement.classList.add('reduce-motion');
    }
  }, []);
  
  const handleGetStarted = () => {
    if (showResume) {
      navigate('/quiz');
    } else {
      setStep('choose');
    }
  };
  
  const handleStartOver = () => {
    clearProgress();
    setShowResume(false);
    setStep('choose');
  };
  
  const handleChoosePath = (path: 'quick' | 'full') => {
    clearProgress();
    navigate('/quiz', { state: { selectedPath: path } });
  };
  
  return (
    <div className="min-h-screen-mobile flex flex-col bg-gradient-to-br from-sandal via-ivory to-sandal overflow-x-hidden">
      <AnimatePresence mode="wait">
        {step === 'hero' ? (
          <motion.div
            key="hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, x: -50 }}
            className="flex-1 flex flex-col"
          >
            {/* Rotating mandala background */}
            <div className="fixed inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
                className="opacity-5"
              >
                <Mandala className="w-[600px] h-[600px] text-saffron" />
              </motion.div>
            </div>
            
            {/* Floating petals */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-3 h-3 rounded-full bg-saffron/20"
                  style={{
                    left: `${10 + i * 12}%`,
                    top: '-10px',
                  }}
                  animate={{
                    y: ['0vh', '110vh'],
                    x: [0, Math.sin(i) * 30],
                    opacity: [0, 0.6, 0],
                  }}
                  transition={{
                    duration: 8 + i * 2,
                    repeat: Infinity,
                    delay: i * 1.5,
                    ease: 'easeInOut',
                  }}
                />
              ))}
            </div>
            
            <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-16 text-center">
              {/* Logo bloom animation */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ duration: 1, type: 'spring', stiffness: 100 }}
                className="mb-8"
              >
                <Logo size={96} variant="mark" />
              </motion.div>
              
              {/* Hero text */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.8 }}
              >
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-heading font-bold text-maroon mb-4">
                  Pratikruti
                </h1>
                <p className="text-2xl md:text-3xl text-saffron mb-3 font-medium">
                  Discover your natural character signature
                </p>
                <p className="text-sm md:text-base text-sage mb-12 max-w-lg mx-auto">
                  Ancient Ayurvedic wisdom · Modern leadership insight
                </p>
              </motion.div>
              
              {/* CTA buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="flex flex-col sm:flex-row gap-4 w-full max-w-md"
              >
                {showResume ? (
                  <>
                    <button
                      onClick={handleGetStarted}
                      className="flex-1 px-8 py-4 bg-saffron text-white text-lg font-semibold rounded-xl hover:bg-saffron/90 active:scale-95 transition-all shadow-lg"
                    >
                      Resume Assessment
                    </button>
                    <button
                      onClick={handleStartOver}
                      className="flex-1 px-8 py-4 bg-sage text-white text-lg font-semibold rounded-xl hover:bg-sage/90 active:scale-95 transition-all shadow-lg"
                    >
                      Start Over
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleGetStarted}
                    className="w-full px-8 py-4 bg-gradient-to-r from-saffron to-turmeric text-white text-lg font-semibold rounded-xl hover:shadow-xl active:scale-95 transition-all shadow-lg"
                  >
                    Begin Your Journey
                  </button>
                )}
              </motion.div>
              
              {/* Five lenses cards with stagger reveal */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
                className="mt-20 w-full max-w-4xl"
              >
                <h2 className="text-2xl md:text-3xl font-heading font-bold text-maroon mb-8">
                  The Five Lenses
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { title: 'Guna', desc: 'Core motivation', icon: '🔥' },
                    { title: 'Dosha', desc: 'Natural style', icon: '💫' },
                    { title: 'Raashi', desc: 'Zodiac archetype', icon: '🌙' },
                    { title: 'Nakshatra', desc: 'Lunar cluster', icon: '⭐' },
                    { title: 'Gotra', desc: 'Lineage wisdom', icon: '🌿' },
                  ].map((lens, i) => (
                    <motion.div
                      key={lens.title}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      className="bg-ivory/80 backdrop-blur-sm rounded-xl p-5 border border-sage/20 shadow-md hover:shadow-lg transition-shadow"
                    >
                      <div className="text-3xl mb-2">{lens.icon}</div>
                      <h3 className="text-lg font-heading font-bold text-saffron mb-1">{lens.title}</h3>
                      <p className="text-sm text-ink/70">{lens.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
            
            <Footer />
          </motion.div>
        ) : (
          <motion.div
            key="choose"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center justify-center px-4 py-16"
          >
            <div className="mb-8">
              <Logo size={64} variant="mark" />
            </div>
            
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-maroon mb-3 text-center">
              Choose your path
            </h2>
            <p className="text-ink/70 mb-12 text-center max-w-md">
              Select the assessment that fits your journey
            </p>
            
            <div className="grid md:grid-cols-2 gap-6 w-full max-w-4xl mb-8">
              {/* Quick test card */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleChoosePath('quick')}
                className="group relative bg-gradient-to-br from-turmeric/20 to-saffron/20 backdrop-blur border-2 border-saffron hover:border-saffron/80 rounded-2xl p-8 text-left shadow-xl hover:shadow-2xl transition-all overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-saffron/10 rounded-full -translate-y-16 translate-x-16" />
                <div className="relative z-10">
                  <div className="text-4xl mb-4">⚡</div>
                  <h3 className="text-2xl font-heading font-bold text-maroon mb-3">
                    Quick test
                  </h3>
                  <div className="text-saffron font-semibold mb-4">
                    75 questions · ~8 min
                  </div>
                  <p className="text-ink/70 text-sm mb-4">
                    For those who know their Raashi, Nakshatra & Gotra. Fast and focused.
                  </p>
                  <div className="text-xs text-sage font-medium">
                    Birth details required
                  </div>
                </div>
              </motion.button>
              
              {/* Full test card */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleChoosePath('full')}
                className="group relative bg-gradient-to-br from-leaf/20 to-sage/20 backdrop-blur border-2 border-sage hover:border-sage/80 rounded-2xl p-8 text-left shadow-xl hover:shadow-2xl transition-all overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-sage/10 rounded-full -translate-y-16 translate-x-16" />
                <div className="relative z-10">
                  <div className="text-4xl mb-4">🌸</div>
                  <h3 className="text-2xl font-heading font-bold text-maroon mb-3">
                    Full test
                  </h3>
                  <div className="text-leaf font-semibold mb-4">
                    234 questions · ~25 min
                  </div>
                  <p className="text-ink/70 text-sm mb-4">
                    No birth details needed. Complete exploration of all dimensions.
                  </p>
                  <div className="text-xs text-sage font-medium">
                    Comprehensive assessment
                  </div>
                </div>
              </motion.button>
            </div>
            
            <button
              onClick={() => setStep('hero')}
              className="text-sage hover:text-sage/80 font-medium transition-colors"
            >
              ← Back
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
