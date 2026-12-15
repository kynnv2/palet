import type { Plugin } from './types';
import { slugify } from '../core/theme';
import { json } from './format';

export const windowsTerminal: Plugin = {
  id: 'windows-terminal',
  label: 'Windows Terminal',
  category: 'terminal',
  build: ({ name, colors: c }) => [
    {
      path: `${slugify(name)}.json`,
      content: json({
        name,
        background: c.background,
        foreground: c.foreground,
        cursorColor: c.cursor,
        selectionBackground: c.selection,
        black: c.black,
        red: c.red,
        green: c.green,
        yellow: c.yellow,
        blue: c.blue,
        purple: c.magenta,
        cyan: c.cyan,
        white: c.white,
        brightBlack: c.brightBlack,
        brightRed: c.brightRed,
        brightGreen: c.brightGreen,
        brightYellow: c.brightYellow,
        brightBlue: c.brightBlue,
        brightPurple: c.brightMagenta,
        brightCyan: c.brightCyan,
        brightWhite: c.brightWhite,
      }),
    },
  ],
  install: ({ name }) => ({
    windows: {
      tr: [
        'Yukarıdaki kodu kopyala.',
        'Windows Terminal’de `Ctrl` + `Shift` + `,` ile ayar dosyasını (`settings.json`) aç.',
        'Kodu `"schemes": [` satırının hemen altına yapıştır. Listede başka şema varsa kodun sonuna virgül koy. Kaydet.',
        `Ayarlar → Varsayılanlar → Görünüm → Renk düzeni bölümünden “${name}” seç.`,
      ],
      en: [
        'Copy the code above.',
        'In Windows Terminal, press `Ctrl` + `Shift` + `,` to open `settings.json`.',
        'Paste the code right below the `"schemes": [` line. If other schemes follow, add a comma after it. Save.',
        `Choose “${name}” under Settings → Defaults → Appearance → Color scheme.`,
      ],
    },
  }),
};
