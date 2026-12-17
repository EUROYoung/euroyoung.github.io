// Loads the YAML files in src/data and offers small helpers used by the pages.
// Files are imported with ?raw so the dev server reloads the page when they change.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import siteSrc from '../data/site.yaml?raw';
import workshopsSrc from '../data/workshops.yaml?raw';
import activitiesSrc from '../data/activities.yaml?raw';
import boardSrc from '../data/board.yaml?raw';
import newsSrc from '../data/news.yaml?raw';
import opportunitiesSrc from '../data/opportunities.yaml?raw';
import countriesSrc from '../data/countries.yaml?raw';

export interface Person {
  name: string;
  affiliation?: string;
  photo?: string;
  url?: string;
  website?: string;
  title?: string;
  abstract?: string[];
  bio?: string[];
  slides?: string;
  note?: string;
  role?: string;
}
export interface Workshop {
  id: string;
  number: number;
  kind: 'workshop' | 'school';
  title: string;
  subtitle?: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
  start: string;
  end?: string;
  when?: string;
  upcoming?: boolean;
  venue?: string;
  image?: string;
  cover?: string; // photo for the workshop cards only (the page keeps its animated hero)
  image_credit?: string;
  summary: string;
  facts?: string[];
  plenaries?: Person[];
  plenaries_label?: string;
  organisers?: string[];
  sponsors?: string[];
  documents?: { label: string; href: string }[];
  video?: string;
  photos?: string;
  legacy?: string;
  plenaries_tba?: string;
  // A date with `extended` and `extend_on` (ISO day) is shown struck through from that day on,
  // with the extended date next to it (checked at build time and again in the browser).
  key_dates?: { when: string; title: string; extended?: string; extend_on?: string; main?: boolean }[];
  format?: { icon: string; title: string; text: string }[];
  practical?: { icon: string; title: string; text: string }[];
  contact?: string;
  sponsor_contact?: string[];
}
export interface Activity {
  id: string;
  title: string;
  kind: string;
  event: string;
  workshop?: string;
  place: string;
  start: string;
  end?: string;
  time?: string;
  upcoming?: boolean;
  url?: string;
  partners?: string;
  abstract: string[];
  chairs?: string[];
  speakers?: Person[];
  speakers_note?: string;
  photos?: string;
}
export interface NewsItem {
  date: string;
  title: string;
  text: string;
  link?: string;
  link_label?: string;
}
export interface Opportunity {
  type: string;
  title: string;
  where?: string;
  when?: string;
  summary?: string;
  url?: string;
  deadline?: string;
}

export const site = yaml.load(siteSrc) as {
  name: string;
  long_name: string;
  tagline: string;
  description: string;
  email: string;
  join_form: string;
  euro_url: string;
  wisdom_url: string;
  member_societies_url: string;
  links: Record<string, string>;
  stats: { value: number | string; suffix?: string; label: string }[];
};
export const workshops = (yaml.load(workshopsSrc) as Workshop[]).sort((a, b) => a.start.localeCompare(b.start));
export const pastWorkshops = workshops.filter((w) => !w.upcoming);
export const nextWorkshop = workshops.find((w) => w.upcoming);
export const activities = (yaml.load(activitiesSrc) as Activity[]).sort((a, b) => b.start.localeCompare(a.start));
export const board = yaml.load(boardSrc) as { members: Person[]; founder?: Person };
export const news = (yaml.load(newsSrc) as NewsItem[]).sort((a, b) => b.date.localeCompare(a.date));
export const opportunities = yaml.load(opportunitiesSrc) as {
  open: Opportunity[];
  past: { year: number; items: Opportunity[] }[];
};
export const countries = yaml.load(countriesSrc) as { name: string; id: string; lat: number; lon: number }[];

export const workshopById = (id?: string) => workshops.find((w) => w.id === id);

export function url(p: string = ''): string {
  if (/^(https?:|mailto:|#)/.test(p)) return p;
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${p.replace(/^\//, '')}`;
}

export const isExternal = (href?: string) => !!href && /^https?:/.test(href);

// Very small inline Markdown: [label](url), **bold**, *italic*, plus HTML escaping.
export function inlineMd(s: string = ''): string {
  const esc = s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return esc
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label, href) => {
      const ext = /^https?:/.test(href);
      return `<a href="${url(href)}"${ext ? ' rel="noopener"' : ''}>${label}</a>`;
    })
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MON = MONTHS.map((m) => m.slice(0, 3));

export function formatDate(d: string, short = false): string {
  const [y, m, day] = d.split('-');
  const names = short ? MON : MONTHS;
  if (day) return `${+day} ${names[+m - 1]} ${y}`;
  if (m) return `${names[+m - 1]} ${y}`;
  return y;
}

/** "14–16 October 2026", "30 June – 2 July 2027", "4 September 2024". */
export function formatRange(start: string, end?: string): string {
  if (!end || end === start) return formatDate(start);
  const [y1, m1, d1] = start.split('-');
  const [y2, m2, d2] = end.split('-');
  if (y1 === y2 && m1 === m2) return `${+d1}–${+d2} ${MONTHS[+m1 - 1]} ${y1}`;
  if (y1 === y2) return `${+d1} ${MONTHS[+m1 - 1]} – ${+d2} ${MONTHS[+m2 - 1]} ${y1}`;
  return `${formatDate(start)} – ${formatDate(end)}`;
}

export const workshopWhen = (w: Workshop) => w.when || formatRange(w.start, w.end);

export const initials = (name: string) =>
  name
    .replace(/^M\.\s*/, '')
    .split(/\s+/)
    .filter((p) => /^[A-ZÀ-Ý]/.test(p))
    .slice(0, 2)
    .map((p) => p[0])
    .join('');

/** Photos of a gallery folder in public/assets/images/<folder>, in natural order. */
export function galleryPhotos(folder?: string): string[] {
  if (!folder) return [];
  const dir = path.resolve(process.cwd(), 'public/assets/images', folder);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .map((f) => `/assets/images/${folder}/${f}`);
}

const ordinals = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
export const ordinal = (n: number) => ordinals[n] || `${n}th`;

/** Key numbers: "auto:events" counts the workshops and schools held so far. */
export const stats = site.stats.map((s) => ({
  ...s,
  value: s.value === 'auto:events' ? pastWorkshops.length : Number(s.value),
}));
