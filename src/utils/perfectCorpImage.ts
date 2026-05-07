import { Platform, Image } from 'react-native';
import * as ImageManipulator from 'expo-image-manipulator';

/** API: each side must be strictly under 1920px (`error_exceed_max_image_size` otherwise). */
export const PERFECT_CORP_MAX_IMAGE_EDGE = 1919;

/** API: makeup-vto requires each side > 320px (`error_below_min_image_size` otherwise). */
export const PERFECT_CORP_MIN_IMAGE_EDGE = 321;

function base64ToJpegBlob(base64: string): Blob {
  const byteChars = atob(base64);
  const byteNums = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNums[i] = byteChars.charCodeAt(i);
  }
  return new Blob([byteNums], { type: 'image/jpeg' });
}

/** Guess MIME from raw base64 file header (picker strips the data: prefix in app state). */
function inferDataUriFromBase64(base64: string): string {
  try {
    const bin = atob(base64.slice(0, 32));
    if (bin.startsWith('\xff\xd8')) return `data:image/jpeg;base64,${base64}`;
    if (bin.startsWith('\x89PNG\r\n\x1a\n')) return `data:image/png;base64,${base64}`;
    if (bin.startsWith('RIFF') && bin.length >= 12 && bin.slice(8, 12) === 'WEBP')
      return `data:image/webp;base64,${base64}`;
  } catch {
    /* ignore */
  }
  return `data:image/jpeg;base64,${base64}`;
}

function resizeJpegBlobWeb(
  base64: string,
  _imageUri: string | null | undefined,
  maxEdge: number,
): Promise<Blob> {
  if (typeof document === 'undefined') {
    return Promise.resolve(base64ToJpegBlob(base64));
  }

  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      if (!w || !h) {
        reject(new Error('Image has no dimensions'));
        return;
      }
      const scale = Math.min(maxEdge / w, maxEdge / h, 1);
      if (scale >= 1) {
        resolve(base64ToJpegBlob(base64));
        return;
      }
      const tw = Math.max(1, Math.floor(w * scale));
      const th = Math.max(1, Math.floor(h * scale));
      const canvas = document.createElement('canvas');
      canvas.width = tw;
      canvas.height = th;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0, tw, th);
      canvas.toBlob(
        (b) => {
          if (b) resolve(b);
          else reject(new Error('JPEG encode failed'));
        },
        'image/jpeg',
        0.88,
      );
    };
    img.onerror = () => reject(new Error('Image decode failed'));
    img.src = inferDataUriFromBase64(base64);
  });
}

async function resizeJpegBlobNative(
  base64: string,
  imageUri: string | null | undefined,
  maxEdge: number,
): Promise<Blob> {
  const dataUri = inferDataUriFromBase64(base64);
  const source = imageUri || dataUri;

  const { width: iw, height: ih } = await new Promise<{ width: number; height: number }>(
    (resolve, reject) => {
      Image.getSize(
        source,
        (width, height) => resolve({ width, height }),
        reject,
      );
    },
  );

  const scale = Math.min(maxEdge / iw, maxEdge / ih, 1);
  if (scale >= 1) {
    return base64ToJpegBlob(base64);
  }

  const newW = Math.max(1, Math.floor(iw * scale));
  const result = await ImageManipulator.manipulateAsync(
    source,
    [{ resize: { width: newW } }],
    { compress: 0.88, format: ImageManipulator.SaveFormat.JPEG },
  );

  const res = await fetch(result.uri);
  return res.blob();
}

/** Get pixel dimensions of a blob by loading it as an image. Web only. */
export async function getBlobDimensions(blob: Blob): Promise<{ width: number; height: number }> {
  if (typeof document === 'undefined') {
    return { width: 0, height: 0 };
  }
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.src = URL.createObjectURL(blob);
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(img.src);
      reject(new Error('Failed to load blob for dimension check'));
    };
  });
}

/**
 * Ensures JPEG dimensions are under Perfect Corp's 1920×1920 limit before upload / VTO.
 */
export async function prepareJpegBlobForPerfectCorp(
  base64: string,
  imageUri?: string | null,
): Promise<{ blob: Blob; byteLength: number }> {
  const blob =
    Platform.OS === 'web'
      ? await resizeJpegBlobWeb(base64, imageUri, PERFECT_CORP_MAX_IMAGE_EDGE)
      : await resizeJpegBlobNative(base64, imageUri, PERFECT_CORP_MAX_IMAGE_EDGE);

  if (__DEV__ && typeof document !== 'undefined') {
    try {
      const dims = await getBlobDimensions(blob);
      const { width: w, height: h } = dims;
      if (w > PERFECT_CORP_MAX_IMAGE_EDGE || h > PERFECT_CORP_MAX_IMAGE_EDGE) {
        console.warn(
          `[PerfectCorp] Resized image (${w}x${h}) exceeds ${PERFECT_CORP_MAX_IMAGE_EDGE}px limit`,
        );
      }
      if (w < PERFECT_CORP_MIN_IMAGE_EDGE || h < PERFECT_CORP_MIN_IMAGE_EDGE) {
        console.warn(
          `[PerfectCorp] Resized image (${w}x${h}) below ${PERFECT_CORP_MIN_IMAGE_EDGE}px minimum`,
        );
      }
    } catch {
      /* dev-only validation, never throw to caller */
    }
  }

  return { blob, byteLength: blob.size };
}
