// The archive is a browsable, read-only tree; data lives in archive-tree.mjs.
const folderTree = document.querySelector('#folders');
if (folderTree) {
  const buttons = [...folderTree.querySelectorAll('[data-folder]')];
  const cards = [...document.querySelectorAll('#archive-grid [data-article]')];
  const count = document.querySelector('#result-count');
  const title = document.querySelector('#archive-title');
  const empty = document.querySelector('#no-results');
  const branches = buttons.filter(button => button.hasAttribute('aria-controls'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function expand(button, open) {
    button.setAttribute('aria-expanded', String(open));
    const container = document.getElementById(button.getAttribute('aria-controls'));
    container.dataset.open = String(open);
    container.inert = !open;
  }
  function select(path, updateUrl = true, toggleBranch = false) {
    const button = buttons.find(btn => btn.dataset.folder === path) || buttons[0];
    path = button.dataset.folder;
    const wasSelected = button.getAttribute('aria-pressed') === 'true';
    buttons.forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
    title.textContent = button.dataset.folderLabel;
    // Open ancestors to make the chosen directory visible, even for direct links.
    for (const branch of branches) {
      const container = document.getElementById(branch.getAttribute('aria-controls'));
      if (container.contains(button)) expand(branch, true);
    }
    if (button.hasAttribute('aria-controls')) {
      const isOpen = button.getAttribute('aria-expanded') === 'true';
      expand(button, toggleBranch && wasSelected ? !isOpen : true);
    }
    let n = 0;
    cards.forEach(card => {
      const cardPath = card.dataset.folderPath;
      const matched = !path || cardPath === path || cardPath.startsWith(path + '/');
      const wasHidden = card.hidden;
      card.hidden = !matched;
      if (matched && wasHidden && updateUrl && !reducedMotion.matches && card.animate) {
        card.animate([{ opacity: 0, transform: 'translateY(7px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' });
      }
      if (matched) n++;
    });
    count.textContent = n === 1 ? '1 articol' : n + ' articole';
    empty.hidden = n !== 0;
    if (updateUrl && location.protocol !== 'file:') {
      const next = new URL(location.href);
      next.searchParams.delete('category');
      next.searchParams.delete('q');
      next.searchParams.delete('year');
      if (path) next.searchParams.set('folder', path); else next.searchParams.delete('folder');
      history.replaceState(null, '', next);
    }
  }
  buttons.forEach(btn => btn.addEventListener('click', () => select(btn.dataset.folder, true, true)));
  const params = new URLSearchParams(location.search);
  select(params.get('folder') || params.get('category') || '', false);
}

// Archive filters work locally, without a backend or a search service.
const search = document.querySelector('#search');
if (search) {
  const q = document.querySelector('#query');
  const sport = document.querySelector('#category');
  const year = document.querySelector('#year');
  const cards = [...document.querySelectorAll('#archive-grid [data-article]')];
  const count = document.querySelector('#result-count');
  const empty = document.querySelector('#no-results');
  const normalize = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const params = new URLSearchParams(location.search);
  q.value = params.get('q') || '';
  sport.value = params.get('category') || '';
  year.value = params.get('year') || '';
  function filter() {
    let n=0;
    for (const card of cards) {
      const {title,description,category,competition,author,year:date} = card.dataset;
      const haystack=normalize([title,description,category,competition,author].join(' '));
      const match = normalize(q.value).trim().split(/\s+/).every(word=>haystack.includes(word))
        && (!sport.value || sport.value===category) && (!year.value || year.value===date);
      card.hidden=!match;
      if(match) n++;
    }
    count.textContent=n===1?'1 articol':`${n} articole`;
    empty.hidden=n!==0;
    if(location.protocol!=='file:') {
      const next=new URL(location.href);
      for (const [k,v] of [['q',q.value],['category',sport.value],['year',year.value]]) v?next.searchParams.set(k,v):next.searchParams.delete(k);
      history.replaceState(null,'',next);
    }
  }
  search.addEventListener('input',filter);
  search.addEventListener('change',filter);
  search.addEventListener('submit',e=>{e.preventDefault();filter()});
  search.addEventListener('reset',()=>setTimeout(filter,0));
  filter();
  if(location.hash==='#search') q.focus();
}
document.querySelectorAll('[data-copy-link]').forEach(button => button.addEventListener('click', async () => {
  const status=button.parentElement.querySelector('.copy-status');
  try { await navigator.clipboard.writeText(location.href); status.textContent='Link copiat.'; }
  catch { status.textContent='Copiază adresa din bara browserului.'; }
}));
