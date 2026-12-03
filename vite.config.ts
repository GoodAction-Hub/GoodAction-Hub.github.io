import { defineConfig } from 'vite';
import vinext from 'vinext';
import { cloudflare } from '@cloudflare/vite-plugin';
import { staticAssetsAdapter } from '@vinext/cloudflare/cache/static-assets-adapter';
import { createHash } from 'node:crypto';
import { patchCssModules } from 'vite-css-modules';
import babel from '@rolldown/plugin-babel';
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
    babel({
      presets: [
        {
          preset: () => ({
            plugins: [
              ['@babel/plugin-proposal-decorators', { version: '2023-11' }],
            ],
          }),
          rolldown: { filter: { code: '@' } },
        },
      ],
    }),
    vinext({
      cache: { cdn: staticAssetsAdapter() },
      prerender: { routes: '*' },
    }),
    cloudflare({
      viteEnvironment: { name: 'rsc', childEnvironments: ['ssr'] },
    }),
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
