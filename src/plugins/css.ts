import type { Plugin, Localized } from './types';
import { modeOf, slugify, SLOTS } from '../core/theme';
import { CREDIT } from './format';

const kebab = (slot: string): string => slot.replace(/[A-Z]/g, (ch) => `-${ch.toLowerCase()}`);

export const css: Plugin = {
  id: 'css',
  label: 'CSS',
  category: 'web',
  build: ({ name, colors }) => [
    {
      path: `${slugify(name)}.css`,
      content: `${[
        // Ad yorumu erken kapatamasın.
        `/* ${name.replaceAll('*/', '* /')} · ${CREDIT} */`,
        ':root {',
        `  color-scheme: ${modeOf(colors)};`,
        ...SLOTS.map((slot) => `  --palet-${kebab(slot)}: ${colors[slot].toLowerCase()};`),
        '}',
      ].join('\n')}\n`,
    },
  ],
  install: (theme) => {
    const file = `${slugify(theme.name)}.css`;
    const steps: Localized<string[]> = {
      tr: [
        `\`${file}\` dosyasını projene ekle ve sayfanda çağır: \`<link rel="stylesheet" href="${file}">\``,
        'Renkleri değişken olarak kullan: `color: var(--palet-foreground);`',
      ],
      en: [
        `Add \`${file}\` to your project and link it: \`<link rel="stylesheet" href="${file}">\``,
        'Use the colors as variables: `color: var(--palet-foreground);`',
      ],
    };
    return { windows: steps, mac: steps, linux: steps };
  },
};
