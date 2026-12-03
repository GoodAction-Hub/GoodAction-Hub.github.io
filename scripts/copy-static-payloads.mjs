import { copyFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const root = resolve('dist', 'client');

const directories = [root];
while (directories.length) {
  const directory = directories.pop();
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      directories.push(join(directory, entry.name));
    } else if (entry.name === 'index.txt' && directory !== root) {
      // ViNext requests /route.txt, while trailing-slash export writes /route/index.txt.
      await copyFile(join(directory, entry.name), `${directory}.txt`);
    }
  }
}
