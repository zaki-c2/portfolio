import { getCollection } from 'astro:content';
import type { CollectionKey, CollectionEntry } from 'astro:content';
import site from '../data/site.json';
import menu from '../data/menu.json';
import domains from '../data/domains.json';
import story from '../data/story.json';

/** All entries of a collection. Drafts show in dev only. */
export async function entries<K extends CollectionKey>(name: K): Promise<CollectionEntry<K>[]> {
  const all = await getCollection(name);
  return all.filter((e) => import.meta.env.DEV || !(e.data as { draft?: boolean }).draft);
}

/* ---------- sorting ---------- */
const time = (d?: Date) => (d ? d.valueOf() : 0);
export function byDateDesc<T extends { data: { date?: Date } }>(list: T[]): T[] {
  return [...list].sort((a, b) => time(b.data.date) - time(a.data.date));
}
export function byDateAsc<T extends { data: { date?: Date } }>(list: T[]): T[] {
  return [...list].sort((a, b) => time(a.data.date) - time(b.data.date));
}
export function byStartDesc<T extends { data: { start: Date } }>(list: T[]): T[] {
  return [...list].sort((a, b) => time(b.data.start) - time(a.data.start));
}

/* ---------- dates (always UTC, so a date never moves a day) ---------- */
const fmt = (d: Date | undefined, o: Intl.DateTimeFormatOptions) =>
  d ? d.toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' }) : '';
export const fmtDay = (d?: Date) => fmt(d, { day: 'numeric', month: 'short', year: 'numeric' });
export const fmtMonth = (d?: Date) => fmt(d, { month: 'short', year: 'numeric' });
export const fmtYear = (d?: Date) => fmt(d, { year: 'numeric' });
export function fmtRange(start: Date, end: Date | undefined, unit: 'month' | 'year' = 'month') {
  const f = unit === 'year' ? fmtYear : fmtMonth;
  return `${f(start)} – ${end ? f(end) : 'now'}`;
}

/* ---------- labels ---------- */
export const domainLabel = (key: string) => (domains as Record<string, string>)[key] ?? key;
const statusLabels: Record<string, string> = {
  earned: 'Earned',
  'in-progress': 'In progress',
  done: 'Done',
  planned: 'Planned',
};
export const statusLabel = (key: string) => statusLabels[key] ?? key;
export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- socials (empty ones are left out) ---------- */
export type Social = { label: string; href: string; handle: string };
export function socials(): Social[] {
  const out: Social[] = [];
  for (const s of site.socials as { label: string; handle: string; url: string }[]) {
    if (s.url) out.push({ label: s.label, href: s.url, handle: s.handle || shorten(s.url) });
  }
  if (site.email) out.push({ label: 'Email', href: `mailto:${site.email}`, handle: site.email });
  return out;
}
const shorten = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

/* ---------- story chapters (draft chapters show in dev only) ---------- */
export type Chapter = {
  id: string;
  title: string;
  highlight: string;
  body: string[];
  image?: string;
  draft: boolean;
};
export function chapters(): Chapter[] {
  return (story.chapters as Chapter[]).filter((c) => import.meta.env.DEV || !c.draft);
}
export const chapter = (id: string) => chapters().find((c) => c.id === id);

/* ---------- does a section have content? ---------- */
export async function hasContent(key: string): Promise<boolean> {
  if (key.startsWith('story:')) return !!chapter(key.slice(6));
  return (await entries(key as CollectionKey)).length > 0;
}

/** Menu items whose sections have content. */
export async function getMenu() {
  const out = [];
  for (const item of menu.items) {
    const requires = (item as { requires?: string[] }).requires;
    if (!requires?.length) {
      out.push(item);
      continue;
    }
    const checks = await Promise.all(requires.map(hasContent));
    if (checks.some(Boolean)) out.push(item);
  }
  return out;
}
