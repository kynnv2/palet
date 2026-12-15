import type { Plugin, Localized } from './types';
import { slugify, type Theme } from '../core/theme';
import { bright, CREDIT, normal } from './format';

const NAMES = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'];

const section = (title: string, colors: string[]): string[] => [
  '',
  `[colors.${title}]`,
  ...colors.map((hex, i) => `${NAMES[i]} = "${hex}"`),
];

const steps = (theme: Theme, folder: string, config: string): Localized<string[]> => {
  const file = `${slugify(theme.name)}.toml`;
  return {
    tr: [
      `\`${file}\` dosyasını indirip \`${folder}\` klasörüne koy (klasör yoksa oluştur).`,
      `\`${config}\` dosyasının en üstüne şunu ekle:\n\`[general]\`\n\`import = ["themes/${file}"]\``,
      'Kaydet. Alacritty rengi kendiliğinden yeniler. (0.14 ve sonrası içindir.)',
    ],
    en: [
      `Download \`${file}\` into \`${folder}\` (create the folder if needed).`,
      `Add this at the top of \`${config}\`:\n\`[general]\`\n\`import = ["themes/${file}"]\``,
      'Save. Alacritty reloads by itself. (Requires 0.14 or newer.)',
    ],
  };
};

export const alacritty: Plugin = {
  id: 'alacritty',
  label: 'Alacritty',
  category: 'terminal',
  build: ({ name, colors: c }) => [
    {
      path: `${slugify(name)}.toml`,
      content: `${[
        `# ${name} · ${CREDIT}`,
        '',
        '[colors.primary]',
        `background = "${c.background}"`,
        `foreground = "${c.foreground}"`,
        '',
        '[colors.cursor]',
        `text = "${c.background}"`,
        `cursor = "${c.cursor}"`,
        '',
        '[colors.selection]',
        `text = "${c.foreground}"`,
        `background = "${c.selection}"`,
        ...section('normal', normal(c)),
        ...section('bright', bright(c)),
      ].join('\n')}\n`,
    },
  ],
  install: (theme) => {
    const unix = steps(theme, '~/.config/alacritty/themes', '~/.config/alacritty/alacritty.toml');
    return {
      windows: steps(theme, '%APPDATA%\\alacritty\\themes', '%APPDATA%\\alacritty\\alacritty.toml'),
      mac: unix,
      linux: unix,
    };
  },
};
