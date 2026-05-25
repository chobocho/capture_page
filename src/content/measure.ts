import type { PageMetrics } from '@shared/messages';

export function measurePage(): PageMetrics {
  const doc = document.documentElement;
  const body = document.body;

  const pageWidth = Math.max(
    body.scrollWidth,
    doc.scrollWidth,
    body.offsetWidth,
    doc.offsetWidth,
    body.clientWidth,
    doc.clientWidth,
  );

  const pageHeight = Math.max(
    body.scrollHeight,
    doc.scrollHeight,
    body.offsetHeight,
    doc.offsetHeight,
    body.clientHeight,
    doc.clientHeight,
  );

  return {
    pageWidth,
    pageHeight,
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    dpr: window.devicePixelRatio || 1,
    scrollX: window.scrollX,
    scrollY: window.scrollY,
  };
}
