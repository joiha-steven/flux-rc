// Per-group cell choice for the runtime estimate, with an info note. Kept in browser prefs, not in the config.
import { h } from '../dom.js';
import { selectField } from '../controls.js';
import { icon } from '../icons.js';
import { t } from '../i18n.js';
import { MAH_RANGE, CELL_SIZES } from '../../core/index.js';
import { cellChoice, sizeChoices, saveCellSize, saveCustomMah } from '../cell-pref.js';

const noteOpen = { single: false, dual: false };

function sizeLabel(group, cells, id) {
  if (id === 'custom') return t('runtime.cell.customOption');
  const type = group === 'dual' ? cells : 'li-ion';
  const mAh = CELL_SIZES[type].find((c) => c.id === id).mAh;
  return t('runtime.cell.option', { name: id === 'cr123a' ? t('runtime.cell.cr123a') : id, mAh });
}

// Switching to a custom capacity starts from the cell picked before, so the field never opens empty with an error under it.
function pickSize(group, cells, choice, size) {
  if (size === 'custom' && !/^\d{1,5}$/.test(choice.custom) && choice.size !== 'custom') {
    const type = group === 'dual' ? cells : 'li-ion';
    saveCustomMah(group, cells, String(CELL_SIZES[type].find((c) => c.id === choice.size).mAh));
  }
  saveCellSize(group, cells, size);
}

function focusMah(key) {
  const input = document.querySelector(`[data-k="${key}-mah"]`);
  if (input) { input.focus(); input.select(); }
}

/** `redraw` re-renders the groups (the choice changes every tile's line). */
export function runtimeBar(group, cells, redraw) {
  const choice = cellChoice(group, cells);
  const key = `runtime-${group}`;
  const note = h('p', { class: 'hint runtime-note', id: `${key}-note`, hidden: !noteOpen[group] }, t('runtime.note'));
  const toggle = h('button', {
    type: 'button', class: 'btn btn-ghost btn-icon runtime-info', 'data-k': `${key}-info`, 'aria-expanded': String(noteOpen[group]), 'aria-controls': note.id,
    'aria-label': t('runtime.info'), title: t('runtime.info'),
    onclick: () => { noteOpen[group] = !noteOpen[group]; note.hidden = !noteOpen[group]; toggle.setAttribute('aria-expanded', String(noteOpen[group])); },
  }, icon('info', 20));
  const custom = choice.size === 'custom' && h('div', { class: 'runtime-mah' },
    h('input', {
      type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: 5, class: 'text-input mono', 'data-k': `${key}-mah`, value: choice.custom,
      'aria-label': t('runtime.mah'), 'aria-invalid': choice.valid ? null : 'true', 'aria-describedby': choice.valid ? null : `${key}-err`,
      onchange: (e) => { saveCustomMah(group, cells, e.target.value.trim()); redraw(); },
    }),
    h('span', { class: 'runtime-unit' }, t('runtime.unit.mah')));
  // The picker row goes into the group head; the error and the note follow the head.
  return [
    h('div', { class: 'runtime-row' },
      h('span', { class: 'runtime-label', 'aria-hidden': 'true' }, t('runtime.label')),
      selectField({
        key: `${key}-cell`, label: t('runtime.cell'), hideLabel: true, value: choice.size,
        options: sizeChoices(group, cells).map((c) => ({ value: c.id, label: sizeLabel(group, cells, c.id) })),
        onChange: (v) => { pickSize(group, cells, choice, v); redraw(); if (v === 'custom') focusMah(key); },
      }),
      custom, toggle),
    h('div', { class: 'runtime-extra' },
      !choice.valid && h('p', { class: 'hint runtime-err', id: `${key}-err`, role: 'status' }, t('runtime.mah.invalid', { min: MAH_RANGE.min, max: MAH_RANGE.max })),
      note)];
}
