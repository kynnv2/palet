import type { Localized, Plugin } from './types';
import { hexToRgb } from '../core/color';
import type { Theme } from '../core/theme';
import { rolesOf } from '../core/roles';
import { CREDIT, json } from './format';

const FILE = 'palet-statusline.mjs';

const rgb = (hex: string): string => `[${hexToRgb(hex).map((v) => Math.round(v * 255)).join(', ')}]`;

/** Üretilen betik bağımsızdır: ağa çıkmaz, dosya yazmaz, eksik alanda susar. */
function script({ name, colors: c }: Theme): string {
  const r = rolesOf(c);
  return `#!/usr/bin/env node
// ${name} · ${CREDIT}
// Reads session JSON from stdin, prints one themed line. No network, no writes.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

const COLORS = {
  accent: ${rgb(c.cursor)},
  text: ${rgb(c.foreground)},
  dim: ${rgb(c.brightBlack)},
  track: ${rgb(r.border)},
  branch: ${rgb(c.magenta)},
  ok: ${rgb(c.green)},
  warn: ${rgb(c.yellow)},
  bad: ${rgb(c.red)},
};
const paint = (color, text) => \`\\x1b[38;2;\${COLORS[color].join(';')}m\${text}\\x1b[0m\`;

let data = {};
try {
  data = JSON.parse(readFileSync(0, 'utf8')) ?? {};
} catch {
  // Boş ya da bozuk girdi: eldekiyle devam et.
}

const cwd = data.workspace?.current_dir ?? data.cwd ?? process.cwd();

function branch() {
  try {
    const options = { cwd, encoding: 'utf8', timeout: 500, stdio: ['ignore', 'pipe', 'ignore'] };
    return execFileSync('git', ['branch', '--show-current'], options).trim();
  } catch {
    return '';
  }
}

function meter(value) {
  const percent = Math.max(0, Math.min(100, Math.round(value)));
  const filled = Math.round(percent / 10);
  const color = percent >= 85 ? 'bad' : percent >= 60 ? 'warn' : 'ok';
  return paint(color, '━'.repeat(filled)) + paint('track', '━'.repeat(10 - filled)) + ' ' + paint(color, percent + '%');
}

const parts = [paint('accent', '◆ ') + paint('text', basename(cwd) || cwd)];
const current = branch();
if (current) parts.push(paint('branch', current));
if (data.model?.display_name) parts.push(paint('dim', data.model.display_name));
const used = data.context_window?.used_percentage;
if (Number.isFinite(used)) parts.push(meter(used));
const cost = data.cost?.total_cost_usd;
if (Number.isFinite(cost) && cost > 0) parts.push(paint('dim', '$' + cost.toFixed(2)));
console.log(parts.join(paint('track', '  ·  ')));
`;
}

const snippet = (home: string): string =>
  json({ statusLine: { type: 'command', command: `node ${home}/.claude/${FILE}` } }).trim();

export const statusline: Plugin = {
  id: 'statusline',
  label: { tr: 'Ajan durum satırı', en: 'Agent status line' },
  category: 'agent',
  about: {
    tr: 'Ajan ekranının altında klasör, dal, model, bağlam doluluğu ve maliyet; temanın renkleriyle.',
    en: 'Folder, branch, model, context usage and cost below your agent, in your theme’s colors.',
  },
  note: {
    tr: 'Claude Code ile uyumlu. Bilgisayarında Node.js kurulu olmalı.',
    en: 'Compatible with Claude Code. Requires Node.js on your machine.',
  },
  build: (theme) => [
    { path: FILE, content: script(theme) },
    { path: 'settings.json', content: `${snippet('~')}\n` },
  ],
  install: () => {
    const steps = (folder: string, home: string): Localized<string[]> => ({
      tr: [
        `\`${FILE}\` dosyasını indirip \`${folder}\` klasörüne koy.`,
        `Aynı klasördeki \`settings.json\` dosyasına şunu ekle (dosya yoksa oluştur):\n\`${snippet(home)}\``,
        'Claude Code’u yeniden aç. Geri almak için eklediğin bölümü sil.',
      ],
      en: [
        `Download \`${FILE}\` into \`${folder}\`.`,
        `Add this to \`settings.json\` in the same folder (create it if missing):\n\`${snippet(home)}\``,
        'Restart Claude Code. To undo, remove the section you added.',
      ],
    });
    return {
      windows: steps('%USERPROFILE%\\.claude', 'C:/Users/<user>'),
      mac: steps('~/.claude', '~'),
      linux: steps('~/.claude', '~'),
    };
  },
};
