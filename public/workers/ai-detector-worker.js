// Isolated Web Worker for client-side AI image classification.
// Runs 100% locally in the user's browser; user images are never transmitted to any server.

import { pipeline, env, RawImage } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1/dist/transformers.min.js';

env.allowLocalModels = false;
env.useBrowserCache = true;

const MODEL_ID = 'onnx-community/ai-image-detect-distilled-ONNX';

let classifierPromise = null;

async function getClassifier(onProgress) {
  if (!classifierPromise) {
    classifierPromise = pipeline('image-classification', MODEL_ID, {
      dtype: 'q8',
      progress_callback: (info) => {
        if (onProgress) onProgress(info);
      },
    }).catch((err) => {
      // Reset cached promise on failure so the user can retry cleanly
      classifierPromise = null;
      throw err;
    });
  }
  return classifierPromise;
}

self.addEventListener('message', async (event) => {
  const { type, requestId, file } = event.data || {};

  if (type !== 'analyze' || !file) return;

  try {
    self.postMessage({
      type: 'status',
      requestId,
      stage: 'loading-model',
      message: 'Loading AI detection model in browser...',
    });

    const classifier = await getClassifier((progressInfo) => {
      self.postMessage({
        type: 'progress',
        requestId,
        status: progressInfo?.status || 'downloading',
        file: progressInfo?.file || '',
        progress: typeof progressInfo?.progress === 'number' ? progressInfo.progress : null,
      });
    });

    self.postMessage({
      type: 'status',
      requestId,
      stage: 'decoding',
      message: 'Decoding image pixels locally...',
    });

    const rawImage = await RawImage.fromBlob(file);

    self.postMessage({
      type: 'status',
      requestId,
      stage: 'inferencing',
      message: 'Running local neural inference...',
    });

    const predictions = await classifier(rawImage, { top_k: 2 });

    self.postMessage({
      type: 'result',
      requestId,
      modelId: MODEL_ID,
      predictions,
    });
  } catch (err) {
    self.postMessage({
      type: 'error',
      requestId,
      message:
        err && err.message
          ? err.message
          : 'Failed to load or run the browser AI detection model.',
    });
  }
});
