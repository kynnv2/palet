import { chromeOf } from '../core/chrome';
import { modeOf } from '../core/theme';
import { DICTIONARIES, type Lang } from '../i18n';
import type { Os } from '../plugins';
import { auditPanel } from './audit';
import type { Context, Panel, View } from './context';
import { startPanel, tunePanel } from './controls';
import { h, icon, segmented } from './dom';
import { openInstall, pluginPanel, usePanel } from './plugins';
import { previewPanel } from './preview';
import { openShare } from './share';
import { readStorage, Store, writeStorage } from './store';
import { swatchPanel } from './swatches';

const LANG = 'palet:lang';

function initialLang(): Lang {
  const saved = readStorage(LANG);
  if (saved === 'tr' || saved === 'en') return saved;
  return navigator.language.toLowerCase().startsWith('tr') ? 'tr' : 'en';
}

function guessOs(): Os {
  const agent = navigator.userAgent;
  if (/Mac|iPhone|iPad/.test(agent)) return 'mac';
  if (/Linux|X11/.test(agent) && !/Android/.test(agent)) return 'linux';
  return 'windows';
}

export function mount(root: HTMLElement): void {
  const store = new Store();
  const view: View = { scene: 'agent', vision: 'normal', pluginId: 'windows-terminal', os: guessOs() };
  if (view.os === 'mac') view.pluginId = 'iterm2';
  if (view.os === 'linux') view.pluginId = 'ghostty';
  let lang = initialLang();
  let panels: Panel[] = [];

  // popover: açık bir pencerenin (dialog) bile üstünde görünür.
  const toastBox = h('div', { class: 'toast', role: 'status', popover: 'manual' });
  let toastTimer = 0;
  const toast = (message: string) => {
    clearTimeout(toastTimer);
    if (toastBox.matches(':popover-open')) toastBox.hidePopover();
    // Modal açıkken dışarıdaki öğeler ekran okuyucuya kapalıdır; içine taşı.
    (document.querySelector('dialog[open]') ?? document.body).append(toastBox);
    toastBox.showPopover();
    toastBox.textContent = message;
    toastTimer = window.setTimeout(() => {
      if (toastBox.isConnected) toastBox.hidePopover();
    }, 3200);
  };

  const wear = () => {
    const chrome = chromeOf(store.state.colors);
    const style = document.documentElement.style;
    for (const [key, hex] of Object.entries(chrome)) style.setProperty(`--${key}`, hex);
    style.colorScheme = modeOf(store.state.colors);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', chrome.bg);
  };

  const render = () => {
    const t = DICTIONARIES[lang];
    const context: Context = { store, view, lang, t, toast };
    document.documentElement.lang = lang;
    document.title = t.title;

    const undo = h('button', { type: 'button', class: 'btn square', 'aria-label': t.undo, title: `${t.undo} (Ctrl+Z)`, onClick: () => store.undo() }, icon('undo'));
    const redo = h('button', { type: 'button', class: 'btn square', 'aria-label': t.redo, title: `${t.redo} (Ctrl+Shift+Z)`, onClick: () => store.redo() }, icon('redo'));
    const language = segmented<Lang>(
      t.langLabel,
      [
        { value: 'tr', label: 'TR' },
        { value: 'en', label: 'EN' },
      ],
      lang,
      (value) => {
        lang = value;
        writeStorage(LANG, value);
        render();
        document.querySelector<HTMLInputElement>('.lang input:checked')?.focus();
      },
    );
    language.el.classList.add('lang');

    const start = startPanel(context);
    const tune = tunePanel(context);
    const preview = previewPanel(context);
    const swatches = swatchPanel(context);
    const audit = auditPanel(context);
    const plugins = pluginPanel(context);
    panels = [start, tune, preview, swatches, audit, plugins];

    root.replaceChildren(
      h('a', { class: 'skip', href: '#main', onClick: (event: Event) => {
        // # bölümü temayı taşır; normal bağlantı onu silerdi.
        event.preventDefault();
        document.getElementById('main')?.focus();
      } }, t.skip),
      h(
        'header',
        { class: 'top' },
        h('div', { class: 'brand' }, h('span', { class: 'mark' }, 'Palet'), h('a', { href: 'https://sobremesadigital.com.tr', rel: 'noopener' }, t.by)),
        h('div', { class: 'bar' }, undo, redo, language.el, h('button', { type: 'button', class: 'btn', onClick: () => openShare(context) }, t.share), h('button', { type: 'button', class: 'btn primary', onClick: () => openInstall() }, t.installTheme)),
      ),
      h(
        'main',
        { id: 'main', tabIndex: -1 },
        h('div', { class: 'intro' }, h('h1', {}, t.headline), h('p', {}, t.lead)),
        h('div', { class: 'bench' }, start.el, h('div', { class: 'stage' }, preview.el, usePanel(context), swatches.el), tune.el),
        plugins.el,
        audit.el,
      ),
      h('footer', {}, h('p', {}, t.footer)),
    );

    const update = () => {
      wear();
      undo.disabled = !store.canUndo;
      redo.disabled = !store.canRedo;
      for (const panel of panels) panel.update(store.state);
    };
    store.clearListeners();
    store.subscribe(update);
    update();
  };

  render();
  if (store.badLink) toast(DICTIONARIES[lang].badLink);

  document.addEventListener('palet:vision', () => panels.forEach((panel) => panel.update(store.state)));
  window.addEventListener('hashchange', () => {
    if (!store.loadFromUrl()) toast(DICTIONARIES[lang].badLink);
  });
  document.addEventListener('keydown', (event) => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || document.querySelector('dialog[open]')) return;
    // Yazı alanında Ctrl+Z, yazının kendi geri almasıdır.
    const target = event.target as HTMLElement;
    if (target.matches('input[type="text"], textarea')) return;
    const key = event.key.toLowerCase();
    if (key === 'z') {
      event.preventDefault();
      if (event.shiftKey) store.redo();
      else store.undo();
    } else if (key === 'y') {
      event.preventDefault();
      store.redo();
    }
  });
}
