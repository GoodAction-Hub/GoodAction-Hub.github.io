import { CatalogIndex } from '@/components/CatalogIndex';
import type { LanguageCode } from '@/i18n';
import { fetchBitesCatalog } from '@/lib/bitesCatalog';
import { CATALOG_PAGE_SIZE } from '@/lib/pagination';
import RestaurantList from '../../RestaurantList';

export async function generateStaticParams() {
  const { length } = await fetchBitesCatalog();

  return Array.from(
    { length: Math.ceil(length / CATALOG_PAGE_SIZE) - 1 },
    (_, index) => ({ pageIndex: String(index + 2) }),
  );
}

export default async function RestaurantPage({
  params,
}: {
  params: Promise<{ language: LanguageCode; pageIndex: string }>;
}) {
  const { language, pageIndex } = await params;

  return (
    <RestaurantList
      fallback={
        <CatalogIndex
          kind="restaurants"
          language={language}
          pageIndex={Number(pageIndex)}
        />
      }
    />
  );
}
