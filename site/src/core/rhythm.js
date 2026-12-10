// Rhythm of a blinking mode: one cycle as { on, ms } segments. Pure data, no DOM.
// Sources and the double-flash assumption: docs/design.md, "Rhythm preview".

/** Assumption: the dark gap inside a double flash equals the on time. Not documented by Lux-RC. */
const doubleFlashGap = (onMs) => onMs;

const SHORT_MS = 1000 / 3; // S.O.S. per 46 CFR 161.013-7: short flash, and dark between flashes
const LONG_MS = 1000;
const LETTER_GAP_MS = 2000;
const SIGNAL_GAP_MS = 3000;

const seg = (on, ms) => ({ on, ms });

function flashes(onMs, offMs, double) {
  if (!double) return [seg(true, onMs), seg(false, offMs)];
  return [seg(true, onMs), seg(false, doubleFlashGap(onMs)), seg(true, onMs), seg(false, offMs)];
}

function sos() {
  const letter = (ms) => [seg(true, ms), seg(false, SHORT_MS), seg(true, ms), seg(false, SHORT_MS), seg(true, ms)];
  return [...letter(SHORT_MS), seg(false, LETTER_GAP_MS), ...letter(LONG_MS), seg(false, LETTER_GAP_MS),
    ...letter(SHORT_MS), seg(false, SIGNAL_GAP_MS)];
}

/**
 * One cycle of a mode, or null when the mode does not blink.
 * @param {object} mode
 * @returns {{ on: boolean, ms: number }[] | null}
 */
export function rhythmSegments(mode) {
  switch (mode?.type) {
    case 'sos': return sos();
    case 'strobe': return flashes(64, 32, false);
    case 'beacon': return flashes(64, 3000, true);
    case 'signal': return flashes(mode.onMs, mode.offMs, mode.double);
    default: return null;
  }
}

/** Light colour of a blinking mode: S.O.S. and the strobe are white, the beacon is red. */
export function rhythmColor(mode) {
  if (mode.type === 'signal') return mode.color;
  return mode.type === 'beacon' ? 'red' : 'white';
}

export const cycleMs = (segments) => segments.reduce((sum, s) => sum + s.ms, 0);

/** Most flashes that start within any 1 s window, over repeated cycles. More than 3 is unsafe to show live. */
export function maxFlashesPerSecond(segments) {
  const total = cycleMs(segments);
  const starts = [];
  let at = 0;
  for (const s of segments) { if (s.on) starts.push(at); at += s.ms; }
  const reps = Math.ceil(1000 / total) + 1;
  const pool = Array.from({ length: reps }, (_, k) => starts.map((x) => x + k * total)).flat();
  return Math.max(...starts.map((from) => pool.filter((x) => x >= from && x < from + 1000).length));
}

export const isFastFlashing = (segments) => maxFlashesPerSecond(segments) > 3;

/** Whether the light is on `elapsed` ms into a repeating cycle. */
export function stateAt(segments, elapsed) {
  const total = cycleMs(segments);
  let rest = ((elapsed % total) + total) % total;
  for (const s of segments) {
    if (rest < s.ms) return s.on;
    rest -= s.ms;
  }
  return false;
}
