import { describe, it, expect, beforeEach } from 'vitest';
import { measurePage } from '../src/content/measure';

describe('measurePage', () => {
  beforeEach(() => {
    Object.defineProperty(document.documentElement, 'scrollHeight', { value: 3000, configurable: true });
    Object.defineProperty(document.documentElement, 'clientHeight', { value: 900, configurable: true });
    Object.defineProperty(document.documentElement, 'scrollWidth', { value: 1920, configurable: true });
    Object.defineProperty(document.documentElement, 'clientWidth', { value: 1920, configurable: true });
    Object.defineProperty(document.documentElement, 'offsetHeight', { value: 3000, configurable: true });
    Object.defineProperty(document.documentElement, 'offsetWidth', { value: 1920, configurable: true });

    Object.defineProperty(document.body, 'scrollHeight', { value: 2800, configurable: true });
    Object.defineProperty(document.body, 'clientHeight', { value: 2800, configurable: true });
    Object.defineProperty(document.body, 'scrollWidth', { value: 1920, configurable: true });
    Object.defineProperty(document.body, 'clientWidth', { value: 1920, configurable: true });
    Object.defineProperty(document.body, 'offsetHeight', { value: 2800, configurable: true });
    Object.defineProperty(document.body, 'offsetWidth', { value: 1920, configurable: true });

    Object.defineProperty(window, 'innerWidth', { value: 1920, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 900, configurable: true });
    Object.defineProperty(window, 'devicePixelRatio', { value: 1, configurable: true });
    Object.defineProperty(window, 'scrollX', { value: 0, configurable: true });
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
  });

  it('returns correct page dimensions', () => {
    const metrics = measurePage();
    expect(metrics.pageWidth).toBe(1920);
    expect(metrics.pageHeight).toBe(3000);
  });

  it('returns viewport dimensions', () => {
    const metrics = measurePage();
    expect(metrics.viewportWidth).toBe(1920);
    expect(metrics.viewportHeight).toBe(900);
  });

  it('returns DPR', () => {
    const metrics = measurePage();
    expect(metrics.dpr).toBe(1);
  });

  it('handles Retina (DPR=2)', () => {
    Object.defineProperty(window, 'devicePixelRatio', { value: 2, configurable: true });
    const metrics = measurePage();
    expect(metrics.dpr).toBe(2);
  });

  it('returns current scroll position', () => {
    Object.defineProperty(window, 'scrollX', { value: 100, configurable: true });
    Object.defineProperty(window, 'scrollY', { value: 500, configurable: true });
    const metrics = measurePage();
    expect(metrics.scrollX).toBe(100);
    expect(metrics.scrollY).toBe(500);
  });

  it('picks maximum height from body vs documentElement', () => {
    Object.defineProperty(document.body, 'scrollHeight', { value: 5000, configurable: true });
    const metrics = measurePage();
    expect(metrics.pageHeight).toBe(5000);
  });

  it('defaults DPR to 1 when undefined', () => {
    Object.defineProperty(window, 'devicePixelRatio', { value: 0, configurable: true });
    const metrics = measurePage();
    expect(metrics.dpr).toBe(1);
  });
});
