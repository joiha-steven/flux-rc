// An accessible tab list (WAI-ARIA tabs pattern, automatic activation): Left/Right/Home/End move between tabs.
import { h, uid } from './dom.js';

/** items: [{ id, label, panel }] where panel is a node. Returns the element holding the tab list and the panels. */
export function tabs({ label, items, selected = items[0].id }) {
  const base = uid('tabs');
  const tabEls = items.map((item) => h('button', {
    type: 'button', role: 'tab', class: 'tab', id: `${base}-${item.id}`, 'aria-controls': `${base}-p-${item.id}`, 'data-tab': item.id,
  }, item.label));
  const panels = items.map((item) => h('div', { role: 'tabpanel', class: 'tab-panel', id: `${base}-p-${item.id}`, 'aria-labelledby': `${base}-${item.id}`, tabindex: '-1' }, item.panel));

  function select(index, focus) {
    tabEls.forEach((el, i) => {
      el.setAttribute('aria-selected', String(i === index));
      el.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (focus) tabEls[index].focus();
  }
  tabEls.forEach((el, i) => {
    el.addEventListener('click', () => select(i, false));
    el.addEventListener('keydown', (e) => {
      const last = tabEls.length - 1;
      const to = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      select(to, true);
    });
  });
  select(Math.max(0, items.findIndex((item) => item.id === selected)), false);
  return h('div', { class: 'tabs' }, h('div', { role: 'tablist', class: 'tablist', 'aria-label': label }, tabEls), panels);
}
