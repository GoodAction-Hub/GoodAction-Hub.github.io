import { filterEvents, flattenEvents } from '@/lib/listingFilters';
import { fetchActivitiesCatalog } from '@/lib/activities';
import { fetchBitesCatalog } from '@/lib/bitesCatalog';
import { fetchTutoringCatalog } from '@/lib/tutoring';
import { localizedPath } from '@/i18n/routing';
import { loadSSRI18n } from '@/i18n/server';
import type { LanguageCode } from '@/i18n';
import { CATALOG_PAGE_SIZE } from '@/lib/pagination';

type CatalogKind = 'activities' | 'restaurants' | 'tutoring';

interface CatalogEntry {
  id: string;
  title: string;
  description: string;
  extra?: string;
}

const titleKeys = {
  activities: 'activities_list_text_title',
  restaurants: 'restaurants_list_text_title',
  tutoring: 'tutoring_list_text_title',
} as const;

const subtitleKeys = {
  activities: 'activities_list_text_subtitle',
  restaurants: 'restaurants_list_text_subtitle',
  tutoring: 'tutoring_list_text_subtitle',
} as const;

const loadEntries = async (kind: CatalogKind): Promise<CatalogEntry[]> =>
  kind === 'activities'
    ? filterEvents(
        flattenEvents(await fetchActivitiesCatalog()),
        new URLSearchParams(),
      ).map(({ item, event }) => ({
        id: event.id,
        title: item.title,
        description: item.description,
        extra: [event.date, event.place].filter(Boolean).join(' · '),
      }))
    : kind === 'restaurants'
      ? (await fetchBitesCatalog()).map((item) => ({
          id: item.id,
          title: item.name,
          description: item.description,
          extra: item.address,
        }))
      : (await fetchTutoringCatalog()).map((item) => ({
          id: item.slug,
          title: item.title,
          description: item.summary,
          extra: item.instructor,
        }));

export async function CatalogIndex({
  language,
  kind,
  pageIndex = 1,
}: {
  language: LanguageCode;
  kind: CatalogKind;
  pageIndex?: number;
}) {
  const [entries, { t }] = await Promise.all([
    loadEntries(kind),
    loadSSRI18n(language),
  ]);
  const pageCount = Math.max(1, Math.ceil(entries.length / CATALOG_PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, pageIndex), pageCount);
  const pageEntries = entries.slice(
    (currentPage - 1) * CATALOG_PAGE_SIZE,
    currentPage * CATALOG_PAGE_SIZE,
  );
  const pagePath = (index: number) =>
    localizedPath(
      language,
      index === 1 ? `/${kind}` : `/${kind}/page/${index}`,
    );

  return (
    <section
      className="container mx-auto max-w-5xl px-4 py-8"
      data-catalog-index={kind}
      aria-labelledby={`${kind}-catalog-title`}
    >
      <header className="mb-6">
        <h1
          id={`${kind}-catalog-title`}
          className="text-3xl font-bold text-slate-900"
        >
          {t(titleKeys[kind])}
        </h1>
        <p className="mt-2 text-slate-600">{t(subtitleKeys[kind])}</p>
      </header>

      <ol className="grid gap-4">
        {pageEntries.map((entry) => (
          <li key={entry.id}>
            <article className="rounded-xl border bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold">
                <a
                  className="text-purple-700 hover:underline"
                  href={localizedPath(
                    language,
                    `/${kind}/${encodeURIComponent(entry.id)}`,
                  )}
                >
                  {entry.title}
                </a>
              </h2>
              {entry.extra && (
                <p className="mt-1 text-sm text-slate-600">{entry.extra}</p>
              )}
              <p className="mt-2 text-slate-700">{entry.description}</p>
            </article>
          </li>
        ))}
      </ol>

      <nav
        className="mt-6 flex flex-wrap items-center justify-center gap-2"
        aria-label={t('catalog.pageIndex')}
      >
        {currentPage > 1 && (
          <a
            className="rounded border px-3 py-1"
            href={pagePath(currentPage - 1)}
          >
            {t('catalog.previous')}
          </a>
        )}
        {Array.from({ length: pageCount }, (_, index) => index + 1).map(
          (index) => (
            <a
              key={index}
              className={`rounded border px-3 py-1 ${
                index === currentPage ? 'bg-purple-700 text-white' : ''
              }`}
              href={pagePath(index)}
              aria-current={index === currentPage ? 'page' : undefined}
            >
              {index}
            </a>
          ),
        )}
        {currentPage < pageCount && (
          <a
            className="rounded border px-3 py-1"
            href={pagePath(currentPage + 1)}
          >
            {t('catalog.next')}
          </a>
        )}
      </nav>
    </section>
  );
}
