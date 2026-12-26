#!/usr/bin/env tsx
/**
 * Local admin endpoint test - runs status check and one auto test report
 */

import { analyzeProfile } from '../api/_lib/analyze.js';
import type { Profile } from '../src/lib/types';

const SAMPLE_PROFILE: Profile = {
  person: { name: "Test User", age: 35 },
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
  raashi: { archetype: "Explorer", source: "assessed", top3: [{ label: "Explorer (Dhanu / Sagittarius Traits)", archetype: "Explorer", percent: 85 }] },
  nakshatra: { archetype: "Sage", source: "assessed", top3: [{ label: "Sage", archetype: "Sage", percent: 80 }] },
  gotra: { archetype: "Innovator", source: "assessed", top3: [{ label: "Vishwamitra – Innovator", archetype: "Innovator", percent: 90 }] },
  indicators: [{ label: "Visionary", percent: 88 }]
};

async function testStatus() {
  console.log('\n=== Provider Status ===\n');
  
  const geminiConfigured = !!process.env.GEMINI_API_KEY;
  const nvidiaConfigured = !!process.env.NVIDIA_API_KEY;
  const adminConfigured = !!process.env.ADMIN_PASSWORD;
  
  console.log(`Gemini: ${geminiConfigured ? '✓ configured' : '✗ not configured'}`);
  console.log(`  Model: ${process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'}`);
  
  console.log(`NVIDIA: ${nvidiaConfigured ? '✓ configured' : '✗ not configured'}`);
  console.log(`  Model: ${process.env.NVIDIA_MODEL || 'nvidia/nemotron-3.5-lightning-30b-a3b'}`);
  
  console.log(`Admin: ${adminConfigured ? '✓ configured' : '✗ not configured'}`);
  
  console.log(`\nEnvironment: ${process.env.VERCEL_ENV || 'local'}`);
  console.log(`Node: ${process.version}`);
}

async function testReport() {
  console.log('\n=== Test Report (Auto Provider) ===\n');
  
  const start = Date.now();
  try {
    const result = await analyzeProfile(SAMPLE_PROFILE, 'test-script');
    const duration = Date.now() - start;
    
    const report = result.report;
    
    // 12-field check
    const checks = {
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
    
    const allPassed = Object.values(checks).every(v => v);
    
    console.log(`Provider: ${result.provider}`);
    console.log(`Model: ${result.model}`);
    console.log(`Duration: ${duration}ms`);
    console.log(`\nField checks: ${allPassed ? '✓ All passed' : '✗ Some failed'}`);
    
    for (const [field, passed] of Object.entries(checks)) {
      console.log(`  ${passed ? '✓' : '✗'} ${field}`);
    }
    
    console.log(`\nSignature: "${report.signature}"`);
    
    if (!allPassed) {
      console.error('\n❌ Test report validation failed');
      process.exit(1);
    }
    
    console.log('\n✅ Test report passed');
  } catch (err: any) {
    console.error(`\n❌ Test report failed: ${err.message}`);
    process.exit(1);
  }
}

async function main() {
  console.log('🧪 Admin Endpoint Local Test');
  await testStatus();
  await testReport();
  console.log('\n✅ All tests passed\n');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
