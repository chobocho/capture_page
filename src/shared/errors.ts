import type { ErrorCode } from './messages';

export class CaptureError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly recoverable: boolean = false,
  ) {
    super(message);
    this.name = 'CaptureError';
  }
}

const PROTECTED_PREFIXES = [
  'chrome://',
  'chrome-extension://',
  'https://chrome.google.com/webstore',
  'https://chromewebstore.google.com',
  'about:',
  'edge://',
  'brave://',
  'devtools://',
];

export function isProtectedUrl(url: string): boolean {
  return PROTECTED_PREFIXES.some((prefix) => url.startsWith(prefix));
}

const ERROR_MESSAGES: Record<ErrorCode, string> = {
  E_PROTECTED_PAGE: 'This page cannot be captured.',
  E_QUOTA_EXCEEDED: 'Capture rate limit exceeded.',
  E_PERMISSION_DENIED: 'Download permission denied.',
  E_PAGE_TOO_LARGE: 'Page is too large (max 32,767px).',
  E_SELECTOR_INVALID: 'No matching element found.',
};

export function getErrorMessage(code: ErrorCode): string {
  return ERROR_MESSAGES[code];
}
