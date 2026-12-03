import { action, observable, runInAction } from 'mobx';

import { parsePage } from './pagination';

export class CatalogModel<T> {
  @observable accessor items: T[] = [];
  @observable accessor search = '';
  @observable accessor status: 'loading' | 'ready' | 'error' = 'loading';
  private active = false;

  constructor(private readonly load: () => Promise<T[]>) {}

  get params() {
    return new URLSearchParams(this.search);
  }

  get pageSize() {
    return Math.min(parsePage(this.params.get('pageSize') ?? undefined), 100);
  }

  page(items: T[]) {
    const pageSize = this.params.has('pageSize') ? this.pageSize : 10;
    const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
    const pageIndex = Math.min(
      parsePage(this.params.get('pageIndex') ?? undefined),
      pageCount,
    );
    return {
      pageSize,
      pageIndex,
      pageCount,
      items: items.slice((pageIndex - 1) * pageSize, pageIndex * pageSize),
    };
  }

  private readonly onNavigate = (event: NavigateEvent) => {
    const current = new URL(window.location.href);
    const destination = new URL(event.destination.url);
    if (
      event.canIntercept &&
      !event.hashChange &&
      !event.downloadRequest &&
      !event.formData &&
      event.navigationType !== 'reload' &&
      current.origin === destination.origin &&
      current.pathname.replace(/\/+$/, '') ===
        destination.pathname.replace(/\/+$/, '')
    ) {
      event.intercept();
    }
  };

  private readonly onEntryChange = action(() => {
    const url = navigation.currentEntry?.url;
    if (url) this.search = new URL(url).search;
  });

  async connect() {
    this.active = true;
    try {
      await import('@virtualstate/navigation/polyfill');
      if (!this.active) return;
      navigation.addEventListener('navigate', this.onNavigate);
      navigation.addEventListener('currententrychange', this.onEntryChange);
      this.onEntryChange();
      const items = await this.load();
      if (this.active) {
        runInAction(() => {
          this.items = items;
          this.status = 'ready';
        });
      }
    } catch (error) {
      console.error('Failed to load catalog or initialize navigation:', error);
      if (this.active) runInAction(() => (this.status = 'error'));
    }
  }

  disconnect() {
    this.active = false;
    if (typeof navigation !== 'undefined') {
      navigation.removeEventListener('navigate', this.onNavigate);
      navigation.removeEventListener('currententrychange', this.onEntryChange);
    }
  }

  navigate(url: string) {
    void navigation.navigate(url).finished?.catch((error: unknown) => {
      console.error('Navigation failed:', error);
    });
  }
}
