import type { Localized, Plugin } from './types';
import { mix } from '../core/color';
import { readable, rolesOf } from '../core/roles';
import { modeOf, slugify, type Theme } from '../core/theme';
import { json } from './format';

/** Belgelenen renk adları: https://code.claude.com/docs/en/terminal-config */
export function codeOverrides({ colors: c }: Theme): Record<string, string> {
  const r = rolesOf(c);
  const shimmer = (hex: string) => mix(hex, c.foreground, 0.4);
  // Kod bu zeminlerin üstüne yazılır; yazı okunana dek boya azaltılır.
  const wash = (hex: string, amount: number) => {
    let share = amount;
    let out = mix(c.background, hex, share);
    while (share > 0.04 && readable(c.foreground, [out], 4.5) !== c.foreground) {
      share -= 0.02;
      out = mix(c.background, hex, share);
    }
    return out;
  };
  const orange = mix(c.red, c.yellow, 0.5);
  const indigo = mix(c.blue, c.magenta, 0.4);
  const rainbow = {
    red: c.red, orange, yellow: c.yellow, green: c.green, blue: c.blue, indigo, violet: c.magenta,
  };
  const agents = {
    red: c.red, blue: c.blue, green: c.green, yellow: c.yellow,
    purple: c.magenta, orange, pink: c.brightMagenta, cyan: c.cyan,
  };
  return {
    claude: c.cursor,
    claudeShimmer: shimmer(c.cursor),
    text: c.foreground,
    inverseText: r.onAccent,
    inactive: c.brightBlack,
    inactiveShimmer: shimmer(c.brightBlack),
    subtle: mix(c.background, c.foreground, 0.35),
    suggestion: c.blue,
    permission: c.blue,
    permissionShimmer: shimmer(c.blue),
    remember: c.magenta,
    success: c.green,
    error: c.red,
    warning: c.yellow,
    warningShimmer: shimmer(c.yellow),
    merged: c.magenta,
    promptBorder: c.brightBlack,
    promptBorderShimmer: shimmer(c.brightBlack),
    planMode: c.cyan,
    autoAccept: c.magenta,
    bashBorder: c.brightMagenta,
    ide: c.blue,
    fastMode: orange,
    fastModeShimmer: shimmer(orange),
    effortUltra: c.brightMagenta,
    diffAdded: wash(c.green, 0.24),
    diffRemoved: wash(c.red, 0.24),
    diffAddedDimmed: wash(c.green, 0.12),
    diffRemovedDimmed: wash(c.red, 0.12),
    diffAddedWord: wash(c.green, 0.42),
    diffRemovedWord: wash(c.red, 0.42),
    userMessageBackground: r.overlay,
    userMessageBackgroundHover: mix(r.overlay, c.foreground, 0.06),
    bashMessageBackgroundColor: r.raised,
    memoryBackgroundColor: r.raised,
    composerSidebarBackground: r.raised,
    selectionBg: c.selection,
    rate_limit_fill: c.cursor,
    rate_limit_empty: r.border,
    briefLabelYou: c.blue,
    briefLabelClaude: c.cursor,
    ...Object.fromEntries(
      Object.entries(agents).map(([key, hex]) => [`${key}_FOR_SUBAGENTS_ONLY`, hex]),
    ),
    ...Object.fromEntries(
      Object.entries(rainbow).flatMap(([key, hex]) => [
        [`rainbow_${key}`, hex],
        [`rainbow_${key}_shimmer`, shimmer(hex)],
      ]),
    ),
  };
}

export const claudeCode: Plugin = {
  id: 'claude-code',
  label: 'Claude Code',
  category: 'agent',
  about: {
    tr: 'Claude Code’un yazılarını, çerçevelerini, farklarını ve durum renklerini boyar.',
    en: 'Colors Claude Code’s text, borders, diffs and status.',
  },
  note: {
    tr: 'Pencerenin zemini terminalden gelir: tam uyum için aynı temayı terminaline de kur. Sürüm 2.1.246 ve sonrası önerilir.',
    en: 'The window background comes from your terminal: install the same theme there for a full match. Version 2.1.246 or newer recommended.',
  },
  build: (theme) => [
    {
      path: `palet-${slugify(theme.name)}.json`,
      content: json({ name: theme.name, base: modeOf(theme.colors), overrides: codeOverrides(theme) }),
    },
  ],
  install: (theme) => {
    const file = `palet-${slugify(theme.name)}.json`;
    const steps = (folder: string): Localized<string[]> => ({
      tr: [
        `\`${file}\` dosyasını indirip \`${folder}\` klasörüne koy. Klasör yoksa oluştur ve Claude Code’u bir kez yeniden başlat.`,
        `Claude Code’da \`/theme\` yaz ve listeden “${theme.name}” seç.`,
      ],
      en: [
        `Download \`${file}\` into \`${folder}\`. If the folder is new, restart Claude Code once.`,
        `In Claude Code, type \`/theme\` and choose “${theme.name}”.`,
      ],
    });
    const unix = steps('~/.claude/themes');
    return { windows: steps('%USERPROFILE%\\.claude\\themes'), mac: unix, linux: unix };
  },
};
