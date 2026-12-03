import { CatalogIndex } from '@/components/CatalogIndex';
import type { LanguageCode } from '@/i18n';
import ActivityList from './ActivityList';

export default async function ActivitiesPage({
  params,
}: {
  params: Promise<{ language: LanguageCode }>;
}) {
  const { language } = await params;
  return (
    <>
      <ActivityList />
      <CatalogIndex kind="activities" language={language} />
    </>
  );
}
