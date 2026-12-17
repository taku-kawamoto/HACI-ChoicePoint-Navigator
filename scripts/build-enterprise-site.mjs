import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { publicEnterpriseFixtures } from './public-enterprise-fixtures.mjs';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(repo, 'dist-enterprise');
const app = resolve(out, 'app');

await rm(out, { recursive: true, force: true });

await build({
  root: resolve(repo, 'sites/enterprise'),
  configFile: false,
  base: './',
  mode: 'external-demo',
  publicDir: false,
  plugins: [publicEnterpriseFixtures(), react()],
  build: {
    outDir: app,
    emptyOutDir: true,
    sourcemap: false,
    license: { fileName: 'licenses/dependencies.md' },
  },
});

await mkdir(resolve(app, 'licenses'), { recursive: true });
for (const filename of ['BIZUDPGothic-OFL.txt', 'fontkit-MIT.txt', 'pdf-lib-MIT.txt']) {
  await copyFile(resolve(repo, 'public/licenses', filename), resolve(app, 'licenses', filename));
}
await writeFile(resolve(out, 'index.html'), `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive"><meta http-equiv="refresh" content="0; url=./app/?model=enterprise">
<title>HACI Circle · Powered by CAVAM</title></head>
<body><a href="./app/?model=enterprise">HACI Circle を開く / Open HACI Circle</a></body></html>
`);
await writeFile(resolve(out, 'robots.txt'), 'User-agent: *\nDisallow: /app/assets/\nDisallow: /app/licenses/\n');
