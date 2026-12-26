import { createHmac, timingSafeEqual, randomBytes, createHash } from 'crypto';

interface TokenPayload {
  exp: number;
}

const TOKEN_LIFETIME = 8 * 60 * 60 * 1000; // 8 hours

function getSecret(): string {
  const explicit = process.env.ADMIN_SESSION_SECRET;
  if (explicit) return explicit;
  const pwd = process.env.ADMIN_PASSWORD;
  if (!pwd) throw new Error('ADMIN_PASSWORD not configured');
  return createHash('sha256').update(pwd).digest('hex');
}

export function signToken(): string {
  const exp = Date.now() + TOKEN_LIFETIME;
  const payload: TokenPayload = { exp };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const secret = getSecret();
  const signature = createHmac('sha256', secret).update(payloadB64).digest('base64url');
  return `${payloadB64}.${signature}`;
}

export function verifyToken(token: string): boolean {
  try {
    const [payloadB64, signature] = token.split('.');
    if (!payloadB64 || !signature) return false;
    
    const secret = getSecret();
    const expected = createHmac('sha256', secret).update(payloadB64).digest('base64url');
    
    // Constant-time comparison
    if (expected.length !== signature.length) return false;
    const bufExpected = Buffer.from(expected);
    const bufGiven = Buffer.from(signature);
    if (!timingSafeEqual(bufExpected, bufGiven)) return false;
    
    const payload: TokenPayload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString());
    if (payload.exp < Date.now()) return false;
    
    return true;
  } catch {
    return false;
  }
}

export function comparePassword(given: string): boolean {
  const pwd = process.env.ADMIN_PASSWORD;
  if (!pwd) return false;
  
  // Constant-time comparison
  const bufGiven = Buffer.from(given);
  const bufExpected = Buffer.from(pwd);
  
  if (bufGiven.length !== bufExpected.length) {
    // Still compare to prevent timing leak
    timingSafeEqual(Buffer.alloc(32), Buffer.alloc(32));
    return false;
  }
  
  return timingSafeEqual(bufGiven, bufExpected);
}

// In-memory rate limiter for login attempts
const loginAttempts = new Map<string, number[]>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - WINDOW_MS;
  
  const attempts = loginAttempts.get(ip) || [];
  const recentAttempts = attempts.filter(t => t > windowStart);
  
  if (recentAttempts.length >= MAX_ATTEMPTS) {
    return false;
  }
  
  recentAttempts.push(now);
  loginAttempts.set(ip, recentAttempts);
  return true;
}

export function isAdminEnabled(): boolean {
  return !!process.env.ADMIN_PASSWORD;
}

export function extractBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader) return null;
  const match = /^Bearer\s+(.+)$/i.exec(authHeader);
  return match ? match[1] : null;
}
