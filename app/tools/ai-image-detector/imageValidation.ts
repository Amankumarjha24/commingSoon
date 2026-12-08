export type SupportedImageFormat = 'JPEG' | 'PNG' | 'WebP';

export interface ValidatedImageInfo {
  format: SupportedImageFormat;
  mimeType: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB browser memory safeguard
export const MAX_IMAGE_DIMENSION = 8192; // 8K edge limit to prevent decoding OOM on mobile

/**
 * Inspects binary magic bytes instead of trusting file extension or browser MIME guess.
 */
export async function detectImageSignature(
  file: File
): Promise<{ format: SupportedImageFormat; mimeType: string } | null> {
  if (file.size < 12) return null;

  const headerBuffer = await file.slice(0, 16).arrayBuffer();
  const bytes = new Uint8Array(headerBuffer);

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { format: 'JPEG', mimeType: 'image/jpeg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { format: 'PNG', mimeType: 'image/png' };
  }

  // WebP: "RIFF" (0..3) + "WEBP" (8..11)
  const isRiff =
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
  const isWebp =
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
  if (isRiff && isWebp) {
    return { format: 'WebP', mimeType: 'image/webp' };
  }

  return null;
}

/**
 * Decodes image header via HTMLImageElement / ObjectURL to verify the file is not corrupted
 * and satisfies safe dimension limits. Always revokes temporary ObjectURL when done.
 */
export async function validateImageFile(file: File): Promise<ValidatedImageInfo> {
  if (!file || file.size === 0) {
    throw new Error('The selected file is empty (0 bytes). Please choose a valid image.');
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error(
      `File size (${(file.size / (1024 * 1024)).toFixed(1)} MB) exceeds the 25 MB in-browser processing limit.`
    );
  }

  const signature = await detectImageSignature(file);
  if (!signature) {
    throw new Error(
      'Unsupported or invalid file signature. Please upload a valid JPEG, JPG, PNG, or WebP image.'
    );
  }

  const probeUrl = URL.createObjectURL(file);
  try {
    const dimensions = await new Promise<{ width: number; height: number }>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        if (!img.naturalWidth || !img.naturalHeight) {
          reject(new Error('Image has zero dimensions and cannot be analyzed.'));
          return;
        }
        resolve({ width: img.naturalWidth, height: img.naturalHeight });
      };
      img.onerror = () => {
        reject(new Error('The image appears to be corrupted or unreadable by your browser.'));
      };
      img.src = probeUrl;
    });

    if (dimensions.width > MAX_IMAGE_DIMENSION || dimensions.height > MAX_IMAGE_DIMENSION) {
      throw new Error(
        `Image resolution (${dimensions.width}×${dimensions.height}) exceeds the ${MAX_IMAGE_DIMENSION}px browser dimension limit. Please resize it first.`
      );
    }

    return {
      format: signature.format,
      mimeType: signature.mimeType,
      width: dimensions.width,
      height: dimensions.height,
      sizeBytes: file.size,
    };
  } finally {
    URL.revokeObjectURL(probeUrl);
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
