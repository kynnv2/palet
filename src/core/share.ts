/**
 * Temayı bağlantıya sığdırır. Sunucu yoktur: tüm veri adresin # bölümündedir
 * ve tarayıcılar bu bölümü hiçbir sunucuya göndermez.
 *
 * Sürüm 1 (bayt sırası):
 *   0      sürüm (1)
 *   1      sağlama toplamı (2. bayttan sonrası)
 *   2–61   20 renk × RGB, SLOTS sırasıyla
 *   62–64  ana renk
 *   65     kip (0 koyu, 1 açık)
 *   66–67  zemin açısı
 *   68–72  tint, depth, vivid, harmony, contrast
 *   73–75  kilitler (bit alanı)
 *   76…    ad (UTF-8)
 */
import { cleanName, SLOTS, type Colors, type Recipe, type Slot } from './theme';

export interface Shared {
  name: string;
  colors: Colors;
  recipe: Recipe;
  locks: Slot[];
}

const VERSION = 1;
const HEADER = 76;
const MAX_LENGTH = 400;
const LEVELS = ['tint', 'depth', 'vivid', 'harmony', 'contrast'] as const;

const checksum = (bytes: Uint8Array): number =>
  bytes.subarray(2).reduce((sum, byte) => (sum * 31 + byte + 7) & 0xff, 17);

const toBytes = (hex: string): number[] => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

const toHex = (bytes: Uint8Array, at: number): string =>
  `#${[...bytes.subarray(at, at + 3)].map((b) => b.toString(16).padStart(2, '0')).join('')}`.toUpperCase();

export function encodeTheme({ name, colors, recipe, locks }: Shared): string {
  const bits = locks.reduce((acc, slot) => acc | (1 << SLOTS.indexOf(slot)), 0);
  const bytes = Uint8Array.from([
    VERSION,
    0,
    ...SLOTS.flatMap((slot) => toBytes(colors[slot])),
    ...toBytes(recipe.accent),
    recipe.mode === 'dark' ? 0 : 1,
    recipe.tintHue >> 8,
    recipe.tintHue & 255,
    ...LEVELS.map((key) => recipe[key]),
    (bits >> 16) & 255,
    (bits >> 8) & 255,
    bits & 255,
    ...new TextEncoder().encode(cleanName(name)),
  ]);
  bytes[1] = checksum(bytes);
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
}

/** Bozuk, eksik ya da kurcalanmış bağlantıda null döner; asla hata fırlatmaz. */
export function decodeTheme(code: string): Shared | null {
  if (code.length > MAX_LENGTH || !/^[\w-]+$/.test(code)) return null;
  try {
    const binary = atob(code.replaceAll('-', '+').replaceAll('_', '/'));
    const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
    if (bytes.length < HEADER || bytes[0] !== VERSION || bytes[1] !== checksum(bytes)) return null;
    const tintHue = (bytes[66]! << 8) | bytes[67]!;
    const levels = LEVELS.map((_, i) => bytes[68 + i]!);
    if (bytes[65]! > 1 || tintHue > 359 || levels.some((v) => v > 100)) return null;
    const [tint, depth, vivid, harmony, contrast] = levels as [number, number, number, number, number];
    const bits = (bytes[73]! << 16) | (bytes[74]! << 8) | bytes[75]!;
    return {
      name: cleanName(new TextDecoder().decode(bytes.subarray(HEADER))),
      colors: Object.fromEntries(
        SLOTS.map((slot, i) => [slot, toHex(bytes, 2 + i * 3)]),
      ) as Colors,
      recipe: {
        accent: toHex(bytes, 62),
        mode: bytes[65] === 0 ? 'dark' : 'light',
        tintHue,
        tint,
        depth,
        vivid,
        harmony,
        contrast,
      },
      locks: SLOTS.filter((_, i) => bits & (1 << i)),
    };
  } catch {
    return null;
  }
}
