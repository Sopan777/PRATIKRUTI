import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import type { Profile, Report } from '../../src/lib/types';
import { validateProfile } from './validate.js';
import { buildSystemInstruction, buildModelContext, buildUserPrompt } from './prompt.js';
import { reportSchema } from './schema.js';
import { checkRateLimit as checkDbRateLimit, trackEvent } from './db.js';

// In-memory fallback rate limiter
const rateLimiterFallback = new Map<string, number[]>();
const MAX_REQUESTS_PER_HOUR = 10;

function checkRateLimitFallback(ip: string): boolean {
  const now = Date.now();
  const hourAgo = now - 60 * 60 * 1000;
  
  const requests = rateLimiterFallback.get(ip) || [];
  const recentRequests = requests.filter(t => t > hourAgo);
  
  if (recentRequests.length >= MAX_REQUESTS_PER_HOUR) {
    return false;
  }
  
  recentRequests.push(now);
  rateLimiterFallback.set(ip, recentRequests);
  return true;
}

async function checkRateLimit(ip: string): Promise<boolean> {
  try {
    const result = await checkDbRateLimit(ip);
    return result.allowed;
  } catch {
    // Fall back to in-memory limiter
    return checkRateLimitFallback(ip);
  }
}

export interface AnalysisResult {
  report: Report;
  provider: 'gemini' | 'nvidia';
  model: string;
}

export async function analyzeProfile(
  profile: Profile,
  clientIp: string = 'test',
  forceProvider?: 'gemini' | 'nvidia'
): Promise<AnalysisResult> {
  // Rate limiting
  const allowed = await checkRateLimit(clientIp);
  if (!allowed) {
    // Track rate limit event
    await trackEvent({ type: 'rate_limited' }).catch(() => {});
    throw new Error('Rate limit exceeded');
  }
  
  // Validate input
  const validationError = validateProfile(profile);
  if (validationError) {
    throw new Error(validationError);
  }
  
  const startTime = Date.now();
  
  // Check force provider
  if (forceProvider === 'nvidia') {
    const result = await analyzeWithNvidia(profile);
    return { report: result.report, provider: 'nvidia', model: result.model };
  }
  
  // Check API key
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || forceProvider === 'gemini') {
    if (!apiKey) {
      const result = await analyzeWithNvidia(profile);
      return { report: result.report, provider: 'nvidia', model: result.model };
    }
  }
  
  const modelName = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: buildSystemInstruction(),
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 4096,
        responseMimeType: 'application/json',
        responseSchema: {
          type: SchemaType.OBJECT,
          properties: {
            signature: { type: SchemaType.STRING },
            essence: { type: SchemaType.STRING },
            profile: { type: SchemaType.STRING },
            coreStrengths: {
              type: SchemaType.ARRAY,
              items: { type: SchemaType.STRING }
            },
            potentialChallenges: {
              type: SchemaType.ARRAY,
              items: { type: SchemaType.STRING }
            },
            leadershipStyles: {
              type: SchemaType.ARRAY,
              items: { type: SchemaType.STRING }
            },
            suitableRoles: {
              type: SchemaType.ARRAY,
              items: { type: SchemaType.STRING }
            },
            characterStatement: { type: SchemaType.STRING },
            developmentSummary: { type: SchemaType.STRING },
            growthPriorities: {
              type: SchemaType.ARRAY,
              items: {
                type: SchemaType.OBJECT,
                properties: {
                  area: { type: SchemaType.STRING },
                  current: { type: SchemaType.STRING },
                  future: { type: SchemaType.STRING },
                  actions: {
                    type: SchemaType.ARRAY,
                    items: { type: SchemaType.STRING }
                  }
                },
                required: ['area', 'current', 'future', 'actions']
              }
            },
            growthFormula: {
              type: SchemaType.OBJECT,
              properties: {
                continueDoing: {
                  type: SchemaType.ARRAY,
                  items: { type: SchemaType.STRING }
                },
                reduce: {
                  type: SchemaType.ARRAY,
                  items: { type: SchemaType.STRING }
                },
                develop: {
                  type: SchemaType.ARRAY,
                  items: { type: SchemaType.STRING }
                }
              },
              required: ['continueDoing', 'reduce', 'develop']
            },
            personalGrowthStatement: { type: SchemaType.STRING }
          },
          required: [
            'signature',
            'essence',
            'profile',
            'coreStrengths',
            'potentialChallenges',
            'leadershipStyles',
            'suitableRoles',
            'characterStatement',
            'developmentSummary',
            'growthPriorities',
            'growthFormula',
            'personalGrowthStatement'
          ]
        }
      }
    });
    
    const modelContext = buildModelContext();
    const userPrompt = buildUserPrompt(profile);
    const fullPrompt = `${modelContext}\n\n${userPrompt}`;
    
    // Retry busy/overloaded errors, then fall back to other cheap models
    const fallbacks = [modelName, 'gemini-3.1-flash-lite', 'gemini-flash-lite-latest']
      .filter((m, i, a) => a.indexOf(m) === i);
    let result: Awaited<ReturnType<typeof model.generateContent>> | undefined;
    let lastErr: unknown;
    for (const name of fallbacks) {
      const m = name === modelName ? model : genAI.getGenerativeModel({
        model: name,
        systemInstruction: buildSystemInstruction(),
        generationConfig: model.generationConfig,
      });
      for (let attempt = 0; attempt < 2 && !result; attempt++) {
        try {
          result = await m.generateContent(fullPrompt);
        } catch (e) {
          lastErr = e;
          const status = (e as { status?: number }).status;
          if (status !== 503 && status !== 429 && status !== 500) throw e;
          await new Promise(r => setTimeout(r, 1500));
        }
      }
      if (result) break;
    }
    if (!result) throw lastErr;
    const response = result.response;
    const text = response.text();
    
    if (!text) {
      throw new Error('No response from AI model');
    }
    
    let report: Report;
    try {
      report = JSON.parse(text);
    } catch {
      throw new Error('Invalid response format from AI');
    }
    
    // Validate structure
    if (!report.signature || !report.essence || !report.profile || !report.coreStrengths
        || !report.potentialChallenges || !report.leadershipStyles || !report.suitableRoles
        || !report.characterStatement || !report.developmentSummary || !report.growthPriorities
        || !report.growthFormula || !report.personalGrowthStatement) {
      throw new Error('Incomplete response from AI');
    }
    
    if (report.growthPriorities.length !== 5) {
      throw new Error('Invalid growth priorities count');
    }
    
    const duration = Date.now() - startTime;
    
    // Track successful report generation
    await trackEvent({
      type: 'report_generated',
      provider: 'gemini',
      model: modelName,
      durationMs: duration,
      ok: true,
    }).catch(() => {});
    
    return { report, provider: 'gemini', model: modelName };
  } catch (err) {
    console.error('Gemini failed, falling back to NVIDIA:', err);
    
    // Track failed report generation
    const duration = Date.now() - startTime;
    await trackEvent({
      type: 'report_failed',
      provider: 'gemini',
      model: modelName,
      durationMs: duration,
      ok: false,
    }).catch(() => {});
    
    if (forceProvider === 'gemini') throw err;
    try {
      const result = await analyzeWithNvidia(profile);
      
      // Track successful NVIDIA report
      await trackEvent({
        type: 'report_generated',
        provider: 'nvidia',
        model: result.model,
        durationMs: Date.now() - startTime,
        ok: true,
      }).catch(() => {});
      
      return { report: result.report, provider: 'nvidia', model: result.model };
    } catch (nvErr) {
      console.error('NVIDIA fallback failed:', nvErr);
      
      // Track NVIDIA failure
      await trackEvent({
        type: 'report_failed',
        provider: 'nvidia',
        durationMs: Date.now() - startTime,
        ok: false,
      }).catch(() => {});
      
      throw err;
    }
  }
}

// ---------- NVIDIA NIM fallback (OpenAI-compatible API) ----------
const REPORT_JSON_SHAPE = `{
  "signature": string,
  "essence": string,
  "profile": string,
  "coreStrengths": string[5-7],
  "potentialChallenges": string[4-6],
  "leadershipStyles": string[3-5],
  "suitableRoles": string[5-8],
  "characterStatement": string,
  "developmentSummary": string,
  "growthPriorities": [exactly 5 x { "area": string, "current": string, "future": string, "actions": string[] }],
  "growthFormula": { "continueDoing": string[], "reduce": string[], "develop": string[] },
  "personalGrowthStatement": string
}`;

function checkReport(report: Report): Report {
  if (!report?.signature || !report.essence || !report.profile || !report.coreStrengths
      || !report.potentialChallenges || !report.leadershipStyles || !report.suitableRoles
      || !report.characterStatement || !report.developmentSummary || !report.growthPriorities
      || !report.growthFormula || !report.personalGrowthStatement) {
    throw new Error('Incomplete response from AI');
  }
  if (report.growthPriorities.length > 5) report.growthPriorities = report.growthPriorities.slice(0, 5);
  if (report.growthPriorities.length !== 5) throw new Error('Invalid growth priorities count');
  return report;
}

async function analyzeWithNvidia(profile: Profile): Promise<{ report: Report; model: string }> {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) throw new Error('Server configuration error: missing NVIDIA API key');
  const models = [process.env.NVIDIA_MODEL || 'nvidia/nemotron-3.5-lightning-30b-a3b', 'qwen/qwen4-35b-a3b']
    .filter((m, i, a) => a.indexOf(m) === i);
  const userContent = `${buildModelContext()}\n\n${buildUserPrompt(profile)}\n\n` +
    `Respond with ONLY a valid JSON object (no markdown) with exactly this shape:\n${REPORT_JSON_SHAPE}`;

  let lastErr: unknown;
  for (const model of models) {
    try {
      const res = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: buildSystemInstruction() },
            { role: 'user', content: userContent },
          ],
          temperature: 0.7,
          max_tokens: 4096,
          response_format: { type: 'json_object' },
          chat_template_kwargs: { enable_thinking: false, thinking: false },
        }),
      });
      if (!res.ok) throw new Error(`NVIDIA ${model} HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const data = await res.json() as { choices?: { message?: { content?: string } }[] };
      let text = data.choices?.[0]?.message?.content ?? '';
      text = text.replace(/^[\s\S]*?(\{)/, '$1').replace(/\}[^}]*$/, '}');
      return { report: checkReport(JSON.parse(text) as Report), model };
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}
