'use client';

import { observer } from 'mobx-react';
import { type FC, useContext } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { I18nContext } from '@/i18n/context';
import type { CatalogModel } from '@/lib/CatalogModel';

interface CatalogPagerProps {
  model: Pick<CatalogModel<never>, 'params' | 'search'>;
  basePath: string;
  pageSize: number;
  pageIndex: number;
  pageCount: number;
}

export const CatalogPager: FC<CatalogPagerProps> = observer(
  ({ model, basePath, pageSize, pageIndex, pageCount }) => {
    const { t } = useContext(I18nContext);
    const params = model.params;
    const preserved = [...params.entries()].filter(
      ([name]) => name !== 'pageIndex',
    );
    const pageHref = (index: number) => {
      const query = new URLSearchParams(preserved);
      const path = index === 1 ? basePath : `${basePath}page/${index}/`;
      const search = query.toString();
      return search ? `${path}?${search}` : path;
    };

    return (
      <form
        method="get"
        className="m-0 flex flex-wrap items-center gap-2"
        key={model.search}
      >
        {preserved.map(([name, value], index) => (
          <input
            type="hidden"
            key={`${name}-${index}`}
            name={name}
            value={value}
          />
        ))}
        <Input
          className="w-20"
          type="number"
          name="pageSize"
          min={1}
          max={100}
          required
          aria-label={t('catalog.pageSize')}
          defaultValue={pageSize}
        />
        <span className="text-sm text-muted-foreground">×</span>
        <Input
          className="w-20"
          type="number"
          name="pageIndex"
          min={1}
          required
          aria-label={t('catalog.pageIndex')}
          defaultValue={pageIndex}
          max={pageCount}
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
  },
);
