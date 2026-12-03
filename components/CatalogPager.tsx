'use client';

import { useContext } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { I18nContext } from '@/i18n/context';
import type { CatalogModel } from '@/lib/CatalogModel';

export function CatalogPager<T>({
  model,
  pageSize,
  pageIndex,
  pageCount,
}: {
  model: CatalogModel<T>;
  pageSize: number;
  pageIndex: number;
  pageCount: number;
}) {
  const { t } = useContext(I18nContext);
  const params = model.params;
  const preserved = [...params.entries()].filter(
    ([name]) => name !== 'pageSize' && name !== 'pageIndex',
  );
  const pageHref = (index: number) => {
    const query = new URLSearchParams(preserved);
    query.set('pageSize', String(pageSize));
    query.set('pageIndex', String(index));
    return `?${query}`;
  };

  return (
    <form
      key={model.search}
      method="get"
      className="m-0 flex flex-wrap items-center gap-2"
    >
      {preserved.map(([name, value], index) => (
        <input
          key={`${name}-${index}`}
          type="hidden"
          name={name}
          value={value}
        />
      ))}
      <Input
        className="w-20"
        type="number"
        name="pageSize"
        aria-label={t('catalog.pageSize')}
        defaultValue={pageSize}
        min={1}
        max={100}
        required
      />
      <span className="text-sm text-muted-foreground">×</span>
      <Input
        className="w-20"
        type="number"
        name="pageIndex"
        aria-label={t('catalog.pageIndex')}
        defaultValue={pageIndex}
        min={1}
        max={pageCount}
        required
      />
      <Button type="submit" variant="outline" size="sm">
        {t('catalog.apply')}
      </Button>
      <nav className="flex items-center gap-1">
        {pageIndex > 2 && (
          <Button variant="outline" size="sm" asChild>
            <a href={pageHref(1)}>1</a>
          </Button>
        )}
        {pageIndex > 3 && <span aria-hidden="true">…</span>}
        {pageIndex > 1 && (
          <Button variant="outline" size="sm" asChild>
            <a
              href={pageHref(pageIndex - 1)}
              aria-label={t('catalog.previous')}
            >
              {pageIndex - 1}
            </a>
          </Button>
        )}
        <Button variant="default" size="sm" disabled>
          {pageIndex}
        </Button>
        {pageIndex < pageCount && (
          <Button variant="outline" size="sm" asChild>
            <a href={pageHref(pageIndex + 1)} aria-label={t('catalog.next')}>
              {pageIndex + 1}
            </a>
          </Button>
        )}
        {pageCount - pageIndex > 2 && <span aria-hidden="true">…</span>}
        {pageCount - pageIndex > 1 && (
          <Button variant="outline" size="sm" asChild>
            <a href={pageHref(pageCount)}>{pageCount}</a>
          </Button>
        )}
      </nav>
    </form>
  );
}
