// Printable setup card. The card lives in the page only while printing (it is built, printed, removed);
// styles/print.css hides the rest of the page and styles the card black on white.
import { h } from './dom.js';
import { scales } from '../core/index.js';
import { t, locale } from './i18n.js';
import { qrSvg } from './qr-svg.js';
import { modeName, modeDetail, modeLabel } from './mode-text.js';
import { runtimeText, cellName } from './runtime-text.js';
import { cellChoice } from './cell-pref.js';

const CARD_ID = 'print-card';

function dateText(date) {
  try { return new Intl.DateTimeFormat(locale(), { dateStyle: 'medium' }).format(date); } catch (error) {
    console.warn('flux-rc: could not format the date', error);
    return date.toDateString();
  }
}

function modeRow(mode, index, group, cells) {
  const level = mode.type === 'level' || mode.type === 'afterburning';
  const runtime = level ? runtimeText(mode, group, cells)?.short : null;
  return h('li', {},
    h('span', { class: 'pc-n' }, index + 1),
    h('span', { class: 'pc-name' }, level ? modeName(mode) : modeLabel(mode)),
    h('span', { class: 'pc-detail' }, level ? modeDetail(mode) : ''),
    h('span', { class: 'pc-run' }, runtime || ''));
}

function groupBlock(config, key) {
  const group = config[key];
  const cells = key === 'dual' ? group.cells : undefined;
  const sub = key === 'single' ? t('groups.single.sub') : t(cells === 'cr123a' ? 'groups.dual.subCr123a' : 'groups.dual.subLiIon');
  const choice = cellChoice(key, cells);
  const cell = choice.valid ? cellName(choice) : null;
  return h('section', { class: 'pc-group' },
    h('h2', {}, t(`groups.${key}.title`), h('span', { class: 'pc-sub' }, sub)),
    h('ol', {}, group.modes.map((m, i) => (m ? modeRow(m, i, key, cells) : null))),
    cell && h('p', { class: 'pc-note' }, t('print.runtimeFor', { cell })));
}

const onOff = (v) => t(v ? 'behaviour.on' : 'behaviour.off');

/** [label, value] pairs: behaviour always, advanced settings only when they are not "keep current". */
export function settingRows(config, { includePin = false } = {}) {
  const rows = [
    [t('behaviour.memory.title'), t(`behaviour.memory.${config.memory}`)],
    [t('behaviour.protection.title'), onOff(config.protection)],
    [t('behaviour.stretch.title'), onOff(config.stretch)],
  ];
  const level = (v) => t('advanced.upTo', { mode: t('mode.level', { level: scales.limitLevel(v) }) });
  const { bounce, switchTimeout, thermal, singleLimit, dualLimit, pin } = config;
  if (bounce.action !== 'keep') {
    rows.push([t('behaviour.bounce.title'), bounce.action === 'off' ? t('behaviour.bounce.off')
      : t('behaviour.bounce.sensitivity', { n: Math.round(scales.bounceSensitivity(bounce.value)) })]);
  }
  if (switchTimeout.action === 'set') rows.push([t('advanced.timeout.title'), t('unit.seconds', { n: scales.timeoutSeconds(switchTimeout.value).toFixed(1) })]);
  if (thermal.action === 'none') rows.push([t('advanced.thermal.title'), t('advanced.none')]);
  if (thermal.action === 'set') {
    const c = scales.thermalCelsius(thermal.value);
    rows.push([t('advanced.thermal.title'), t('advanced.thermal.value', { c: Math.round(c), f: Math.round(scales.celsiusToFahrenheit(c)) })]);
  }
  if (singleLimit.action === 'set') rows.push([t('advanced.singleLimit.title'), level(singleLimit.value)]);
  if (dualLimit.action === 'none') rows.push([t('advanced.dualLimit.title'), t('advanced.none')]);
  if (dualLimit.action === 'set') rows.push([t('advanced.dualLimit.title'), level(dualLimit.value)]);
  if (includePin && pin.action === 'set') rows.push([t('advanced.pin.title'), pin.digits.join('-')]);
  return rows;
}

/** The card element for a config and its short link. */
export function buildCard(config, url, { includePin = false, date = new Date() } = {}) {
  return h('article', { id: CARD_ID, class: 'print-card' },
    h('header', {}, h('span', { class: 'pc-mark' }, t('print.wordmark')), h('span', { class: 'pc-date' }, dateText(date))),
    ['single', 'dual'].filter((k) => config[k].enabled).map((k) => groupBlock(config, k)),
    h('dl', { class: 'pc-settings' }, settingRows(config, { includePin }).map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)])),
    h('footer', {},
      qrSvg(url, t('share.qrLabel')),
      h('p', { class: 'pc-hint' }, t('share.qrHint')),
      h('p', { class: 'pc-link' }, url)));
}

/** Builds the card, opens the browser print view, removes the card afterwards. */
export function printCard(config, url, options) {
  document.getElementById(CARD_ID)?.remove();
  const card = buildCard(config, url, options);
  document.body.append(card);
  window.addEventListener('afterprint', () => card.remove(), { once: true });
  try {
    window.print();
  } catch (error) {
    console.warn('flux-rc: print failed', error);
    card.remove();
  }
}
