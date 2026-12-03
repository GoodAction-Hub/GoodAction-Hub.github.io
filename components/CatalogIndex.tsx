import { localizedPath } from '@/i18n/routing';
import type { LanguageCode } from '@/i18n';
import { fetchActivitiesCatalog, transformItem } from '@/lib/activities';
import { fetchBitesCatalog } from '@/lib/bitesCatalog';
import { fetchTutoringCatalog } from '@/lib/tutoring';

type CatalogKind = 'activities' | 'restaurants' | 'tutoring';

export async function CatalogIndex({
  language,
  kind,
  title,
}: {
  language: LanguageCode;
  kind: CatalogKind;
  title: string;
}) {
  const entries =
    kind === 'activities'
      ? (await fetchActivitiesCatalog()).flatMap((raw) => {
          const item = transformItem(raw);
          return item.events.map((event) => ({
            id: event.id,
            title: item.title,
            description: item.description,
            extra: [event.date, event.place].filter(Boolean).join(' · '),
          }));
        })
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
            extra: item.instructor ?? '',
          }));

  return (
    <details className="container mx-auto px-4 py-4">
      <summary>{title}</summary>
      <ul>
        {entries.map((entry) => (
          <li key={entry.id}>
            <article>
              <h2>
                <a
                  href={localizedPath(
                    language,
                    `/${kind}/${encodeURIComponent(entry.id)}`,
                  )}
                >
                  {entry.title}
                </a>
              </h2>
              <p>{entry.description}</p>
              {entry.extra && <p>{entry.extra}</p>}
            </article>
          </li>
        ))}
      </ul>
    </details>
  );
}
