// User data from intro form
export interface PersonInfo {
  name: string;
  designation: string;
  function: string;
  eNo: string;
  raashi?: string;
  nakshatra?: string;
  gotra?: string;
}

// Answer map: question number → answer (1-5)
export type Answers = Record<number, number>;

// Scoring result for a single section
export interface SectionScore {
  id: string;
  label: string;
  code: string;
  group: string;
  archetype: string;
  mean: number;
  percent: number;
}

// Primary guna/dosha with tie indicator
export interface PrimaryResult {
  primary: string;
  tie: boolean;
  scores: SectionScore[];
}

// Archetype from declared or assessed source
export interface ArchetypeResult {
  name?: string;
  archetype: string;
  source: 'declared' | 'assessed';
  top3?: Array<{ label: string; archetype: string; percent: number }>;
}

// Complete user profile for analysis
export interface Profile {
  person: PersonInfo;
  path: 'short' | 'full';
  guna: PrimaryResult;
  dosha: PrimaryResult;
  raashi: ArchetypeResult;
  nakshatra: ArchetypeResult;
  gotra: ArchetypeResult;
  indicators?: Array<{ label: string; percent: number }>;
}

// AI-generated report structure
export interface Report {
  signature: string;
  essence: string;
  profile: string;
  coreStrengths: string[];
  potentialChallenges: string[];
  leadershipStyles: string[];
  suitableRoles: string[];
  characterStatement: string;
  developmentSummary: string;
  growthPriorities: Array<{
    area: string;
    current: string;
    future: string;
    actions: string[];
  }>;
  growthFormula: {
    continueDoing: string[];
    reduce: string[];
    develop: string[];
  };
  personalGrowthStatement: string;
}

// Shared result for sharing
export interface SharedResult {
  profile: Profile;
  report: Report;
}

// Questionnaire data structure
export interface Question {
  n: number;
  text: string;
}

export interface Section {
  id?: string;
  label: string;
  code: string;
  group: string;
  archetype: string;
  questions: Question[];
  raashi?: string;
  western?: string;
  nakshatras?: string[];
  gotra?: string;
}

export interface ScaleItem {
  value: number;
  label: string;
}

export interface QuestionnaireData {
  title: string;
  scale: ScaleItem[];
  instructions: string[];
  sections: Section[];
  reference: {
    gunaMotivation: Record<string, string>;
    doshaStyle: Record<string, string>;
    raashiArchetype: Record<string, string>;
    raashiWestern: Record<string, string>;
    nakshatraArchetype: Record<string, string>;
    gotraArchetype: Record<string, string>;
  };
  promptTemplate: string;
}
