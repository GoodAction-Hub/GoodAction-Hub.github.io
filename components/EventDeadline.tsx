'use client';

import { DateTime } from 'luxon';
import { action, observable } from 'mobx';
import { observer } from 'mobx-react';
import { Component } from 'react';

import { Badge } from '@/components/ui/badge';
import { I18nContext } from '@/i18n/context';
import type { EventData } from '@/lib/data';
import { TimelineItem } from './TimelineItem';

interface EventDeadlineProps {
  event: EventData;
  initialTime: number;
  variant: 'badge' | 'timeline';
}

@observer
export class EventDeadline extends Component<EventDeadlineProps> {
  static contextType = I18nContext;
  declare context: React.ContextType<typeof I18nContext>;

  @observable
  accessor now = this.props.initialTime;

  private timer?: ReturnType<typeof setInterval>;

  componentDidMount() {
    this.setNow();
    this.timer = setInterval(this.setNow, 30_000);
  }

  componentWillUnmount() {
    clearInterval(this.timer);
  }

  @action
  setNow = (time = Date.now()) => (this.now = time);

  private get upcoming() {
    const { event } = this.props;

    return event.timeline
      .map((item, index) => ({
        index,
        time: DateTime.fromISO(item.deadline, {
          zone: event.timezone,
        }).toMillis(),
      }))
      .filter(({ time }) => time > this.now)
      .sort((a, b) => a.time - b.time);
  }

  render() {
    const { event, variant } = this.props;
    const upcoming = this.upcoming;
    const ended = upcoming.length === 0;

    if (variant === 'badge')
      return ended ? (
        <Badge variant="secondary" className="text-xs">
          {this.context.t('activities_detail_text_ended')}
        </Badge>
      ) : null;

    return event.timeline.map((item, index) => (
      <TimelineItem
        key={index}
        event={item}
        timezone={event.timezone}
        isEnded={ended}
        isActive={upcoming[0]?.index === index}
        isUpcoming={upcoming.slice(1).some((entry) => entry.index === index)}
        totalEvents={event.timeline.length}
        index={index}
      />
    ));
  }
}
