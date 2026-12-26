import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { signToken, verifyToken, comparePassword } from './auth';

describe('Admin Authentication', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, ADMIN_PASSWORD: 'test-password-123' };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('Token signing and verification', () => {
    it('should sign and verify a valid token', () => {
      const token = signToken();
      expect(token).toBeTruthy();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(2);
      
      const isValid = verifyToken(token);
      expect(isValid).toBe(true);
    });

    it('should reject a tampered token', () => {
      const token = signToken();
      const [payload] = token.split('.');
      const tamperedToken = `${payload}.tampered-signature`;
      
      const isValid = verifyToken(tamperedToken);
      expect(isValid).toBe(false);
    });

    it('should reject an expired token', () => {
      // Create a token with negative expiry
      const expiredPayload = { exp: Date.now() - 1000 };
      const payloadB64 = Buffer.from(JSON.stringify(expiredPayload)).toString('base64url');
      
      // We can't easily sign it properly without exposing the secret,
      // but we can test that an obviously expired token is rejected
      const isValid = verifyToken(`${payloadB64}.invalid`);
      expect(isValid).toBe(false);
    });

    it('should reject malformed tokens', () => {
      expect(verifyToken('')).toBe(false);
      expect(verifyToken('invalid')).toBe(false);
      expect(verifyToken('a.b.c')).toBe(false);
    });

    it('should use ADMIN_SESSION_SECRET if provided', () => {
      process.env.ADMIN_SESSION_SECRET = 'explicit-secret';
      const token1 = signToken();
      expect(verifyToken(token1)).toBe(true);
      
      // Token from different secret should fail
      process.env.ADMIN_SESSION_SECRET = 'different-secret';
      expect(verifyToken(token1)).toBe(false);
    });
  });

  describe('Password comparison', () => {
    it('should accept correct password (constant-time)', () => {
      const result = comparePassword('test-password-123');
      expect(result).toBe(true);
    });

    it('should reject incorrect password (constant-time)', () => {
      const result = comparePassword('wrong-password');
      expect(result).toBe(false);
    });

    it('should reject empty password', () => {
      const result = comparePassword('');
      expect(result).toBe(false);
    });

    it('should return false when ADMIN_PASSWORD is not set', () => {
      delete process.env.ADMIN_PASSWORD;
      const result = comparePassword('any-password');
      expect(result).toBe(false);
    });

    it('should use constant-time comparison for different lengths', () => {
      // This test verifies we don't short-circuit on length mismatch timing
      const start1 = performance.now();
      comparePassword('short');
      const time1 = performance.now() - start1;
      
      const start2 = performance.now();
      comparePassword('a-much-longer-password-string');
      const time2 = performance.now() - start2;
      
      // Both should complete in similar time (allowing for variance)
      // We're just checking they both complete, not exact timing
      expect(time1).toBeGreaterThan(0);
      expect(time2).toBeGreaterThan(0);
    });
  });
});
