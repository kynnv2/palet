import type { Plugin, Localized } from './types';
import { slugify, type Theme } from '../core/theme';
import { bright, CREDIT, normal } from './format';

const list = (colors: string[]): string => `[${colors.map((hex) => `"${hex}"`).join(', ')}]`;

const steps = (theme: Theme, home: string, sep: string): Localized<string[]> => {
  const slug = slugify(theme.name);
  const folder = [home, '.config', 'wezterm', 'colors'].join(sep);
  return {
    tr: [
      `\`${slug}.toml\` dosyasını indirip \`${folder}\` klasörüne koy (klasör yoksa oluştur).`,
      `\`wezterm.lua\` dosyanda \`return config\` satırından önce ekle: \`config.color_scheme = "${slug}"\``,
      'Kaydet. WezTerm rengi kendiliğinden yeniler.',
    ],
    en: [
      `Download \`${slug}.toml\` into \`${folder}\` (create the folder if needed).`,
      `In \`wezterm.lua\`, add this before \`return config\`: \`config.color_scheme = "${slug}"\``,
      'Save. WezTerm reloads by itself.',
    ],
  };
};

export const wezterm: Plugin = {
  id: 'wezterm',
  label: 'WezTerm',
  category: 'terminal',
  build: ({ name, colors: c }) => [
    {
      path: `${slugify(name)}.toml`,
      content: `${[
        `# ${name} · ${CREDIT}`,
        '',
        '[metadata]',
        // Kurulum adımındaki adla birebir aynı olmalı; bu yüzden kısaltma kullanılır.
        `name = "${slugify(name)}"`,
        'author = "Sobremesa Digital"',
        '',
        '[colors]',
        `foreground = "${c.foreground}"`,
        `background = "${c.background}"`,
        `cursor_bg = "${c.cursor}"`,
        `cursor_border = "${c.cursor}"`,
        `cursor_fg = "${c.background}"`,
        `selection_bg = "${c.selection}"`,
        `selection_fg = "${c.foreground}"`,
        `split = "${c.brightBlack}"`,
        `ansi = ${list(normal(c))}`,
        `brights = ${list(bright(c))}`,
      ].join('\n')}\n`,
    },
  ],
  install: (theme) => ({
    windows: steps(theme, '%USERPROFILE%', '\\'),
    mac: steps(theme, '~', '/'),
    linux: steps(theme, '~', '/'),
  }),
};
