import {classify,referrer,today} from './classify.mjs';
import {mcp} from './mcp.mjs';
const github='https://zhenqian0921.github.io';
const allowed=new Set(['有效阅读','阅读25%','阅读50%','阅读75%','阅读100%','复制代码','复制引用','放大图片','搜索命中','搜索无结果']);
const sql='INSERT INTO visits(day,channel,path,kind,source,ref,action,evidence) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT DO UPDATE SET n=n+1';
export default {
  async scheduled(_,env){await env.DB.prepare('DELETE FROM visits WHERE day<?').bind(today(-364)).run();},
  async fetch(request,env,ctx){
    const url=new URL(request.url),headers=request.headers;
    const path=url.pathname;
    const incoming=headers.get('origin');
    const [kind,source]=classify(headers.get('user-agent')||'');
    const evidence=request.cf?.botManagement?.verifiedBot===true||request.cf?.verifiedBotCategory?'边缘已验证机器人':'未验证';
    const save=(p,action,channel='edge',ref=referrer(headers.get('referer'),url.origin),tool=false)=>{
      if(headers.get('x-blog-probe')==='1')channel='check-'+channel;
      ctx.waitUntil(env.DB.prepare(sql).bind(today(),channel,p,tool?'MCP':kind,tool?'HTTP':source,ref,action,evidence).run().catch(()=>console.error('aggregate failed')));
    };
    const asset=p=>env.ASSETS.fetch(new Request(url.origin+p));
    if(path==='/mcp'){
      return mcp(request,async p=>{
        const res=await asset(p);
        if(!res.ok)throw Error('not found');
        return res.text();
      },(name,status)=>save(name,'工具调用','edge',status,true));
    }
    if(path==='/_read'){
      const remote=incoming===github;
      if(request.method!=='POST'||(!remote&&incoming!==url.origin))return new Response(null,{status:403});
      const page=url.searchParams.get('page')||'',action=url.searchParams.get('event');
      if(!allowed.has(action)&&!(remote&&action==='页面'))return new Response(null,{status:400});
      if(!/^\/(?:[a-z0-9-]+\/){0,3}$/.test(page)||!(await asset(page)).ok)return new Response(null,{status:400});
      if(headers.get('dnt')!=='1'&&headers.get('sec-gpc')!=='1'){
        const from=url.searchParams.get('from');
        save(page,action,remote?'pages':'edge',remote?referrer(from?'https://'+from:'',github):'站内');
      }
      return new Response(null,{status:204});
    }
    if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405});
    const res=await env.ASSETS.fetch(request);
    if(request.method==='GET'&&res.status===404)save('未匹配路径','404');
    if(request.method!=='GET'||!res.ok)return res;
    if(res.headers.get('content-type')?.includes('text/html')){
      save(path,'页面');
      return new HTMLRewriter().on('body',{element(el){el.append('<script defer src="/read.js"></script>',{html:true});}}).transform(res);
    }
    if(path.startsWith('/downloads/')) save(path,'附件');
    else if(path.endsWith('.md')||path==='/llms.txt'||path.startsWith('/api/'))save(path,'机器可读');
    else if(path==='/rss.xml')save(path,'RSS');
    return res;
  }
};
