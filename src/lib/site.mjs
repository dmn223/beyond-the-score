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
const arrow = '<span class="arrow" aria-hidden="true">↗</span>';
const folderIcon = '<span class="folder-icon" aria-hidden="true"></span>';

export function header(ctx) {
  const items = [{ slug:'', name:'Acasă' }, ...categories, { slug:'arhiva', name:'Arhivă' }];
  const links = items.map(c => {
    const active = c.slug ? ctx.current === c.slug : !ctx.current;
    return `<a href="${esc(ctx.url(c.slug ? c.slug + '/' : ''))}"${active ? ' aria-current="page"' : ''}>${esc(c.name)}</a>`;
  }).join('');
  return `<header class="masthead">
    <div class="page-width topbar"><a class="eyebrow top-tag" href="${esc(ctx.url('despre/'))}">Revistă sportivă independentă</a><a href="${esc(ctx.url('despre/'))}" class="top-link">Despre proiect ${arrow}</a></div>
    <div class="page-width brandline"><a href="${esc(ctx.url())}" class="brand" aria-label="Victrix Media, acasă">Victrix<span> Media</span><span class="brand-dot">.</span></a><p class="tagline">Poveștile din spatele rezultatului.</p></div>
    <div class="nav-wrap"><div class="page-width nav-inner"><nav aria-label="Navigare principală">${links}</nav></div></div>
  </header>`;
}
export function footer(ctx) {
  return `<footer class="footer"><div class="page-width footer-inner"><div><a class="footer-brand" href="${esc(ctx.url())}">Victrix Media<span>.</span></a><p>${categories.map(c=>esc(c.name)).join('. ')}.</p></div><div class="footer-links"><a href="${esc(ctx.url('despre/'))}">Despre</a><a href="${esc(ctx.url('contact/'))}">Contact</a><a href="${esc(ctx.url('arhiva/'))}">Arhivă</a></div><div class="footer-note">© 2026 Victrix Media. All rights reserved. Republicarea articolelor fără acordul autorului este interzisă.${ctx.posts.some(p => p.demo) ? '<br>Articolele marcate „Demo” sunt exemple editoriale.' : ''}</div></div></footer>`;
}
export function cover(ctx, post, className = '', lazy = true) {
  const atlas = ctx.url('images/sports-atlas.png');
  const alt = esc(post.imageAlt || categoryName(post.category));
  if (post.image) {
    return `<div class="cover ${className}"><img src="${esc(ctx.url(post.image))}" alt="${alt}" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"></div>`;
  }
  if (!['tenis','fotbal','patinaj-artistic','sah'].includes(post.category)) return `<div class="cover cover-placeholder ${className}"><span>${esc(categoryName(post.category))}</span></div>`;
  return `<div role="img" aria-label="${alt}" class="cover atlas atlas-${esc(post.category)} ${className}" style="--atlas:url('${esc(atlas)}')"></div>`;
}
function metadata(post) {
  return `<div class="meta"><span>${esc(post.author)}</span><span class="dot">·</span><time datetime="${esc(post.date)}">${esc(formatDate(post.date))}</time><span class="dot">·</span><span>${post.minutes} min</span>${post.demo ? '<span class="demo-label">Demo</span>' : ''}</div>`;
}
function categoryLine(ctx,p) {
  return `<div class="category-line"><a href="${esc(ctx.url(p.category+'/'))}">${esc(categoryName(p.category))}</a>${p.competition ? `<span class="dot">/</span><span>${esc(p.competition)}</span>` : ''}</div>`;
}
export function card(ctx, post, { compact = false } = {}) {
  const href = esc(articleUrl(ctx,post));
  return `<article class="story-card${compact ? ' compact-card' : ''}" data-article data-title="${esc(post.title)}" data-description="${esc(post.description)}" data-category="${esc(post.category)}" data-folder-path="${esc(folderPath(post))}" data-competition="${esc(post.competition)}" data-author="${esc(post.author)}" data-year="${esc(post.date.slice(0,4))}">
    <a class="cover-link" href="${href}" tabindex="-1" aria-hidden="true">${cover(ctx,post)}</a>
    <div class="card-content">${categoryLine(ctx,post)}<h3><a href="${href}">${esc(post.title)}</a></h3>${compact?'':`<p>${esc(post.description)}</p>`}${metadata(post)}</div>
  </article>`;
}
function sectionHead(title, link='', label='Toate articolele') {
  return `<div class="section-head"><h2>${esc(title)}</h2>${link ? `<a class="section-link" href="${esc(link)}">${esc(label)} ${arrow}</a>` : ''}</div>`;
}
function empty() { return '<p class="empty">Încă nu există articole publicate. Revino în curând.</p>'; }
export function home(ctx) {
  const main = ctx.posts.find(p=>p.featured) || ctx.posts[0];
  if(!main) return `<section class="page-width content-section"><h1>Ultimele cronici</h1>${empty()}</section>`;
  const others=ctx.posts.filter(p=>p.slug!==main.slug);
  return `<div class="page-width home">
    <section class="feature"><a class="feature-image" href="${esc(articleUrl(ctx,main))}" tabindex="-1" aria-hidden="true">${cover(ctx,main,'hero-cover',false)}</a><div class="feature-copy"><div class="featured-label"><span></span> Cronica zilei</div>${categoryLine(ctx,main)}<h1><a href="${esc(articleUrl(ctx,main))}">${esc(main.title)}</a></h1><p class="feature-description">${esc(main.description)}</p>${metadata(main)}<a class="read-link" href="${esc(articleUrl(ctx,main))}">Citește cronica <span aria-hidden="true">→</span></a></div></section>
    <section class="content-section">${sectionHead('Ultimele cronici',ctx.url('arhiva/'))}<div class="story-grid">${others.length ? others.slice(0,6).map(p=>card(ctx,p)).join('') : empty()}</div></section>
    <section class="content-section categories-overview">${sectionHead('Explorează după sport')}<div class="category-grid">${categories.map(c=>{const n=ctx.posts.filter(p=>p.category===c.slug).length;return `<a href="${esc(ctx.url(c.slug+'/'))}" class="category-tile"><div><strong>${esc(c.name)}</strong><small>${n} ${n===1?'articol':'articole'}</small></div>${arrow}</a>`;}).join('')}</div></section>
  </div>`;
}
function categoryIntro() {
  return { tenis:'Cronici și analize ale meciurilor, turneelor și rivalităților de pe teren.', fotbal:'Meciuri, tactică, povești și perspective din fotbal.', 'patinaj-artistic':'Performanța de pe gheață, între tehnică și expresie artistică.', sah:'Partide, idei și deciziile din spatele mutărilor.' };
}
export function listing(ctx, category) {
  const list=ctx.posts.filter(p=>p.category===category);
  return `<div class="page-width content-section listing"><a class="breadcrumb" href="${esc(ctx.url())}">Acasă</a><div class="page-heading"><h1>${esc(categoryName(category))}</h1><p>${esc(categoryIntro()[category] || `Cronici și articole despre ${categoryName(category)}.`)}</p></div>${sectionHead('Cronici')}<div class="story-grid">${list.length?list.map(p=>card(ctx,p)).join(''):empty()}</div></div>`;
}
function renderFolderTree(ctx, nodes, parent = '', depth = 0) {
  return '<ul class="folder-tree'+(depth?' folder-children':'')+'">'+nodes.map(node=>{
    const path = parent ? parent+'/'+node.slug : node.slug;
    const children = node.children || [];
    const branch = children.length>0;
    const open = depth === 0;
    const id = 'folder-children-'+path.replace(/\//g,'--');
    const count = ctx.posts.filter(p=>inFolder(folderPath(p),path)).length;
    const toggle = branch ? '<button type="button" class="folder-toggle" aria-label="Extinde sau restrânge '+esc(node.name)+'" aria-expanded="'+open+'" aria-controls="'+esc(id)+'"><span aria-hidden="true">▸</span></button>' : '<span class="folder-spacer" aria-hidden="true"></span>';
    return '<li><div class="folder-row">'+toggle+'<button type="button" class="folder-select" data-folder="'+esc(path)+'" data-folder-label="'+esc(node.name)+'" aria-pressed="false">'+folderIcon+'<span class="folder-name">'+esc(node.name)+'</span><span class="folder-count">'+count+'</span></button></div>'+(branch?'<div id="'+esc(id)+'" '+(open?'':'hidden')+'>'+renderFolderTree(ctx,children,path,depth+1)+'</div>':'')+'</li>';
  }).join('')+'</ul>';
}
export function archive(ctx) {
  return '<div class="page-width content-section listing"><a class="breadcrumb" href="'+esc(ctx.url())+'">Acasă</a><div class="page-heading"><h1>Arhivă</h1><p>Explorează toate cronicile publicate.</p></div><div class="archive-layout"><section class="archive-results" aria-labelledby="archive-title"><div class="archive-results-heading"><h2 id="archive-title">Toate articolele</h2><p id="result-count" class="result-count" aria-live="polite">'+ctx.posts.length+' '+(ctx.posts.length===1?'articol':'articole')+'</p></div><div class="story-grid" id="archive-grid">'+ctx.posts.map(p=>card(ctx,p)).join('')+'</div><p class="empty" id="no-results" '+(ctx.posts.length?'hidden':'')+'>Nu există încă articole în acest director.</p></section><aside class="archive-sidebar" id="folders" aria-label="Directoarele arhivei"><button class="folder-select folder-all" type="button" data-folder="" data-folder-label="Toate articolele" aria-pressed="true">'+folderIcon+'<span class="folder-name">Toate articolele</span><span class="folder-count">'+ctx.posts.length+'</span></button>'+renderFolderTree(ctx,categories)+'</aside></div></div>';
}
export function articleHeader(ctx,p) {
  return `<div class="article-intro"><div class="breadcrumbs"><a href="${esc(ctx.url())}">Acasă</a> <span>›</span> <a href="${esc(ctx.url(p.category+'/'))}">${esc(categoryName(p.category))}</a></div>${categoryLine(ctx,p)}<h1>${esc(p.title)}</h1><p class="dek">${esc(p.description)}</p>${metadata(p)}<button class="copy-link" type="button" data-copy-link>Copiază linkul <span aria-hidden="true">↗</span></button><span class="copy-status" role="status" aria-live="polite"></span></div><figure class="article-figure">${cover(ctx,p,'article-cover',false)}<figcaption>${esc(p.imageCredit || (!p.image ? 'Imagine ilustrativă generată cu AI.' : ''))}</figcaption></figure>${p.demo?'<div class="demo-note">Articol demonstrativ — text ilustrativ, nu relatarea unui eveniment real.</div>':''}`;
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
  return photoGallery(ctx,p) + (list.length ? `<section class="content-section page-width">${sectionHead('Mai multe cronici',ctx.url('arhiva/'))}<div class="story-grid">${list.map(x=>card(ctx,x,{compact:true})).join('')}</div></section>` : '');
}
export function about(ctx) {
  return `<div class="page-width content-section simple-page"><a class="breadcrumb" href="${esc(ctx.url())}">Acasă</a><h1>Despre Victrix Media</h1><div class="prose"><p>Victrix Media este o revistă sportivă independentă dedicată poveștilor din spatele rezultatelor.</p><p>Tenisul, fotbalul, patinajul artistic și șahul au în comun mai mult decât competiția. Aici explorăm momentele decisive, tactica, emoția și perspectivele care merită un text mai amplu decât un simplu scor.</p><h2>Ce găsești aici</h2><ul><li>Cronici și analize.</li><li>Opinii și eseuri despre sport.</li><li>O arhivă organizată pe sporturi și competiții.</li></ul><p><a href="${esc(ctx.url('arhiva/'))}">Explorează arhiva →</a></p></div></div>`;
}
export function contact(ctx) {
  return `<div class="page-width content-section simple-page"><a class="breadcrumb" href="${esc(ctx.url())}">Acasă</a><h1>Contact</h1><div class="prose">${CONTACT_EMAIL ? `<p>Pentru sugestii sau mesaje către redacție: <a href="mailto:${esc(CONTACT_EMAIL)}">${esc(CONTACT_EMAIL)}</a>.</p>` : '<p>Adresa de contact a redacției va fi adăugată înainte de lansare.</p>'}<p><a href="${esc(ctx.url())}">Înapoi la cronici →</a></p></div></div>`;
}
export function notFound(ctx){
  return `<div class="page-width simple-page content-section"><h1>Pagina nu a fost găsită.</h1><p>Articolul s-ar putea să fi fost mutat.</p><a class="read-link" href="${esc(ctx.url())}">Înapoi la prima pagină →</a></div>`;
}
