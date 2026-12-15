import { serializeEntry } from './file';
import type { Entry } from './types';

/** Uzun adresler sunucuda reddedilebilir; güvenli sınırın üstünde metin elle yapıştırılır. */
const MAX_URL = 6_000;

/**
 * GitHub'ın "yeni dosya" sayfası. Yazma yetkisi olmayan kişi için GitHub
 * kopya depo ve değişiklik isteği adımlarını kendisi yürütür.
 */
export function submitUrl(repo: string, entry: Entry): { url: string; prefilled: boolean } {
  const base = `https://github.com/${repo}/new/main?filename=${encodeURIComponent(`community/${entry.id}.md`)}`;
  const full = `${base}&value=${encodeURIComponent(serializeEntry(entry))}`;
  return full.length <= MAX_URL ? { url: full, prefilled: true } : { url: base, prefilled: false };
}
