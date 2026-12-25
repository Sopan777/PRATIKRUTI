import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import type { Profile, Report } from '../../src/lib/types';
import { validateProfile } from './validate.js';
import { buildSystemInstruction, buildModelContext, buildUserPrompt } from './prompt.js';
import { reportSchema } from './schema.js';

// Simple in-memory rate limiter
const rateLimiter = new Map<string, number[]>();
const MAX_REQUESTS_PER_HOUR = 10;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const hourAgo = now - 60 * 60 * 1000;
  
  const requests = rateLimiter.get(ip) || [];
  const recentRequests = requests.filter(t => t > hourAgo);
  
  if (recentRequests.length >= MAX_REQUESTS_PER_HOUR) {
    return false;
  }
  
  recentRequests.push(now);
  rateLimiter.set(ip, recentRequests);
  return true;
}

export async function analyzeProfile(
  profile: Profile,
  clientIp: string = 'test'
): Promise<Report> {
  // Rate limiting
  if (!checkRateLimit(clientIp)) {
    throw new Error('Rate limit exceeded');
  }
  
  // Validate input
  const validationError = validateProfile(profile);
  if (validationError) {
    throw new Error(validationError);
  }
  
  // Check API key
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Server configuration error: missing API key');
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
    
    return report;
  } catch (err) {
    console.error('Analysis error:', err);
    throw err;
  }
}
