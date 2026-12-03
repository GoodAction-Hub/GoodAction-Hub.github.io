import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { copyFile, mkdir, rename, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

import model from '../lib/foodRecommendationModel.json' with { type: 'json' };
import packageInfo from '../node_modules/@huggingface/transformers/package.json' with { type: 'json' };

const require = createRequire(import.meta.url);
const packagePath = require.resolve('@huggingface/transformers');
const runtimeSource = dirname(packagePath);
const { version } = packageInfo;
const runtimeFiles = [
  'ort-wasm-simd-threaded.jsep.mjs',
  'ort-wasm-simd-threaded.jsep.wasm',
];
const modelDirectory = resolve('public', 'models', model.id, model.revision);
const runtimeDirectory = resolve('public', 'models', 'onnxruntime', version);
const checkOnly = process.argv.includes('--check');

async function checksum(path) {
  const hash = createHash('sha256');

  for await (const chunk of createReadStream(path)) hash.update(chunk);

  return hash.digest('hex');
}

async function matches(path, expected) {
  try {
    return (await checksum(path)) === expected;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

for (const [file, expected] of Object.entries(model.files)) {
  const destination = join(modelDirectory, file);

  if (await matches(destination, expected)) continue;
  if (checkOnly)
    throw new Error(
      `Missing or invalid model file: ${destination}. Run pnpm install.`,
    );
  const base = (process.env.HF_ENDPOINT || 'https://huggingface.co').replace(
    /\/+$/,
    '',
  );
  const url = `${base}/${model.id}/resolve/${model.revision}/${file}`;
  console.log(`Downloading ${url}`);

  const response = await fetch(url);
  if (!response.ok || !response.body)
    throw new Error(`Failed to download ${url}: ${response.status}`);

  await mkdir(dirname(destination), { recursive: true });

  const temporary = `${destination}.${process.pid}.tmp`;
  try {
    await pipeline(
      Readable.fromWeb(response.body),
      createWriteStream(temporary),
    );
    if (!(await matches(temporary, expected)))
      throw new Error(`Checksum mismatch for ${url}`);

    await rename(temporary, destination);
  } finally {
    await rm(temporary, { force: true });
  }
}

for (const file of runtimeFiles) {
  const source = join(runtimeSource, file);
  const destination = join(runtimeDirectory, file);

  if (await matches(destination, await checksum(source))) continue;
  if (checkOnly)
    throw new Error(
      `Missing or invalid runtime file: ${destination}. Run pnpm install.`,
    );
  await mkdir(runtimeDirectory, { recursive: true });
  await copyFile(source, destination);
}
