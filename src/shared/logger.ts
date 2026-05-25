const PREFIX = '[CAPTURE]';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

let enabled = true;

export function setLogEnabled(value: boolean): void {
  enabled = value;
}

function log(level: LogLevel, ...args: unknown[]): void {
  if (!enabled) return;
  console[level](PREFIX, ...args);
}

export const logger = {
  debug: (...args: unknown[]) => log('debug', ...args),
  info: (...args: unknown[]) => log('info', ...args),
  warn: (...args: unknown[]) => log('warn', ...args),
  error: (...args: unknown[]) => log('error', ...args),
};
