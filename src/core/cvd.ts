import { clamp, fromLinear, hexToRgb, rgbToHex, toLinear } from './color';
import { mapColors, type Colors } from './theme';

/** Renk görme farklılıkları. */
export type Vision = 'normal' | 'protanopia' | 'deuteranopia' | 'tritanopia';

export const VISIONS: readonly Vision[] = ['normal', 'protanopia', 'deuteranopia', 'tritanopia'];

/**
 * Machado, Oliveira & Fernandes (2009), şiddet 1.0.
 * Matrisler doğrusal (gamma'sı çözülmüş) RGB üzerinde uygulanır.
 */
const MATRICES: Record<Exclude<Vision, 'normal'>, readonly number[]> = {
  protanopia: [
    0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998,
  ],
  deuteranopia: [
    0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881,
  ],
  tritanopia: [
    1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039,
  ],
};

export function simulate(hex: string, vision: Vision): string {
  if (vision === 'normal') return hex;
  const m = MATRICES[vision];
  const [r, g, b] = hexToRgb(hex).map(toLinear) as [number, number, number];
  const row = (i: number) =>
    fromLinear(clamp(m[i]! * r + m[i + 1]! * g + m[i + 2]! * b));
  return rgbToHex([row(0), row(3), row(6)]);
}

export const simulateColors = (colors: Colors, vision: Vision): Colors =>
  vision === 'normal' ? colors : mapColors(colors, (hex) => simulate(hex, vision));
