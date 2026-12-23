// Configurează arborele arhivei aici. Numele afișat (name) este independent de slug.
// Adaugă oricâte directoare la rădăcină sau în children, la orice adâncime.
export const categories = [
  { slug: 'tenis', name: 'Tenis', children: [
    { slug: 'grand-slam', name: 'Grand Slam', children: [
      { slug: 'australian-open', name: 'Australian Open' },
      { slug: 'roland-garros', name: 'Roland-Garros' },
      { slug: 'wimbledon', name: 'Wimbledon' },
      { slug: 'us-open', name: 'US Open' },
    ] },
    { slug: 'editoriale', name: 'Editoriale' },
  ] },
  { slug: 'fotbal', name: 'Fotbal', children: [
    { slug: 'competitii', name: 'Competiții', children: [
      { slug: 'superliga', name: 'SuperLiga' },
      { slug: 'champions-league', name: 'Champions League' },
    ] },
    { slug: 'analize', name: 'Analize' },
  ] },
  { slug: 'patinaj-artistic', name: 'Patinaj artistic', children: [
    { slug: 'competitii', name: 'Competiții' },
    { slug: 'editoriale', name: 'Editoriale' },
  ] },
  { slug: 'sah', name: 'Șah', children: [
    { slug: 'turnee', name: 'Turnee' },
    { slug: 'editoriale', name: 'Editoriale' },
  ] },
];

// Slug = identificator tehnic stabil, unic între directoarele de pe același nivel.
const reserved = new Set(['arhiva', 'articole', 'contact', 'despre', '404', 'images']);
export const folderEntries = new Map();
function indexFolders(nodes, parent = '') {
  for (const node of nodes) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(node.slug) || typeof node.name !== 'string' || !node.name.trim()) {
      throw new Error(`Director invalid: ${JSON.stringify(node)}`);
    }
    if (!parent && reserved.has(node.slug)) throw new Error(`Slug rezervat: ${node.slug}`);
    const path = parent ? `${parent}/${node.slug}` : node.slug;
    if (folderEntries.has(path)) throw new Error(`Director duplicat: ${path}`);
    folderEntries.set(path, node);
    indexFolders(node.children || [], path);
  }
}
indexFolders(categories);

export const categoryName = slug => categories.find(c => c.slug === slug)?.name || slug;
export const folderPath = post => [post.category, post.folder].filter(Boolean).join('/');
export const inFolder = (path, selected) => !selected || path === selected || path.startsWith(selected + '/');
