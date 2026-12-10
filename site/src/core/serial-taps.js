// The state of one serial reading, no DOM: the taps made so far, and what they say. Built on serial-read.js.
// docs/design.md, "Serial page".
import { digitsFromTaps, digitsFromText, findSerial } from './serial-read.js';

/** A cycle gap seen once may only be a pause of the reader (undo, a look at the status), so one start is not trusted. */
const MIN_CYCLE_STARTS = 2;

const sum = (xs) => xs.reduce((a, b) => a + b, 0);

/**
 * What a digit stream says: { state, length?, serial?, candidates?, cycles? } with state 'collecting', 'likely',
 * 'confirmed', 'mismatch' or 'tooMany' (a digit of more than 9 flashes, from digitsFromTaps `error`).
 */
export function readState(digits, { cycleStarts = [], error } = {}) {
  if (error) return { state: 'tooMany' };
  return findSerial(digits, { cycleStarts: cycleStarts.length >= MIN_CYCLE_STARTS ? cycleStarts : [] });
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

  function view(now) {
    const read = digitsFromTaps(taps, now);
    return {
      taps: taps.length,
      digits: read.digits,
      pending: read.pending,
      result: readState(read.digits, read),
      // Taps of the dropped first run, which belong to no digit.
      skippedTaps: taps.length - sum(read.digits) - read.pending,
    };
  }

  return {
    view,
    tap(at) { taps.push(at); },
    /** Removes the last tap. */
    undo() { taps.pop(); },
    /** Removes the digit being tapped, or else the last finished digit (never the dropped first run). */
    deleteLastDigit(now) {
      const { digits, pending } = view(now);
      const count = pending > 0 ? pending : (digits.at(-1) ?? 0);
      taps = taps.slice(0, taps.length - count);
    },
    reset() { taps = []; },
  };
}
