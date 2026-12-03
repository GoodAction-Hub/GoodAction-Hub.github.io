'use client';

import { ArrowRight, MapPin } from 'lucide-react';
import Link from 'next/link';
import { observer } from 'mobx-react';
import { useContext } from 'react';

import { I18nContext } from '@/i18n/context';
import type { LanguageCode } from '@/i18n';
import { localizedPath } from '@/i18n/routing';
import { FoodAIDialog } from '@/components/FoodAIDialog';
import { CatalogView } from '@/components/CatalogView';
import { CatalogPager } from '@/components/CatalogPager';
import { fetchBitesCatalog, type BitesRestaurant } from '@/lib/bitesCatalog';
import type { CatalogModel } from '@/lib/CatalogModel';
import {
  accessibilityTypes,
  FILTER_OPTIONS,
  filterRestaurants,
  restaurantFilter,
  type FilterType,
} from '@/lib/listingFilters';
import styles from './page.module.css';

function buildFilterHref(
  language: LanguageCode,
  nextFilter: FilterType,
  keywords: string,
) {
  const params = new URLSearchParams();

  if (keywords) params.set('keywords', keywords);
  if (nextFilter !== 'all') params.set('filter', nextFilter);

  const path = localizedPath(language, '/restaurants');
  return params + '' ? `${path}?${params}` : path;
}

const loadRestaurants = fetchBitesCatalog;

export default function RestaurantList() {
  return (
    <CatalogView load={loadRestaurants}>
      {(model) => <ObservedRestaurantContent model={model} />}
    </CatalogView>
  );
}

function RestaurantContent({
  model,
}: {
  model: CatalogModel<BitesRestaurant>;
}) {
  const { currentLanguage: language, t } = useContext(I18nContext);
  const keywords = model.params.get('keywords')?.trim() ?? '';
  const filter = restaurantFilter(model.params);
  const restaurants = model.items;

  const filteredRestaurants = filterRestaurants(restaurants, model.params);

  const page = model.page(filteredRestaurants);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-cyan-50 relative overflow-hidden">
      <div className="container mx-auto px-4 py-8 relative z-10">
        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-white/20">
          <header className={styles.header}>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 bg-clip-text text-transparent mb-3">
              🌟 {t('restaurants_list_text_title')}
            </h1>
            <p className={styles.subtitle}>
              {t('restaurants_list_text_subtitle')}
            </p>
            <div className="mt-4 flex justify-center">
              <a
                href="https://github.com/GoodAction-Hub/GoodAction-data/issues/new?template=restaurant.yml"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg hover:from-green-600 hover:to-teal-600 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 text-sm font-medium"
              >
                {t('restaurants_list_text_publish_restaurant')}
              </a>
            </div>
          </header>

          <form
            key={model.search}
            action={localizedPath(language, '/restaurants')}
            method="get"
            className="mb-4"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                name="keywords"
                defaultValue={keywords}
                placeholder={t('restaurants_list_text_search_placeholder')}
                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-400 text-sm"
              />
              {filter !== 'all' && (
                <input type="hidden" name="filter" value={filter} />
              )}
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-medium"
              >
                {t('restaurants_list_text_search_button')}
              </button>
            </div>
          </form>

          <div className={styles.filterSection}>
            {FILTER_OPTIONS.map((item) => (
              <a
                key={item}
                href={buildFilterHref(language, item, keywords)}
                className={`${styles.filterBtn} ${filter === item ? styles.filterBtnActive : ''}`}
              >
                {t(`restaurants_list_text_filters_${item}`)}
              </a>
            ))}
          </div>

          <div className={styles.restaurantsGrid}>
            {page.items.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                {t('restaurants_list_text_no_results')}
              </div>
            ) : (
              page.items.map((restaurant) => {
                const types = accessibilityTypes(restaurant);
                const { address, name } = restaurant;
                const markerUrl = `https://uri.amap.com/marker?${new URLSearchParams({ address, name })}`;

                return (
                  <div
                    className={styles.restaurantCard}
                    key={restaurant.id}
                    data-accessibility={types.join(',')}
                  >
                    <div className={styles.cardHeader}>
                      <h2 className={styles.restaurantName}>
                        {restaurant.name}
                      </h2>
                      <div className={styles.accessibilityTags}>
                        {restaurant.accessibility.deafFriendly && (
                          <span className={styles.tag}>
                            <span className={styles.icon}>👂</span>
                            {t('restaurants_list_text_tags_hearing')}
                          </span>
                        )}
                        {restaurant.accessibility.blindFriendly && (
                          <span className={styles.tag}>
                            <span className={styles.icon}>👁️</span>
                            {t('restaurants_list_text_tags_visual')}
                          </span>
                        )}
                        {types.includes('wheelchair') && (
                          <span className={styles.tag}>
                            <span className={styles.icon}>♿</span>
                            {t('restaurants_list_text_tags_wheelchair')}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className={styles.cardBody}>
                      <p className={styles.description}>
                        {restaurant.description}
                      </p>
                      {restaurant.tags.length > 0 && (
                        <div className={styles.features}>
                          <h3 className={styles.featuresTitle}>
                            {t('restaurants_list_text_labels_features')}
                          </h3>
                          <ul className={styles.featuresList}>
                            {restaurant.tags.map((tag, i) => (
                              <li key={i}>{tag}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {restaurant.food && restaurant.food.length > 0 && (
                        <div className={styles.infoItem}>
                          <span className={styles.infoLabel}>
                            {t('restaurants_list_text_labels_food')}
                          </span>
                          <span>
                            {restaurant.food.map((f) => f.name).join('、')}
                          </span>
                        </div>
                      )}
                      <div className={styles.infoSection}>
                        <div className={styles.infoItem}>
                          <span className={styles.infoLabel}>
                            {t('restaurants_list_text_labels_address')}
                          </span>
                          <span>{restaurant.address}</span>
                          <a
                            aria-label={t(
                              'restaurants_list_text_labels_navigate',
                            )}
                            className="ml-2 px-3 py-1 rounded-md text-white bg-gradient-to-r from-pink-600 via-pink-500 to-purple-600 hover:brightness-110 text-xs align-middle transition-all duration-200 flex items-center gap-1 shadow-sm hover:shadow-md"
                            href={markerUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <MapPin className="h-3 w-3" />
                            {t('restaurants_list_text_labels_navigate')}
                          </a>
                        </div>
                      </div>
                      <div className={styles.detailButtonWrap}>
                        <Link
                          href={localizedPath(
                            language,
                            `/restaurants/${restaurant.id}`,
                          )}
                          className={styles.detailButton}
                          title={t('restaurants_list_text_view_details_title')}
                        >
                          <span>{t('restaurants_list_text_view_details')}</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-8 flex justify-center">
            <CatalogPager
              model={model}
              pageSize={page.pageSize}
              pageIndex={page.pageIndex}
              pageCount={page.pageCount}
            />
          </div>

          <div className={styles.aboutSection}>
            <div className={styles.aboutHeader}>
              <span className={styles.aboutIcon} aria-hidden="true">
                🍽️
              </span>
              <h2 className={styles.aboutTitle}>
                {t('restaurants_list_text_about_title')}
              </h2>
            </div>
            <div className={styles.aboutContent}>
              <p>{t('restaurants_list_text_about_p1')}</p>
              <p>{t('restaurants_list_text_about_p2')}</p>
            </div>
          </div>
        </div>
      </div>
      <FoodAIDialog catalog={restaurants} />
    </div>
  );
}

const ObservedRestaurantContent = observer(RestaurantContent);
