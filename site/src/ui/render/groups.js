// Mode groups: battery header, switch, and four photo tiles per enabled group.
import { h, mountSection } from '../dom.js';
import { switchRow, segmented } from '../controls.js';
import { icon } from '../icons.js';
import { ENTRIES, entryIndex, entryMode, beam, tileText, tileCode, entryName } from '../modes-list.js';
import { openPicker } from './picker.js';
import { t } from '../i18n.js';
import { LEVELS } from '../../core/index.js';
import { runtimeBar } from './runtime-bar.js';
import { runtimeText } from '../runtime-text.js';

// Text is looked up per render (locale keys "groups.single.*" / "groups.dual.*").
const GROUPS = {
  single: {
    sub: () => t('groups.single.sub'), sizes: () => t('groups.liIonSizes'), img: () => 'battery-1s-li-ion' },
  dual: {
    sub: (c) => t(c.dual.cells === 'cr123a' ? 'groups.dual.subCr123a' : 'groups.dual.subLiIon'),
    // The driver cares about cell voltage, not size: list common 3.7 V sizes on their own line.
    sizes: (c) => (c.dual.cells === 'cr123a' ? null : t('groups.liIonSizes')),
    img: (c) => (c.dual.cells === 'cr123a' ? 'battery-2s-cr123a' : 'battery-2s-li-ion'),
  },
};

function describe(mode, n, runtime) {
  const text = mode.type !== 'level'
    ? t('groups.tile.mode', { n, name: entryName(mode) })
    : t('groups.tile.modeLevel', { n, name: entryName(mode), percent: LEVELS[mode.level - 1].percent, power: LEVELS[mode.level - 1].power });
  return runtime ? t('groups.tile.withRuntime', { text, runtime: runtime.detail }) : text;
}

/** Top-left text: primary line (power or name) and an optional secondary line (percent). */
function tileLabel(mode, runtime) {
  const { primary, secondary } = tileText(mode);
  return h('span', { class: 'tile-label' }, h('span', { class: mode.type === 'level' ? 'tile-primary' : 'tile-primary tile-name' }, primary), secondary && h('span', { class: 'tile-secondary' }, secondary),
    runtime && h('span', { class: 'tile-runtime' }, runtime.short));
}

/** first: the first group's tiles are the first thing seen, so their photos load with high priority. */
function tile(store, key, cells, i, mode, first) {
  const path = `${key}.modes.${i}`;
  const open = () => openPicker(store, key, i);
  const step = (dir) => store.update((n) => {
    const list = n[key].modes;
    const next = Math.min(ENTRIES.length - 1, Math.max(i === 0 ? 1 : 0, entryIndex(list[i]) + dir));
    list[i] = entryMode(next, list[i]);
  });
  const idx = entryIndex(mode);
  const low = i === 0 ? 1 : 0;
  const stepBtn = (dir) => h('button', {
    type: 'button', class: 'step', 'aria-label': t(dir > 0 ? 'groups.tile.next' : 'groups.tile.previous', { n: i + 1 }), 'data-k': `${path}:${dir}`,
    disabled: dir > 0 ? idx >= ENTRIES.length - 1 : idx <= low, onclick: () => step(dir),
    title: (dir > 0 ? idx >= ENTRIES.length - 1 : idx <= low) ? t(dir > 0 ? 'groups.tile.atLast' : 'groups.tile.atFirst') : null,
  }, h('span', {}, icon(dir > 0 ? 'chevronUp' : 'chevronDown', 16)));
  const art = beam(mode);
  const runtime = mode && runtimeText(mode, key, cells);
  // The button is the whole card: a recessed photo window above a solid strip (level + step keys).
  // The step keys are siblings, laid over the strip's right end, because a button cannot hold buttons.
  const label = (text) => ({ 'aria-label': text, 'data-k': `${path}:open`, onclick: open });
  const main = mode
    ? h('button', { type: 'button', class: 'tile-main', ...label(t('groups.tile.change', { mode: describe(mode, i + 1, runtime) })) },
      h('span', { class: 'tile-window' },
        h('img', {
          class: 'tile-img', src: art.src, alt: '', width: 365, height: 442, decoding: 'async', style: `filter: brightness(${art.shade})`,
          ...(first ? { fetchpriority: 'high' } : { loading: 'lazy' }),
        }),
        tileLabel(mode, runtime),
        h('span', { class: 'tile-badge' }, i + 1),
        h('span', { class: 'tile-issue', 'data-issues': path, 'data-badge': '' })),
      h('span', { class: 'tile-strip' },
        h('span', { class: 'tile-code' }, mode.type === 'level' && h('small', {}, t('mode.code.level')), h('b', { class: 'mono' }, tileCode(mode)))))
    : h('button', { type: 'button', class: 'tile-main', ...label(t('groups.tile.unused', { n: i + 1 })) },
      h('span', { class: 'tile-window' },
        h('span', { class: 'tile-badge' }, i + 1), h('span', { class: 'tile-empty' }, t('mode.notUsed'), h('b', {}, '+'))),
      h('span', { class: 'tile-strip' }));
  return h('li', { class: `tile ${mode ? '' : 'unused'} ${mode?.type === 'afterburning' ? 'burn' : ''}` },
    main, h('div', { class: 'steps' }, stepBtn(1), stepBtn(-1)));
}

function group(store, c, key) {
  const g = GROUPS[key];
  const data = c[key];
  const other = key === 'single' ? c.dual : c.single;
  // Off: one quiet line (battery, name, what it shares, switch) instead of a box.
  const off = !data.enabled;
  const offText = other.enabled ? t(`groups.${key}.offCopies`) : t('groups.offKeep');
  const head = h('div', { class: 'group-head' },
    h('img', { class: 'battery', src: `/assets/${g.img(c)}.webp`, alt: '', width: 80, height: 24 }),
    h('div', { class: 'group-title' }, h('h3', {}, t(`groups.${key}.title`)),
      off ? h('p', { class: 'sub' }, offText) : h('p', { class: 'sub' }, g.sub(c), g.sizes?.(c) && h('span', { class: 'sub-sizes' }, g.sizes(c)))),
    h('div', { class: 'group-controls' },
      key === 'dual' && data.enabled && segmented({
        key: 'dual-cells', label: t('groups.cellType'), hideLabel: true, value: data.cells,
        options: [{ value: 'li-ion', label: t('groups.cells.liIon') }, { value: 'cr123a', label: t('groups.cells.cr123a') }],
        onChange: (v) => store.update((n) => { n.dual.cells = v; }),
      }),
      switchRow({ key: `${key}-on`, label: t('groups.use'), aria: t(`groups.${key}.use`), checked: data.enabled, onChange: (on) => store.update((n) => { n[key].enabled = on; }) })));
  const body = off ? []
    : [h('p', { class: 'group-note' }, t(`groups.${key}.note`)), runtimeBar(key, c.dual.cells, () => store.replace(store.get())), h('ol', { class: 'tiles' }, data.modes.map((m, i) => tile(store, key, c.dual.cells, i, m, key === 'single' || !c.single.enabled))), h('div', { class: 'return-line', 'aria-hidden': 'true' })];
  return h('section', { class: off ? 'group group-off' : 'group', 'aria-label': t(`groups.${key}.title`) }, head, body);
}

export function mountGroups(root, store) {
  mountSection(root, store, (c) => [group(store, c, 'single'), group(store, c, 'dual')]);
}
