// Battery runtime estimate per mode. Model, assumptions and sources: docs/design.md "Runtime estimate".
// Pure: no DOM. Returns a range in hours or a reason why it will not give a number.
import { LEVELS, AFTERBURNING } from './levels.js';

/** Typical quality cells (mAh); the user can override the capacity. */
export const CELL_SIZES = {
  'li-ion': [
    { id: '18350', mAh: 1100 }, { id: '18500', mAh: 1600 }, { id: '18650', mAh: 3000 }, { id: '21700', mAh: 4500 },
  ],
  cr123a: [{ id: 'cr123a', mAh: 1500 }],
};
export const MAH_RANGE = { min: 100, max: 20000 };

const NOMINAL_V = { 'li-ion': 3.6, cr123a: 3.0 };
export const POWER_SPREAD = 0.15; // listed watts +-15 %: constant current, so real watts follow LED voltage and temperature
export const TOO_LOW_W = 0.02; // below this the driver's own drain dominates
export const OPTIMISTIC_W = 0.1; // below this standby drain is unknown, so the answer is an upper bound
export const HEAT_W = 5; // above this the body usually cannot shed the heat, so the light dims
export const SINGLE_CELL_CAP_W = 17; // ~5 A input limit x 3.5 V
export const CR123A_MAX_A = 1.5;
const USABLE = { low: 0.8, high: 0.95 }; // share of rated capacity reached before the 2.8 V cut-off (age, temperature, cut-off)
const BLINKING = new Set(['sos', 'strobe', 'beacon', 'signal']);

/** Rated capacity for a cell size id (or the capacity given), or null when invalid. */
export function cellCapacity({ cells = 'li-ion', size, mAh }) {
  if (mAh !== undefined && mAh !== null) return Number.isFinite(mAh) && mAh >= MAH_RANGE.min && mAh <= MAH_RANGE.max ? mAh : null;
  return (CELL_SIZES[cells] ?? []).find((c) => c.id === size)?.mAh ?? null;
}

function parseWatts(text) {
  const [value, unit] = text.split(' ');
  return unit === 'mW' ? Number(value) / 1000 : Number(value);
}

/** Listed power in watts for a mode, or null when the mode has no fixed power. */
export function modeWatts(mode) {
  if (mode?.type === 'afterburning') return parseWatts(AFTERBURNING.power);
  if (mode?.type === 'level') return parseWatts(LEVELS[mode.level - 1].power);
  return null;
}

/** Capacity actually delivered at this load, as a fraction of rated: [worst, best]. Guesses, see the docs. */
function loadFactor(cells, amps, mAh) {
  if (cells === 'cr123a') {
    const x = Math.min(amps / CR123A_MAX_A, 1);
    return [1 - 0.65 * x, 1 - 0.35 * x];
  }
  const c = amps / (mAh / 1000);
  return [Math.max(0.6, 1 - 0.1 * c), Math.max(0.85, 1 - 0.02 * c)];
}

/**
 * @param mode  a config mode ({ type: 'level', level } ...) or null
 * @param opts  { group: 'single' | 'dual', cells: 'li-ion' | 'cr123a' (dual only), size?: '18650', mAh?: number }
 * @returns { minHours, maxHours, reason: null | 'heatLimited', capped, upperBound } for a number, or
 *          { reason: 'none' | 'blinking' | 'unknownPower' | 'badCapacity' | 'tooLow' | 'cellLimit' }
 */
export function estimateRuntime(mode, { group = 'single', cells = 'li-ion', size, mAh } = {}) {
  if (!mode) return { reason: 'none' };
  if (BLINKING.has(mode.type)) return { reason: 'blinking' };
  const listed = modeWatts(mode);
  if (listed === null) return { reason: 'unknownPower' };
  const type = group === 'dual' ? cells : 'li-ion';
  const capacity = cellCapacity({ cells: type, size, mAh });
  if (capacity === null) return { reason: 'badCapacity' };
  if (listed < TOO_LOW_W) return { reason: 'tooLow' };

  const count = group === 'dual' ? 2 : 1;
  const volts = NOMINAL_V[type] * count;
  const capped = group === 'single' && listed > SINGLE_CELL_CAP_W;
  const watts = capped ? SINGLE_CELL_CAP_W : listed;
  const amps = watts / volts;
  if (type === 'cr123a' && amps > CR123A_MAX_A) return { reason: 'cellLimit' };

  const [loadLow, loadHigh] = loadFactor(type, amps, capacity);
  const wh = (capacity / 1000) * volts;
  return {
    minHours: (wh * USABLE.low * loadLow) / (watts * (1 + POWER_SPREAD)),
    maxHours: (wh * USABLE.high * loadHigh) / (watts * (1 - POWER_SPREAD)),
    reason: watts > HEAT_W ? 'heatLimited' : null,
    capped,
    upperBound: watts < OPTIMISTIC_W,
  };
}

const floorTo = (x, step) => Math.floor(x / step + 1e-9) * step;
const ceilTo = (x, step) => Math.ceil(x / step - 1e-9) * step;

/**
 * Round an estimate so it does not look more exact than it is. Minutes under 2 h (steps of 5, 10 above an hour),
 * hours up to 48 h (steps of 0.5 under 5 h, else 1), days once the middle of the range reaches 48 h (steps of 0.5 under 5 days, 1, or 7 from 28 days).
 * The low end rounds down and the high end up, so the range only gets wider.
 * Returns { unit: 'min' | 'h' | 'd', min, max } (min === max when both round to one value).
 */
export function roundRuntime(minHours, maxHours) {
  let unit = 'h';
  let lo = minHours;
  let hi = maxHours;
  let step;
  // Under 2 h, minutes: "55–90 min" says more than "0.5–1.5 h", which floors 55 min to half an hour.
  if (maxHours < 2) { unit = 'min'; lo *= 60; hi *= 60; step = hi <= 60 ? 5 : 10; }
  else if (Math.sqrt(minHours * maxHours) >= 48) { unit = 'd'; lo /= 24; hi /= 24; step = hi >= 28 ? 7 : hi < 5 ? 0.5 : 1; }
  else step = maxHours < 5 ? 0.5 : 1;
  const min = Math.max(step, floorTo(lo, step));
  const max = Math.max(min, ceilTo(hi, step));
  return { unit, min, max };
}
