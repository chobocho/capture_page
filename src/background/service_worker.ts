import { logger } from '@shared/logger';
import { CaptureError, isProtectedUrl } from '@shared/errors';
import type {
  PopupMessage,
  BackgroundResponse,
  CaptureMode,
  CaptureOptions,
  PageMetrics,
  StitchPiece,
  MeasureResultMsg,
  ScrollDoneMsg,
  ToggleFixedDoneMsg,
  ElementRectResultMsg,
  OffscreenResponse,
  CropRect,
} from '@shared/messages';
import { isCaptureRequest } from '@shared/messages';

const CAPTURE_DELAY_MS = 120;
const MAX_RETRIES = 3;
const BASE_BACKOFF_MS = 200;
const MAX_CANVAS_PX = 32_767;

function generateFilename(tabTitle: string): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const ts = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const safe = tabTitle.replace(/[^a-zA-Z0-9ㄱ-ㆎ가-힣_-]/g, '_').slice(0, 50);
  return `screenshot_${ts}_${safe}.png`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function captureWithRetry(windowId: number): Promise<string> {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await chrome.tabs.captureVisibleTab(windowId, { format: 'png' });
    } catch (err) {
      if (attempt === MAX_RETRIES) throw err;
      const msg = (err as Error).message ?? '';
      if (!msg.includes('MAX_CAPTURE')) throw err;
      const delay = BASE_BACKOFF_MS * Math.pow(2, attempt);
      logger.warn(`Quota exceeded, retry ${attempt + 1}/${MAX_RETRIES} after ${delay}ms`);
      await sleep(delay);
    }
  }
  throw new CaptureError('E_QUOTA_EXCEEDED', 'Capture quota exceeded after retries');
}

async function getActiveTab(): Promise<chrome.tabs.Tab> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) throw new Error('No active tab');
  return tab;
}

async function injectContentScript(tabId: number): Promise<void> {
  await chrome.scripting.executeScript({
    target: { tabId },
    files: ['content/content.js'],
  });
}

async function sendToTab<T>(tabId: number, msg: unknown): Promise<T> {
  return chrome.tabs.sendMessage(tabId, msg) as Promise<T>;
}

function sendProgressToPopup(current: number, total: number): void {
  chrome.runtime.sendMessage({
    type: 'CAPTURE_PROGRESS',
    payload: { current, total },
  }).catch(() => {});
}

async function ensureOffscreenDocument(): Promise<void> {
  const contexts = await chrome.runtime.getContexts({
    contextTypes: [chrome.runtime.ContextType.OFFSCREEN_DOCUMENT],
  });
  if (contexts.length > 0) return;

  await chrome.offscreen.createDocument({
    url: 'offscreen/offscreen.html',
    reasons: [chrome.offscreen.Reason.CANVAS],
    justification: 'Stitching captured viewport images into full-page PNG',
  });
}

async function closeOffscreenDocument(): Promise<void> {
  const contexts = await chrome.runtime.getContexts({
    contextTypes: [chrome.runtime.ContextType.OFFSCREEN_DOCUMENT],
  });
  if (contexts.length > 0) {
    await chrome.offscreen.closeDocument();
  }
}

async function captureVisible(options: CaptureOptions): Promise<BackgroundResponse> {
  const tab = await getActiveTab();
  if (!tab.url || isProtectedUrl(tab.url)) {
    throw new CaptureError('E_PROTECTED_PAGE', chrome.i18n.getMessage('errProtectedPage'));
  }

  const dataUrl = await captureWithRetry(tab.windowId);
  const filename = generateFilename(tab.title ?? 'page');

  const downloadId = await chrome.downloads.download({
    url: dataUrl,
    filename,
    saveAs: options.saveAs,
  });

  return { type: 'CAPTURE_COMPLETE', payload: { downloadId } };
}

async function captureFullPage(options: CaptureOptions): Promise<BackgroundResponse> {
  const tab = await getActiveTab();
  if (!tab.id || !tab.url || isProtectedUrl(tab.url)) {
    throw new CaptureError('E_PROTECTED_PAGE', chrome.i18n.getMessage('errProtectedPage'));
  }

  const tabId = tab.id;
  await injectContentScript(tabId);

  const measureResult = await sendToTab<MeasureResultMsg>(tabId, { type: 'MEASURE_PAGE' });
  const metrics = measureResult.payload;

  if (metrics.pageHeight * metrics.dpr > MAX_CANVAS_PX) {
    throw new CaptureError('E_PAGE_TOO_LARGE', chrome.i18n.getMessage('errPageTooLarge'));
  }

  let cropRect: CropRect | undefined;
  if (options.mode === 'selector' && options.selector) {
    const rectResult = await sendToTab<ElementRectResultMsg>(tabId, {
      type: 'GET_ELEMENT_RECT',
      payload: { selector: options.selector },
    });
    if (!rectResult.payload.rect) {
      throw new CaptureError('E_SELECTOR_INVALID', chrome.i18n.getMessage('errSelectorInvalid'));
    }
    cropRect = rectResult.payload.rect;
  }

  if (options.hideFixed) {
    await sendToTab<ToggleFixedDoneMsg>(tabId, { type: 'TOGGLE_FIXED', payload: { hide: true } });
  }

  const totalPieces = Math.ceil(metrics.pageHeight / metrics.viewportHeight);
  const pieces: StitchPiece[] = [];

  try {
    for (let i = 0; i < totalPieces; i++) {
      const y = i * metrics.viewportHeight;
      await sendToTab<ScrollDoneMsg>(tabId, { type: 'SCROLL_TO', payload: { y } });
      await sleep(CAPTURE_DELAY_MS);
      const dataUrl = await captureWithRetry(tab.windowId);
      pieces.push({ y, dataUrl });
      sendProgressToPopup(i + 1, totalPieces);
    }
  } finally {
    if (options.hideFixed) {
      await sendToTab<ToggleFixedDoneMsg>(tabId, { type: 'TOGGLE_FIXED', payload: { hide: false } });
    }
    await sendToTab<ScrollDoneMsg>(tabId, {
      type: 'SCROLL_TO',
      payload: { y: metrics.scrollY },
    });
  }

  await ensureOffscreenDocument();

  const stitchResult = await chrome.runtime.sendMessage({
    type: 'STITCH_IMAGES',
    payload: {
      pieces,
      pageWidth: metrics.pageWidth,
      pageHeight: metrics.pageHeight,
      viewportHeight: metrics.viewportHeight,
      dpr: metrics.dpr,
      cropRect,
    },
  }) as OffscreenResponse;

  if (stitchResult.type === 'STITCH_ERROR') {
    throw new CaptureError(
      stitchResult.payload.code,
      stitchResult.payload.message,
    );
  }

  const filename = generateFilename(tab.title ?? 'page');
  const downloadId = await chrome.downloads.download({
    url: stitchResult.payload.blobUrl,
    filename,
    saveAs: options.saveAs,
  });

  await closeOffscreenDocument();

  return { type: 'CAPTURE_COMPLETE', payload: { downloadId } };
}

async function handleCaptureRequest(options: CaptureOptions): Promise<BackgroundResponse> {
  if (options.mode === 'visible') {
    return captureVisible(options);
  }
  return captureFullPage(options);
}

chrome.runtime.onMessage.addListener(
  (msg: unknown, _sender: chrome.runtime.MessageSender, sendResponse: (response: BackgroundResponse) => void) => {
    if (!isCaptureRequest(msg)) return false;

    const popup = msg as PopupMessage;
    handleCaptureRequest(popup.payload)
      .then(sendResponse)
      .catch((err) => {
        logger.error('Capture failed:', err);
        const code = err instanceof CaptureError ? err.code : 'E_PROTECTED_PAGE';
        const message = err instanceof CaptureError ? err.message : (err as Error).message;
        sendResponse({
          type: 'CAPTURE_ERROR',
          payload: { code, message },
        });
      });

    return true;
  },
);

chrome.commands.onCommand.addListener((command: string) => {
  const modeMap: Record<string, CaptureMode> = {
    'capture-visible': 'visible',
    'capture-fullpage': 'fullpage',
  };
  const mode = modeMap[command];
  if (!mode) return;

  chrome.storage.local.get('options').then((result) => {
    const opts = result.options ?? {};
    handleCaptureRequest({
      mode,
      hideFixed: opts.hideFixed ?? true,
      saveAs: opts.saveAs ?? false,
    }).catch((err) => logger.error('Command capture failed:', err));
  });
});

logger.info('Service worker initialized');
