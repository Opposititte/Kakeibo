import { describe, expect, it } from 'vitest';

import { isValidLocale, sanitizeLocale } from '../../src/utils/validation.ts';

describe('validation utils', () => {
  it('validates supported locales', () => {
    expect(isValidLocale('ja-JP')).toBe(true);
    expect(isValidLocale('')).toBe(false);
    expect(isValidLocale('invalid-locale')).toBe(false);
  });

  it('sanitizes locales with a fallback', () => {
    expect(sanitizeLocale('en-US', 'ja-JP')).toBe('en-US');
    expect(sanitizeLocale('ペソ', 'ja-JP')).toBe('ja-JP');
    expect(sanitizeLocale(undefined, 'ja-JP')).toBe('ja-JP');
  });
});
