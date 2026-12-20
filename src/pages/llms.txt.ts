import {library,postUrl} from '../lib/library';
import edge from '../config/collector.json';
import {SITE} from '../config/site';
export async function GET(){
  const {posts}=await library();
  const host=edge.origin || SITE.url;
  return new Response(['# '+SITE.title,'','> '+SITE.description,'','## 文章','',
    ...posts.map(p=>'- ['+p.data.title+']('+host+postUrl(p)+'index.md): '+p.data.description),
    '','## 索引','- [文章与附件]('+host+'/api/articles.json)',...(edge.origin?['- [只读 MCP · Streamable HTTP POST]('+host+'/mcp)']:[]),''].join('\n'));
}
