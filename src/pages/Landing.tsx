import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Mandala } from '../components/Mandala';
import { hasProgress, clearProgress } from '../lib/storage';

export function Landing() {
  const navigate = useNavigate();
  const [showResume, setShowResume] = useState(hasProgress());
  
  const handleStart = () => {
    clearProgress();
    setShowResume(false);
    navigate('/quiz');
  };
  
  const handleResume = () => {
    navigate('/quiz');
  };
  
  return (
    <Layout maxWidth="5xl">
      {/* Hero */}
      <div className="relative text-center py-16 mb-16">
        <div className="absolute inset-0 flex items-center justify-center">
          <Mandala className="w-96 h-96 text-saffron opacity-10" />
        </div>
        <div className="relative z-10">
          <h1 className="text-5xl md:text-6xl font-heading font-bold text-saffron mb-6">
            PRATIKRUTI
          </h1>
          <p className="text-2xl md:text-3xl text-ink mb-8">
            Discover your natural character signature
          </p>
          <p className="text-lg text-ink/70 max-w-2xl mx-auto mb-12">
            Pratikruti maps Ayurvedic Gunas, Doshas and Vedic archetypes to reveal your workplace character and leadership style
          </p>
          
          {showResume ? (
            <div className="flex gap-4 justify-center">
              <button
                onClick={handleResume}
                className="px-8 py-4 bg-saffron text-white text-xl font-semibold rounded-xl hover:bg-saffron/90 transition-colors shadow-lg"
              >
                Resume Assessment
              </button>
              <button
                onClick={handleStart}
                className="px-8 py-4 bg-sage text-white text-xl font-semibold rounded-xl hover:bg-sage/90 transition-colors shadow-lg"
              >
                Start Over
              </button>
            </div>
          ) : (
            <button
              onClick={handleStart}
              className="px-8 py-4 bg-saffron text-white text-xl font-semibold rounded-xl hover:bg-saffron/90 transition-colors shadow-lg"
            >
              Begin Your Journey
            </button>
          )}
        </div>
      </div>
      
      {/* How it works */}
      <div className="mb-16">
        <h2 className="text-3xl font-heading font-bold text-center text-ink mb-8">
          How It Works
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { step: '1', title: 'Answer', desc: 'Complete the Pratikruti questionnaire with honest self-reflection' },
            { step: '2', title: 'Analyse', desc: 'AI analyzes your responses through the Pratikruti model' },
            { step: '3', title: 'Grow', desc: 'Receive personalized insights and growth recommendations' },
          ].map((item) => (
            <div key={item.step} className="bg-ivory rounded-2xl p-6 text-center shadow-md">
              <div className="w-16 h-16 bg-saffron text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                {item.step}
              </div>
              <h3 className="text-xl font-heading font-bold text-ink mb-2">{item.title}</h3>
              <p className="text-ink/70">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
      
      {/* Five Lenses */}
      <div className="mb-16">
        <h2 className="text-3xl font-heading font-bold text-center text-ink mb-8">
          The Five Lenses
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { title: 'Guna', desc: 'Your core motivation: Sattva (wisdom), Rajas (achievement), or Tamas (stability)' },
            { title: 'Dosha', desc: 'Your natural style: Vata (ideas), Pitta (decisions), or Kapha (stability)' },
            { title: 'Raashi', desc: 'Your zodiac archetype: Pioneer, Builder, Communicator, and more' },
            { title: 'Nakshatra', desc: 'Your lunar cluster: Teacher, Explorer, Strategist, and more' },
            { title: 'Gotra', desc: 'Your lineage archetype: Innovator, Mentor, Scientist, and more' },
          ].map((lens) => (
            <div key={lens.title} className="bg-ivory rounded-xl p-6 border-l-4 border-saffron shadow-md">
              <h3 className="text-xl font-heading font-bold text-saffron mb-2">{lens.title}</h3>
              <p className="text-ink/70">{lens.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
