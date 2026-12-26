import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import Logo from '../components/Logo';
import { PersonInfo, Answers, Question } from '../lib/types';
import { saveProgress, loadProgress, clearProgress } from '../lib/storage';
import { getSectionsForPath, computeProfile } from '../lib/scoring';
import questionnaireData from '../data/questionnaire.json';

type Step = 'intro' | 'questions' | 'transition';

export function Quiz() {
  const navigate = useNavigate();
  const location = useLocation();
  const selectedPath = (location.state as any)?.selectedPath as
    | 'quick'
    | 'full'
    | undefined;

  const [step, setStep] = useState<Step>('intro');
  const [person, setPerson] = useState<PersonInfo>({
    name: '',
    age: 0,
  });
  const [answers, setAnswers] = useState<Answers>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showMilestone, setShowMilestone] = useState(false);
  const [transitionSection, setTransitionSection] = useState<string>('');

  const touchStartX = useRef(0);
  const answerLocked = useRef(false);

  // Load saved progress
  useEffect(() => {
    if (selectedPath) {
      // Starting fresh from chosen path
      clearProgress();
      return;
    }

    const saved = loadProgress();
    if (saved) {
      setPerson(saved.person);
      setAnswers(saved.answers);
      const savedQs = getSectionsForPath(saved.person, questionnaireData).flatMap(
        (section) => section.questions
      );
      const firstUnanswered = savedQs.findIndex(
        (q) => saved.answers[q.n] === undefined
      );
      setCurrentQuestionIndex(
        firstUnanswered < 0 ? Math.max(0, savedQs.length - 1) : firstUnanswered
      );
      setStep('questions');
    }
  }, [selectedPath]);

  // Auto-save progress
  useEffect(() => {
    if (step === 'questions' && Object.keys(answers).length > 0) {
      saveProgress(person, answers);
    }
  }, [person, answers, step]);

  const sections =
    step === 'questions' ? getSectionsForPath(person, questionnaireData) : [];
  const allQuestions: (Question & {
    sectionLabel: string;
    sectionIndex: number;
  })[] = [];
  sections.forEach((section, sIndex) => {
    section.questions.forEach((q) => {
      allQuestions.push({ ...q, sectionLabel: section.label, sectionIndex: sIndex });
    });
  });

  const totalQuestions = allQuestions.length;
  const answeredCount = Object.keys(answers).length;
  const progressPercent =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  const currentQ = allQuestions[currentQuestionIndex];

  // Milestone detection
  useEffect(() => {
    if ([25, 50, 75].includes(progressPercent) && answeredCount > 0) {
      setShowMilestone(true);
      setTimeout(() => setShowMilestone(false), 2000);
    }
  }, [progressPercent, answeredCount]);

  // Section transition detection
  useEffect(() => {
    if (currentQuestionIndex > 0 && currentQ) {
      const prevQ = allQuestions[currentQuestionIndex - 1];
      if (prevQ && prevQ.sectionIndex !== currentQ.sectionIndex) {
        setTransitionSection(currentQ.sectionLabel);
        setStep('transition');
        setTimeout(() => setStep('questions'), 1500);
      }
    }
  }, [currentQuestionIndex]);

  const handleIntroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!person.name || !person.age) return;

    // Validate age
    if (person.age < 10 || person.age > 100) {
      alert('Please enter a valid age between 10 and 100');
      return;
    }

    // For quick path, validate required fields
    if (selectedPath === 'quick') {
      if (!person.raashi || !person.nakshatra || !person.gotra) {
        alert('Quick test requires Raashi, Nakshatra, and Gotra');
        return;
      }
    }

    setStep('questions');
  };

  const handleAnswer = (value: number) => {
    if (!currentQ || answerLocked.current) return;
    answerLocked.current = true;
    const nextAnswers = { ...answers, [currentQ.n]: value };
    setAnswers(nextAnswers);

    // Haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(10);
    }

    // Auto-advance after animation
    setTimeout(() => {
      answerLocked.current = false;
      if (currentQuestionIndex < allQuestions.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
      } else {
        // All done - compute profile with final answers and navigate to results
        const profile = computeProfile(person, nextAnswers, questionnaireData);
        clearProgress();
        navigate('/result', { state: { profile } });
      }
    }, 250);
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    } else {
      if (
        window.confirm('Go back to personal details? Progress will be saved.')
      ) {
        setStep('intro');
      }
    }
  };

  // Touch swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchEndX - touchStartX.current;

    if (diff > 100) {
      // Swipe right = go back
      handleBack();
    }
  };

  if (step === 'intro') {
    const raashiOptions = Object.keys(questionnaireData.reference.raashiArchetype);
    const nakshatraOptions = Object.keys(
      questionnaireData.reference.nakshatraArchetype
    );
    const gotraOptions = Object.keys(questionnaireData.reference.gotraArchetype);

    const isQuickPath = selectedPath === 'quick';

    return (
      <div className="quiz-intro min-h-screen-mobile">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="intro-layout"
        >
          <div className="intro-copy">
            <button
              className="text-button back-link"
              onClick={() => navigate('/')}
            >
              ← Back to home
            </button>
            <Logo size={48} variant="full" className="mb-8" />
            <p className="eyebrow">Your personal journey</p>
            <h1 className="intro-title">
              {isQuickPath ? 'Quick test' : 'Full test'}
            </h1>
            <p className="text-sm text-ink/70">
              {isQuickPath ? '75 questions · ~8 minutes' : '234 questions · ~25 minutes'}
            </p>
            <p className="intro-description">
              Tell us a little about yourself before beginning your assessment.
            </p>
            <div className="intro-art" aria-hidden="true" />
          </div>
          <div className="intro-form bg-ivory rounded-2xl p-6 shadow-lg">
            <h2 className="form-title">Personal details</h2>
            <form onSubmit={handleIntroSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-semibold text-ink mb-1"
                >
                  Name <span className="text-saffron">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  required
                  maxLength={100}
                  value={person.name}
                  onChange={(e) =>
                    setPerson((p) => ({ ...p, name: e.target.value }))
                  }
                  className="w-full px-4 py-3 text-base border border-earth/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron"
                  style={{ fontSize: '16px' }}
                />
              </div>

              <div>
                <label
                  htmlFor="age"
                  className="block text-sm font-semibold text-ink mb-1"
                >
                  Age <span className="text-saffron">*</span>
                </label>
                <input
                  type="number"
                  id="age"
                  required
                  min={10}
                  max={100}
                  value={person.age || ''}
                  onChange={(e) =>
                    setPerson((p) => ({ ...p, age: parseInt(e.target.value) || 0 }))
                  }
                  className="w-full px-4 py-3 text-base border border-earth/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron"
                  style={{ fontSize: '16px' }}
                />
              </div>

              {isQuickPath && (
                <>
                  <div className="border-t border-earth/20 pt-4 mt-4">
                    <p className="text-sm text-sage font-medium mb-3">
                      Birth Details (Required for Quick Test)
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="raashi"
                      className="block text-sm font-semibold text-ink mb-1"
                    >
                      Raashi (Moon Sign) <span className="text-saffron">*</span>
                    </label>
                    <select
                      id="raashi"
                      required
                      value={person.raashi || ''}
                      onChange={(e) =>
                        setPerson((p) => ({
                          ...p,
                          raashi: e.target.value || undefined,
                        }))
                      }
                      className="w-full px-4 py-3 text-base border border-earth/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron"
                      style={{ fontSize: '16px' }}
                    >
                      <option value="">Select Raashi</option>
                      {raashiOptions.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="nakshatra"
                      className="block text-sm font-semibold text-ink mb-1"
                    >
                      Nakshatra <span className="text-saffron">*</span>
                    </label>
                    <select
                      id="nakshatra"
                      required
                      value={person.nakshatra || ''}
                      onChange={(e) =>
                        setPerson((p) => ({
                          ...p,
                          nakshatra: e.target.value || undefined,
                        }))
                      }
                      className="w-full px-4 py-3 text-base border border-earth/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron"
                      style={{ fontSize: '16px' }}
                    >
                      <option value="">Select Nakshatra</option>
                      {nakshatraOptions.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="gotra"
                      className="block text-sm font-semibold text-ink mb-1"
                    >
                      Gotra <span className="text-saffron">*</span>
                    </label>
                    <select
                      id="gotra"
                      required
                      value={person.gotra || ''}
                      onChange={(e) =>
                        setPerson((p) => ({
                          ...p,
                          gotra: e.target.value || undefined,
                        }))
                      }
                      className="w-full px-4 py-3 text-base border border-earth/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron"
                      style={{ fontSize: '16px' }}
                    >
                      <option value="">Select Gotra</option>
                      {gotraOptions.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {!isQuickPath && (
                <div className="border-t border-earth/20 pt-4 mt-4">
                  <p className="text-xs text-ink/60 mb-3">
                    Optional: If you know these details, they'll enrich your report
                  </p>

                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor="raashi"
                        className="block text-sm font-semibold text-ink mb-1"
                      >
                        Raashi (Moon Sign)
                      </label>
                      <select
                        id="raashi"
                        value={person.raashi || ''}
                        onChange={(e) =>
                          setPerson((p) => ({
                            ...p,
                            raashi: e.target.value || undefined,
                          }))
                        }
                        className="w-full px-4 py-3 text-base border border-earth/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron"
                        style={{ fontSize: '16px' }}
                      >
                        <option value="">I don't know</option>
                        {raashiOptions.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="nakshatra"
                        className="block text-sm font-semibold text-ink mb-1"
                      >
                        Nakshatra
                      </label>
                      <select
                        id="nakshatra"
                        value={person.nakshatra || ''}
                        onChange={(e) =>
                          setPerson((p) => ({
                            ...p,
                            nakshatra: e.target.value || undefined,
                          }))
                        }
                        className="w-full px-4 py-3 text-base border border-earth/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron"
                        style={{ fontSize: '16px' }}
                      >
                        <option value="">I don't know</option>
                        {nakshatraOptions.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="gotra"
                        className="block text-sm font-semibold text-ink mb-1"
                      >
                        Gotra
                      </label>
                      <select
                        id="gotra"
                        value={person.gotra || ''}
                        onChange={(e) =>
                          setPerson((p) => ({
                            ...p,
                            gotra: e.target.value || undefined,
                          }))
                        }
                        className="w-full px-4 py-3 text-base border border-earth/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron"
                        style={{ fontSize: '16px' }}
                      >
                        <option value="">I don't know</option>
                        {gotraOptions.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full px-6 py-4 bg-gradient-to-r from-saffron to-turmeric text-white font-semibold rounded-lg hover:shadow-xl active:scale-95 transition-all mt-6"
              >
                Start Assessment
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    );
  }

  if (step === 'transition') {
    return (
      <div className="h-screen-mobile bg-gradient-to-br from-leaf/20 to-sage/20 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.1 }}
          className="text-center"
        >
          <div className="text-5xl mb-4">🌿</div>
          <h2 className="text-2xl font-heading font-bold text-maroon mb-2">
            Now exploring
          </h2>
          <p className="text-xl text-sage font-medium">{transitionSection}</p>
        </motion.div>
      </div>
    );
  }

  // Questions step
  if (!currentQ) return null;

  const currentAnswer = answers[currentQ.n];

  return (
    <div
      className="quiz-screen h-screen-mobile flex flex-col overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Sticky header with progress ring */}
      <div className="question-header flex items-center justify-between">
        <button
          onClick={handleBack}
          className="text-sage hover:text-sage/80 p-2 -ml-2"
          aria-label="Previous question"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        <div className="flex items-center gap-3">
          <div className="relative">
            <svg className="w-12 h-12 transform -rotate-90">
              <circle
                cx="24"
                cy="24"
                r="20"
                fill="none"
                stroke="#8FA77A"
                strokeWidth="3"
                opacity="0.2"
              />
              <circle
                cx="24"
                cy="24"
                r="20"
                fill="none"
                stroke="#E07A1F"
                strokeWidth="3"
                strokeDasharray={`${2 * Math.PI * 20}`}
                strokeDashoffset={`${2 * Math.PI * 20 * (1 - progressPercent / 100)}`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <Logo size={24} variant="mark" />
            </div>
          </div>
          <div className="text-left">
            <div className="text-xs text-ink/60">
              Q {currentQuestionIndex + 1} / {totalQuestions}
            </div>
            <div className="text-xs font-semibold text-sage">
              {currentQ.sectionLabel}
            </div>
          </div>
        </div>

        <div className="question-percent">{progressPercent}% complete</div>
      </div>

      <div className="quiz-progress-track">
        <div style={{ width: progressPercent + '%' }} />
      </div>

      {/* Question content */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 pb-safe overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestionIndex}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.2 }}
            className="question-card w-full max-w-2xl"
          >
            <p className="eyebrow question-eyebrow">{currentQ.sectionLabel}</p>
            <h2 className="question-title">{currentQ.text}</h2>

            <p className="question-hint">
              Choose the response that feels most like you.
            </p>

            {/* Answer options */}
            <div className="space-y-3">
              {questionnaireData.scale.map((option) => (
                <motion.button
                  key={option.value}
                  onClick={() => handleAnswer(option.value)}
                  whileTap={{ scale: 0.98 }}
                  className={`
                    answer-option w-full min-h-[52px] flex items-center gap-4 px-5 py-4 rounded-xl border-2 transition-all
                    ${
                      currentAnswer === option.value
                        ? 'border-saffron bg-saffron text-white shadow-lg'
                        : 'border-sage/30 bg-ivory hover:border-sage hover:shadow-md'
                    }
                  `}
                >
                  <div
                    className={`
                    flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                    ${
                      currentAnswer === option.value
                        ? 'bg-white/20 text-white'
                        : 'bg-sage/10 text-sage'
                    }
                  `}
                  >
                    {option.value}
                  </div>
                  <div
                    className={`
                    flex-1 text-left font-medium
                    ${currentAnswer === option.value ? 'text-white' : 'text-ink'}
                  `}
                  >
                    {option.label}
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Milestone celebration overlay */}
      <AnimatePresence>
        {showMilestone && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.2 }}
            className="fixed inset-0 flex items-center justify-center pointer-events-none z-50"
          >
            <div className="bg-saffron/90 backdrop-blur text-white rounded-2xl px-8 py-6 shadow-2xl">
              <div className="text-4xl mb-2">🌸</div>
              <div className="text-2xl font-heading font-bold">
                {progressPercent}% Complete!
              </div>
              <div className="text-sm opacity-90">
                Keep going, you're doing great
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
