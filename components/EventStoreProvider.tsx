'use client';

import { Component, type PropsWithChildren } from 'react';

import { eventStore } from '@/lib/store';

export class EventStoreProvider extends Component<PropsWithChildren> {
  componentDidMount() {
    void eventStore.initialize();
  }

  render() {
    return this.props.children;
  }
}
