import { neon } from '@neondatabase/serverless';
import { createHmac } from 'crypto';

let _dbClient: ReturnType<typeof neon> | null = null;
let _dbError: Error | null = null;

export function getDb() {
  if (_dbError) return null;
  if (_dbClient) return _dbClient;

  const url = process.env.DATABASE_URL;
  if (!url) {
    _dbError = new Error('DATABASE_URL not configured');
    return null;
  }

  try {
    _dbClient = neon(url);
    return _dbClient;
  } catch (err) {
    _dbError = err instanceof Error ? err : new Error(String(err));
    console.error('Database connection failed:', _dbError);
    return null;
  }
}

export function isDbConnected(): boolean {
  return getDb() !== null;
}

// Initialize tables idempotently
export async function initDb(): Promise<void> {
  const db = getDb();
  if (!db) throw new Error('Database not available');

  await db(`
    CREATE TABLE IF NOT EXISTS events (
      id BIGSERIAL PRIMARY KEY,
      ts TIMESTAMPTZ DEFAULT NOW(),
      type TEXT NOT NULL,
      path TEXT,
      test_type TEXT,
      device TEXT,
      provider TEXT,
      model TEXT,
      duration_ms INT,
      guna TEXT,
      dosha TEXT,
      nakshatra TEXT,
      raashi TEXT,
      gotra TEXT,
      ok BOOLEAN
    )
  `);

  await db(`CREATE INDEX IF NOT EXISTS idx_events_type_ts ON events(type, ts)`);

  await db(`
    CREATE TABLE IF NOT EXISTS rate_limits (
      key TEXT NOT NULL,
      window_start TIMESTAMPTZ NOT NULL,
      count INT NOT NULL DEFAULT 0,
      PRIMARY KEY (key, window_start)
    )
  `);

  await db(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);

  // Insert default settings if not exists
  await db(`
    INSERT INTO settings (key, value)
    VALUES ('per_ip_per_hour', '10'), ('global_per_hour', '200')
    ON CONFLICT (key) DO NOTHING
  `);
}

// Hash IP address to prevent storing raw IPs
export function hashKey(ip: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET || 
    (process.env.ADMIN_PASSWORD ? 
      require('crypto').createHash('sha256').update(process.env.ADMIN_PASSWORD).digest('hex') : 
      'fallback-secret');
  return createHmac('sha256', secret).update(ip).digest('hex').slice(0, 16);
}

// Clean up old rate limit records (older than 48h)
export async function cleanupRateLimits(): Promise<void> {
  const db = getDb();
  if (!db) return;

  try {
    await db(`DELETE FROM rate_limits WHERE window_start < NOW() - INTERVAL '48 hours'`);
  } catch (err) {
    console.error('Rate limit cleanup failed:', err);
  }
}

// Track an analytics event
export interface TrackEventParams {
  type: string;
  path?: string;
  testType?: 'quick' | 'full';
  device?: 'mobile' | 'desktop' | 'tablet';
  provider?: string;
  model?: string;
  durationMs?: number;
  guna?: string;
  dosha?: string;
  nakshatra?: string;
  raashi?: string;
  gotra?: string;
  ok?: boolean;
}

export async function trackEvent(params: TrackEventParams): Promise<void> {
  const db = getDb();
  if (!db) return; // Fail silently if DB not available

  try {
    await initDb(); // Ensure tables exist
    
    await db(
      `INSERT INTO events (type, path, test_type, device, provider, model, duration_ms, guna, dosha, nakshatra, raashi, gotra, ok)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [
        params.type,
        params.path || null,
        params.testType || null,
        params.device || null,
        params.provider || null,
        params.model || null,
        params.durationMs || null,
        params.guna || null,
        params.dosha || null,
        params.nakshatra || null,
        params.raashi || null,
        params.gotra || null,
        params.ok !== undefined ? params.ok : null,
      ]
    );
  } catch (err) {
    console.error('Track event failed:', err);
  }
}

// Get settings
export async function getSettings(): Promise<{ perIpPerHour: number; globalPerHour: number }> {
  const db = getDb();
  if (!db) return { perIpPerHour: 10, globalPerHour: 200 };

  try {
    await initDb();
    const rows = await db(`SELECT key, value FROM settings WHERE key IN ('per_ip_per_hour', 'global_per_hour')`);
    
    const perIpPerHour = parseInt(rows.find((r: any) => r.key === 'per_ip_per_hour')?.value || '10', 10);
    const globalPerHour = parseInt(rows.find((r: any) => r.key === 'global_per_hour')?.value || '200', 10);
    
    return { perIpPerHour, globalPerHour };
  } catch (err) {
    console.error('Get settings failed:', err);
    return { perIpPerHour: 10, globalPerHour: 200 };
  }
}

// Update settings
export async function updateSettings(perIpPerHour: number, globalPerHour: number): Promise<void> {
  const db = getDb();
  if (!db) throw new Error('Database not available');

  await initDb();
  
  await db(
    `INSERT INTO settings (key, value) VALUES ('per_ip_per_hour', $1)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [String(perIpPerHour)]
  );
  
  await db(
    `INSERT INTO settings (key, value) VALUES ('global_per_hour', $1)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [String(globalPerHour)]
  );
}

// Check and increment rate limit atomically
export interface RateLimitResult {
  allowed: boolean;
  count: number;
  limit: number;
}

export async function checkRateLimit(ip: string): Promise<RateLimitResult> {
  const db = getDb();
  
  // Fall back to default if DB not available
  if (!db) {
    return { allowed: true, count: 0, limit: 10 };
  }

  try {
    await initDb();
    const settings = await getSettings();
    
    const ipKey = 'ip:' + hashKey(ip);
    const globalKey = 'global';
    const windowStart = new Date();
    windowStart.setMinutes(0, 0, 0); // Start of current hour

    // Check and increment per-IP limit
    const ipResult = await db(
      `INSERT INTO rate_limits (key, window_start, count)
       VALUES ($1, $2, 1)
       ON CONFLICT (key, window_start)
       DO UPDATE SET count = rate_limits.count + 1
       RETURNING count`,
      [ipKey, windowStart.toISOString()]
    );

    const ipCount = ipResult[0]?.count || 0;
    
    if (ipCount > settings.perIpPerHour) {
      return { allowed: false, count: ipCount, limit: settings.perIpPerHour };
    }

    // Check and increment global limit
    const globalResult = await db(
      `INSERT INTO rate_limits (key, window_start, count)
       VALUES ($1, $2, 1)
       ON CONFLICT (key, window_start)
       DO UPDATE SET count = rate_limits.count + 1
       RETURNING count`,
      [globalKey, windowStart.toISOString()]
    );

    const globalCount = globalResult[0]?.count || 0;
    
    if (globalCount > settings.globalPerHour) {
      return { allowed: false, count: globalCount, limit: settings.globalPerHour };
    }

    // Opportunistically clean up old records (non-blocking)
    cleanupRateLimits().catch(() => {});

    return { allowed: true, count: ipCount, limit: settings.perIpPerHour };
  } catch (err) {
    console.error('Rate limit check failed:', err);
    // Fail open - allow request if DB error
    return { allowed: true, count: 0, limit: 10 };
  }
}

// Get current hour's global count
export async function getCurrentHourGlobalCount(): Promise<{ count: number; limit: number }> {
  const db = getDb();
  if (!db) return { count: 0, limit: 200 };

  try {
    await initDb();
    const settings = await getSettings();
    
    const windowStart = new Date();
    windowStart.setMinutes(0, 0, 0);

    const result = await db(
      `SELECT count FROM rate_limits WHERE key = 'global' AND window_start = $1`,
      [windowStart.toISOString()]
    );

    return { count: result[0]?.count || 0, limit: settings.globalPerHour };
  } catch (err) {
    console.error('Get global count failed:', err);
    return { count: 0, limit: 200 };
  }
}
