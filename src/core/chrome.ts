/**
 * Aracın kendi arayüz renkleri. Arayüz, düzenlenen temayı "giyer"; ama tema
 * okunmaz olsa bile araç okunur kalmalıdır. Bu yüzden her yazı rengi burada,
 * üzerinde durduğu yüzeylere karşı yeniden çözülür.
 */
import { hexToOklch, mix, oklchToHex } from './color';
import { readable } from './roles';
import { modeOf, type Colors } from './theme';

export interface Chrome {
  bg: string;
  panel: string;
  field: string;
  line: string;
  /** Giriş kutusu ve sürgü kenarı: yazı dışı öğeler için 3:1. */
  edge: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
  onAccent: string;
  ok: string;
  bad: string;
}

export function chromeOf(colors: Colors): Chrome {
  const dark = modeOf(colors) === 'dark';
  const base = hexToOklch(colors.background);
  // Orta gri zeminde hiçbir yazı okunmaz; arayüz zemini uçlara doğru sınırlanır.
  const l = dark ? Math.min(base.l, 0.3) : Math.max(base.l, 0.88);
  const c = Math.min(base.c, 0.06);
  const tone = (delta: number) => oklchToHex({ l: l + delta, c, h: base.h });
  const bg = tone(dark ? -0.022 : -0.03);
  const panel = tone(dark ? 0.018 : 0.004);
  const field = tone(dark ? 0.05 : -0.012);
  const surfaces = [bg, panel, field];
  const text = readable(colors.foreground, surfaces, 7, 60);
  const accent = readable(colors.cursor, surfaces, 3);
  return {
    bg,
    panel,
    field,
    line: mix(panel, text, 0.16),
    edge: readable(mix(panel, text, 0.42), surfaces, 3),
    text,
    muted: readable(mix(panel, text, 0.66), surfaces, 4.5, 45),
    accent,
    accentText: readable(colors.cursor, surfaces, 4.5, 45),
    onAccent: readable(dark ? colors.background : '#FFFFFF', [accent], 4.5),
    ok: readable(colors.green, surfaces, 4.5),
    bad: readable(colors.red, surfaces, 4.5),
  };
}
