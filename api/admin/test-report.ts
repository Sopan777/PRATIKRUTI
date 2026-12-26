import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isAdminEnabled, verifyToken, extractBearerToken } from '../_lib/auth.js';
import { analyzeProfile } from '../_lib/analyze.js';
import type { Profile } from '../../src/lib/types';

// Built-in sample profile (from scripts/sample-profile.json, adapted for PersonInfo v2)
const SAMPLE_PROFILE: Profile = {
  person: {
    name: "Test User",
    age: 35
  },
  path: "full",
  guna: {
    primary: "Rajas",
    tie: false,
    scores: [
      { id: "guna-sattva", label: "Sattva", code: "Sattva", group: "guna", archetype: "Sattva", mean: 3.4, percent: 60 },
      { id: "guna-rajas", label: "Rajas", code: "Rajas", group: "guna", archetype: "Rajas", mean: 4.2, percent: 80 },
      { id: "guna-tamas", label: "Tamas", code: "Tamas", group: "guna", archetype: "Tamas", mean: 2.2, percent: 30 }
    ]
  },
  dosha: {
    primary: "Pitta",
    tie: false,
    scores: [
      { id: "dosha-vata", label: "Vata", code: "Vata", group: "dosha", archetype: "Vata", mean: 3.6, percent: 65 },
      { id: "dosha-pitta", label: "Pitta", code: "Pitta", group: "dosha", archetype: "Pitta", mean: 4.4, percent: 85 },
      { id: "dosha-kapha", label: "Kapha", code: "Kapha", group: "dosha", archetype: "Kapha", mean: 3.0, percent: 50 }
    ]
  },
  raashi: {
    archetype: "Explorer",
    source: "assessed",
    top3: [{ label: "Explorer (Dhanu / Sagittarius Traits)", archetype: "Explorer", percent: 85 }]
  },
  nakshatra: {
    archetype: "Sage",
    source: "assessed",
    top3: [{ label: "Sage", archetype: "Sage", percent: 80 }]
  },
  gotra: {
    archetype: "Innovator",
    source: "assessed",
    top3: [{ label: "Vishwamitra – Innovator", archetype: "Innovator", percent: 90 }]
  },
  indicators: [{ label: "Visionary", percent: 88 }]
};

interface TestReportResponse {
  provider: 'gemini' | 'nvidia';
  model: string;
  duration: number;
  check: {
    signature: boolean;
    essence: boolean;
    profile: boolean;
    coreStrengths: boolean;
    potentialChallenges: boolean;
    leadershipStyles: boolean;
    suitableRoles: boolean;
    characterStatement: boolean;
    developmentSummary: boolean;
    growthPriorities: boolean;
    growthFormula: boolean;
    personalGrowthStatement: boolean;
  };
  signature: string;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  if (!isAdminEnabled()) {
    return res.status(503).json({ error: 'Admin disabled' });
  }
  
  const token = extractBearerToken(req.headers.authorization);
  if (!token || !verifyToken(token)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  const { provider } = req.body as { provider?: 'auto' | 'gemini' | 'nvidia' };
  
  if (!provider || !['auto', 'gemini', 'nvidia'].includes(provider)) {
    return res.status(400).json({ error: 'Invalid provider (must be auto, gemini, or nvidia)' });
  }
  
  const start = Date.now();
  
  try {
    const forceProvider = provider === 'auto' ? undefined : provider;
    const result = await analyzeProfile(SAMPLE_PROFILE, 'admin-test', forceProvider);
    const duration = Date.now() - start;
    
    const report = result.report;
    
    // 12-field check
    const check = {
      signature: !!report.signature && report.signature.length > 0,
      essence: !!report.essence && report.essence.length > 0,
      profile: !!report.profile && report.profile.length > 0,
      coreStrengths: Array.isArray(report.coreStrengths) && report.coreStrengths.length >= 5,
      potentialChallenges: Array.isArray(report.potentialChallenges) && report.potentialChallenges.length >= 4,
      leadershipStyles: Array.isArray(report.leadershipStyles) && report.leadershipStyles.length >= 3,
      suitableRoles: Array.isArray(report.suitableRoles) && report.suitableRoles.length >= 5,
      characterStatement: !!report.characterStatement && report.characterStatement.length > 0,
      developmentSummary: !!report.developmentSummary && report.developmentSummary.length > 0,
      growthPriorities: Array.isArray(report.growthPriorities) && report.growthPriorities.length === 5,
      growthFormula: !!report.growthFormula && 
                     Array.isArray(report.growthFormula.continueDoing) &&
                     Array.isArray(report.growthFormula.reduce) &&
                     Array.isArray(report.growthFormula.develop),
      personalGrowthStatement: !!report.personalGrowthStatement && report.personalGrowthStatement.length > 0
    };
    
    const response: TestReportResponse = {
      provider: result.provider,
      model: result.model,
      duration,
      check,
      signature: report.signature
    };
    
    return res.status(200).json(response);
  } catch (error) {
    const duration = Date.now() - start;
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.status(500).json({ 
      error: message,
      duration,
      provider: provider === 'auto' ? 'unknown' : provider
    });
  }
}
