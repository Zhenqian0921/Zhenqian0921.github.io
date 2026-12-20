import {readFileSync} from 'node:fs';
import edge from '../src/config/collector.json' with {type:'json'};
import {workspace} from './editor.mjs';
import {today,states} from './store.mjs';
const h=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const home='http://127.0.0.1:4381';
const sum=rows=>rows.reduce((a,b)=>a+b.n,0);
const group=(rows,key)=>{
  const counts=new Map();
  for(const row of rows)counts.set(row[key],(counts.get(row[key])||0)+row.n);
  return [...counts].sort((a,b)=>b[1]-a[1]);
};
const shell=body=>`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>编辑台 · Liu Zhenqian</title><link rel="stylesheet" href="/manage/style.css"></head><body>${body}</body></html>`;
const brand='<div class="brand"><i></i>Liu Zhenqian</div>';
export const login=(message='')=>shell(`<main class="login">${brand}<section><small>PRIVATE / 01</small><h1>博客管理台</h1>
<p>使用本机项目目录下 <code>.admin-data/login.txt</code> 中的登录码。</p>
<form action="/manage/login" method="post"><label>管理登录码<input autofocus required name="key" autocomplete="current-password" type="password"></label>
<p role="alert">${h(message)}</p><button>登录编辑台 →</button></form></section></main>`);
const card=(title,body)=>`<section><h2>${title}</h2>${body}</section>`;
const empty=msg=>`<p class="empty">${msg}</p>`;
const metrics=items=>'<div class="metrics">'+items.map(([key,value])=>`<div><small>${key}</small><strong>${value}</strong></div>`).join('')+'</div>';
function ranked(rows,key,names={}){
  const list=group(rows,key);
  return list.length?list.slice(0,15).map(([k,n])=>`<div class="rank"><span>${h(names[k]||k)}</span><b>${n}</b><progress value="${n}" max="${list[0][1]}"></progress></div>`).join(''):empty('该时间段暂无记录');
}
function trend(rows,days){
  const groups=[['疑似浏览器'],['Agent','AI 搜索','AI 抓取']];
  const dates=Array.from({length:days},(_,i)=>today(i+1-days));
  const data=dates.map(day=>{
    const rs=rows.filter(r=>r.day===day);
    const a=groups.map(g=>sum(rs.filter(r=>g.includes(r.kind))));
    return [...a,sum(rs)-a[0]-a[1]];
  });
  const peak=Math.max(1,...data.map(d=>d.reduce((a,b)=>a+b)));
  const gap=800/days;
  const bars=data.map((d,i)=>{
    let y=150;
    return '<g><title>'+dates[i]+' · 浏览器 / AI / 其他 '+d.join(' / ')+'</title>'+d.map((n,j)=>{
      const size=n*140/peak;
      y-=size;
      return `<rect x="${i*gap+1}" y="${y}" width="${gap*.72}" height="${size}" fill="${['#244940','#dd673d','#b0bcb8'][j]}"/>`;
    }).join('')+'</g>';
  }).join('');
  return `<div class="legend">疑似浏览器 <em>AI 类</em> 其他及未知</div>
  <svg viewBox="0 0 800 160" aria-label="按日统计的页面与资源请求，单日最高 ${sum(rows)?peak:0} 次" role="img">
  <path d="M0 10H800 M0 80H800 M0 150H800" stroke="#dce2dd" stroke-dasharray="5 5"/>
  ${bars}${!rows.length?'<text x="400" y="65" text-anchor="middle" fill="#62756e">尚无请求记录</text>':''}</svg>
  <div class="row"><small>${dates[0]}</small><small>${dates.at(-1)}</small></div>`;
}
function comparison(articles,browsers,ai){
  const totals=articles.map(a=>{
    const n=list=>sum(list.filter(r=>r.path===a.url||r.path===a.markdown));
    return {title:a.title,b:n(browsers),a:n(ai)};
  }).sort((x,y)=>y.a-x.a||y.b-x.b);
  return '<div class="compare"><table><thead><tr><th>文章</th><th>疑似浏览器</th><th>AI 类</th></tr></thead><tbody>'+
    totals.map(t=>'<tr><td>'+h(t.title)+'</td><td>'+t.b+'</td><td>'+t.a+'</td></tr>').join('')+
    '</tbody></table></div><p>合并 HTML 和 Markdown 请求，不计附件。按 AI 类请求量排序。</p>';
}
const articleLink=a=>`<a target="_blank" rel="noreferrer" href="${home}${h(a.url)}">${h(a.title)} ↗</a>`;
function editor(t={}){
  return card(t.id?'编辑选题':'新增选题',`<form method="post" action="/manage/save">
    <input type="hidden" name="id" value="${h(t.id)}"><input type="hidden" name="version" value="${h(t.version)}">
    <label>题目<input required name="title" maxlength="150" value="${h(t.title)}"></label>
    <div class="grid"><label>类型<input required name="category" maxlength="32" value="${h(t.category||'技术笔记')}"></label>
    <label>预计日期 · 可留空<input type="date" min="2000-01-01" max="2099-12-31" name="due" value="${h(t.due)}"></label></div>
    <label>当前状态<select name="state">${states.map(s=>`<option ${s===t.state?'selected':''}>${s}</option>`).join('')}</select></label>
    <label>备稿笔记与验收要求<textarea name="note" maxlength="3000" rows="6">${h(t.note)}</textarea></label>
    <button>保存选题</button>　<a href="?tab=plan">取消</a></form>`);
}
const agenda=topics=>topics.map(t=>`<a class="item" href="?tab=plan&edit=${t.id}"><small>${h(t.due||'未排期')} · ${h(t.category)}</small><b>${h(t.title)}</b><span>${h(t.state)} ↗</span></a>`).join('')||empty('暂无选题');
export function view({rows:history,topics,days,scope,drafts,synced},articles,q){
  const rows=history.filter(r=>r.day>=today(1-days));
  const tabs=new Map([['home','工作概览'],['agent','Agent 分析'],['people','阅读行为'],['library','文章与附件'],['plan','选题与排期'],['write','撰写与发布'],['report','运营周报'],['mcp','MCP 服务']]);
  const tab=tabs.has(q.get('tab'))?q.get('tab'):'home';
  const requests=rows.filter(r=>['页面','机器可读','附件','RSS'].includes(r.action));
  const ai=requests.filter(r=>['Agent','AI 搜索','AI 抓取'].includes(r.kind));
  const browsers=requests.filter(r=>r.kind==='疑似浏览器');
  const events=rows.filter(r=>!['页面','机器可读','附件','RSS','404','工具调用'].includes(r.action));
  const count=(rs,action)=>sum(rs.filter(r=>r.action===action));
  const titles=Object.fromEntries(articles.flatMap(a=>[[a.url,a.title],[a.markdown,a.title+' · Markdown']]));
  const upcoming=topics.filter(t=>!['已完成','暂缓'].includes(t.state)&&t.due);
  let body='';
  if(tab==='write')body=workspace(drafts,q);
  if(tab==='report')body=weekly(history,articles,upcoming);
  if(tab==='mcp'){
    const calls=rows.filter(r=>r.action==='工具调用');
    body=metrics([['调用总数',sum(calls)],['成功',sum(calls.filter(r=>r.ref==='成功'))],['空结果',sum(calls.filter(r=>r.ref==='空结果'))],['未找到',sum(calls.filter(r=>r.ref==='未找到'))]])+
      card('只读工具调用',ranked(calls,'path'))+card('连接方式','<p>公网 HTTP · '+h(edge.origin)+'/mcp</p><p>本机 HTTP · http://127.0.0.1:4381/mcp</p><p>标准输入输出 · node admin/stdio.mjs</p><p>本机接口和公网 Worker 仅提供公开文章、章节、关联资料与附件。不开放选题、草稿或写入权限。</p>');
  }
  if(tab==='home'){
    body=metrics([['文章 / 专栏',articles.length+' / '+new Set(articles.map(a=>a.series)).size],['已排期待办',upcoming.length],['内容请求',sum(requests)],['AI 类请求',sum(ai)]])+
      card('访问趋势',trend(requests,days))+
      '<div class="grid">'+card('最近排期',agenda(upcoming.slice(0,3))+'<a class="more" href="?tab=plan">查看完整日历 →</a>')+
      card('请求构成',ranked(requests,'kind')+'<p>仅统计页面、机器可读资源、附件和 RSS 的 GET 请求。排除样式、字体、图片及阅读事件。</p>')+'</div>'+
      card('站点资源',`<div class="row"><a href="${home}/llms.txt" target="_blank">llms.txt ↗</a><a href="${home}/api/articles.json" target="_blank">文章索引 ↗</a><a href="${home}/rss.xml" target="_blank">RSS ↗</a><small>未匹配请求 ${count(rows,'404')}</small></div>`);
  }
  if(tab==='agent'){
    body=metrics(['Agent','AI 搜索','AI 抓取'].map(k=>[k,sum(ai.filter(r=>r.kind===k))]).concat([['AI 占比',sum(requests)?(100*sum(ai)/sum(requests)).toFixed(1)+'%':'—']]))+
      card('AI 类请求趋势',trend(ai,days))+card('文章访问对比',comparison(articles,browsers,ai))+
      '<div class="grid">'+card('声明的客户端',ranked(ai,'source'))+card('获取的内容类型',ranked(ai,'action'))+'</div>'+
      card('AI 常访问的资源',ranked(ai,'path',titles))+card('搜索爬虫与其他自动化',ranked(requests.filter(r=>['搜索爬虫','其他自动化'].includes(r.kind)),'source'))+
      card('边缘验证信号',ranked(ai.map(r=>({...r,evidence:r.evidence||'未验证'})),'evidence'))+
      '<p>客户端名称基于 User-Agent 声明。边缘验证信号仅说明机器人身份，不能确认具体厂商或意图。Agent 仅指声明用户触发的客户端。抓取不能证明引用、训练或真实使用。</p>';
  }
  if(tab==='people'){
    const reading=events.filter(r=>r.kind==='疑似浏览器');
    body=metrics([['疑似浏览器页面',count(browsers,'页面')],['聚焦阅读 ≥ 30 秒',count(reading,'有效阅读')],['到达正文末尾',count(reading,'阅读100%')],['AI 来源页面',count(browsers.filter(r=>r.ref.startsWith('AI 引荐')),'页面')]])+
      '<div class="grid">'+card('阅读与互动',ranked(reading,'action'))+card('页面来源',ranked(browsers.filter(r=>r.action==='页面'),'ref'))+'</div>'+
      card('页面请求排行',ranked(browsers.filter(r=>r.action==='页面'),'path',titles))+
      '<p>行为按事件计数，无法据此识别独立用户。到达末尾不代表读完。搜索只保存命中与否。</p>';
  }
  if(tab==='library'){
    body=articles.map(a=>{
      const paths=[a.url,a.markdown,...a.attachments.map(f=>f.file)];
      const hits=list=>sum(list.filter(r=>paths.includes(r.path)));
      return card(articleLink(a),`<small>${h(a.date)}　 /　${h(a.series)}</small><p>${h(a.description)}</p>
      <div class="row"><small>疑似浏览器 ${hits(browsers)}　 AI 类 ${hits(ai)}　 附件请求 ${hits(requests.filter(r=>r.action==='附件'))}</small>
      <a target="_blank" href="${home}${h(a.markdown)}">Markdown ↗</a>${a.attachments.map(f=>`<a href="${home}${h(f.file)}" download>${h(f.label)} ↓</a>`).join('')}</div>`);
    }).join('');
  }
  if(tab==='plan'){
    const state=q.get('state'), edit=q.get('edit');
    const filtered=topics.filter(t=>!state||t.state===state);
    body=edit?editor(topics.find(t=>String(t.id)===edit)):
      (q.has('saved')?'<p role="status">已保存到本地数据库。</p>':'')+
      `<div class="filters">${['',...states].map(s=>`<a class="${s===(state||'')?'on':''}" href="?tab=plan&state=${s}">${s||'全部'} ${topics.filter(t=>!s||t.state===s).length}</a>`).join('')}</div>`+
      card('编辑日历',agenda(filtered))+'<p>点击条目修改。只更新编辑日历，不会自动发布。</p>';
  }
  return shell(`<div class="layout"><aside>${brand}<small>私有编辑台</small>
    <nav>${[...tabs].map(([key,label],i)=>`<a class="${key===tab?'current':''}" href="?tab=${key}&days=${days}&scope=${h(scope)}"><small>0${i+1}</small> ${label}</a>`).join('')}</nav>
    <footer><a href="/manage/export">导出数据 ↓</a><form method="post" action="/manage/logout"><button>退出</button></form></footer></aside>
    <main><div class="row"><small>${today()}　 /　北京时间</small><a href="${scope==='edge'?edge.origin:home}/" target="_blank" rel="noreferrer">${scope==='edge'?'公网入口':'采集预览'} ↗</a></div>
    <div class="row"><h1>${tabs.get(tab)}</h1>${['write','report'].includes(tab)?'':tab==='plan'?'<a class="btn" href="?tab=plan&edit=new">＋ 新增选题</a>':'<div class="filters">'+[7,30,90].map(d=>`<a class="${days===d?'on':''}" href="?tab=${tab}&days=${d}&scope=${h(scope)}">${d} 天</a>`).join('')+'</div>'}</div>
    ${!['plan','write'].includes(tab)?`<div class="row"><div class="filters">${[['edge','公网入口'],['pages','原站脚本'],['local','本机预览']].map(([k,v])=>`<a class="${scope===k?'on':''}" href="?tab=${tab}&scope=${k}&days=${days}">${v}</a>`).join('')}</div><form method="post" action="/manage/sync"><button>同步公网</button></form></div>
    <div class="notice">${scope==='local'?'本机预览数据 · 仅本机预览及本机 MCP 调用。':(scope==='pages'?'原站浏览器脚本 · 不覆盖无脚本爬虫。':'Worker 入口请求 · 不含原站直连流量。')+(synced?' 同步于 '+h(new Date(synced).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai'})):' 暂无同步数据。')}</div>`:''}
    ${body}</main></div>`);
}

function linkStatus(){
  let data;
  try{data=JSON.parse(readFileSync(new URL('../.admin-data/links.json',import.meta.url),'utf8'));}
  catch{return card('参考链接','<p>尚无报告，可执行 npm run admin:links。</p>');}
  const issues=data.rows.filter(r=>r.state!=='可达');
  return card('参考链接 · '+h(new Date(data.date).toLocaleDateString('zh-CN',{timeZone:'Asia/Shanghai'})),
    '<p>检查 '+data.rows.length+' 个白名单 HTTPS 链接。跳转、拒绝访问或超时需要复核，不能直接判定为失效。</p>'+
    (issues.map(r=>`<a class="item" href="${h(r.url)}" target="_blank" rel="noreferrer"><small>${h(r.source)}</small><b>${h(r.host)}</b><span>${h(r.code)} · ${h(r.state)}</span></a>`).join('')||'<p>此次检查未发现异常。</p>'));
}
function weekly(history,articles,upcoming){
  const recent=history.filter(r=>r.day>=today(-6));
  const previous=history.filter(r=>r.day<today(-6)&&r.day>=today(-13));
  const content=rows=>rows.filter(r=>['页面','机器可读','附件','RSS'].includes(r.action));
  const ai=content(recent).filter(r=>['Agent','AI 搜索','AI 抓取'].includes(r.kind));
  const gaps=recent.filter(r=>r.action==='搜索无结果'||(r.action==='工具调用'&&r.ref!=='成功'));
  const broken=sum(recent.filter(r=>r.action==='404'));
  const titles=Object.fromEntries(articles.flatMap(a=>[[a.url,a.title],[a.markdown,a.title]]));
  const hits=group(content(recent).filter(r=>titles[r.path]),'path');
  const advice=[];
  const stale=articles.filter(a=>(a.revisions?.[0]?.date||a.date).slice(0,10)<today(-180));
  const metadata=articles.filter(a=>!a.title||!a.description||articles.some(b=>b.id!==a.id&&b.title===a.title));
  for(const a of stale)advice.push('超过 180 天未修订 · '+a.title);
  for(const a of metadata)advice.push('请复查标题或摘要 · '+a.title);
  const spotlight=articles.find(a=>a.url===hits[0]?.[0]||a.markdown===hits[0]?.[0]);
  if(spotlight?.tags.length&&sum(content(recent))>=10)advice.push('候选选题 · 用一个最小算例验证「'+spotlight.tags[0]+'」的适用范围，附输入数据和误差对照。');
  if(!recent.length)advice.push('当前来源暂无数据。请先确认采集与同步状态，暂不判断内容趋势。');
  if(broken)advice.push('出现 '+broken+' 次未匹配请求，建议复查站内链接和旧地址。');
  if(gaps.length)advice.push('有 '+sum(gaps)+' 次搜索或工具未命中，建议补充常用术语和同义词。');
  if(hits.length)advice.push('优先复查《'+titles[hits[0][0]]+'》的示例和参考资料。');
  if(!sum(content(previous)))advice.push('上期缺少可比数据，不计算增长率。');
  if(upcoming.length)advice.push('最近排期 · '+upcoming[0].due+'　'+upcoming[0].title);
  return card('滚动七日 · '+today(-6)+' 至 '+today(),'<p>含今天；与此前七天对照。根据已同步记录自动生成，按当前来源独立统计。</p>')+
    metrics([['本期内容请求',sum(content(recent))],['前期内容请求',sum(content(previous))],['本期 AI 类',sum(ai)],['检索缺口',sum(gaps)]])+
    card('检索与维护', '<p>近期搜索引擎来源页面 '+sum(recent.filter(r=>r.ref==='搜索引擎'&&r.action==='页面'))+' 次 · 标题或摘要待复查 '+metadata.length+' 篇 · 超过 180 天未更新 '+stale.length+' 篇</p>')+card('编辑建议',advice.map(a=>'<p>'+h(a)+'</p>').join(''))+
    card('文章热度',ranked(content(recent).filter(r=>titles[r.path]),'path',titles))+linkStatus();
}
