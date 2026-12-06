import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { copyFile, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// SITE_TARGET=dev baut eine Vorschau unter /dev/ (noindex, ohne Sitemap,
// eigene .htaccess ohne die Weiterleitungen der alten WordPress-Seite).
const isPreview = process.env.SITE_TARGET === 'dev';

const previewHtaccess = {
  name: 'preview-htaccess',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      await copyFile(new URL('./deploy/htaccess-dev', import.meta.url), new URL('.htaccess', dir));
      await rm(fileURLToPath(new URL('robots.txt', dir)), { force: true });
    },
  },
};

// Kopiert den bcrypt-Hash in den Build. Die .htaccess sperrt /intern/.
const statistikHash = {
  name: 'statistik-hash',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const ziel = new URL('./intern/', dir);
      await mkdir(ziel, { recursive: true });
      await copyFile(new URL('./src/statistik/passwort.hash', import.meta.url), new URL('./passwort.hash', ziel));
    },
  },
};

export default defineConfig({
  site: 'https://www.alpenexpress.at',
  base: isPreview ? '/dev' : undefined,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: isPreview ? [previewHtaccess, statistikHash] : [sitemap({ filter: (page) => !page.includes('/danke/') && !page.includes('/fehler/') && !page.includes('/alpenexpress-post/') }), statistikHash],
});
