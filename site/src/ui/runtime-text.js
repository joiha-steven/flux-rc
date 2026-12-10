// Runtime estimate as words: a short line for tiles and a longer one for the picker and screen readers.
import { estimateRuntime, roundRuntime } from '../core/index.js';
import { t } from './i18n.js';
import { cellChoice } from './cell-pref.js';

const UNITS = { min: 'runtime.unit.min', h: 'runtime.unit.h', d: 'runtime.unit.d' };
const number = (n) => String(Number(n.toFixed(1)));

function range(minHours, maxHours, upTo) {
  const r = roundRuntime(minHours, maxHours);
  const unit = t(UNITS[r.unit]);
  if (upTo || r.min === r.max) return t('runtime.value', { n: number(upTo ? r.max : r.min), unit });
  return t('runtime.range', { min: number(r.min), max: number(r.max), unit });
}

export function cellName(choice) {
  if (choice.size === 'custom') return t('runtime.cell.custom', { mAh: choice.custom });
  return choice.size === 'cr123a' ? t('runtime.cell.cr123a') : choice.size;
}

/** { short, detail, pre, value } for a mode (pre = small qualifier above the figure, null when the value is a phrase), or null when there is nothing to say (blinking modes, empty slots, a bad custom capacity). */
export function runtimeText(mode, group, cells) {
  const choice = cellChoice(group, cells);
  if (!choice.valid) return null;
  const r = estimateRuntime(mode, choice);
  const cell = cellName(choice);
  if (r.reason === 'tooLow') return { short: t('runtime.tooLow'), pre: null, value: t('runtime.tooLow'), detail: t('runtime.tooLow.detail') };
  if (r.reason === 'cellLimit') return { short: t('runtime.cellLimit'), pre: null, value: t('runtime.cellLimit'), detail: t('runtime.cellLimit.detail') };
  if (r.minHours === undefined) return null;
  if (r.reason === 'heatLimited') {
    const text = range(r.minHours, r.maxHours, true); // heat sets a ceiling, so only the top of the range is said
    return { short: t('runtime.atMost', { range: text }), pre: t('runtime.pre.atMost'), value: text, detail: t(r.capped ? 'runtime.heat.capped' : 'runtime.heat.detail', { range: text, cell }) };
  }
  if (r.upperBound) {
    const text = range(r.minHours, r.maxHours, true);
    return { short: t('runtime.atMost', { range: text }), pre: t('runtime.pre.atMost'), value: text, detail: t('runtime.optimistic.detail', { range: text, cell }) };
  }
  const text = range(r.minHours, r.maxHours);
  return { short: t('runtime.about', { range: text }), pre: t('runtime.pre.about'), value: text, detail: t('runtime.about.detail', { range: text, cell }) };
}
