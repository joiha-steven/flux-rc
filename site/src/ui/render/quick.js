// Start from a template: one key per quick preset in a recessed housing, each with an LED ladder of its modes. One tap loads one (with Undo); the matching one is marked amber.
import { h, mountSection } from '../dom.js';
import { QUICK_PRESETS } from '../../data/quick-presets.js';
import { normalizeConfig } from '../../core/index.js';
import { showToast } from '../toast.js';
import { t } from '../i18n.js';

/** "Everyday · 4 modes", with the mode count kept on one line so a wrap breaks after the dot, never inside "4 modes". */
function keySub(sub, n) {
  const text = t('quick.keySub', { sub, n });
  const cut = text.lastIndexOf(' · ');
  if (cut < 0) return text;
  return [text.slice(0, cut) + '\u00a0· ', h('span', { class: 'nowrap' }, text.slice(cut + 3))];
}

const sorted = (v) => (Array.isArray(v) ? v.map(sorted)
  : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
const same = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
const asConfig = (preset) => normalizeConfig(structuredClone(preset.config));

export function loadQuick(store, preset) {
  const before = store.get();
  store.replace(asConfig(preset));
  showToast(t('toast.loadedName', { name: preset.name }), { label: t('common.undo'), onClick: () => store.replace(before) });
}

/** Lit squares in one LED column (of 5): level n of 32 rounds up; a blinking mode lights alternate squares. */
export function litCount(mode) {
  if (mode.type === 'level') return Math.ceil(mode.level / 32 * 5);
  if (mode.type === 'moonlight') return 1;
  return mode.type === 'afterburning' ? 5 : 3;
}

function ladder(preset) {
  const cols = preset.config.single.modes.filter(Boolean).map((m) => {
    const lit = litCount(m);
    const blink = m.type !== 'level' && m.type !== 'moonlight' && m.type !== 'afterburning';
    // Squares are listed top to bottom; the lowest ones light first.
    return h('span', { class: 'col' }, [5, 4, 3, 2, 1].map((k) => h('i', { class: (blink ? k % 2 === 1 : k <= lit) ? 'on' : null })));
  });
  return h('span', { class: 'leds', 'aria-hidden': 'true' }, cols);
}

export function mountQuick(root, store) {
  mountSection(root, store, (c) => {
    const selected = QUICK_PRESETS.find((q) => same(asConfig(q), c));
    return [
      h('div', { class: 'tpls', role: 'group', 'aria-label': t('quick.title') }, QUICK_PRESETS.map((q) => {
        const n = q.config.single.modes.filter(Boolean).length;
        return h('button', { type: 'button', class: 'tpl', 'aria-pressed': String(q === selected), 'data-k': `quick:${q.id}`, onclick: () => loadQuick(store, q) },
          ladder(q), h('span', { class: 'name' }, q.name), h('span', { class: 'sub' }, keySub(q.subtitle, n)));
      })),
      h('p', { class: 'quick-desc' }, selected ? selected.description : t('quick.hint')),
    ];
  });
}
