# Coding token kullanımı ve tahmini maliyet

[25 koşunun CSV kaydı](experiments/coding-tokens.csv) ve görev raporlarındaki
tablolar, TASK-0001–TASK-0005 tamamlandıktan sonra OpenCode yedeğinden üretildi.
Her modelin beş koşusu var. Pilotlar, ön kontroller, Host ve Quality oturumları
kapsam dışında. Ham token sayısı ayrı raporlanır. [1.11 sonuçlarında](results.md)
tahmini Coding maliyetinin ağırlığı 10 puandır.

## Hesaplama ve doğrulama

1. [Python scripti](coding_tokens.py) her koşunun `result.json` ve
   `model-evidence.json` kayıtlarındaki aday, model ve üst/alt oturum kimliklerini
   karşılaştırır. Aynı alt oturumu ikinci kez kabul etmez.
2. `session_v2.id = child_session_id` olan Coding oturumunun üst kimliğini
   doğrular. Bu oturumdaki `session_message.type = 'assistant'` mesajlarının
   modelini ve oluşturulma zamanının koşu aralığında olduğunu kontrol eder.
3. Her mesajın `data.tokens` nesnesindeki `input`, `cache.read`, `cache.write`,
   `output` ve `reasoning` alanlarını ayrı ayrı toplar. Beş toplamın her birini
   `session_v2.tokens_*` sayacıyla karşılaştırır. Eksik veri veya açıklanamayan
   fark varsa dosyaları yazmadan durur.
4. Her koşuda **input_with_cache = input + cache_read + cache_write**.
   Model toplamı aynı modelin beş koşusunun sütun bazında toplamıdır.
   Önbellek dahil girdi sütunu ilk üç sütunu zaten içerir. Tekrarlanan bağlam
   birden çok kez sayılabilir. Çıktı ve akıl yürütme ayrı raporlanır.
   Sayaçlar sağlayıcının OpenCode’a ilettiği değerleri yansıtır. Sıfır reasoning
   sayacı modelin akıl yürütmediğini kanıtlamaz. Bu ölçülerden fatura çıkarılamaz.

Düzeltme turları aynı oturumun içinde bir kez sayılır. TASK-0005 / candidate-03
için ilk kanıttaki 1.301 girdi ve 581 çıktı, kayıt anına kadar olan mesajlarla
eşleşir. Düzeltme dahil değerler 2.848 ve 926’dır. CSV’de bu satır
`before_correction` olarak işaretlidir. Bu koşu dosya değişikliği üretmedi ve
sıfır puan aldı. Düşük token kullanımı tek başına başarılı teslim anlamına gelmez.

## Maliyet hesabı

Her koşunun tahmini maliyeti, düzeltmeler dahil aynı Coding oturumundaki
asistan mesajlarının `data.cost` toplamıdır. Script bu toplamın
`session_v2.cost` ile farkı 0,000000000001 USD veya üzerindeyse durur.
CSV’de `opencode_cost_usd` dokuz ondalık basamakla kaydedilir. Model ve görev
toplamları bu değerlerden hesaplanır. Tablolar altı basamağa yuvarlandığı
için görünen satırların toplamında küçük farklar olabilir.

OpenCode kayıtlarını USD cinsinden tahmin olarak raporluyoruz. Güncel
tarifelerle yeniden fiyatlandırma yapmadık. GitHub Copilot faturasıyla
doğrulanmış bir ödeme tutarı yok. 1.10 puanları maliyeti içermez.

## Yeniden üretme

Repo kökünde Python 3.9+ ve JSON işlevleri olan SQLite ile çalıştır.
SQLite `.backup` ile alınan sabit kopyayı kullan. Yedeği Git dışında tut.
İlk komut yalnızca doğrular. İkinci komut CSV’yi, aşağıdaki toplamları ve beş
görev raporundaki Coding tablolarını günceller. Ham kanıtlar korunur. Ardından `python3 .benchmark/rescore.py` ile puanları doğrula.

```sh
python3 .benchmark/coding_tokens.py ~/Downloads/opencode-backup.db
python3 .benchmark/coding_tokens.py ~/Downloads/opencode-backup.db --write
```

## Beş görevde model toplamları

<!-- totals -->

| Model | Input | Cache read | Cache write | Input incl. cache | Output | Reasoning | Est. cost (USD) |
|---|---:|---:|---:|---:|---:|---:|---:|
| github-copilot/claude-sonnet-5.5 | 94 | 1,350,930 | 104,437 | 1,455,461 | 28,729 | 2,398 | 0.707644 |
| github-copilot/claude-opus-5.5 | 122 | 2,165,298 | 124,809 | 2,290,229 | 37,778 | 3,975 | 1.892653 |
| github-copilot/gpt-5.3-codex | 90,153 | 1,408,896 | 0 | 1,499,049 | 14,126 | 0 | 0.602089 |
| github-copilot/gpt-6.1-terra | 345 | 4,105,039 | 208,026 | 4,313,410 | 36,480 | 9,375 | 0.694904 |
| github-copilot/gemini-4-hydrogen | 485,338 | 6,479,579 | 0 | 6,964,917 | 60,047 | 48,555 | 2.028490 |
| **Tüm koşular** | 576,052 | 15,509,742 | 437,272 | 16,523,066 | 177,160 | 64,303 | 5.925780 |

## Görev ve model bazında tahmini maliyet (USD)

| Model | TASK-0001 | TASK-0002 | TASK-0003 | TASK-0004 | TASK-0005 | Toplam |
|---|---:|---:|---:|---:|---:|---:|
| github-copilot/claude-sonnet-5.5 | 0.040094 | 0.101660 | 0.094676 | 0.159617 | 0.311596 | 0.707644 |
| github-copilot/claude-opus-5.5 | 0.166761 | 0.198583 | 0.240992 | 0.470704 | 0.815612 | 1.892653 |
| github-copilot/gpt-5.3-codex | 0.094572 | 0.115179 | 0.106336 | 0.257167 | 0.028834 | 0.602089 |
| github-copilot/gpt-6.1-terra | 0.100119 | 0.097776 | 0.103048 | 0.219385 | 0.174576 | 0.694904 |
| github-copilot/gemini-4-hydrogen | 0.245710 | 0.248130 | 0.312272 | 0.500970 | 0.721408 | 2.028490 |
| **Tüm koşular** | 0.647256 | 0.761329 | 0.857325 | 1.607844 | 2.052027 | 5.925780 |
