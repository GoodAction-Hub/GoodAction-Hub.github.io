import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const directory = resolve('generated');
await mkdir(directory, { recursive: true });

for (const name of ['activities', 'restaurants', 'tutoring']) {
  const url = `https://goodaction-hub.github.io/GoodAction-data/${name}.json`;
  const response = await fetch(url);
  if (!response.ok)
    throw new Error(`Failed to download ${url}: ${response.status}`);

  const data = await response.json();
  if (!Array.isArray(data)) throw new TypeError(`Invalid catalog: ${url}`);

  await writeFile(resolve(directory, `${name}.json`), JSON.stringify(data));
  console.log(`Downloaded ${name}: ${data.length} records`);
}
