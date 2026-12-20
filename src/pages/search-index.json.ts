import type { APIRoute } from 'astro';
import { getCollection, render } from 'astro:content';

function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*`_~|$]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const PAGE_URLS: Record<string, string> = {
  glossary: '/glossary/',
  'series-sst': '/series/simcenter-sst/',
};

export const GET: APIRoute = async () => {
  const posts = await getCollection('posts');
  const pages = await getCollection('pages');
  const entries = await Promise.all([...posts,...pages].map(async page=>{
    const {headings} = await render(page);
    const url = page.collection==='posts' ? '/posts/'+page.id+'/' : PAGE_URLS[page.id];
    if (!url) throw Error('Unmapped page in search index: ' + page.id);
    const category = page.collection==='posts' ? '文章' : '资料';
    const raw = (page.body??'').replace(/```[\s\S]*?```/g,' ');
    const chunks=raw.split(/^#{2,3}\s+.*$/gm);
    const outline=headings.filter(h=>h.depth===2 || h.depth===3);
    if (chunks.length !== outline.length+1) throw Error('Search outline mismatch: '+page.id);
    const base={title:page.data.title,url,category,excerpt:page.data.description,
      tags:page.collection==='posts'?page.data.tags:[],headings:[] as string[],body:stripMarkdown(chunks[0])};
    return [base,...outline.map((h,i)=>({
      ...base, title:h.text, category:page.data.title, tags:[], headings:[h.text],
      body:stripMarkdown(chunks[i+1]), url:url+'#'+encodeURIComponent(h.slug)
    }))];
  }));
  return new Response(JSON.stringify(entries.flat()),{headers:{'Content-Type':'application/json; charset=utf-8'}});
};
