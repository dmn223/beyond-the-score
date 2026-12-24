export const BRAND = 'Victrix Media';
// Setează aici adresa redacției dacă dorești să o publici.
export const CONTACT_EMAIL = '';
import { categories, categoryName, folderEntries, folderPath, inFolder } from './archive-tree.mjs';
export { categories, categoryName };
import { articlePhotos } from './photos.mjs';
export const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
export const formatDate = date => new Intl.DateTimeFormat('ro-RO', { day:'numeric', month:'long', year:'numeric', timeZone:'UTC' }).format(new Date(date + 'T12:00:00Z'));
export function normalizePosts(posts, projectRoot = process.cwd()) {
  return posts.filter(p => !p.draft).map(p => {
    if (!folderEntries.has(folderPath(p))) throw new Error('Director necunoscut pentru articolul ' + p.slug + ': ' + folderPath(p));
    return ({
    ...p, folder: p.folder || '', competition: p.competition || '', ...articlePhotos(p, projectRoot),
    minutes: Math.max(1, Math.ceil((p.body || '').split(/\s+/).filter(Boolean).length / 220)),
  }); }).sort((a,b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}
export const routeFor = p => 'articole/' + p.slug + '/';
export function makeContext(posts, base = '/', current = '', { relative = false } = {}) {
  const clean = current.replace(/^\/+|\/+$/g, '');
  const prefix = relative ? '../'.repeat(clean ? clean.split('/').length : 0) : (base.endsWith('/') ? base : base + '/');
  return {
    posts, current: clean,
    url(path = '') {
      if (/^https?:\/\//i.test(path)) return path;
      const cleanPath = String(path).replace(/^\/+/, '');
      return prefix + cleanPath + (relative && (!cleanPath || cleanPath.endsWith('/')) ? 'index.html' : '');
    },
  };
}
export const articleUrl = (ctx,p) => ctx.url(routeFor(p));

export function header(ctx) {
  return `<header class="masthead"><div class="page-width brandline"><a href="${esc(ctx.url())}" class="brand" aria-label="Victrix Media, acasă">Victrix<span> Media</span><span class="brand-dot">.</span></a></div></header>`;
}
export function footer(ctx) {
  return `<footer class="footer"><div class="page-width footer-inner"><a class="footer-brand" href="${esc(ctx.url())}">Victrix Media<span>.</span></a><div class="footer-links"><a href="${esc(ctx.url('despre/'))}">Despre</a><a href="${esc(ctx.url('contact/'))}">Contact</a></div><div class="footer-note">© 2026 Victrix Media. All rights reserved. Republicarea articolelor fără acordul autorului este interzisă.${ctx.posts.some(p => p.demo) ? '<br>Articolele marcate "Demo" sunt exemple editoriale.' : ''}</div></div></footer>`;
}
const folderUrl = (ctx, path = '') => ctx.url() + (path ? '?folder='+encodeURIComponent(path) : '');
export function cover(ctx, post, className = '', lazy = true) {
  const atlas = ctx.url('images/sports-atlas.png');
  const alt = esc(post.imageAlt || categoryName(post.category));
  if (post.image) {
    return `<div class="cover photo-cover ${className}"><img src="${esc(ctx.url(post.image))}" alt="${alt}" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"></div>`;
  }
  if (!['tenis','fotbal','patinaj-artistic','sah'].includes(post.category)) return `<div class="cover cover-placeholder ${className}"><span>${esc(categoryName(post.category))}</span></div>`;
  return `<div role="img" aria-label="${alt}" class="cover atlas atlas-${esc(post.category)} ${className}" style="--atlas:url('${esc(atlas)}')"></div>`;
}
function metadata(post) {
  return `<div class="meta"><span>${esc(post.author)}</span><span class="dot">·</span><time datetime="${esc(post.date)}">${esc(formatDate(post.date))}</time><span class="dot">·</span><span>${post.minutes} min</span>${post.demo ? '<span class="demo-label">Demo</span>' : ''}</div>`;
}
function categoryLine(ctx,p) {
  return `<div class="category-line"><a href="${esc(folderUrl(ctx,p.category))}">${esc(categoryName(p.category))}</a>${p.competition ? `<span class="dot">/</span><span>${esc(p.competition)}</span>` : ''}</div>`;
}
export function card(ctx, post, { compact = false } = {}) {
  const href = esc(articleUrl(ctx,post));
  return `<article class="story-card${compact ? ' compact-card' : ''}" data-article data-title="${esc(post.title)}" data-description="${esc(post.description)}" data-category="${esc(post.category)}" data-folder-path="${esc(folderPath(post))}" data-competition="${esc(post.competition)}" data-author="${esc(post.author)}" data-year="${esc(post.date.slice(0,4))}">
    <a class="cover-link" href="${href}" tabindex="-1" aria-hidden="true">${cover(ctx,post)}</a>
    <div class="card-content">${categoryLine(ctx,post)}<h3><a href="${href}">${esc(post.title)}</a></h3>${compact?'':`<p>${esc(post.description)}</p>`}${metadata(post)}</div>
  </article>`;
}
function sectionHead(title, link='', label='Toate articolele') {
  return `<div class="section-head"><h2>${esc(title)}</h2>${link ? `<a class="section-link" href="${esc(link)}">${esc(label)}</a>` : ''}</div>`;
}
function empty() { return '<p class="empty">Încă nu există articole publicate. Revino în curând.</p>'; }
export function home(ctx) {
  const count = ctx.posts.length;
  const cards = ctx.posts.map(post => card(ctx, post)).join('');
  return `<div class="page-width content-section listing feed-page"><div class="archive-layout"><section class="archive-results" aria-labelledby="archive-title"><div class="archive-results-heading"><h1 id="archive-title" tabindex="-1">Toate articolele</h1><p id="result-count" class="result-count" aria-live="polite">${count} ${count===1?'articol':'articole'}</p></div><div class="story-grid" id="archive-grid" data-page-size="4">${cards}</div><p class="empty" id="no-results" ${count?'hidden':''}>Nu există încă articole în acest director.</p></section><aside class="archive-sidebar" id="folders" aria-label="Directoarele publicației"><button class="folder-select folder-all" type="button" data-folder="" data-folder-label="Toate articolele" aria-pressed="true"><span class="folder-name">Toate articolele</span><span class="folder-count">${count}</span></button>${renderFolderTree(ctx,categories)}</aside></div><nav id="pagination" class="pagination" aria-label="Paginarea articolelor" hidden></nav></div>`;
}
// Old bookmarks remain useful, but all lists now live on the home page.
function legacyLanding(ctx, folder='') {
  const target=folderUrl(ctx,folder);
  return `<div class="page-width content-section simple-page" data-legacy-home="${esc(ctx.url())}" data-legacy-folder="${esc(folder)}"><p><a class="read-link" href="${esc(target)}">Mergi la cronici</a></p></div>`;
}
export function listing(ctx,category) { return legacyLanding(ctx,category); }
function renderFolderTree(ctx, nodes, parent = '', depth = 0) {
  return '<ul class="folder-tree'+(depth?' folder-children':'')+'">'+nodes.map(node=>{
    const path = parent ? parent+'/'+node.slug : node.slug;
    const children = node.children || [];
    const branch = children.length>0;
    const open = depth === 0;
    const id = 'folder-children-'+path.replace(/\//g,'--');
    const count = ctx.posts.filter(p=>inFolder(folderPath(p),path)).length;
    const branchAttrs = branch ? ' aria-expanded="'+open+'" aria-controls="'+esc(id)+'"' : '';
    return '<li><div class="folder-row"><button type="button" class="folder-select'+(branch?' folder-branch':'')+'" data-folder="'+esc(path)+'" data-folder-label="'+esc(node.name)+'" aria-pressed="false"'+branchAttrs+'><span class="folder-name">'+esc(node.name)+'</span><span class="folder-count">'+count+'</span></button></div>'+(branch?'<div class="folder-content" id="'+esc(id)+'" data-open="'+open+'"'+(open?'':' inert')+'><div class="folder-content-inner">'+renderFolderTree(ctx,children,path,depth+1)+'</div></div>':'')+'</li>';
  }).join('')+'</ul>';
}
export function archive(ctx) { return legacyLanding(ctx); }
export function articleHeader(ctx,p) {
  const visual = cover(ctx,p,'article-cover',false);
  const articleCover = p.image ? `<a class="original-cover-link" href="${esc(ctx.url(p.image))}" target="_blank" rel="noopener" aria-label="Deschide fotografia de copertă la dimensiunea originală">${visual}</a>` : visual;
  return `<div class="article-intro"><div class="breadcrumbs"><a href="${esc(ctx.url())}">Acasă</a> <span aria-hidden="true">/</span> <a href="${esc(folderUrl(ctx,p.category))}">${esc(categoryName(p.category))}</a></div>${categoryLine(ctx,p)}<h1>${esc(p.title)}</h1><p class="dek">${esc(p.description)}</p>${metadata(p)}<button class="copy-link" type="button" data-copy-link>Copiază linkul</button><span class="copy-status" role="status" aria-live="polite"></span></div><figure class="article-figure">${articleCover}<figcaption>${esc(p.imageCredit || (!p.image ? 'Imagine ilustrativă generată cu AI.' : ''))}</figcaption></figure>${p.demo?'<div class="demo-note">Articol demonstrativ — text ilustrativ, nu relatarea unui eveniment real.</div>':''}`;
}
export function photoGallery(ctx,p) {
  const photos = p.gallery || [];
  if (!photos.length) return '';
  const items = photos.map(photo => {
    const src = esc(ctx.url(photo.src));
    const caption = [photo.caption, photo.credit].filter(Boolean).map(esc).join(' · ');
    return `<figure class="gallery-photo"><a href="${src}" target="_blank" rel="noopener" aria-label="Deschide imaginea la dimensiune originală: ${esc(photo.alt)}"><img src="${src}" alt="${esc(photo.alt)}" loading="lazy" decoding="async"></a>${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`;
  }).join('');
  return `<section class="page-width content-section article-gallery" aria-labelledby="gallery-title"><div class="section-head"><h2 id="gallery-title">Galerie foto</h2></div><div class="photo-grid">${items}</div></section>`;
}
export function related(ctx,p) {
  const same=ctx.posts.filter(x=>x.slug!==p.slug && x.category===p.category);
  const list=[...same,...ctx.posts.filter(x=>x.slug!==p.slug&&x.category!==p.category)].slice(0,3);
  return photoGallery(ctx,p) + (list.length ? `<section class="content-section page-width">${sectionHead('Mai multe cronici',ctx.url())}<div class="story-grid">${list.map(x=>card(ctx,x,{compact:true})).join('')}</div></section>` : '');
}
export function about(ctx) {
  return `<div class="page-width content-section simple-page"><a class="breadcrumb" href="${esc(ctx.url())}">Acasă</a><h1>Despre Victrix Media</h1><div class="prose"><p>Victrix Media este o revistă sportivă independentă dedicată poveștilor din spatele rezultatelor.</p><p>Tenisul, fotbalul, patinajul artistic și șahul au în comun mai mult decât competiția. Aici explorăm momentele decisive, tactica, emoția și perspectivele care merită un text mai amplu decât un simplu scor.</p><h2>Ce găsești aici</h2><ul><li>Cronici și analize.</li><li>Opinii și eseuri despre sport.</li><li>O arhivă organizată pe sporturi și competiții.</li></ul><p><a href="${esc(ctx.url())}">Explorează cronicile</a></p></div></div>`;
}
export function contact(ctx) {
  return `<div class="page-width content-section simple-page"><a class="breadcrumb" href="${esc(ctx.url())}">Acasă</a><h1>Contact</h1><div class="prose">${CONTACT_EMAIL ? `<p>Pentru sugestii sau mesaje către redacție: <a href="mailto:${esc(CONTACT_EMAIL)}">${esc(CONTACT_EMAIL)}</a>.</p>` : '<p>Adresa de contact a redacției va fi adăugată înainte de lansare.</p>'}<p><a href="${esc(ctx.url())}">Înapoi la cronici</a></p></div></div>`;
}
export function notFound(ctx){
  return `<div class="page-width simple-page content-section"><h1>Pagina nu a fost găsită.</h1><p>Articolul s-ar putea să fi fost mutat.</p><a class="read-link" href="${esc(ctx.url())}">Înapoi la prima pagină</a></div>`;
}
