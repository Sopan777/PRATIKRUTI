import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { isAdminEnabled, verifyToken, extractBearerToken } from '../_lib/auth.js';
import { isDbConnected, getSettings, getCurrentHourGlobalCount } from '../_lib/db.js';

interface ProviderStatus {
  configured: boolean;
  model: string;
  health: {
    ok: boolean;
    latency?: number;
    status?: number;
    error?: string;
  };
}

interface StatusResponse {
  providers: {
    gemini: ProviderStatus;
    nvidia: ProviderStatus;
  };
  deployment: {
    environment: string;
    region: string;
    gitCommit: string;
    gitMessage: string;
    nodeVersion: string;
  };
  app: {
    questionCounts: {
      quick: number;
      full: number;
    };
    sectionCount: number;
    rateLimit: {
      perIpPerHour: number;
      globalPerHour: number;
      dbConnected: boolean;
    };
  };
}

function redactError(msg: string): string {
  // Redact any potential key fragments
  return msg.replace(/[A-Za-z0-9_-]{20,}/g, '[REDACTED]');
}

async function checkGeminiHealth(): Promise<ProviderStatus['health']> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return { ok: false, error: 'No API key' };
  
  const start = Date.now();
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ 
      model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite' 
    });
    
    const result = await Promise.race([
      model.generateContent('Say OK'),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 15000))
    ]);
    
    const latency = Date.now() - start;
    
    if (result && typeof result === 'object' && 'response' in result) {
      return { ok: true, latency, status: 200 };
    }
    return { ok: false, latency, error: 'Invalid response' };
  } catch (err: any) {
    const latency = Date.now() - start;
    const status = err?.status || undefined;
    const error = redactError(err?.message || String(err));
    return { ok: false, latency, status, error };
  }
}

async function checkNvidiaHealth(): Promise<ProviderStatus['health']> {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) return { ok: false, error: 'No API key' };
  
  const start = Date.now();
  const model = process.env.NVIDIA_MODEL || 'nvidia/nemotron-3.5-lightning-30b-a3b';
  
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    
    const res = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: { 
        Authorization: `Bearer ${apiKey}`, 
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: 'Say OK' }],
        max_tokens: 10,
        chat_template_kwargs: { enable_thinking: false }
      }),
      signal: controller.signal
    });
    
    clearTimeout(timeout);
    const latency = Date.now() - start;
    
    if (res.ok) {
      return { ok: true, latency, status: res.status };
    }
    
    const errorText = await res.text().catch(() => 'Unknown error');
    return { ok: false, latency, status: res.status, error: redactError(errorText.slice(0, 100)) };
  } catch (err: any) {
    const latency = Date.now() - start;
    const error = redactError(err?.message || String(err));
    return { ok: false, latency, error };
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  if (!isAdminEnabled()) {
    return res.status(503).json({ error: 'Admin disabled' });
  }
  
  const token = extractBearerToken(req.headers.authorization);
  if (!token || !verifyToken(token)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Run health checks in parallel
  const [geminiHealth, nvidiaHealth, settings] = await Promise.all([
    checkGeminiHealth(),
    checkNvidiaHealth(),
    getSettings().catch(() => ({ perIpPerHour: 10, globalPerHour: 200 }))
  ]);
  
  const response: StatusResponse = {
    providers: {
      gemini: {
        configured: !!process.env.GEMINI_API_KEY,
        model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
        health: geminiHealth
      },
      nvidia: {
        configured: !!process.env.NVIDIA_API_KEY,
        model: process.env.NVIDIA_MODEL || 'nvidia/nemotron-3.5-lightning-30b-a3b',
        health: nvidiaHealth
      }
    },
    deployment: {
      environment: process.env.VERCEL_ENV || 'local',
      region: process.env.VERCEL_REGION || 'local',
      gitCommit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || 'n/a',
      gitMessage: process.env.VERCEL_GIT_COMMIT_MESSAGE || 'n/a',
      nodeVersion: process.env.VERCEL_ENV ? process.version : 'local'
    },
    app: {
      questionCounts: {
        quick: 75,
        full: 234
      },
      sectionCount: 23,
      rateLimit: {
        perIpPerHour: settings.perIpPerHour,
        globalPerHour: settings.globalPerHour,
        dbConnected: isDbConnected(),
      }
    }
  };
  
  return res.status(200).json(response);
}
