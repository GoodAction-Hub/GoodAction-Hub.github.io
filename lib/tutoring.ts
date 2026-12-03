export interface TutoringMediaRef {
  title: string;
  url: string;
}

export interface ExternalTutoringCourse {
  slug: string;
  title: string;
  instructor?: string;
  stage?: string;
  duration_min?: number;
  tags?: string[];
  summary?: string;
  cover?: string;
  body?: string;
  videos?: TutoringMediaRef[];
  audios?: TutoringMediaRef[];
  attachments?: TutoringMediaRef[];
}

export interface TutoringCourse {
  slug: string;
  title: string;
  instructor?: string;
  stage?: string;
  durationMin?: number;
  tags: string[];
  summary: string;
  cover?: string;
  bodyUrl?: string;
  videos: TutoringMediaRef[];
  audios: TutoringMediaRef[];
  attachments: TutoringMediaRef[];
}

const DATA_REPO_RAW_BASE =
  'https://raw.githubusercontent.com/GoodAction-Hub/GoodAction-data/main/data/';

const DATA_REPO_PAGES_BASE =
  'https://goodaction-hub.github.io/GoodAction-data/';

const isAbsolute = (url: string) => /^https?:\/\//i.test(url);

// Markdown 走 raw（Jekyll 不会处理）；二进制资源走 Pages（CDN 更快）
const resolveMarkdown = (path?: string) =>
  path ? (isAbsolute(path) ? path : DATA_REPO_RAW_BASE + path) : undefined;

const resolveAsset = (path?: string) =>
  path ? (isAbsolute(path) ? path : DATA_REPO_PAGES_BASE + path) : undefined;

const resolveMedia = (media?: TutoringMediaRef[]): TutoringMediaRef[] =>
  (media ?? []).map((m) => ({
    title: m.title,
    url: resolveAsset(m.url) ?? m.url,
  }));

export const transformCourse = (c: ExternalTutoringCourse): TutoringCourse => ({
  slug: c.slug,
  title: c.title,
  instructor: c.instructor,
  stage: c.stage,
  durationMin: c.duration_min,
  tags: c.tags ?? [],
  summary: c.summary ?? '',
  cover: resolveAsset(c.cover),
  bodyUrl: resolveMarkdown(c.body),
  videos: resolveMedia(c.videos),
  audios: resolveMedia(c.audios),
  attachments: resolveMedia(c.attachments),
});

export async function fetchTutoringCatalog(): Promise<TutoringCourse[]> {
  const data = (await import('../generated/tutoring.json'))
    .default as ExternalTutoringCourse[];
  return data.map(transformCourse);
}

export async function fetchTutoringBody(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok)
    throw new Error(`Failed to fetch tutoring body: HTTP ${res.status}`);
  return res.text();
}
