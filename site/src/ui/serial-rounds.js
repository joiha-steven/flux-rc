// Lays a confirmed digit stream out as one round per row, so the repeat is visible. Pure, no DOM (tested in test/serial-rounds.test.js).
// Input: the digits read, the cycle length and the serial (a string, or null when the start of the serial is unknown).
// Output: { length, lead, rounds }. `lead` are the digits before the first round (the partial start); they belong to the last
// columns of their own row. `rounds` are the rows of up to `length` digits, the last one may be short.

/** Index where the first round starts. A known serial decides; otherwise the first full cycle (digit 0 is skipped if it is a cut-short first digit). */
export function roundStart(digits, length, serial) {
  if (serial) {
    for (let s = 0; s < length && s < digits.length; s++) {
      const fits = [...serial].every((c, k) => s + k >= digits.length || Number(c) === digits[s + k] || (s + k === 0 && digits[0] < Number(c)));
      if (fits) return s;
    }
  }
  return digits.length > length && digits[0] < digits[length] ? 1 : 0;
}

export function layoutRounds(digits, length, serial) {
  const start = roundStart(digits, length, serial);
  const rounds = [];
  for (let i = start; i < digits.length; i += length) rounds.push(digits.slice(i, i + length));
  return { length, lead: digits.slice(0, start), rounds };
}
