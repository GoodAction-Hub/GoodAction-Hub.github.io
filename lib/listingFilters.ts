import Fuse from 'fuse.js';
import { DateTime } from 'luxon';

import { transformItem, type ExternalDeadlineItem } from './activities';
import type { BitesRestaurant } from './bitesCatalog';
import type { DeadlineItem, EventData } from './data';
import type { TutoringCourse } from './tutoring';

export interface FlatEvent {
  item: DeadlineItem;
  event: EventData;
  timeRemaining: number;
}

export const ACTIVITY_CATEGORIES = [
  'conference',
  'competition',
  'activity',
] as const;
export type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number];
export const DEFAULT_TIMEZONE = 'Asia/Shanghai';

export function activityFilters(params: URLSearchParams) {
  const category = params.get('category')?.trim().toLowerCase();
  const timezone = params.get('timezone')?.trim();
  return {
    keywords: params.get('keywords')?.trim() ?? '',
    selectedCategory:
      ACTIVITY_CATEGORIES.find((value) => value === category) ?? null,
    selectedTags: [
      ...new Set(
        params
          .getAll('tag')
          .flatMap((value) => value.split(','))
          .map((value) => value.trim())
          .filter(Boolean),
      ),
    ],
    timezone:
      timezone && DateTime.now().setZone(timezone).isValid
        ? timezone
        : DEFAULT_TIMEZONE,
  };
}

export function flattenEvents(data: ExternalDeadlineItem[]): FlatEvent[] {
  const now = DateTime.now().setZone(DEFAULT_TIMEZONE);
  return data.map(transformItem).flatMap((item) =>
    item.events.map((event) => {
      const deadlines = event.timeline.map(({ deadline }) =>
        DateTime.fromISO(deadline, { zone: event.timezone }),
      );
      const upcoming = deadlines
        .filter((deadline) => deadline > now)
        .sort((a, b) => a.toMillis() - b.toMillis());
      const next = upcoming[0] ?? deadlines[deadlines.length - 1];
      return { item, event, timeRemaining: next.toMillis() - now.toMillis() };
    }),
  );
}

export function filterEvents(
  events: FlatEvent[],
  params: URLSearchParams,
  recommend = false,
) {
  const { keywords, selectedCategory, selectedTags } = activityFilters(params);
  let results = recommend
    ? events.slice()
    : events.filter(
        ({ item }) =>
          (!selectedCategory || item.category === selectedCategory) &&
          (!selectedTags.length ||
            selectedTags.some((tag) => item.tags.includes(tag))),
      );
  if (keywords) {
    results = new Fuse(results, {
      keys: recommend
        ? ['item.title', 'item.description', 'item.tags', 'event.place']
        : ['item.title', 'item.tags', 'event.place'],
      threshold: 0.3,
    })
      .search(keywords)
      .map(({ item }) => item);
  }
  return results.sort((a, b) => {
    const aEnded = a.timeRemaining < 0;
    const bEnded = b.timeRemaining < 0;
    return (
      (aEnded === bEnded ? 0 : aEnded ? 1 : -1) ||
      (aEnded
        ? b.timeRemaining - a.timeRemaining
        : a.timeRemaining - b.timeRemaining)
    );
  });
}

export type FilterType =
  'all' | 'hearing' | 'visual' | 'wheelchair' | 'cognitive';
export const FILTER_OPTIONS = [
  'all',
  'hearing',
  'visual',
  'wheelchair',
  'cognitive',
] as const satisfies readonly FilterType[];

export function accessibilityTypes(
  restaurant: Pick<BitesRestaurant, 'accessibility' | 'tags'>,
): FilterType[] {
  const types: FilterType[] = [];
  if (restaurant.accessibility.deafFriendly) types.push('hearing');
  if (restaurant.accessibility.blindFriendly) types.push('visual');
  const text = restaurant.tags.join(' ');
  if (/轮椅|坡道|无障碍通/.test(text)) types.push('wheelchair');
  if (/认知|自闭|学习障碍/.test(text)) types.push('cognitive');
  return types;
}

export function restaurantFilter(params: URLSearchParams): FilterType {
  const filter = params.get('filter')?.trim().toLowerCase();
  return FILTER_OPTIONS.find((value) => value === filter) ?? 'all';
}

export function filterRestaurants(
  restaurants: BitesRestaurant[],
  params: URLSearchParams,
) {
  const filter = restaurantFilter(params);
  const query = params.get('keywords')?.trim().toLowerCase() ?? '';
  return restaurants.filter(
    (restaurant) =>
      (filter === 'all' || accessibilityTypes(restaurant).includes(filter)) &&
      (!query ||
        [
          restaurant.name,
          restaurant.address,
          restaurant.city,
          restaurant.description,
          ...restaurant.tags,
        ].some((value) => value.toLowerCase().includes(query))),
  );
}

export function filterCourses(
  courses: TutoringCourse[],
  params: URLSearchParams,
) {
  const tag = params.get('tag')?.trim() ?? '';
  const query = params.get('keywords')?.trim().toLowerCase() ?? '';
  return courses.filter(
    (course) =>
      (!tag || course.tags.includes(tag)) &&
      (!query ||
        [
          course.title,
          course.summary,
          course.instructor ?? '',
          ...course.tags,
        ].some((value) => value.toLowerCase().includes(query))),
  );
}
