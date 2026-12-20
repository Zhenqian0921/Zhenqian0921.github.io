import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { remarkMermaid } from './src/plugins/remark-mermaid.mjs';
import { rehypeImgAttrs } from './src/plugins/rehype-img-attrs.mjs';

export default defineConfig({
  vite: {
    server: {
      fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.admin-data/**'] },
    },
  },
  site: 'https://zhenqian0921.github.io',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/404/') && !page.endsWith('/404.html'),
    }),
  ],
  markdown: {
    remarkPlugins: [remarkMermaid, remarkMath],
    rehypePlugins: [[rehypeKatex, { strict: false, trust: true }], rehypeImgAttrs],
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark-dimmed',
      },
      wrap: false,
    },
  },
});
