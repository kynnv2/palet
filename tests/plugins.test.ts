import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PRESETS } from '../src/core/presets';
import { ANSI, SLOTS, type Theme } from '../src/core/theme';
import { wcag } from '../src/core/contrast';
import { PLUGINS, type Plugin } from '../src/plugins';
import { desktopTokens } from '../src/plugins/claude-desktop';
import { fill, parse, PLACEHOLDERS, safeFile, serialize, STARTER, toPlugin } from '../src/plugins/custom';
import { crc32, zip } from '../src/plugins/zip';

const granit: Theme = { name: 'Granit', colors: PRESETS[0]!.colors };
const light: Theme = { name: 'Pamukkale', colors: PRESETS[4]!.colors };
/** Ad alanından kod ya da sözdizimi sızdırmaya çalışan tema. */
const hostile: Theme = { name: `*/ --> "'<b>&\\ {{red}} ]]> \${x} \``, colors: granit.colors };

const byId = (id: string): Plugin => PLUGINS.find((plugin) => plugin.id === id)!;
const contentOf = (id: string, theme = granit): string => byId(id).build(theme)[0]!.content;

/** Sözleşme: kataloğa eklenen HER eklenti bu testlerden kendiliğinden geçer. */
describe('eklenti sözleşmesi', () => {
  it('kimlikler benzersiz ve kalıcı biçimdedir', () => {
    const ids = PLUGINS.map((plugin) => plugin.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  describe.each([...PLUGINS, toPlugin({ id: 'custom-x', ...STARTER })].map((p) => [p.id, p] as const))('%s', (_, plugin) => {
    it.each([granit, light, hostile].map((theme) => [theme.name, theme] as const))('dosya üretir: %s', (_name, theme) => {
      const files = plugin.build(theme);
      expect(files.length).toBeGreaterThan(0);
      for (const file of files) {
        expect(file.path).toMatch(/^[\w.-]+(\/[\w.-]+)*$/);
        expect(file.path).not.toContain('..');
        expect(file.content).not.toMatch(/undefined|NaN|\[object/);
        expect(file.content.endsWith('\n')).toBe(true);
      }
    });

    it('aynı temadan hep aynı çıktıyı verir', () => {
      expect(plugin.build(granit)).toEqual(plugin.build(granit));
      expect(plugin.pack?.(granit)).toEqual(plugin.pack?.(granit));
    });

    it('temanın renklerini taşır', () => {
      const text = JSON.stringify(plugin.build(granit));
      expect(text).not.toBe(JSON.stringify(plugin.build(light)));
    });

    it('en az bir sistemde, iki dilde, eşit sayıda kurulum adımı vardır', () => {
      const guides = Object.values(plugin.install(granit));
      expect(guides.length).toBeGreaterThan(0);
      for (const guide of guides) {
        expect(guide.tr.length).toBeGreaterThan(0);
        expect(guide.en.length).toBe(guide.tr.length);
      }
    });
  });
});

describe('terminal biçimleri', () => {
  it('Windows Terminal şemasının bütün alanları vardır', () => {
    const scheme = JSON.parse(contentOf('windows-terminal', hostile));
    expect(scheme.name).toBe(hostile.name);
    expect(scheme.purple).toBe(granit.colors.magenta);
    expect(scheme.brightPurple).toBe(granit.colors.brightMagenta);
    const colors = Object.entries(scheme).filter(([key]) => key !== 'name');
    expect(colors).toHaveLength(20);
    for (const [, hex] of colors) expect(hex).toMatch(/^#[0-9A-F]{6}$/);
  });

  it('iTerm2: 16 ANSI rengi doğru bileşenlerle yazılır', () => {
    const xml = contentOf('iterm2');
    for (let i = 0; i < 16; i++) expect(xml).toContain(`<key>Ansi ${i} Color</key>`);
    const gold = xml.split('<key>Cursor Color</key>')[1]!.split('</dict>')[0]!;
    expect(gold).toContain(`<key>Red Component</key>\n\t\t<real>${(0xc9 / 255).toFixed(6)}</real>`);
  });

  it('iTerm2: XML yorumu tema adıyla bozulmaz', () => {
    const comment = /<!--([\s\S]*?)-->/.exec(contentOf('iterm2', hostile))![1]!;
    expect(comment).not.toContain('--');
    expect(comment).toContain('Sobremesa Digital');
  });

  it.each([
    ['kitty', (i: number) => new RegExp(`^color${i} (#\\w{6})$`, 'm')],
    ['ghostty', (i: number) => new RegExp(`^palette = ${i}=(#\\w{6})$`, 'm')],
  ] as const)('%s: ANSI sırası doğrudur', (id, pattern) => {
    const text = contentOf(id);
    ANSI.forEach((slot, i) => expect(pattern(i).exec(text)?.[1]).toBe(granit.colors[slot]));
  });

  it('CSS: ad yorumu kapatamaz', () => {
    const text = contentOf('css', hostile);
    expect(text.indexOf('*/')).toBe(text.split('\n')[0]!.length - 2);
    for (const slot of SLOTS) expect(text.toUpperCase()).toContain(granit.colors[slot]);
  });
});

describe('VS Code', () => {
  it('tema ve paket tanımı birbirini gösterir', () => {
    const [theme, manifest] = byId('vscode').build(granit);
    const pkg = JSON.parse(manifest!.content);
    expect(pkg.contributes.themes[0].path).toBe(`./${theme!.path}`);
    const json = JSON.parse(theme!.content);
    expect(json.type).toBe('dark');
    for (const hex of Object.values(json.colors)) expect(hex).toMatch(/^#[0-9A-F]{6}([0-9A-F]{2})?$/);
    expect(json.colors['terminal.ansiRed']).toBe(granit.colors.red);
    expect(JSON.parse(byId('vscode').build(light)[0]!.content).type).toBe('light');
  });

  it('crc32 başvuru değeri', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
    expect([...zip([]).slice(0, 4)]).toEqual([0x50, 0x4b, 5, 6]);
  });
});

describe('ajan temaları', () => {
  it('Claude Code: yazı her fark zemininde okunur', () => {
    for (const { name, colors } of PRESETS) {
      const { base, overrides } = JSON.parse(contentOf('claude-code', { name, colors }));
      expect(['dark', 'light']).toContain(base);
      for (const hex of Object.values(overrides)) expect(hex).toMatch(/^#[0-9A-F]{6}$/);
      for (const key of ['diffAdded', 'diffRemoved', 'diffAddedWord', 'diffRemovedWord', 'userMessageBackground', 'selectionBg']) {
        expect(wcag(overrides.text, overrides[key]), `${name} ${key}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('Codex: dosya adı yerleşik temalarla çakışmaz', () => {
    expect(byId('codex-cli').build({ ...granit, name: 'Nord' })[0]!.path).toBe('palet-nord.tmTheme');
  });

  it('Codex uygulaması: metin tek satırdır ve kipi doğrudur', () => {
    const text = contentOf('codex-app', light);
    expect(text.trim()).not.toContain('\n');
    const data = JSON.parse(text.replace('codex-theme-v1:', ''));
    expect(data.variant).toBe('light');
    expect(data.theme.surface).toBe(light.colors.background.toLowerCase());
  });

  it('Claude masaüstü: her yüzeyde yazı okunur', () => {
    for (const { name, colors } of PRESETS) {
      const tokens = desktopTokens({ name, colors });
      const dark = colors.background === tokens['gray-900'];
      const surfaces = dark ? [900, 850, 830, 800] : [20, 10, 0];
      for (const stop of surfaces) {
        expect(wcag(tokens[dark ? 'gray-50' : 'gray-900']!, tokens[`gray-${stop}`]!)).toBeGreaterThanOrEqual(7);
        expect(wcag(tokens['gray-400']!, tokens[`gray-${stop}`]!)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe('ajan eklentileri', () => {
  const run = (input: string): string => {
    const dir = mkdtempSync(join(tmpdir(), 'palet-'));
    try {
      const path = join(dir, 'statusline.mjs');
      writeFileSync(path, contentOf('statusline', hostile));
      return execFileSync(process.execPath, [path], { input, cwd: dir, encoding: 'utf8' });
    } finally {
      rmSync(dir, { recursive: true });
    }
  };
  const plain = (text: string) => text.replace(/\x1b\[[\d;]*m/g, '');

  it('durum satırı gerçek girdiyle çalışır', () => {
    const out = run(
      JSON.stringify({
        workspace: { current_dir: '/tmp/kahve' },
        model: { display_name: 'Model X' },
        context_window: { used_percentage: 62 },
        cost: { total_cost_usd: 0.416 },
      }),
    );
    expect(plain(out)).toBe('◆ kahve  ·  Model X  ·  ━━━━━━━━━━ 62%  ·  $0.42\n');
    expect(out).toContain('\x1b[38;2;201;162;74m');
  });

  it.each(['', 'bozuk', 'null', '{}', '{"context_window":{"used_percentage":null}}'])(
    'durum satırı eksik girdide çökmez: %j',
    (input) => expect(plain(run(input))).toMatch(/^◆ \S+\n$/),
  );

  it('DESIGN.md yalnız ölçülen kontrasta izin verir', () => {
    const text = contentOf('design-md');
    expect(text).toContain('--accent: #c9a24a;');
    expect(text).toMatch(/\| `text` \| text \(\d/);
    for (const [, label, ratio] of text.matchAll(/(text|large|icon|no) \((\d+\.\d)\)/g)) {
      if (label === 'text') expect(Number(ratio)).toBeGreaterThanOrEqual(4.5);
      if (label === 'no') expect(Number(ratio)).toBeLessThan(3);
    }
  });
});

describe('kullanıcı eklentileri', () => {
  it('yer tutucuları doldurur, tanımadığını bildirir', () => {
    const { text, unknown } = fill('{{red}} {{ red.bare }} {{red.rgb}} {{yok}}', granit);
    expect(text).toBe('#E87373 E87373 232, 115, 115 {{yok}}');
    expect(unknown).toEqual(['yok']);
    for (const key of PLACEHOLDERS) expect(fill(`{{${key}}}`, granit).unknown).toEqual([]);
  });

  it('tema adındaki yer tutucu ikinci kez açılmaz', () => {
    expect(fill('{{name}}', hostile).text).toBe(hostile.name);
  });

  it('dosya adı klasör dışına çıkamaz', () => {
    for (const bad of ['../../.bashrc', '/etc/passwd', 'C:\\x', '..', '']) {
      const name = safeFile(bad, granit);
      expect(name).not.toMatch(/[/\\]|^\.\.|^$/);
    }
  });

  it('dosyaya yazılır ve geri okunur', () => {
    const custom = { id: 'custom-1', ...STARTER };
    expect(parse(serialize(custom), 'custom-1')).toEqual(custom);
  });

  it('geçersiz dosyayı reddeder', () => {
    const good = JSON.parse(serialize({ id: 'x', ...STARTER }));
    const variants: unknown[] = [
      null, [], 'x', {}, { ...good, format: 'baska' }, { ...good, version: 2 },
      { ...good, name: 5 }, { ...good, name: ' ' }, { ...good, template: '' },
      { ...good, template: 'x'.repeat(60_001) },
    ];
    for (const value of variants) expect(parse(JSON.stringify(value))).toBeNull();
    expect(parse('{')).toBeNull();
  });
});
