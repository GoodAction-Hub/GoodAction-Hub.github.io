import { CatalogIndex } from '@/components/CatalogIndex';
import type { LanguageCode } from '@/i18n';
import RestaurantList from './RestaurantList';

export default async function RestaurantsPage({
  params,
}: {
  params: Promise<{ language: LanguageCode }>;
}) {
  const { language } = await params;
  return (
    <>
      <RestaurantList />
      <CatalogIndex kind="restaurants" language={language} />
    </>
  );
}
