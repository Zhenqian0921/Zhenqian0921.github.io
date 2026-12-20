import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*`_~|$]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractHeadings(md: string): string[] {
  const matches = md.match(/^#{2,3}\s+(.+)$/gm) || [];
  return matches.map((m) => m.replace(/^#{2,3}\s+/, '').trim());
}

export const GET: APIRoute = async () => {
  const posts = (await getCollection('posts')).sort(
    (a, b) => (a.data.seriesOrder ?? 99) - (b.data.seriesOrder ?? 99)
  );
  const pages = await getCollection('pages');

  const entries = [
    ...posts.map((post) => {
      const plain = stripMarkdown(post.body ?? '');
      return {
        title: post.data.title,
        url: `/posts/${post.id}/`,
        category: post.data.seriesOrder ? `第 ${post.data.seriesOrder} 篇` : '文章',
        tags: post.data.tags,
        headings: extractHeadings(post.body ?? ''),
        excerpt: post.data.description,
        body: plain,
      };
    }),
    ...pages.map((page) => {
      const plain = stripMarkdown(page.body ?? '');
      const url = page.id === 'glossary' ? '/glossary/' : '/series/simcenter-sst/';
      const category = page.id === 'glossary' ? '术语表' : '专栏导航';
      return {
        title: page.data.title,
        url,
        category,
        tags: ['Simcenter 3D SST', category],
        headings: extractHeadings(page.body ?? ''),
        excerpt: page.data.description,
        body: plain,
      };
    }),
  ];

  return new Response(JSON.stringify(entries), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
