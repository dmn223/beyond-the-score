/**
 * Optional, dependency-free preview for the included content.
 * The production site uses Astro's content collection + Markdown renderer.
 * This helper shares the production page templates and stylesheet, but only
 * supports basic Markdown. Use npm run dev for full Markdown rendering.
 */
import { readdir, readFile, mkdir, writeFile, cp } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BRAND, categories, esc, normalizePosts, makeContext, header, footer, home, listing, archive, articleHeader, related, about, contact, routeFor } from '../src/lib/site.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const output=join(root,'dist-preview');
const files=await readdir(join(root,'src','content','articles'));
const posts=normalizePosts(await Promise.all(files.filter(f=>f.endsWith('.md')).map(async filename=>{
  const raw=await readFile(join(root,'src','content','articles',filename),'utf8');
  const match=raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if(!match) throw Error('Frontmatter invalid: '+filename);
  const data={};
  for(const line of match[1].split(/\r?\n/)){
    const pair=line.match(/^([\w]+):\s*(.*?)\s*$/);
    if(!pair) continue;
    const [_,key,value]=pair;
    if(value.startsWith('"')) data[key]=JSON.parse(value);
    else if(value.startsWith("'")) data[key]=value.slice(1,-1).replace(/''/g,"'");
    else if(value==='true'||value==='false') data[key]=value==='true';
    else data[key]=value;
  }
  if(!data.title||!data.description||!data.date||!data.author||!categories.some(c=>c.slug===data.category)) throw Error('Date obligatorii lipsă în '+filename);
  return {...data,slug:filename.slice(0,-3),body:match[2]};
})),root);
// Basic plain-text Markdown rendering for the bundled offline preview.
function inline(s){
  return esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>').replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>');
}
function markdown(body){
  return body.trim().replace(/\r\n/g,'\n').split(/\n\s*\n/).map(block=>{
    const h=block.match(/^(#{1,6}) (.*)$/);
    if(h) return `<h${Math.max(2,h[1].length)}>${inline(h[2])}</h${Math.max(2,h[1].length)}>`;
    if(block.startsWith('> '))return `<blockquote><p>${inline(block.replace(/^>\s?/gm,''))}</p></blockquote>`;
    if(block.split('\n').every(line=>/^- /.test(line))) return '<ul>'+block.split('\n').map(line=>'<li>'+inline(line.slice(2))+'</li>').join('')+'</ul>';
    return '<p>'+inline(block.replace(/\n/g,' '))+'</p>';
  }).join('\n');
}
await mkdir(output,{recursive:true});
await cp(join(root,'public'),output,{recursive:true,force:true});
let count=0;
async function write(route,title,view,description='Cronici și analize sportive.'){
  const clean=route.replace(/^\/+|\/+$/g,'');
  const ctx=makeContext(posts,'/',clean,{relative:true});
  const html=`<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title===BRAND?title:title+' | '+BRAND)}</title><meta name="description" content="${esc(description)}"><link rel="icon" href="${esc(ctx.url('favicon.svg'))}" type="image/svg+xml"><link rel="stylesheet" href="${esc(ctx.url('styles.css'))}"></head><body><a class="skip-link" href="#main">Sari la conținut</a>${header(ctx)}<main id="main">${view(ctx)}</main>${footer(ctx)}<script src="${esc(ctx.url('site.js'))}" defer></script></body></html>`;
  const file=join(output,clean,'index.html');
  await mkdir(dirname(file),{recursive:true});
  await writeFile(file,html,'utf8');
  count++;
}
await write('',BRAND,home);
for(const category of categories) await write(category.slug,category.name,ctx=>listing(ctx,category.slug));
await write('arhiva','Arhivă',archive);
await write('despre','Despre',about);
await write('contact','Contact',contact);
for(const p of posts) await write(routeFor(p),p.title,ctx=>`<article class="page-width article-page">${articleHeader(ctx,p)}<div class="prose">${markdown(p.body)}</div></article>${related(ctx,p)}`,p.description);
console.log(`Previzualizare creată: ${count} pagini. Deschide ${join(output,'index.html')}`);
