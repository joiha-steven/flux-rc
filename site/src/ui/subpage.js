// Chrome every sub-page (guide, serial reader) needs: the main locale (button labels, language menu), the theme button and the
// language menu. `pagePath(code)` gives the sub-page's own URL in a language, so the menu stays on the same page.
import { mountThemeToggle } from './theme.js';
import { loadLocale } from './i18n.js';
import { mountLanguageMenu } from './language-menu.js';

export function mountPageChrome(pagePath) {
  return loadLocale().then(() => {
    mountThemeToggle(document.getElementById('btn-theme'));
    mountLanguageMenu(document.getElementById('btn-lang'), pagePath);
  });
}
