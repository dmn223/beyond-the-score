// Old category and archive links open the corresponding filter on the single feed.
const legacyHome = document.querySelector('[data-legacy-home]');
if (legacyHome) {
  const params = new URLSearchParams(location.search);
  const target = new URL(legacyHome.dataset.legacyHome, location.href);
  const folder = legacyHome.dataset.legacyFolder || params.get('folder') || params.get('category');
  if (folder) target.searchParams.set('folder', folder);
  if (params.get('page')) target.searchParams.set('page', params.get('page'));
  location.replace(target.href);
}

const folderTree = document.querySelector('#folders');
if (folderTree) {
  const buttons = [...folderTree.querySelectorAll('[data-folder]')];
  const grid = document.querySelector('#archive-grid');
  const cards = [...grid.querySelectorAll('[data-article]')];
  const pageSize = Math.max(1, Number(grid.dataset.pageSize) || 6);
  const count = document.querySelector('#result-count');
  const title = document.querySelector('#archive-title');
  const empty = document.querySelector('#no-results');
  const pagination = document.querySelector('#pagination');
  const branches = buttons.filter(button => button.hasAttribute('aria-controls'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let selectedPath = '';
  let page = 1;

  function expand(button, open) {
    button.setAttribute('aria-expanded', String(open));
    const container = document.getElementById(button.getAttribute('aria-controls'));
    container.dataset.open = String(open);
    container.inert = !open;
  }
  function pageItems(totalPages, current) {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_,i) => i+1);
    const numbers = [...new Set([1, totalPages, current-1, current, current+1].filter(n=>n>=1 && n<=totalPages))].sort((a,b)=>a-b);
    const items = [];
    for (const n of numbers) {
      const previous = items.at(-1);
      if (typeof previous === 'number' && n-previous > 1) {
        if (n-previous === 2) items.push(previous+1);
        else items.push('…');
      }
      items.push(n);
    }
    return items;
  }
  function updateUrl(mode) {
    if (location.protocol === 'file:' || !mode) return;
    const next = new URL(location.href);
    ['category','q','year'].forEach(key=>next.searchParams.delete(key));
    if (selectedPath) next.searchParams.set('folder', selectedPath); else next.searchParams.delete('folder');
    if (page > 1) next.searchParams.set('page', String(page)); else next.searchParams.delete('page');
    if (next.href !== location.href) history[mode === 'push' ? 'pushState' : 'replaceState'](null, '', next);
  }
  function navigatePage(nextPage) {
    if (nextPage === page) return;
    render(nextPage, true, 'push');
    title.focus({preventScroll:true});
    title.scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth',block:'start'});
  }
  function pageButton(label, number, {disabled=false, current=false, numeric=false}={}) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = numeric ? 'page-number' : 'page-step';
    button.textContent = label;
    button.disabled = disabled;
    if (numeric) button.setAttribute('aria-label', 'Pagina '+number);
    if (current) button.setAttribute('aria-current','page');
    button.addEventListener('click',()=>navigatePage(number));
    return button;
  }
  function renderPagination(total) {
    pagination.replaceChildren();
    pagination.hidden = total === 0;
    if (!total) return;
    const totalPages = Math.ceil(total/pageSize);
    pagination.append(pageButton('Anterior',page-1,{disabled:page===1}));
    for (const item of pageItems(totalPages,page)) {
      if (typeof item === 'number') pagination.append(pageButton(String(item),item,{current:item===page,numeric:true}));
      else {
        const ellipsis = document.createElement('span');
        ellipsis.className='page-ellipsis';
        ellipsis.textContent='…';
        ellipsis.setAttribute('aria-hidden','true');
        pagination.append(ellipsis);
      }
    }
    pagination.append(pageButton('Următor',page+1,{disabled:page>=totalPages}));
  }
  function render(requestedPage=1, animate=false, historyMode='') {
    const filtered = cards.filter(card=>!selectedPath || card.dataset.folderPath===selectedPath || card.dataset.folderPath.startsWith(selectedPath+'/'));
    const total = filtered.length;
    const totalPages = Math.max(1,Math.ceil(total/pageSize));
    page = Math.max(1, Math.min(totalPages, Number.isInteger(requestedPage)?requestedPage:1));
    const visible = new Set(filtered.slice((page-1)*pageSize,page*pageSize));
    let index = 0;
    for (const card of cards) {
      const show = visible.has(card);
      const wasHidden = card.hidden;
      card.hidden = !show;
      if (show && wasHidden && animate && !reducedMotion.matches && card.animate) {
        card.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:320,delay:Math.min(index*35,140),easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
        index++;
      }
    }
    count.textContent = total === 1 ? '1 articol' : total + ' articole';
    empty.hidden = total !== 0;
    renderPagination(total);
    updateUrl(historyMode);
  }
  function select(path, requestedPage=1, historyMode='', toggleBranch=false) {
    const button = buttons.find(btn=>btn.dataset.folder===path) || buttons[0];
    const wasSelected = button.dataset.folder===selectedPath;
    selectedPath = button.dataset.folder;
    buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===button)));
    title.textContent = button.dataset.folderLabel;
    for (const branch of branches) {
      const container = document.getElementById(branch.getAttribute('aria-controls'));
      if (container.contains(button)) expand(branch,true);
    }
    if (button.hasAttribute('aria-controls')) {
      const isOpen = button.getAttribute('aria-expanded')==='true';
      expand(button,toggleBranch && wasSelected ? !isOpen : true);
    }
    render(requestedPage,Boolean(historyMode && historyMode!=='replace'),historyMode);
  }
  buttons.forEach(btn=>btn.addEventListener('click',()=>select(btn.dataset.folder,btn.dataset.folder===selectedPath?page:1,'push',true)));
  function fromUrl() {
    const params = new URLSearchParams(location.search);
    select(params.get('folder') || params.get('category') || '', Number(params.get('page') || 1),'replace');
  }
  window.addEventListener('popstate',fromUrl);
  fromUrl();
}

document.querySelectorAll('[data-copy-link]').forEach(button => button.addEventListener('click', async () => {
  const status=button.parentElement.querySelector('.copy-status');
  try { await navigator.clipboard.writeText(location.href); status.textContent='Link copiat.'; }
  catch { status.textContent='Copiază adresa din bara browserului.'; }
}));
