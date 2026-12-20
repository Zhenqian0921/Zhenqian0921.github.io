import {Marked} from 'marked';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {existsSync} from 'node:fs';
import {writeFile,readFile,unlink} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {today} from '../edge/classify.mjs';

const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const md=new Marked({renderer:{
  html({text}){return esc(text);},
  image({text}){return '[图 '+esc(text)+']';},
  link({text}){return '<u>'+esc(text)+'</u>';}
}});
export function saveDraft(db,f){
  const values=['slug','title','summary','body','tags'].map(k=>(f.get(k)||'').trim());
  const [slug,title,summary,body,tags]=values;
  if(!/^[a-z0-9][a-z0-9-]{0,79}$/.test(slug)||!title||!summary||!body||title.length>160||summary.length>500||body.length>80000||tags.length>240)return 400;
  values.push(today());
  try{
    if(!f.get('id'))db.prepare('INSERT INTO drafts(slug,title,summary,body,tags,updated) VALUES(?,?,?,?,?,?)').run(...values);
    else if(!db.prepare("UPDATE drafts SET slug=?,title=?,summary=?,body=?,tags=?,updated=?,version=version+1 WHERE id=? AND version=? AND status='草稿'").run(...values,f.get('id'),f.get('version')).changes)return 409;
  }catch(e){if(e.message.includes('UNIQUE'))return 409;throw e;}
  return 200;
}
export function markdown(d){
  const fields={title:d.title,description:d.summary,pubDate:today(),tags:d.tags.split(/[,，]/).map(s=>s.trim()).filter(Boolean)};
  return '---\n'+Object.entries(fields).map(([key,value])=>key+': '+JSON.stringify(value)).join('\n')+'\n---\n\n'+d.body+'\n';
}
export function workspace(drafts,q){
  const edit=q.get('edit');
  if(!edit)return `<section><div class="row"><h2>独立文章</h2><a href="?tab=write&edit=new" class="btn">＋ 新建草稿</a></div>
    <p>正文保存在本机，发布时只提交对应的一篇新文章。已发布的同名文件不会覆盖。</p>
    ${drafts.map(d=>`<a class="item" href="?tab=write&edit=${d.id}"><small>${d.updated} · v${d.version}</small><b>${esc(d.title)}</b><span>${esc(d.status)} ↗</span></a>`).join('')||'<p>还没有草稿。</p>'}</section>`;
  const d=drafts.find(row=>String(row.id)===edit)||{};
  const ident=`<input type="hidden" name="id" value="${esc(d.id)}"><input type="hidden" name="version" value="${esc(d.version)}">`;
  return `<p><a href="?tab=write">← 草稿列表</a></p>
    <section><form method="post" action="/manage/draft">${ident}
    <label>文章标题<input name="title" value="${esc(d.title)}" required maxlength="160"></label>
    <div class="grid"><label>链接名<input name="slug" value="${esc(d.slug)}" placeholder="thermal-contact" pattern="[a-z0-9][a-z0-9\\-]{0,79}" required></label>
    <label>标签 · 逗号分隔<input name="tags" maxlength="240" value="${esc(d.tags)}"></label></div>
    <label>摘要<textarea name="summary" rows="2" maxlength="500" required>${esc(d.summary)}</textarea></label>
    <label>Markdown 正文<textarea name="body" rows="18" maxlength="80000" required>${esc(d.body)}</textarea></label>
    ${!d.status||d.status==='草稿'?'<button>保存并预览</button>':esc(d.status)}
    </form></section>
    ${d.id?`<section class="preview"><small>已保存 v${d.version} · 简版预览，公式和图表在构建时渲染</small><h1>${esc(d.title)}</h1>${md.parse(d.body)}</section>
    ${d.status==='草稿'?`<section><h2>发布已保存版本</h2><p>将公开发布到 GitHub Pages，当前未保存的修改不会提交。确认后会构建检查并推送 main。</p>
    <form method="post" action="/manage/publish">${ident}<label>输入链接名 ${esc(d.slug)} 确认<input name="confirm" required autocomplete="off"></label><button>确认公开发布 v${d.version}</button></form></section>`:''}`:''}`;
}
const root=fileURLToPath(new URL('../',import.meta.url));
const run=async(bin,...args)=>(await promisify(execFile)(bin,args,{cwd:root,timeout:100000,windowsHide:true,maxBuffer:3000000})).stdout.trim();
const git=(...args)=>run('git',...args);
let busy=false;
export async function publish(db,f){
  const d=db.prepare('SELECT * FROM drafts WHERE id=? AND version=?').get(f.get('id'),f.get('version'));
  if(!d||d.slug!==f.get('confirm')||d.status!=='草稿'||busy)return 409;
  busy=true;
  const file='src/content/posts/'+d.slug+'.md';
  const absolute=root+file;
  const content=markdown(d);
  let created=false,commit='',staged=false;
  db.prepare("UPDATE drafts SET status='构建中' WHERE id=?").run(d.id);
  try{
    const head=await git('rev-parse','HEAD');
    if(await git('branch','--show-current')!=='main'||await git('status','--porcelain')||
        await git('remote','get-url','--push','origin')!=='https://github.com/Zhenqian0921/Zhenqian0921.github.io.git'||
        !(await git('ls-remote','origin','refs/heads/main')).startsWith(head)) throw Error('preflight');
    await writeFile(absolute,content,{flag:'wx'});created=true;
    await run(process.execPath,'node_modules/astro/astro.js','build');
    await run('python','scripts/check-blog.py');
    if(await readFile(absolute,'utf8')!==content||await git('rev-parse','HEAD')!==head)throw Error('changed');
    await git('add','--',file);staged=true;
    await git('commit','--only','-m','post: '+d.slug,'--',file);
    commit=await git('rev-parse','HEAD');
    await git('push','origin',commit+':refs/heads/main');
    let state='已推送 '+commit.slice(0,8);
    if(existsSync(root+'.admin-data/production.json')){
      try{
        await run(process.execPath,'.admin-data/cli/node_modules/wrangler/bin/wrangler.js','deploy','--config','.admin-data/production.json');
        state+=' · Worker 已部署';
      }catch{state+=' · Worker 待同步';}
    }
    db.prepare("UPDATE drafts SET status=? WHERE id=?").run(state,d.id);
    return 200;
  }catch{
    db.prepare("UPDATE drafts SET status=? WHERE id=?").run(commit?'待核对推送 '+commit.slice(0,8):'草稿',d.id);
    if(created&&!commit&&!staged&&await readFile(absolute,'utf8').catch(()=>null)===content)await unlink(absolute);
    return 422;
  }finally{busy=false;}
}
