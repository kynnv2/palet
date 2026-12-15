import type { Plugin, Localized } from './types';
import { slugify, type Theme } from '../core/theme';
import { ansi, CREDIT } from './format';

const steps = (theme: Theme, keys: string): Localized<string[]> => {
  const slug = slugify(theme.name);
  return {
    tr: [
      `\`${slug}\` dosyasını (uzantısız) indirip \`~/.config/ghostty/themes\` klasörüne koy (klasör yoksa oluştur).`,
      `Ghostty menüsünden ayar dosyasını aç ve ekle: \`theme = ${slug}\``,
      `${keys} ile ayarları yeniden yükle.`,
    ],
    en: [
      `Download \`${slug}\` (no extension) into \`~/.config/ghostty/themes\` (create the folder if needed).`,
      `Open the configuration from Ghostty’s menu and add: \`theme = ${slug}\``,
      `Reload the configuration with ${keys}.`,
    ],
  };
};

export const ghostty: Plugin = {
  id: 'ghostty',
  label: 'Ghostty',
  category: 'terminal',
  build: ({ name, colors: c }) => [
    {
      path: slugify(name),
      content: `${[
        `# ${name} · ${CREDIT}`,
        '',
        `background = ${c.background}`,
        `foreground = ${c.foreground}`,
        `cursor-color = ${c.cursor}`,
        `cursor-text = ${c.background}`,
        `selection-background = ${c.selection}`,
        `selection-foreground = ${c.foreground}`,
        '',
        ...ansi(c).map((hex, i) => `palette = ${i}=${hex}`),
      ].join('\n')}\n`,
    },
  ],
  install: (theme) => ({
    mac: steps(theme, '`Cmd` + `Shift` + `,`'),
    linux: steps(theme, '`Ctrl` + `Shift` + `,`'),
  }),
};
