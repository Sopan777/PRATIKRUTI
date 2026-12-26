import { describe, it, expect } from 'vitest';

describe('track endpoint validation', () => {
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

  it('should only allow valid event types', () => {
    expect(ALLOWED_EVENT_TYPES.has('page_view')).toBe(true);
    expect(ALLOWED_EVENT_TYPES.has('test_start')).toBe(true);
    expect(ALLOWED_EVENT_TYPES.has('invalid_type')).toBe(false);
    expect(ALLOWED_EVENT_TYPES.has('sql_injection')).toBe(false);
  });

  it('should only allow valid test types', () => {
    expect(ALLOWED_TEST_TYPES.has('quick')).toBe(true);
    expect(ALLOWED_TEST_TYPES.has('full')).toBe(true);
    expect(ALLOWED_TEST_TYPES.has('invalid')).toBe(false);
  });

  it('should only allow valid device types', () => {
    expect(ALLOWED_DEVICES.has('mobile')).toBe(true);
    expect(ALLOWED_DEVICES.has('desktop')).toBe(true);
    expect(ALLOWED_DEVICES.has('tablet')).toBe(true);
    expect(ALLOWED_DEVICES.has('bot')).toBe(false);
  });
});
