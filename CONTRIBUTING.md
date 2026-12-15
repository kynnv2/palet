# Katkı / Contributing

Katılmadan önce [topluluk kurallarını](CODE_OF_CONDUCT.md) oku.

## Topluluğa eklenti göndermek (kod bilmen gerekmez)

1. Topluluk sayfasında **Eklenti yaz** ya da bir eklentide **Türet**.
2. Denetim bölümündeki uyarıları gider, dosyayı gönder ya da indirip `community/` klasörüne koy. Bir dosya, bir eklenti.

**İnceleyen için:** otomatik süzgeç bariz tehlikeleri yakalar, iyi yazılmış kötü niyeti yakalayamaz. Onaylamadan önce metni baştan sona oku ve sor:

- Anlattığı iş ile istediği şey aynı mı? Gereksiz dosya, şifre ya da ağ erişimi istiyor mu?
- Kullanıcıdan bir şey saklıyor ya da onay adımını atlatıyor mu?
- Bağlantı varsa gerçekten gerekli mi, nereye gidiyor?
- Türetilmişse `based-on` doğru mu? Metin başka yerden kopyalanmışsa lisansı uygun mu?

Emin değilsen onaylama.

## Tema eklentisi yazmak (kod)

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
| `community`, `src/community` | Topluluk eklentileri, biçimi ve güvenlik süzgeci |
| `src/preview` | Önizleme sahneleri (veri), HTML ve PNG çizicileri |
| `src/ui`, `src/i18n` | Arayüz ve metinler |

Bağlantı biçimi (`src/core/share.ts`) donmuştur: yayınlanmış bağlantılar hep açılmalı. Değişiklik gerekiyorsa yeni sürüm numarası ekle, eskisini okumayı sürdür.

## English

Community plugins are single Markdown files in `community/`; write one on the community page, no code needed. Reviewers must read every submission in full: the automatic filter is only a helper.

One theme plugin is one file in `src/plugins/`, plus one line in `index.ts`. The shared contract tests cover it automatically. Keep `build` pure, escape the theme name, use `rolesOf` for derived shades, and test the output in the real tool.
