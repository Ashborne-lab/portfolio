import type { MetadataRoute } from 'next';
import { profile, projects } from '@/content/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = profile.siteUrl.replace(/\/$/, '');
  return [
    { url: `${base}/`, changeFrequency: 'monthly', priority: 1 },
    ...projects.map((p) => ({ url: `${base}/work/${p.slug}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];
}
