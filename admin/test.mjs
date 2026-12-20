import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {randomUUID} from 'node:crypto';
import {readFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from './server.mjs';
import {classify,openStore} from './store.mjs';

test('reopen database without reseeding or losing edits',t=>{
  const dir=mkdtempSync(join(tmpdir(),'editor-test-'));
  const file=join(dir,'sample.sqlite');
  let store=openStore(file);
  t.after(()=>{store.db.close();rmSync(dir,{recursive:true,force:true})});
  if(!store.snapshot(30).topics.length)store.save(new URLSearchParams({title:'test',category:'test',state:'待研究'}));
  const count=store.snapshot(30).topics.length;
  const next=store.snapshot(30).topics[0];
  assert.equal(store.save(new URLSearchParams({...next,state:'撰写中'})),200);
  for(let i=0;i<2;i++) store.record('/','未知','未识别','站内','页面');
  store.db.close();
  store=openStore(file);
  const {topics,rows}=store.snapshot(30);
  assert.equal(topics.length,count);
  assert.equal(topics[0].state,'撰写中');
  assert.equal(rows[0].n,2);
});

test('separate automated, declared and unknown clients',()=>{
  for(const [client,expected] of [['ChatGPT-User/1','Agent'],['GPTBot','AI 抓取'],['OAI-SearchBot','AI 搜索'],['Googlebot','搜索爬虫'],['Mozilla Chrome/1','疑似浏览器'],['curl','其他自动化'],['','未知']]){
    assert.equal(classify(client)[0],expected);
  }
});
test('public content, isolated admin, editorial workflow and private counters',async t=>{
  const secret=randomUUID();
  const {admin,blog,store}=createApp('dist',':memory:',secret);
  t.after(()=>{admin.close();blog.close();store.db.close()});
  async function start(s){
    s.listen(0,'127.0.0.1');
    await once(s,'listening');
    return 'http://127.0.0.1:'+s.address().port;
  }
  const origin=await start(admin),pub=await start(blog);
  let cookie='';
  const get=path=>fetch(origin+'/manage/'+path,{headers:{cookie}});
  const post=(path,data,from=origin)=>fetch(origin+'/manage/'+path,{
    method:'POST',headers:{cookie,origin:from},redirect:'manual',body:new URLSearchParams(data)
  });
  assert.equal((await get('export')).status,401);
  assert.equal((await get('')).headers.get('referrer-policy'),'same-origin');
  assert.equal((await post('login',{key:secret},'null')).status,403);
  assert.equal((await get('login')).url,origin+'/manage/');
  assert.equal((await post('login',{key:'wrong'})).status,401);
  assert.equal((await post('login',{key:secret},pub)).status,403);
  const auth=await post('login',{key:secret});
  assert.equal(auth.status,303);
  cookie=auth.headers.get('set-cookie').split(';')[0];
  const snapshot=async()=> (await get('export')).json();
  assert.equal((await snapshot()).topics.length,existsSync('docs/editorial-plan-2026-12.md')?12:0);
  const topic={category:'随笔',title:'测试<em>标题',state:'撰写中',due:'2027-01-01'};
  assert.equal((await post('save',{...topic,due:'2027-02-31'})).status,400);
  assert.equal((await post('save',topic)).status,303);
  const saved=(await snapshot()).topics.find(q=>q.title===topic.title);
  assert.ok(saved);
  assert.equal((await post('save',{...saved,state:'待审核'})).status,303);
  assert.equal((await post('save',saved)).status,409);
  assert.match(await (await get('?tab=plan')).text(),/测试&lt;em&gt;/);
  for(const path of ['/admin/server.mjs','/.admin-data/login.txt','/.admin-data/blog.sqlite','/manage/export','/docs/editorial-plan-2026-12.md']){
    assert.equal(existsSync('dist'+path),false);
    assert.equal((await fetch(pub+path)).status,404);
  }
  const entries=JSON.parse(readFileSync('dist/api/articles.json','utf8'));
  assert.ok(entries.length);
  for(const p of entries){
    const text=await (await fetch(pub+p.markdown,{headers:{'user-agent':'ChatGPT-User'}})).text();
    assert.ok(text.startsWith('# '+p.title));
    assert.doesNotMatch(text,/seriesId:|featured:/);
  }
  const headers={'user-agent':'Mozilla Chrome/123',referer:'https://chatgpt.com/?secret=abc'};
  const article=await (await fetch(pub+'/posts/cooling-step/?secret=abc',{headers})).text();
  assert.match(article,/_read.js/);
  const event=event=>fetch(pub+'/_read?'+new URLSearchParams({page:'/posts/cooling-step/',event}),{method:'POST',headers:{...headers,origin:pub}});
  assert.equal((await event('有效阅读')).status,204);
  assert.equal((await event('raw search')).status,400);
  const rows=(await snapshot()).rows;
  assert.equal(rows.filter(x=>x.kind==='Agent').length,entries.length);
  assert.ok(rows.some(x=>x.action==='有效阅读'));
  assert.ok(rows.some(x=>x.ref==='AI 引荐 · chatgpt.com'));
  assert.doesNotMatch(JSON.stringify(rows),/secret=abc|Chrome|127\.0\.0\.1/);
  for(const tab of ['home','agent','people','library','plan','plan&edit=1','write','write&edit=1','report','mcp']){
    const page=await get('?tab='+tab);
    assert.equal(page.status,200);assert.match(await page.text(),/私有编辑台/);
  }
  const draft={title:'临时示例',slug:'trial-note',body:'## 标题\n\n<script>test</script>',tags:'试验',summary:'仅测试'};
  assert.equal((await post('draft',draft)).status,303);
  assert.equal((await post('draft',{...draft,slug:'../private'})).status,400);
  assert.equal((await post('publish',{id:1,version:1,confirm:'wrong'})).status,409);
  const preview=await (await get('?tab=write&edit=1')).text();
  assert.ok(preview.includes('<h2>标题</h2>')&&!preview.includes('<script>test'));
  assert.equal((await post('draft',{...draft,id:'1',version:'1'})).status,303);
  assert.equal((await post('draft',{...draft,id:'1',version:'1'})).status,409);
  for(const [name,args] of Object.entries({search_articles:{query:'冷却'},get_article:{id:'cooling-step'},
    get_section:{url:JSON.parse(readFileSync('dist/search-index.json','utf8')).find(e=>e.url.includes('#')).url},
    lookup_glossary:{query:'MLI'},search_experiments:{},get_code:{file:'/downloads/cooling/cooling.py'},
    get_experiment_data:{file:'/downloads/cooling/cooling.csv'},get_references:{id:entries.find(p=>p.id.startsWith('01-')).id},get_related_articles:{id:'cooling-step'}})){
    const res=await fetch(pub+'/mcp',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})});
    const reply=await res.json();
    assert.equal(reply.result.isError,false,name);
    assert.ok(reply.result.content[0].text.length>2,name);
  }
  await post('logout',{});
  assert.equal((await get('export')).status,401);
});
