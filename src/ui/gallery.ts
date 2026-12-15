import { CATALOG } from '../community/catalog';
import { skillFile } from '../community/skill';
import { AGENTS, installSkill, type Agent } from '../community/install';
import type { Entry, SkillEntry, TemplateEntry } from '../community/types';
import type { Theme } from '../core/theme';
import { DICTIONARIES, type Lang } from '../i18n';
import { GALLERY } from '../i18n/gallery';
import type { Os } from '../plugins';
import { fill, safeFile } from '../plugins/custom';
import { zip } from '../plugins/zip';
import { themeOf } from './context';
import { copyText, h, icon, rich, saveFile, segmented } from './dom';
import { editorView } from './entry-editor';
import { createToast, guessOs, initialLang, langSwitch, skipLink, topBar, wear } from './frame';
import { Store } from './store';

type Filter = 'all' | Entry['kind'];

/** Adres: boş = liste · #kimlik = ayrıntı · #yeni = yaz · #yeni:kimlik = türet */
export const NEW = 'yeni';

export interface GalleryContext {
  lang: Lang;
  theme: Theme;
  toast(message: string): void;
}

const fold = (text: string): string =>
  text.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i');

const haystack = new Map(
  CATALOG.map((entry) => [
    entry.id,
    fold(
      [entry.id, entry.title.tr, entry.title.en, entry.about.tr, entry.about.en, entry.author, ...entry.tags].join(' '),
    ),
  ]),
);

export function mountGallery(root: HTMLElement): void {
  const store = new Store();
  const toast = createToast();
  let lang = initialLang();
  let filter: Filter = 'all';
  let query = '';
  let agent: Agent = 'claude-code';
  let os: Os = guessOs();

  const entryLink = (entry: Entry) => h('a', { href: `#${entry.id}` }, entry.title[lang]);

  const listView = (): HTMLElement[] => {
    const t = GALLERY[lang];
    const count = h('p', { class: 'hint', role: 'status' });
    const list = h('ul', { class: 'entries' });
    const draw = () => {
      const words = fold(query).split(/\s+/).filter(Boolean);
      const found = CATALOG.filter(
        (entry) =>
          (filter === 'all' || entry.kind === filter) &&
          words.every((word) => haystack.get(entry.id)!.includes(word)),
      );
      count.textContent = found.length ? t.count(found.length) : t.none;
      list.replaceChildren(
        ...found.map((entry) =>
          h(
            'li',
            {},
            h('h2', {}, entryLink(entry)),
            h('p', {}, entry.about[lang]),
            h('p', { class: 'hint' }, `${t.kind[entry.kind]} · ${entry.author}`),
          ),
        ),
      );
    };
    const search = h('input', {
      type: 'search',
      class: 'field',
      placeholder: t.search,
      'aria-label': t.search,
      value: query,
      onInput: () => {
        query = search.value;
        draw();
      },
    });
    draw();
    return [
      h('div', { class: 'intro' }, h('h1', {}, t.headline), h('p', {}, t.lead)),
      h(
        'section',
        {},
        h(
          'div',
          { class: 'bar finder' },
          search,
          segmented<Filter>(
            t.kindLabel,
            (['all', 'skill', 'template'] as const).map((value) => ({ value, label: t.kinds[value] })),
            filter,
            (value) => {
              filter = value;
              draw();
            },
          ).el,
          h('a', { class: 'btn primary', href: `#${NEW}` }, icon('plus'), t.write),
        ),
        count,
        list,
      ),
    ];
  };

  const copyButton = (text: () => string, label: string) =>
    h(
      'button',
      {
        type: 'button',
        class: 'btn',
        onClick: async () => {
          const d = DICTIONARIES[lang];
          toast((await copyText(text())) ? d.copied : d.copyFailed);
        },
      },
      label,
    );

  const skillBody = (entry: SkillEntry): HTMLElement[] => {
    const t = GALLERY[lang];
    const d = DICTIONARIES[lang];
    const steps = h('div', { class: 'steps' });
    const system = segmented<Os>(
      d.install,
      (['windows', 'mac', 'linux'] as const).map((value) => ({ value, label: d.os[value] })),
      os,
      (value) => {
        os = value;
        draw();
      },
    );
    const draw = () => {
      system.el.hidden = agent === 'claude-app';
      steps.replaceChildren(
        h('ol', {}, ...installSkill(entry.id, agent, os)[lang].map((step) => h('li', {}, ...rich(step)))),
      );
    };
    draw();
    return [
      h(
        'section',
        { class: 'install', 'aria-labelledby': 'install-title' },
        h('h2', { id: 'install-title' }, t.agent),
        segmented<Agent>(
          t.agent,
          AGENTS.map(({ id, label }) => ({ value: id, label })),
          agent,
          (value) => {
            agent = value;
            draw();
          },
        ).el,
        system.el,
        h(
          'div',
          { class: 'bar' },
          h(
            'button',
            {
              type: 'button',
              class: 'btn primary',
              onClick: () =>
                saveFile(`${entry.id}.zip`, zip([{ path: `${entry.id}/SKILL.md`, content: skillFile(entry) }])),
            },
            d.download(`${entry.id}.zip`),
          ),
          copyButton(() => skillFile(entry), d.copy),
        ),
        steps,
      ),
      h(
        'section',
        { class: 'plugin', 'aria-labelledby': 'content-title' },
        h('h2', { id: 'content-title' }, t.content),
        h('p', { class: 'hint' }, t.trust),
        h('pre', { class: 'mono wrap', tabIndex: 0, 'aria-label': t.content }, skillFile(entry)),
      ),
    ];
  };

  const templateBody = (entry: TemplateEntry, theme: Theme): HTMLElement[] => {
    const t = GALLERY[lang];
    const d = DICTIONARIES[lang];
    const name = safeFile(entry.file, theme);
    const text = fill(entry.template, theme).text;
    const steps = entry.steps.split('\n').filter(Boolean);
    return [
      h(
        'section',
        { class: 'plugin', 'aria-labelledby': 'content-title' },
        h('h2', { id: 'content-title' }, t.content),
        h('p', { class: 'hint' }, t.themed(theme.name)),
        h(
          'div',
          { class: 'bar' },
          h('button', { type: 'button', class: 'btn primary', onClick: () => saveFile(name, text) }, d.download(name)),
          copyButton(() => text, d.copy),
        ),
        h('pre', { class: 'mono', tabIndex: 0, 'aria-label': t.content }, text),
      ),
      ...(steps.length
        ? [
            h(
              'section',
              { class: 'install', 'aria-labelledby': 'install-title' },
              h('h2', { id: 'install-title' }, t.install),
              h('div', { class: 'steps' }, h('ol', {}, ...steps.map((step) => h('li', {}, ...rich(fill(step, theme).text))))),
            ),
          ]
        : []),
    ];
  };

  const detailView = (entry: Entry, theme: Theme): HTMLElement[] => {
    const t = GALLERY[lang];
    const parent = CATALOG.find((other) => other.id === entry.basedOn);
    const children = CATALOG.filter((other) => other.basedOn === entry.id);
    const related = (label: string, entries: Entry[]) =>
      h('p', { class: 'hint' }, label, ...entries.flatMap((other, i) => [i ? ', ' : '', entryLink(other)]));
    return [
      h(
        'div',
        { class: 'intro' },
        h('p', {}, h('a', { href: '#' }, t.back)),
        h('h1', {}, entry.title[lang]),
        h('p', {}, entry.about[lang]),
        h('p', { class: 'hint' }, `${t.kind[entry.kind]} · ${t.byline(entry.author)}`),
        parent ? related(t.basedOn, [parent]) : null,
        children.length ? related(t.derived, children) : null,
        h(
          'div',
          { class: 'bar' },
          h('a', { class: 'btn', href: `#${NEW}:${entry.id}`, title: t.remixHint }, t.remix),
          copyButton(() => location.href, t.link),
        ),
      ),
      ...(entry.kind === 'skill' ? skillBody(entry) : templateBody(entry, theme)),
    ];
  };

  const render = (moved = false) => {
    const t = GALLERY[lang];
    const d = DICTIONARIES[lang];
    const theme = themeOf(store.state, d);
    const context: GalleryContext = { lang, theme, toast };
    const [route = '', from] = location.hash.slice(1).split(':');
    const entry = CATALOG.find((other) => other.id === route);

    let view: HTMLElement[];
    let title = t.title;
    if (route === NEW) {
      view = editorView(context, CATALOG.find((other) => other.id === from));
      title = `${t.editorTitle} · Palet`;
    } else if (entry) {
      view = detailView(entry, theme);
      title = `${entry.title[lang]} · Palet`;
    } else {
      view = listView();
      if (route && !route.startsWith('t=')) toast(t.missing);
    }
    document.documentElement.lang = lang;
    document.title = title;
    root.replaceChildren(
      skipLink(lang),
      topBar(lang, 'community', [
        langSwitch(lang, (value) => {
          lang = value;
          render();
        }),
      ]),
      h('main', { id: 'main', tabIndex: -1, class: route === '' ? '' : 'narrow' }, ...view),
      h('footer', {}, h('p', {}, d.footer)),
    );
    if (moved) {
      // Sayfa değişmiş gibi: başa dön, ekran okuyucu yeni içeriği duysun.
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.getElementById('main')?.focus({ preventScroll: true });
    }
  };

  wear(store.state.colors);
  render();
  window.addEventListener('hashchange', () => render(true));
}

