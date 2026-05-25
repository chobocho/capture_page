export type CaptureMode = 'visible' | 'fullpage' | 'selector';

export type ErrorCode =
  | 'E_PROTECTED_PAGE'
  | 'E_QUOTA_EXCEEDED'
  | 'E_PERMISSION_DENIED'
  | 'E_PAGE_TOO_LARGE'
  | 'E_SELECTOR_INVALID';

export interface PageMetrics {
  pageWidth: number;
  pageHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  dpr: number;
  scrollX: number;
  scrollY: number;
}

export interface CaptureOptions {
  mode: CaptureMode;
  selector?: string;
  hideFixed: boolean;
  saveAs: boolean;
}

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Popup -> Background
export interface PopupMessage {
  type: 'CAPTURE_REQUEST';
  payload: CaptureOptions;
}

// Background -> Popup responses
export interface CaptureProgressMsg {
  type: 'CAPTURE_PROGRESS';
  payload: { current: number; total: number };
}

export interface CaptureCompleteMsg {
  type: 'CAPTURE_COMPLETE';
  payload: { downloadId: number };
}

export interface CaptureErrorMsg {
  type: 'CAPTURE_ERROR';
  payload: { code: ErrorCode; message: string };
}

export type BackgroundResponse =
  | CaptureProgressMsg
  | CaptureCompleteMsg
  | CaptureErrorMsg;

// Background -> Content Script
export interface MeasurePageMsg {
  type: 'MEASURE_PAGE';
}

export interface ScrollToMsg {
  type: 'SCROLL_TO';
  payload: { y: number };
}

export interface ToggleFixedMsg {
  type: 'TOGGLE_FIXED';
  payload: { hide: boolean };
}

export interface GetElementRectMsg {
  type: 'GET_ELEMENT_RECT';
  payload: { selector: string };
}

// Content Script -> Background responses
export interface MeasureResultMsg {
  type: 'MEASURE_RESULT';
  payload: PageMetrics;
}

export interface ScrollDoneMsg {
  type: 'SCROLL_DONE';
}

export interface ToggleFixedDoneMsg {
  type: 'TOGGLE_FIXED_DONE';
}

export interface ElementRectResultMsg {
  type: 'ELEMENT_RECT_RESULT';
  payload: { rect: CropRect | null; error?: string };
}

export type ContentMessage =
  | MeasurePageMsg
  | ScrollToMsg
  | ToggleFixedMsg
  | GetElementRectMsg;

export type ContentResponse =
  | MeasureResultMsg
  | ScrollDoneMsg
  | ToggleFixedDoneMsg
  | ElementRectResultMsg;

// Background -> Offscreen
export interface StitchPiece {
  y: number;
  dataUrl: string;
}

export interface StitchImagesMsg {
  type: 'STITCH_IMAGES';
  payload: {
    pieces: StitchPiece[];
    pageWidth: number;
    pageHeight: number;
    viewportHeight: number;
    dpr: number;
    cropRect?: CropRect;
  };
}

export interface StitchResultMsg {
  type: 'STITCH_RESULT';
  payload: { blobUrl: string };
}

export interface StitchErrorMsg {
  type: 'STITCH_ERROR';
  payload: { code: ErrorCode; message: string };
}

export type OffscreenMessage = StitchImagesMsg;
export type OffscreenResponse = StitchResultMsg | StitchErrorMsg;

const VALID_TYPES = new Set([
  'CAPTURE_REQUEST',
  'CAPTURE_PROGRESS',
  'CAPTURE_COMPLETE',
  'CAPTURE_ERROR',
  'MEASURE_PAGE',
  'MEASURE_RESULT',
  'SCROLL_TO',
  'SCROLL_DONE',
  'TOGGLE_FIXED',
  'TOGGLE_FIXED_DONE',
  'GET_ELEMENT_RECT',
  'ELEMENT_RECT_RESULT',
  'STITCH_IMAGES',
  'STITCH_RESULT',
  'STITCH_ERROR',
]);

export function isValidMessage(msg: unknown): boolean {
  if (typeof msg !== 'object' || msg === null) return false;
  const obj = msg as Record<string, unknown>;
  return typeof obj.type === 'string' && VALID_TYPES.has(obj.type);
}

export function isStitchMessage(msg: unknown): msg is StitchImagesMsg {
  return isValidMessage(msg) && (msg as { type: string }).type === 'STITCH_IMAGES';
}

export function isCaptureRequest(msg: unknown): msg is PopupMessage {
  return isValidMessage(msg) && (msg as { type: string }).type === 'CAPTURE_REQUEST';
}
