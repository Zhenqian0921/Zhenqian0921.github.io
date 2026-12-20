import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {openStore,today} from './store.mjs';
import {publicData,sync} from './cloud.mjs';
import {saveDraft,publish} from './editor.mjs';
import {site} from './site.mjs';
import {login,view} from './view.mjs';
const css=readFileSync(new URL('style.css',import.meta.url));
const seconds=8*3600;
function local(handler){
  return createServer(async(req,res)=>{
    try{
      const host='127.0.0.1:'+req.socket.localPort;
      res.setHeader('X-Content-Type-Options','nosniff');
      res.setHeader('Cache-Control','no-store');
      if(req.headers.host!==host||!req.url.startsWith('/')||req.url.startsWith('//')){
        res.writeHead(403);return res.end();
      }
      const origin='http://'+host;
      await handler(req,res,new URL(req.url,origin),origin);
    }catch(e){
      console.error(e.message);
      if(!res.headersSent) res.writeHead(500);
      res.end('Internal error');
    }
  });
}
export function createApp(root,file,secret){
  const store=openStore(file);
  const sessions=new Map();
  let failures=0,reset=0;
  const admin=local(async(req,res,url,origin)=>{
    const path=url.pathname;
    res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
    // Chrome sends Origin: null on form POST with no-referrer.
    res.setHeader('Referrer-Policy','same-origin');
    const send=(code,body='',type='text/html; charset=utf-8')=>{
      res.writeHead(code,{'Content-Type':type});res.end(body);
    };
    const redirect=to=>{res.setHeader('Location',to);send(303);};
    if(path==='/'||path==='/manage'||(path==='/manage/login'&&req.method==='GET'))return redirect('/manage/');
    if(path==='/manage/style.css')return send(200,css,'text/css');
    if(!['GET','POST'].includes(req.method)) return send(405);
    const token=req.headers.cookie?.match(/(?:^|; *)blog_sid=([a-zA-Z0-9_-]+)/)?.[1];
    const now=Date.now();
    for(const [id,expiry] of sessions)if(expiry<=now)sessions.delete(id);
    const authenticated=sessions.has(token);
    const cookie=(id,ttl)=>res.setHeader('Set-Cookie','blog_sid='+id+'; Path=/manage/; HttpOnly; SameSite=Strict; Max-Age='+ttl);
    if(req.method==='POST'){
      if(req.headers.origin!==origin || req.headers['content-type']?.split(';')[0]!=='application/x-www-form-urlencoded'){
        return send(403,'<html lang="zh-CN"><meta charset="utf-8"><p>未能验证表单来源，操作未执行。</p><a href="/manage/">重新打开管理台</a></html>');
      }
      let body='';
      req.setEncoding('utf8');
      for await(const chunk of req){
        body+=chunk;
        if(body.length>1000000)return send(413);
      }
      const form=new URLSearchParams(body);
      if(path==='/manage/login'){
        if(reset<now){failures=0;reset=now+60000;}
        if(failures>=8)return send(429,login('请稍后再试'));
        const supplied=Buffer.from((form.get('key')||'').trim());
        if(supplied.length!==Buffer.byteLength(secret)||!timingSafeEqual(supplied,Buffer.from(secret))){
          failures++;return send(401,login('登录码不正确'));
        }
        failures=0;
        if(authenticated)sessions.delete(token);
        const id=randomBytes(32).toString('base64url');
        sessions.set(id,now+seconds*1000);
        cookie(id,seconds);
        return redirect('/manage/');
      }
      if(!authenticated)return send(401,login('登录已过期'));
      if(path==='/manage/sync'){
        try{await sync();return redirect('/manage/?scope=edge');}
        catch{return send(503,'同步未完成，请检查 Cloudflare 授权和本机配置。已保留原有统计。');}
      }
      if(path==='/manage/draft'){
        const result=saveDraft(store.db,form);
        if(result!==200)return send(result,'保存失败。请核对链接名、版本与输入长度，返回编辑页保留正文。');
        const {id}=store.db.prepare('SELECT id FROM drafts WHERE slug=?').get(form.get('slug').trim());
        return redirect('/manage/?tab=write&edit='+id);
      }
      if(path==='/manage/publish'){
        const result=await publish(store.db,form);
        if(result!==200)return send(result,'未确认发布成功，草稿已保留。请核对链接名、Git 工作区、构建检查和远端状态。');
        return redirect('/manage/?tab=write');
      }
      if(path==='/manage/logout'){
        sessions.delete(token);cookie('',0);return redirect('/manage/');
      }
      if(path==='/manage/save'){
        const result=store.save(form);
        if(result!==200)return send(result,result===409?'这条选题已更新，请重新打开编辑。':'请检查日期和必填项。');
        return redirect('/manage/?tab=plan&saved=1');
      }
      return send(404);
    }
    if(!authenticated)return path==='/manage/'?send(200,login()):send(401);
    if(path==='/manage/export'){
      res.setHeader('Content-Disposition','attachment; filename="blog-backup.json"');
      return send(200,JSON.stringify({...store.snapshot(365),cloud:publicData(),drafts:store.db.prepare('SELECT * FROM drafts').all()},null,2),'application/json');
    }
    if(path!=='/manage/')return send(404);
    const days=[7,30,90].includes(+url.searchParams.get('days'))?+url.searchParams.get('days'):30;
    const articles=JSON.parse(readFileSync(join(root,'api/articles.json'),'utf8'));
    const cloud=file===':memory:'?{rows:[],updated:''}:publicData();
    const scope=url.searchParams.get('scope')||((cloud.updated)?'edge':'local');
    const state=store.snapshot(Math.max(days,14));
    if(scope!=='local')state.rows=cloud.rows.filter(r=>r.channel===scope&&r.day>=today(1-Math.max(days,14)));
    const drafts=store.db.prepare('SELECT * FROM drafts ORDER BY updated DESC,id DESC').all();
    send(200,view({...state,days,scope,drafts,synced:cloud.updated},articles,url.searchParams));
  });
  const blog=local(site(root,store));
  return {admin,blog,store};
}
