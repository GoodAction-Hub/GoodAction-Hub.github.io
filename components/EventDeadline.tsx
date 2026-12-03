'use client';

import { DateTime } from 'luxon';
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

export class EventDeadline extends Component<EventDeadlineProps> {
  static contextType = I18nContext;
  declare context: React.ContextType<typeof I18nContext>;
  state = { now: this.props.initialTime };
  private timer?: ReturnType<typeof setInterval>;

  componentDidMount() {
    this.setState({ now: Date.now() });
    this.timer = setInterval(() => this.setState({ now: Date.now() }), 30_000);
  }

  componentWillUnmount() {
    clearInterval(this.timer);
  }

  private get upcoming() {
    const { event } = this.props;
    return event.timeline
      .map((item, index) => ({
        index,
        time: DateTime.fromISO(item.deadline, {
          zone: event.timezone,
        }).toMillis(),
      }))
      .filter(({ time }) => time > this.state.now)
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
