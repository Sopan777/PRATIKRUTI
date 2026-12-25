// Usage: npx tsx --env-file=.env scripts/fallback-test.ts [nvidia-only]
import { readFileSync } from 'fs';
import { analyzeProfile } from '../api/_lib/analyze.js';

if (process.argv[2] === 'nvidia-only') process.env.GEMINI_API_KEY = '';
const p = JSON.parse(readFileSync('scripts/sample-profile.json', 'utf8')).profile;
p.person = { name: 'Test User', age: 30 };
const t = Date.now();
try {
  const r = await analyzeProfile(p, 'ip' + Math.random());
  console.log(`RESULT ${Math.round((Date.now() - t) / 1000)}s OK ${r.signature} priorities=${r.growthPriorities.length} strengths=${r.coreStrengths.length}`);
} catch (e) {
  console.log('RESULT FAILED', String((e as Error).message).slice(0, 300));
  process.exitCode = 1;
}
