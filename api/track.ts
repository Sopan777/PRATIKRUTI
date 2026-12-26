import type { VercelRequest, VercelResponse } from '@vercel/node';
import { trackEvent } from './_lib/db.js';

const ALLOWED_EVENT_TYPES = new Set([
  'page_view',
  'test_start',
  'test_complete',
  'pdf_download',
  'share_click',
  'rate_limited',
]);

const ALLOWED_TEST_TYPES = new Set(['quick', 'full']);
const ALLOWED_DEVICES = new Set(['mobile', 'desktop', 'tablet']);

// In-memory throttle for track endpoint (60 events/min per IP)
const trackThrottle = new Map<string, number[]>();
const TRACK_LIMIT = 60;
const TRACK_WINDOW_MS = 60 * 1000;

function checkTrackThrottle(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - TRACK_WINDOW_MS;
  
  const events = trackThrottle.get(ip) || [];
  const recentEvents = events.filter(t => t > windowStart);
  
  if (recentEvents.length >= TRACK_LIMIT) {
    return false;
  }
  
  recentEvents.push(now);
  trackThrottle.set(ip, recentEvents);
  return true;
}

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

  // Throttle check
  const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || 
                   req.socket?.remoteAddress || 
                   'unknown';
  
  if (!checkTrackThrottle(clientIp)) {
    return res.status(429).json({ error: 'Too many events' });
  }

  // Validate body size (max 1KB)
  const body = req.body;
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Invalid body' });
  }

  const bodySize = JSON.stringify(body).length;
  if (bodySize > 1024) {
    return res.status(413).json({ error: 'Body too large' });
  }

  // Validate event type
  const { type, path, testType, device, guna, dosha, nakshatra, raashi, gotra } = body;
  
  if (!type || !ALLOWED_EVENT_TYPES.has(type)) {
    return res.status(400).json({ error: 'Invalid event type' });
  }

  // Validate optional fields
  if (testType && !ALLOWED_TEST_TYPES.has(testType)) {
    return res.status(400).json({ error: 'Invalid test type' });
  }

  if (device && !ALLOWED_DEVICES.has(device)) {
    return res.status(400).json({ error: 'Invalid device' });
  }

  // Track the event (best-effort, fails silently)
  await trackEvent({
    type,
    path: typeof path === 'string' ? path.slice(0, 100) : undefined,
    testType,
    device,
    guna: typeof guna === 'string' ? guna.slice(0, 50) : undefined,
    dosha: typeof dosha === 'string' ? dosha.slice(0, 50) : undefined,
    nakshatra: typeof nakshatra === 'string' ? nakshatra.slice(0, 50) : undefined,
    raashi: typeof raashi === 'string' ? raashi.slice(0, 50) : undefined,
    gotra: typeof gotra === 'string' ? gotra.slice(0, 50) : undefined,
  });

  return res.status(204).end();
}
