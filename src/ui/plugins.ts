import { PLUGINS, type Category, type Os, type Plugin } from '../plugins';
import { fill, MAX_TEMPLATE, newId, parse, PLACEHOLDERS, safeFile, serialize, STARTER, toPlugin, type CustomPlugin } from '../plugins/custom';
import { slugify } from '../core/theme';
import { themeOf, type Context, type Panel } from './context';
import { copyText, h, icon, rich, saveFile, segmented } from './dom';
import { readStorage, writeStorage } from './store';

const KEY = 'palet:plugins';
const AGENTS: readonly string[] = ['claude-code', 'claude-desktop', 'codex-cli', 'codex-app', 'cursor'];
const ORDER: readonly Category[] = ['agent', 'terminal', 'editor', 'web', 'custom'];

function loadCustom(): CustomPlugin[] {
  try {
    const raw: unknown = JSON.parse(readStorage(KEY) ?? '[]');
    if (!Array.isArray(raw)) return [];
    return raw.flatMap((entry) => (typeof entry === 'string' ? (parse(entry) ?? []) : []));
  } catch {
    return [];
  }
}

/** Sayfanın başka yerinden kurulumu açar; kimlik verilmezse yalnız bölüme götürür. */
export function openInstall(id?: string): void {
  document.dispatchEvent(new CustomEvent('palet:install', { detail: id }));
}

let onInstall: (event: Event) => void = () => {};

/** Önizlemenin altındaki sonraki adım: temayı seçen kişi ne yapacağını burada görür. */
export function usePanel({ store, t, lang, view }: Context): HTMLElement {
  // Codex uygulaması ve Claude masaüstü Linux’ta yok.
  const common = PLUGINS.filter(
    (plugin) => AGENTS.includes(plugin.id) && plugin.install(themeOf(store.state, t))[view.os],
  );
  const terminal = { windows: 'windows-terminal', mac: 'iterm2', linux: 'ghostty' }[view.os];
  return h(
    'section',
    { class: 'use', 'aria-labelledby': 'use-title' },
    h('div', { class: 'stack' }, h('h2', { id: 'use-title' }, t.useTitle), h('p', { class: 'hint' }, t.useHint)),
    h(
      'div',
      { class: 'bar' },
      ...common.map(({ id, label }) =>
        h(
          'button',
          { type: 'button', class: 'btn primary', onClick: () => openInstall(id) },
          typeof label === 'string' ? label : label[lang],
        ),
      ),
      h('button', { type: 'button', class: 'btn', onClick: () => openInstall(terminal) }, t.useTerminal),
      h('button', { type: 'button', class: 'btn', onClick: () => openInstall() }, t.useOther),
    ),
  );
}

export function pluginPanel(context: Context): Panel {
  const { store, view, lang, t, toast } = context;
  let custom = loadCustom();
  let fileIndex = 0;

  const catalog = (): Plugin[] => [...PLUGINS, ...custom.map(toPlugin)];
  const labelOf = (plugin: Plugin) =>
    typeof plugin.label === 'string' ? plugin.label : plugin.label[lang];
  const active = () => catalog().find((plugin) => plugin.id === view.pluginId) ?? PLUGINS[0]!;
  const theme = () => themeOf(store.state, t);

  const menu = h('nav', { class: 'plugin-menu', 'aria-label': t.plugins });
  const detail = h('div', { class: 'plugin' });

  // --- Liste -------------------------------------------------------------
  const drawMenu = () => {
    const all = catalog();
    menu.replaceChildren(
      ...ORDER.flatMap((category) => {
        const group = all.filter((plugin) => plugin.category === category);
        if (!group.length) return [];
        return [
          h(
            'div',
            { class: 'plugin-group' },
            h('h3', {}, t.categories[category]),
            ...group.map((plugin) =>
              h(
                'button',
                {
                  type: 'button',
                  class: 'plugin-item',
                  'aria-current': plugin.id === view.pluginId ? 'true' : 'false',
                  onClick: () => choose(plugin.id),
                },
                labelOf(plugin),
              ),
            ),
          ),
        ];
      }),
      h('button', { type: 'button', class: 'btn', onClick: () => openEditor() }, icon('plus'), t.addPlugin),
    );
  };

  const choose = (id: string) => {
    view.pluginId = id;
    fileIndex = 0;
    for (const [i, plugin] of [...menu.querySelectorAll('.plugin-item')].entries()) {
      const ordered = ORDER.flatMap((category) => catalog().filter((p) => p.category === category));
      plugin.setAttribute('aria-current', String(ordered[i]?.id === id));
    }
    drawDetail();
  };

  // --- Ayrıntı -----------------------------------------------------------
  let code = h('pre');
  let refresh = () => {};

  const drawDetail = () => {
    const plugin = active();
    const own = custom.find((entry) => entry.id === plugin.id);
    const files = plugin.build(theme());
    code = h('pre', { class: 'mono', tabIndex: 0, 'aria-label': labelOf(plugin) });
    const tabs = h('div', { class: 'bar' });
    const save = h('button', {
      type: 'button',
      class: 'btn primary',
      onClick: () => {
        const pack = plugin.pack?.(theme());
        if (pack) saveFile(pack.filename, pack.bytes);
        else {
          const file = plugin.build(theme())[fileIndex]!;
          saveFile(file.path.split('/').pop()!, file.content);
        }
      },
    });
    const copy = h(
      'button',
      {
        type: 'button',
        class: 'btn',
        onClick: async () =>
          toast((await copyText(code.textContent ?? '')) ? t.copied : t.copyFailed),
      },
      t.copy,
    );
    const steps = h('div', { class: 'steps' });
    const install = h('div', { class: 'install' });

    refresh = () => {
      const now = plugin.build(theme());
      const file = now[fileIndex] ?? now[0]!;
      code.textContent = file.content;
      save.textContent = t.download(plugin.pack?.(theme()).filename ?? file.path.split('/').pop()!);
      const guide = plugin.install(theme());
      const list = guide[view.os];
      steps.replaceChildren(
        list
          ? h('ol', {}, ...list[lang].map((step) => h('li', {}, ...rich(step))))
          : h('p', { class: 'hint' }, t.osMissing),
      );
      install.hidden = Object.keys(guide).length === 0;
    };

    if (files.length > 1) {
      tabs.append(
        segmented(
          t.files,
          files.map((file, i) => ({ value: String(i), label: file.path.split('/').pop()! })),
          String(fileIndex),
          (value) => {
            fileIndex = Number(value);
            refresh();
          },
        ).el,
      );
    }
    // Aracın bulunmadığı sistem seçiliyse, bulunduğu ilk sisteme geç.
    const available = Object.keys(plugin.install(theme())) as Os[];
    if (available.length && !available.includes(view.os)) view.os = available[0]!;
    install.append(
      h('h4', {}, t.install),
      segmented<Os>(
        t.install,
        (['windows', 'mac', 'linux'] as const).map((value) => ({ value, label: t.os[value] })),
        view.os,
        (value) => {
          view.os = value;
          refresh();
        },
      ).el,
      steps,
    );
    detail.replaceChildren(
      h(
        'div',
        { class: 'plugin-head' },
        h('h3', { id: 'plugin-title', tabIndex: -1 }, labelOf(plugin)),
        h('div', { class: 'bar' }, save, copy, own ? h('button', { type: 'button', class: 'btn', onClick: () => openEditor(own) }, t.editPlugin) : null),
      ),
      ...[plugin.about, plugin.note].flatMap((text, i) => (text ? [h('p', { class: i ? 'hint' : '' }, text[lang])] : [])),
      ...(files.length > 1 ? [tabs] : []),
      code,
      install,
    );
    refresh();
  };

  // --- Kullanıcı eklentisi ------------------------------------------------
  const persist = (message: string) => {
    const ok = writeStorage(KEY, JSON.stringify(custom.map(serialize)));
    toast(ok ? message : t.storageFailed);
  };

  const openEditor = (existing?: CustomPlugin) => {
    const draft: CustomPlugin = existing ? { ...existing } : { id: newId(), ...STARTER };
    const result = h('pre', { class: 'mono', tabIndex: 0, 'aria-label': t.customResult });
    const warning = h('p', { class: 'form-error', role: 'alert' });
    const name = h('input', { class: 'field', id: 'cp-name', maxLength: 40, required: true });
    const file = h('input', { class: 'field mono', id: 'cp-file', maxLength: 80, spellcheck: false });
    const template = h('textarea', { class: 'field mono', id: 'cp-template', rows: 10, maxLength: MAX_TEMPLATE, spellcheck: false, required: true });
    const steps = h('textarea', { class: 'field', id: 'cp-steps', rows: 3, maxLength: 2000 });
    const read = (): CustomPlugin => ({
      id: draft.id, name: name.value, file: file.value, template: template.value, steps: steps.value,
    });
    const show = () => {
      const now = read();
      const { text, unknown } = fill(now.template, theme());
      result.textContent = `${safeFile(now.file, theme())}\n\n${text}`;
      warning.textContent = unknown.length ? t.unknown(unknown.join(', ')) : '';
    };
    const load = (value: Omit<CustomPlugin, 'id'>) => {
      name.value = value.name;
      file.value = value.file;
      template.value = value.template;
      steps.value = value.steps;
      show();
    };
    const picker = h('input', {
      type: 'file',
      accept: '.json,application/json',
      class: 'sr',
      tabIndex: -1,
      'aria-hidden': 'true',
      onChange: async () => {
        const chosen = picker.files?.[0];
        picker.value = '';
        if (!chosen) return;
        const parsed = chosen.size < 200_000 ? parse(await chosen.text(), draft.id) : null;
        if (parsed) load(parsed);
        else warning.textContent = t.importFailed;
      },
    });
    const field = (label: string, input: HTMLElement) =>
      h('label', { class: 'stack', htmlFor: input.id }, h('span', { class: 'label' }, label), input);
    const form = h(
      'form',
      {
        onSubmit: (event: Event) => {
          event.preventDefault();
          const valid = parse(serialize(read()), draft.id);
          if (!valid) {
            warning.textContent = t.needName;
            return;
          }
          custom = existing
            ? custom.map((entry) => (entry.id === valid.id ? valid : entry))
            : [...custom, valid];
          persist(t.saved);
          view.pluginId = valid.id;
          drawMenu();
          drawDetail();
          dialog.close();
        },
      },
      h('div', { class: 'two' }, field(t.customName, name), field(t.customFile, file)),
      field(t.customTemplate, template),
      h('p', { class: 'label' }, t.placeholders),
      h(
        'div',
        { class: 'tags' },
        ...PLACEHOLDERS.map((key) =>
          h(
            'button',
            {
              type: 'button',
              class: 'tag mono',
              onClick: () => {
                template.setRangeText(`{{${key}}}`, template.selectionStart, template.selectionEnd, 'end');
                template.focus();
                show();
              },
            },
            key,
          ),
        ),
      ),
      h('p', { class: 'hint' }, t.placeholderNote),
      warning,
      h('p', { class: 'label' }, t.customResult),
      result,
      field(t.customSteps, steps),
      h(
        'div',
        { class: 'bar actions' },
        h('button', { type: 'submit', class: 'btn primary' }, t.save),
        h('button', { type: 'button', class: 'btn', onClick: () => dialog.close() }, t.cancel),
        h('button', { type: 'button', class: 'btn', onClick: () => picker.click() }, t.importPlugin),
        h(
          'button',
          {
            type: 'button',
            class: 'btn',
            onClick: () => saveFile(`${slugify(name.value)}.palet-plugin.json`, serialize(read()), 'application/json'),
          },
          t.exportPlugin,
        ),
        existing
          ? h(
              'button',
              {
                type: 'button',
                class: 'btn danger',
                onClick: () => {
                  custom = custom.filter((entry) => entry.id !== existing.id);
                  persist(t.removed);
                  view.pluginId = PLUGINS[0]!.id;
                  drawMenu();
                  drawDetail();
                  dialog.close();
                },
              },
              t.remove,
            )
          : null,
        picker,
      ),
    );
    form.addEventListener('input', show);
    const dialog = h(
      'dialog',
      { 'aria-labelledby': 'custom-title', onClose: () => dialog.remove() },
      h('h2', { id: 'custom-title' }, t.customTitle),
      h('p', { class: 'hint' }, t.customIntro),
      form,
    );
    load(draft);
    document.body.append(dialog);
    dialog.showModal();
  };

  // Kayıtlı eklentilerin kimliği her açılışta yenilenir; seçim geçersizse başa dön.
  if (!catalog().some((plugin) => plugin.id === view.pluginId)) view.pluginId = PLUGINS[0]!.id;
  drawMenu();
  drawDetail();

  document.removeEventListener('palet:install', onInstall);
  onInstall = (event) => {
    const id = (event as CustomEvent<string | undefined>).detail;
    if (id) choose(id);
    const title = document.getElementById(id ? 'plugin-title' : 'plugins-title');
    // Yumuşak kaydırma, süren bir başka kaydırmayla çakışınca yarıda kalabiliyor.
    document.getElementById('plugins')?.scrollIntoView({ block: 'start', behavior: 'instant' });
    title?.focus({ preventScroll: true });
  };
  document.addEventListener('palet:install', onInstall);

  return {
    el: h(
      'section',
      { class: 'plugins', id: 'plugins', 'aria-labelledby': 'plugins-title' },
      h('div', { class: 'title' }, h('h2', { id: 'plugins-title', tabIndex: -1 }, t.plugins), h('p', { class: 'hint' }, t.pluginsIntro)),
      h('div', { class: 'plugin-layout' }, menu, detail),
    ),
    update: () => refresh(),
  };
}
