const spec = {
  search_articles: ['按关键词搜索文章、章节和术语，返回至多 12 个结果', ['query']],
  get_article: ['用文章 id 获取 Markdown 及出处', ['id']],
  get_section: ['用搜索结果的完整站内路径（含 # 锚点）获取章节正文', ['url']],
  lookup_glossary: ['在 SST 术语表中检索中英文术语', ['query']],
  search_experiments: ['列出带实验附件的文章和文件路径', []],
  get_experiment_data: ['按附件路径获取公开 CSV 数据', ['file']],
  get_code: ['按附件路径读取公开 Python 代码，不执行', ['file']],
  get_references: ['提取文章的外部资料链接', ['id']],
  get_related_articles: ['获取文章的关联阅读列表', ['id']]
};
export const tools=Object.entries(spec).map(([name,[description,required]])=>({
  name,description,inputSchema:{type:'object',properties:Object.fromEntries(required.map(k=>[k,{type:'string',minLength:1,maxLength:512}])),required,additionalProperties:false},
  annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}
}));
const version='2025-11-25';
export async function rpc(msg,load,track=()=>{}){
  const id=msg?.id??null;
  const reply=result=>({jsonrpc:'2.0',id,result});
  const error=(code,message)=>({jsonrpc:'2.0',id,error:{code,message}});
  if(msg?.jsonrpc!=='2.0'||typeof msg.method!=='string'||(id!==null&&!['number','string'].includes(typeof id)))return error(-32600,'Invalid Request');
  if(id===null)return null;
  if(msg.method==='initialize'){
    const requested=msg.params?.protocolVersion;
    return reply({protocolVersion:['2025-03-26','2025-06-18',version].includes(requested)?requested:version,
      capabilities:{tools:{listChanged:false}},serverInfo:{name:'liu-zhenqian-blog',version:'3.0.0'}});
  }
  if(msg.method==='ping')return reply({});
  if(msg.method==='tools/list')return reply({tools});
  if(msg.method!=='tools/call')return error(-32601,'Method not found');
  const name=msg.params?.name,a=msg.params?.arguments??{};
  const tool=tools.find(t=>t.name===name);
  if(!tool||typeof a!=='object'||Array.isArray(a)||Object.keys(a).length!==tool.inputSchema.required.length||
    !tool.inputSchema.required.every(k=>typeof a[k]==='string'&&a[k].trim()&&a[k].length<=512))return error(-32602,'Invalid tool or arguments');
  let result;
  try{
    const articles=JSON.parse(await load('/api/articles.json'));
    const article=articles.find(p=>p.id===a.id);
    if(name==='search_articles'||name==='lookup_glossary'||name==='get_section'){
      const index=JSON.parse(await load('/search-index.json'));
      if(name==='get_section') result=index.find(e=>e.url===a.url&&e.url.includes('#'));
      else{
        const terms=a.query.trim().toLowerCase().split(/\s+/);
        result=index.filter(e=>(name!=='lookup_glossary'||e.url.startsWith('/glossary/'))&&
          terms.every(t=>[e.title,...e.tags,e.body].join(' ').toLowerCase().includes(t)))
          .slice(0,12).map(e=>{
            const offset=Math.max(0,e.body.toLowerCase().indexOf(terms[0])-48);
            return {title:e.title,url:e.url,snippet:e.body.slice(offset,offset+240)};
          });
      }
    }else if(name==='search_experiments') result=articles.filter(p=>p.attachments.length);
    else if(name==='get_code'||name==='get_experiment_data'){
      const file=articles.flatMap(p=>p.attachments).find(f=>f.file===a.file);
      if(file&&/^\/downloads\/[\w/-]+\.(csv|py)$/.test(file.file)&&file.file.endsWith(name==='get_code'?'.py':'.csv'))result=await load(file.file);
    }else if(article){
      if(name==='get_related_articles')result=articles.filter(p=>article.related?.includes(p.id));
      if(name==='get_article')result={url:article.url,markdown:await load(article.markdown)};
      if(name==='get_references')result=[...new Set((await load(article.markdown)).match(/https?:\/\/[^\s)>\]]+/g)??[])];
    }
  }catch{ return error(-32603,'Public index unavailable'); }
  const missing=result===undefined;
  track(name,missing?'未找到':Array.isArray(result)&&!result.length?'空结果':'成功');
  return reply({content:[{type:'text',text:missing?'未找到公开资源':typeof result==='string'?result:JSON.stringify(result)}],isError:missing});
}
export async function mcp(request,load,track){
  const origin=request.headers.get('origin');
  if(origin&&origin!==new URL(request.url).origin)return new Response(null,{status:403});
  if(request.method!=='POST')return new Response(null,{status:405,headers:{Allow:'POST'}});
  if(!request.headers.get('content-type')?.startsWith('application/json'))return new Response(null,{status:415});
  let msg;
  try{
    const reader=request.body.getReader();
    let n=0,text='';
    const decode=new TextDecoder();
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      n+=value.length;
      if(n>16384){await reader.cancel();return new Response(null,{status:413});}
      text+=decode.decode(value,{stream:true});
    }
    msg=JSON.parse(text+decode.decode());
  }catch{return Response.json({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}},{status:400});}
  const out=await rpc(msg,load,track);
  return out?Response.json(out,{headers:{'Cache-Control':'no-store'}}):new Response(null,{status:202});
}
