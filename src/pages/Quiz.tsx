import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { LikertRow } from '../components/LikertRow';
import { ProgressBar } from '../components/ProgressBar';
import { PersonInfo, Answers } from '../lib/types';
import { saveProgress, loadProgress } from '../lib/storage';
import { getSectionsForPath, getQuestionCount, computeProfile } from '../lib/scoring';
import questionnaireData from '../data/questionnaire.json';

type Step = 'intro' | 'questions';

export function Quiz() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('intro');
  const [person, setPerson] = useState<PersonInfo>({
    name: '',
    designation: '',
    function: '',
    eNo: '',
  });
  const [answers, setAnswers] = useState<Answers>({});
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  
  // Load saved progress
  useEffect(() => {
    const saved = loadProgress();
    if (saved) {
      setPerson(saved.person);
      setAnswers(saved.answers);
      setStep('questions');
    }
  }, []);
  
  // Auto-save progress
  useEffect(() => {
    if (step === 'questions' && Object.keys(answers).length > 0) {
      saveProgress(person, answers);
    }
  }, [person, answers, step]);
  
  const sections = step === 'questions' ? getSectionsForPath(person, questionnaireData) : [];
  const totalQuestions = step === 'questions' ? getQuestionCount(person, questionnaireData) : 0;
  const answeredCount = Object.keys(answers).length;
  
  const currentSection = sections[currentSectionIndex];
  const isSectionComplete = currentSection?.questions.every(q => answers[q.n] !== undefined);
  
  const handleIntroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!person.name) return;
    setStep('questions');
  };
  
  const handleAnswer = (questionNumber: number, value: number) => {
    setAnswers(prev => ({ ...prev, [questionNumber]: value }));
  };
  
  const handleNext = () => {
    if (currentSectionIndex < sections.length - 1) {
      setCurrentSectionIndex(prev => prev + 1);
      window.scrollTo(0, 0);
    } else {
      // All done - compute profile and navigate to results
      const profile = computeProfile(person, answers, questionnaireData);
      navigate('/result', { state: { profile } });
    }
  };
  
  const handleBack = () => {
    if (currentSectionIndex > 0) {
      setCurrentSectionIndex(prev => prev - 1);
      window.scrollTo(0, 0);
    }
  };
  
  // Keyboard handler for number keys
  useEffect(() => {
    if (step !== 'questions') return;
    
    const handleKeyPress = (e: KeyboardEvent) => {
      const key = parseInt(e.key);
      if (key >= 1 && key <= 5 && currentSection) {
        // Find first unanswered question in current section
        const unanswered = currentSection.questions.find(q => answers[q.n] === undefined);
        if (unanswered) {
          handleAnswer(unanswered.n, key);
        }
      }
    };
    
    window.addEventListener('keypress', handleKeyPress);
    return () => window.removeEventListener('keypress', handleKeyPress);
  }, [step, currentSection, answers]);
  
  if (step === 'intro') {
    // Get dropdown options
    const raashiOptions = Object.keys(questionnaireData.reference.raashiArchetype);
    const nakshatraOptions = Object.keys(questionnaireData.reference.nakshatraArchetype);
    const gotraOptions = Object.keys(questionnaireData.reference.gotraArchetype);
    
    return (
      <Layout>
        <div className="max-w-2xl mx-auto">
          <h1 className="text-4xl font-heading font-bold text-center text-saffron mb-8">
            Welcome to Pratikruti
          </h1>
          
          <div className="bg-ivory rounded-2xl p-8 shadow-md">
            <form onSubmit={handleIntroSubmit}>
              <div className="space-y-4 mb-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold text-ink mb-1">
                    Name <span className="text-saffron">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    required
                    maxLength={100}
                    value={person.name}
                    onChange={e => setPerson(p => ({ ...p, name: e.target.value }))}
                    className="w-full px-4 py-2 border border-earth/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron"
                  />
                </div>
                
                <div>
                  <label htmlFor="designation" className="block text-sm font-semibold text-ink mb-1">
                    Designation
                  </label>
                  <input
                    type="text"
                    id="designation"
                    maxLength={100}
                    value={person.designation}
                    onChange={e => setPerson(p => ({ ...p, designation: e.target.value }))}
                    className="w-full px-4 py-2 border border-earth/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron"
                  />
                </div>
                
                <div>
                  <label htmlFor="function" className="block text-sm font-semibold text-ink mb-1">
                    Function
                  </label>
                  <input
                    type="text"
                    id="function"
                    maxLength={100}
                    value={person.function}
                    onChange={e => setPerson(p => ({ ...p, function: e.target.value }))}
                    className="w-full px-4 py-2 border border-earth/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron"
                  />
                </div>
                
                <div>
                  <label htmlFor="eNo" className="block text-sm font-semibold text-ink mb-1">
                    E.No
                  </label>
                  <input
                    type="text"
                    id="eNo"
                    maxLength={100}
                    value={person.eNo}
                    onChange={e => setPerson(p => ({ ...p, eNo: e.target.value }))}
                    className="w-full px-4 py-2 border border-earth/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron"
                  />
                </div>
              </div>
              
              <div className="border-t border-earth/20 pt-6 mb-6">
                <p className="text-sm text-ink/70 mb-4">
                  <strong>Optional:</strong> If you know your Raashi, Nakshatra, and Gotra, you'll answer only 75 questions. Otherwise, all 234 questions will be asked.
                </p>
                
                <div className="space-y-4">
                  <div>
                    <label htmlFor="raashi" className="block text-sm font-semibold text-ink mb-1">
                      Raashi (Moon Sign)
                    </label>
                    <select
                      id="raashi"
                      value={person.raashi || ''}
                      onChange={e => setPerson(p => ({ ...p, raashi: e.target.value || undefined }))}
                      className="w-full px-4 py-2 border border-earth/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron"
                    >
                      <option value="">I don't know</option>
                      {raashiOptions.map(r => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="nakshatra" className="block text-sm font-semibold text-ink mb-1">
                      Nakshatra
                    </label>
                    <select
                      id="nakshatra"
                      value={person.nakshatra || ''}
                      onChange={e => setPerson(p => ({ ...p, nakshatra: e.target.value || undefined }))}
                      className="w-full px-4 py-2 border border-earth/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron"
                    >
                      <option value="">I don't know</option>
                      {nakshatraOptions.map(n => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="gotra" className="block text-sm font-semibold text-ink mb-1">
                      Gotra
                    </label>
                    <select
                      id="gotra"
                      value={person.gotra || ''}
                      onChange={e => setPerson(p => ({ ...p, gotra: e.target.value || undefined }))}
                      className="w-full px-4 py-2 border border-earth/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron"
                    >
                      <option value="">I don't know</option>
                      {gotraOptions.map(g => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              
              <button
                type="submit"
                className="w-full px-6 py-3 bg-saffron text-white font-semibold rounded-lg hover:bg-saffron/90 transition-colors"
              >
                Continue to Questions
              </button>
            </form>
          </div>
        </div>
      </Layout>
    );
  }
  
  // Questions step
  if (!currentSection) return null;
  
  return (
    <>
      <ProgressBar
        current={answeredCount}
        total={totalQuestions}
        sectionIndex={currentSectionIndex}
        totalSections={sections.length}
      />
      
      <Layout>
        <div className="mb-8">
          <h2 className="text-3xl font-heading font-bold text-saffron mb-2">
            {currentSection.label}
          </h2>
          <p className="text-ink/70">
            {currentSection.group === 'guna' && '3 Gunas'}
            {currentSection.group === 'dosha' && '3 Doshas'}
            {currentSection.group === 'indicator' && 'Indicators'}
            {currentSection.group === 'raashi' && 'Raashi'}
            {currentSection.group === 'nakshatra' && 'Nakshatra'}
            {currentSection.group === 'gotra' && 'Gotra'}
            {' · '}
            {currentSection.archetype}
          </p>
        </div>
        
        <div className="mb-8">
          {currentSection.questions.map((q, idx) => (
            <LikertRow
              key={q.n}
              questionNumber={q.n}
              text={q.text}
              scale={questionnaireData.scale}
              value={answers[q.n]}
              onChange={value => handleAnswer(q.n, value)}
              autoFocus={idx === 0}
            />
          ))}
        </div>
        
        <div className="flex justify-between gap-4">
          <button
            onClick={handleBack}
            disabled={currentSectionIndex === 0}
            className="px-6 py-3 bg-sage text-white font-semibold rounded-lg hover:bg-sage/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Back
          </button>
          
          <button
            onClick={handleNext}
            disabled={!isSectionComplete}
            className="px-6 py-3 bg-saffron text-white font-semibold rounded-lg hover:bg-saffron/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {currentSectionIndex < sections.length - 1 ? 'Next' : 'View Results'}
          </button>
        </div>
      </Layout>
    </>
  );
}
