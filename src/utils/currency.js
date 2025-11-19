const normalizeNumericString = (value) => value
    .replace(/[\uFF10-\uFF19\uFF21-\uFF3A\uFF0E\uFF0D]/g, (digit) => String.fromCharCode(digit.charCodeAt(0) - 0xfee0))
    .replace(/\uFF0C/g, ',')
    .replace(/\uFF0E/g, '.')
    .replace(/\uFF0D/g, '-');
const CURRENCY_CODE_PATTERN = /^[A-Z]{3}$/;
const intlWithSupportedValues = Intl;
const supportedCurrencySet = typeof intlWithSupportedValues.supportedValuesOf === 'function'
    ? new Set(intlWithSupportedValues.supportedValuesOf('currency'))
    : null;
const formatNumberSafely = (amount, locale) => {
    try {
        return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(amount);
    }
    catch {
        return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(amount);
    }
};
export const normalizeCurrencyCode = (currency) => currency?.trim().toUpperCase() ?? '';
export const isValidCurrencyCode = (currency) => {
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
    }
    catch {
        return false;
    }
};
export const sanitizeCurrencyCode = (currency, fallback) => {
    const normalized = normalizeCurrencyCode(currency);
    return isValidCurrencyCode(normalized) ? normalized : fallback;
};
export const formatCurrency = (amount, locale, currency) => {
    const normalizedCurrency = normalizeCurrencyCode(currency);
    if (isValidCurrencyCode(normalizedCurrency)) {
        try {
            return new Intl.NumberFormat(locale, {
                style: 'currency',
                currency: normalizedCurrency,
                maximumFractionDigits: 0
            }).format(amount);
        }
        catch {
            try {
                return new Intl.NumberFormat(undefined, {
                    style: 'currency',
                    currency: normalizedCurrency,
                    maximumFractionDigits: 0
                }).format(amount);
            }
            catch {
                // fall through to manual fallback
            }
        }
    }
    const formattedNumber = formatNumberSafely(amount, locale);
    return normalizedCurrency ? `${normalizedCurrency} ${formattedNumber}` : formattedNumber;
};
export const parseNumericInput = (value) => {
    const normalizedSource = normalizeNumericString(value);
    const normalized = normalizedSource.replace(/[^\d.-]/g, '');
    if (normalized.trim() === '')
        return null;
    const parsed = Number(normalized);
    return Number.isNaN(parsed) ? null : parsed;
};
export const formatAmountInput = (value) => {
    const normalized = normalizeNumericString(value);
    const cleaned = normalized.replace(/[^0-9.]/g, '');
    if (!cleaned)
        return '';
    const [integerPart = '', fractionalPart] = cleaned.split('.');
    const formattedInteger = integerPart.length > 0 ? Number(integerPart).toLocaleString() : '0';
    if (fractionalPart !== undefined) {
        return `${formattedInteger}.${fractionalPart}`;
    }
    return formattedInteger;
};
