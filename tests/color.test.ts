import { describe, expect, it } from 'vitest';
import { difference, hexToOklch, hueDelta, normalizeHex, oklchToHex } from '../src/core/color';
import { apca, wcag } from '../src/core/contrast';
import { simulate } from '../src/core/cvd';

describe('OKLCH', () => {
  it('bilinen değerleri verir (CSS Color 4 başvurusu)', () => {
    const red = hexToOklch('#FF0000');
    expect(red.l).toBeCloseTo(0.628, 3);
    expect(red.c).toBeCloseTo(0.2577, 3);
    expect(red.h).toBeCloseTo(29.23, 1);
    expect(hexToOklch('#FFFFFF').l).toBeCloseTo(1, 4);
  });

  it('hex → OKLCH → hex kayıpsızdır', () => {
    for (let n = 0; n <= 0xffffff; n += 7919) {
      const hex = `#${n.toString(16).padStart(6, '0').toUpperCase()}`;
      expect(oklchToHex(hexToOklch(hex))).toBe(hex);
    }
  });

  it('gösterilemeyen rengi yalnız canlılıktan kısar; açı ve açıklık korunur', () => {
    for (let h = 0; h < 360; h += 15) {
      const out = hexToOklch(oklchToHex({ l: 0.7, c: 0.4, h }));
      expect(out.l).toBeCloseTo(0.7, 1);
      expect(Math.abs(hueDelta(out.h, h))).toBeLessThan(1.5);
    }
  });

  it('hex yazımını düzeltir, bozuğu reddeder', () => {
    expect(normalizeHex('abc')).toBe('#AABBCC');
    expect(normalizeHex(' #c9a24a ')).toBe('#C9A24A');
    for (const bad of ['', '#12', '#GGGGGG', '#1234567']) expect(normalizeHex(bad)).toBeNull();
  });
});

describe('kontrast', () => {
  it('WCAG başvuru değerleri', () => {
    expect(wcag('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(wcag('#777777', '#FFFFFF')).toBeCloseTo(4.48, 2);
    expect(wcag('#123456', '#123456')).toBe(1);
  });

  it('APCA başvuru değerleri (apca-w3 test seti)', () => {
    expect(apca('#888888', '#FFFFFF')).toBeCloseTo(63.056, 2);
    expect(apca('#FFFFFF', '#888888')).toBeCloseTo(-68.541, 2);
    expect(apca('#000000', '#AAAAAA')).toBeCloseTo(58.146, 2);
    expect(apca('#AAAAAA', '#000000')).toBeCloseTo(-56.241, 2);
  });
});

describe('renk körlüğü', () => {
  it('griyi değiştirmez', () => {
    for (const vision of ['protanopia', 'deuteranopia', 'tritanopia'] as const) {
      expect(difference(simulate('#808080', vision), '#808080')).toBeLessThan(0.01);
    }
  });

  it('kırmızı ile yeşili birbirine yaklaştırır', () => {
    const before = difference('#D05050', '#50A050');
    const after = difference(simulate('#D05050', 'deuteranopia'), simulate('#50A050', 'deuteranopia'));
    expect(after).toBeLessThan(before * 0.6);
  });
});
