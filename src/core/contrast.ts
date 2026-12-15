import { hexToRgb, toLinear } from './color';

/** WCAG 2.x göreli parlaklık. */
export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** WCAG 2.x kontrast oranı: 1 (aynı) – 21 (siyah/beyaz). */
export function wcag(a: string, b: string): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/**
 * APCA 0.0.98G-4g açıklık kontrastı (Lc). Yazı/zemin sırası önemlidir.
 * Pozitif: açık zeminde koyu yazı · Negatif: koyu zeminde açık yazı.
 * Yöntem: Andrew Somers / Myndex, https://github.com/Myndex/apca-w3
 */
export function apca(text: string, background: string): number {
  const y = (hex: string): number => {
    const [r, g, b] = hexToRgb(hex);
    const v = 0.2126729 * r ** 2.4 + 0.7151522 * g ** 2.4 + 0.072175 * b ** 2.4;
    return v > 0.022 ? v : v + (0.022 - v) ** 1.414;
  };
  const t = y(text);
  const b = y(background);
  if (Math.abs(b - t) < 0.0005) return 0;
  if (b > t) {
    const c = (b ** 0.56 - t ** 0.57) * 1.14;
    return c < 0.1 ? 0 : (c - 0.027) * 100;
  }
  const c = (b ** 0.65 - t ** 0.62) * 1.14;
  return c > -0.1 ? 0 : (c + 0.027) * 100;
}
