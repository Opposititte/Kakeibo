type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogOptions {
  scope?: string;
  level?: LogLevel;
  context?: Record<string, unknown>;
}

const LOG_PREFIX = '[HouseWage]';

const log = (message: string, options: LogOptions = {}) => {
  const { scope, level = 'info', context } = options;
  const timestamp = new Date().toISOString();
  const scopedMessage = scope ? `${scope}: ${message}` : message;
  const payload = context ? [scopedMessage, context] : [scopedMessage];

  // eslint-disable-next-line no-console
  console[level](`${LOG_PREFIX} ${timestamp}`, ...payload);
};

export const createLoggedFunction =
  <Args extends unknown[], Return>(
    fn: (...args: Args) => Return,
    scope: string
  ) =>
  (...args: Args): Return => {
    log('function_called', { scope, level: 'debug', context: { args } });
    try {
      const result = fn(...args);
      log('function_completed', { scope, level: 'debug' });
      return result;
    } catch (error) {
      log('function_failed', {
        scope,
        level: 'error',
        context: { error }
      });
      throw error;
    }
  };

export const Logger = {
  debug: (message: string, options?: Omit<LogOptions, 'level'>) =>
    log(message, { ...options, level: 'debug' }),
  info: (message: string, options?: Omit<LogOptions, 'level'>) =>
    log(message, { ...options, level: 'info' }),
  warn: (message: string, options?: Omit<LogOptions, 'level'>) =>
    log(message, { ...options, level: 'warn' }),
  error: (message: string, options?: Omit<LogOptions, 'level'>) =>
    log(message, { ...options, level: 'error' })
};
