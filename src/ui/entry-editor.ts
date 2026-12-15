import { CATALOG } from '../community/catalog';
import { check, errorsOf, type Finding } from '../community/check';
import { parseEntry, serializeEntry } from '../community/file';
import { submitUrl } from '../community/submit';
import { LIMITS, type Entry } from '../community/types';
import { REPO } from '../config';
import { slugify } from '../core/theme';
import { GALLERY } from '../i18n/gallery';
import { DICTIONARIES } from '../i18n';
import { fill, PLACEHOLDERS } from '../plugins/custom';
import { copyText, h, icon, saveFile, segmented } from './dom';
import type { GalleryContext } from './gallery';
import { readStorage, writeStorage } from './store';

const DRAFT = 'palet:draft';

interface Draft {
  kind: Entry['kind'];
  title: string;
  titleOther: string;
  about: string;
  aboutOther: string;
  author: string;
  tags: string;
  when: string;
  body: string;
  file: string;
  steps: string;
  basedOn: string;
}

const EMPTY: Draft = {
  kind: 'skill', title: '', titleOther: '', about: '', aboutOther: '', author: '', tags: '',
  when: '', body: '', file: '{{slug}}.conf', steps: '', basedOn: '',
};

function loadDraft(): Draft {
  try {
    const raw: unknown = JSON.parse(readStorage(DRAFT) ?? '{}');
    if (typeof raw !== 'object' || raw === null) return { ...EMPTY };
    const saved = raw as Record<string, unknown>;
    const draft = { ...EMPTY };
    for (const key of Object.keys(EMPTY) as (keyof Draft)[]) {
      if (key !== 'kind' && typeof saved[key] === 'string') draft[key] = saved[key];
    }
    if (saved['kind'] === 'template') draft.kind = 'template';
    return draft;
  } catch {
    return { ...EMPTY };
  }
}

export function editorView({ lang, theme, toast }: GalleryContext, source?: Entry): HTMLElement[] {
  const t = GALLERY[lang];
  const other = lang === 'tr' ? 'en' : 'tr';

  const fromEntry = (entry: Entry, author: string, basedOn: string): Draft => ({
    kind: entry.kind,
    title: entry.title[lang],
    titleOther: entry.title[other],
    about: entry.about[lang],
    aboutOther: entry.about[other],
    author,
    tags: entry.tags.join(', '),
    when: entry.kind === 'skill' ? entry.when : '',
    body: entry.kind === 'skill' ? entry.body : entry.template,
    file: entry.kind === 'template' ? entry.file : EMPTY.file,
    steps: entry.kind === 'template' ? entry.steps : '',
    basedOn,
  });

  let draft = loadDraft();
  // Aynı eklentiden türetmeye dönülürse yazılanlar korunur.
  if (source && draft.basedOn !== source.id) draft = fromEntry(source, draft.author, source.id);
  else if (!source && draft.basedOn) draft = { ...EMPTY, author: draft.author };

  const toEntry = (): unknown => {
    const title = draft.title.trim();
    const about = draft.about.trim();
    const pair = (main: string, second: string) => ({
      tr: lang === 'tr' ? main : second.trim() || main,
      en: lang === 'en' ? main : second.trim() || main,
    });
    const common = {
      id: title ? slugify(title) : '',
      title: pair(title, draft.titleOther),
      about: pair(about, draft.aboutOther),
      author: draft.author.trim(),
      tags: draft.tags.split(',').map((tag) => tag.trim()).filter(Boolean).map(slugify),
      ...(draft.basedOn && { basedOn: draft.basedOn }),
    };
    return draft.kind === 'skill'
      ? { ...common, kind: 'skill', when: draft.when.trim(), body: draft.body.trim() }
      : {
          ...common, kind: 'template', file: draft.file.trim(),
          template: draft.body.trim() && `${draft.body.trim()}\n`, steps: draft.steps.trim(),
        };
  };

  const results = h('ul', { class: 'findings' });
  const form = h('form', { onSubmit: (event: Event) => event.preventDefault() });
  let current: Entry | null = null;

  const submit = h('button', {
    type: 'button',
    class: 'btn primary',
    onClick: async () => {
      if (!REPO || !current) return;
      const { url, prefilled } = submitUrl(REPO, current);
      if (!prefilled) {
        await copyText(serializeEntry(current));
        toast(t.submitPaste);
      }
      window.open(url, '_blank', 'noopener');
    },
  }, t.submit);
  const save = h('button', {
    type: 'button',
    class: REPO ? 'btn' : 'btn primary',
    onClick: () => current && saveFile(`${current.id}.md`, serializeEntry(current), 'text/markdown'),
  }, t.save);

  const review = () => {
    const { entry, findings } = check(toEntry());
    const explain = (finding: Finding): string => {
      const detail =
        finding.code === 'id' || finding.code === 'tags' ? '' : (t.fields[finding.detail] ?? finding.detail);
      return `${t.findings[finding.code]} ${detail}`.trim();
    };
    const lines: [Finding['level'], string][] = findings.map((f) => [f.level, explain(f)]);
    const same = (a: string, b: string) => a.toLocaleLowerCase(lang) === b.toLocaleLowerCase(lang);
    if (entry && CATALOG.some((known) => known.id === entry.id || same(known.title[lang], entry.title[lang]))) {
      lines.push(['error', t.taken]);
    }
    if (entry?.kind === 'template') {
      const { unknown } = fill(entry.template + entry.file + entry.steps, theme);
      if (unknown.length) lines.push(['error', DICTIONARIES[lang].unknown(unknown.join(', '))]);
    }
    const unique = [...new Map(lines.map((line) => [line[1], line])).values()];
    const blocked = errorsOf(findings).length > 0 || lines.some(([level]) => level === 'error');
    current = blocked ? null : entry;
    submit.disabled = blocked;
    save.disabled = blocked;
    results.replaceChildren(
      ...(unique.length
        ? unique.map(([level, text]) =>
            h('li', { class: level === 'error' ? 'is-bad' : '' }, icon('warn'), h('span', {}, h('strong', {}, `${t.checkLevel[level]}: `), text)),
          )
        : [h('li', { class: 'is-ok' }, icon('check'), t.checkOk)]),
    );
  };

  const changed = () => {
    writeStorage(DRAFT, JSON.stringify(draft));
    review();
  };

  const field = (
    key: Exclude<keyof Draft, 'kind' | 'basedOn'>,
    label: string,
    options: { rows?: number; max: number; hint?: string; mono?: boolean },
  ) => {
    const id = `entry-${key}`;
    const props = {
      id,
      class: `field${options.mono ? ' mono' : ''}`,
      maxLength: options.max,
      value: draft[key],
      'aria-describedby': options.hint ? `${id}-hint` : undefined,
    };
    const input = options.rows
      ? h('textarea', { ...props, rows: options.rows, spellcheck: !options.mono })
      : h('input', { type: 'text', ...props });
    input.addEventListener('input', () => {
      draft[key] = input.value;
      changed();
    });
    return h(
      'div',
      { class: 'stack' },
      h('label', { class: 'label', htmlFor: id }, label),
      input,
      options.hint ? h('p', { class: 'hint', id: `${id}-hint` }, options.hint) : null,
    );
  };

  const draw = () => {
    const skill = draft.kind === 'skill';
    form.replaceChildren(
      segmented<Entry['kind']>(
        t.kindLabel,
        (['skill', 'template'] as const).map((value) => ({ value, label: t.kind[value] })),
        draft.kind,
        (value) => {
          draft.kind = value;
          draw();
          changed();
          form.querySelector<HTMLInputElement>('.seg input:checked')?.focus();
        },
      ).el,
      h('div', { class: 'two' }, field('title', t.fTitle, { max: LIMITS.title }), field('titleOther', t.fTitleOther, { max: LIMITS.title })),
      field('about', t.fAbout, { max: LIMITS.about }),
      field('aboutOther', t.fAboutOther, { max: LIMITS.about }),
      ...(skill
        ? [
            field('when', t.fWhen, { max: LIMITS.when, hint: t.fWhenHint }),
            field('body', t.fBody, { max: LIMITS.body, rows: 18, mono: true }),
          ]
        : [
            field('file', t.fFile, { max: LIMITS.file, mono: true }),
            field('body', t.fTemplate, {
              max: LIMITS.template, rows: 14, mono: true,
              hint: PLACEHOLDERS.map((key) => `{{${key}}}`).join(' '),
            }),
            field('steps', t.fSteps, { max: LIMITS.steps, rows: 3 }),
          ]),
      h('div', { class: 'two' }, field('author', t.fAuthor, { max: LIMITS.author, hint: t.fAuthorHint }), field('tags', t.fTags, { max: 120 })),
    );
  };

  const picker = h('input', {
    type: 'file',
    accept: '.md,text/markdown',
    class: 'sr',
    tabIndex: -1,
    'aria-hidden': 'true',
    onChange: async () => {
      const chosen = picker.files?.[0];
      picker.value = '';
      if (!chosen) return;
      const text = chosen.size < 200_000 ? await chosen.text() : '';
      const { entry } = check(parseEntry(text, chosen.name.replace(/\.md$/, '')));
      if (!entry) {
        toast(t.openFailed);
        return;
      }
      draft = fromEntry(entry, entry.author, entry.basedOn ?? '');
      draw();
      changed();
    },
  });

  draw();
  review();
  return [
    h(
      'div',
      { class: 'intro' },
      h('p', {}, h('a', { href: '#' }, t.back)),
      h('h1', {}, source ? t.remixTitle(source.title[lang]) : t.editorTitle),
      h('p', {}, t.editorIntro),
    ),
    form,
    h(
      'section',
      { class: 'plugin', 'aria-labelledby': 'check-title' },
      h('h2', { id: 'check-title' }, t.checkTitle),
      results,
      h(
        'div',
        { class: 'bar' },
        REPO ? submit : null,
        save,
        h('button', { type: 'button', class: 'btn', onClick: () => picker.click() }, t.open),
        h(
          'button',
          {
            type: 'button',
            class: 'btn',
            onClick: () => {
              draft = source ? fromEntry(source, draft.author, source.id) : { ...EMPTY, author: draft.author };
              draw();
              changed();
            },
          },
          t.clear,
        ),
        picker,
      ),
      h('p', { class: 'hint' }, REPO ? t.submitHint : t.submitSoon),
    ),
  ];
}
