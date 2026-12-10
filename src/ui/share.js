// Share links. New links: "#s=" + the short code from src/core/share-code.js. Old links, still
// read because people saved them: "#c=" + base64url(JSON of the config).
import { normalizeConfig } from '../core/index.js';
import { encodeShareCode, decodeShareCode } from '../core/share-code.js';

const PREFIX = '#s=';
const LEGACY_PREFIX = '#c=';

export function encodeShare(config) {
  return encodeShareCode(config);
}

// Always the root page, so whoever opens the link gets their own browser's language, not the sender's.
export function shareUrl(config) {
  return `${location.origin}/${PREFIX}${encodeShare(config)}`;
}

export function hasShare(hash) {
  return typeof hash === 'string' && (hash.startsWith(PREFIX) || hash.startsWith(LEGACY_PREFIX));
}

function decodeLegacy(text) {
  const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return normalizeConfig(JSON.parse(new TextDecoder().decode(bytes)));
}

/** Throws when the hash cannot be decoded or is not a config object. */
export function decodeShare(hash) {
  if (hash.startsWith(PREFIX)) return decodeShareCode(hash.slice(PREFIX.length));
  return decodeLegacy(hash.slice(LEGACY_PREFIX.length));
}
