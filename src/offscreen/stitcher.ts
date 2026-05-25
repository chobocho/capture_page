import type { StitchImagesMsg, OffscreenResponse, CropRect } from '@shared/messages';
import { isStitchMessage } from '@shared/messages';

const MAX_CANVAS_PX = 32_767;

async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const response = await fetch(dataUrl);
  return response.blob();
}

export async function stitchImages(
  msg: StitchImagesMsg['payload'],
): Promise<Blob> {
  const { pieces, pageWidth, pageHeight, dpr, cropRect } = msg;

  const canvasW = Math.round(pageWidth * dpr);
  const canvasH = Math.round(pageHeight * dpr);

  if (canvasW > MAX_CANVAS_PX || canvasH > MAX_CANVAS_PX) {
    throw new Error('E_PAGE_TOO_LARGE');
  }

  const canvas = new OffscreenCanvas(canvasW, canvasH);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Failed to get 2d context');

  for (const piece of pieces) {
    const blob = await dataUrlToBlob(piece.dataUrl);
    const bitmap = await createImageBitmap(blob);

    const destY = Math.round(piece.y * dpr);
    const remainingH = canvasH - destY;
    const drawH = Math.min(bitmap.height, remainingH);

    ctx.drawImage(
      bitmap,
      0, 0, bitmap.width, drawH,
      0, destY, bitmap.width, drawH,
    );

    bitmap.close();
  }

  if (cropRect) {
    return cropCanvas(canvas, cropRect, dpr);
  }

  return canvas.convertToBlob({ type: 'image/png' });
}

async function cropCanvas(
  source: OffscreenCanvas,
  rect: CropRect,
  dpr: number,
): Promise<Blob> {
  const cropW = Math.round(rect.width * dpr);
  const cropH = Math.round(rect.height * dpr);
  const cropX = Math.round(rect.x * dpr);
  const cropY = Math.round(rect.y * dpr);

  const cropTarget = new OffscreenCanvas(cropW, cropH);
  const ctx = cropTarget.getContext('2d');
  if (!ctx) throw new Error('Failed to get 2d context for crop');

  ctx.drawImage(
    source,
    cropX, cropY, cropW, cropH,
    0, 0, cropW, cropH,
  );

  return cropTarget.convertToBlob({ type: 'image/png' });
}

chrome.runtime.onMessage.addListener(
  (msg: unknown, _sender, sendResponse: (response: OffscreenResponse) => void) => {
    if (!isStitchMessage(msg)) return false;

    stitchImages(msg.payload)
      .then((blob) => {
        const blobUrl = URL.createObjectURL(blob);
        sendResponse({ type: 'STITCH_RESULT', payload: { blobUrl } });
      })
      .catch((err) => {
        const code = (err as Error).message === 'E_PAGE_TOO_LARGE'
          ? 'E_PAGE_TOO_LARGE' as const
          : 'E_PROTECTED_PAGE' as const;
        sendResponse({
          type: 'STITCH_ERROR',
          payload: { code, message: (err as Error).message },
        });
      });

    return true;
  },
);
