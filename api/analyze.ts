import type { VercelRequest, VercelResponse } from '@vercel/node';
import { analyzeProfile } from './_lib/analyze';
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
  
  const result = await analyzeProfile(profile, clientIp);
  
  if ('error' in result) {
    return res.status(result.status).json({ error: result.error });
  }
  
  return res.status(200).json(result);
}
