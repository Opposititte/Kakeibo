import { describe, expect, it } from 'vitest';

import { formatCurrency, isValidCurrencyCode, sanitizeCurrencyCode } from '../../src/utils/currency.ts';

describe('currency utils', () => {
  it('recognizes valid ISO currency codes', () => {
    expect(isValidCurrencyCode('usd')).toBe(true);
    expect(isValidCurrencyCode('MXN')).toBe(true);
  });

  it('rejects invalid currency codes', () => {
    expect(isValidCurrencyCode('PES')).toBe(false);
    expect(isValidCurrencyCode('$$$')).toBe(false);
    expect(isValidCurrencyCode('')).toBe(false);
  });

  it('formats values with valid currency and locale', () => {
    expect(formatCurrency(5000, 'en-US', 'USD')).toBe('$5,000');
  });

  it('falls back gracefully when currency code is invalid', () => {
    const output = formatCurrency(1234, 'ja-JP', 'PES');
    expect(output).toContain('PES');
    expect(output).toContain('1,234');
  });

  it('falls back gracefully when locale is invalid', () => {
    const output = formatCurrency(9876, 'not-a-locale', 'USD');
    expect(/USD|\$/i.test(output)).toBe(true);
    expect(output.replace(/\D/g, '')).toBe('9876');
  });

  it('sanitizes stored currency codes with a fallback', () => {
    expect(sanitizeCurrencyCode('mxn', 'JPY')).toBe('MXN');
    expect(sanitizeCurrencyCode('ペソ', 'JPY')).toBe('JPY');
  });
});
