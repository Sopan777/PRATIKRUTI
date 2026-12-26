import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isAdminEnabled, checkLoginRateLimit, comparePassword, signToken } from '../_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  if (!isAdminEnabled()) {
    return res.status(503).json({ error: 'Admin disabled' });
  }
  
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || 
             (req.headers['x-real-ip'] as string) || 
             'unknown';
  
  if (!checkLoginRateLimit(ip)) {
    return res.status(429).json({ error: 'Too many login attempts' });
  }
  
  const { password } = req.body;
  
  if (!password || typeof password !== 'string') {
    return res.status(400).json({ error: 'Password required' });
  }
  
  if (!comparePassword(password)) {
    return res.status(401).json({ error: 'Invalid password' });
  }
  
  const token = signToken();
  
  return res.status(200).json({ token });
}
