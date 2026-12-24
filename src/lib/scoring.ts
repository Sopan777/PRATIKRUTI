import type { Answers, Profile, PersonInfo, SectionScore, PrimaryResult, ArchetypeResult } from './types';
import type { QuestionnaireData, Section } from './types';

/**
 * Calculate the mean score and percentage for a section
 */
function calculateSectionScore(section: Section, answers: Answers): SectionScore {
  const sectionAnswers = section.questions
    .map(q => answers[q.n])
    .filter(a => a !== undefined);
  
  const mean = sectionAnswers.length > 0
    ? sectionAnswers.reduce((sum, val) => sum + val, 0) / sectionAnswers.length
    : 0;
  
  const percent = Math.round(((mean - 1) / 4) * 100);
  
  return {
    id: section.id || section.code,
    label: section.label,
    code: section.code,
    group: section.group,
    archetype: section.archetype,
    mean,
    percent,
  };
}

/**
 * Find the primary (highest scoring) with tie detection
 */
function findPrimary(scores: SectionScore[]): PrimaryResult {
  const sorted = [...scores].sort((a, b) => b.mean - a.mean);
  const highest = sorted[0];
  const tie = sorted.length > 1 && sorted[1].mean === highest.mean;
  
  return {
    primary: highest.archetype,
    tie,
    scores,
  };
}

/**
 * Get archetype from declared value or assessed scores
 */
function getArchetype(
  declaredValue: string | undefined,
  group: string,
  sections: Section[],
  answers: Answers,
  reference: QuestionnaireData['reference']
): ArchetypeResult {
  // If declared, look it up
  if (declaredValue && declaredValue !== "I don't know") {
    let archetype = '';
    
    if (group === 'raashi') {
      archetype = reference.raashiArchetype[declaredValue] || declaredValue;
    } else if (group === 'nakshatra') {
      archetype = reference.nakshatraArchetype[declaredValue] || declaredValue;
    } else if (group === 'gotra') {
      archetype = reference.gotraArchetype[declaredValue] || declaredValue;
    }
    
    return {
      name: declaredValue,
      archetype,
      source: 'declared',
    };
  }
  
  // Otherwise assess from scores
  const groupSections = sections.filter(s => s.group === group);
  const scores = groupSections.map(s => calculateSectionScore(s, answers));
  const sorted = [...scores].sort((a, b) => b.percent - a.percent);
  const top3 = sorted.slice(0, 3).map(s => ({
    label: s.label,
    archetype: s.archetype,
    percent: s.percent,
  }));
  
  return {
    archetype: sorted[0]?.archetype || '',
    source: 'assessed',
    top3,
  };
}

/**
 * Compute the full profile from answers
 */
export function computeProfile(
  person: PersonInfo,
  answers: Answers,
  data: QuestionnaireData
): Profile {
  const { sections, reference } = data;
  
  // Determine path
  const hasAll = person.raashi && person.raashi !== "I don't know"
    && person.nakshatra && person.nakshatra !== "I don't know"
    && person.gotra && person.gotra !== "I don't know";
  const path = hasAll ? 'short' : 'full';
  
  // Score guna and dosha (always present)
  const gunaSections = sections.filter(s => s.group === 'guna');
  const doshaSections = sections.filter(s => s.group === 'dosha');
  
  const gunaScores = gunaSections.map(s => calculateSectionScore(s, answers));
  const doshaScores = doshaSections.map(s => calculateSectionScore(s, answers));
  
  const guna = findPrimary(gunaScores);
  const dosha = findPrimary(doshaScores);
  
  // Archetypes
  const raashi = getArchetype(person.raashi, 'raashi', sections, answers, reference);
  const nakshatra = getArchetype(person.nakshatra, 'nakshatra', sections, answers, reference);
  const gotra = getArchetype(person.gotra, 'gotra', sections, answers, reference);
  
  // Indicators (full path only)
  let indicators: Array<{ label: string; percent: number }> | undefined;
  if (path === 'full') {
    const indicatorSections = sections.filter(s => s.group === 'indicator');
    const indicatorScores = indicatorSections.map(s => calculateSectionScore(s, answers));
    const sorted = [...indicatorScores].sort((a, b) => b.percent - a.percent);
    indicators = sorted.slice(0, 3).map(s => ({
      label: s.label,
      percent: s.percent,
    }));
  }
  
  return {
    person,
    path,
    guna,
    dosha,
    raashi,
    nakshatra,
    gotra,
    indicators,
  };
}

/**
 * Count total questions for a given path
 */
export function getQuestionCount(
  person: PersonInfo,
  data: QuestionnaireData
): number {
  const hasAll = person.raashi && person.raashi !== "I don't know"
    && person.nakshatra && person.nakshatra !== "I don't know"
    && person.gotra && person.gotra !== "I don't know";
  
  if (hasAll) {
    // Short path: guna + dosha (Q1-75)
    const sections = data.sections.filter(s => s.group === 'guna' || s.group === 'dosha');
    return sections.reduce((sum, s) => sum + s.questions.length, 0);
  } else {
    // Full path: all 234
    return data.sections.reduce((sum, s) => sum + s.questions.length, 0);
  }
}

/**
 * Get sections to show based on path
 */
export function getSectionsForPath(
  person: PersonInfo,
  data: QuestionnaireData
): Section[] {
  const hasAll = person.raashi && person.raashi !== "I don't know"
    && person.nakshatra && person.nakshatra !== "I don't know"
    && person.gotra && person.gotra !== "I don't know";
  
  if (hasAll) {
    // Short path: guna + dosha only
    return data.sections.filter(s => s.group === 'guna' || s.group === 'dosha');
  } else {
    // Full path: all sections
    return data.sections;
  }
}
