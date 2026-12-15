/** Dışa aktarıcıların ortak yardımcıları. */
import { ANSI, type Colors } from '../core/theme';

export const CREDIT = 'Palet · Sobremesa Digital';

export const ansi = (colors: Colors): string[] => ANSI.map((slot) => colors[slot]);
export const normal = (colors: Colors): string[] => ansi(colors).slice(0, 8);
export const bright = (colors: Colors): string[] => ansi(colors).slice(8);

/** TOML temel dizgesi; JSON kaçışları TOML'de de geçerlidir. */
export const tomlString = (value: string): string => JSON.stringify(value);

export const escapeXml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

export const json = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;
