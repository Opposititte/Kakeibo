const normalizeNumericString = (value) => value
    .replace(/[０-９]/g, (digit) => String.fromCharCode(digit.charCodeAt(0) - 0xFEE0))
    .replace(/，/g, ',')
    .replace(/．/g, '.')
    .replace(/－/g, '-');
export const formatCurrency = (amount, locale, currency) => new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0
}).format(amount);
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
