// The archive is a browsable, read-only tree; data lives in archive-tree.mjs.
const folderTree = document.querySelector('#folders');
if (folderTree) {
  const buttons = [...folderTree.querySelectorAll('[data-folder]')];
  const cards = [...document.querySelectorAll('#archive-grid [data-article]')];
  const count = document.querySelector('#result-count');
  const title = document.querySelector('#archive-title');
  const empty = document.querySelector('#no-results');
  const toggles = [...folderTree.querySelectorAll('.folder-toggle')];
  function expand(toggle, open) {
    toggle.setAttribute('aria-expanded', String(open));
    document.getElementById(toggle.getAttribute('aria-controls')).hidden = !open;
  }
  toggles.forEach(toggle => toggle.addEventListener('click', () => expand(toggle, toggle.getAttribute('aria-expanded') !== 'true')));
  function select(path, updateUrl = true) {
    const button = buttons.find(btn => btn.dataset.folder === path) || buttons[0];
    path = button.dataset.folder;
    buttons.forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
    title.textContent = button.dataset.folderLabel;
    // Open ancestors to make the chosen directory visible, even for direct links.
    for (const toggle of toggles) {
      const container = document.getElementById(toggle.getAttribute('aria-controls'));
      if (container.contains(button)) expand(toggle, true);
    }
    let n = 0;
    cards.forEach(card => {
      const cardPath = card.dataset.folderPath;
      const matched = !path || cardPath === path || cardPath.startsWith(path + '/');
      card.hidden = !matched;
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
  buttons.forEach(btn => btn.addEventListener('click', () => select(btn.dataset.folder)));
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
