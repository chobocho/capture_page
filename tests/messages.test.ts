import { describe, it, expect } from 'vitest';
import {
  isValidMessage,
  isCaptureRequest,
  isStitchMessage,
} from '@shared/messages';
import type {
  PopupMessage,
  StitchImagesMsg,
  CaptureCompleteMsg,
  CaptureErrorMsg,
  MeasurePageMsg,
  ScrollToMsg,
  ToggleFixedMsg,
} from '@shared/messages';

describe('isValidMessage', () => {
  it('returns false for null', () => {
    expect(isValidMessage(null)).toBe(false);
  });

  it('returns false for non-object', () => {
    expect(isValidMessage('string')).toBe(false);
    expect(isValidMessage(42)).toBe(false);
    expect(isValidMessage(undefined)).toBe(false);
  });

  it('returns false for object without type', () => {
    expect(isValidMessage({ payload: {} })).toBe(false);
  });

  it('returns false for unknown type', () => {
    expect(isValidMessage({ type: 'UNKNOWN_TYPE' })).toBe(false);
  });

  it('returns true for valid CAPTURE_REQUEST', () => {
    const msg: PopupMessage = {
      type: 'CAPTURE_REQUEST',
      payload: { mode: 'visible', hideFixed: true, saveAs: false },
    };
    expect(isValidMessage(msg)).toBe(true);
  });

  it('returns true for valid CAPTURE_COMPLETE', () => {
    const msg: CaptureCompleteMsg = {
      type: 'CAPTURE_COMPLETE',
      payload: { downloadId: 1 },
    };
    expect(isValidMessage(msg)).toBe(true);
  });

  it('returns true for valid CAPTURE_ERROR', () => {
    const msg: CaptureErrorMsg = {
      type: 'CAPTURE_ERROR',
      payload: { code: 'E_PROTECTED_PAGE', message: 'test' },
    };
    expect(isValidMessage(msg)).toBe(true);
  });

  it('returns true for MEASURE_PAGE', () => {
    const msg: MeasurePageMsg = { type: 'MEASURE_PAGE' };
    expect(isValidMessage(msg)).toBe(true);
  });

  it('returns true for SCROLL_TO', () => {
    const msg: ScrollToMsg = { type: 'SCROLL_TO', payload: { y: 100 } };
    expect(isValidMessage(msg)).toBe(true);
  });

  it('returns true for TOGGLE_FIXED', () => {
    const msg: ToggleFixedMsg = { type: 'TOGGLE_FIXED', payload: { hide: true } };
    expect(isValidMessage(msg)).toBe(true);
  });

  it('returns true for all known message types', () => {
    const types = [
      'CAPTURE_REQUEST', 'CAPTURE_PROGRESS', 'CAPTURE_COMPLETE', 'CAPTURE_ERROR',
      'MEASURE_PAGE', 'MEASURE_RESULT', 'SCROLL_TO', 'SCROLL_DONE',
      'TOGGLE_FIXED', 'TOGGLE_FIXED_DONE', 'GET_ELEMENT_RECT', 'ELEMENT_RECT_RESULT',
      'STITCH_IMAGES', 'STITCH_RESULT', 'STITCH_ERROR',
    ];
    for (const type of types) {
      expect(isValidMessage({ type })).toBe(true);
    }
  });
});

describe('isCaptureRequest', () => {
  it('returns true for CAPTURE_REQUEST', () => {
    const msg: PopupMessage = {
      type: 'CAPTURE_REQUEST',
      payload: { mode: 'fullpage', hideFixed: false, saveAs: true },
    };
    expect(isCaptureRequest(msg)).toBe(true);
  });

  it('returns false for other message types', () => {
    expect(isCaptureRequest({ type: 'MEASURE_PAGE' })).toBe(false);
    expect(isCaptureRequest({ type: 'STITCH_IMAGES' })).toBe(false);
  });

  it('returns false for invalid input', () => {
    expect(isCaptureRequest(null)).toBe(false);
    expect(isCaptureRequest({})).toBe(false);
  });
});

describe('isStitchMessage', () => {
  it('returns true for STITCH_IMAGES', () => {
    const msg: StitchImagesMsg = {
      type: 'STITCH_IMAGES',
      payload: {
        pieces: [],
        pageWidth: 1920,
        pageHeight: 5000,
        viewportHeight: 900,
        dpr: 1,
      },
    };
    expect(isStitchMessage(msg)).toBe(true);
  });

  it('returns false for other types', () => {
    expect(isStitchMessage({ type: 'CAPTURE_REQUEST' })).toBe(false);
  });

  it('returns false for invalid input', () => {
    expect(isStitchMessage(null)).toBe(false);
  });
});
