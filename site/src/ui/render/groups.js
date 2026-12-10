// Mode groups: battery header, switch, and four photo tiles per enabled group.
// A tile is a recessed photo window (runtime, power, percent), a tuning scale, and a control row with the step keys.
import { h, mountSection } from '../dom.js';
import { switchRow, segmented } from '../controls.js';
import { icon } from '../icons.js';
import { ENTRIES, entryIndex, entryMode, beam, tileText, tileCode, entryName } from '../modes-list.js';
import { openPicker } from './picker.js';
import { t } from '../i18n.js';
import { LEVELS } from '../../core/index.js';
import { runtimeBar } from './runtime-bar.js';
import { runtimeText } from '../runtime-text.js';

// What each slot showed on the previous render, so a changed tile can animate (the section is rebuilt on every change).
const seen = new Map();
let changed = 0;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Call once per full render: restarts the one-after-another delay. */
const beginTiles = () => { changed = 0; };
const frame = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn));

function describe(mode, n, runtime) {
  const text = mode.type !== 'level'
    ? t('groups.tile.mode', { n, name: entryName(mode) })
    : t('groups.tile.modeLevel', { n, name: entryName(mode), percent: LEVELS[mode.level - 1].percent, power: LEVELS[mode.level - 1].power });
  return runtime ? t('groups.tile.withRuntime', { text, runtime: runtime.detail }) : text;
}

/** Bottom of the photo: runtime as the big figure, then one mono line "power · percent". Blinking modes lead with their name. */
function over(mode, runtime) {
  const { primary, secondary } = tileText(mode);
  const line = mode.type === 'level' ? `${primary} · ${secondary}` : [runtime && primary, secondary].filter(Boolean).join(' · ');
  const big = runtime
    ? h('span', { class: runtime.pre ? 'tile-rt' : 'tile-rt tile-rt-text' }, runtime.pre && h('small', {}, runtime.pre), runtime.value)
    : h('span', { class: 'tile-rt tile-rt-text tile-name' }, primary);
  return h('span', { class: 'tile-over' }, big, line && h('span', { class: 'tile-line' }, line));
}

const scale = (frac) => h('span', { class: 'tile-scale', 'aria-hidden': 'true', style: frac === null ? null : `--f: ${frac}` }, frac !== null && h('i', { class: 'needle' }));

/** The old values are drawn first and swapped in a frame later, so CSS transitions play. */
function bump(el, from, art, level) {
  const img = el.querySelector('.tile-img');
  const needle = el.querySelector('.tile-scale');
  const num = el.querySelector('.tile-code b');
  const body = el.querySelector('.tile-over');
  body.classList.add('fade');
  num.classList.add('roll');
  frame(() => {
    needle.style.setProperty('--f', ((level - 1) / 31).toFixed(4));
    img.style.filter = `brightness(${art.shade})`;
    if (from.src !== art.src) {
      img.style.opacity = '0';
      setTimeout(() => { img.src = art.src; img.style.opacity = ''; }, 200);
    }
  });
}

/** first: the first group's tiles are the first thing seen, so their photos load with high priority. */
function tile(store, key, cells, i, mode, first) {
  const path = `${key}.modes.${i}`;
  const open = () => openPicker(store, key, i);
  const idx = entryIndex(mode);
  const low = i === 0 ? 1 : 0;
  const step = (dir) => store.update((n) => {
    const list = n[key].modes;
    const next = Math.min(ENTRIES.length - 1, Math.max(low, entryIndex(list[i]) + dir));
    list[i] = entryMode(next, list[i]);
  });
  const stepBtn = (dir) => {
    const off = dir > 0 ? idx >= ENTRIES.length - 1 : idx <= low;
    return h('button', {
      type: 'button', class: 'step', 'aria-label': t(dir > 0 ? 'groups.tile.next' : 'groups.tile.previous', { n: i + 1 }), 'data-k': `${path}:${dir}`,
      disabled: off, onclick: () => step(dir), title: off ? t(dir > 0 ? 'groups.tile.atLast' : 'groups.tile.atFirst') : null,
    }, h('span', {}, icon(dir > 0 ? 'chevronUp' : 'chevronDown', 16)));
  };
  const art = beam(mode);
  const runtime = mode && runtimeText(mode, key, cells);
  const label = (text) => ({ 'aria-label': text, 'data-k': `${path}:open`, onclick: open });
  const level = mode?.type === 'level' ? mode.level : null;
  const now = { sig: JSON.stringify(mode), level, src: art?.src };
  const before = seen.get(path);
  seen.set(path, now);
  const stepped = !!before && level !== null && before.level !== null && before.level !== level;
  const entering = !!before && before.sig !== now.sig && !stepped;
  // A stepped tile starts from the previous look; bump() moves it to the new one. With reduced motion bump() is skipped, so build the new look at once.
  const animate = stepped && !calm();
  const start = animate ? before : now;
  const startArt = animate ? { ...art, src: before.src } : art;
  const startShade = animate ? beam({ type: 'level', level: before.level }).shade : art?.shade;
  const main = mode
    ? h('button', { type: 'button', class: 'tile-main', ...label(t('groups.tile.change', { mode: describe(mode, i + 1, runtime) })) },
      h('span', { class: 'tile-window' },
        h('img', {
          class: 'tile-img', src: startArt.src, alt: '', width: 365, height: 442, decoding: 'async', style: `filter: brightness(${startShade})`,
          ...(first ? { fetchpriority: 'high' } : { loading: 'lazy' }),
        }),
        over(mode, runtime),
        h('span', { class: 'tile-badge' }, i + 1),
        h('span', { class: 'tile-issue', 'data-issues': path, 'data-badge': '' })),
      scale(level === null ? null : ((start.level ?? level) - 1) / 31),
      h('span', { class: 'tile-strip' },
        h('span', { class: 'tile-code' }, level !== null && h('small', {}, t('mode.code.level')), h('b', { class: 'mono' }, tileCode(mode)))))
    : h('button', { type: 'button', class: 'tile-main', ...label(t('groups.tile.unused', { n: i + 1 })) },
      h('span', { class: 'tile-window' },
        h('span', { class: 'tile-badge' }, i + 1), h('span', { class: 'tile-empty' }, t('mode.notUsed'), h('b', {}, '+'))),
      scale(null), h('span', { class: 'tile-strip' }));
  const el = h('li', { class: `tile ${mode ? '' : 'unused'} ${mode?.type === 'afterburning' ? 'burn' : ''}` },
    main, h('div', { class: 'steps' }, stepBtn(1), stepBtn(-1)));
  if (calm()) return el;
  if (stepped) bump(el, before, art, level);
  if (entering) { el.classList.add('enter'); el.style.setProperty('--d', `${Math.min(changed++, 7) * 50}ms`); }
  return el;
}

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

function group(store, c, key) {
  const g = GROUPS[key];
  const data = c[key];
  const other = key === 'single' ? c.dual : c.single;
  // Off: one quiet line (battery, name, what it shares, switch) instead of a box.
  const off = !data.enabled;
  const offText = other.enabled ? t(`groups.${key}.offCopies`) : t('groups.offKeep');
  const [runtimeRow, runtimeExtra] = off ? [] : runtimeBar(key, c.dual.cells, () => store.replace(store.get()));
  const head = h('div', { class: 'group-head' },
    h('img', { class: 'battery', src: `/assets/${g.img(c)}.webp`, alt: '', width: 80, height: 24 }),
    h('div', { class: 'group-title' }, h('h3', {}, t(`groups.${key}.title`)),
      off ? h('p', { class: 'sub' }, offText) : h('p', { class: 'sub' }, g.sub(c), g.sizes?.(c) && h('span', { class: 'sub-sizes' }, g.sizes(c)))),
    runtimeRow,
    h('div', { class: 'group-controls' },
      key === 'dual' && data.enabled && segmented({
        key: 'dual-cells', label: t('groups.cellType'), hideLabel: true, value: data.cells,
        options: [{ value: 'li-ion', label: t('groups.cells.liIon') }, { value: 'cr123a', label: t('groups.cells.cr123a') }],
        onChange: (v) => store.update((n) => { n.dual.cells = v; }),
      }),
      switchRow({ key: `${key}-on`, label: t('groups.use'), aria: t(`groups.${key}.use`), checked: data.enabled, onChange: (on) => store.update((n) => { n[key].enabled = on; }) })));
  const body = off ? []
    : [h('p', { class: 'group-note' }, t(`groups.${key}.note`)), runtimeExtra, h('ol', { class: 'tiles' }, data.modes.map((m, i) => tile(store, key, c.dual.cells, i, m, key === 'single' || !c.single.enabled))), h('div', { class: 'return-line', 'aria-hidden': 'true' })];
  return h('section', { class: off ? 'group group-off' : 'group', 'aria-label': t(`groups.${key}.title`) }, head, body);
}

export function mountGroups(root, store) {
  mountSection(root, store, (c) => { beginTiles(); return [group(store, c, 'single'), group(store, c, 'dual')]; });
}
