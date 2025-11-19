const normalizeNumericString = (value: string): string =>
  value
    .replace(
      /[\uFF10-\uFF19\uFF21-\uFF3A\uFF0E\uFF0D]/g,
      (digit) => String.fromCharCode(digit.charCodeAt(0) - 0xfee0)
    )
    .replace(/\uFF0C/g, ',')
    .replace(/\uFF0E/g, '.')
    .replace(/\uFF0D/g, '-');

const CURRENCY_CODE_PATTERN = /^[A-Z]{3}$/;

type IntlWithSupportedValues = typeof Intl & {
  supportedValuesOf?: (key: 'currency' | 'unit' | 'collation' | 'timeZone' | 'calendar') => string[];
};

const intlWithSupportedValues = Intl as IntlWithSupportedValues;
const supportedCurrencySet: Set<string> | null =
  typeof intlWithSupportedValues.supportedValuesOf === 'function'
    ? new Set(intlWithSupportedValues.supportedValuesOf('currency'))
    : null;

const formatNumberSafely = (amount: number, locale: string): string => {
  try {
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(amount);
  } catch {
    return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(amount);
  }
};

export const normalizeCurrencyCode = (currency: string | undefined): string =>
  currency?.trim().toUpperCase() ?? '';

export const isValidCurrencyCode = (currency: string): boolean => {
  const normalized = normalizeCurrencyCode(currency);
  if (!normalized || !CURRENCY_CODE_PATTERN.test(normalized)) {
    return false;
  }

  if (supportedCurrencySet) {
    return supportedCurrencySet.has(normalized);
  }

  try {
    new Intl.NumberFormat('en', {
      style: 'currency',
      currency: normalized,
      maximumFractionDigits: 0
    }).format(0);
    return true;
  } catch {
    return false;
  }
};

export const sanitizeCurrencyCode = (currency: string | undefined, fallback: string): string => {
  const normalized = normalizeCurrencyCode(currency);
  return isValidCurrencyCode(normalized) ? normalized : fallback;
};

export const formatCurrency = (amount: number, locale: string, currency: string) => {
  const normalizedCurrency = normalizeCurrencyCode(currency);
  if (isValidCurrencyCode(normalizedCurrency)) {
    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: normalizedCurrency,
        maximumFractionDigits: 0
      }).format(amount);
    } catch {
      try {
        return new Intl.NumberFormat(undefined, {
          style: 'currency',
          currency: normalizedCurrency,
          maximumFractionDigits: 0
        }).format(amount);
      } catch {
        // fall through to manual fallback
      }
    }
  }

  const formattedNumber = formatNumberSafely(amount, locale);
  return normalizedCurrency ? `${normalizedCurrency} ${formattedNumber}` : formattedNumber;
};

export const parseNumericInput = (value: string): number | null => {
  const normalizedSource = normalizeNumericString(value);
  const normalized = normalizedSource.replace(/[^\d.-]/g, '');
  if (normalized.trim() === '') return null;
  const parsed = Number(normalized);
  return Number.isNaN(parsed) ? null : parsed;
};

export const formatAmountInput = (value: string): string => {
  const normalized = normalizeNumericString(value);
  const cleaned = normalized.replace(/[^0-9.]/g, '');
  if (!cleaned) return '';

  const [integerPart = '', fractionalPart] = cleaned.split('.');
  const formattedInteger = integerPart.length > 0 ? Number(integerPart).toLocaleString() : '0';

  if (fractionalPart !== undefined) {
    return `${formattedInteger}.${fractionalPart}`;
  }

  return formattedInteger;
};
