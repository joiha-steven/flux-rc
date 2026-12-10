// Native <dialog> wrapper plus the Presets, Saved and Share-link dialogs.
import { h } from './dom.js';
import { openDialog } from './dialog.js';
import { PRESETS } from '../data/presets.js';
import { parseSource, normalizeConfig } from '../core/index.js';
import { listSaved, addSaved, renameSaved, deleteSaved } from './storage.js';
import { readHistory } from './history-store.js';
import { summaryText } from './config-summary.js';
import { showToast } from './toast.js';
import { t, locale } from './i18n.js';

/** Puts the number of saved setups in the "My saved setups" key; no number when there are none. */
export function updateSavedLabel() {
  const key = document.getElementById('btn-saved');
  if (!key) return;
  const n = listSaved().items.length;
  key.textContent = n ? t('quick.savedCount', { n }) : t('quick.saved');
}

export function openPresets(store) {
  let error = '';
  openDialog(t('presets.title'), (render, dlg) => [
    error && h('p', { class: 'form-error', role: 'alert' }, error),
    h('h3', { class: 'card-title' }, t('presets.vendorHeading')),
    h('p', { class: 'hint' }, t('presets.vendorHint')),
    h('ul', { class: 'list' }, PRESETS.map((p) => h('li', {}, h('button', {
      type: 'button', class: 'list-item list-card', 'aria-label': t('presets.loadPreset', { name: p.name }), 'data-k': `preset:${p.id}`,
      onclick: () => {
        const before = store.get();
        try { store.replace(parseSource(p.source)); } catch (e) {
          console.error('flux-rc: preset could not be loaded', e);
          error = t('presets.loadError');
          render();
          return;
        }
        dlg.close();
        showToast(t('toast.presetLoaded', { name: p.name }), { label: t('common.undo'), onClick: () => store.replace(before) });
      },
    }, h('span', { class: 'list-title' }, p.name), h('span', { class: 'list-sub' }, p.description))))),
  ]);
}

const when = (t) => {
  const date = new Date(t);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};

const whenTime = (at) => {
  try { return new Intl.DateTimeFormat(locale(), { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(at)); } catch (error) {
    console.warn('flux-rc: could not format a history date', error);
    return '';
  }
};

/** "Programmed on this device": the last configs that reached the success screen. Nothing at all when there are none. */
function historySection(store, dlg, go, ui) {
  const history = readHistory(localStorage);
  if (!history.length) return null;
  const load = (entry, index) => {
    const before = store.get();
    try { store.replace(normalizeConfig(entry.config)); } catch (error) {
      console.error('flux-rc: history entry is invalid', error);
      ui.error = t('saved.errorLoad');
      go(`history:${index}`);
      return;
    }
    dlg.close();
    showToast(t('toast.loadedHistory'), { label: t('common.undo'), onClick: () => store.replace(before) });
  };
  return h('section', { class: 'history' },
    h('h3', { class: 'card-title' }, t('history.title')),
    h('ul', { class: 'list' }, history.map((entry, i) => h('li', { class: 'list-item' },
      h('span', { class: 'list-title' }, whenTime(entry.at)),
      h('span', { class: 'list-sub history-summary' }, summaryText(entry.config)),
      h('div', { class: 'list-actions' }, h('button', { type: 'button', class: 'btn btn-small', 'data-k': `history:${i}`,
        'aria-label': t('history.load', { date: whenTime(entry.at) }), onclick: () => load(entry, i) }, t('common.load')))))));
}

export function openSaved(store) {
  const ui = { renaming: null, renameValue: null, deleting: null, error: '', name: '' };
  const dlg = openDialog(t('saved.title'), (render, dlg) => {
    const { ok, items } = listSaved();
    if (!ok) return [h('p', { class: 'note' }, t('saved.unavailable'))];
    // Every state change goes through go(): it sets what should have focus once the list is rebuilt.
    const go = (focusKey) => { dlg.focusKey = focusKey; render(); };
    const input = h('input', {
      type: 'text', class: 'text-input', id: 'save-name', maxlength: 80, autocomplete: 'off', 'data-k': 'save-name', value: ui.name,
      'aria-describedby': ui.error ? 'saved-error' : null, 'aria-invalid': ui.error ? 'true' : null,
      oninput: (e) => { ui.name = e.target.value; },
    });
    const save = (e) => {
      e.preventDefault();
      const name = input.value.trim();
      if (!name) { ui.error = t('saved.errorNoName'); go('save-name'); return; }
      if (addSaved(name, store.get())) { ui.error = ''; ui.name = ''; showToast(t('toast.saved', { name })); }
      else ui.error = t('saved.errorSave');
      go('save-name');
    };
    const itemRow = (item) => {
      const name = String(item.name ?? t('saved.untitled'));
      if (ui.renaming === item.id) {
        const field = h('input', { type: 'text', class: 'text-input', maxlength: 80, value: ui.renameValue ?? name, 'data-k': 'rename-field', 'aria-label': t('saved.newName', { name }),
          oninput: (e) => { ui.renameValue = e.target.value; } });
        const submit = (e) => {
          e.preventDefault();
          if (!field.value.trim()) return;
          if (!renameSaved(item.id, field.value.trim())) {
            ui.renameValue = field.value; // keep what the user typed
            ui.error = t('saved.errorRename');
            go('rename-field');
            return;
          }
          ui.renaming = null; ui.renameValue = null; ui.error = '';
          go(`rename:${item.id}`);
        };
        return h('li', { class: 'list-item' }, h('form', { class: 'inline-form', onsubmit: submit },
          field, h('div', { class: 'list-actions' }, h('button', { type: 'submit', class: 'btn btn-small' }, t('common.rename')),
            h('button', { type: 'button', class: 'btn btn-small btn-ghost', onclick: () => { ui.renaming = null; ui.renameValue = null; ui.error = ''; go(`rename:${item.id}`); } }, t('common.cancel')))));
      }
      if (ui.deleting === item.id) {
        return h('li', { class: 'list-item' }, h('span', { class: 'list-title', title: name }, t('saved.deleteConfirm', { name })),
          h('div', { class: 'list-actions' },
            h('button', { type: 'button', class: 'btn btn-small btn-danger', 'data-k': `delete-confirm:${item.id}`, onclick: () => {
              if (!deleteSaved(item.id)) { ui.error = t('saved.errorDelete'); go(`delete-confirm:${item.id}`); return; }
              ui.deleting = null; ui.error = ''; go('save-name');
            } }, t('common.delete')),
            h('button', { type: 'button', class: 'btn btn-small', 'data-k': `delete-cancel:${item.id}`, onclick: () => { ui.deleting = null; ui.error = ''; go(`delete:${item.id}`); } }, t('common.cancel'))));
      }
      return h('li', { class: 'list-item' },
        h('span', { class: 'list-title', title: name }, name),
        h('span', { class: 'list-sub' }, when(item.savedAt)),
        h('div', { class: 'list-actions' },
          h('button', { type: 'button', class: 'btn btn-small', 'aria-label': t('saved.load', { name }), 'data-k': `load:${item.id}`, onclick: () => {
            const before = store.get();
            try { store.replace(normalizeConfig(item.config)); } catch (error) {
              console.error('flux-rc: saved config is invalid', error);
              ui.error = t('saved.errorLoad');
              go(`load:${item.id}`);
              return;
            }
            dlg.close();
            showToast(t('toast.loadedName', { name }), { label: t('common.undo'), onClick: () => store.replace(before) });
          } }, t('common.load')),
          h('button', { type: 'button', class: 'btn btn-small', 'aria-label': t('saved.rename', { name }), 'data-k': `rename:${item.id}`, onclick: () => { ui.renaming = item.id; ui.renameValue = null; ui.error = ''; go('rename-field'); } }, t('common.rename')),
          h('button', { type: 'button', class: 'btn btn-small btn-danger', 'aria-label': t('saved.delete', { name }), 'data-k': `delete:${item.id}`, onclick: () => { ui.deleting = item.id; ui.error = ''; go(`delete-cancel:${item.id}`); } }, t('common.delete'))));
    };
    return [
      h('form', { class: 'inline-form', onsubmit: save },
        h('div', { class: 'select-field' }, h('label', { class: 'field-label', for: 'save-name' }, t('saved.nameLabel')), input),
        h('button', { type: 'submit', class: 'btn btn-primary', 'data-k': 'save' }, t('saved.saveCurrent'))),
      ui.error && h('p', { class: 'form-error', id: 'saved-error', role: 'alert' }, ui.error),
      items.length ? h('ul', { class: 'list' }, items.map(itemRow)) : h('p', { class: 'note' }, t('saved.empty')),
      historySection(store, dlg, go, ui),
    ];
  }, { initialFocus: '#save-name' });
  dlg.addEventListener('close', updateSavedLabel);
}

export { shareLink } from './share-dialog.js';
