import {getCollection,type CollectionEntry} from 'astro:content';
export async function getStaticPaths(){
  return (await getCollection('posts')).map(post=>({params:{slug:post.id},props:{post}}));
}
export function GET({props:{post}}:{props:{post:CollectionEntry<'posts'>}}){
  return new Response(['# '+post.data.title, post.data.description, post.body,
    ...post.data.attachments.map(a=>'['+a.label+']('+a.file+')')].join('\n\n'),
    {headers:{'Content-Type':'text/markdown; charset=utf-8'}});
}
