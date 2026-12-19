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

`.gitignore` bu dosya gruplarını ayrı ayrı dışlar. Yeni kayıtlar eklenmeden
önce içerikleri ve gizli bilgi riski ayrıca incelenmelidir. Pilot
eşleştirmesi, yeni görevlerin kör inceleme paketlerine dahil edilmemelidir.

[TASK-0001 hazırlık kaydı](tasks/TASK-0001-preparation.json), 19 Aralık
2026 itibarıyla güncellenmiş bir taslaktır; eski gözlemleri tarihleriyle
korur. Önceki bütçe kayıtları tarihsel kanıttır ve güncel yönergelerin yerine
geçmez. Yeni bir koşudan önce manifest ve hash'ler yeniden doğrulanmalı ve
gerekli onaylar alınmalıdır.
