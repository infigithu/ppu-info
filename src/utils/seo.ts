import site from '../data/site.json';

export interface SEOProps {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article';
  noindex?: boolean;
  publishedTime?: string;
}

export function buildPageTitle(title: string): string {
  if (title.includes(site.name)) {
    return title;
  }
  return `${title} | ${site.name} (Unofficial)`;
}

export function buildCanonicalUrl(path = '/'): string {
  const base = site.siteUrl.replace(/\/$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}
