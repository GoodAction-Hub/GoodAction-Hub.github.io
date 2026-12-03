import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const script = resolve('scripts', 'download-model.mjs');

test('model check fails when installed assets are missing', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'model-check-'));
  try {
    await assert.rejects(
      exec(process.execPath, [script, '--check'], { cwd: directory }),
      /Missing or invalid model file/,
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('model download rejects corrupt responses without publishing them', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'model-download-'));
  const server = createServer((request, response) => response.end('corrupt'));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const { port } = server.address();
    await assert.rejects(
      exec(process.execPath, [script], {
        cwd: directory,
        env: { ...process.env, HF_ENDPOINT: `http://127.0.0.1:${port}` },
      }),
      /Checksum mismatch/,
    );
    const modelDirectory = join(
      directory,
      'public',
      'models',
      'onnx-community',
      'bge-small-zh-v1.5-ONNX',
      '18e2da99700c49ed48c0a0e3683da39348fbbb36',
    );
    assert.deepEqual(await readdir(modelDirectory), []);
  } finally {
    server.close();
    await rm(directory, { recursive: true, force: true });
  }
});
