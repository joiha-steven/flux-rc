// The header bar of the sub-pages (PIN guide, serial reader), in one language. It is the programmer's bar (index.html) with the
// wordmark as a link home and the current page's link marked, so nothing moves between the pages. test/header.test.js keeps the two in step.
import { LANGUAGES, languagePath, guidePath, serialPath } from './i18n.js';
import { esc } from './guide-svg.js';

/** `main` is the programmer's strings for the language, `language` an entry of LANGUAGES, `current` 'guide' or 'serial'. */
export function headerHtml(main, language = LANGUAGES[0], current) {
  const here = (name) => (current === name ? ' aria-current="page"' : '');
  const link = (name, id, href, key) => `<a class="nav-link" id="${id}" href="${href}"${here(name)} aria-label="${esc(main[`topbar.${key}`])}" data-i18n-attr="aria-label:topbar.${key}"><span class="l" data-i18n="topbar.${key}">${esc(main[`topbar.${key}`])}</span><span class="s" data-i18n="topbar.${key}Short">${esc(main[`topbar.${key}Short`])}</span></a>`;
  const lang = esc(main['lang.label']);
  const theme = esc(main['theme.switchToLight']);
  return `  <header class="topbar">
    <div class="page topbar-inner">
      <div class="brand">
        <a class="wordmark" href="${languagePath(language.code)}">flux-rc</a>
      </div>
      <div class="topbar-nav">
        ${link('guide', 'btn-guide', guidePath(language.code), 'help')}
        ${link('serial', 'btn-serial', serialPath(language.code), 'serial')}
      </div>
      <div class="topbar-tools">
        <div class="menu-wrap lang-wrap">
          <button type="button" class="btn btn-outline lang-btn" id="btn-lang" aria-label="${lang}" title="${lang}" data-i18n-attr="aria-label:lang.label;title:lang.label" aria-haspopup="menu" aria-expanded="false">${esc(language.short)}</button>
        </div>
        <button type="button" class="btn btn-outline btn-icon" id="btn-theme" aria-label="${theme}" title="${theme}"></button>
      </div>
    </div>
  </header>`;
}
