import { describe, it, expect, beforeEach } from 'vitest';
import { toggleFixedElements } from '../src/content/fixed-toggler';

describe('toggleFixedElements', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('changes fixed elements to absolute when hiding', () => {
    const el = document.createElement('div');
    el.style.position = 'fixed';
    document.body.appendChild(el);

    Object.defineProperty(window, 'getComputedStyle', {
      value: () => ({ position: 'fixed' }),
      configurable: true,
    });

    toggleFixedElements(true);
    expect(el.style.position).toBe('absolute');
  });

  it('changes sticky elements to absolute when hiding', () => {
    const el = document.createElement('div');
    el.style.position = 'sticky';
    document.body.appendChild(el);

    Object.defineProperty(window, 'getComputedStyle', {
      value: () => ({ position: 'sticky' }),
      configurable: true,
    });

    toggleFixedElements(true);
    expect(el.style.position).toBe('absolute');
  });

  it('restores original position when calling restore function', () => {
    const el = document.createElement('div');
    el.style.position = 'fixed';
    document.body.appendChild(el);

    Object.defineProperty(window, 'getComputedStyle', {
      value: () => ({ position: 'fixed' }),
      configurable: true,
    });

    const restore = toggleFixedElements(true);
    expect(el.style.position).toBe('absolute');

    restore();
    expect(el.style.position).toBe('fixed');
  });

  it('does not modify static elements', () => {
    const el = document.createElement('div');
    el.style.position = 'static';
    document.body.appendChild(el);

    Object.defineProperty(window, 'getComputedStyle', {
      value: () => ({ position: 'static' }),
      configurable: true,
    });

    toggleFixedElements(true);
    expect(el.style.position).toBe('static');
  });

  it('handles multiple fixed elements', () => {
    const el1 = document.createElement('div');
    const el2 = document.createElement('div');
    el1.style.position = 'fixed';
    el2.style.position = 'sticky';
    document.body.appendChild(el1);
    document.body.appendChild(el2);

    let callCount = 0;
    Object.defineProperty(window, 'getComputedStyle', {
      value: (target: HTMLElement) => {
        callCount++;
        if (target === el1) return { position: 'fixed' };
        if (target === el2) return { position: 'sticky' };
        return { position: 'static' };
      },
      configurable: true,
    });

    const restore = toggleFixedElements(true);
    expect(el1.style.position).toBe('absolute');
    expect(el2.style.position).toBe('absolute');

    restore();
    expect(el1.style.position).toBe('fixed');
    expect(el2.style.position).toBe('sticky');
  });

  it('returns a no-op restore when no fixed elements exist', () => {
    Object.defineProperty(window, 'getComputedStyle', {
      value: () => ({ position: 'static' }),
      configurable: true,
    });

    const restore = toggleFixedElements(true);
    expect(() => restore()).not.toThrow();
  });
});
