'use client';

import { Search } from 'lucide-react';
import { observer } from 'mobx-react';
import { type FC, useContext, useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { I18nContext } from '@/i18n/context';
import type { LanguageCode } from '@/i18n';
import { localizedPath } from '@/i18n/routing';
import { TimezoneSelector } from './TimezoneSelector';

const DEFAULT_TIMEZONE = 'Asia/Shanghai';

const ACTIVITY_CATEGORIES = ['conference', 'competition', 'activity'] as const;

type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number];

interface FilterBarProps {
  keywords: string;
  selectedCategory: ActivityCategory | null;
  selectedTags: string[];
  allTags: string[];
  timezone: string;
  navigate: (url: string) => void;
}

type FilterBarState = {
  language: LanguageCode;
  keywords?: string;
  category?: ActivityCategory | null;
  tags?: string[];
  timezone?: string;
};

const buildHref = ({
  language,
  keywords,
  category,
  tags = [],
  timezone,
}: FilterBarState) => {
  const params = new URLSearchParams();

  if (keywords) params.set('keywords', keywords);
  if (category) params.set('category', category);
  for (const tag of tags) params.append('tag', tag);
  if (timezone && timezone !== DEFAULT_TIMEZONE)
    params.set('timezone', timezone);

  const query = params.toString();

  const path = localizedPath(language, '/activities');
  return query ? `${path}?${query}` : path;
};

const toggleTag = (selectedTags: string[], tag: string) =>
  selectedTags.includes(tag)
    ? selectedTags.filter((value) => value !== tag)
    : [...selectedTags, tag];

interface TagFilterProps {
  tag: string;
  language: LanguageCode;
  keywords: string;
  selectedCategory: ActivityCategory | null;
  selectedTags: string[];
  timezone: string;
}

const TagFilter: FC<TagFilterProps> = ({
  tag,
  language,
  keywords,
  selectedCategory,
  selectedTags,
  timezone,
}) => {
  const active = selectedTags.includes(tag);

  return (
    <a
      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
        active
          ? 'bg-purple-100 border-purple-300 text-purple-700'
          : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
      }`}
      href={buildHref({
        language,
        keywords,
        category: selectedCategory,
        tags: toggleTag(selectedTags, tag),
        timezone,
      })}
    >
      {tag}
    </a>
  );
};

export const FilterBar: FC<FilterBarProps> = observer(
  ({
    keywords,
    selectedCategory,
    selectedTags,
    allTags,
    timezone,
    navigate,
  }) => {
    const { currentLanguage, t } = useContext(I18nContext);
    const [selectedTimezone, setSelectedTimezone] = useState(timezone);

    useEffect(() => setSelectedTimezone(timezone), [timezone]);

    return (
      <div className="space-y-5">
        <form
          className="space-y-4"
          method="get"
          action={localizedPath(currentLanguage, '/activities')}
        >
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-xl blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative bg-white rounded-xl shadow-lg border-2 border-gray-200 hover:border-blue-400 focus-within:border-blue-500 transition-all duration-300 hover:shadow-xl focus-within:shadow-2xl">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 w-6 h-6 group-hover:text-blue-500 group-focus-within:text-blue-600 transition-colors duration-300" />
              <Input
                className="pl-14 pr-6 py-3 sm:py-4 text-base sm:text-xl md:text-2xl font-medium bg-transparent border-0 rounded-xl placeholder:text-base sm:placeholder:text-xl md:placeholder:text-2xl placeholder:text-gray-400 focus:ring-0 focus:outline-none h-12 sm:h-14 md:h-16 text-gray-800"
                type="search"
                name="keywords"
                placeholder={t('activities_list_text_search_placeholder')}
                defaultValue={keywords}
              />
              {selectedCategory && (
                <input type="hidden" name="category" value={selectedCategory} />
              )}
              {selectedTags.map((tag) => (
                <input key={tag} type="hidden" name="tag" value={tag} />
              ))}
              {selectedTimezone !== DEFAULT_TIMEZONE && (
                <input type="hidden" name="timezone" value={selectedTimezone} />
              )}
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-50/50 to-purple-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" className="rounded-xl">
                {t('activities_list_text_search_button')}
              </Button>
              <Button variant="outline" className="rounded-xl" asChild>
                <a
                  href={buildHref({
                    language: currentLanguage,
                    timezone: selectedTimezone,
                  })}
                >
                  {t('activities_list_text_filter_reset')}
                </a>
              </Button>
            </div>

            <TimezoneSelector
              timezone={selectedTimezone}
              onChange={(nextTimezone) => {
                setSelectedTimezone(nextTimezone);
                navigate(
                  buildHref({
                    language: currentLanguage,
                    keywords,
                    category: selectedCategory,
                    tags: selectedTags,
                    timezone: nextTimezone,
                  }),
                );
              }}
            />
          </div>
        </form>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-700">
            {t('activities_list_text_filter_category')}
          </h2>
          <div className="flex flex-wrap gap-2">
            <a
              href={buildHref({
                language: currentLanguage,
                keywords,
                tags: selectedTags,
                timezone: selectedTimezone,
              })}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                !selectedCategory
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {t('activities_list_text_filter_all')}
            </a>
            {ACTIVITY_CATEGORIES.map((category) => (
              <a
                key={category}
                href={buildHref({
                  language: currentLanguage,
                  keywords,
                  category: selectedCategory === category ? null : category,
                  tags: selectedTags,
                  timezone: selectedTimezone,
                })}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {t(`activities_detail_text_category_${category}`)}
              </a>
            ))}
          </div>
        </div>

        {allTags.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-700">
              {t('activities_list_text_filter_tags')}
            </h2>
            <div className="flex flex-wrap gap-2 max-h-36 overflow-auto pr-1">
              {allTags.map((tag) => (
                <TagFilter
                  key={tag}
                  tag={tag}
                  language={currentLanguage}
                  keywords={keywords}
                  selectedCategory={selectedCategory}
                  selectedTags={selectedTags}
                  timezone={selectedTimezone}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  },
);
