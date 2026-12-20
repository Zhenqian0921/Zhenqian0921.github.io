import {readFileSync,readdirSync,statSync,createReadStream} from 'node:fs';
import {join,extname} from 'node:path';
import {mcp} from '../edge/mcp.mjs';
import {classify,referrer} from './store.mjs';

const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
 '.md':'text/markdown; charset=utf-8','.json':'application/json','.png':'image/png','.svg':'image/svg+xml',
 '.woff':'font/woff','.woff2':'font/woff2','.jpg':'image/jpeg','.webp':'image/webp','.xml':'application/xml',
 '.csv':'text/csv','.txt':'text/plain; charset=utf-8','.py':'text/plain; charset=utf-8'};
const tracker=readFileSync(new URL('tracker.js',import.meta.url));
const actions=new Set(['有效阅读','阅读25%','阅读50%','阅读75%','阅读100%','复制代码','复制引用','放大图片','搜索命中','搜索无结果']);
export function site(root,store){
  const files=new Map();
  function walk(dir,prefix){
    for(const f of readdirSync(dir,{withFileTypes:true})){
      if(f.name.startsWith('.')||f.isSymbolicLink()) continue;
      const path=join(dir,f.name);
      if(f.isDirectory()) walk(path,prefix+f.name+'/');
      else if(f.isFile()) files.set(prefix+f.name,path);
    }
  }
  let built;
  const refresh=()=>{
    const stamp=statSync(join(root,'api/articles.json'),{throwIfNoEntry:false})?.mtimeMs;
    if(stamp&&stamp!==built){files.clear();walk(root,'/');built=stamp;}
  };
  return async(req,res,url,origin)=>{
    refresh();
    const [kind,source]=classify(req.headers['user-agent']);
    const record=(path,action)=>store.record(path,kind,source,referrer(req.headers.referer,origin),action);
    const send=(code,body='')=>{res.statusCode=code;res.end(body);};
    const p=url.pathname;
    if(p==='/mcp'){
      const request=new Request(url,{method:req.method,headers:req.headers,...(req.method==='POST'?{body:req,duplex:'half'}:{})});
      const reply=await mcp(request,path=>readFileSync(files.get(path),'utf8'),
        (name,status)=>store.record(name,'MCP','HTTP',status,'工具调用'));
      res.writeHead(reply.status,Object.fromEntries(reply.headers));
      res.end(Buffer.from(await reply.arrayBuffer()));return;
    }
    if(p==='/_read'&&req.method==='POST'){
      if(req.headers.origin!==origin || req.headers['sec-fetch-site']==='cross-site') return send(403);
      const path=url.searchParams.get('page'),event=url.searchParams.get('event');
      if(!path?.endsWith('/')||!files.has(path+'index.html')||!actions.has(event)) return send(400);
      if(req.headers.dnt!=='1'&&req.headers['sec-gpc']!=='1') record(path,event);
      return send(204);
    }
    if(!['GET','HEAD'].includes(req.method)) return send(405);
    if(p==='/_read.js'){
      res.setHeader('Content-Type',types['.js']);return send(200,tracker);
    }
    if(!files.has(p)&&files.has(p+'/index.html')){
      res.setHeader('Location',p+'/');return send(308);
    }
    const key=p.endsWith('/')?p+'index.html':p;
    const file=files.get(key);
    if(!file||!statSync(file,{throwIfNoEntry:false})){
      if(req.method==='GET') record('未匹配路径','404');
      return send(404,'Not found');
    }
    const ext=extname(file);
    res.setHeader('Content-Type',types[ext]||'application/octet-stream');
    if(req.method==='HEAD') return send(200);
    if(ext==='.html'){
      const page=readFileSync(file,'utf8');
      record(key.slice(0,-10),'页面');
      return send(200,page.replace('</body>','<script defer src="/_read.js"></script></body>'));
    }
    if(p.startsWith('/downloads/')) record(p,'附件');
    else if(ext==='.md'||p==='/llms.txt'||p.startsWith('/api/')) record(p,'机器可读');
    else if(p==='/rss.xml') record(p,'RSS');
    createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  };
}
