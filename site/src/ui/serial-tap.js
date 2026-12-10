// The tap reader: the last view of the Program screen in serial mode (screen.open(null, null, serialMode)). The user taps each
// time the light flashes; serial-taps.js turns the taps into digits and a status, serial-result.js shows the outcome.
// Space/Enter or a pointer press is one tap; Backspace or "Undo last tap" removes the last one.
import { h, uid } from './dom.js';
import { t } from './i18n.js';
import { createTapSession } from '../core/serial-taps.js';
import { resultView, statusText } from './serial-result.js';

/** How often the last digit is checked for settling: it becomes a digit once the silence is clearly a digit gap. */
const SETTLE_CHECK_MS = 200;
const TICK_MS = 140;

/** Elements where Space and Enter must keep their own meaning. */
const own = (target) => target instanceof Element && Boolean(target.closest('button, a, input, textarea, select, summary'));

/** The Program screen's final step for serial mode (pass it as `mode.finalStep`). */
export function tapReaderView(ctx) {
  const session = createTapSession();
  const keysId = uid('serial-keys');
  const area = h('div', { class: 'serial-tap', role: 'button', tabindex: '0', 'data-tap': '', 'aria-label': t('serial.tap.area'), 'aria-describedby': keysId },
    h('span', { class: 'serial-tap-title' }, t('serial.tap.area')),
    h('span', { class: 'hint', id: keysId }, t('serial.tap.areaKeys')));
  const digitsEl = h('div', { class: 'serial-digits mono', role: 'group', 'aria-label': t('serial.digits.label') });
  const status = h('p', { class: 'serial-status', role: 'status', 'aria-live': 'polite' });
  const resultEl = h('div', { class: 'serial-result-slot' });
  const btn = (label, onclick, extra) => h('button', { type: 'button', class: 'btn', onclick, ...extra }, label);
  const refocus = () => area.focus({ preventScroll: true });

  let shown = ''; // what the result slot shows, so it is rebuilt only when it changes
  let wasConfirmed = false;
  let tickTimer = 0;

  function chip(text, cls, label) {
    return h('span', { class: `serial-chip ${cls}`, ...(label && { 'aria-label': label }) }, text);
  }

  function refresh() {
    const { digits, pending, result } = session.view(performance.now());
    const chips = digits.map((d) => chip(d, 'is-done'));
    if (pending) chips.push(chip('•'.repeat(pending), 'is-pending', t('serial.digits.pending', { n: pending })));
    digitsEl.replaceChildren(...(chips.length ? chips : [h('span', { class: 'hint' }, t('serial.digits.none'))]));
    const text = statusText(result, 'tap');
    if (status.textContent !== text) status.textContent = text; // a live region is announced on every write
    status.dataset.state = result.state;
    const key = result.state === 'confirmed' ? `${result.serial}|${result.candidates}` : '';
    if (key !== shown) {
      shown = key;
      resultEl.replaceChildren(...(key ? [resultView(result)] : []));
    }
    const confirmed = result.state === 'confirmed';
    if (confirmed && !wasConfirmed && ctx.state.sound) {
      const clock = ctx.beeper.startClock({ sound: true, leadMs: 0 });
      clock.beep('pulse', 0);
      clock.beep('pulse', 180);
    }
    wasConfirmed = confirmed;
  }

  function tap() {
    session.tap(performance.now());
    area.classList.add('tick');
    clearTimeout(tickTimer);
    tickTimer = setTimeout(() => area.classList.remove('tick'), TICK_MS);
    try { navigator.vibrate?.(20); } catch (error) { console.warn('flux-rc: vibrate failed', error); }
    refresh();
  }
  const edit = (fn) => () => { fn(); refresh(); refocus(); };

  area.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    area.focus({ preventScroll: true });
    tap();
  });
  const onKey = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || (own(e.target) && e.target !== area)) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault(); // Space must not scroll the page
      if (!e.repeat) tap();
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      session.undo();
      refresh();
    }
  };
  document.addEventListener('keydown', onKey);
  const settle = setInterval(refresh, SETTLE_CHECK_MS);
  ctx.onLeave(() => { document.removeEventListener('keydown', onKey); clearInterval(settle); clearTimeout(tickTimer); });

  ctx.render({
    step: 4,
    title: t('serial.tap.title'),
    body: [
      h('p', { class: 'hint' }, t('serial.tap.hint')),
      area, digitsEl, status, resultEl,
      h('div', { class: 'program-buttons' },
        btn(t('serial.tap.undo'), edit(() => session.undo()), { 'data-undo': '' }),
        btn(t('serial.tap.deleteDigit'), edit(() => session.deleteLastDigit(performance.now())), { 'data-delete': '' }),
        btn(t('serial.tap.startOver'), edit(() => session.reset()), { 'data-reset': '' })),
      h('div', { class: 'program-buttons' }, btn(t('serial.tap.back'), () => ctx.go('pin')), btn(t('common.close'), ctx.close)),
    ],
    focus: '[data-tap]',
  });
  refresh();
}
