import { describe, it, expect } from 'vitest';
import { CaptureError, isProtectedUrl, getErrorMessage } from '@shared/errors';

describe('CaptureError', () => {
  it('creates error with code and message', () => {
    const err = new CaptureError('E_PROTECTED_PAGE', 'Cannot capture');
    expect(err.code).toBe('E_PROTECTED_PAGE');
    expect(err.message).toBe('Cannot capture');
    expect(err.name).toBe('CaptureError');
    expect(err.recoverable).toBe(false);
  });

  it('supports recoverable flag', () => {
    const err = new CaptureError('E_QUOTA_EXCEEDED', 'Rate limited', true);
    expect(err.recoverable).toBe(true);
  });

  it('is instanceof Error', () => {
    const err = new CaptureError('E_PROTECTED_PAGE', 'test');
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(CaptureError);
  });
});

describe('isProtectedUrl', () => {
  it('detects chrome:// URLs', () => {
    expect(isProtectedUrl('chrome://settings')).toBe(true);
    expect(isProtectedUrl('chrome://extensions')).toBe(true);
  });

  it('detects chrome-extension:// URLs', () => {
    expect(isProtectedUrl('chrome-extension://abc123/popup.html')).toBe(true);
  });

  it('detects Chrome Web Store', () => {
    expect(isProtectedUrl('https://chrome.google.com/webstore/category')).toBe(true);
    expect(isProtectedUrl('https://chromewebstore.google.com/detail/abc')).toBe(true);
  });

  it('detects about: URLs', () => {
    expect(isProtectedUrl('about:blank')).toBe(true);
  });

  it('detects edge:// URLs', () => {
    expect(isProtectedUrl('edge://settings')).toBe(true);
  });

  it('detects devtools:// URLs', () => {
    expect(isProtectedUrl('devtools://panel')).toBe(true);
  });

  it('allows normal URLs', () => {
    expect(isProtectedUrl('https://example.com')).toBe(false);
    expect(isProtectedUrl('http://localhost:3000')).toBe(false);
    expect(isProtectedUrl('https://github.com')).toBe(false);
  });
});

describe('getErrorMessage', () => {
  it('returns message for each error code', () => {
    const codes = [
      'E_PROTECTED_PAGE',
      'E_QUOTA_EXCEEDED',
      'E_PERMISSION_DENIED',
      'E_PAGE_TOO_LARGE',
      'E_SELECTOR_INVALID',
    ] as const;

    for (const code of codes) {
      const msg = getErrorMessage(code);
      expect(typeof msg).toBe('string');
      expect(msg.length).toBeGreaterThan(0);
    }
  });
});
