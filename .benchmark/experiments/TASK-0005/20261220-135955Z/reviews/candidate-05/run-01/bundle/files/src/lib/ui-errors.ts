const FIELD_ERRORS: Record<string, string> = {
  name: "Adınız en az 2, en fazla 50 karakter olmalı.",
  firstName: "Adınız en az 2, en fazla 50 karakter olmalı.",
  lastName: "Soyadınız en fazla 50 karakter olmalı ve boş bırakılamaz.",
  username: "Kullanıcı adı 3-30 karakter olmalı; harf, rakam, nokta, alt çizgi veya tire içerebilir.",
  email: "Geçerli bir e-posta adresi girin.",
  password: "Şifrenizi kontrol edin; kayıt için en az 6 karakter gereklidir.",
  title: "Başlık 3 ile 100 karakter arasında olmalı.",
  description: "Açıklama en az 10 karakter olmalı.",
  category: "Geçerli bir kategori seçin.",
  mediaUrls: "En az bir geçerli kapak görseli ekleyin.",
  materials: "En az bir malzeme ekleyin; adını ve miktarını doldurun.",
  tools: "Alet adlarını kontrol edin.",
  steps: "Adım açıklamalarını ve görsel bağlantılarını kontrol edin.",
  estimatedDuration: "Tahmini süre pozitif tam dakika olmalı.",
  difficulty: "Geçerli bir zorluk seviyesi seçin.",
  status: "Geçerli bir proje durumu seçin.",
};

export function getUiError(error: unknown, fallback: string): string {
  if (typeof error === "string") {
    if (error === "Invalid credentials") return "E-posta veya şifre hatalı.";
    if (error === "Email already in use") return "Bu e-posta adresi zaten kullanılıyor.";
    if (error === "Username already in use") return "Bu kullanıcı adı zaten kullanılıyor.";
    if (error === "Username or email already in use") return "Bu kullanıcı adı veya e-posta adresi zaten kullanılıyor.";
    if (error === "Unauthorized") return "Bu işlem için giriş yapmalısınız.";
    if (error === "Forbidden") return "Bu işlem için yetkiniz yok.";
    if (error === "Project changed or no longer exists") return "Proje durumu değişti veya artık mevcut değil. Sayfayı yenileyip tekrar deneyin.";
  }
  if (error && typeof error === "object") {
    for (const field of Object.keys(error)) {
      if (FIELD_ERRORS[field]) return FIELD_ERRORS[field];
    }
  }
  return fallback;
}
