import { action, observable } from 'mobx';

import { filterBitesCatalog, type BitesRestaurant } from './bitesCatalog';

type Status = 'idle' | 'loading' | 'ranking';
type Notice = 'empty' | 'fallback' | 'unranked' | null;
type WorkerMessage =
  | { type: 'progress'; value: number }
  | { type: 'ranking' }
  | { type: 'result'; scores: number[] }
  | { type: 'error' };

export class FoodRecommendationModel {
  @observable accessor open = false;
  @observable accessor location = '';
  @observable accessor preferences = '';
  @observable accessor deafFriendly = false;
  @observable accessor blindFriendly = false;
  @observable accessor status: Status = 'idle';
  @observable accessor progress: number | null = null;
  @observable accessor notice: Notice = null;
  @observable accessor results: BitesRestaurant[] = [];

  private worker?: Worker;
  private generation = 0;

  @action
  setLocation(location: string) {
    this.location = location;
  }

  @action
  setPreferences(preferences: string) {
    this.preferences = preferences;
  }

  @action
  setAccessibility(kind: 'deafFriendly' | 'blindFriendly', value: boolean) {
    this[kind] = value;
  }

  @action
  setOpen(open: boolean) {
    this.open = open;
    if (!open) this.cancel();
  }

  @action
  cancel() {
    this.generation++;
    this.worker?.terminate();
    this.worker = undefined;
    this.status = 'idle';
    this.progress = null;
  }

  @action
  private fallback(
    error: unknown,
    candidates: BitesRestaurant[],
    worker?: Worker,
  ) {
    console.error('Local recommendation worker failed:', error);
    worker?.terminate();
    if (this.worker === worker) this.worker = undefined;
    this.status = 'idle';
    this.progress = null;
    this.results = candidates.slice(0, 5);
    this.notice = 'fallback';
  }

  @action
  private handleMessage(
    { data }: MessageEvent<WorkerMessage>,
    worker: Worker,
    candidates: BitesRestaurant[],
  ) {
    if (data.type === 'progress') {
      this.progress = Math.round(data.value);
    } else if (data.type === 'ranking') {
      this.status = 'ranking';
    } else if (data.type === 'result') {
      if (
        data.scores.length !== candidates.length ||
        data.scores.some((score) => !Number.isFinite(score))
      ) {
        this.fallback(
          new Error('Invalid recommendation scores'),
          candidates,
          worker,
        );
        return;
      }
      this.results = candidates
        .map((restaurant, index) => ({
          restaurant,
          score: data.scores[index],
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
        .map(({ restaurant }) => restaurant);
      this.status = 'idle';
      this.progress = null;
    } else {
      this.fallback(
        new Error('Model loading or inference failed'),
        candidates,
        worker,
      );
    }
  }

  @action
  async submit(catalog: BitesRestaurant[]) {
    if (this.status !== 'idle' || !this.location.trim()) return;

    this.notice = null;
    this.results = [];
    const candidates = filterBitesCatalog(catalog, this.location, {
      deafFriendly: this.deafFriendly,
      blindFriendly: this.blindFriendly,
    });

    if (!candidates.length) {
      this.notice = 'empty';
      return;
    }
    if (!this.preferences.trim()) {
      this.results = candidates.slice(0, 5);
      this.notice = 'unranked';
      return;
    }

    this.status = 'loading';
    this.progress = null;
    const generation = ++this.generation;
    if (import.meta.env.SSR) {
      this.fallback(
        new Error('Worker is only available in the browser'),
        candidates,
      );
      return;
    }
    try {
      if (!this.worker) {
        const { createFoodRecommendationWorker } =
          await import('./createFoodRecommendationWorker');
        if (generation !== this.generation) return;
        this.worker = createFoodRecommendationWorker();
      }
      const worker = this.worker;
      worker.onerror = ({ message }) =>
        this.fallback(message, candidates, worker);
      worker.onmessageerror = (event) =>
        this.fallback(event, candidates, worker);
      worker.onmessage = (event) =>
        this.handleMessage(event, worker, candidates);
      worker.postMessage({
        preferences: this.preferences.trim(),
        documents: candidates.map((restaurant) =>
          [
            restaurant.name,
            restaurant.description,
            ...restaurant.tags,
            ...(restaurant.food?.map((food) => food.name) ?? []),
            ...(restaurant.social_values ?? []),
          ].join(' '),
        ),
      });
    } catch (error) {
      if (generation !== this.generation) return;
      this.fallback(error, candidates, this.worker);
    }
  }
}
