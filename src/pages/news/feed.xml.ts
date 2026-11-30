import type { APIRoute } from 'astro';
import { news, site } from '../../lib/data';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_]/g, '');

export const GET: APIRoute = ({ site: base }) => {
  const root = base?.toString() || 'https://euroyoung.eu/';
  const items = news
    .map((n) => {
      const link = n.link ? new URL(n.link, root).toString() : new URL('/news/', root).toString();
      return `<item><title>${esc(n.title)}</title><link>${esc(link)}</link><guid isPermaLink="false">${esc(n.date + '-' + n.title)}</guid><pubDate>${new Date(n.date + 'T12:00:00Z').toUTCString()}</pubDate><description>${esc(plain(n.text))}</description></item>`;
    })
    .join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>EUROYoung news</title><link>${root}news/</link><description>${esc(site.tagline)}</description><language>en</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
