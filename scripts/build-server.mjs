import { build } from 'esbuild';
import path from 'path';

await build({
  entryPoints: [path.resolve(process.cwd(), 'src/server/index.ts')],
  outfile: path.resolve(process.cwd(), 'dist/server/index.js'),
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  packages: 'external',
  sourcemap: true,
});

console.log('[build:server] Servidor compilado en dist/server/index.js');
