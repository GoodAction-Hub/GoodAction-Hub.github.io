import { CatalogIndex } from '@/components/CatalogIndex';
import type { LanguageCode } from '@/i18n';
import { loadSSRI18n } from '@/i18n/server';
import ActivityList from './ActivityList';

export default async function ActivitiesPage({
  params,
}: {
  params: Promise<{ language: LanguageCode }>;
}) {
  const { language } = await params;
  const { t } = await loadSSRI18n(language);
  return (
    <>
      <ActivityList />
      <CatalogIndex
        language={language}
        kind="activities"
        title={t('catalog.index')}
      />
    </>
  );
}
