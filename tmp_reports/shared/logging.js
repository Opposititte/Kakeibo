const LOG_PREFIX = '[HouseWage]';
const log = (message, options = {}) => {
    const { scope, level = 'info', context } = options;
    const timestamp = new Date().toISOString();
    const scopedMessage = scope ? `${scope}: ${message}` : message;
    const payload = context ? [scopedMessage, context] : [scopedMessage];
    // eslint-disable-next-line no-console
    console[level](`${LOG_PREFIX} ${timestamp}`, ...payload);
};
export const createLoggedFunction = (fn, scope) => (...args) => {
    log('function_called', { scope, level: 'debug', context: { args } });
    try {
        const result = fn(...args);
        log('function_completed', { scope, level: 'debug' });
        return result;
    }
    catch (error) {
        log('function_failed', {
            scope,
            level: 'error',
            context: { error }
        });
        throw error;
    }
};
export const Logger = {
    debug: (message, options) => log(message, { ...options, level: 'debug' }),
    info: (message, options) => log(message, { ...options, level: 'info' }),
    warn: (message, options) => log(message, { ...options, level: 'warn' }),
    error: (message, options) => log(message, { ...options, level: 'error' })
};
