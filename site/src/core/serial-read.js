// Reads a Lux-RC serial number from its flashes. Pure data, no DOM, no timers.
// A light in "read the serial" mode flashes each digit as 1-9 quick flashes (no zero), pauses
// between digits, and repeats the serial forever. Method and unknowns: docs/design.md, "Serial reader".

export const MIN_LEN = 3;
export const MAX_LEN = 12;

// A gap class is split from the next one only when the log-gap jump is at least a factor of 1.4.
// Tap jitter of +-25 % spreads one class over a factor of 1.67, so a smaller jump is noise.
const MIN_JUMP = Math.log(1.4);
// Only used when every gap looks alike, so the data cannot say flash or digit: a flash gap is
// 250-600 ms, a digit gap 900 ms or more. Everything else is learned from the taps.
const PRIOR_DIGIT_MS = 700;
// Without a repeat visible, fewer digits than this cannot show a disagreement between cycles.
const MISMATCH_AFTER = 10;
// A serial that repeats inside itself (12312345) looks like a short one early on, so confirm only from this many digits.
export const MIN_CONFIRM_DIGITS = 12;
/** Digits that must recur after one period before a repeat is even "likely". */
const MIN_OVERLAP = 3;

const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? (s[s.length >> 1] + s[(s.length - 1) >> 1]) / 2 : 0; };
const gmean = (a, b) => Math.sqrt(a * b);

/** Sorted log-gaps cut wherever the jump to the next one is large: gap classes, shortest first. */
function split(order) {
  const segs = [];
  order.forEach((e, k) => {
    if (k === 0 || e.v - order[k - 1].v >= MIN_JUMP) segs.push([]);
    segs[segs.length - 1].push(e);
  });
  return segs;
}

/**
 * Learn the gap classes from the data: 1-D clustering on log(gap), cutting at large jumps.
 * Classes in order: flash (inside a digit), digit (between digits), long (maybe a cycle gap).
 * One class only: the data cannot tell flash from digit, so a weak prior decides.
 * A single very short gap (a double tap) is set aside as a flash so it cannot shift the classes.
 */
function classify(gaps) {
  const kinds = new Array(gaps.length);
  let order = gaps.map((ms, i) => ({ i, v: Math.log(Math.max(ms, 1)) })).sort((a, b) => a.v - b.v);
  let segs = split(order);
  if (segs.length >= 3 && segs[0].length === 1 && gaps.length >= 6) {
    kinds[segs[0][0].i] = 'flash';
    order = order.slice(1);
    segs = split(order);
  }
  if (segs.length === 1) {
    const kind = median(order.map((e) => gaps[e.i])) >= PRIOR_DIGIT_MS ? 'digit' : 'flash';
    order.forEach((e) => { kinds[e.i] = kind; });
    return kinds;
  }
  segs.forEach((seg, k) => seg.forEach((e) => { kinds[e.i] = ['flash', 'digit'][k] ?? 'long'; }));
  return kinds;
}

/**
 * Digits from tap timestamps (ms, any clock). The first run is kept even though the reader may have
 * joined mid-digit: findSerial tolerates a first digit that is too small. `pending` is the tap count
 * of the unfinished last run; it becomes a digit when a later tap shows a digit gap, when `nowMs`
 * is given and the silence since the last tap is clearly a digit gap, or always with `settle`. `cycleStarts` are digit indexes that follow a cycle gap (empty unless two
 * long gaps between taps recur at one digit spacing). A run over 9 sets error 'tooMany' (the raw count stays in `digits`).
 * @returns {{ digits: number[], pending: number, gaps: { ms: number, kind: string }[],
 *   cycleStarts: number[], error?: 'tooMany' }}
 */
export function digitsFromTaps(timesMs, nowMs, { settle = false } = {}) {
  const t = [...timesMs].sort((a, b) => a - b);
  const ms = t.slice(1).map((x, i) => x - t[i]);
  const kinds = classify(ms);

  const runs = [];
  const longAt = []; // run count right after each long gap
  let cur = t.length ? 1 : 0;
  kinds.forEach((kind, j) => {
    if (kind === 'flash') { cur++; return; }
    runs.push(cur);
    cur = 1;
    if (kind === 'long') longAt.push(runs.length);
  });

  // Long gaps between taps are cycle gaps only if at least two recur at one fixed digit spacing of 3-12.
  // A single one may be the reader pausing, and the silence after the last tap never counts.
  const step = longAt[1] - longAt[0];
  const periodic = longAt.length >= 2 && step >= MIN_LEN && step <= MAX_LEN
    && longAt.every((x, k) => k === 0 || x - longAt[k - 1] === step);
  const final = kinds.map((k) => (k === 'long' ? (periodic ? 'cycle' : 'digit') : k));
  const starts = periodic ? [...longAt] : [];

  const of = (kind) => ms.filter((_, i) => final[i] === kind);
  const [flash, digit] = ['flash', 'digit'].map(of);
  if (settle && cur > 0) {
    runs.push(cur);
    cur = 0;
  } else if (nowMs != null && cur > 0) {
    const silence = nowMs - t.at(-1);
    let digitAt = Infinity;
    if (flash.length && digit.length) digitAt = gmean(Math.max(...flash), Math.min(...digit));
    else if (flash.length) digitAt = 1.6 * Math.max(...flash);
    else if (digit.length) digitAt = median(digit);
    if (silence >= digitAt) {
      runs.push(cur);
      cur = 0;
    }
  }

  const digits = runs;
  const out = {
    digits,
    pending: cur,
    gaps: ms.map((g, i) => ({ ms: g, kind: final[i] })),
    cycleStarts: starts,
  };
  if ([...digits, cur].some((r) => r > 9)) out.error = 'tooMany';
  return out;
}

/** Digits 1-9 from typed or pasted text. Spaces, dashes, commas, dots and newlines are ignored. */
export function digitsFromText(text) {
  const digits = [];
  const invalid = [];
  for (const ch of String(text ?? '')) {
    if (ch >= '1' && ch <= '9') digits.push(Number(ch));
    else if (!/[\s\-‐-―,.]/.test(ch) && !invalid.includes(ch)) invalid.push(ch);
  }
  return { digits, invalid };
}

/**
 * The reader may have joined mid-digit, so the first run can only be equal to or smaller than the true digit.
 * When it is smaller than the digit one period later, take that digit instead (the only place a difference is allowed).
 */
function mendFirst(d, len) {
  if (d.length <= len || d[0] >= d[len]) return d;
  return [d[len], ...d.slice(1)];
}

const fits = (d, len) => d.every((x, i) => i + len >= d.length || x === d[i + len]);

/** Per-position majority over 3+ cycles; null unless every position has a clear winner and at most 1 vote in 3 cycles disagrees. */
function vote(d, len) {
  const cycles = Math.floor(d.length / len);
  const pattern = [];
  let off = 0;
  for (let j = 0; j < len; j++) {
    const count = new Map();
    let votes = 0;
    for (let i = j; i < d.length; i += len) { count.set(d[i], (count.get(d[i]) ?? 0) + 1); votes++; }
    const [[best, n1], [, n2] = [0, 0]] = [...count].sort((a, b) => b[1] - a[1]);
    if (n1 === n2 || n1 * 2 <= votes) return null;
    pattern.push(best);
    off += votes - n1;
  }
  return off <= Math.floor(cycles / 3) ? pattern : null;
}

/** The residue shared by most cycle starts, as a rotation of the pattern; null without a clear majority. */
function serialFromStarts(pattern, starts) {
  const len = pattern.length;
  const res = starts.filter((s) => Number.isInteger(s) && s >= 0).map((s) => s % len);
  const best = [...new Set(res)].map((r) => [r, res.filter((x) => x === r).length]).sort((a, b) => b[1] - a[1])[0];
  if (!best || best[1] * 2 <= res.length) return null;
  return pattern.map((_, k) => pattern[(best[0] + k) % len]).join('');
}

/**
 * Find the serial in a digit stream that repeats. Shortest period of 3-12 that fits wins.
 * - collecting: not enough data yet (or the stream is one digit repeated).
 * - likely { length }: a repeat is visible but under two full matching cycles or under 12 digits; `candidates` are its rotations, `more` the digits still needed.
 * - confirmed { serial, cycles, candidates, length }: serial is a string only when `cycleStarts`
 *   agree on where a cycle begins, else null. `candidates` are the distinct rotations, the
 *   serial first if known, otherwise sorted so the list does not depend on where reading began.
 * - mismatch: the cycles disagree (a missed or extra flash); read more or start again.
 * @param {number[]} digits
 * @param {{ cycleStarts?: number[] }} [opts]
 */
export function findSerial(rawDigits, { cycleStarts = [] } = {}) {
  const n = rawDigits.length;
  if (rawDigits.some((x) => !Number.isInteger(x) || x < 1 || x > 9)) return { state: 'mismatch' };
  if (n < MIN_LEN + 2 || new Set(rawDigits).size < 2) return { state: 'collecting' };

  for (let len = MIN_LEN; len <= MAX_LEN && n >= 2 * len; len++) {
    const digits = mendFirst(rawDigits, len);
    if (fits(digits, len)) return n >= MIN_CONFIRM_DIGITS ? confirm(digits.slice(0, len), n, cycleStarts) : likely(digits, len);
  }
  for (let len = MIN_LEN; len <= MAX_LEN && n >= 3 * len; len++) {
    const pattern = vote(mendFirst(rawDigits, len), len);
    if (pattern && n >= MIN_CONFIRM_DIGITS) return confirm(pattern, n, cycleStarts);
  }
  // A repeat counts only once MIN_OVERLAP digits come back: two digits recurring by chance are common
  // (123412 is a fine 6-digit serial, not "1234" repeating), so they say nothing yet.
  for (let len = MIN_LEN; len <= MAX_LEN && len <= n - MIN_OVERLAP; len++) {
    const digits = mendFirst(rawDigits, len);
    if (fits(digits, len)) return likely(digits, len);
  }
  return { state: n >= MISMATCH_AFTER ? 'mismatch' : 'collecting' };
}

/** Distinct rotations of a pattern, sorted. */
const rotationsOf = (pattern) => [...new Set(pattern.map((_, r) => pattern.map((__, k) => pattern[(r + k) % pattern.length]).join('')))].sort();

/** A repeat is visible but not yet confirmed: `more` is about how many digits still make it confirmed. */
function likely(digits, len) {
  const pattern = digits.slice(0, len);
  return { state: 'likely', length: len, candidates: rotationsOf(pattern), more: Math.max(1, Math.max(MIN_CONFIRM_DIGITS, 2 * len) - digits.length) };
}

function confirm(pattern, n, cycleStarts) {
  const len = pattern.length;
  const serial = serialFromStarts(pattern, cycleStarts);
  const rotations = rotationsOf(pattern);
  const candidates = serial ? [serial, ...rotations.filter((s) => s !== serial)] : rotations;
  return { state: 'confirmed', serial, cycles: Math.floor(n / len), candidates, length: len };
}

/** Lux-RC's serial check page for a serial. */
export const lookupUrl = (serial) => `https://lux-rc.com/content/serials/check?sn=${encodeURIComponent(serial)}`;
