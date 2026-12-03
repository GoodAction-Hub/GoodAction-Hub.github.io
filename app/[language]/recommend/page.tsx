import { CatalogIndex } from '@/components/CatalogIndex';
import type { LanguageCode } from '@/i18n';
import { loadSSRI18n } from '@/i18n/server';
import RecommendList from './RecommendList';

export default async function RecommendPage({
  params,
}: {
  params: Promise<{ language: LanguageCode }>;
}) {
  const { language } = await params;
  const { t } = await loadSSRI18n(language);
  return (
    <>
      <RecommendList />
      <CatalogIndex
        language={language}
        kind="activities"
        title={t('catalog.index')}
      />
    </>
  );
}
