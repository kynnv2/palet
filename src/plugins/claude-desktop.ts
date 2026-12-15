import type { Localized, Plugin } from './types';
import { hexToOklch, mix, oklchToHex } from '../core/color';
import { wcag } from '../core/contrast';
import { readable, rolesOf } from '../core/roles';
import { modeOf, slugify, type Theme } from '../core/theme';
import { CREDIT, json } from './format';
import { zip } from './zip';

const VERSION = '1.0.0';
const MARKETPLACE = 'palet';

type Tokens = Record<string, string>;

/** Uygulamanın gri basamakları; aradakiler sabit noktalar arasında karıştırılır. */
const GRAYS = [
  0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600,
  650, 700, 750, 800, 810, 820, 830, 840, 850, 860, 870, 880, 890, 900,
];

function ramp(anchors: readonly (readonly [stop: number, hex: string])[]): Tokens {
  return Object.fromEntries(
    GRAYS.map((stop) => {
      const after = anchors.findIndex(([at]) => at >= stop);
      const [to, end] = anchors[after]!;
      if (to === stop) return [`gray-${stop}`, end];
      const [from, start] = anchors[after - 1]!;
      return [`gray-${stop}`, mix(start, end, (stop - from) / (to - from))];
    }),
  );
}

/** Basamak → [açıklık, canlılık payı]: her rol aynı merdiveni kendi rengiyle doldurur. */
const STOPS: Record<number, readonly [number, number]> = {
  50: [0.955, 0.16], 100: [0.905, 0.4], 200: [0.815, 0.85], 250: [0.775, 0.9], 300: [0.735, 1],
  400: [0.645, 1], 450: [0.6, 1], 600: [0.46, 0.85], 700: [0.36, 0.65], 800: [0.25, 0.42], 850: [0.2, 0.3],
};

/** Uygulamanın her rolde tanıdığı basamaklar; tanımadığı ad hiçbir şeyi boyamaz. */
const ROLE_STOPS = {
  accent: [50, 100, 250, 300, 400, 450, 600, 700, 800, 850],
  danger: [100, 250, 300, 400, 450, 600, 700, 800],
  success: [100, 250, 400, 450, 600, 700, 800],
  warning: [100, 200, 250, 300, 600, 700, 800],
  pro: [100, 250, 300, 400, 450, 600, 700, 800],
} as const;

function role(name: keyof typeof ROLE_STOPS, seed: string, fill: number): Tokens {
  const { c, h } = hexToOklch(seed);
  const at = (l: number, share: number) => oklchToHex({ l, c: c * share, h });
  const [l, share] = STOPS[fill]!;
  const base = at(l, share);
  // Üzerine gelince yazının renginden uzaklaş: kontrast düşmez, artar.
  const on = wcag('#000000', base) > wcag('#FFFFFF', base) ? '#000000' : '#FFFFFF';
  return {
    ...Object.fromEntries(
      ROLE_STOPS[name].map((stop) => [`role-${name}-${stop}`, at(...STOPS[stop]!)]),
    ),
    [`role-${name}-fill`]: base,
    [`role-${name}-fill-hover`]: at(l + (on === '#000000' ? 0.04 : -0.04), share),
    [`role-${name}-on`]: on,
  };
}

export function desktopTokens({ colors: c }: Theme): Tokens {
  const dark = modeOf(c) === 'dark';
  const bg = hexToOklch(c.background);
  const tone = (delta: number) => oklchToHex({ ...bg, l: bg.l + delta });
  const surfaces = dark
    ? [c.background, tone(0.022), tone(0.036), tone(0.048)]
    : [tone(-0.03), tone(-0.014), c.background, c.background];
  const [page, card, panel, menu] = surfaces as [string, string, string, string];
  const text = readable(c.foreground, surfaces, 7);
  const secondary = readable(mix(panel, text, 0.84), surfaces, 5.5);
  const muted = readable(rolesOf(c).muted, surfaces, 4.8);
  const grays = dark
    ? ramp([[0, mix(text, '#FFFFFF', 0.4)], [50, text], [200, secondary], [400, muted], [800, menu], [830, panel], [850, card], [900, page]])
    : ramp([[0, panel], [10, card], [20, page], [100, mix(page, text, 0.17)], [400, muted], [600, secondary], [900, text]]);
  const legible = (hex: string) => readable(hex, surfaces, 4.5);
  return {
    ...grays,
    ...role('accent', c.cursor, 450),
    ...role('danger', c.red, 450),
    ...role('success', c.green, 450),
    ...role('warning', c.yellow, dark ? 200 : 300),
    ...role('pro', c.magenta, 450),
    'role-tooltip-bg': dark ? menu : text,
    'role-tooltip-fg': dark ? text : page,
    'fill-git-added': c.green,
    'fill-git-modified': c.yellow,
    'text-git-added': legible(c.green),
    'text-git-removed': legible(c.red),
    'text-git-modified': legible(c.yellow),
    'text-git-merged': legible(c.magenta),
    'text-git-closed': legible(c.brightRed),
    'text-git-conflicting': legible(mix(c.red, c.yellow, 0.5)),
    'text-git-draft': muted,
  };
}

const modName = (theme: Theme): string => `palet-${slugify(theme.name)}`;

function look(theme: Theme): string {
  const mode = modeOf(theme.colors);
  const tokens = Object.fromEntries(
    Object.entries(desktopTokens(theme)).map(([key, hex]) => [key, hex.toLowerCase()]),
  );
  const colors = { v: 1, id: modName(theme), label: theme.name, inputs: { [mode]: tokens } };
  return `import type { Register, ThemeSetArgs } from 'claude-code'

// ${CREDIT}
// Only colors: reads no files, makes no requests, sees no messages.
const LOOK: ThemeSetArgs = {
  overrideColorScheme: '${mode}',
  colors: ${JSON.stringify(colors, null, 2).replaceAll('\n', '\n  ')},
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.theme.set(LOOK)
    return next(e)
  })
}
`;
}

const build = (theme: Theme) => [
  { path: 'hooks/register.ts', content: look(theme) },
  { path: 'hooks/hooks.json', content: json({ modules: ['./register.ts'] }) },
  {
    path: '.claude-plugin/plugin.json',
    content: json({
      name: modName(theme),
      version: VERSION,
      description: `${theme.name} · ${CREDIT}`,
      author: { name: 'Sobremesa Digital' },
      license: 'MIT',
    }),
  },
  {
    path: '.claude-plugin/marketplace.json',
    content: json({
      name: MARKETPLACE,
      owner: { name: 'Sobremesa Digital' },
      plugins: [{ name: modName(theme), source: './' }],
    }),
  },
];

export const claudeDesktop: Plugin = {
  id: 'claude-desktop',
  label: { tr: 'Claude masaüstü', en: 'Claude desktop app' },
  category: 'agent',
  about: {
    tr: 'Claude masaüstü uygulamasındaki kodlama oturumlarının zeminini, yazılarını, düğmelerini ve kodunu boyar.',
    en: 'Colors the page, text, buttons and code of coding sessions in the Claude desktop app.',
  },
  build,
  pack: (theme) => ({
    filename: `${modName(theme)}.zip`,
    bytes: zip(build(theme).map((file) => ({ ...file, path: `${modName(theme)}/${file.path}` }))),
  }),
  install: (theme) => {
    const name = modName(theme);
    const steps = (folder: string, shell: Localized<string>): Localized<string[]> => ({
      tr: [
        `\`${name}.zip\` dosyasını indir ve kalıcı bir yere çıkar (ör. \`${folder}\`). Klasörü sonra silme.`,
        `${shell.tr} aç ve şunu çalıştır:\n\`claude plugin install ${name} --marketplace ${folder}\``,
        'Claude masaüstü uygulamasında yeni bir yerel kodlama oturumu başlat; tema kendiliğinden gelir.',
        `Kaldırmak için: \`claude plugin uninstall ${name}\``,
      ],
      en: [
        `Download \`${name}.zip\` and extract it somewhere permanent (e.g. \`${folder}\`). Keep the folder.`,
        `Open ${shell.en} and run:\n\`claude plugin install ${name} --marketplace ${folder}\``,
        'Start a new local coding session in the Claude desktop app; the theme applies by itself.',
        `To remove it: \`claude plugin uninstall ${name}\``,
      ],
    });
    return {
      windows: steps(`C:\\Palet\\${name}`, { tr: 'PowerShell’i', en: 'PowerShell' }),
      mac: steps(`~/Palet/${name}`, { tr: 'Terminal’i', en: 'Terminal' }),
    };
  },
};
