# Victrix Media

Revistă sportivă independentă, cu design editorial original și patru categorii: tenis, fotbal, patinaj artistic și șah. Interfața și articolele de exemplu sunt în română.

## 1. Vezi site-ul înainte de publicare

În pachet, deschide `dist-preview/index.html` în browser (dublu clic). Aceasta este o previzualizare statică realizată din aceleași șabloane, stiluri și articole. Arborele de directoare de pe pagina principală și paginarea funcționează și offline.

Pentru experiența completă cu Astro:

1. Instalează Node.js LTS (include npm) de la https://nodejs.org/.
2. Deschide folderul proiectului în VS Code.
3. În terminal, rulează:

```powershell
npm install
npm run dev
```

4. Deschide adresa locală afișată în terminal (de regulă http://localhost:4321/).

Pentru a verifica varianta de producție:

```powershell
npm run build
npm run preview
```

Opțional, fără npm și după ce ai instalat Node.js, regenerează previzualizarea offline:

```powershell
node scripts/preview.mjs
```

Aceasta acceptă doar Markdown de bază; Astro acceptă sintaxa completă. Dacă ai șters articole, șterge manual folderul `dist-preview` înainte să regenerezi previzualizarea, pentru a elimina fișierele vechi.

## 2. Publică gratuit pe GitHub Pages (o singură dată)

1. Creează un cont pe https://github.com/ dacă nu ai deja unul.
2. Creează un repository **Public**, gol, numit de exemplu `victrix-media`. Nu inițializa cu README sau alte fișiere.
3. Poți folosi GitHub Desktop (https://desktop.github.com/) sau terminalul. Pentru terminal, din folderul proiectului:

```powershell
git init
git add .
git commit -m "Initial website"
git branch -M main
git remote add origin https://github.com/USERNAME/victrix-media.git
git push -u origin main
```

Înlocuiește USERNAME și numele repository-ului cu cele alese. Autentifică-te în GitHub când ți se cere. Fișierele din `.github/workflows/` trebuie să fie incluse: ele pornesc publicarea. Nu încărca `node_modules`, `dist` sau `dist-preview`.

4. În repository, deschide **Settings → Pages → Build and deployment → Source → GitHub Actions**.
5. Intră în fila **Actions** și selectează workflow-ul „Publish Victrix Media”. Dacă prima rulare a eșuat înainte de activarea Pages, alege **Run workflow** sau reia rularea.
6. După o rulare reușită, în Settings → Pages vei vedea adresa publică, de exemplu:

   `https://USERNAME.github.io/victrix-media/`

   Dacă alegi repository-ul special `USERNAME.github.io`, adresa va fi direct `https://USERNAME.github.io/`. Configurația Astro detectează automat calea GitHub Pages în workflow.

GitHub Pages gratuit necesită un repository public, potrivit unui blog personal necomercial. Nu pune în proiect date private, parole sau chei API.

## 3. Cum public un articol nou, direct din GitHub?

Nu trebuie să modifici HTML-ul, pagina principală sau meniurile.

1. Deschide repository-ul și folderul `src/content/articles/`.
2. Apasă **Add file → Create new file**.
3. Scrie un nume de fișier unic, de exemplu `finala-la-wimbledon.md`. Folosește litere mici, fără diacritice, cu cratime.
4. Copiază modelul de mai jos și înlocuiește câmpurile.
5. Scrie articolul sub al doilea separator `---`.
6. Apasă **Commit changes** și confirmă publicarea pe ramura main. Workflow-ul GitHub Actions reconstruiește site-ul automat. Verifică fila Actions; după succes, articolul apare pe pagina principală și în directorul său.

### Model pentru articol

```markdown
---
title: "Titlul cronicii tale"
description: "Un rezumat scurt care apare pe prima pagină."
date: "2026-12-23"
author: "Numele autorului"
category: "tenis"
folder: "grand-slam/wimbledon"
competition: "Wimbledon"
image: ""
imageAlt: "Descrierea imaginii."
imageCredit: "Foto: autorul fotografiei / sursa."
featured: false
draft: false
demo: false
---

Primul paragraf al articolului.

## Un subtitlu

Textul cronicii. Poți folosi **bold**, *italic* sau
[un link către o sursă](https://example.com/).

> Un citat relevant.
```

**Important:** păstrează ghilimelele pentru dată (format AAAA-LL-ZZ). Valoarea `category` este slug-ul unui sport din `src/lib/archive-tree.mjs`. Câmpul opțional `folder` indică subdirectorul din sportul respectiv, de exemplu `grand-slam/wimbledon`. Omiterea lui (sau `folder: ""`) plasează articolul direct în sport. Slug-urile se scriu exact ca în configurație.

### Cum adaugi directoare și subdirectoare

Deschide fișierul **`src/lib/archive-tree.mjs`**. Acolo se definește întregul arbore: lista `categories` conține directoarele principale; fiecare obiect poate avea propria listă `children`. De exemplu, poți adăuga în lista unui sport:

```js
{ slug: 'turnee', name: 'Turnee', children: [
  { slug: '2027', name: 'Sezonul 2027', children: [
    { slug: 'finale', name: 'Finale și semifinale' },
  ] },
] },
```

- `name`: orice denumire afișată vizitatorilor, inclusiv spații și diacritice.
- `slug`: identificator unic între directoarele de pe același nivel, cu litere mici, cifre și cratime.
- `children`: alte directoare, la oricâte niveluri. Un director gol este afișat cu 0 articole.
- Poți adăuga un sport nou în lista principală; arborele de directoare de pe pagina principală se actualizează automat.
- Pentru articolul din exemplul Turnee, în sportul ales scrii `folder: "turnee/2027/finale"`. Articolele rămân fișiere Markdown în `src/content/articles/`; organizarea lor în arbore se face prin câmpurile `category` și `folder`.
- După editare, efectuează Commit changes; GitHub Actions publică modificarea automat. Pe site, vizitatorii pot doar deschide și selecta directoarele, nu le pot modifica.
- Pentru a redenumi un director, schimbă doar `name`. Dacă schimbi și `slug`, actualizează căile articolelor care îl folosesc înainte de următorul build.

### Adăugarea fotografiilor — copertă și galerie automată

Pentru fiecare articol există un folder foto separat în `public/images/articles/`, denumit exact ca fișierul Markdown, fără extensia `.md`. De exemplu:

```text
src/content/articles/finala-la-wimbledon.md
public/images/articles/finala-la-wimbledon/
  cover.jpg
  01-incalzire.jpg
  02-finala.jpg
  03-premiere.jpg
```

**Direct în GitHub:**

1. Creează articolul Markdown cu un nume unic.
2. În `public/images/articles/`, creează folderul cu același nume: **Add file → Create new file**, scrie de exemplu `finala-la-wimbledon/.gitkeep` în câmpul numelui și apasă **Commit changes**. Dacă folderul există deja, sari peste acest pas.
3. Deschide folderul nou, alege **Add file → Upload files** și selectează toate fotografiile din calculator. Apasă **Commit changes**.
4. Numește fotografia principală `cover.jpg` (sau `cover.webp`, `coperta.png` etc.). Prima imagine după nume va fi aleasă automat dacă nu există o copertă. Celelalte imagini apar automat, în ordinea numelor, la finalul articolului, în secțiunea Galerie foto. Nu trebuie să scrii căi de fișiere sau să modifici HTML.
5. Poți lăsa câmpul `image` gol sau îl poți omite. Dacă vrei să alegi o altă copertă, scrie doar numele fișierului: `image: "02-finala.jpg"`. Căile vechi din `public/images/` și URL-urile HTTPS rămân compatibile.

Formate acceptate: JPG, JPEG, PNG, WebP, AVIF, GIF. Pentru încărcare rapidă, recomandăm imagini WebP/JPG comprimate. Fără poze, articolul folosește imaginea ilustrativă implicită. Folosește doar fotografii proprii sau pentru care ai dreptul de publicare.

#### Descrieri și credite (opțional)

Folosește câmpurile `imageAlt` și `imageCredit` din articol pentru copertă. Dacă vrei descrieri, legende și credite individuale, creează în același dosar fișierul `photos.json`:

```json
{
  "cover.jpg": { "alt": "Jucător pe teren", "credit": "Foto: fotograful" },
  "01-incalzire.jpg": {
    "alt": "Jucătorii la încălzire",
    "caption": "Încălzirea dinaintea finalei",
    "credit": "Foto: fotograful"
  }
}
```

Nu este nevoie de acest fișier pentru a afișa galeria. Câmpurile sunt opționale. Pentru o fotografie integrată într-un paragraf, poți folosi un URL HTTPS autorizat în sintaxa Markdown standard.

**featured: true** — recomandă articolul ca principal. Dacă există mai multe articole marcate, este ales cel mai recent după dată. Revino la `false` pentru articolele vechi.

**draft: true** — exclude articolul din site. Atenție: conținutul rămâne vizibil în repository-ul public; nu folosi această opțiune pentru texte secrete sau sensibile.

**demo: true** — afișează eticheta „Demo” și avertismentul că este un exemplu. Nu folosi pentru cronicile tale reale.

## 4. Publică din VS Code (alternativ)

Deschide proiectul, adaugă fișierul Markdown în `src/content/articles/`, imaginea în `public/images/` și verifică prin `npm run dev`. Apoi:

```powershell
git add .
git commit -m "Adaug o nouă cronică"
git push
```

Poți face aceiași pași din interfața Source Control din VS Code sau GitHub Desktop. Nu trebuie să rulezi manual build-ul pe GitHub.

## 5. Personalizare înainte de lansare

Pagina principală afișează patru articole pe pagină. Pentru a schimba numărul, modifică atributul `data-page-size` din funcția `home()` din `src/lib/site.mjs`. Filtrarea pe directoare și paginarea folosesc aceeași listă de cronici.

- Înlocuiește sau șterge cele patru fișiere demonstrative din `src/content/articles/`.
- Numele și informațiile de contact: `src/lib/site.mjs`; sporturile și arborele de directoare: `src/lib/archive-tree.mjs`. Dacă schimbi marca, actualizează și titlul din `README.md`, `package.json`, favorit și textul masthead/footer din același modul.
- Culori, tipografie și layout: `public/styles.css`.
- Adresa de e-mail (dacă vrei să fie publică): variabila `CONTACT_EMAIL` din `src/lib/site.mjs`. Pagina Contact nu trimite formulare.
- Descrierea proiectului: funcția `about()` din același fișier.
- Configurația de publicare: `astro.config.mjs` și `.github/workflows/deploy.yml`.

## 6. Documentație oficială

- Astro: https://docs.astro.build/
- GitHub Pages: https://docs.github.com/en/pages/quickstart
- Astro pe GitHub Pages: https://docs.astro.build/en/guides/deploy/github/

## Starea proiectului

Site-ul conține exemple, arhivă cu arbore de directoare, navigare pe categorii, pagini individuale, articole recomandate și design responsiv. Nu include conturi, comentarii, panou CMS sau server. Publicarea din GitHub este metoda de administrare pentru versiunea inițială.

Build-ul Astro complet este rulat automat de GitHub Actions; previzualizarea statică poate fi generată și local.

## Drepturi de autor

© 2026 Victrix Media. All rights reserved. Republicarea articolelor fără acordul autorului este interzisă.
