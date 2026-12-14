import { getCollection } from 'astro:content';
import type { CollectionKey, CollectionEntry } from 'astro:content';
import site from '../data/site.json';
import menu from '../data/menu.json';
import domains from '../data/domains.json';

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

/* ---------- contact links (empty ones are left out) ---------- */
export type ContactLink = { label: string; href: string; text: string };
const shorten = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
export function contactLinks(): ContactLink[] {
  const out: ContactLink[] = [];
  if (site.email) out.push({ label: 'Email', href: `mailto:${site.email}`, text: site.email });
  if (site.github) out.push({ label: 'GitHub', href: site.github, text: shorten(site.github) });
  if (site.linkedin) out.push({ label: 'LinkedIn', href: site.linkedin, text: shorten(site.linkedin) });
  for (const l of site.links as { label: string; url: string }[]) {
    if (l.url) out.push({ label: l.label, href: l.url, text: shorten(l.url) });
  }
  return out;
}

/* ---------- does a section have content? ---------- */
export async function hasContent(key: string): Promise<boolean> {
  if (key === 'about') return (site.about as string[]).length > 0;
  if (key === 'contact') return contactLinks().length > 0;
  return (await entries(key as CollectionKey)).length > 0;
}

/** Menu items whose pages have content. */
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
