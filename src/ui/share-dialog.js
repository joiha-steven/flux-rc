// Share link dialog: the link, a Copy button, its QR code and the printable card.
import { h } from './dom.js';
import { openDialog } from './dialog.js';
import { shareUrl } from './share.js';
import { defaultConfig } from '../core/index.js';
import { showToast } from './toast.js';
import { qrSvg } from './qr-svg.js';
import { printCard } from './print-card.js';
import { t } from './i18n.js';

/** Without "Include PIN" the card's QR and link must not carry the PIN either: they get a copy whose PIN is left unchanged. */
export function cardSource(config, url, includePin) {
  if (includePin || config.pin.action !== 'set') return [config, url];
  // The short code stores digits even for "keep", so the digits go back to the defaults too.
  const safe = { ...config, pin: { action: 'keep', digits: [...defaultConfig().pin.digits] } };
  return [safe, shareUrl(safe)];
}

async function copy(url) {
  try {
    await navigator.clipboard.writeText(url);
    showToast(t('toast.linkCopied'));
  } catch (error) {
    console.warn('flux-rc: clipboard unavailable', error);
  }
}

/** Opens the dialog and tries to copy the link at once; if the clipboard is blocked the field is still there to copy by hand. */
export function shareLink(config) {
  const url = shareUrl(config);
  const ui = { includePin: false };
  const hasPin = config.pin.action === 'set';
  const dlg = openDialog(t('share.title'), () => [
    h('p', { class: 'hint' }, t('share.hint')),
    h('div', { class: 'inline-form' },
      h('input', { type: 'text', class: 'readonly-link', readOnly: true, value: url, 'aria-label': t('share.field'), onfocus: (e) => e.target.select() }),
      h('button', { type: 'button', class: 'btn', 'data-k': 'copy', onclick: () => copy(url) }, t('share.copy'))),
    h('figure', { class: 'share-qr' }, qrSvg(url, t('share.qrLabel')), h('figcaption', { class: 'hint' }, t('share.qrHint'))),
    h('div', { class: 'share-print' },
      hasPin && h('label', { class: 'check-row' },
        h('input', { type: 'checkbox', checked: ui.includePin, 'data-k': 'include-pin', onchange: (e) => { ui.includePin = e.target.checked; } }),
        h('span', {}, t('share.includePin'))),
      hasPin && h('p', { class: 'hint' }, t('share.includePinHint')),
      h('button', { type: 'button', class: 'btn', 'data-k': 'print', onclick: () => printCard(...cardSource(config, url, ui.includePin), { includePin: ui.includePin }) }, t('share.print'))),
  ], { initialFocus: 'input', className: 'dlg-share' });
  copy(url);
  return dlg;
}
