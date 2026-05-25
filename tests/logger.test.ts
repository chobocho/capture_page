import { describe, it, expect, vi, beforeEach } from 'vitest';
import { logger, setLogEnabled } from '@shared/logger';

describe('logger', () => {
  beforeEach(() => {
    setLogEnabled(true);
    vi.spyOn(console, 'debug').mockImplementation(() => {});
    vi.spyOn(console, 'info').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('logs debug messages with prefix', () => {
    logger.debug('test message');
    expect(console.debug).toHaveBeenCalledWith('[CAPTURE]', 'test message');
  });

  it('logs info messages with prefix', () => {
    logger.info('info msg');
    expect(console.info).toHaveBeenCalledWith('[CAPTURE]', 'info msg');
  });

  it('logs warn messages with prefix', () => {
    logger.warn('warning');
    expect(console.warn).toHaveBeenCalledWith('[CAPTURE]', 'warning');
  });

  it('logs error messages with prefix', () => {
    logger.error('error msg');
    expect(console.error).toHaveBeenCalledWith('[CAPTURE]', 'error msg');
  });

  it('supports multiple arguments', () => {
    logger.info('a', 'b', 123);
    expect(console.info).toHaveBeenCalledWith('[CAPTURE]', 'a', 'b', 123);
  });

  it('does not log when disabled', () => {
    setLogEnabled(false);
    logger.info('should not appear');
    expect(console.info).not.toHaveBeenCalled();
  });

  it('resumes logging when re-enabled', () => {
    setLogEnabled(false);
    setLogEnabled(true);
    logger.info('back');
    expect(console.info).toHaveBeenCalledWith('[CAPTURE]', 'back');
  });
});
