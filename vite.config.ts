import { defineConfig } from 'vite';
import vinext from 'vinext';
import { createHash } from 'node:crypto';
import { patchCssModules } from 'vite-css-modules';
import swc from 'unplugin-swc';
import path from 'node:path';

export default defineConfig({
  worker: {
    format: 'es',
    plugins: () => [
      {
        name: 'transformers-worker-globals',
        enforce: 'pre',
        transform(code, id) {
          if (!id.includes('/@huggingface/transformers/dist/')) return;
          // vinext folds `typeof window` as a page global even in Web Workers.
          return code.replaceAll('typeof window', 'typeof globalThis.window');
        },
      },
    ],
  },
  plugins: [
    patchCssModules({ exportMode: 'default' }),
    swc.vite({
      include:
        /(?:[\\/]lib[\\/].*Model\.ts|[\\/]components[\\/](?:CatalogView|FoodAIDialog)\.tsx)$/,
      jsc: {
        parser: { syntax: 'typescript', tsx: true, decorators: true },
        transform: { decoratorVersion: '2023-11' },
        target: 'es2022',
      },
    }),
    vinext(),
  ],
  css: {
    modules: {
      generateScopedName(name: string, filename: string) {
        const relativePath = path
          .relative(import.meta.dirname, filename.replace(/\?.*$/, ''))
          .replaceAll('\\', '/');
        return `_${name}_${createHash('sha256').update(relativePath).digest('hex').slice(0, 7)}`;
      },
    },
  },
});
