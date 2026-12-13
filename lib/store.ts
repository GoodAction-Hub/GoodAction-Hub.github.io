import { action, observable } from 'mobx';
import { persist, restore } from 'mobx-restful';

import { detectCurrentTimezone } from './timezone';

const STORAGE_KEY = 'favorites-storage';
const STORE_KEY = 'event-settings';

export class EventStore {
  @persist()
  @observable
  accessor savedFavorites: string[] | undefined;

  @persist()
  @observable
  accessor savedTimezone: string | undefined;

  @observable accessor mounted = false;
  restored =
    typeof window === 'undefined' ? undefined : restore(this, STORE_KEY);

  get favorites() {
    return this.mounted ? (this.savedFavorites ?? []) : [];
  }

  get displayTimezone() {
    return this.mounted
      ? (this.savedTimezone ?? 'Asia/Shanghai')
      : 'Asia/Shanghai';
  }

  async initialize() {
    await this.restored;
    if (this.savedFavorites === undefined || this.savedTimezone === undefined) {
      try {
        const value = localStorage.getItem(STORAGE_KEY);
        if (value !== null) this.migrateLegacySettings(JSON.parse(value));
      } catch (error) {
        console.error('Failed to restore legacy event settings:', error);
      }
    }
    this.finishInitialization();
  }

  @action
  private migrateLegacySettings(saved: unknown) {
    const state =
      typeof saved === 'object' && saved !== null && 'state' in saved
        ? saved.state
        : undefined;
    if (
      typeof state !== 'object' ||
      state === null ||
      ('favorites' in state &&
        (!Array.isArray(state.favorites) ||
          !state.favorites.every(
            (value: unknown) => typeof value === 'string',
          ))) ||
      ('displayTimezone' in state && typeof state.displayTimezone !== 'string')
    ) {
      console.error(
        'Failed to restore legacy event settings: invalid stored data',
      );
      return;
    }

    if (
      this.savedFavorites === undefined &&
      'favorites' in state &&
      Array.isArray(state.favorites)
    )
      this.savedFavorites = state.favorites;
    if (
      this.savedTimezone === undefined &&
      'displayTimezone' in state &&
      typeof state.displayTimezone === 'string'
    )
      this.savedTimezone = state.displayTimezone;
  }

  @action
  private finishInitialization() {
    this.mounted = true;
  }

  @action
  toggleFavorite(id: string) {
    this.savedFavorites = this.favorites.includes(id)
      ? this.favorites.filter((favorite) => favorite !== id)
      : [...this.favorites, id];
  }

  @action
  setDisplayTimezone(timezone: string) {
    this.savedTimezone = timezone;
  }

  detectUserTimezone() {
    this.setDisplayTimezone(detectCurrentTimezone());
  }
}

export const eventStore = new EventStore();
