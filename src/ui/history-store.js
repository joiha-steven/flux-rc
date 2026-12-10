// Programming history: the configs that were really programmed on this device, newest first.
// Takes the storage as an argument so tests can pass a fake. No DOM, no imports.
export const HISTORY_KEY = 'flux-rc:history';
export const HISTORY_MAX = 10;

const group = (g) => g && typeof g === 'object' && Array.isArray(g.modes);
const valid = (e) => e && typeof e === 'object' && Number.isFinite(e.at) && e.config && typeof e.config === 'object'
  && group(e.config.single) && group(e.config.dual);

/** Entries, newest first. Anything damaged is dropped; a storage failure gives []. */
export function readHistory(storage) {
  try {
    const raw = storage.getItem(HISTORY_KEY);
    const list = raw === null ? [] : JSON.parse(raw);
    return Array.isArray(list) ? list.filter(valid).slice(0, HISTORY_MAX) : [];
  } catch (error) {
    console.warn('flux-rc: could not read the programming history', error);
    return [];
  }
}

/** Adds { at, config } on top. Skips a config identical to the newest entry. Returns true when stored. */
export function recordHistory(storage, config, at = Date.now()) {
  try {
    const list = readHistory(storage);
    if (list.length && JSON.stringify(list[0].config) === JSON.stringify(config)) return false;
    storage.setItem(HISTORY_KEY, JSON.stringify([{ at, config }, ...list].slice(0, HISTORY_MAX)));
    return true;
  } catch (error) {
    console.warn('flux-rc: could not save the programming history', error);
    return false;
  }
}
