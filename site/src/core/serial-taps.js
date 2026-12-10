// The state of one serial reading, no DOM: the taps made so far, and what they say. Built on serial-read.js.
// docs/design.md, "Serial page".
import { digitsFromTaps, digitsFromText, findSerial } from './serial-read.js';

/** A cycle gap seen once may only be a pause of the reader (undo, a look at the status), so one start is not trusted. */
const MIN_CYCLE_STARTS = 2;

/** Beyond this many digits with no repeat, the taps do not look like one serial. */
const MAX_RAW = 12;
const MIN_RAW = 3;

/**
 * What a digit stream says: { state, length?, serial?, candidates?, cycles? } with state 'collecting', 'likely',
 * 'confirmed', 'mismatch' or 'tooMany' (a digit of more than 9 flashes, from digitsFromTaps `error`).
 */
export function readState(digits, { cycleStarts = [], error } = {}) {
  if (error) return { state: 'tooMany' };
  return findSerial(digits, { cycleStarts: cycleStarts.length >= MIN_CYCLE_STARTS ? cycleStarts : [] });
}

/**
 * What to show when the reader stops: { kind: 'confirmed', result } | { kind: 'likely', length, candidates } (repeat seen, not
 * sure) | { kind: 'raw', serial } (no repeat: the digits tapped, right if tapping began at the start of the serial) |
 * { kind: 'inconsistent' } | { kind: 'notEnough' }.
 */
export function stopOutcome(digits, result) {
  if (result.state === 'confirmed') return { kind: 'confirmed', result };
  if (result.state === 'likely') return { kind: 'likely', length: result.length, candidates: result.candidates };
  if (result.state === 'tooMany' || digits.length > MAX_RAW) return { kind: 'inconsistent' };
  if (digits.length < MIN_RAW) return { kind: 'notEnough' };
  return { kind: 'raw', serial: digits.join('') };
}

/** Typed text: the digits, the ignored characters, and the reading. No reading (null) while any character is ignored: a 0 typed for a missed digit would give a wrong result. */
export function readText(text) {
  const { digits, invalid } = digitsFromText(text);
  if (invalid.length) return { digits, invalid, result: null };
  return { digits, invalid, result: startFromGroups(readState(digits), text) };
}

/**
 * People often write the serial in groups ("24 173124 173124 17"): a whole group that is one of the rotations marks
 * where the serial starts. Only used when exactly one rotation appears as a group, so a stray grouping changes nothing.
 */
function startFromGroups(result, text) {
  if (result.state !== 'confirmed' || result.serial) return result;
  const groups = new Set(String(text).split(/[^1-9]+/).filter((g) => result.candidates.includes(g)));
  if (groups.size !== 1) return result;
  const [serial] = groups;
  return { ...result, serial, candidates: [serial, ...result.candidates.filter((c) => c !== serial)] };
}

/** Taps are times in ms on any one clock. `now` is passed in so a timer can settle the last digit. */
export function createTapSession() {
  let taps = [];
  let stopped = false;

  function view(now) {
    const read = digitsFromTaps(taps, now, { settle: stopped });
    const result = readState(read.digits, read);
    return {
      taps: taps.length,
      digits: read.digits,
      pending: read.pending,
      result,
      stopped,
      outcome: stopped ? stopOutcome(read.digits, result) : null,
    };
  }

  return {
    view,
    tap(at) { taps.push(at); },
    /** Removes the last tap. */
    undo() { taps.pop(); },
    /** Removes the digit being tapped, or else the last finished digit. */
    deleteLastDigit(now) {
      const { digits, pending } = view(now);
      const count = pending > 0 ? pending : (digits.at(-1) ?? 0);
      taps = taps.slice(0, taps.length - count);
    },
    reset() { taps = []; stopped = false; },
    /** Settles the digit in progress and shows an outcome; the taps are kept. */
    stop() { stopped = true; },
    /** Listens for taps again; the same taps carry on. */
    resume() { stopped = false; },
  };
}
