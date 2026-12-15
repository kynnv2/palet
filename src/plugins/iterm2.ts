import type { Plugin } from './types';
import { hexToRgb } from '../core/color';
import { slugify } from '../core/theme';
import { ansi, CREDIT, escapeXml } from './format';

function entry(key: string, hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  const real = (label: string, value: number) =>
    `\t\t<key>${label} Component</key>\n\t\t<real>${Number(value.toFixed(6))}</real>`;
  return [
    `\t<key>${key}</key>`,
    '\t<dict>',
    real('Alpha', 1),
    real('Blue', b),
    '\t\t<key>Color Space</key>',
    '\t\t<string>sRGB</string>',
    real('Green', g),
    real('Red', r),
    '\t</dict>',
  ].join('\n');
}

export const iterm2: Plugin = {
  id: 'iterm2',
  label: 'iTerm2',
  category: 'terminal',
  build: ({ name, colors: c }) => [
    {
      path: `${slugify(name)}.itermcolors`,
      content: `${[
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
        // XML yorumunda çift tire yasaktır.
        `<!-- ${escapeXml(name).replace(/-{2,}/g, '-')} · ${CREDIT} -->`,
        '<plist version="1.0">',
        '<dict>',
        ...ansi(c).map((hex, i) => entry(`Ansi ${i} Color`, hex)),
        entry('Background Color', c.background),
        entry('Bold Color', c.foreground),
        entry('Cursor Color', c.cursor),
        entry('Cursor Text Color', c.background),
        entry('Foreground Color', c.foreground),
        entry('Link Color', c.blue),
        entry('Selected Text Color', c.foreground),
        entry('Selection Color', c.selection),
        '</dict>',
        '</plist>',
      ].join('\n')}\n`,
    },
  ],
  install: (theme) => ({
    mac: {
      tr: [
        `\`${slugify(theme.name)}.itermcolors\` dosyasını indir ve çift tıkla; iTerm2 temayı içe aktarır.`,
        'iTerm2 → Settings → Profiles → Colors sekmesini aç.',
        `Sağ alttaki “Color Presets…” menüsünden \`${slugify(theme.name)}\` seç.`,
      ],
      en: [
        `Download \`${slugify(theme.name)}.itermcolors\` and double-click it; iTerm2 imports the theme.`,
        'Open iTerm2 → Settings → Profiles → Colors.',
        `Pick \`${slugify(theme.name)}\` from the “Color Presets…” menu at the bottom right.`,
      ],
    },
  }),
};
