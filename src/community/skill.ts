import type { SkillEntry } from './types';

/** YAML çift tırnaklı dizge; JSON kaçışları YAML 1.2'de geçerlidir. */
const yaml = (value: string): string => JSON.stringify(value.replace(/\s+/g, ' ').trim());

/** Becerinin ajanların okuduğu SKILL.md biçimi. */
export const skillFile = (entry: SkillEntry): string =>
  `---\nname: ${entry.id}\ndescription: ${yaml(entry.when)}\n---\n\n${entry.body.trim()}\n`;
