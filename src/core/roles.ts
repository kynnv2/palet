/**
 * 20 temel renkten arayüz rolleri türetir (editör, önizleme ve ileride eklenecek
 * hedefler aynı türetmeyi paylaşsın diye burada).
 */
import { hexToOklch, mix, oklchToHex } from './color';
import { apca, wcag } from './contrast';
import { modeOf, type Colors } from './theme';

export interface Roles {
  /** Zeminden bir kademe ayrılan yüzeyler. */
  sunken: string;
  raised: string;
  overlay: string;
  border: string;
  muted: string;
  accent: string;
  onAccent: string;
  addedBg: string;
  removedBg: string;
  lineHighlight: string;
}

/**
 * Rengi, verilen zeminlerin hepsinde okunana dek zeminden uzaklaştırır.
 * Mümkün değilse siyah/beyazdan daha okunaklı olanı döndürür.
 */
export function readable(
  hex: string,
  backgrounds: readonly string[],
  minWcag: number,
  minApca = 0,
): string {
  const ok = (candidate: string) =>
    backgrounds.every(
      (bg) => wcag(candidate, bg) >= minWcag && Math.abs(apca(candidate, bg)) >= minApca,
    );
  if (ok(hex)) return hex;
  const base = hexToOklch(hex);
  for (let i = 1; i <= 100; i++) {
    for (const sign of [1, -1]) {
      const l = base.l + sign * i * 0.01;
      if (l < 0 || l > 1) continue;
      const candidate = oklchToHex({ ...base, l });
      if (ok(candidate)) return candidate;
    }
  }
  const worst = (candidate: string) => Math.min(...backgrounds.map((bg) => wcag(candidate, bg)));
  return worst('#FFFFFF') >= worst('#000000') ? '#FFFFFF' : '#000000';
}

export function rolesOf(c: Colors): Roles {
  const dark = modeOf(c) === 'dark';
  const bg = hexToOklch(c.background);
  const shade = (delta: number) => oklchToHex({ ...bg, l: bg.l + delta });
  return {
    sunken: shade(dark ? -0.025 : -0.022),
    raised: shade(dark ? 0.03 : -0.012),
    overlay: shade(dark ? 0.055 : -0.04),
    border: mix(c.background, c.foreground, dark ? 0.14 : 0.16),
    muted: mix(c.background, c.foreground, 0.66),
    accent: c.cursor,
    onAccent: readable(c.background, [c.cursor], 4.5),
    addedBg: mix(c.background, c.green, 0.16),
    removedBg: mix(c.background, c.red, 0.16),
    lineHighlight: mix(c.background, c.foreground, 0.05),
  };
}
