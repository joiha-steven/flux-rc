// Copies text to the clipboard and shows `toastText` on success; a blocked clipboard only logs a warning (callers keep a manual fallback).
import { showToast } from './toast.js';

export async function copyText(text, toastText) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(toastText);
  } catch (error) {
    console.warn('flux-rc: clipboard unavailable', error);
  }
}
