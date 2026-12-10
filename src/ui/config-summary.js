// One-line summary of a config's modes, for the programming history: "One cell: 6, 14, 21, 28 · Two cells: 6, 14, 21, AB".
import { t } from './i18n.js';
import { tileCode } from './modes-list.js';

const GROUP_TITLE = { single: 'groups.single.title', dual: 'groups.dual.title' };

export function summaryText(config) {
  const parts = ['single', 'dual']
    .filter((key) => config[key]?.enabled)
    .map((key) => t('history.group', { group: t(GROUP_TITLE[key]), modes: config[key].modes.filter(Boolean).map(tileCode).join(', ') }));
  return parts.join(' · ');
}
