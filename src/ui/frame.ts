/** İki sayfanın (Tema, Topluluk) ortak çerçevesi. */
import { chromeOf } from '../core/chrome';
import { modeOf, type Colors } from '../core/theme';
import { DICTIONARIES, type Lang } from '../i18n';
import { GALLERY } from '../i18n/gallery';
import type { Os } from '../plugins';
import { h, segmented } from './dom';
import { readStorage, writeStorage } from './store';

const LANG = 'palet:lang';

export function initialLang(): Lang {
  const saved = readStorage(LANG);
  if (saved === 'tr' || saved === 'en') return saved;
  return navigator.language.toLowerCase().startsWith('tr') ? 'tr' : 'en';
}

export function guessOs(): Os {
  const agent = navigator.userAgent;
  if (/Mac|iPhone|iPad/.test(agent)) return 'mac';
  if (/Linux|X11/.test(agent) && !/Android/.test(agent)) return 'linux';
  return 'windows';
}

/** Arayüz, temayı "giyer". */
export function wear(colors: Colors): void {
  const chrome = chromeOf(colors);
  const style = document.documentElement.style;
  for (const [key, hex] of Object.entries(chrome)) style.setProperty(`--${key}`, hex);
  style.colorScheme = modeOf(colors);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', chrome.bg);
}

export function createToast(): (message: string) => void {
  // popover: açık bir pencerenin (dialog) bile üstünde görünür.
  const box = h('div', { class: 'toast', role: 'status', popover: 'manual' });
  let timer = 0;
  return (message) => {
    clearTimeout(timer);
    if (box.matches(':popover-open')) box.hidePopover();
    // Modal açıkken dışarıdaki öğeler ekran okuyucuya kapalıdır; içine taşı.
    (document.querySelector('dialog[open]') ?? document.body).append(box);
    box.showPopover();
    box.textContent = message;
    timer = window.setTimeout(() => {
      if (box.isConnected) box.hidePopover();
    }, 3200);
  };
}

export function langSwitch(lang: Lang, onChange: (lang: Lang) => void): HTMLElement {
  const { el } = segmented<Lang>(
    DICTIONARIES[lang].langLabel,
    [
      { value: 'tr', label: 'TR' },
      { value: 'en', label: 'EN' },
    ],
    lang,
    (value) => {
      writeStorage(LANG, value);
      onChange(value);
      document.querySelector<HTMLInputElement>('.lang input:checked')?.focus();
    },
  );
  el.classList.add('lang');
  return el;
}

export function topBar(
  lang: Lang,
  page: 'theme' | 'community',
  actions: HTMLElement[],
  onLeave: () => void = () => {},
): HTMLElement {
  const t = GALLERY[lang];
  const link = (id: typeof page, href: string, label: string) =>
    h('a', { href, onClick: onLeave, 'aria-current': id === page ? 'page' : undefined }, label);
  return h(
    'header',
    { class: 'top' },
    h(
      'div',
      { class: 'brand' },
      h('span', { class: 'mark' }, 'Palet'),
      h('a', { href: 'https://sobremesadigital.com.tr', rel: 'noopener' }, DICTIONARIES[lang].by),
    ),
    h(
      'nav',
      { class: 'pages', 'aria-label': t.nav },
      link('theme', './index.html', t.navTheme),
      link('community', './topluluk.html', t.navCommunity),
    ),
    h('div', { class: 'bar' }, ...actions),
  );
}

export function skipLink(lang: Lang): HTMLElement {
  return h(
    'a',
    {
      class: 'skip',
      href: '#main',
      onClick: (event: Event) => {
        // # bölümü temayı ya da eklentiyi taşır; normal bağlantı onu silerdi.
        event.preventDefault();
        document.getElementById('main')?.focus();
      },
    },
    DICTIONARIES[lang].skip,
  );
}
