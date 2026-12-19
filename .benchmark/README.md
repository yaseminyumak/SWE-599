# Pilot kayıtlarının Git kapsamı

## Güncel izolasyon ve çağrı hazırlığı

Yeni pilot ve benchmark koşularında beş ayrı çalışma alanı, her birinde ayrı
SQLite veritabanı ve `uploads` klasörü kullanılmalıdır. Alanlar aynı onaylı
seed/fixture ile hazırlanır; çalışan veritabanı ve uploads okunmaz, kopyalanmaz
ve değiştirilmez. Docker konteyneri ve credential broker isteğe bağlıdır.
Konteyner, mount/sentinel kanıtı veya fixture hash karşılaştırması readiness
önkoşulu değildir. Etiketler nötr tutulur ve run branch biçimi
`benchmark/<TASK-ID>/<candidate-id>/<run-id>` olarak kullanılır.

Her Coding modeli ayrı yapılandırmada açıkça atanır; etkili yapılandırma
`opencode debug agents` ile kontrol edilir. Hesap erişimi ve gerçek
Host-child model seçimi ayrı preflight oturumlarında doğrulanır; parent/child
session ID'leri ve gözlenen model kaydedilir. Credential değerleri prompt,
source, log veya export içine konmaz; transcript ve loglar paylaşılmadan önce
incelenir ve sırlar ayıklanır. Ayrıntılar için
[güncel benchmark protokolüne](../docs/benchmark-protocol.md) bakın.

Sonar için ortak yapılandırma her adayın dondurulmuş commit'ine ayrı uygulanır;
her görev/adayı/koşu için ayrı proje anahtarı kullanılır. Önceden kaydedilmiş
sonuçlar değiştirilmez; sonraki taramalar ayrı kanıttır.

Gelecek koşularda her adayın Sonar sonucu
`ran_clean`, `ran_with_findings`, `failed_to_start`, `unreachable`,
`timed_out` veya `not_run` değerlerinden biriyle yazılır. Yalnızca tarama
ve tamamlanmış issue sonuçları doğrulanmışsa ran_clean/ran_with_findings
kullanılır. Diğer durumlarda finding ve Sonar düşümü
`evidence_unavailable`; birleşik `quality_score` ve finding puanı `unknown`
kalır. Ham log/hata ve rapor referansı kaydedilir.

Yeni koşularda her `runs/<candidate>/<run>/result.json` kaydı şu alanları
zorunlu tutar: `candidate_id`, `model_id`, `parent_session_id`,
`child_session_id`, `started_at`, `ended_at`, `start_ts`, `end_ts`,
`duration_s`, `duration_source`, `timing_boundary_uncertainty_s`,
`timing_evidence_scope`, `iterations`, `commit_hash`, `lint`, `build`, `test`,
`sonar`, `sonar_status`, `quality_score`, `findings` ve `total_score`.
Başlangıç ve bitiş zamanları Harness tarafından otomatik alınmalıdır;
model/alt-ajan özetindeki süre kullanılmaz. Taslak runner, Coding başlangıcını
adayın erişebildiği bir eşleşme sinyaliyle kendi saatinde kaydeder; sinyalin
değiştirilebilir olduğu ve ölçülen sınır belirsizliği raporlanır.
Zaman damgası veya timer doğrulanamazsa
`duration_s` ve `total_score` `null` bırakılır ve `duration_source` tek satır
neden içerir.

Bu arşivdeki pilot, deney, prompt ve sonuç kayıtları kendi dönemlerindeki
yöntemleri ve kanıtları anlatır; güncel readiness kuralı değildir ve geriye
dönük olarak yeniden yazılmamalıdır. Mevcut kayıtlardaki fixture/config
hash'leri, yapıldıkları koşularda alınmış gözlemlerdir; yeni koşular için hash
karşılaştırması şartı oluşturmaz. Yeni veya devam eden koşularda yukarıdaki
kural ve güncel protokol geçerlidir.

Bu dizindeki Git kayıtları, yerel `.benchmark` arşivinin tamamı değildir.
[Güncel pilot puan raporu](pilot/comment-counter/20261206-135851Z/scorecard-run-03-20261206-relative-time.md),
karar ve koşu kayıtları, kör Quality sonuçları, bağımsız kontrol özetleri ve
[pilot model eşleştirmesi](pilot/comment-counter/20261206-135851Z/model-mapping-run-03.json)
seçilerek eklenmiştir. Eşleştirme yalnızca tamamlanmış pilot içindir.

Ham oturum ve servis kayıtları, veritabanları, incelenmemiş snapshot'lar ve
bazı ortam bilgileri Git'e eklenmemiştir. Kayıtların içindeki bazı ham kanıt
referansları yalnızca yerel arşivde bulunur; Git'teki kayıtlar tam bir kanıt
arşivi değildir.

Bazı eski görev ve karar kayıtları pilot sonrasında düzenlenmiştir; bunlar
orijinal kayıtların birebir kopyası değildir. Önceden kaydedilmiş hash'ler
orijinal içeriklere aittir ve düzenlenmiş dosyalarla eşleşmeyebilir.

`.gitignore` bu dosya gruplarını ayrı ayrı dışlar. Yeni kayıtlar eklenmeden
önce içerikleri ve gizli bilgi riski ayrıca incelenmelidir. Pilot
eşleştirmesi, yeni görevlerin kör inceleme paketlerine dahil edilmemelidir.

[TASK-0001 hazırlık kaydı](tasks/TASK-0001-preparation.json), 19 Aralık
2026 itibarıyla dondurulmuş manifesti ve çalıştırma öncesi açık kalan
preflight'ları kaydeder; eski gözlemleri tarihleriyle korur.
