import {
  pipeline,
  type FeatureExtractionPipeline,
} from '@huggingface/transformers';

interface RecommendationRequest {
  preferences: string;
  documents: string[];
}

let extractor: FeatureExtractionPipeline | undefined;
const documentVectors = new Map<string, number[]>();

self.onmessage = async ({ data }: MessageEvent<RecommendationRequest>) => {
  try {
    extractor ??= await pipeline<'feature-extraction'>(
      'feature-extraction',
      'onnx-community/bge-small-zh-v1.5-ONNX',
      {
        revision: '18e2da99700c49ed48c0a0e3683da39348fbbb36',
        dtype: 'q8',
        device: 'wasm',
        use_external_data_format: true,
        progress_callback: (progress) => {
          if (
            progress.status === 'progress' &&
            progress.file.endsWith('model_quantized.onnx_data') &&
            progress.total > 0
          ) {
            self.postMessage({ type: 'progress', value: progress.progress });
          }
        },
      },
    );

    self.postMessage({ type: 'ranking' });
    const options = { pooling: 'cls', normalize: true } as const;
    const query = await extractor(
      `为这个句子生成表示以用于检索相关文章：${data.preferences}`,
      options,
    );
    const queryVector = Array.from(query.data, Number);
    query.dispose();

    const scores: number[] = [];
    for (const document of data.documents) {
      let vector = documentVectors.get(document);
      if (!vector) {
        const embedding = await extractor(document, options);
        vector = Array.from(embedding.data, Number);
        embedding.dispose();
        documentVectors.set(document, vector);
      }
      if (vector.length !== queryVector.length) {
        throw new Error('Embedding dimensions do not match');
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
