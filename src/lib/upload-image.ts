import { UPLOAD_URL_PATTERN } from "@/lib/uploads";

export class ImageUploadError extends Error {}

export async function uploadImage(file: File): Promise<string> {
  let response: Response;
  try {
    response = await fetch("/api/uploads", {
      method: "POST",
      headers: { "Content-Type": file.type },
      body: file,
    });
  } catch (error) {
    console.error("Image upload request failed", error);
    throw new ImageUploadError("Görsel yüklenemedi. Bağlantını kontrol edip tekrar dene.");
  }
  if (!response.ok) {
    if (response.status === 401) throw new ImageUploadError("Görsel yüklemek için giriş yapmalısın.");
    if (response.status === 413) throw new ImageUploadError("Her görsel en fazla 10 MB olabilir.");
    if (response.status === 400 || response.status === 415) {
      throw new ImageUploadError("Görsel geçersiz. JPEG, PNG veya WebP dosyası seç.");
    }
    console.error("Image upload failed", response.status);
    throw new ImageUploadError("Görsel yüklenemedi. Lütfen tekrar dene.");
  }
  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || !("url" in data) ||
      typeof data.url !== "string" || !UPLOAD_URL_PATTERN.test(data.url)) {
    throw new ImageUploadError("Görsel yükleme yanıtı geçersiz. Lütfen tekrar dene.");
  }
  return data.url;
}
