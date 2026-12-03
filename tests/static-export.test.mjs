import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';

import model from '../lib/foodRecommendationModel.json' with { type: 'json' };
import packageInfo from '../node_modules/@huggingface/transformers/package.json' with { type: 'json' };

const root = join('dist', 'client');
const languages = ['zh-CN', 'zh-TW', 'en-US'];
const readCatalog = async (name) => {
  const { default: catalog } = await import(
    new URL(`../generated/${name}.json`, import.meta.url),
    { with: { type: 'json' } }
  );
  return catalog;
};

test('exports the installed recommendation model and runtime', async () => {
  const paths = [
    ...Object.keys(model.files).map((file) =>
      join('models', model.id, model.revision, file),
    ),
    ...[
      'ort-wasm-simd-threaded.jsep.mjs',
      'ort-wasm-simd-threaded.jsep.wasm',
    ].map((file) => join('models', 'onnxruntime', packageInfo.version, file)),
  ];
  for (const path of paths)
    assert.deepEqual(
      await readFile(join(root, path)),
      await readFile(join('public', path)),
    );
});

const catalogs = [
  [
    'activities',
    'activities',
    (data) => data.flatMap(({ events }) => events.map(({ id }) => id)),
  ],
  ['restaurants', 'restaurants', (data) => data.map(({ id }) => id)],
  ['tutoring', 'tutoring', (data) => data.map(({ slug }) => slug)],
];

for (const [kind, catalog, getIds] of catalogs)
  test(`${kind} exports visible paginated catalog pages in every language`, async () => {
    const data = await readCatalog(catalog);
    const ids = getIds(data);
    const pageCount = Math.ceil(ids.length / 10);

    for (const language of languages) {
      const exportedIds = [];

      for (let pageIndex = 1; pageIndex <= pageCount; pageIndex++) {
        const directory = join(
          root,
          language,
          kind,
          ...(pageIndex === 1 ? [] : ['page', String(pageIndex)]),
        );
        const html = await readFile(join(directory, 'index.html'), 'utf8');
        assert.match(html, new RegExp(`<html\\b[^>]*lang="${language}"`));

        const index = html.match(
          /<section\b(?=[^>]*\bdata-catalog-index=)[^>]*>[\s\S]*?<\/section>/,
        )?.[0];
        assert.ok(
          index,
          `${language}/${kind}/${pageIndex} is missing its index`,
        );
        assert.doesNotMatch(index, /\shidden(?:=""|(?=[\s>]))/);
        assert.doesNotMatch(index, /\saria-hidden="true"/);
        const pageIds = [
          ...index.matchAll(/<li>[\s\S]*?<a\b[^>]*href="([^"]+)"/g),
        ].map(([, href]) =>
          decodeURIComponent(
            new URL(href, 'https://catalog.test').pathname
              .split('/')
              .filter(Boolean)
              .at(-1),
          ),
        );
        assert.equal(pageIds.length, (index.match(/<li>/g) ?? []).length);

        for (const id of pageIds) {
          assert.ok(ids.includes(id), `${id} is not in the ${kind} catalog`);
          exportedIds.push(id);
          await access(join(root, language, kind, id, 'index.html'));
        }
        if (pageIndex < pageCount)
          assert.ok(
            html.includes(`/${language}/${kind}/page/${pageIndex + 1}/`),
            `${language}/${kind}/${pageIndex} has no crawlable next-page link`,
          );
      }
      assert.deepEqual(exportedIds.sort(), [...ids].sort());
    }
  });
