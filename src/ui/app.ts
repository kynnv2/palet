import { DICTIONARIES } from '../i18n';
import { auditPanel } from './audit';
import type { Context, Panel, View } from './context';
import { startPanel, tunePanel } from './controls';
import { h, icon } from './dom';
import { createToast, guessOs, initialLang, langSwitch, skipLink, topBar, wear } from './frame';
import { openInstall, pluginPanel, usePanel } from './plugins';
import { previewPanel } from './preview';
import { openShare } from './share';
import { Store } from './store';
import { swatchPanel } from './swatches';

export function mount(root: HTMLElement): void {
  const store = new Store();
  const view: View = { scene: 'agent', vision: 'normal', pluginId: 'claude-code', os: guessOs() };
  let lang = initialLang();
  let panels: Panel[] = [];

  const toast = createToast();

  const render = () => {
    const t = DICTIONARIES[lang];
    const context: Context = { store, view, lang, t, toast };
    document.documentElement.lang = lang;
    document.title = t.title;

    const undo = h('button', { type: 'button', class: 'btn square', 'aria-label': t.undo, title: `${t.undo} (Ctrl+Z)`, onClick: () => store.undo() }, icon('undo'));
    const redo = h('button', { type: 'button', class: 'btn square', 'aria-label': t.redo, title: `${t.redo} (Ctrl+Shift+Z)`, onClick: () => store.redo() }, icon('redo'));
    const language = langSwitch(lang, (value) => {
      lang = value;
      render();
    });

    const start = startPanel(context);
    const tune = tunePanel(context);
    const preview = previewPanel(context);
    const swatches = swatchPanel(context);
    const audit = auditPanel(context);
    const plugins = pluginPanel(context);
    panels = [start, tune, preview, swatches, audit, plugins];

    root.replaceChildren(
      skipLink(lang),
      topBar(
        lang,
        'theme',
        [
          undo,
          redo,
          language,
          h('button', { type: 'button', class: 'btn', onClick: () => openShare(context) }, t.share),
          h('button', { type: 'button', class: 'btn primary', onClick: () => openInstall() }, t.installTheme),
        ],
        () => store.persist(),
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
      wear(store.state.colors);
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
