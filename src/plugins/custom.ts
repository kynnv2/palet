/**
 * Kullanıcının kendi eklentileri. Bunlar KOD DEĞİL şablondur: yalnız
 * {{yer tutucu}} değiştirilir, hiçbir şey çalıştırılmaz. Bu sayede başkasından
 * gelen bir eklenti dosyasını açmak güvenlidir.
 */
import type { Plugin } from './types';
import { hexToRgb } from '../core/color';
import { rolesOf } from '../core/roles';
import { cleanName, modeOf, slugify, SLOTS, type Theme } from '../core/theme';

export interface CustomPlugin {
  id: string;
  name: string;
  /** Dosya adı; yer tutucu içerebilir. */
  file: string;
  template: string;
  /** Kurulum notu; her satır bir adım. */
  steps: string;
}

export const MAX_TEMPLATE = 60_000;
const MAX_STEPS = 2_000;
const FORMAT = 'palet-plugin';

const PLACEHOLDER = /\{\{\s*([\w.]+)\s*\}\}/g;

function valuesOf(theme: Theme): Map<string, string> {
  const colors: Record<string, string> = { ...rolesOf(theme.colors), ...theme.colors };
  const values = new Map([
    ['name', theme.name],
    ['slug', slugify(theme.name)],
    ['mode', modeOf(theme.colors)],
  ]);
  for (const [key, hex] of Object.entries(colors)) {
    values.set(key, hex);
    values.set(`${key}.bare`, hex.slice(1));
    values.set(`${key}.rgb`, hexToRgb(hex).map((v) => Math.round(v * 255)).join(', '));
  }
  return values;
}

export function fill(template: string, theme: Theme): { text: string; unknown: string[] } {
  const values = valuesOf(theme);
  const unknown = new Set<string>();
  const text = template.replace(PLACEHOLDER, (whole, key: string) => {
    const value = values.get(key);
    if (value === undefined) unknown.add(key);
    return value ?? whole;
  });
  return { text, unknown: [...unknown] };
}

/** Dosya adı klasör dışına çıkamaz: yol ayraçları ve baştaki noktalar temizlenir. */
export function safeFile(file: string, theme: Theme): string {
  const name = cleanName(fill(file, theme).text)
    .replace(/[/\\:*?"<>|]/g, '-')
    .replace(/^\.\.+/, '');
  return name || `${slugify(theme.name)}.txt`;
}

export function toPlugin(custom: CustomPlugin): Plugin {
  const steps = custom.steps.split('\n').map((step) => step.trim()).filter(Boolean);
  return {
    id: custom.id,
    label: custom.name,
    category: 'custom',
    build: (theme) => [
      { path: safeFile(custom.file, theme), content: fill(custom.template, theme).text },
    ],
    install: (theme) => {
      if (!steps.length) return {};
      const list = steps.map((step) => fill(step, theme).text);
      const both = { tr: list, en: list };
      return { windows: both, mac: both, linux: both };
    },
  };
}

export const newId = (): string => `custom-${crypto.randomUUID().slice(0, 8)}`;

export const serialize = ({ name, file, template, steps }: CustomPlugin): string =>
  `${JSON.stringify({ format: FORMAT, version: 1, name, file, template, steps }, null, 2)}\n`;

/** Dışarıdan gelen eklenti dosyasını doğrular; uymuyorsa null. */
export function parse(source: string, id: string = newId()): CustomPlugin | null {
  let raw: unknown;
  try {
    raw = JSON.parse(source);
  } catch {
    return null;
  }
  if (typeof raw !== 'object' || raw === null) return null;
  const { format, version, name, file, template, steps = '' } = raw as Record<string, unknown>;
  if (format !== FORMAT || version !== 1) return null;
  if (
    typeof name !== 'string' || typeof file !== 'string' ||
    typeof template !== 'string' || typeof steps !== 'string'
  ) {
    return null;
  }
  const label = cleanName(name);
  if (!label || !template.trim() || template.length > MAX_TEMPLATE || steps.length > MAX_STEPS) {
    return null;
  }
  return { id, name: label, file: file.slice(0, 80), template, steps };
}

export const PLACEHOLDERS: readonly string[] = [
  'name', 'slug', 'mode', ...SLOTS,
  'accent', 'onAccent', 'muted', 'border', 'sunken', 'raised', 'overlay', 'lineHighlight', 'addedBg', 'removedBg',
];

/** Boş sayfa korkusuna karşı başlangıç örneği. */
export const STARTER: Omit<CustomPlugin, 'id'> = {
  name: 'tmux',
  file: '{{slug}}.tmux.conf',
  template: [
    '# {{name}}',
    'set -g status-style "bg={{raised}},fg={{foreground}}"',
    'set -g window-status-current-style "bg={{accent}},fg={{onAccent}},bold"',
    'set -g pane-border-style "fg={{border}}"',
    'set -g pane-active-border-style "fg={{accent}}"',
    'set -g mode-style "bg={{selection}},fg={{foreground}}"',
    '',
  ].join('\n'),
  steps: '`{{slug}}.tmux.conf` → `~/.config/tmux/`\n`~/.tmux.conf`: `source-file ~/.config/tmux/{{slug}}.tmux.conf`',
};
