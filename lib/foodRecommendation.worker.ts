import {
  env,
  pipeline,
  type FeatureExtractionPipeline,
} from '@huggingface/transformers';

import model from './foodRecommendationModel.json';

interface RecommendationRequest {
  preferences: string;
  documents: string[];
}

let extractor: FeatureExtractionPipeline | undefined;
const documentVectors = new Map<string, number[]>();

self.onmessage = async ({ data }: MessageEvent<RecommendationRequest>) => {
  try {
    env.remoteHost = new URL('/models/', self.location.origin).href;
    env.remotePathTemplate = '{model}/{revision}/';
    if (!env.backends.onnx.wasm)
      throw new Error('ONNX WASM backend is unavailable');
    env.backends.onnx.wasm.wasmPaths = new URL(
      `/models/onnxruntime/${env.version}/`,
      self.location.origin,
    ).href;
    extractor ??= await pipeline<'feature-extraction'>(
      'feature-extraction',
      model.id,
      {
        revision: model.revision,
        dtype: 'q8',
        device: 'wasm',
        use_external_data_format: true,
        progress_callback: (info) => {
          if (info.status === 'progress') {
            const { file, total, progress } = info;
            if (file.endsWith('model_quantized.onnx_data') && total > 0)
              self.postMessage({ type: 'progress', value: progress });
          }
        },
      },
    );

    self.postMessage({ type: 'ranking' });
    const options = { pooling: 'cls', normalize: true } as const;
    const { preferences, documents } = data;
    const query = await extractor(
      `为这个句子生成表示以用于检索相关文章：${preferences}`,
      options,
    );
    const queryVector = Array.from(query.data, Number);
    query.dispose();

    const scores: number[] = [];
    for (const document of documents) {
      let vector = documentVectors.get(document);
      if (!vector) {
        const embedding = await extractor(document, options);
        vector = Array.from(embedding.data, Number);
        embedding.dispose();
        documentVectors.set(document, vector);
      }
      if (vector.length !== queryVector.length) {
        console.error(
          'Local recommendation failed: embedding dimensions do not match',
        );
        self.postMessage({ type: 'error' });
        return;
      }
      scores.push(
        vector.reduce(
          (sum, value, index) => sum + value * queryVector[index],
          0,
        ),
      );
    }

    self.postMessage({ type: 'result', scores });
  } catch (error) {
    console.error('Local recommendation failed:', error);
    self.postMessage({ type: 'error' });
  }
};
