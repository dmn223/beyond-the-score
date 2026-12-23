import { defineConfig } from 'astro/config';

const [owner, repo] = (process.env.GITHUB_REPOSITORY || '').split('/');
const isUserSite = owner && repo?.toLowerCase() === `${owner.toLowerCase()}.github.io`;

export default defineConfig({
  output: 'static',
  site: owner ? `https://${owner}.github.io` : undefined,
  base: owner && repo && !isUserSite ? `/${repo}/` : '/',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
