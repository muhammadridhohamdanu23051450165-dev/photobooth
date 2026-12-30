import { FilesetResolver, ImageSegmenter } from '@mediapipe/tasks-vision';

let visionFilesetPromise = null;
let imageSegmenterPromise = null;
let videoSegmenterPromise = null;

// Cache segmented alpha canvases by image src so re-renders (frame/sticker/export) are instant
const imageMaskCache = new Map();

function getAssetUrls() {
  const base = import.meta.env.BASE_URL || './';
  const baseUrl = new URL(base, window.location.href);
  return {
    wasmUrl: new URL('mediapipe/wasm', baseUrl).href,
    modelUrl: new URL('mediapipe/selfie_segmenter.tflite', baseUrl).href,
  };
}

async function getVisionFileset() {
  if (!visionFilesetPromise) {
    const { wasmUrl } = getAssetUrls();
    visionFilesetPromise = FilesetResolver.forVisionTasks(wasmUrl);
  }
  return visionFilesetPromise;
}

export async function getImageSegmenter() {
  if (!imageSegmenterPromise) {
    imageSegmenterPromise = (async () => {
      const vision = await getVisionFileset();
      const { modelUrl } = getAssetUrls();
      return ImageSegmenter.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: modelUrl,
          delegate: 'GPU',
        },
        runningMode: 'IMAGE',
        outputCategoryMask: false,
        outputConfidenceMasks: true,
      }).catch(() =>
        // Fallback to CPU delegate if WebGL/GPU delegate is unavailable
        ImageSegmenter.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: modelUrl,
            delegate: 'CPU',
          },
          runningMode: 'IMAGE',
          outputCategoryMask: false,
          outputConfidenceMasks: true,
        })
      );
    })();
  }
  return imageSegmenterPromise;
}

export async function getVideoSegmenter() {
  if (!videoSegmenterPromise) {
    videoSegmenterPromise = (async () => {
      const vision = await getVisionFileset();
      const { modelUrl } = getAssetUrls();
      return ImageSegmenter.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: modelUrl,
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        outputCategoryMask: false,
        outputConfidenceMasks: true,
      }).catch(() =>
        ImageSegmenter.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: modelUrl,
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          outputCategoryMask: false,
          outputConfidenceMasks: true,
        })
      );
    })();
  }
  return videoSegmenterPromise;
}

/**
 * Extracts the person confidence Float32Array from an ImageSegmenterResult.
 * selfie_segmenter outputs 1 mask ('selfie'), while multi-class models output [background, person].
 */
export function extractPersonMask(result) {
  const masks = result?.confidenceMasks;
  if (!masks || masks.length === 0) return null;
  const maskObj = masks.length >= 2 ? masks[1] : masks[0];
  return {
    data: maskObj.getAsFloat32Array(),
    width: maskObj.width,
    height: maskObj.height,
  };
}

/**
 * Writes a smoothed alpha mask into a reusable canvas (zero-allocation when reusing imageDataRef).
 */
export function writeAlphaMaskToCanvas(canvas, floatData, maskW, maskH, imageDataRef = null) {
  if (canvas.width !== maskW || canvas.height !== maskH) {
    canvas.width = maskW;
    canvas.height = maskH;
    if (imageDataRef) imageDataRef.current = null;
  }
  const ctx = canvas.getContext('2d');
  let imgData = imageDataRef?.current;
  if (!imgData) {
    imgData = ctx.createImageData(maskW, maskH);
    if (imageDataRef) imageDataRef.current = imgData;
  }
  const out = imgData.data;
  const len = maskW * maskH;

  for (let i = 0; i < len; i++) {
    const p = floatData[i];
    // Smoothstep threshold to remove room background noise while keeping soft hair edges
    const t = p <= 0.26 ? 0 : p >= 0.7 ? 1 : (p - 0.26) / 0.44;
    const smooth = t * t * (3 - 2 * t);
    const idx = i * 4;
    out[idx] = 255;
    out[idx + 1] = 255;
    out[idx + 2] = 255;
    out[idx + 3] = Math.round(smooth * 255);
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

/**
 * Computes and caches a person alpha mask canvas for an HTMLImageElement.
 */
export async function getCachedPersonMask(img, cacheKey) {
  const key = cacheKey || img.src;
  if (key && imageMaskCache.has(key)) {
    return imageMaskCache.get(key);
  }
  try {
    const segmenter = await getImageSegmenter();
    const result = segmenter.segment(img);
    try {
      const extracted = extractPersonMask(result);
      if (!extracted) return null;
      const maskCanvas = document.createElement('canvas');
      writeAlphaMaskToCanvas(maskCanvas, extracted.data, extracted.width, extracted.height);
      if (key) {
        // Keep cache bounded
        if (imageMaskCache.size > 40) {
          const firstKey = imageMaskCache.keys().next().value;
          imageMaskCache.delete(firstKey);
        }
        imageMaskCache.set(key, maskCanvas);
      }
      return maskCanvas;
    } finally {
      result.close();
    }
  } catch (err) {
    console.warn('Segmentasi gambar gagal, memakai foto asli:', err);
    return null;
  }
}
