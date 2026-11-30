// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The site is served at https://euroyoung.eu (GitHub Pages, custom domain).
// Draft previews are built on Cloudflare Pages, which sets CF_PAGES=1: there the pages get a
// "noindex" tag and a "Draft preview" label (see src/layouts/Base.astro).
const site = (process.env.SITE_URL || 'https://euroyoung.eu').replace(/^http:\/\/(?!localhost)/, 'https://');

// Old addresses of the Jekyll site, kept working with redirect pages.
const redirects = {
  '/pastworkshops': '/workshops/',
  '/workshop': '/workshops/',
  '/naples2025': '/workshops/naples-2025/',
  '/napoli': '/workshops/naples-2025/',
  '/lugano2026': '/workshops/lugano-2026/',
  '/speakers/speaker1': '/workshops/naples-2025/#plenaries',
  '/speakers/speaker2': '/workshops/naples-2025/#plenaries',
  '/speakers/speaker3': '/workshops/naples-2025/#plenaries',
  '/speakers/speaker4': '/workshops/naples-2025/#plenaries',
  '/assets/speakers/lugano26/speaker1': '/workshops/lugano-2026/#plenaries',
  '/assets/speakers/lugano26/speaker2': '/workshops/lugano-2026/#plenaries',
  '/assets/speakers/lugano26/speaker3': '/workshops/lugano-2026/#plenaries',
  '/_pages/workshop19': '/workshops/seville-2019/',
  '/_pages/workshop22': '/workshops/porto-2022/',
  '/_pages/workshop23': '/workshops/cergy-2023/',
  '/_pages/phdschool24': '/workshops/barcelona-2024/',
  '/_pages/naples2025': '/workshops/naples-2025/',
  '/resourcesfiles': '/resources/',
  '/tags': '/news/',
  '/page2': '/news/',
  '/workshop-napoli': '/news/',
  '/meet-the-board': '/board/',
  '/subscribe-to-group': '/about/#join',
  '/workshop-lugano': '/news/',
  '/workshop-munich': '/workshops/munich-2027/',
};

export default defineConfig({
  site,
  trailingSlash: 'ignore',
  // Styles are written inside every page (see the note in andreamancuso.eu's config):
  // after a deploy, a cached page never asks for a stylesheet that no longer exists.
  build: { inlineStylesheets: 'always' },
  redirects,
  integrations: [sitemap({ filter: (page) => !Object.keys(redirects).some((r) => page.replace(site, '').replace(/\/$/, '') === r) })],
});
