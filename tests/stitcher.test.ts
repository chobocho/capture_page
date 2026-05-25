import { describe, it, expect, vi, beforeEach } from 'vitest';
import { stitchImages } from '../src/offscreen/stitcher';

class MockOffscreenCanvas {
  width: number;
  height: number;
  private drawCalls: unknown[] = [];

  constructor(w: number, h: number) {
    this.width = w;
    this.height = h;
  }

  getContext() {
    return {
      drawImage: (...args: unknown[]) => {
        this.drawCalls.push(args);
      },
    };
  }

  convertToBlob() {
    const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    return Promise.resolve(new Blob([pngHeader], { type: 'image/png' }));
  }

  getDrawCalls() {
    return this.drawCalls;
  }
}

class MockImageBitmap {
  width: number;
  height: number;
  closed = false;

  constructor(w: number, h: number) {
    this.width = w;
    this.height = h;
  }

  close() {
    this.closed = true;
  }
}

beforeEach(() => {
  (globalThis as unknown as Record<string, unknown>).OffscreenCanvas = MockOffscreenCanvas;

  (globalThis as unknown as Record<string, unknown>).createImageBitmap = vi.fn(
    () => Promise.resolve(new MockImageBitmap(1920, 900)),
  );

  (globalThis as unknown as Record<string, unknown>).fetch = vi.fn(() =>
    Promise.resolve({
      blob: () => Promise.resolve(new Blob(['fake'], { type: 'image/png' })),
    }),
  );
});

describe('stitchImages', () => {
  it('stitches a single piece (visible capture passthrough)', async () => {
    const blob = await stitchImages({
      pieces: [{ y: 0, dataUrl: 'data:image/png;base64,fake' }],
      pageWidth: 1920,
      pageHeight: 900,
      viewportHeight: 900,
      dpr: 1,
    });
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe('image/png');
  });

  it('stitches 3 equal-height pieces', async () => {
    const pieces = [
      { y: 0, dataUrl: 'data:image/png;base64,a' },
      { y: 900, dataUrl: 'data:image/png;base64,b' },
      { y: 1800, dataUrl: 'data:image/png;base64,c' },
    ];
    const blob = await stitchImages({
      pieces,
      pageWidth: 1920,
      pageHeight: 2700,
      viewportHeight: 900,
      dpr: 1,
    });
    expect(blob).toBeInstanceOf(Blob);
  });

  it('handles DPR scaling', async () => {
    const blob = await stitchImages({
      pieces: [{ y: 0, dataUrl: 'data:image/png;base64,fake' }],
      pageWidth: 1920,
      pageHeight: 900,
      viewportHeight: 900,
      dpr: 2,
    });
    expect(blob).toBeInstanceOf(Blob);
  });

  it('throws E_PAGE_TOO_LARGE for oversized canvas', async () => {
    await expect(
      stitchImages({
        pieces: [],
        pageWidth: 1920,
        pageHeight: 40000,
        viewportHeight: 900,
        dpr: 1,
      }),
    ).rejects.toThrow('E_PAGE_TOO_LARGE');
  });

  it('throws E_PAGE_TOO_LARGE when DPR causes overflow', async () => {
    await expect(
      stitchImages({
        pieces: [],
        pageWidth: 1920,
        pageHeight: 20000,
        viewportHeight: 900,
        dpr: 2,
      }),
    ).rejects.toThrow('E_PAGE_TOO_LARGE');
  });

  it('produces PNG blob with correct magic bytes', async () => {
    const blob = await stitchImages({
      pieces: [{ y: 0, dataUrl: 'data:image/png;base64,fake' }],
      pageWidth: 1920,
      pageHeight: 900,
      viewportHeight: 900,
      dpr: 1,
    });
    const buffer = await blob.slice(0, 4).arrayBuffer();
    const bytes = new Uint8Array(buffer);
    expect(bytes[0]).toBe(0x89);
    expect(bytes[1]).toBe(0x50);
    expect(bytes[2]).toBe(0x4e);
    expect(bytes[3]).toBe(0x47);
  });

  it('calls bitmap.close() for each piece', async () => {
    const mockBitmap = new MockImageBitmap(1920, 900);
    (globalThis as unknown as Record<string, unknown>).createImageBitmap = vi.fn(
      () => Promise.resolve(mockBitmap),
    );

    await stitchImages({
      pieces: [{ y: 0, dataUrl: 'data:image/png;base64,fake' }],
      pageWidth: 1920,
      pageHeight: 900,
      viewportHeight: 900,
      dpr: 1,
    });

    expect(mockBitmap.closed).toBe(true);
  });

  it('handles crop rect for selector capture', async () => {
    const blob = await stitchImages({
      pieces: [{ y: 0, dataUrl: 'data:image/png;base64,fake' }],
      pageWidth: 1920,
      pageHeight: 900,
      viewportHeight: 900,
      dpr: 1,
      cropRect: { x: 100, y: 50, width: 800, height: 400 },
    });
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe('image/png');
  });
});
