import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import mdx from '@astrojs/mdx';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { devContentToolsPlugin } from './dev-content-tools.mjs';
import { rehypeTabellenScroll } from './src/lib/rehypeTabellenScroll.ts';
import { rehypeHochzahlen } from './src/lib/rehypeHochzahlen.ts';

// https://astro.build/config
export default defineConfig({
  site: 'https://mathematik-unterrichten.de',
  // Die Film-Vorschau war vom 08.12. bis 15.12.2026 die Startseite und steht
  // seit der Neugestaltung unter /film.
  redirects: { '/vorschau/kino': '/film' },
  integrations: [
    tailwind(),
    mdx(),
    // Sitemap: eigener Endpunkt src/pages/sitemap.xml.ts (liefert echte lastmod-Daten
    // aus den Content-Collections; @astrojs/sitemap 3.7 setzt Astro 5 voraus).
  ],
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex, rehypeTabellenScroll, rehypeHochzahlen],
    shikiConfig: {
      theme: 'github-light',
      wrap: true,
    },
  },
  vite: {
    plugins: [devContentToolsPlugin(process.cwd())],
  },
});

