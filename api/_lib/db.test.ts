import { describe, it, expect, vi, beforeEach } from 'vitest';
import { hashKey } from './db';

describe('db module', () => {
  describe('hashKey', () => {
    beforeEach(() => {
      vi.stubEnv('ADMIN_PASSWORD', 'test-password-12345');
      vi.stubEnv('ADMIN_SESSION_SECRET', '');
    });

    it('should hash IP address without storing it raw', () => {
      const ip = '192.168.1.1';
      const hashed = hashKey(ip);
      
      expect(hashed).toBeTruthy();
      expect(hashed).not.toContain(ip);
      expect(hashed.length).toBeLessThanOrEqual(16);
    });

    it('should produce consistent hashes for the same IP', () => {
      const ip = '192.168.1.1';
      const hash1 = hashKey(ip);
      const hash2 = hashKey(ip);
      
      expect(hash1).toBe(hash2);
    });

    it('should produce different hashes for different IPs', () => {
      const ip1 = '192.168.1.1';
      const ip2 = '192.168.1.2';
      
      const hash1 = hashKey(ip1);
      const hash2 = hashKey(ip2);
      
      expect(hash1).not.toBe(hash2);
    });

    it('should not expose raw IP in the hash', () => {
      const ip = '10.0.0.1';
      const hashed = hashKey(ip);
      
      // Hash should not contain the full IP
      expect(hashed).not.toContain(ip);
      
      // Hash should be hex and much shorter than the original
      expect(hashed).toMatch(/^[0-9a-f]{16}$/);
    });
  });
});
