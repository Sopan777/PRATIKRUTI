import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import type { Profile, Report } from '../../src/lib/types';
import { validateProfile } from './validate';
import { buildSystemInstruction, buildModelContext, buildUserPrompt } from './prompt';
import { reportSchema } from './schema';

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
  clientIp: string
): Promise<{ report: Report; model: string } | { error: string; status: number }> {
  // Rate limiting
  if (!checkRateLimit(clientIp)) {
    return { error: 'Rate limit exceeded. Please try again later.', status: 429 };
  }
  
  // Validate input
  const validationError = validateProfile(profile);
  if (validationError) {
    return { error: validationError, status: 400 };
  }
  
  // Check API key
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { error: 'Server configuration error: missing API key', status: 500 };
  }
  
  const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  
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
    
    const result = await model.generateContent(fullPrompt);
    const response = result.response;
    const text = response.text();
    
    if (!text) {
      return { error: 'No response from AI model', status: 502 };
    }
    
    let report: Report;
    try {
      report = JSON.parse(text);
    } catch {
      return { error: 'Invalid response format from AI', status: 502 };
    }
    
    // Validate structure
    if (!report.signature || !report.essence || !report.profile || !report.coreStrengths
        || !report.potentialChallenges || !report.leadershipStyles || !report.suitableRoles
        || !report.characterStatement || !report.developmentSummary || !report.growthPriorities
        || !report.growthFormula || !report.personalGrowthStatement) {
      return { error: 'Incomplete response from AI', status: 502 };
    }
    
    if (report.growthPriorities.length !== 5) {
      return { error: 'Invalid growth priorities count', status: 502 };
    }
    
    return { report, model: modelName };
  } catch (err) {
    console.error('Analysis error:', err);
    return { error: 'Failed to generate analysis', status: 500 };
  }
}
