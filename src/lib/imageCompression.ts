const MAX_FALLBACK_DATA_URL_LENGTH = 250_000;

/**
 * Compresses an image File into a compact JPEG data URL for offline/fallback
 * persistence when Firebase Storage is unavailable. Returns null outside the browser
 * or if the compressed payload exceeds safe Firestore limits.
 */
export async function compressImageToDataUrl(
  file: File,
  maxWidth = 800,
  quality = 0.72
): Promise<string | null> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return null;
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("No se pudo leer la imagen."));
      image.src = objectUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.drawImage(img, 0, 0, width, height);
    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    return dataUrl.length <= MAX_FALLBACK_DATA_URL_LENGTH ? dataUrl : null;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
