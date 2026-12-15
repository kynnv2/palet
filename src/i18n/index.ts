import type { Lang } from '../core/random';
import { en } from './en';
import { tr, type Dictionary } from './tr';

export const DICTIONARIES: Record<Lang, Dictionary> = { tr, en };
export type { Dictionary, Lang };
