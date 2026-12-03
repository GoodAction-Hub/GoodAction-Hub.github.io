'use client';

import { ChevronDownIcon } from '@radix-ui/react-icons';
import * as Select from '@radix-ui/react-select';
import { Globe } from 'lucide-react';
import { observer } from 'mobx-react';
import { useContext } from 'react';

import { LanguageName, type LanguageCode } from '@/i18n';
import { I18nContext } from '@/i18n/context';

export const SwitchLanguage = observer(() => {
  const i18n = useContext(I18nContext);
  const { currentLanguage } = i18n;

  const handleChange = (value: LanguageCode) => {
    const pathname = window.location.pathname.replace(/^\/[^/]+/, `/${value}`);
    // ViNext's static client router retains the previous language layout.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(
      `${pathname}${window.location.search}${window.location.hash}`,
    );
  };

  return (
    <Select.Root
      value={currentLanguage}
      onValueChange={(value) => handleChange(value as LanguageCode)}
    >
      <Select.Trigger
        className="inline-flex items-center justify-between rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary transition min-w-[120px]"
        aria-label={i18n.t('ui.language')}
      >
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-slate-700" aria-hidden="true" />
          <Select.Value placeholder={LanguageName[currentLanguage]} />
        </div>
        <Select.Icon>
          <ChevronDownIcon className="ml-2 h-4 w-4" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content className="rounded-lg border border-slate-200 bg-white shadow-lg z-50">
          <Select.Viewport className="p-1">
            {Object.entries(LanguageName).map(([language, label]) => (
              <Select.Item
                className="relative flex cursor-pointer select-none items-center rounded-md px-3 py-2 text-sm text-slate-900 outline-none hover:bg-slate-100 data-[state=checked]:bg-primary/10"
                key={language}
                value={language}
              >
                <Select.ItemText>{label}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
});
