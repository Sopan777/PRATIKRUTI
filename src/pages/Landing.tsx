import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import Logo from '../components/Logo';
import Footer from '../components/Footer';
import { hasProgress, clearProgress } from '../lib/storage';
import { track } from '../lib/track';
import { useEffect } from 'react';

const lenses = [
  {
    title: 'Guna',
    desc: 'Core motivation',
    detail: 'The qualities that shape your intentions.',
    symbol: '☉',
    tone: 'ochre',
  },
  {
    title: 'Dosha',
    desc: 'Natural style',
    detail: 'Your natural patterns of energy and action.',
    symbol: '≋',
    tone: 'green',
  },
  {
    title: 'Raashi',
    desc: 'Zodiac archetype',
    detail: 'A lens for exploring your character.',
    symbol: '☾',
    tone: 'clay',
  },
  {
    title: 'Nakshatra',
    desc: 'Lunar cluster',
    detail: 'Another perspective on your inner nature.',
    symbol: '✧',
    tone: 'blue',
  },
  {
    title: 'Gotra',
    desc: 'Lineage wisdom',
    detail: 'A reflection on inherited traditions.',
    symbol: '❋',
    tone: 'green',
  },
];

export function Landing() {
  const navigate = useNavigate();
  const [showResume, setShowResume] = useState(hasProgress());
  const [step, setStep] = useState<'hero' | 'choose'>('hero');

  useEffect(() => {
    track({ type: 'page_view', path: '/' });
  }, []);

  const begin = () => {
    if (showResume) navigate('/quiz');
    else {
      setStep('choose');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  const restart = () => {
    clearProgress();
    setShowResume(false);
    setStep('choose');
    window.scrollTo(0, 0);
  };

  const select = (path: 'quick' | 'full') => {
    clearProgress();
    track({ type: 'test_start', testType: path });
    navigate('/quiz', { state: { selectedPath: path } });
  };

  return (
    <div className="landing-shell">
      <header className="site-header">
        <button
          className="brand-button"
          aria-label="Pratikruti home"
          onClick={() => {
            setStep('hero');
            window.scrollTo(0, 0);
          }}
        >
          <Logo size={47} variant="full" />
        </button>
        <nav className="site-nav" aria-label="Main navigation">
          <button
            onClick={() => {
              setStep('hero');
              setTimeout(
                () =>
                  document
                    .getElementById('lenses')
                    ?.scrollIntoView({ behavior: 'smooth' }),
                120
              );
            }}
          >
            The five lenses
          </button>
          <button className="nav-cta" onClick={begin}>
            {showResume ? 'Resume assessment' : 'Start assessment'}{' '}
            <span aria-hidden="true">→</span>
          </button>
        </nav>
      </header>

      <AnimatePresence mode="wait">
        {step === 'hero' ? (
          <motion.main
            key="hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
          >
            <section className="hero-wrap">
              <div className="hero-copy">
                <div className="eyebrow">
                  <span className="tiny-sun">✧</span> Ancient wisdom · Modern
                  insight
                </div>
                <h1>
                  Discover the
                  <br />
                  nature of <em>you.</em>
                </h1>
                <p className="hero-sub">
                  Understand your natural character signature through five
                  lenses of Ayurvedic and Vedic wisdom, with insights for
                  personal growth and leadership.
                </p>
                <div className="hero-actions">
                  <button className="primary-button" onClick={begin}>
                    {showResume ? 'Resume assessment' : 'Begin your journey'}{' '}
                    <span aria-hidden="true">→</span>
                  </button>
                  {showResume ? (
                    <button className="text-button" onClick={restart}>
                      Start over
                    </button>
                  ) : (
                    <span className="hero-time">
                      8–25 min · At your own pace
                    </span>
                  )}
                </div>
                <div className="hero-note">
                  <span>✧</span> A space for self-reflection, not a label.
                </div>
              </div>
              <div
                className="hero-visual"
                role="img"
                aria-label="Lotus floating on tranquil water"
              >
                <div className="hero-orbit orbit-one" />
                <div className="hero-orbit orbit-two" />
              </div>
            </section>

            <section className="lens-section" id="lenses">
              <div className="section-intro">
                <div>
                  <p className="eyebrow">The framework</p>
                  <h2>
                    Five lenses. <em>One you.</em>
                  </h2>
                </div>
                <p>
                  Explore the dimensions that form your personal character
                  signature.
                </p>
              </div>
              <div className="lens-grid">
                {lenses.map((l, i) => (
                  <motion.article
                    key={l.title}
                    className={'lens-card ' + l.tone}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <div className="lens-symbol" aria-hidden="true">
                      {l.symbol}
                    </div>
                    <h3>{l.title}</h3>
                    <strong>{l.desc}</strong>
                    <p>{l.detail}</p>
                  </motion.article>
                ))}
              </div>
            </section>

            <section className="journey-strip">
              <div>
                <h2>Make time for yourself.</h2>
                <p>
                  Choose an assessment that suits your pace and what you already
                  know.
                </p>
              </div>
              <button className="primary-button" onClick={begin}>
                {showResume ? 'Resume assessment' : 'Choose your assessment'}{' '}
                <span>→</span>
              </button>
            </section>
          </motion.main>
        ) : (
          <motion.main
            key="choose"
            className="choose-page"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <button
              className="text-button back-link"
              onClick={() => setStep('hero')}
            >
              ← Back to home
            </button>
            <div className="choose-heading">
              <p className="eyebrow">Your assessment</p>
              <h1>
                Choose your <em>path.</em>
              </h1>
              <p>Both paths explore your character through the five lenses.</p>
            </div>
            <div className="path-grid">
              <button className="path-card quick-path" onClick={() => select('quick')}>
                <div className="path-icon">☉</div>
                <h2>Quick test</h2>
                <div className="path-meta">
                  75 questions <span>·</span> ~8 min
                </div>
                <p>
                  For those who already know their Raashi, Nakshatra and Gotra.
                  A focused assessment of your Guna and Dosha.
                </p>
                <div className="path-bottom">
                  <span>Birth details required</span>
                  <span className="path-arrow">→</span>
                </div>
              </button>
              <button className="path-card full-path" onClick={() => select('full')}>
                <div className="path-icon">❋</div>
                <h2>Full test</h2>
                <div className="path-meta">
                  234 questions <span>·</span> ~25 min
                </div>
                <p>
                  Explore all five dimensions in depth. No prior knowledge of
                  your birth details is required.
                </p>
                <div className="path-bottom">
                  <span>Comprehensive assessment</span>
                  <span className="path-arrow">→</span>
                </div>
              </button>
            </div>
          </motion.main>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
