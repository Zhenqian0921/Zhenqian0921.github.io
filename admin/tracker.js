function observeBlog(){
  if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl) return;
  const endpoint=document.querySelector('meta[name="blog-collector"]')?.content;
  const remote=location.origin==='https://zhenqian0921.github.io';
  if(remote&&!endpoint)return;
  const emit=event=>{
    const query=new URLSearchParams({page:location.pathname,event});
    if(remote&&document.referrer){
      try{
        const host=new URL(document.referrer).hostname;
        const known=['chatgpt.com','chat.openai.com','claude.ai','perplexity.ai','gemini.google.com','deepseek.com','doubao.com','copilot.microsoft.com','google.com','baidu.com','bing.com','duckduckgo.com',location.hostname];
        query.set('from',known.find(name=>host===name||host.endsWith('.'+name))||'external.invalid');
      }catch{}
    }
    navigator.sendBeacon((remote?endpoint:'')+'/_read?'+query);
  };
  if(remote)emit('页面');
  const article=document.querySelector('article#reading');
  if(article){
    const milestones=[25,50,75,100];
    let seconds=0;
    const tick=setInterval(()=>{
      if(document.hidden||!document.hasFocus()) return;
      const rect=article.getBoundingClientRect();
      if(rect.top>=innerHeight||rect.bottom<=0) return;
      if(++seconds===30) emit('有效阅读');
      const percent=100*(innerHeight-rect.top)/Math.max(rect.height,1);
      while(milestones.length&&percent>=milestones[0]) emit('阅读'+milestones.shift()+'%');
      if(!milestones.length&&seconds>=30) clearInterval(tick);
    },1000);
    article.addEventListener('click',e=>{if(e.target.closest('img'))emit('放大图片');});
    for(const button of document.querySelectorAll('.copy-code-btn,#cite')){
      new MutationObserver(()=>{
        if(['COPIED','已复制'].includes(button.textContent)) emit(button.id?'复制引用':'复制代码');
      }).observe(button,{childList:true});
    }
  }
  const input=document.querySelector('#global-search-input');
  let delay;
  input?.addEventListener('input',()=>{
    clearTimeout(delay);
    delay=setTimeout(()=>{
      if(!input.value.trim()) return;
      const results=document.querySelector('#global-search-results');
      if(results?.querySelector('a')) emit('搜索命中');
      else if(results?.textContent.includes('未找到')) emit('搜索无结果');
    },900);
  });
}
if(document.readyState==='complete') observeBlog();
else window.addEventListener('load',observeBlog,{once:true});
