export function createFoodRecommendationWorker() {
  return new Worker(
    new URL('./foodRecommendation.worker.ts', import.meta.url),
    {
      type: 'module',
    },
  );
}
