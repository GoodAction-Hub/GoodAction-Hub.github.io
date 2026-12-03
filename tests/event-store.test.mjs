import assert from 'node:assert/strict';
import Module, { createRequire } from 'node:module';
import { resolve } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

import { transformFileSync } from '@swc/core';
import 'fake-indexeddb/auto';
import { autorun } from 'mobx';

const filename = resolve('lib', 'store.ts');
const { code } = transformFileSync(filename, {
  jsc: {
    parser: { syntax: 'typescript', decorators: true },
    transform: { decoratorVersion: '2023-11' },
    target: 'es2022',
  },
  module: { type: 'commonjs' },
});
const storeModule = new Module(filename);
const require = createRequire(pathToFileURL(filename));
storeModule.filename = filename;
storeModule.require = (name) =>
  require(name === './timezone' ? './timezone.ts' : name);
storeModule._compile(code, filename);
const { EventStore } = storeModule.exports;
const { PersistNode, destroy } = require('mobx-restful');

Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: globalThis,
});

async function clearSettings() {
  for (const key of ['savedFavorites', 'savedTimezone'])
    await new PersistNode({ key }).destroy('event-settings');
}

async function waitForSavedValue(key, expected) {
  const node = new PersistNode({ key });
  for (let attempt = 0; attempt < 100; attempt++) {
    const value = await node.load('event-settings');
    if (JSON.stringify(value) === JSON.stringify(expected)) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  assert.fail(`Timed out waiting for persisted ${key}`);
}

function useStorage(testContext, initialValue = null) {
  let value = initialValue;
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: () => value,
      setItem: (key, nextValue) => {
        assert.equal(key, 'favorites-storage');
        value = nextValue;
      },
    },
  });
  testContext.after(() =>
    Object.defineProperty(globalThis, 'localStorage', original),
  );
}

test('does not start persistence during server rendering', (context) => {
  const browser = Object.getOwnPropertyDescriptor(globalThis, 'window');
  delete globalThis.window;
  context.after(() => Object.defineProperty(globalThis, 'window', browser));

  const store = new EventStore();
  assert.equal(store.restored, undefined);
});

test('migrates legacy favorites and timezone after initialization', async (context) => {
  await clearSettings();
  useStorage(
    context,
    JSON.stringify({
      state: { favorites: ['event-a'], displayTimezone: 'Europe/Paris' },
      version: 0,
    }),
  );
  const store = new EventStore();
  assert.equal(store.mounted, false);
  assert.deepEqual(store.favorites, []);
  assert.equal(store.displayTimezone, 'Asia/Shanghai');

  await store.initialize();
  assert.equal(store.mounted, true);
  assert.deepEqual([...store.favorites], ['event-a']);
  assert.equal(store.displayTimezone, 'Europe/Paris');
  await waitForSavedValue('savedFavorites', ['event-a']);
  await waitForSavedValue('savedTimezone', 'Europe/Paris');
  await destroy(store, 'event-settings');
});

test('keeps restored settings hidden until initialization for hydration', async (context) => {
  await clearSettings();
  useStorage(context);
  const first = new EventStore();
  await first.initialize();
  first.toggleFavorite('event-a');
  first.setDisplayTimezone('Europe/Paris');
  await waitForSavedValue('savedFavorites', ['event-a']);
  await waitForSavedValue('savedTimezone', 'Europe/Paris');

  const restored = new EventStore();
  await restored.restored;
  assert.deepEqual(restored.favorites, []);
  assert.equal(restored.displayTimezone, 'Asia/Shanghai');
  await restored.initialize();
  assert.deepEqual([...restored.favorites], ['event-a']);
  assert.equal(restored.displayTimezone, 'Europe/Paris');
  await destroy(first, 'event-settings');
  await destroy(restored, 'event-settings');
});

test('persists reactive changes and restores them instead of stale legacy data', async (context) => {
  await clearSettings();
  useStorage(
    context,
    JSON.stringify({
      state: { favorites: ['old-event'], displayTimezone: 'Europe/Paris' },
      version: 0,
    }),
  );
  const store = new EventStore();
  await store.initialize();
  await waitForSavedValue('savedFavorites', ['old-event']);
  await waitForSavedValue('savedTimezone', 'Europe/Paris');
  const snapshots = [];
  const dispose = autorun(() =>
    snapshots.push([store.favorites.join(','), store.displayTimezone]),
  );

  store.toggleFavorite('event-a');
  store.toggleFavorite('event-b');
  store.toggleFavorite('event-a');
  store.toggleFavorite('old-event');
  store.setDisplayTimezone('America/New_York');

  await waitForSavedValue('savedFavorites', ['event-b']);
  await waitForSavedValue('savedTimezone', 'America/New_York');
  assert.deepEqual(snapshots.at(-1), ['event-b', 'America/New_York']);
  const restored = new EventStore();
  await restored.initialize();
  assert.deepEqual([...restored.favorites], ['event-b']);
  assert.equal(restored.displayTimezone, 'America/New_York');
  dispose();
  await destroy(store, 'event-settings');
  await destroy(restored, 'event-settings');
});

test('reports invalid legacy settings without hiding the interface', async (context) => {
  await clearSettings();
  useStorage(
    context,
    JSON.stringify({ state: { favorites: [42] }, version: 0 }),
  );
  const log = context.mock.method(console, 'error', () => {});
  const store = new EventStore();

  await store.initialize();
  assert.equal(log.mock.callCount(), 1);
  assert.equal(store.mounted, true);
  assert.deepEqual([...store.favorites], []);
  await destroy(store, 'event-settings');
});

test('reports unavailable IndexedDB and still displays legacy settings', async (context) => {
  useStorage(
    context,
    JSON.stringify({ state: { favorites: ['event-a'] }, version: 0 }),
  );
  const log = context.mock.method(console, 'warn', () => {});
  context.mock.method(PersistNode, 'detectIDB', async () => {
    throw new Error('IndexedDB unavailable');
  });
  const store = new EventStore();

  await store.initialize();
  assert.equal(log.mock.callCount(), 1);
  assert.equal(store.mounted, true);
  assert.deepEqual([...store.favorites], ['event-a']);
});
