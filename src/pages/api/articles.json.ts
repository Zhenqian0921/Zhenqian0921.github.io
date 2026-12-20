import {library,postUrl} from '../../lib/library';
export async function GET(){
  const {posts,collections}=await library();
  const data=posts.map(p=>({
    id:p.id,title:p.data.title,description:p.data.description,url:postUrl(p),
    date:p.data.pubDate.toISOString().slice(0,10),
    series:collections.find(g=>g.id===p.data.seriesId)?.title ?? '独立文章',
    tags:p.data.tags,attachments:p.data.attachments,related:p.data.related,
    markdown:postUrl(p)+'index.md',revisions:p.data.revisions
  }));
  return Response.json(data);
}
