import type { LanguageCode } from './index';

export const localizedPath = (language: LanguageCode, path: string) => {
  const pathname = `/${language}${path.startsWith('/') ? path : `/${path}`}`;
  return pathname.endsWith('/') ? pathname : `${pathname}/`;
};
