import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';

const root = join('dist', 'client');
const languages = ['zh-CN', 'zh-TW', 'en-US'];
const readCatalog = async (name) =>
  JSON.parse(await readFile(join('generated', `${name}.json`), 'utf8'));

for (const [page, catalog, kind] of [
  ['activities', 'activities', 'activities'],
  ['recommend', 'activities', 'activities'],
  ['restaurants', 'restaurants', 'restaurants'],
  ['tutoring', 'tutoring', 'tutoring'],
]) {
  test(`${page} exports all catalog entries in every language`, async () => {
    const data = await readCatalog(catalog);
    const ids =
      catalog === 'activities'
        ? data.flatMap((item) => item.events.map((event) => event.id))
        : data.map((item) => item.id ?? item.slug);

    for (const language of languages) {
      const directory = join(root, language, page);
      const html = await readFile(join(directory, 'index.html'), 'utf8');
      assert.match(html, new RegExp(`<html\\b[^>]*lang="${language}"`));
      const index = html.match(
        /<section\b(?=[^>]*\bdata-catalog-index=)[^>]*>[\s\S]*?<\/section>/,
      )?.[0];
      assert.ok(index, `${language}/${page} is missing the catalog index`);
      assert.match(index, /^<section\b[^>]*\shidden(?:=""|(?=[\s>]))/);
      assert.match(index, /^<section\b[^>]*\saria-hidden="true"/);
      assert.equal((index.match(/<li>/g) ?? []).length, ids.length);

      for (const id of ids) {
        assert.ok(
          index.includes(`/${language}/${kind}/${encodeURIComponent(id)}/`),
        );
        await access(join(root, language, kind, id, 'index.html'));
      }

      assert.deepEqual(
        await readFile(join(directory, 'index.txt')),
        await readFile(`${directory}.txt`),
      );
    }
  });
}
