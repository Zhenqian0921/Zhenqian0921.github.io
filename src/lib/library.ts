import { getCollection, type CollectionEntry } from 'astro:content';
export type Post = CollectionEntry<'posts'>;
export const series = [
  { id:'simcenter-sst', title:'Simcenter 3D SST 深度译注', status:'第一期完结', intro:'从软件选型、辐射计算到试验修正，附术语表与原始资料。' },
  { id:'numerical-notes', title:'可以手算的数值实验', status:'连载中', intro:'用短小的 Python 程序和解析解，检查计算结果是否可信。' }
];
export const tagUrl = (tag:string) => '/tags/#' + encodeURIComponent(tag);
export const postUrl = (p:Post) => '/posts/' + p.id + '/';
export async function library() {
  const posts = (await getCollection('posts')).sort((a,b) =>
    +b.data.pubDate - +a.data.pubDate || b.id.localeCompare(a.id));
  const collections = series.map(s => {
    const members = posts.filter(p => p.data.seriesId === s.id)
      .sort((a,b) => a.data.seriesOrder! - b.data.seriesOrder!);
    members.forEach((p,i) => {
      if (p.data.seriesOrder !== i+1) throw Error('Invalid series order: '+p.id);
    });
    return {...s, members, url:'/series/'+s.id+'/'};
  });
  for (const p of posts) {
    if (p.data.seriesId && !series.some(s => s.id===p.data.seriesId)) throw Error('Unknown series: '+p.id);
    for (const id of p.data.related) if (id===p.id || !posts.some(q=>q.id===id)) throw Error('Invalid related post: '+id);
  }
  return { posts, collections };
}
