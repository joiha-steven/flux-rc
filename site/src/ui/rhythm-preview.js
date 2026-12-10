// Rhythm preview for blinking modes (docs/design.md, "Rhythm preview"): a static timeline of one cycle,
// and a small live swatch that the user starts. Fast rhythms only run slowed down; with reduced motion
// nothing blinks. The swatch is never the programming square: it is small, red or warm white, and stops
// when the dialog closes, the tab is hidden, or the program screen is open.
import { h } from './dom.js';
import { t } from './i18n.js';
import { rhythmSegments, rhythmColor, cycleMs, isFastFlashing, stateAt } from '../core/index.js';
import { durationText } from './mode-text.js';

export const SLOW_FACTOR = 10;
const MIN_CYCLES = 3;
const MIN_RUN_MS = 8000; // shown time, so a short rhythm is still visible for a while
const MAX_RUN_MS = 30000;

const reducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const programOpen = () => document.querySelector('.program-stage')?.checkVisibility?.() ?? false;

/** "64 ms", "3.2 s", "14 s". */
export function lengthText(ms) {
  if (ms < 1000) return t('unit.ms', { n: Math.round(ms) });
  return t('unit.seconds', { n: Math.round(ms / 100) / 10 });
}

/** Screen-reader description of one cycle. */
export function describeRhythm(mode, segments) {
  const len = lengthText(cycleMs(segments));
  if (mode.type === 'sos') return t('preview.desc.sos', { len });
  const on = segments[0].ms;
  const off = segments.at(-1).ms;
  if (segments.length === 4) return t('preview.desc.double', { on: durationText(on), gap: durationText(segments[1].ms), off: durationText(off), len });
  return t('preview.desc.single', { on: durationText(on), off: durationText(off), len });
}

/** Number of cycles a live run lasts: at least 3 and 8 s on screen, at most 30 s. */
export function runCycles(displayCycleMs) {
  const wanted = Math.max(MIN_CYCLES, Math.ceil(MIN_RUN_MS / displayCycleMs));
  return Math.max(1, Math.min(wanted, Math.floor(MAX_RUN_MS / displayCycleMs)));
}

function timeline(segments) {
  const total = cycleMs(segments);
  const bar = h('div', { class: 'rp-bar' });
  let at = 0;
  for (const s of segments) {
    if (s.on) {
      const piece = h('span', { class: 'rp-flash' });
      piece.style.left = `${((at / total) * 100).toFixed(3)}%`;
      piece.style.width = `${((s.ms / total) * 100).toFixed(3)}%`;
      bar.append(piece);
    }
    at += s.ms;
  }
  // Minor ticks every whole second, only for cycles of 2 s or more.
  const ticks = h('div', { class: 'rp-ticks' });
  if (total >= 2000) {
    for (let s = 1000; s < total - 1; s += 1000) {
      const tick = h('span', { class: 'rp-tick' });
      tick.style.left = `${((s / total) * 100).toFixed(3)}%`;
      ticks.append(tick);
    }
  }
  const scale = h('div', { class: 'rp-scale' }, h('span', {}, '0'), h('span', {}, lengthText(total)));
  return h('div', { class: 'rp-drawing', 'aria-hidden': 'true' }, bar, ticks, scale);
}

/**
 * @returns {{ el: HTMLElement, setMode(mode: object|null): void, stop(): void }}
 *   setMode redraws for a blinking mode (and stops any live run); stop ends a live run.
 */
export function rhythmPreview() {
  const swatch = h('span', { class: 'rp-swatch', 'aria-hidden': 'true' });
  const status = h('p', { class: 'sr', 'aria-live': 'polite' });
  const note = h('p', { class: 'hint rp-note' });
  const slowTag = h('span', { class: 'rp-slow', hidden: true }, t('preview.slowTag'));
  const drawing = h('div', { class: 'rp-timeline' });
  const desc = h('p', { class: 'sr' });
  const startBtn = h('button', { type: 'button', class: 'btn btn-small', 'data-k': 'preview:start', onclick: () => start() });
  const stopBtn = h('button', { type: 'button', class: 'btn btn-small', 'data-k': 'preview:stop', hidden: true, onclick: () => stop() }, t('preview.stop'));
  const live = h('div', { class: 'rp-live' }, swatch, h('div', { class: 'rp-live-body' }, h('div', { class: 'rp-actions' }, startBtn, stopBtn, slowTag), note));
  const el = h('section', { class: 'rp', 'aria-labelledby': 'rp-title' },
    h('h3', { class: 'card-title', id: 'rp-title' }, t('preview.title')), drawing, desc, live, status);

  let mode = null;
  let segments = null;
  let slowed = false;
  let frame = 0;
  let running = false;

  const onHide = () => { if (document.hidden) stop(); };
  document.addEventListener('visibilitychange', onHide);

  function stop() {
    if (running) { running = false; cancelAnimationFrame(frame); status.textContent = t('preview.stopped'); }
    swatch.dataset.on = 'false';
    startBtn.hidden = reducedMotion();
    stopBtn.hidden = true;
  }

  function start() {
    if (!segments || reducedMotion() || programOpen()) return;
    const factor = slowed ? SLOW_FACTOR : 1;
    const shown = segments.map((s) => ({ on: s.on, ms: s.ms * factor }));
    const runMs = cycleMs(shown) * runCycles(cycleMs(shown));
    const began = performance.now();
    swatch.dataset.color = rhythmColor(mode);
    running = true;
    startBtn.hidden = true;
    stopBtn.hidden = false;
    status.textContent = t('preview.running');
    const tick = (now) => {
      const elapsed = now - began;
      if (elapsed >= runMs || document.hidden || programOpen()) { stop(); return; }
      const on = stateAt(shown, elapsed);
      if (swatch.dataset.on !== String(on)) swatch.dataset.on = String(on);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  function setMode(next) {
    stop();
    status.textContent = '';
    mode = next;
    segments = next && rhythmSegments(next);
    el.hidden = !segments;
    if (!segments) return;
    const reduced = reducedMotion();
    slowed = isFastFlashing(segments);
    swatch.dataset.color = rhythmColor(next);
    drawing.replaceChildren(timeline(segments));
    desc.textContent = describeRhythm(next, segments);
    startBtn.textContent = t(slowed ? 'preview.startSlow' : 'preview.start');
    slowTag.hidden = !slowed;
    note.textContent = slowed ? t('preview.fastNote') : '';
    note.hidden = !slowed;
    if (reduced) { note.textContent = t('preview.reducedNote'); note.hidden = false; }
    startBtn.hidden = reduced;
    swatch.hidden = reduced;
    stopBtn.hidden = true;
  }

  return { el, setMode, stop, destroy() { stop(); document.removeEventListener('visibilitychange', onHide); } };
}
