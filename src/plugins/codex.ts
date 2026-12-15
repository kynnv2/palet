import type { Localized, Plugin } from './types';
import { rolesOf } from '../core/roles';
import { modeOf, slugify, type Theme } from '../core/theme';
import { CREDIT, escapeXml } from './format';

interface Rule {
  scope?: string;
  foreground?: string;
  background?: string;
  bold?: boolean;
}

function tmTheme({ name, colors: c }: Theme): string {
  const r = rolesOf(c);
  const rules: Rule[] = [
    { scope: 'codex.accent', foreground: c.cursor },
    { scope: 'comment, punctuation.definition.comment', foreground: c.brightBlack },
    { scope: 'string, punctuation.definition.string', foreground: c.green },
    { scope: 'constant.character.escape, string.regexp', foreground: c.brightCyan },
    { scope: 'constant, constant.numeric, constant.language', foreground: c.yellow },
    { scope: 'keyword, keyword.control, storage, storage.type, storage.modifier', foreground: c.magenta },
    { scope: 'keyword.operator', foreground: c.cyan },
    { scope: 'punctuation', foreground: c.white },
    { scope: 'entity.name.function, support.function', foreground: c.blue },
    { scope: 'entity.name.type, entity.name.class, support.type, support.class', foreground: c.cyan },
    { scope: 'variable.parameter', foreground: c.brightYellow },
    { scope: 'entity.name.tag', foreground: c.red },
    { scope: 'entity.other.attribute-name', foreground: c.yellow },
    { scope: 'markup.heading, markup.heading.markdown', foreground: c.cursor, bold: true },
    { scope: 'markup.inline.raw.string.markdown, markup.raw.inline.markdown', foreground: c.yellow },
    { scope: 'markup.bold.markdown', foreground: c.foreground, bold: true },
    { scope: 'markup.underline.link.markdown', foreground: c.blue },
    { scope: 'markup.quote.markdown', foreground: r.muted },
    { scope: 'markup.list.numbered.markdown, markup.list.unnumbered.markdown', foreground: c.cursor },
    { scope: 'markup.inserted, diff.inserted', foreground: c.green, background: r.addedBg },
    { scope: 'markup.deleted, diff.deleted', foreground: c.red, background: r.removedBg },
  ];
  const pair = (key: string, value: string, indent: string) =>
    `${indent}<key>${key}</key>\n${indent}<string>${escapeXml(value)}</string>`;
  const dict = (rule: Rule) =>
    [
      '\t\t<dict>',
      pair('scope', rule.scope!, '\t\t\t'),
      '\t\t\t<key>settings</key>',
      '\t\t\t<dict>',
      rule.foreground && pair('foreground', rule.foreground, '\t\t\t\t'),
      rule.background && pair('background', rule.background, '\t\t\t\t'),
      rule.bold && pair('fontStyle', 'bold', '\t\t\t\t'),
      '\t\t\t</dict>',
      '\t\t</dict>',
    ].filter(Boolean).join('\n');
  return `${[
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
    '<plist version="1.0">',
    '<dict>',
    pair('name', name, '\t'),
    pair('author', CREDIT, '\t'),
    '\t<key>settings</key>',
    '\t<array>',
    '\t\t<dict>',
    '\t\t\t<key>settings</key>',
    '\t\t\t<dict>',
    pair('background', c.background, '\t\t\t\t'),
    pair('foreground', c.foreground, '\t\t\t\t'),
    pair('caret', c.cursor, '\t\t\t\t'),
    pair('selection', c.selection, '\t\t\t\t'),
    '\t\t\t</dict>',
    '\t\t</dict>',
    ...rules.map(dict),
    '\t</array>',
    '</dict>',
    '</plist>',
  ].join('\n')}\n`;
}

/** Ön ek şart: yerleşik adlar (nord, dracula …) kullanıcı dosyasını ezer. */
const themeId = (theme: Theme): string => `palet-${slugify(theme.name)}`;

export const codexCli: Plugin = {
  id: 'codex-cli',
  label: { tr: 'Codex (terminal)', en: 'Codex (terminal)' },
  category: 'agent',
  about: {
    tr: 'Codex’in kodunu, eklenen/silinen satırlarını, başlıklarını ve vurgu rengini boyar.',
    en: 'Colors Codex’s code, added and removed lines, headings and accent.',
  },
  note: {
    tr: 'Codex zemini ve düz yazıyı terminalden alır: tam uyum için aynı temayı terminaline de kur. Sürüm 0.173 ve sonrası önerilir.',
    en: 'Codex takes its background and plain text from the terminal: install the same theme there too. Version 0.173 or newer recommended.',
  },
  build: (theme) => [{ path: `${themeId(theme)}.tmTheme`, content: tmTheme(theme) }],
  install: (theme) => {
    const steps = (folder: string): Localized<string[]> => ({
      tr: [
        `\`${themeId(theme)}.tmTheme\` dosyasını indirip \`${folder}\` klasörüne koy (klasör yoksa oluştur).`,
        `Codex’te \`/theme\` yaz ve \`${themeId(theme)}\` seç.`,
      ],
      en: [
        `Download \`${themeId(theme)}.tmTheme\` into \`${folder}\` (create the folder if needed).`,
        `In Codex, type \`/theme\` and choose \`${themeId(theme)}\`.`,
      ],
    });
    const unix = steps('~/.codex/themes');
    return { windows: steps('%USERPROFILE%\\.codex\\themes'), mac: unix, linux: unix };
  },
};

function shareString({ colors: c }: Theme): string {
  const lower = (hex: string) => hex.toLowerCase();
  const theme = {
    // Yerleşik bir kimlik olmak zorunda; "codex" iki kipte de var.
    codeThemeId: 'codex',
    theme: {
      accent: lower(c.cursor),
      accentSource: 'custom',
      contrast: 50,
      fonts: { code: null, ui: null },
      ink: lower(c.foreground),
      opaqueWindows: true,
      semanticColors: { diffAdded: lower(c.green), diffRemoved: lower(c.red), skill: lower(c.magenta) },
      surface: lower(c.background),
    },
    variant: modeOf(c),
  };
  return `codex-theme-v1:${JSON.stringify(theme)}\n`;
}

export const codexApp: Plugin = {
  id: 'codex-app',
  label: { tr: 'Codex (uygulama)', en: 'Codex (app)' },
  category: 'agent',
  about: {
    tr: 'Codex masaüstü uygulamasının zeminini, yazısını, vurgusunu ve fark renklerini boyar.',
    en: 'Colors the background, text, accent and diffs of the Codex desktop app.',
  },
  note: {
    tr: 'Bu metnin biçimi resmî belgede yazmıyor; uygulamanın kendi “temayı kopyala” çıktısına göre hazırlandı. Uygulama değişirse çalışmayabilir.',
    en: 'This format isn’t officially documented; it follows the app’s own “copy theme” output and may stop working if the app changes.',
  },
  build: (theme) => [{ path: `${themeId(theme)}.codex-theme.txt`, content: shareString(theme) }],
  install: (theme) => {
    const dark = modeOf(theme.colors) === 'dark';
    const steps: Localized<string[]> = {
      tr: [
        'Yukarıdaki metni kopyala.',
        'Codex uygulamasında Settings → Appearance bölümünü aç.',
        `${dark ? 'Koyu (Dark)' : 'Açık (Light)'} tema bölümünde “Import theme”e bas ve metni yapıştır.`,
      ],
      en: [
        'Copy the text above.',
        'In the Codex app, open Settings → Appearance.',
        `In the ${dark ? 'Dark' : 'Light'} theme section, choose “Import theme” and paste the text.`,
      ],
    };
    return { windows: steps, mac: steps };
  },
};
