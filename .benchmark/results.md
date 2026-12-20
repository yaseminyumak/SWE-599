# Coding karşılaştırması · 1.11

20 Aralık 2026 tarihli geriye dönük hesaplamada görev başarısı 35, kod kalitesi 25, bulgular 15, süre 10, tahmini maliyet 10 ve düzeltmeler 5 puandır. Kullanıcı seçimleri korunur.

## Beş görevde puanlar

| Model | TASK-0001 | TASK-0002 | TASK-0003 | TASK-0004 | TASK-0005 | Ortalama |
|---|---:|---:|---:|---:|---:|---:|
| claude-sonnet-5.5 | 98.89 | 95.74 | 99.00 | 82.00 | 84.60 | **92.05** |
| gpt-6.1-terra | 87.00 | 91.93 | 90.32 | 83.94 | 92.79 | **89.20** |
| claude-opus-5.5 | 85.34 | 88.99 | 90.47 | 77.65 | 79.93 | **84.48** |
| gemini-4-hydrogen | 84.87 | 83.51 | 85.93 | 77.18 | 76.08 | **81.51** |
| gpt-5.3-codex | 93.24 | 86.99 | 88.66 | 70.81 | 0.00 | **67.94** |

## Görev bazında sonuçlar

| Rapor | 1.10 birincisi | 1.11 birincisi | Model (1.11) | Puan | Kullanıcı seçimi |
|---|---|---|---|---:|---|
| [TASK-0001](experiments/TASK-0001/20261220-004745Z/report.md) | candidate-03 | candidate-01 | claude-sonnet-5.5 | 98.89 | candidate-03 |
| [TASK-0002](experiments/TASK-0002/20261220-080331Z/report.md) | candidate-01 | candidate-01 | claude-sonnet-5.5 | 95.74 | candidate-03 |
| [TASK-0003](experiments/TASK-0003/20261220-112506Z/report.md) | candidate-01 | candidate-01 | claude-sonnet-5.5 | 99.00 | candidate-01 |
| [TASK-0004](experiments/TASK-0004/20261220-124329Z/report.md) | candidate-04 | candidate-04 | gpt-6.1-terra | 83.94 | candidate-05 |
| [TASK-0005](experiments/TASK-0005/20261220-135955Z/report.md) | candidate-04 | candidate-04 | gpt-6.1-terra | 92.79 | candidate-04 |

Her görevde süre puanı `10 × en kısa süre / aday süresi`, maliyet puanı `10 × en düşük tahmini maliyet / aday maliyeti` olarak hesaplanır. Düzeltmeler dahildir. Referanslar yalnızca kabul kriterlerini geçen koşular arasından ayrı ayrı seçilir. Toplam, bileşenler yuvarlanmadan hesaplanır. Ortalama beş görev puanını kapsar.

TASK-0005’te candidate-03 kabul kriterlerini geçemedi. Süre ve maliyette referans alınmadı. Sıfır puanı beş görev ortalamasına dahildir. Süre referansı Sonnet (117,222 sn), maliyet referansı Terra (0,17457645 USD) oldu.

[Puanlama kuralları](../docs/benchmark-scorecard.md) · [Maliyet ve tokenlar](coding-tokens.md)

Repo kökünde `python3 .benchmark/rescore.py` ile kayıtlı CSV ve 1.10 verilerini kullanarak doğrula. Veritabanı gerekmez. `--write` sürümlü JSON kayıtlarını ve raporları üretir. Orijinal score.json, result.json ve scorecard.json 1.10’a aittir. 1.11 kayıtları `-v1.11-2026-12-20.json` ile biter.
