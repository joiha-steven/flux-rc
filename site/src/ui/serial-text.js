// Tab "Type what you wrote down": the digit stream typed or pasted, read live with the same status and result view as the tap reader.
import { h, uid } from './dom.js';
import { t } from './i18n.js';
import { readText } from '../core/serial-taps.js';
import { resultView, statusText } from './serial-result.js';

/** Returns the element and `setDigits(text)`, which fills the field (used when the tap reader closes). */
export function textReader() {
  const id = uid('serial-text');
  const field = h('input', {
    type: 'text', inputmode: 'numeric', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', id, class: 'serial-input mono',
    placeholder: t('serial.text.placeholder'), 'aria-describedby': `${id}-hint ${id}-status`, oninput: update,
  });
  const invalid = h('p', { class: 'serial-invalid', role: 'alert' });
  const count = h('p', { class: 'hint' });
  const status = h('p', { class: 'serial-status', id: `${id}-status`, role: 'status', 'aria-live': 'polite' });
  const resultEl = h('div', { class: 'serial-result-slot' });

  function update() {
    const { digits, invalid: bad, result } = readText(field.value);
    invalid.textContent = bad.length ? t('serial.text.invalid', { chars: bad.join(' ') }) : '';
    field.toggleAttribute('aria-invalid', bad.length > 0);
    count.textContent = digits.length ? t('serial.text.count', { n: digits.length }) : '';
    status.textContent = result && digits.length ? statusText(result, 'text', digits.length) : '';
    resultEl.replaceChildren(...(result?.state === 'confirmed' ? [resultView(result)] : []));
  }

  const el = h('div', { class: 'serial-text' },
    h('label', { class: 'field-label', for: id }, t('serial.text.label')),
    h('p', { class: 'hint', id: `${id}-hint` }, t('serial.text.hint')),
    field, invalid, count, status, resultEl);
  return { el, setDigits(text) { field.value = text; update(); } };
}
