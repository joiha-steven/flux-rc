// The result of a confirmed reading, shared by both tabs: the serial big with Copy and a Lux-RC lookup link, or, when the
// start of the serial is unknown, every rotation with its own lookup link. Styles: styles/serial.css (colours come from
// the page tokens, which the Program screen overrides, so it fits both places).
import { h } from './dom.js';
import { t } from './i18n.js';
import { lookupUrl } from '../core/serial-read.js';
import { copyText } from './clipboard.js';

const lookupLink = (serial, label, ariaLabel, primary = false) => h('a', {
  class: `btn serial-lookup${primary ? ' btn-primary' : ''}`, href: lookupUrl(serial), target: '_blank', rel: 'noopener noreferrer', 'aria-label': ariaLabel,
}, label, ' ↗');

const candidateList = (candidates) => h('ul', { class: 'serial-candidates' }, candidates.map((serial) => h('li', {},
  h('span', { class: 'serial-cand mono', 'data-serial': serial }, serial),
  lookupLink(serial, t('serial.result.lookup'), t('serial.result.candidate', { serial })))));

/** `confirmed` is the findSerial result with state 'confirmed'. Returns the element. */
export function resultView(confirmed) {
  if (confirmed.serial) {
    const { serial } = confirmed;
    return h('section', { class: 'serial-result', 'aria-label': t('serial.result.title') },
      h('p', { class: 'serial-big mono', 'data-serial': serial }, serial),
      h('div', { class: 'serial-actions' },
        h('button', { type: 'button', class: 'btn', onclick: () => copyText(serial, t('serial.result.copied')) }, t('serial.result.copy')),
        lookupLink(serial, t('serial.result.lookup'), `${t('serial.result.lookup')}: ${serial}`, true)));
  }
  const { candidates } = confirmed;
  return h('section', { class: 'serial-result', 'aria-label': t('serial.result.title') },
    h('p', { class: 'serial-candidates-title' }, t('serial.result.candidates', { n: candidates.length })),
    h('p', { class: 'hint' }, t('serial.result.candidatesHint')),
    candidateList(candidates));
}

/** The outcome of pressing "Stop and see result" (stopOutcome in serial-taps.js). Returns the element. */
export function stoppedView(outcome) {
  const section = (...kids) => h('section', { class: 'serial-result', 'aria-label': t('serial.stop.title') }, ...kids);
  switch (outcome.kind) {
    case 'confirmed': return resultView(outcome.result);
    case 'likely':
      return section(
        h('p', { class: 'serial-candidates-title' }, t('serial.stop.notCertain')),
        h('p', { class: 'hint' }, t('serial.stop.likelyHint', { n: outcome.length })),
        candidateList(outcome.candidates));
    case 'raw':
      return section(
        h('p', { class: 'serial-candidates-title' }, t('serial.stop.raw')),
        h('p', { class: 'serial-big mono', 'data-serial': outcome.serial }, outcome.serial),
        h('div', { class: 'serial-actions' },
          h('button', { type: 'button', class: 'btn', onclick: () => copyText(outcome.serial, t('serial.result.copied')) }, t('serial.result.copy')),
          lookupLink(outcome.serial, t('serial.result.lookup'), `${t('serial.result.lookup')}: ${outcome.serial}`, true)),
        h('p', { class: 'hint' }, t('serial.stop.rawNote')));
    case 'inconsistent': return section(h('p', {}, t('serial.stop.inconsistent')));
    default: return section(h('p', {}, t('serial.stop.notEnough')));
  }
}

const STATUS_KEYS = {
  tap: { collecting: 'serial.status.collecting.tap', confirmed: 'serial.status.confirmed.tap', mismatch: 'serial.status.mismatch.tap' },
  text: { collecting: 'serial.status.collecting.text', confirmed: 'serial.status.confirmed.text', mismatch: 'serial.status.mismatch.text' },
};

/** Status line text for a readState() result; `source` is 'tap' or 'text' (some wordings differ); `count` is the digits read so far. */
export function statusText(result, source, count = 0) {
  if (result.state === 'likely') return t('serial.status.likely', { n: result.length, k: result.more });
  if (result.state === 'collecting' && source === 'tap') return count ? t('serial.status.collecting.tap', { n: count }) : t('serial.status.start');
  if (result.state === 'tooMany') return t('serial.status.tooMany');
  return t(STATUS_KEYS[source][result.state]);
}
