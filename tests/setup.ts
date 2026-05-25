import { vi } from 'vitest';

const chromeMock = {
  runtime: {
    onMessage: {
      addListener: vi.fn(),
      removeListener: vi.fn(),
    },
    sendMessage: vi.fn().mockResolvedValue(undefined),
    getContexts: vi.fn().mockResolvedValue([]),
    ContextType: { OFFSCREEN_DOCUMENT: 'OFFSCREEN_DOCUMENT' },
  },
  tabs: {
    captureVisibleTab: vi.fn().mockResolvedValue('data:image/png;base64,fake'),
    query: vi.fn().mockResolvedValue([{ id: 1, url: 'https://example.com', title: 'Example', windowId: 1 }]),
    sendMessage: vi.fn(),
  },
  downloads: {
    download: vi.fn().mockResolvedValue(1),
  },
  storage: {
    local: {
      get: vi.fn().mockResolvedValue({}),
      set: vi.fn().mockResolvedValue(undefined),
    },
  },
  offscreen: {
    createDocument: vi.fn().mockResolvedValue(undefined),
    closeDocument: vi.fn().mockResolvedValue(undefined),
    Reason: { CANVAS: 'CANVAS' },
  },
  scripting: {
    executeScript: vi.fn().mockResolvedValue(undefined),
  },
  i18n: {
    getMessage: vi.fn((key: string) => key),
  },
  commands: {
    onCommand: {
      addListener: vi.fn(),
    },
  },
};

Object.defineProperty(globalThis, 'chrome', {
  value: chromeMock,
  writable: true,
  configurable: true,
});
