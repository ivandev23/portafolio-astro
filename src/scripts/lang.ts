import { dict, type Key, type Lang } from '../data/i18n';
import { $$, store } from './env';

export let lang: Lang = store('lang') === 'en' ? 'en' : 'es';
export const tr = (key: string): string => dict[lang][key as Key] ?? key;

export function setLang(next: Lang): void {
  lang = next;
  store('lang', next);
  document.documentElement.lang = next;
  document.title = tr('ui.title');
  $$('[data-i18n]').forEach((el) => (el.textContent = tr(el.dataset.i18n!)));
  $$('[data-i18n-label]').forEach((el) => el.setAttribute('aria-label', tr(el.dataset.i18nLabel!)));
  document.getElementById('lang')!.textContent = next === 'es' ? 'EN' : 'ES';
  document.dispatchEvent(new CustomEvent('langchange'));
}
