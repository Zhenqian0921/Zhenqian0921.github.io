export const today=(offset=0)=>new Date(Date.now()+28800000+offset*86400000).toISOString().slice(0,10);

export function classify(ua=''){
  const bots=[
    ['Agent',/ChatGPT-User|Claude-User|Perplexity-User|MistralAI-User/i],
    ['AI 搜索',/OAI-SearchBot|Claude-SearchBot|PerplexityBot/i],
    ['AI 抓取',/GPTBot|ClaudeBot|CCBot|Bytespider|meta-externalagent/i],
    ['搜索爬虫',/Googlebot|Bingbot|Baiduspider|Applebot|YandexBot/i]
  ];
  for(const [kind,re] of bots){
    const hit=ua.match(re);
    if(hit) return [kind,hit[0].toLowerCase()];
  }
  if(/bot|crawler|spider|curl|wget|python|headless|node|powershell|httpclient|fetch|feed|requests/i.test(ua))
    return ['其他自动化','自动化工具'];
  if(/Chrome\/|Safari\/|Firefox\//i.test(ua)) return ['疑似浏览器','浏览器'];
  return ['未知','未识别'];
}
export function referrer(ref,origin){
  if(!ref) return '直接或缺失';
  try{
    const u=new URL(ref);
    if(u.origin===origin) return '站内';
    for(const host of ['chatgpt.com','chat.openai.com','claude.ai','perplexity.ai','gemini.google.com','deepseek.com','doubao.com','copilot.microsoft.com']){
      if(u.hostname===host||u.hostname.endsWith('.'+host)) return 'AI 引荐 · '+host;
    }
    if(/(^|\.)(google|bing|baidu|duckduckgo)\.com$/.test(u.hostname)) return '搜索引擎';
  }catch{}
  return '其他外部';
}
