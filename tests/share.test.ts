import { describe, expect, it } from 'vitest';
import { PRESETS } from '../src/core/presets';
import { decodeTheme, encodeTheme, type Shared } from '../src/core/share';
import { cleanName, SLOTS, slugify } from '../src/core/theme';

const shared: Shared = {
  name: 'Van Gölü · ğüşıöç 🌊',
  colors: PRESETS[2]!.colors,
  recipe: PRESETS[2]!.recipe,
  locks: ['background', 'red', 'brightWhite'],
};

describe('bağlantı', () => {
  it('temayı, ayarları ve kilitleri kayıpsız taşır', () => {
    expect(decodeTheme(encodeTheme(shared))).toEqual(shared);
    const all = { ...shared, locks: [...SLOTS] };
    expect(decodeTheme(encodeTheme(all))).toEqual(all);
  });

  it('kısadır ve adres çubuğuna güvenle yazılır', () => {
    const code = encodeTheme(shared);
    expect(code.length).toBeLessThan(160);
    expect(code).toMatch(/^[\w-]+$/);
  });

  it('yayınlanmış bağlantılar hep açılır (biçim donduruldu)', () => {
    const { name, colors, recipe } = PRESETS[0]!;
    expect(encodeTheme({ name, colors, recipe, locks: [] })).toMatchSnapshot();
  });

  it('bozuk, kısaltılmış ya da kurcalanmış bağlantıyı reddeder', () => {
    const code = encodeTheme(shared);
    expect(decodeTheme('')).toBeNull();
    expect(decodeTheme('<script>')).toBeNull();
    expect(decodeTheme('A'.repeat(5000))).toBeNull();
    expect(decodeTheme(code.slice(0, 60))).toBeNull();
    expect(decodeTheme(`B${code.slice(1)}`)).toBeNull();
    const middle = code[40] === 'A' ? 'B' : 'A';
    expect(decodeTheme(code.slice(0, 40) + middle + code.slice(41))).toBeNull();
  });
});

describe('ad', () => {
  it('tek satıra iner, denetim karakteri taşımaz', () => {
    expect(cleanName('a\nb\u0000\u202Ec  d')).toBe('a b c d');
    expect([...cleanName('x'.repeat(99))]).toHaveLength(40);
  });

  it('Türkçe harfleri dosya adına çevirir', () => {
    expect(slugify('Van Gölü')).toBe('van-golu');
    expect(slugify('İĞNE ışık ÇŞÖ')).toBe('igne-isik-cso');
    expect(slugify('日本')).toBe('palet');
    expect(slugify('../../etc')).toBe('etc');
  });
});
