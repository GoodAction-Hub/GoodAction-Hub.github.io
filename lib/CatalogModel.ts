import { action, observable } from 'mobx';

import { CATALOG_PAGE_SIZE, parsePage } from './pagination';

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
    const pageSize = this.params.has('pageSize')
      ? this.pageSize
      : CATALOG_PAGE_SIZE;
    const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
    const pathPageIndex =
      typeof window === 'undefined'
        ? undefined
        : window.location.pathname.match(/\/page\/(\d+)\/?$/)?.[1];
    const pageIndex = Math.min(
      parsePage(this.params.get('pageIndex') ?? pathPageIndex),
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

  private readonly onEntryChange = () => {
    const url = navigation.currentEntry?.url;
    if (url) this.setSearch(new URL(url).search);
  };

  @action
  private setSearch(search: string) {
    this.search = search;
  }

  @action
  private setItems(items: T[]) {
    this.items = items;
    this.status = 'ready';
  }

  @action
  private setError() {
    this.status = 'error';
  }

  async connect() {
    this.active = true;
    try {
      await import('@virtualstate/navigation/polyfill');
      if (!this.active) return;
      navigation.addEventListener('navigate', this.onNavigate);
      navigation.addEventListener('currententrychange', this.onEntryChange);
      this.onEntryChange();
      const items = await this.load();
      if (this.active) this.setItems(items);
    } catch (error) {
      console.error('Failed to load catalog or initialize navigation:', error);
      if (this.active) this.setError();
    }
  }

  disconnect() {
    this.active = false;
    if (typeof navigation !== 'undefined') {
      navigation.removeEventListener('navigate', this.onNavigate);
      navigation.removeEventListener('currententrychange', this.onEntryChange);
    }
  }

  async navigate(url: string) {
    try {
      await navigation.navigate(url).finished;
    } catch (error) {
      console.error('Navigation failed:', error);
    }
  }
}
