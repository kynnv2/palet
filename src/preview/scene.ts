/**
 * Önizleme sahneleri veri olarak tutulur; ekrandaki HTML ve indirilen PNG
 * aynı veriden çizilir, böylece birbirinden sapamaz.
 */
import type { Roles } from '../core/roles';
import type { Slot } from '../core/theme';

export type Ink = Slot | keyof Roles;

export interface Span {
  text: string;
  ink?: Ink;
  bg?: Ink;
  bold?: boolean;
  italic?: boolean;
}

export interface Line {
  spans: Span[];
  /** Satır boyunca uzanan zemin. */
  bg?: Ink;
  /** Çerçeveli istem kutusu satırı. */
  prompt?: boolean;
}

export type SceneId = 'agent' | 'shell' | 'editor';

type Style = Omit<Span, 'text'>;
type Part = string | Span;

export const ink = (text: string, color: Ink, style: Style = {}): Span => ({
  text,
  ink: color,
  ...style,
});

export const line = (...parts: Part[]): Line => ({
  spans: parts.map((part) => (typeof part === 'string' ? { text: part } : part)),
});

export const filled = (bg: Ink, ...parts: Part[]): Line => ({ ...line(...parts), bg });

export const blank: Line = { spans: [] };

/** Yazı tipinde bulunmayabilecek simgeler: tek hücreye sabitlenir ki hizalama kaymasın. */
export const SYMBOLS = /([●└✓✗❯▌◆│])/u;
