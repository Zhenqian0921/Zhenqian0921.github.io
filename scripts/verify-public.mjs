import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {origin:edge}=JSON.parse(readFileSync('src/config/collector.json','utf8'));
const pages='https://zhenqian0921.github.io';
const headers={'X-Blog-Probe':'1'};
async function read(host,path,options={}){
  const res=await fetch(host+path,{...options,headers:{...headers,...options.headers},signal:AbortSignal.timeout(18000)});
  assert.ok(res.ok,host+path+' '+res.status);
  return res.text();
}
const index=await read(edge,'/');
assert.ok(index.includes('<script defer src="/read.js"'));
const articles=JSON.parse(await read(edge,'/api/articles.json'));
assert.ok(articles.length>0);
assert.ok((await read(edge,articles[0].markdown, {headers:{'user-agent':'ChatGPT-User/1.0'}})).includes(articles[0].title));
const call=async(method,params={})=>JSON.parse(await read(edge,'/mcp',{method:'POST',headers:{'content-type':'application/json','accept':'application/json, text/event-stream'},
 body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})})).result;
assert.equal((await call('tools/list')).tools.length,9);
const result=await call('tools/call',{name:'get_article',arguments:{id:articles[0].id}});
assert.ok(result.content[0].text.includes(articles[0].title));
await read(edge,'/_read?'+new URLSearchParams({page:'/',event:'页面'}),{method:'POST',headers:{origin:pages}});
console.log('Worker: HTML, markdown, articles, tools, Pages event OK');
if(!process.argv.includes('--edge-only')){
  const page=await read(pages,'/?v='+Date.now());
  assert.ok(page.includes(edge)&&page.includes('blog-collector'));
  assert.ok((await read(pages,'/read.js')).includes('sendBeacon'));
  assert.ok((await read(pages,'/llms.txt')).includes(edge+'/mcp'));
  console.log('GitHub Pages: collector, tracker, llms.txt OK');
}
