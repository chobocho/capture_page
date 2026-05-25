import { measurePage } from './measure';
import { scrollToAndStabilize } from './scroller';
import { toggleFixedElements } from './fixed-toggler';
import type { ContentMessage, CropRect } from '@shared/messages';

if (!window.__CAPTURE_EXT_INJECTED__) {
  window.__CAPTURE_EXT_INJECTED__ = true;

  let pendingRestore: (() => void) | null = null;

  chrome.runtime.onMessage.addListener(
    (msg: ContentMessage, _sender, sendResponse) => {
      switch (msg.type) {
        case 'MEASURE_PAGE': {
          const metrics = measurePage();
          sendResponse({ type: 'MEASURE_RESULT', payload: metrics });
          return false;
        }

        case 'SCROLL_TO': {
          scrollToAndStabilize(0, msg.payload.y).then(() => {
            sendResponse({ type: 'SCROLL_DONE' });
          });
          return true;
        }

        case 'TOGGLE_FIXED': {
          if (msg.payload.hide) {
            pendingRestore = toggleFixedElements(true);
          } else if (pendingRestore) {
            pendingRestore();
            pendingRestore = null;
          }
          sendResponse({ type: 'TOGGLE_FIXED_DONE' });
          return false;
        }

        case 'GET_ELEMENT_RECT': {
          const el = document.querySelector(msg.payload.selector);
          if (!el) {
            sendResponse({
              type: 'ELEMENT_RECT_RESULT',
              payload: { rect: null, error: 'Element not found' },
            });
            return false;
          }
          const domRect = el.getBoundingClientRect();
          const rect: CropRect = {
            x: domRect.left + window.scrollX,
            y: domRect.top + window.scrollY,
            width: domRect.width,
            height: domRect.height,
          };
          sendResponse({ type: 'ELEMENT_RECT_RESULT', payload: { rect } });
          return false;
        }
      }
      return false;
    },
  );
}
