'use client';

import { Observer } from 'mobx-react';
import { Component, type ReactNode } from 'react';

import { I18nContext } from '@/i18n/context';
import { CatalogModel } from '@/lib/CatalogModel';

interface CatalogViewProps<T> {
  load: () => Promise<T[]>;
  children: (model: CatalogModel<T>) => ReactNode;
}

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
    return (
      <Observer>
        {() => {
          if (this.model.status === 'loading')
            return <p role="status">{this.context.t('catalog.loading')}</p>;
          if (this.model.status === 'error')
            return <p role="alert">{this.context.t('recommend.loadFailed')}</p>;
          return this.props.children(this.model);
        }}
      </Observer>
    );
  }
}
