'use client';

import { observer } from 'mobx-react';
import { useContext } from 'react';

import { EventCard } from '@/components/EventCard';
import { CatalogView } from '@/components/CatalogView';
import { I18nContext } from '@/i18n/context';
import { fetchActivitiesCatalog } from '@/lib/activities';
import type { CatalogModel } from '@/lib/CatalogModel';
import {
  filterEvents,
  flattenEvents,
  type FlatEvent,
} from '@/lib/listingFilters';

const loadEvents = async () => flattenEvents(await fetchActivitiesCatalog());

export default function RecommendList() {
  return (
    <CatalogView load={loadEvents}>
      {(model) => <ObservedRecommendContent model={model} />}
    </CatalogView>
  );
}

function RecommendContent({ model }: { model: CatalogModel<FlatEvent> }) {
  const { t } = useContext(I18nContext);
  const recommendations = filterEvents(model.items, model.params, true);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 bg-[url('/bg.jpg')] bg-cover bg-center bg-no-repeat">
      <div className="container mx-auto px-4 py-8">
        <div className="bg-transparent space-y-4">
          {recommendations.map(({ item, event }) => (
            <EventCard key={`${event.id}`} item={item} event={event} />
          ))}
        </div>

        {recommendations.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              {t('events.notFound')}
            </h3>
            <p className="text-slate-600">{t('events.hint')}</p>
          </div>
        )}
      </div>
    </div>
  );
}

const ObservedRecommendContent = observer(RecommendContent);
