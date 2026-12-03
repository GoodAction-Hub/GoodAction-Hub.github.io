import { CatalogIndex } from '@/components/CatalogIndex';
import type { LanguageCode } from '@/i18n';
import RecommendList from './RecommendList';

export default async function RecommendPage({
  params,
}: {
  params: Promise<{ language: LanguageCode }>;
}) {
  const { language } = await params;
  return (
    <>
      <RecommendList />
      <CatalogIndex kind="activities" language={language} />
    </>
  );
}
