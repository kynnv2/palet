import { describe, expect, it } from 'vitest';
import { audit, failures, fixAll, HUE_WINDOWS, HUES, suggestFix } from '../src/core/audit';
import { chromeOf } from '../src/core/chrome';
import { difference, hexToOklch, oklchToHex } from '../src/core/color';
import { wcag } from '../src/core/contrast';
import { generate } from '../src/core/generate';
import { PRESETS } from '../src/core/presets';
import { randomRecipe } from '../src/core/random';
import { modeOf, SLOTS, type Colors, type Recipe } from '../src/core/theme';

/** Tekrarlanabilir rastgelelik (mulberry32). */
export function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const anyHex = (rng: () => number) =>
  `#${Math.floor(rng() * 0x1000000).toString(16).padStart(6, '0').toUpperCase()}`;

const anyRecipe = (rng: () => number): Recipe => {
  const int = (max: number) => Math.floor(rng() * (max + 1));
  return {
    accent: anyHex(rng), mode: rng() < 0.5 ? 'dark' : 'light', tintHue: int(359),
    tint: int(100), depth: int(100), vivid: int(100), harmony: int(100), contrast: int(100),
  };
};

const granit = PRESETS[0]!.colors;

describe('üretici', () => {
  it('hangi ayar verilirse verilsin bütün kontrolleri geçen tema üretir', () => {
    const rng = seeded(1);
    for (let i = 0; i < 1500; i++) {
      const recipe = anyRecipe(rng);
      expect(failures(generate(recipe)), JSON.stringify(recipe)).toEqual([]);
    }
  });

  it('"rastgele ama güzel" her zaman geçer', () => {
    const rng = seeded(2);
    for (let i = 0; i < 500; i++) {
      const { recipe, name } = randomRecipe(rng);
      expect(name).not.toBe('');
      expect(failures(generate(recipe))).toEqual([]);
    }
  });

  it('istenen kipte zemin üretir', () => {
    const rng = seeded(3);
    for (let i = 0; i < 200; i++) {
      const recipe = anyRecipe(rng);
      expect(modeOf(generate(recipe))).toBe(recipe.mode);
    }
  });

  it('ana renk okunaklıysa birebir korunur ve ait olduğu ANSI rengine yerleşir', () => {
    const colors = generate({ ...PRESETS[0]!.recipe, accent: '#C9A24A' });
    expect(colors.cursor).toBe('#C9A24A');
    expect(colors.yellow).toBe('#C9A24A');
  });

  it('açık temada yeşil siyaha, kırmızı kahveye dönmez', () => {
    const rng = seeded(7);
    for (let i = 0; i < 300; i++) {
      const { recipe } = randomRecipe(rng, 'tr', 'light');
      const colors = generate(recipe);
      expect(hexToOklch(colors.green).l, JSON.stringify(recipe)).toBeGreaterThan(0.42);
      expect(hexToOklch(colors.red).l, JSON.stringify(recipe)).toBeGreaterThan(0.3);
    }
  });

  it('kilitli renklere dokunmaz', () => {
    const rng = seeded(4);
    for (let i = 0; i < 50; i++) {
      const locked = { red: anyHex(rng), background: anyHex(rng) };
      expect(generate(anyRecipe(rng), locked)).toMatchObject(locked);
    }
  });
});

describe('hazır temalar', () => {
  it.each(PRESETS.map((p) => [p.name, p] as const))('%s bütün kontrolleri geçer', (_, preset) => {
    expect(failures(preset.colors)).toEqual([]);
    expect(Object.keys(preset.colors).sort()).toEqual([...SLOTS].sort());
  });

  it('marka altını Granit’te birebir durur', () => {
    expect(granit.cursor).toBe('#C9A24A');
  });
});

describe('denetim ve düzeltme', () => {
  it('okunmayan yazıyı yakalar ve rengi en az değiştirerek düzeltir', () => {
    const colors: Colors = { ...granit, red: '#803C3C' };
    const bad = failures(colors).find((c) => c.id === 'contrast:red:background')!;
    expect(bad).toBeDefined();
    const patch = suggestFix(colors, bad)!;
    expect(audit({ ...colors, ...patch }).find((c) => c.id === bad.id)!.pass).toBe(true);
    const before = hexToOklch(colors.red);
    const after = hexToOklch(patch.red!);
    expect(Math.abs(after.h - before.h)).toBeLessThan(2);
    expect(difference(colors.red, patch.red!)).toBeLessThan(0.3);
  });

  it('yeşile boyanmış "kırmızı"yı yeniden kırmızı yapar', () => {
    const colors: Colors = { ...granit, red: '#6CC070' };
    expect(failures(colors).some((c) => c.id === 'meaning:red')).toBe(true);
    const { h } = hexToOklch(fixAll(colors).red);
    expect(h).toBeGreaterThan(HUE_WINDOWS.red.min - 2);
    expect(h).toBeLessThan(HUE_WINDOWS.red.max + 2);
  });

  it('kırmızıyı düzeltirken pembeye kaçırmaz', () => {
    const fixed = fixAll({ ...granit, red: '#E06C6C', green: '#8CC48F' });
    expect(difference(fixed.red, '#E06C6C')).toBeLessThan(0.04);
  });

  it('tamamen rastgele, kötü paletleri de onarır', { timeout: 30_000 }, () => {
    const rng = seeded(5);
    for (let i = 0; i < 300; i++) {
      const colors = Object.fromEntries(SLOTS.map((slot) => [slot, anyHex(rng)])) as Colors;
      expect(failures(fixAll(colors)), JSON.stringify(colors)).toEqual([]);
    }
  });

  it('düzgün temayı değiştirmez', () => {
    for (const { colors } of PRESETS) expect(fixAll(colors)).toEqual(colors);
  });

  it('kilitli rengi düzeltmez', () => {
    const fixed = fixAll({ ...granit, red: '#803C3C' }, new Set(['red'] as const));
    expect(fixed.red).toBe('#803C3C');
  });

  it('renk açısı aralıkları birbirine değmez', () => {
    const ordered = HUES.map((hue) => HUE_WINDOWS[hue]).sort((a, b) => a.min - b.min);
    ordered.slice(1).forEach((w, i) => expect(w.min).toBeGreaterThan(ordered[i]!.max));
  });
});

describe('arayüz renkleri', () => {
  it('tema ne kadar kötü olursa olsun araç okunur kalır', () => {
    const rng = seeded(6);
    for (let i = 0; i < 400; i++) {
      const colors = Object.fromEntries(SLOTS.map((slot) => [slot, anyHex(rng)])) as Colors;
      if (i % 4 === 0) colors.background = oklchToHex({ l: rng(), c: 0, h: 0 });
      const ui = chromeOf(colors);
      for (const surface of [ui.bg, ui.panel, ui.field]) {
        for (const key of ['text', 'muted', 'accentText', 'ok', 'bad'] as const) {
          expect(wcag(ui[key], surface), `${key} ${colors.background}`).toBeGreaterThanOrEqual(4.5);
        }
        expect(wcag(ui.edge, surface)).toBeGreaterThanOrEqual(3);
      }
      expect(wcag(ui.onAccent, ui.accent)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
