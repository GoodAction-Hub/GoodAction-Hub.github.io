import { defineConfig } from 'vite';
import vinext from 'vinext';
import { createHash } from 'node:crypto';
import { patchCssModules } from 'vite-css-modules';
import swc from 'unplugin-swc';
import path from 'node:path';

const swcPlugin = swc.vite({
  jsc: {
    parser: { syntax: 'typescript', decorators: true, tsx: true },
    transform: { decoratorVersion: '2023-11' },
    target: 'es2022',
  },
});

export default defineConfig({
  worker: {
    format: 'es',
    plugins: () => [
      {
        name: 'transformers-worker-globals',
        enforce: 'pre',
        transform(code, id) {
          if (!id.includes('/@huggingface/transformers/dist/')) return;
          // ViNext folds `typeof window` as a page global even in Web Workers.
          return code.replaceAll('typeof window', 'typeof globalThis.window');
        },
      },
      swcPlugin,
    ],
  },
  plugins: [patchCssModules({ exportMode: 'default' }), swcPlugin, vinext()],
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
