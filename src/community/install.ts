import type { Localized, Os } from '../plugins';

export type Agent = 'claude-code' | 'claude-app' | 'codex' | 'cursor';

export const AGENTS: readonly { id: Agent; label: string }[] = [
  { id: 'claude-code', label: 'Claude Code' },
  { id: 'claude-app', label: 'Claude (app)' },
  { id: 'codex', label: 'Codex' },
  { id: 'cursor', label: 'Cursor' },
];

/** Beceri dosyası her ajanda aynıdır; yalnız konduğu yer ve çağrılışı değişir. */
export function installSkill(id: string, agent: Agent, os: Os): Localized<string[]> {
  const zip = `\`${id}.zip\``;
  if (agent === 'claude-app') {
    return {
      tr: [
        `${zip} dosyasını indir. Açmana gerek yok.`,
        'Claude uygulamasında ya da claude.ai’da Customize → Skills bölümünü aç.',
        'Add → “Upload skill” seç ve dosyayı göster.',
      ],
      en: [
        `Download ${zip}. No need to extract it.`,
        'In the Claude app or on claude.ai, open Customize → Skills.',
        'Choose Add → “Upload skill” and pick the file.',
      ],
    };
  }
  const parent = agent === 'claude-code' ? '.claude' : '.agents';
  const folder = os === 'windows' ? `%USERPROFILE%\\${parent}\\skills` : `~/${parent}/skills`;
  const path = os === 'windows' ? `${folder}\\${id}\\SKILL.md` : `${folder}/${id}/SKILL.md`;
  const call = agent === 'codex' ? `$${id}` : `/${id}`;
  return {
    tr: [
      `${zip} dosyasını indirip \`${folder}\` klasörüne çıkar (klasör yoksa oluştur). Sonuç şöyle olmalı: \`${path}\``,
      agent === 'cursor' ? 'Cursor’ı yeniden başlat.' : 'Listede görünmezse programı yeniden başlat.',
      `Gerektiğinde kendiliğinden devreye girer. Elle çağırmak için \`${call}\` yaz.`,
    ],
    en: [
      `Download ${zip} and extract it into \`${folder}\` (create the folder if needed). You should end up with \`${path}\``,
      agent === 'cursor' ? 'Restart Cursor.' : 'If it doesn’t show up, restart the program.',
      `It kicks in when relevant. To call it yourself, type \`${call}\`.`,
    ],
  };
}
