export const BRAND = 'Beyond the Score';
// Setează aici adresa redacției dacă dorești să o publici.
export const CONTACT_EMAIL = '';
export const categories = [
  { slug: 'tenis', name: 'Tenis' },
  { slug: 'fotbal', name: 'Fotbal' },
  { slug: 'patinaj-artistic', name: 'Patinaj artistic' },
  { slug: 'sah', name: 'Șah' },
];
export const categoryName = slug => categories.find(c => c.slug === slug)?.name || slug;
export const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
export const formatDate = date => new Intl.DateTimeFormat('ro-RO', { day:'numeric', month:'long', year:'numeric', timeZone:'UTC' }).format(new Date(date + 'T12:00:00Z'));
export function normalizePosts(posts) {
  return posts.filter(p => !p.draft).map(p => ({
    ...p, competition: p.competition || '', image: p.image || '',
    imageAlt: p.imageAlt || '', imageCredit: p.imageCredit || '',
    minutes: Math.max(1, Math.ceil((p.body || '').split(/\s+/).filter(Boolean).length / 220)),
  })).sort((a,b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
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
const searchIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg>';

export function header(ctx) {
  const items = [{ slug:'', name:'Acasă' }, ...categories, { slug:'arhiva', name:'Arhivă' }];
  const links = items.map(c => {
    const active = c.slug ? ctx.current === c.slug : !ctx.current;
    return `<a href="${esc(ctx.url(c.slug ? c.slug + '/' : ''))}"${active ? ' aria-current="page"' : ''}>${esc(c.name)}</a>`;
  }).join('');
  return `<header class="masthead">
    <div class="page-width topbar"><a class="eyebrow top-tag" href="${esc(ctx.url('despre/'))}">Revistă sportivă independentă</a><a href="${esc(ctx.url('despre/'))}" class="top-link">Despre proiect ${arrow}</a></div>
    <div class="page-width brandline"><a href="${esc(ctx.url())}" class="brand" aria-label="Beyond the Score, acasă">Beyond<span> the </span>Score<span class="brand-dot">.</span></a><p class="tagline">Poveștile din spatele rezultatului.</p></div>
    <div class="nav-wrap"><div class="page-width nav-inner"><nav aria-label="Navigare principală">${links}</nav><a class="search-link" href="${esc(ctx.url('arhiva/'))}#search" aria-label="Caută articole">${searchIcon}<span>Caută</span></a></div></div>
  </header>`;
}
export function footer(ctx) {
  return `<footer class="footer"><div class="page-width footer-inner"><div><a class="footer-brand" href="${esc(ctx.url())}">Beyond the Score<span>.</span></a><p>Tenis. Fotbal. Patinaj artistic. Șah.</p></div><div class="footer-links"><a href="${esc(ctx.url('despre/'))}">Despre</a><a href="${esc(ctx.url('contact/'))}">Contact</a><a href="${esc(ctx.url('arhiva/'))}">Arhivă</a></div><div class="footer-note">© ${new Date().getFullYear()} Beyond the Score.${ctx.posts.some(p => p.demo) ? '<br>Articolele marcate „Demo” sunt exemple editoriale.' : ''}</div></div></footer>`;
}
export function cover(ctx, post, className = '', lazy = true) {
  const atlas = ctx.url('images/sports-atlas.png');
  const alt = esc(post.imageAlt || categoryName(post.category));
  if (post.image) {
    return `<div class="cover ${className}"><img src="${esc(ctx.url(post.image))}" alt="${alt}" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"></div>`;
  }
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
  return `<article class="story-card${compact ? ' compact-card' : ''}" data-article data-title="${esc(post.title)}" data-description="${esc(post.description)}" data-category="${esc(post.category)}" data-competition="${esc(post.competition)}" data-author="${esc(post.author)}" data-year="${esc(post.date.slice(0,4))}">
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
  return `<div class="page-width content-section listing"><a class="breadcrumb" href="${esc(ctx.url())}">Acasă</a><div class="page-heading"><h1>${esc(categoryName(category))}</h1><p>${esc(categoryIntro()[category])}</p></div>${sectionHead('Cronici')}<div class="story-grid">${list.length?list.map(p=>card(ctx,p)).join(''):empty()}</div></div>`;
}
export function archive(ctx) {
  const years=[...new Set(ctx.posts.map(p=>p.date.slice(0,4)))];
  return `<div class="page-width content-section listing"><a class="breadcrumb" href="${esc(ctx.url())}">Acasă</a><div class="page-heading"><h1>Arhivă</h1><p>Explorează toate cronicile publicate.</p></div><form class="filters" id="search" role="search"><label class="search-field" for="query">Caută<span class="search-input">${searchIcon}<input id="query" name="q" type="search" placeholder="Titlu, competiție, autor…"></span></label><label for="category">Sport<select id="category" name="category"><option value="">Toate sporturile</option>${categories.map(c=>`<option value="${c.slug}">${esc(c.name)}</option>`).join('')}</select></label><label for="year">An<select id="year" name="year"><option value="">Toți anii</option>${years.map(y=>`<option value="${y}">${y}</option>`).join('')}</select></label><button type="reset" class="reset-button">Resetează</button></form><p id="result-count" class="result-count" aria-live="polite">${ctx.posts.length} articole</p><div class="story-grid" id="archive-grid">${ctx.posts.map(p=>card(ctx,p)).join('')}</div><p class="empty" id="no-results" ${ctx.posts.length?'hidden':''}>Nu au fost găsite articole.</p></div>`;
}
export function articleHeader(ctx,p) {
  return `<div class="article-intro"><div class="breadcrumbs"><a href="${esc(ctx.url())}">Acasă</a> <span>›</span> <a href="${esc(ctx.url(p.category+'/'))}">${esc(categoryName(p.category))}</a></div>${categoryLine(ctx,p)}<h1>${esc(p.title)}</h1><p class="dek">${esc(p.description)}</p>${metadata(p)}<button class="copy-link" type="button" data-copy-link>Copiază linkul <span aria-hidden="true">↗</span></button><span class="copy-status" role="status" aria-live="polite"></span></div><figure class="article-figure">${cover(ctx,p,'article-cover',false)}<figcaption>${esc(p.imageCredit || (!p.image ? 'Imagine ilustrativă generată cu AI.' : ''))}</figcaption></figure>${p.demo?'<div class="demo-note">Articol demonstrativ — text ilustrativ, nu relatarea unui eveniment real.</div>':''}`;
}
export function related(ctx,p) {
  const same=ctx.posts.filter(x=>x.slug!==p.slug && x.category===p.category);
  const list=[...same,...ctx.posts.filter(x=>x.slug!==p.slug&&x.category!==p.category)].slice(0,3);
  return list.length ? `<section class="content-section page-width">${sectionHead('Mai multe cronici',ctx.url('arhiva/'))}<div class="story-grid">${list.map(x=>card(ctx,x,{compact:true})).join('')}</div></section>` : '';
}
export function about(ctx) {
  return `<div class="page-width content-section simple-page"><a class="breadcrumb" href="${esc(ctx.url())}">Acasă</a><h1>Despre Beyond the Score</h1><div class="prose"><p>Beyond the Score este o revistă sportivă independentă dedicată poveștilor din spatele rezultatelor.</p><p>Tenisul, fotbalul, patinajul artistic și șahul au în comun mai mult decât competiția. Aici explorăm momentele decisive, tactica, emoția și perspectivele care merită un text mai amplu decât un simplu scor.</p><h2>Ce găsești aici</h2><ul><li>Cronici și analize.</li><li>Opinii și eseuri despre sport.</li><li>O arhivă organizată pe sporturi și competiții.</li></ul><p><a href="${esc(ctx.url('arhiva/'))}">Explorează arhiva →</a></p></div></div>`;
}
export function contact(ctx) {
  return `<div class="page-width content-section simple-page"><a class="breadcrumb" href="${esc(ctx.url())}">Acasă</a><h1>Contact</h1><div class="prose">${CONTACT_EMAIL ? `<p>Pentru sugestii sau mesaje către redacție: <a href="mailto:${esc(CONTACT_EMAIL)}">${esc(CONTACT_EMAIL)}</a>.</p>` : '<p>Adresa de contact a redacției va fi adăugată înainte de lansare.</p>'}<p><a href="${esc(ctx.url())}">Înapoi la cronici →</a></p></div></div>`;
}
export function notFound(ctx){
  return `<div class="page-width simple-page content-section"><h1>Pagina nu a fost găsită.</h1><p>Articolul s-ar putea să fi fost mutat.</p><a class="read-link" href="${esc(ctx.url())}">Înapoi la prima pagină →</a></div>`;
}
