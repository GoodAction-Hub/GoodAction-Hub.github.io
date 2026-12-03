import { CatalogIndex } from '@/components/CatalogIndex';
import type { LanguageCode } from '@/i18n';
import TutoringList from './TutoringList';

export default async function TutoringPage({
  params,
}: {
  params: Promise<{ language: LanguageCode }>;
}) {
  const { language } = await params;
  return (
    <>
      <TutoringList />
      <CatalogIndex kind="tutoring" language={language} />
    </>
  );
}
