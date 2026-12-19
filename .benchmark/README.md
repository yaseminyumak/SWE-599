# Pilot kayıtlarının Git kapsamı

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
