import { getCollection } from 'astro:content';
import { normalizePosts } from './site.mjs';

export async function getPosts() {
  const entries = await getCollection('articles');
  return normalizePosts(entries.map(entry => ({
    ...entry.data,
    slug: entry.id.replace(/\.md$/, ''),
    body: entry.body || '',
    entry,
  })));
}
