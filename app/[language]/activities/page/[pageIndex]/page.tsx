import { CatalogIndex } from '@/components/CatalogIndex';
import type { LanguageCode } from '@/i18n';
import { fetchActivitiesCatalog } from '@/lib/activities';
import { flattenEvents } from '@/lib/listingFilters';
import { CATALOG_PAGE_SIZE } from '@/lib/pagination';
import ActivityList from '../../ActivityList';

export async function generateStaticParams() {
  const { length } = flattenEvents(await fetchActivitiesCatalog());

  return Array.from(
    { length: Math.ceil(length / CATALOG_PAGE_SIZE) - 1 },
    (_, index) => ({ pageIndex: String(index + 2) }),
  );
}

export default async function ActivityPage({
  params,
}: {
  params: Promise<{ language: LanguageCode; pageIndex: string }>;
}) {
  const { language, pageIndex } = await params;

  return (
    <ActivityList
      fallback={
        <CatalogIndex
          kind="activities"
          language={language}
          pageIndex={Number(pageIndex)}
        />
      }
    />
  );
}
