import { describe, it, expect, vi, beforeEach } from 'vitest';
import { scrollToAndStabilize, saveScrollPosition, restoreScrollPosition } from '../src/content/scroller';

describe('scroller', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    Object.defineProperty(window, 'scrollX', { value: 0, configurable: true });
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });

    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      cb(0);
      return 0;
    });
  });

  describe('scrollToAndStabilize', () => {
    it('calls scrollTo with given coordinates', async () => {
      await scrollToAndStabilize(0, 500);
      expect(window.scrollTo).toHaveBeenCalledWith(0, 500);
    });

    it('resolves after stabilization delay', async () => {
      const start = Date.now();
      await scrollToAndStabilize(0, 0);
      const elapsed = Date.now() - start;
      expect(elapsed).toBeGreaterThanOrEqual(40);
    });
  });

  describe('saveScrollPosition', () => {
    it('returns current scroll coordinates', () => {
      Object.defineProperty(window, 'scrollX', { value: 100, configurable: true });
      Object.defineProperty(window, 'scrollY', { value: 200, configurable: true });
      const pos = saveScrollPosition();
      expect(pos).toEqual({ x: 100, y: 200 });
    });
  });

  describe('restoreScrollPosition', () => {
    it('calls scrollTo with saved coordinates', () => {
      restoreScrollPosition({ x: 50, y: 300 });
      expect(window.scrollTo).toHaveBeenCalledWith(50, 300);
    });
  });
});
