// Which cell the runtime estimate assumes, per group. A browser preference only: it is not part of
// the config, so it never reaches share links, saved setups or the programming signal.
import { readPref, writePref } from './storage.js';
import { CELL_SIZES, MAH_RANGE } from '../core/index.js';

const slot = (group, cells) => (group === 'single' ? 'single' : `dual-${cells}`);
const DEFAULT_SIZE = { 'li-ion': '18650', cr123a: 'cr123a' };

/** The sizes a group can choose from, plus 'custom'. */
export function sizeChoices(group, cells) {
  return [...CELL_SIZES[group === 'dual' ? cells : 'li-ion'], { id: 'custom' }];
}

/** Estimate options for a group: { group, cells, size } or { group, cells, mAh } for a custom capacity, plus `custom` (raw text). */
export function cellChoice(group, cells = 'li-ion') {
  const type = group === 'dual' ? cells : 'li-ion';
  const key = slot(group, cells);
  const stored = readPref(`flux-rc:cell:${key}`, DEFAULT_SIZE[type]);
  const custom = readPref(`flux-rc:mah:${key}`, '');
  if (stored === 'custom') {
    const mAh = /^\d{1,5}$/.test(custom) ? Number(custom) : NaN;
    return { group, cells, mAh, size: 'custom', custom, valid: mAh >= MAH_RANGE.min && mAh <= MAH_RANGE.max };
  }
  const size = CELL_SIZES[type].some((c) => c.id === stored) ? stored : DEFAULT_SIZE[type];
  return { group, cells, size, custom, valid: true };
}

export function saveCellSize(group, cells, size) { writePref(`flux-rc:cell:${slot(group, cells)}`, size); }
export function saveCustomMah(group, cells, text) { writePref(`flux-rc:mah:${slot(group, cells)}`, text); }
