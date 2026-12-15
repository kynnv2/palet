# Katkı / Contributing

## Yeni eklenti eklemek

Her eklenti tek dosyadır: temadan dosya üretir ve nasıl kurulacağını iki dilde anlatır.

1. `src/plugins/` içinde bir dosya aç. En kısa örnek: [`ghostty.ts`](src/plugins/ghostty.ts). Arayüz: [`types.ts`](src/plugins/types.ts).
2. `src/plugins/index.ts` listesine ekle.
3. `npm test` çalıştır. Ortak sözleşme testi yeni eklentini kendiliğinden sınar.
4. Çıktıyı gerçek araçta dene ve bunu değişiklik isteğinde (pull request) belirt.

### Kurallar

- `build` saf olmalı: aynı tema hep aynı çıktıyı verir. Tarih, rastgelelik, ağ yok.
- Tema adı dışarıdan gelir. Çıktı biçimine göre kaçışla (`tomlString`, `escapeXml`, `json`) ya da `slugify` kullan.
- Ara tonları elle türetme; `rolesOf(colors)` kullan ki bütün eklentiler aynı görünsün.
- Ürettiğin betik ağa çıkmaz ve kullanıcının dosyalarını değiştirmez.
- Başka şirketlerin logosu kullanılmaz; ürün adları yalnız uyumluluk belirtmek içindir.

## Klasörler

| Klasör | İçerik |
| --- | --- |
| `src/core` | Renk motoru. Tarayıcıya bağımlı değildir. |
| `src/plugins` | Eklenti kataloğu ve kullanıcı şablonları |
| `src/preview` | Önizleme sahneleri (veri), HTML ve PNG çizicileri |
| `src/ui`, `src/i18n` | Arayüz ve metinler |

Bağlantı biçimi (`src/core/share.ts`) donmuştur: yayınlanmış bağlantılar hep açılmalı. Değişiklik gerekiyorsa yeni sürüm numarası ekle, eskisini okumayı sürdür.

## English

One plugin is one file in `src/plugins/`, plus one line in `index.ts`. The shared contract tests cover it automatically. Keep `build` pure, escape the theme name, use `rolesOf` for derived shades, and test the output in the real tool.
