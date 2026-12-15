import type { Plugin, Localized } from './types';
import { slugify, type Theme } from '../core/theme';
import { ansi, CREDIT } from './format';

const steps = (theme: Theme, keys: string): Localized<string[]> => {
  const file = `${slugify(theme.name)}.conf`;
  return {
    tr: [
      `\`${file}\` dosyasını indirip \`~/.config/kitty/themes\` klasörüne koy (klasör yoksa oluştur).`,
      `\`~/.config/kitty/kitty.conf\` dosyasının sonuna ekle: \`include themes/${file}\``,
      `${keys} ile ayarları yeniden yükle.`,
    ],
    en: [
      `Download \`${file}\` into \`~/.config/kitty/themes\` (create the folder if needed).`,
      `Add to the end of \`~/.config/kitty/kitty.conf\`: \`include themes/${file}\``,
      `Reload the configuration with ${keys}.`,
    ],
  };
};

export const kitty: Plugin = {
  id: 'kitty',
  label: 'Kitty',
  category: 'terminal',
  build: ({ name, colors: c }) => [
    {
      path: `${slugify(name)}.conf`,
      content: `${[
        '# vim:ft=kitty',
        `## name: ${name}`,
        `## author: ${CREDIT}`,
        '',
        `foreground ${c.foreground}`,
        `background ${c.background}`,
        `selection_foreground ${c.foreground}`,
        `selection_background ${c.selection}`,
        `cursor ${c.cursor}`,
        `cursor_text_color ${c.background}`,
        `url_color ${c.blue}`,
        `active_border_color ${c.cursor}`,
        `inactive_border_color ${c.selection}`,
        `active_tab_foreground ${c.background}`,
        `active_tab_background ${c.cursor}`,
        `inactive_tab_foreground ${c.foreground}`,
        `inactive_tab_background ${c.selection}`,
        '',
        ...ansi(c).map((hex, i) => `color${i} ${hex}`),
      ].join('\n')}\n`,
    },
  ],
  install: (theme) => ({
    mac: steps(theme, '`Ctrl` + `Cmd` + `,`'),
    linux: steps(theme, '`Ctrl` + `Shift` + `F5`'),
  }),
};
