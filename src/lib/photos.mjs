import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve, extname, basename } from 'node:path';

// A photo folder uses the article's filename without .md as its identifier.
// Example: public/images/articles/finala-la-wimbledon/cover.jpg
const formats = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']);
const clean = value => typeof value === 'string' ? value.trim() : '';
const encodePath = parts => parts.map(encodeURIComponent).join('/');
const collator = new Intl.Collator('ro', { numeric: true, sensitivity: 'base' });

export function articlePhotos(post, projectRoot = process.cwd()) {
  const segments = String(post.slug).split('/');
  if (segments.some(s => !s || s === '.' || s === '..' || s.includes('\\'))) {
    throw new Error('Identificator de articol invalid: ' + post.slug);
  }
  const directory = resolve(projectRoot, 'public', 'images', 'articles', ...segments);
  const base = `images/articles/${encodePath(segments)}/`;
  let files = [];
  let info = {};
  if (existsSync(directory)) {
    files = readdirSync(directory, { withFileTypes: true })
      .filter(f => f.isFile() && formats.has(extname(f.name).toLowerCase()))
      .map(f => f.name).sort((a,b) => collator.compare(a,b) || a.localeCompare(b));
    const manifest = resolve(directory, 'photos.json');
    if (existsSync(manifest)) {
      try {
        const parsed = JSON.parse(readFileSync(manifest,'utf8').replace(/^\uFEFF/,''));
        if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) info = parsed;
        else console.warn('photos.json trebuie să fie un obiect: ' + post.slug);
      } catch (error) {
        console.warn('photos.json nu a putut fi citit pentru ' + post.slug + ': ' + error.message);
      }
    }
  }
  const photos = files.map(file => {
    const meta = Object.hasOwn(info,file) && info[file] && typeof info[file] === 'object' ? info[file] : {};
    return { file, src: base + encodeURIComponent(file), alt: clean(meta.alt), caption: clean(meta.caption), credit: clean(meta.credit) };
  });
  const stem = p => basename(p.file, extname(p.file)).toLowerCase();
  const autoCover = photos.find(p => stem(p) === 'cover') || photos.find(p => ['coperta','copertă'].includes(stem(p))) || photos[0];
  const requested = clean(post.image);
  // Full project-relative paths and HTTPS links remain supported for older posts.
  // A short filename can pick a different cover from this article's photo folder.
  let explicit = requested;
  if (requested && !requested.includes('/') && !requested.includes('\\')) {
    const found = photos.find(p => p.file === requested);
    if (found) explicit = found.src;
    else { console.warn('Imaginea ' + requested + ' nu există pentru ' + post.slug + '; folosesc coperta automată.'); explicit = ''; }
  }
  const image = explicit || autoCover?.src || '';
  const coverPhoto = photos.find(p => p.src === image || decodeURIComponent(p.src) === image);
  return {
    image,
    imageAlt: clean(post.imageAlt) || coverPhoto?.alt || (coverPhoto ? post.title : ''),
    imageCredit: clean(post.imageCredit) || coverPhoto?.credit || '',
    gallery: photos.filter(p => p !== coverPhoto).map((photo, i) => ({
      ...photo, alt: photo.alt || photo.caption || `${post.title} — fotografie ${i + 1}`,
    })),
  };
}
