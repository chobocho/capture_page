import type { CaptureMode, PopupMessage, BackgroundResponse } from '@shared/messages';

const $ = <T extends HTMLElement>(id: string): T =>
  document.getElementById(id) as T;

const btnVisible = $<HTMLButtonElement>('btn-visible');
const btnFullpage = $<HTMLButtonElement>('btn-fullpage');
const btnSelector = $<HTMLButtonElement>('btn-selector');
const selectorRow = $('selector-row');
const selectorInput = $<HTMLInputElement>('selector-input');
const selectorError = $('selector-error');
const optSaveAs = $<HTMLInputElement>('opt-save-as');
const optHideFixed = $<HTMLInputElement>('opt-hide-fixed');
const optClipboard = $<HTMLInputElement>('opt-clipboard');
const statusEl = $('status');
const progressEl = $('progress');
const progressBar = $('progress-bar');
const errorBanner = $('error-banner');
const errorMsg = $('error-msg');
const btnRetry = $<HTMLButtonElement>('btn-retry');

let lastMode: CaptureMode = 'visible';

function applyI18n(): void {
  const msg = chrome.i18n.getMessage;
  $('label-visible').textContent = msg('captureVisible');
  $('label-fullpage').textContent = msg('captureFullpage');
  $('label-selector').textContent = msg('captureSelector');
  $('label-save-as').textContent = msg('optSaveAs');
  $('label-hide-fixed').textContent = msg('optHideFixed');
  $('label-clipboard').textContent = msg('optCopyClipboard');
  selectorInput.placeholder = msg('selectorPlaceholder');
  statusEl.textContent = msg('statusIdle');
}

async function loadOptions(): Promise<void> {
  const result = await chrome.storage.local.get('options');
  const opts = result.options ?? {};
  optSaveAs.checked = opts.saveAs ?? false;
  optHideFixed.checked = opts.hideFixed ?? true;
  optClipboard.checked = opts.copyToClipboard ?? false;
}

async function saveOptions(): Promise<void> {
  await chrome.storage.local.set({
    options: {
      saveAs: optSaveAs.checked,
      hideFixed: optHideFixed.checked,
      copyToClipboard: optClipboard.checked,
    },
  });
}

function setCapturing(active: boolean): void {
  btnVisible.disabled = active;
  btnFullpage.disabled = active;
  btnSelector.disabled = active;
  selectorInput.disabled = active;

  errorBanner.classList.add('hidden');

  if (active) {
    statusEl.className = 'status capturing';
    statusEl.innerHTML = `<span class="spinner"></span>${chrome.i18n.getMessage('statusCapturing', ['0', '0'])}`;
    progressEl.classList.remove('hidden');
    progressBar.style.width = '0%';
  }
}

function setComplete(): void {
  statusEl.className = 'status complete';
  statusEl.textContent = chrome.i18n.getMessage('statusComplete');
  progressEl.classList.add('hidden');
  btnVisible.disabled = false;
  btnFullpage.disabled = false;
  btnSelector.disabled = false;
  selectorInput.disabled = false;

  setTimeout(() => {
    statusEl.className = 'status';
    statusEl.textContent = chrome.i18n.getMessage('statusIdle');
  }, 3000);
}

function setError(message: string): void {
  statusEl.className = 'status error';
  statusEl.textContent = message;
  progressEl.classList.add('hidden');
  errorBanner.classList.remove('hidden');
  errorMsg.textContent = message;
  btnVisible.disabled = false;
  btnFullpage.disabled = false;
  btnSelector.disabled = false;
  selectorInput.disabled = false;
}

function updateProgress(current: number, total: number): void {
  statusEl.innerHTML = `<span class="spinner"></span>${chrome.i18n.getMessage('statusCapturing', [String(current), String(total)])}`;
  if (total > 0) {
    progressBar.style.width = `${Math.round((current / total) * 100)}%`;
  }
}

async function startCapture(mode: CaptureMode): Promise<void> {
  lastMode = mode;
  setCapturing(true);

  const msg: PopupMessage = {
    type: 'CAPTURE_REQUEST',
    payload: {
      mode,
      selector: mode === 'selector' ? selectorInput.value.trim() : undefined,
      hideFixed: optHideFixed.checked,
      saveAs: optSaveAs.checked,
    },
  };

  try {
    const response: BackgroundResponse = await chrome.runtime.sendMessage(msg);
    if (response.type === 'CAPTURE_COMPLETE') {
      setComplete();
    } else if (response.type === 'CAPTURE_ERROR') {
      setError(response.payload.message);
    }
  } catch (err) {
    setError((err as Error).message);
  }
}

chrome.runtime.onMessage.addListener((msg: BackgroundResponse) => {
  if (msg.type === 'CAPTURE_PROGRESS') {
    updateProgress(msg.payload.current, msg.payload.total);
  }
});

btnVisible.addEventListener('click', () => startCapture('visible'));
btnFullpage.addEventListener('click', () => startCapture('fullpage'));
btnSelector.addEventListener('click', () => {
  if (selectorRow.classList.contains('hidden')) {
    selectorRow.classList.remove('hidden');
    selectorInput.focus();
    return;
  }
  const selector = selectorInput.value.trim();
  if (!selector) {
    selectorError.textContent = chrome.i18n.getMessage('errSelectorInvalid');
    selectorError.classList.remove('hidden');
    return;
  }
  selectorError.classList.add('hidden');
  startCapture('selector');
});

btnRetry.addEventListener('click', () => startCapture(lastMode));

[optSaveAs, optHideFixed, optClipboard].forEach((el) =>
  el.addEventListener('change', saveOptions)
);

applyI18n();
loadOptions();
