import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isAdminEnabled, verifyToken, extractBearerToken } from '../_lib/auth.js';
import { getSettings, updateSettings, getDb, initDb } from '../_lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!['GET', 'PUT'].includes(req.method || '')) {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  if (!isAdminEnabled()) {
    return res.status(503).json({ error: 'Admin disabled' });
  }
  
  const token = extractBearerToken(req.headers.authorization);
  if (!token || !verifyToken(token)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const db = getDb();
  if (!db) {
    return res.status(503).json({ error: 'Database not connected' });
  }

  try {
    await initDb();

    if (req.method === 'GET') {
      const settings = await getSettings();
      return res.status(200).json(settings);
    }

    if (req.method === 'PUT') {
      const { perIpPerHour, globalPerHour } = req.body || {};

      // Validate
      if (typeof perIpPerHour !== 'number' || typeof globalPerHour !== 'number') {
        return res.status(400).json({ error: 'Invalid settings format' });
      }

      if (perIpPerHour < 1 || perIpPerHour > 10000) {
        return res.status(400).json({ error: 'perIpPerHour must be between 1 and 10000' });
      }

      if (globalPerHour < 1 || globalPerHour > 10000) {
        return res.status(400).json({ error: 'globalPerHour must be between 1 and 10000' });
      }

      await updateSettings(perIpPerHour, globalPerHour);
      return res.status(200).json({ success: true });
    }
  } catch (error) {
    console.error('Settings error:', error);
    return res.status(500).json({ error: 'Failed to process settings' });
  }
}
