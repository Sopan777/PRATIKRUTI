import { analyzeProfile } from '../api/_lib/analyze';
import type { Profile } from '../src/lib/types';

const testProfiles: Profile[] = [
  // Profile 1: Sattva-dominant, Vata-dominant
  {
    person: { name: 'Wisdom Seeker', age: 35 },
    path: 'full',
    guna: {
      primary: 'Sattva',
      tie: false,
      scores: [
        { id: 'sattva', label: 'Sattva', code: 'Sattva', group: 'guna', archetype: 'Sattva', mean: 4.5, percent: 88 },
        { id: 'rajas', label: 'Rajas', code: 'Rajas', group: 'guna', archetype: 'Rajas', mean: 2.8, percent: 45 },
        { id: 'tamas', label: 'Tamas', code: 'Tamas', group: 'guna', archetype: 'Tamas', mean: 2.2, percent: 30 },
      ],
    },
    dosha: {
      primary: 'Vata',
      tie: false,
      scores: [
        { id: 'vata', label: 'Vata', code: 'Vata', group: 'dosha', archetype: 'Vata', mean: 4.3, percent: 83 },
        { id: 'pitta', label: 'Pitta', code: 'Pitta', group: 'dosha', archetype: 'Pitta', mean: 3.0, percent: 50 },
        { id: 'kapha', label: 'Kapha', code: 'Kapha', group: 'dosha', archetype: 'Kapha', mean: 2.5, percent: 38 },
      ],
    },
    raashi: { archetype: 'Communicator', source: 'assessed', top3: [
      { label: 'Mithun', archetype: 'Communicator', percent: 78 },
      { label: 'Kanya', archetype: 'Quality Champion', percent: 65 },
      { label: 'Dhanu', archetype: 'Explorer', percent: 60 },
    ]},
    nakshatra: { archetype: 'Teacher', source: 'assessed', top3: [
      { label: 'Pushya', archetype: 'Teacher', percent: 75 },
      { label: 'Rohini', archetype: 'Creator', percent: 68 },
      { label: 'Ashlesha', archetype: 'Sage', percent: 62 },
    ]},
    gotra: { archetype: 'Mentor', source: 'assessed', top3: [
      { label: 'Kashyap', archetype: 'Mentor', percent: 80 },
      { label: 'Bharadwaj', archetype: 'Researcher', percent: 70 },
      { label: 'Vishwamitra', archetype: 'Innovator', percent: 65 },
    ]},
  },
  
  // Profile 2: Rajas-dominant, Pitta-dominant
  {
    person: { name: 'Action Taker', age: 42 },
    path: 'full',
    guna: {
      primary: 'Rajas',
      tie: false,
      scores: [
        { id: 'rajas', label: 'Rajas', code: 'Rajas', group: 'guna', archetype: 'Rajas', mean: 4.6, percent: 90 },
        { id: 'sattva', label: 'Sattva', code: 'Sattva', group: 'guna', archetype: 'Sattva', mean: 3.2, percent: 55 },
        { id: 'tamas', label: 'Tamas', code: 'Tamas', group: 'guna', archetype: 'Tamas', mean: 2.0, percent: 25 },
      ],
    },
    dosha: {
      primary: 'Pitta',
      tie: false,
      scores: [
        { id: 'pitta', label: 'Pitta', code: 'Pitta', group: 'dosha', archetype: 'Pitta', mean: 4.4, percent: 85 },
        { id: 'vata', label: 'Vata', code: 'Vata', group: 'dosha', archetype: 'Vata', mean: 3.5, percent: 63 },
        { id: 'kapha', label: 'Kapha', code: 'Kapha', group: 'dosha', archetype: 'Kapha', mean: 2.3, percent: 33 },
      ],
    },
    raashi: { archetype: 'Pioneer', source: 'assessed', top3: [
      { label: 'Mesha', archetype: 'Pioneer', percent: 82 },
      { label: 'Simha', archetype: 'Leader', percent: 73 },
      { label: 'Dhanu', archetype: 'Explorer', percent: 68 },
    ]},
    nakshatra: { archetype: 'Strategist', source: 'assessed', top3: [
      { label: 'Jyeshta', archetype: 'Strategist', percent: 79 },
      { label: 'Magha', archetype: 'Authority', percent: 71 },
      { label: 'Mrigashira', archetype: 'Seeker', percent: 64 },
    ]},
    gotra: { archetype: 'Innovator', source: 'assessed', top3: [
      { label: 'Vishwamitra', archetype: 'Innovator', percent: 85 },
      { label: 'Atri', archetype: 'Visionary', percent: 72 },
      { label: 'Angiras', archetype: 'Strategist', percent: 67 },
    ]},
  },
  
  // Profile 3: Tamas-dominant, Kapha-dominant
  {
    person: { name: 'Steady Foundation', age: 50 },
    path: 'full',
    guna: {
      primary: 'Tamas',
      tie: false,
      scores: [
        { id: 'tamas', label: 'Tamas', code: 'Tamas', group: 'guna', archetype: 'Tamas', mean: 4.4, percent: 85 },
        { id: 'sattva', label: 'Sattva', code: 'Sattva', group: 'guna', archetype: 'Sattva', mean: 3.3, percent: 58 },
        { id: 'rajas', label: 'Rajas', code: 'Rajas', group: 'guna', archetype: 'Rajas', mean: 2.6, percent: 40 },
      ],
    },
    dosha: {
      primary: 'Kapha',
      tie: false,
      scores: [
        { id: 'kapha', label: 'Kapha', code: 'Kapha', group: 'dosha', archetype: 'Kapha', mean: 4.5, percent: 88 },
        { id: 'pitta', label: 'Pitta', code: 'Pitta', group: 'dosha', archetype: 'Pitta', mean: 2.9, percent: 48 },
        { id: 'vata', label: 'Vata', code: 'Vata', group: 'dosha', archetype: 'Vata', mean: 2.4, percent: 35 },
      ],
    },
    raashi: { archetype: 'Builder', source: 'assessed', top3: [
      { label: 'Vrishabha', archetype: 'Builder', percent: 83 },
      { label: 'Karka', archetype: 'Nurturer', percent: 77 },
      { label: 'Makara', archetype: 'Achiever', percent: 71 },
    ]},
    nakshatra: { archetype: 'Guardian', source: 'assessed', top3: [
      { label: 'Uttara Phalguni', archetype: 'Guardian', percent: 81 },
      { label: 'Rohini', archetype: 'Creator', percent: 73 },
      { label: 'Pushya', archetype: 'Teacher', percent: 68 },
    ]},
    gotra: { archetype: 'Protector', source: 'assessed', top3: [
      { label: 'Vashishtha', archetype: 'Protector', percent: 84 },
      { label: 'Kashyap', archetype: 'Mentor', percent: 76 },
      { label: 'Bhrigu', archetype: 'Scientist', percent: 69 },
    ]},
  },
];

async function runLiveTests() {
  console.log('🧪 Running live tests with real Gemini API...\n');
  
  let passed = 0;
  let failed = 0;
  
  for (let i = 0; i < testProfiles.length; i++) {
    const profile = testProfiles[i];
    console.log(`Test ${i + 1}/3: ${profile.person.name}`);
    console.log(`  Guna: ${profile.guna.primary}, Dosha: ${profile.dosha.primary}`);
    
    try {
      const report = await analyzeProfile(profile);
      
      // Check all 12 fields exist
      const requiredFields = [
        'signature', 'essence', 'profile', 'coreStrengths', 'potentialChallenges',
        'leadershipStyles', 'suitableRoles', 'characterStatement', 'developmentSummary',
        'growthPriorities', 'growthFormula', 'personalGrowthStatement',
      ];
      
      let testPassed = true;
      const errors: string[] = [];
      
      for (const field of requiredFields) {
        if (!(field in report)) {
          errors.push(`Missing field: ${field}`);
          testPassed = false;
        }
      }
      
      // Check growth priorities count
      if (!Array.isArray(report.growthPriorities) || report.growthPriorities.length !== 5) {
        errors.push(`Expected 5 growth priorities, got ${report.growthPriorities?.length || 0}`);
        testPassed = false;
      }
      
      // Check signature mentions primary guna and dosha archetype
      const sigLower = report.signature?.toLowerCase() || '';
      const gunaArchetype = profile.guna.scores.find(s => s.archetype === profile.guna.primary)?.archetype.toLowerCase() || '';
      const doshaArchetype = profile.dosha.scores.find(s => s.archetype === profile.dosha.primary)?.archetype.toLowerCase() || '';
      
      if (!sigLower.includes(gunaArchetype)) {
        errors.push(`Signature doesn't mention primary guna archetype (${profile.guna.primary})`);
        testPassed = false;
      }
      
      if (!sigLower.includes(doshaArchetype)) {
        errors.push(`Signature doesn't mention primary dosha archetype (${profile.dosha.primary})`);
        testPassed = false;
      }
      
      if (testPassed) {
        console.log(`  ✅ PASSED`);
        console.log(`     Signature: ${report.signature}`);
        passed++;
      } else {
        console.log(`  ❌ FAILED`);
        errors.forEach(e => console.log(`     - ${e}`));
        failed++;
      }
    } catch (error) {
      console.log(`  ❌ ERROR: ${error instanceof Error ? error.message : String(error)}`);
      failed++;
    }
    
    console.log('');
  }
  
  console.log('═══════════════════════════════════════════════');
  console.log(`Summary: ${passed} passed, ${failed} failed`);
  
  if (failed > 0) {
    process.exit(1);
  }
}

runLiveTests().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
