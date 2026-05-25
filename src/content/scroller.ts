export async function scrollToAndStabilize(x: number, y: number): Promise<void> {
  window.scrollTo(x, y);
  await new Promise<void>((resolve) =>
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setTimeout(resolve, 50)),
    ),
  );
}

export function saveScrollPosition(): { x: number; y: number } {
  return { x: window.scrollX, y: window.scrollY };
}

export function restoreScrollPosition(pos: { x: number; y: number }): void {
  window.scrollTo(pos.x, pos.y);
}
