/**
 * Renk dönüşümleri: sRGB hex ↔ OKLab ↔ OKLCH.
 *
 * OKLCH, rengi insan gözünün algısına göre üçe ayırır:
 *   l = açıklık (0–1), c = canlılık (0–~0.37), h = renk açısı (0–360).
 * Katsayılar: Björn Ottosson, https://bottosson.github.io/posts/oklab/
 */

export type Rgb = readonly [number, number, number];

export interface Oklch {
  l: number;
  c: number;
  h: number;
}

export interface Oklab {
  l: number;
  a: number;
  b: number;
}

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

export const clamp = (n: number, min = 0, max = 1): number => Math.min(max, Math.max(min, n));

/** "#abc", "AABBCC" gibi yazımları "#AABBCC" biçimine getirir; geçersizse null. */
export function normalizeHex(input: string): string | null {
  const match = HEX.exec(input.trim());
  if (!match) return null;
  let digits = match[1]!;
  if (digits.length === 3) digits = [...digits].map((d) => d + d).join('');
  return `#${digits.toUpperCase()}`;
}

/** 0–1 aralığında sRGB bileşenleri. */
export function hexToRgb(hex: string): Rgb {
  const n = Number.parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function rgbToHex(rgb: Rgb): string {
  const part = (v: number) =>
    Math.round(clamp(v) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${part(rgb[0])}${part(rgb[1])}${part(rgb[2])}`.toUpperCase();
}

export const toLinear = (v: number): number =>
  v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;

export const fromLinear = (v: number): number =>
  v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;

export function hexToOklab(hex: string): Oklab {
  const rgb = hexToRgb(hex);
  const r = toLinear(rgb[0]);
  const g = toLinear(rgb[1]);
  const b = toLinear(rgb[2]);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

/** Sonuç 0–1 dışına taşabilir: taşma, rengin ekranda gösterilemediği anlamına gelir. */
function oklabToLinearRgb({ l, a, b }: Oklab): Rgb {
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}

const linearToHex = (rgb: Rgb): string =>
  rgbToHex([
    fromLinear(clamp(rgb[0])),
    fromLinear(clamp(rgb[1])),
    fromLinear(clamp(rgb[2])),
  ]);

export const oklabToHex = (lab: Oklab): string => linearToHex(oklabToLinearRgb(lab));

export function hexToOklch(hex: string): Oklch {
  const { l, a, b } = hexToOklab(hex);
  const c = Math.hypot(a, b);
  // Gride renk açısı anlamsızdır; yuvarlama gürültüsü yerine 0 döndür.
  const h = c < 0.0005 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  return { l, c, h };
}

function oklchToLinear({ l, c, h }: Oklch): Rgb {
  const rad = (h * Math.PI) / 180;
  return oklabToLinearRgb({ l, a: c * Math.cos(rad), b: c * Math.sin(rad) });
}

const inGamut = (rgb: Rgb): boolean => rgb.every((v) => v >= -0.0005 && v <= 1.0005);

/**
 * OKLCH → hex. Ekranda gösterilemeyen renklerde yalnız canlılığı düşürür;
 * açıklık ve renk açısı korunur (kırmızı, turuncuya kaymaz).
 */
export function oklchToHex(color: Oklch): string {
  const l = clamp(color.l);
  if (l <= 0) return '#000000';
  if (l >= 1) return '#FFFFFF';
  const direct = oklchToLinear({ ...color, l });
  if (inGamut(direct)) return linearToHex(direct);
  let low = 0;
  let high = color.c;
  for (let i = 0; i < 18; i++) {
    const mid = (low + high) / 2;
    if (inGamut(oklchToLinear({ l, c: mid, h: color.h }))) low = mid;
    else high = mid;
  }
  return linearToHex(oklchToLinear({ l, c: low, h: color.h }));
}

/** İki rengi OKLab'da karıştırır; amount = b'nin payı (0–1). */
export function mix(a: string, b: string, amount: number): string {
  const x = hexToOklab(a);
  const y = hexToOklab(b);
  const t = (p: number, q: number) => p + (q - p) * amount;
  return oklabToHex({ l: t(x.l, y.l), a: t(x.a, y.a), b: t(x.b, y.b) });
}

/** Algısal fark (ΔE-OK). 0 = aynı; ~0.02 = zor fark edilir. */
export function difference(a: string, b: string): number {
  const x = hexToOklab(a);
  const y = hexToOklab(b);
  return Math.hypot(x.l - y.l, x.a - y.a, x.b - y.b);
}

/** Renk çemberinde from → to en kısa yol: -180…180. */
export const hueDelta = (from: number, to: number): number => ((to - from + 540) % 360) - 180;

export const wrapHue = (h: number): number => ((h % 360) + 360) % 360;
