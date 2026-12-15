import type { Theme } from '../core/theme';

export type Os = 'windows' | 'mac' | 'linux';
export type Localized<T> = { tr: T; en: T };
export type Category = 'terminal' | 'editor' | 'agent' | 'web' | 'custom';

export interface ExportFile {
  /** Paket içindeki yol ya da önerilen dosya adı. */
  path: string;
  content: string;
}

export interface ExportPackage {
  filename: string;
  bytes: Uint8Array<ArrayBuffer>;
}

/**
 * Bir eklenti: temadan dosya üreten ve nasıl kurulacağını anlatan birim.
 * Tema çıktısı da olabilir, temayla renklenen bir araç da. Yeni eklenti için:
 *   1. Bu arayüzü uygulayan tek bir dosya yaz (ör. src/plugins/zed.ts)
 *   2. src/plugins/index.ts listesine ekle
 * Arayüz, bağlantılar ve ortak testler yeni eklentiyi kendiliğinden kapsar.
 */
export interface Plugin {
  /** Kalıcı kimlik; küçük harf ve tire. */
  id: string;
  /** Ürün adları çevrilmez; tek dizge yeter. */
  label: string | Localized<string>;
  category: Category;
  /** Ne işe yarar? Tek cümle. */
  about?: Localized<string>;
  /** Kısa not: aynı dosyayla çalışan diğer araçlar gibi. */
  note?: Localized<string>;
  build(theme: Theme): ExportFile[];
  /** Tek dosya yetmiyorsa (ör. .vsix) indirilecek paket. */
  pack?(theme: Theme): ExportPackage;
  /**
   * Kurulum adımları. Araç o sistemde yoksa anahtar yazılmaz.
   * `ters tırnak` içindekiler kod olarak gösterilir.
   */
  install(theme: Theme): Partial<Record<Os, Localized<string[]>>>;
}
