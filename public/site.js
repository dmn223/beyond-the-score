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
