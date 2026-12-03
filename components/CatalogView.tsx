'use client';

import { observer } from 'mobx-react';
import { Component, type ReactNode } from 'react';

import { I18nContext } from '@/i18n/context';
import { CatalogModel } from '@/lib/CatalogModel';

interface CatalogViewProps<T> {
  load: () => Promise<T[]>;
  fallback?: ReactNode;
  children: (model: CatalogModel<T>) => ReactNode;
}

@observer
export class CatalogView<T> extends Component<CatalogViewProps<T>> {
  static contextType = I18nContext;
  declare context: React.ContextType<typeof I18nContext>;
  private readonly model = new CatalogModel(this.props.load);

  componentDidMount() {
    void this.model.connect();
  }

  componentWillUnmount() {
    this.model.disconnect();
  }

  render() {
    const { t } = this.context,
      { children, fallback } = this.props,
      { status } = this.model;

    return status === 'loading' ? (
      <>
        {fallback}
        <p role="status">{t('catalog.loading')}</p>
      </>
    ) : status === 'error' ? (
      <>
        {fallback}
        <p role="alert">{t('recommend.loadFailed')}</p>
      </>
    ) : (
      children(this.model)
    );
  }
}
