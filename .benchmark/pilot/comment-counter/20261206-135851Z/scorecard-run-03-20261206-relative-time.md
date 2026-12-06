# Pilot puanları — orantılı süre yöntemi

Bu kayıt güncel pilot puanlarını içerir. Önceki üç puan dosyası kullanıcı isteğiyle silinmiştir; kaynak kanıtlar ve karar kayıtları korunmuştur. Puanlar yalnızca bu pilot içindir, asıl benchmark karşılaştırmasına veya ortalamalarına dahil edilmez.

| Aday | Görev /35 | Kalite /25 | AI bulguları /15 | Süre /15 | Düzeltme /10 | Toplam /100 |
|---|---:|---:|---:|---:|---:|---:|
| A | 35 | 25 | 15 | 11,91 | 10 | **96,91** |
| B | 35 | 25 | 15 | 13,77 | 10 | **98,77** |
| C | 35 | 25 | 14 | 7,69 | 10 | **91,69** |
| D | 35 | 22,5 | 14 | 15,00 | 10 | **96,50** |
| E | 35 | 22,5 | 13 | 4,95 | 10 | **85,45** |

Süre puanları tabloda iki ondalıkla gösterilir; toplamlar yuvarlanmamış bileşenlerden hesaplanıp yalnızca sonuçta iki ondalığa yuvarlandı.

## Hesaplama

- **Görev:** Kullanıcı tüm adayların zorunlu kriterlerini sağlamış sayılmasını istedi. Her adayın 35 puanı [bu karara](setup/owner-mandatory-acceptance-20261206.json) dayanır; adım başına bağımsız kanıt varmış gibi gösterilmez.
- **Kalite:** Quality'nin bakım yapılabilirliği ve mimari puanları A: 5+5, B: 5+5, C: 5+5, D: 4+5, E: 4+5; hesap `2,5 × (bakım + mimari)`.
- **AI bulguları:** [Kullanıcı kararına](setup/owner-quality-scoring-change-20261206.json) göre her AI bulgusu raporlanan önem derecesiyle düşülür. A/B: sıfır, C/D: birer düşük, E: iki düşük bulgu. Bunlar doğrulanmış kusur değildir; aynı konu kalite boyutunu ve bulgu kesintisini etkileyebilir.
- **Süre:** Kullanıcı [orantılı yöntemi](setup/owner-relative-time-scoring-20261206.json) seçti: `15 × en kısa Coding süresi / adayın Coding süresi`. Kabul sonucu ne olursa olsun, aynı görevde süresi doğrulanan tüm koşular karşılaştırılır. A: 48,454535 sn; B: 41,900702 sn; C: 74,983468 sn; D: 38,457164 sn; E: 116,480926 sn. En kısa süre D'ye aittir. Bu süreler kontroller ve UAT dahil kabul süreleri değildir.
- **Düzeltme:** Her aday için sıfır düzeltme istemi, 10 puan.

Kaynaklar: dondurulmuş Quality sonuçları [A](private/quality-preparation-run-03-neutral/candidate-a/quality-result.json), [B](private/quality-preparation-run-03-neutral/candidate-b/quality-result.json), [C](private/quality-preparation-run-03-neutral/candidate-c/quality-result.json), [D](private/quality-preparation-run-03-neutral/candidate-d/quality-result.json), [E](private/quality-preparation-run-03-neutral/candidate-e/quality-result.json); koşu ve süre kayıtları [A](task/result-a-run-03.json), [B](task/result-b-run-03.json), [C](task/result-c-run-03.json), [D](task/result-d-run-03.json), [E](task/result-e-run-03.json).

## Geçerlilik ve seçim

Bu toplamlar, Quality bulgularını insan denetimi olmadan puanlama, yalnız Coding süresini ölçme ve süreyi orantılı karşılaştırma yönündeki kullanıcı kararlarını içerir. Kararlar pilot sonuçlarından sonra alındığından dondurulmuş pilot yönteminden geriye dönük sapmalardır. Yeni yöntemle çıkan rakamlar orijinal dondurulmuş yönteme tam uyumlu resmî karşılaştırma olarak sunulmamalıdır.

Bu yönteme göre **B** pilotta en yüksek toplam puanı aldı; en kısa Coding süresi D'ye aitti. Kullanıcının UAT temelindeki tercihi **D** idi ve en yüksek toplam puanla eşleşmedi; D'nin değişikliği [PR #3](https://github.com/yaseminyumak/SWE-599/pull/3) ile birleştirildi. Bu pilot sıralaması asıl benchmark kazananı değildir.

Bağımsız kontroller geç yapıldı; başarısız build altyapı denemeleri korundu. Quality için ortak çocuk istemi ilk incelemeden sonra referans alındı. İzole UAT kopyası, adım başına ekran görüntüsü eksikliği ve önceki izolasyon/script inceleme eksikleri kullanıcı onaylı sapmalardır. Ekran okuyucu davranışı doğrulanmadı; koşu başına maliyet bilinmiyor. Ayrıntılar: [bağımsız kontroller](diagnostics/independent-checks-disposition-run-03.json), [Quality istemi kararı](setup/quality-child-prompt-decision-run-03.json), [UAT ortamı](setup/uat-isolated-copy-decision-run-03.json), [ekran görüntüsü kararı](setup/uat-screenshot-decision-run-03.json) ve [pilot kararları](setup/owner-decisions-run-03.json).
