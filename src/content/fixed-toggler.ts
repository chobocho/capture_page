type RestoreFn = () => void;

export function toggleFixedElements(hide: boolean): RestoreFn {
  const restorers: Array<() => void> = [];
  const elements = document.querySelectorAll<HTMLElement>('*');

  for (const el of elements) {
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed' || cs.position === 'sticky') {
      const prevPosition = el.style.position;
      if (hide) {
        el.style.position = 'absolute';
      }
      restorers.push(() => {
        el.style.position = prevPosition;
      });
    }
  }

  return () => restorers.forEach((fn) => fn());
}
