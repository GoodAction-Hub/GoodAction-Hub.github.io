import { CatalogIndex } from '@/components/CatalogIndex';
import type { LanguageCode } from '@/i18n';
import { loadSSRI18n } from '@/i18n/server';
import RestaurantList from './RestaurantList';

export default async function RestaurantsPage({
  params,
}: {
  params: Promise<{ language: LanguageCode }>;
}) {
  const { language } = await params;
  const { t } = await loadSSRI18n(language);
  return (
    <>
      <RestaurantList />
      <CatalogIndex
        language={language}
        kind="restaurants"
        title={t('catalog.index')}
      />
    </>
  );
}
