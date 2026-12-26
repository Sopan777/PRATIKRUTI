import type { VercelRequest, VercelResponse } from '@vercel/node';
import { analyzeProfile } from './_lib/analyze.js';
import type { Profile } from '../src/lib/types';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  const profile = req.body?.profile as Profile | undefined;
  
  if (!profile) {
    return res.status(400).json({ error: 'Missing profile data' });
  }
  
  const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || 
                   req.socket?.remoteAddress || 
                   'unknown';
  
  try {
    const result = await analyzeProfile(profile, clientIp);
    return res.status(200).json({ report: result.report, provider: result.provider, model: result.model });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    if (message.includes('Rate limit')) {
      return res.status(429).json({ error: message });
    }
    if (message.includes('Invalid') || message.includes('missing')) {
      return res.status(400).json({ error: message });
    }
    return res.status(500).json({ error: message });
  }
}
