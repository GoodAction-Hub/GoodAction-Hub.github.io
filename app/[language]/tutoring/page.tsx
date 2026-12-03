import { CatalogIndex } from '@/components/CatalogIndex';
import type { LanguageCode } from '@/i18n';
import { loadSSRI18n } from '@/i18n/server';
import TutoringList from './TutoringList';

export default async function TutoringPage({
  params,
}: {
  params: Promise<{ language: LanguageCode }>;
}) {
  const { language } = await params;
  const { t } = await loadSSRI18n(language);
  return (
    <>
      <TutoringList />
      <CatalogIndex
        language={language}
        kind="tutoring"
        title={t('catalog.index')}
      />
    </>
  );
}
