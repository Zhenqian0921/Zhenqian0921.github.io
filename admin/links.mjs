import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs';
import {setTimeout as pause} from 'node:timers/promises';
const allowed=new Set(['www.mayahtt.com','help.mayahtt.com','ntrs.nasa.gov','indico.esa.int','inteliscience.net',
  'community.sw.siemens.com','blogs.sw.siemens.com','ttu-ir.tdl.org','quickmap.lroc.asu.edu',
  'resources.sw.siemens.com','tfaws.nasa.gov','www.ata-e.com','www.reddit.com']);
const file=new URL('../.admin-data/links.json',import.meta.url);
const read=path=>readFileSync(new URL('../dist'+path,import.meta.url),'utf8');
const links=new Map();
for(const article of JSON.parse(read('/api/articles.json'))){
  for(const m of read(article.markdown).matchAll(/\]\((https?:\/\/[^\s)]+)/g)){
    try{
      const url=new URL(m[1]);
      if(url.username||url.password||url.port||url.protocol!=='https:'||!allowed.has(url.hostname))continue;
      url.hash='';
      if(!links.has(url.href))links.set(url.href,{url:url.href,source:article.title,host:url.hostname});
    }catch{}
  }
}
const rows=[...links.values()];
async function check(row){
  const request=method=>fetch(row.url,{method,redirect:'manual',signal:AbortSignal.timeout(9000)});
  try{
    let response=await request('HEAD');
    if([404,410,405].includes(response.status)){
      response=await request('GET');
      await response.body?.cancel();
    }
    row.code=response.status;
    row.state=response.ok?'可达':[404,410].includes(response.status)?'疑似失效':response.status>=300&&response.status<400?'重定向':'待复查';
  }catch{row.state='待复查';row.code='连接失败';}
}
const hosts=[...new Set(rows.map(r=>r.host))];
async function worker(){
  while(hosts.length){
    const current=hosts.shift();
    for(const row of rows.filter(r=>r.host===current)){
      await check(row);
      await pause(350);
    }
  }
}
await Promise.all(Array.from({length:4},worker));
mkdirSync(new URL('.',file),{recursive:true});
const temp=new URL('links.tmp',file);
writeFileSync(temp,JSON.stringify({date:new Date().toISOString(),rows}));
renameSync(temp,file);
console.log('Results',rows.length,rows.reduce((r,x)=>{r[x.state]=(r[x.state]||0)+1;return r},{}));
