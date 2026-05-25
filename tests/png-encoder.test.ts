import { describe, it, expect, vi } from 'vitest';
import { canvasToBlob, isPngBlob, hasPngMagicBytes } from '@shared/png-encoder';

describe('canvasToBlob', () => {
  it('calls convertToBlob with PNG type', async () => {
    const mockCanvas = {
      convertToBlob: vi.fn().mockResolvedValue(new Blob(['png'], { type: 'image/png' })),
    } as unknown as OffscreenCanvas;

    const blob = await canvasToBlob(mockCanvas);
    expect(mockCanvas.convertToBlob).toHaveBeenCalledWith({ type: 'image/png' });
    expect(blob.type).toBe('image/png');
  });
});

describe('isPngBlob', () => {
  it('returns true for PNG blob', () => {
    const blob = new Blob(['data'], { type: 'image/png' });
    expect(isPngBlob(blob)).toBe(true);
  });

  it('returns false for JPEG blob', () => {
    const blob = new Blob(['data'], { type: 'image/jpeg' });
    expect(isPngBlob(blob)).toBe(false);
  });

  it('returns false for empty type', () => {
    const blob = new Blob(['data']);
    expect(isPngBlob(blob)).toBe(false);
  });
});

describe('hasPngMagicBytes', () => {
  it('returns true for valid PNG magic bytes', async () => {
    const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]);
    const blob = new Blob([pngHeader], { type: 'image/png' });
    expect(await hasPngMagicBytes(blob)).toBe(true);
  });

  it('returns false for non-PNG data', async () => {
    const jpegHeader = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
    const blob = new Blob([jpegHeader], { type: 'image/jpeg' });
    expect(await hasPngMagicBytes(blob)).toBe(false);
  });

  it('returns false for empty blob', async () => {
    const blob = new Blob([new Uint8Array([0, 0, 0, 0])]);
    expect(await hasPngMagicBytes(blob)).toBe(false);
  });
});
