'use client';

import 'array-unique-proposal';

import { observer } from 'mobx-react';
import Link from 'next/link';
import { type FC, type ReactNode, useContext } from 'react';

import { I18nContext } from '@/i18n/context';
import { localizedPath } from '@/i18n/routing';
import { CatalogView } from '@/components/CatalogView';
import { EventCard } from '@/components/EventCard';
import { FilterBar } from '@/components/FilterBar';
import { GitCodeIcon } from '@/components/icons/GitCodeIcon';
import { GitHubIcon } from '@/components/icons/GitHubIcon';
import { CatalogPager } from '@/components/CatalogPager';
import { fetchActivitiesCatalog } from '@/lib/activities';
import type { CatalogModel } from '@/lib/CatalogModel';
import {
  activityFilters,
  filterEvents,
  flattenEvents,
  type FlatEvent,
} from '@/lib/listingFilters';

const loadEvents = async () => flattenEvents(await fetchActivitiesCatalog());

export default function ActivityList({ fallback }: { fallback: ReactNode }) {
  return (
    <CatalogView load={loadEvents} fallback={fallback}>
      {(model) => <ActivityContent model={model} />}
    </CatalogView>
  );
}

const ActivityContent: FC<{
  model: CatalogModel<FlatEvent>;
}> = observer(({ model }) => {
  const { currentLanguage, t } = useContext(I18nContext);
  const params = model.params;
  const { keywords, selectedCategory, selectedTags, timezone } =
    activityFilters(params);
  const flatEvents = model.items;

  const allTags = flatEvents
    .flatMap(({ item }) => item.tags)
    .uniqueBy()
    .sort((a, b) => a.localeCompare(b, currentLanguage));

  const filteredEvents = filterEvents(flatEvents, params);

  const page = model.page(filteredEvents);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-cyan-50 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-cyan-400/20 to-purple-400/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-pink-300/10 to-cyan-300/10 rounded-full blur-3xl"></div>
      </div>
      <div className="container mx-auto px-4 py-8 relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 bg-clip-text text-transparent mb-4">
            {t('activities_list_text_title')}
          </h1>
          <div className="flex justify-center gap-3 mb-4">
            <Link
              href="https://gitcode.com/Fenju/GoodAction-Hub"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <GitCodeIcon className="w-5 h-5" />
              GitCode
            </Link>
            <Link
              href="https://github.com/FenjuFu/GoodAction-Hub"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <GitHubIcon className="w-5 h-5" />
              GitHub
            </Link>
            <Link
              href="https://github.com/GoodAction-Hub/GoodAction-data/issues/new?template=activity.yml"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg hover:from-green-600 hover:to-teal-600 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              {t('activities_list_text_publish_activity')}
            </Link>
          </div>
          <p className="text-lg text-gray-700 mb-4 font-medium">
            {t('activities_list_text_subtitle')}
          </p>
          <div className="text-sm text-gray-600 space-y-1">
            <p className="bg-white/60 backdrop-blur-sm rounded-lg px-4 py-2 inline-block">
              {t('activities_list_text_timezone_note')}
            </p>
            <p className="text-gray-500 bg-white/40 backdrop-blur-sm rounded-lg px-4 py-2 inline-block">
              {t('activities_list_text_disclaimer')}
            </p>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-white/20 mb-8">
          <FilterBar
            key={model.search}
            keywords={keywords}
            selectedCategory={selectedCategory}
            selectedTags={selectedTags}
            allTags={allTags}
            timezone={timezone}
            navigate={(url) => model.navigate(url)}
          />
        </div>

        <div className="space-y-4">
          {page.items.map(({ item, event }) => (
            <EventCard
              key={`${event.id}`}
              item={item}
              event={event}
              displayTimezone={timezone}
            />
          ))}
        </div>

        {filteredEvents.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              {t('activities_list_text_no_result_title')}
            </h3>
            <p className="text-gray-600 bg-white/60 backdrop-blur-sm rounded-lg px-4 py-2 inline-block">
              {t('activities_list_text_no_result_tip')}
            </p>
          </div>
        )}

        <div className="mt-8 flex justify-center">
          <CatalogPager
            model={model}
            basePath={localizedPath(currentLanguage, '/activities')}
            pageSize={page.pageSize}
            pageIndex={page.pageIndex}
            pageCount={page.pageCount}
          />
        </div>

        <footer className="mt-16 text-center text-gray-600">
          <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-white/20 inline-block">
            <p className="text-sm">{t('activities_list_text_footer')}</p>
          </div>
        </footer>
      </div>
    </div>
  );
});
