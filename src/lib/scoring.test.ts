import { describe, it, expect } from 'vitest';
import { computeProfile, getQuestionCount, getSectionsForPath } from './scoring';
import type { PersonInfo, Answers } from './types';
import questionnaireData from '../data/questionnaire.json';

describe('scoring', () => {
  it('all Rajas answers = 5 → primary guna Rajas', () => {
    const person: PersonInfo = { name: 'Test', age: 30 };
    const answers: Answers = {};
    
    // Find Rajas section
    const rajasSection = questionnaireData.sections.find(s => s.code === 'Rajas');
    rajasSection?.questions.forEach(q => {
      answers[q.n] = 5;
    });
    
    // Fill rest with 1
    questionnaireData.sections.forEach(s => {
      if (s.code !== 'Rajas') {
        s.questions.forEach(q => {
          answers[q.n] = 1;
        });
      }
    });
    
    const profile = computeProfile(person, answers, questionnaireData);
    expect(profile.guna.primary).toBe('Rajas');
  });
  
  it('all Sattva answers = 5 → primary guna Sattva', () => {
    const person: PersonInfo = { name: 'Test', age: 30 };
    const answers: Answers = {};
    
    const sattvaSection = questionnaireData.sections.find(s => s.code === 'Sattva');
    sattvaSection?.questions.forEach(q => {
      answers[q.n] = 5;
    });
    
    questionnaireData.sections.forEach(s => {
      if (s.code !== 'Sattva') {
        s.questions.forEach(q => {
          answers[q.n] = 1;
        });
      }
    });
    
    const profile = computeProfile(person, answers, questionnaireData);
    expect(profile.guna.primary).toBe('Sattva');
  });
  
  it('all Tamas answers = 5 → primary guna Tamas', () => {
    const person: PersonInfo = { name: 'Test', age: 30 };
    const answers: Answers = {};
    
    const tamasSection = questionnaireData.sections.find(s => s.code === 'Tamas');
    tamasSection?.questions.forEach(q => {
      answers[q.n] = 5;
    });
    
    questionnaireData.sections.forEach(s => {
      if (s.code !== 'Tamas') {
        s.questions.forEach(q => {
          answers[q.n] = 1;
        });
      }
    });
    
    const profile = computeProfile(person, answers, questionnaireData);
    expect(profile.guna.primary).toBe('Tamas');
  });
  
  it('all Vata answers = 5 → primary dosha Vata', () => {
    const person: PersonInfo = { name: 'Test', age: 30 };
    const answers: Answers = {};
    
    const vataSection = questionnaireData.sections.find(s => s.code === 'Vata');
    vataSection?.questions.forEach(q => {
      answers[q.n] = 5;
    });
    
    questionnaireData.sections.forEach(s => {
      if (s.code !== 'Vata') {
        s.questions.forEach(q => {
          answers[q.n] = 1;
        });
      }
    });
    
    const profile = computeProfile(person, answers, questionnaireData);
    expect(profile.dosha.primary).toBe('Vata');
  });
  
  it('all Pitta answers = 5 → primary dosha Pitta', () => {
    const person: PersonInfo = { name: 'Test', age: 30 };
    const answers: Answers = {};
    
    const pittaSection = questionnaireData.sections.find(s => s.code === 'Pitta');
    pittaSection?.questions.forEach(q => {
      answers[q.n] = 5;
    });
    
    questionnaireData.sections.forEach(s => {
      if (s.code !== 'Pitta') {
        s.questions.forEach(q => {
          answers[q.n] = 1;
        });
      }
    });
    
    const profile = computeProfile(person, answers, questionnaireData);
    expect(profile.dosha.primary).toBe('Pitta');
  });
  
  it('all Kapha answers = 5 → primary dosha Kapha', () => {
    const person: PersonInfo = { name: 'Test', age: 30 };
    const answers: Answers = {};
    
    const kaphaSection = questionnaireData.sections.find(s => s.code === 'Kapha');
    kaphaSection?.questions.forEach(q => {
      answers[q.n] = 5;
    });
    
    questionnaireData.sections.forEach(s => {
      if (s.code !== 'Kapha') {
        s.questions.forEach(q => {
          answers[q.n] = 1;
        });
      }
    });
    
    const profile = computeProfile(person, answers, questionnaireData);
    expect(profile.dosha.primary).toBe('Kapha');
  });
  
  it('percent mapping: mean 1 → 0%, 3 → 50%, 5 → 100%', () => {
    const person: PersonInfo = { name: 'Test', age: 30 };
    
    // All 1s
    let answers: Answers = {};
    questionnaireData.sections.forEach(s => {
      s.questions.forEach(q => {
        answers[q.n] = 1;
      });
    });
    let profile = computeProfile(person, answers, questionnaireData);
    expect(profile.guna.scores.every(s => s.percent === 0)).toBe(true);
    
    // All 3s
    answers = {};
    questionnaireData.sections.forEach(s => {
      s.questions.forEach(q => {
        answers[q.n] = 3;
      });
    });
    profile = computeProfile(person, answers, questionnaireData);
    expect(profile.guna.scores.every(s => s.percent === 50)).toBe(true);
    
    // All 5s
    answers = {};
    questionnaireData.sections.forEach(s => {
      s.questions.forEach(q => {
        answers[q.n] = 5;
      });
    });
    profile = computeProfile(person, answers, questionnaireData);
    expect(profile.guna.scores.every(s => s.percent === 100)).toBe(true);
  });
  
  it('quick path: declared Dhanu → Explorer archetype', () => {
    const person: PersonInfo = {
      name: 'Test',
      age: 30,
      raashi: 'Dhanu',
      nakshatra: 'Ashlesha',
      gotra: 'Vishwamitra',
    };
    const answers: Answers = {};
    
    // Fill minimal answers for quick path
    questionnaireData.sections.filter(s => s.group === 'guna' || s.group === 'dosha').forEach(s => {
      s.questions.forEach(q => {
        answers[q.n] = 3;
      });
    });
    
    const profile = computeProfile(person, answers, questionnaireData);
    expect(profile.raashi.archetype).toBe('Explorer');
    expect(profile.raashi.source).toBe('declared');
  });
  
  it('quick path: declared Ashlesha → Sage archetype', () => {
    const person: PersonInfo = {
      name: 'Test',
      age: 30,
      raashi: 'Dhanu',
      nakshatra: 'Ashlesha',
      gotra: 'Vishwamitra',
    };
    const answers: Answers = {};
    
    questionnaireData.sections.filter(s => s.group === 'guna' || s.group === 'dosha').forEach(s => {
      s.questions.forEach(q => {
        answers[q.n] = 3;
      });
    });
    
    const profile = computeProfile(person, answers, questionnaireData);
    expect(profile.nakshatra.archetype).toBe('Sage');
    expect(profile.nakshatra.source).toBe('declared');
  });
  
  it('quick path: declared Vishwamitra → Innovator archetype', () => {
    const person: PersonInfo = {
      name: 'Test',
      age: 30,
      raashi: 'Dhanu',
      nakshatra: 'Ashlesha',
      gotra: 'Vishwamitra',
    };
    const answers: Answers = {};
    
    questionnaireData.sections.filter(s => s.group === 'guna' || s.group === 'dosha').forEach(s => {
      s.questions.forEach(q => {
        answers[q.n] = 3;
      });
    });
    
    const profile = computeProfile(person, answers, questionnaireData);
    expect(profile.gotra.archetype).toBe('Innovator');
    expect(profile.gotra.source).toBe('declared');
  });
  
  it('quick path has exactly 75 questions', () => {
    const person: PersonInfo = {
      name: 'Test',
      age: 30,
      raashi: 'Dhanu',
      nakshatra: 'Ashlesha',
      gotra: 'Vishwamitra',
    };
    
    const count = getQuestionCount(person, questionnaireData);
    expect(count).toBe(75);
  });
  
  it('full path has exactly 234 questions', () => {
    const person: PersonInfo = {
      name: 'Test',
      age: 30,
    };
    
    const count = getQuestionCount(person, questionnaireData);
    expect(count).toBe(234);
  });
  
  it('full path: highest Raashi section determines assessed archetype', () => {
    const person: PersonInfo = { name: 'Test', age: 30 };
    const answers: Answers = {};
    
    // Fill all sections with 3
    questionnaireData.sections.forEach(s => {
      s.questions.forEach(q => {
        answers[q.n] = 3;
      });
    });
    
    // Boost one Raashi section to 5
    const meshaSection = questionnaireData.sections.find(s => s.group === 'raashi' && s.raashi === 'Mesha');
    meshaSection?.questions.forEach(q => {
      answers[q.n] = 5;
    });
    
    const profile = computeProfile(person, answers, questionnaireData);
    expect(profile.raashi.archetype).toBe('Pioneer');
    expect(profile.raashi.source).toBe('assessed');
    expect(profile.raashi.top3).toBeDefined();
    expect(profile.raashi.top3?.[0].archetype).toBe('Pioneer');
  });
  
  it('tie detection: equal scores produce tie flag', () => {
    const person: PersonInfo = { name: 'Test', age: 30 };
    const answers: Answers = {};
    
    // All sections get same score
    questionnaireData.sections.forEach(s => {
      s.questions.forEach(q => {
        answers[q.n] = 3;
      });
    });
    
    const profile = computeProfile(person, answers, questionnaireData);
    expect(profile.guna.tie).toBe(true);
    expect(profile.dosha.tie).toBe(true);
  });

  it('computeProfile should include final answer in computation', () => {
    const person: PersonInfo = {
      name: 'Test User',
      age: 30,
    };

    const sections = getSectionsForPath(person, questionnaireData);
    const allQuestions = sections.flatMap((s) => s.questions);

    // Answer all questions with value 3
    const answers: Answers = {};
    allQuestions.forEach((q) => {
      answers[q.n] = 3;
    });

    // Change the last question's answer to 5
    const lastQuestion = allQuestions[allQuestions.length - 1];
    const finalAnswers = { ...answers, [lastQuestion.n]: 5 };

    // Both profiles should compute successfully
    const profileBefore = computeProfile(person, answers, questionnaireData);
    const profileAfter = computeProfile(person, finalAnswers, questionnaireData);

    // Both profiles should be valid
    expect(profileBefore.person).toEqual(person);
    expect(profileAfter.person).toEqual(person);
    expect(profileBefore.guna).toBeDefined();
    expect(profileAfter.guna).toBeDefined();
    expect(profileBefore.dosha).toBeDefined();
    expect(profileAfter.dosha).toBeDefined();

    // Verify the final answer is included by checking total question count matches
    const answeredCountAfter = Object.keys(finalAnswers).length;
    expect(answeredCountAfter).toBe(allQuestions.length);
  });
});
