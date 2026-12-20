interface SearchEntry {
  title: string;
  url: string;
  category: string;
  tags: string[];
  headings: string[];
  excerpt: string;
  body: string;
}

type ThemePref = 'auto' | 'light' | 'dark';

function getSystemTheme(): 'dark' | 'light' {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function getThemePref(): ThemePref {
  const pref = document.documentElement.getAttribute('data-theme-pref');
  return pref === 'light' || pref === 'dark' ? pref : 'auto';
}

function getTheme(): 'dark' | 'light' {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function applyThemePref(pref: ThemePref, persist = true) {
  const resolved = pref === 'auto' ? getSystemTheme() : pref;
  document.documentElement.setAttribute('data-theme-pref', pref);
  document.documentElement.setAttribute('data-theme', resolved);
  if (persist) {
    try {
      localStorage.setItem('blog-theme-pref', pref);
      localStorage.removeItem('aerocae-theme-pref');
    } catch {
      // ignore storage errors
    }
  }
  renderMermaidDiagrams(resolved);
}

async function renderMermaidDiagrams(theme: 'dark' | 'light') {
  const figures = document.querySelectorAll<HTMLElement>('.mermaid-figure[data-mermaid-encoded]');
  if (!figures.length) return;

  const mermaidMod = await import('mermaid');
  const mermaid = mermaidMod.default;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'loose',
    theme: theme === 'dark' ? 'dark' : 'neutral',
    themeVariables:
      theme === 'dark'
        ? {
            background: '#0a0b0e',
            primaryColor: '#14171f',
            primaryBorderColor: '#4b5563',
            primaryTextColor: '#e5e7eb',
            lineColor: '#9ca3af',
          }
        : undefined,
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif',
  });

  let idx = 0;
  for (const fig of figures) {
    const encoded = fig.getAttribute('data-mermaid-encoded');
    const stage = fig.querySelector<HTMLElement>('.mermaid-stage');
    if (!encoded || !stage) continue;
    const src = decodeURIComponent(encoded);
    try {
      const id = `mmd-${Date.now()}-${idx++}`;
      const { svg } = await mermaid.render(id, src);
      stage.innerHTML = svg;
    } catch (err) {
      console.error('Mermaid render error:', err);
    }
  }
}

function setupThemeAndMenu() {
  const themeBtn = document.getElementById('theme-toggle-btn');
  themeBtn?.addEventListener('click', () => {
    const cur = getThemePref();
    const next: ThemePref = cur === 'auto' ? 'light' : cur === 'light' ? 'dark' : 'auto';
    applyThemePref(next, true);
  });

  // Live sync when OS system color scheme changes while in AUTO mode
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = () => {
      if (getThemePref() === 'auto') {
        applyThemePref('auto', false);
      }
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onSystemChange);
    } else if (typeof mq.addListener === 'function') {
      mq.addListener(onSystemChange);
    }
  }
}

function setupReadingProgress() {
  const bar = document.getElementById('reading-progress');
  if (!bar) return;
  const update = () => {
    const doc = document.documentElement;
    const body = document.querySelector('article.prose');
    const end = body ? body.getBoundingClientRect().bottom + window.scrollY : doc.scrollHeight;
    const total = end - doc.clientHeight;
    const pct = total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0;
    bar.style.width = `${pct}%`;
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();
}

function setupProseEnhancements() {
  const prose = document.querySelector('.prose');
  if (!prose) return;

  // Wrap tables for responsive horizontal scrolling
  prose.querySelectorAll('table').forEach((table) => {
    if (table.parentElement?.classList.contains('table-scroll')) return;
    const wrap = document.createElement('div');
    wrap.className = 'table-scroll';
    table.parentNode?.insertBefore(wrap, table);
    wrap.appendChild(table);
  });

  // Add copy buttons to Shiki code blocks
  prose.querySelectorAll<HTMLPreElement>('pre.astro-code').forEach((pre) => {
    if (pre.parentElement?.classList.contains('code-block-wrap')) return;
    const wrap = document.createElement('div');
    wrap.className = 'code-block-wrap';
    pre.parentNode?.insertBefore(wrap, pre);
    wrap.appendChild(pre);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-code-btn';
    btn.textContent = 'COPY';
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.innerText);
        btn.textContent = 'COPIED';
        setTimeout(() => (btn.textContent = 'COPY'), 1600);
      } catch {
        btn.textContent = 'ERR';
      }
    });
    wrap.appendChild(btn);
  });
}

function setupLightbox() {
  const backdrop = document.getElementById('lightbox-backdrop');
  const stage = document.getElementById('lightbox-stage');
  const caption = document.getElementById('lightbox-caption');
  const btnIn = document.getElementById('lb-zoom-in');
  const btnOut = document.getElementById('lb-zoom-out');
  const btnReset = document.getElementById('lb-zoom-reset');
  const btnClose = document.getElementById('lb-close');
  if (!backdrop || !stage || !caption) return;

  let scale = 1;
  const applyScale = () => {
    const target = stage.firstElementChild as HTMLElement | null;
    if (target) {
      target.style.transform = `scale(${scale})`;
    }
    if (btnReset) btnReset.textContent = `${Math.round(scale * 100)}%`;
  };

  const openImage = (src: string, alt: string) => {
    scale = 1;
    stage.dataset.kind = 'image';
    stage.innerHTML = '';
    const img = document.createElement('img');
    img.src = src;
    img.alt = alt;
    stage.appendChild(img);
    caption.textContent = alt || '';
    applyScale();
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const openSvg = (svgEl: SVGElement, cap: string) => {
    scale = 1;
    stage.dataset.kind = 'svg';
    stage.innerHTML = '';
    const clone = svgEl.cloneNode(true) as SVGElement;
    clone.style.maxWidth = '88vw';
    clone.style.maxHeight = '76vh';
    clone.style.width = 'auto';
    clone.style.height = 'auto';
    stage.appendChild(clone);
    caption.textContent = cap;
    applyScale();
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
  };

  btnIn?.addEventListener('click', () => {
    scale = Math.min(3.5, scale + 0.25);
    applyScale();
  });
  btnOut?.addEventListener('click', () => {
    scale = Math.max(0.5, scale - 0.25);
    applyScale();
  });
  btnReset?.addEventListener('click', () => {
    scale = 1;
    applyScale();
  });
  btnClose?.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) close();
  });

  // Attach to all prose images
  document.querySelectorAll<HTMLImageElement>('.prose img').forEach((img) => {
    img.addEventListener('click', () => {
      openImage(img.currentSrc || img.src, img.alt || '');
    });
  });

  // Attach to mermaid diagrams via event delegation
  document.querySelectorAll<HTMLElement>('.mermaid-stage').forEach((mStage) => {
    mStage.addEventListener('click', () => {
      const svg = mStage.querySelector('svg');
      if (svg) openSvg(svg, 'Mermaid 流程图（缩放预览）');
    });
  });
}

function setupTocScrollSpy() {
  const article=document.querySelector<HTMLElement>('article.prose');
  if (!article) return;
  const headings=Array.from(article.querySelectorAll<HTMLElement>('h2[id],h3[id]'));
  const links=Array.from(document.querySelectorAll<HTMLAnchorElement>('.chiri-toc a,.mobile-toc a'));
  const menu=document.querySelector<HTMLDetailsElement>('.mobile-toc');
  const headingTitles = new Map<string, string>();
  for (const h of headings) {
    const titleText = (h.textContent || '').trim();
    headingTitles.set(h.id, titleText);
    const a=document.createElement('a');
    a.href='#'+encodeURIComponent(h.id);
    a.className='permalink';
    a.setAttribute('aria-label','章节链接 '+titleText);
    a.textContent='#';
    h.append(a);
  }
  links.forEach(a=>a.addEventListener('click',()=>{ if(menu) menu.open=false; }));
  if(menu) {
    document.addEventListener('keydown',e=>{ if(e.key==='Escape') menu.open=false; });
    document.addEventListener('click',e=>{ if(!menu.contains(e.target as Node)) menu.open=false; });
  }
  const remember=article.id==='reading';
  const key='reading:'+location.pathname;
  if (remember && article.dataset.aliases) {
    const aliases=JSON.parse(article.dataset.aliases);
    const followAlias=()=>{
      let hash='';
      try {hash=decodeURIComponent(location.hash.slice(1));} catch {return;}
      if (!Object.hasOwn(aliases,hash)) return;
      const target=document.getElementById(aliases[hash]);
      if(target){
        history.replaceState(history.state,'','#'+encodeURIComponent(target.id));
        target.scrollIntoView();
      }
    };
    followAlias();
    window.addEventListener('hashchange',followAlias);
  }
  if(remember && !location.hash) {
    try {
      const saved=localStorage.getItem(key);
      const section=saved && document.getElementById(saved);
      if(section && article.contains(section)){
        const resume=document.createElement('a');
        resume.className='resume';
        resume.href='#'+encodeURIComponent(section.id);
        resume.textContent='继续阅读 · '+(headingTitles.get(section.id) || section.textContent?.replace(/#$/, '').trim() || '');
        document.querySelector('.article-header')?.append(resume);
      }
    } catch {}
  }
  let current='';
  function update(){
    const id=headings.filter(h=>h.getBoundingClientRect().top<=100).pop()?.id??'';
    if(current===id) return;
    current=id;
    links.forEach(a=>{
      const on=decodeURIComponent(a.hash.slice(1))===id;
      a.classList.toggle('active',on);
      if(on) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    if(remember) try {
      if(id) localStorage.setItem(key,id);
      else localStorage.removeItem(key);
    } catch {}
  }
  window.addEventListener('scroll',update,{passive:true});
  update();
  const cite=document.getElementById('cite');
  if(cite && navigator.clipboard){
    cite.hidden=false;
    cite.onclick=async()=>{
      try {await navigator.clipboard.writeText(document.getElementById('citation')!.innerText);cite.textContent='已复制';}
      catch {cite.textContent='请手动选择引用文字';}
    };
  }
}

function setupSearch() {
  const backdrop = document.getElementById('search-modal-backdrop');
  const openBtn = document.getElementById('open-search-btn');
  const closeBtn = document.getElementById('close-search-btn');
  const input = document.getElementById('global-search-input') as HTMLInputElement | null;
  const resultsEl = document.getElementById('global-search-results');
  if (!backdrop || !input || !resultsEl) return;

  let indexData: SearchEntry[] | null = null;

  const loadIndex = async () => {
    if (indexData) return indexData;
    try {
      const res = await fetch('/search-index.json');
      indexData = (await res.json()) as SearchEntry[];
    } catch {
      indexData = [];
    }
    return indexData;
  };

  const escapeHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const renderResults = (q: string) => {
    if (!indexData) return;
    const trimmed = q.trim().toLowerCase();
    if (!trimmed) {
      resultsEl.innerHTML =
        '<div class="search-empty">搜索文章、章节与术语</div>';
      return;
    }

    const terms = trimmed.split(/\s+/).filter(Boolean);
    const scored = indexData
      .map((item) => {
        const hayTitle = item.title.toLowerCase();
        const hayTags = item.tags.join(' ').toLowerCase();
        const hayHeadings = item.headings.join(' ').toLowerCase();
        const hayBody = item.body.toLowerCase();
        let score = 0;
        for (const t of terms) {
          if (hayTitle.includes(t)) score += 10;
          if (item.excerpt.toLowerCase().includes(t) && !item.url.includes('#')) score += 3;
          if (hayTags.includes(t)) score += 7;
          if (hayHeadings.includes(t)) score += 5;
          if (hayBody.includes(t)) score += 2;
        }
        return { item, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    if (!scored.length) {
      resultsEl.innerHTML = `<div class="search-empty">未找到与「${escapeHtml(q)}」相关的内容</div>`;
      return;
    }

    resultsEl.innerHTML = scored
      .slice(0, 12)
      .map(({ item }) => {
        const idx = item.body.toLowerCase().indexOf(terms[0]);
        let snippet = item.excerpt;
        if (idx >= 0) {
          const start = Math.max(0, idx - 40);
          const end = Math.min(item.body.length, idx + 110);
          snippet = (start > 0 ? '…' : '') + item.body.slice(start, end) + (end < item.body.length ? '…' : '');
        }
        return `<a class="search-result-item" href="${item.url}">
          <div class="search-result-title">[${escapeHtml(item.category)}] ${escapeHtml(item.title)}</div>
          <div class="search-result-snippet">${escapeHtml(snippet)}</div>
        </a>`;
      })
      .join('');
  };

  let previous: HTMLElement | null=null;
  const open = async () => {
    previous=document.activeElement as HTMLElement;

    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
    input.focus();
    await loadIndex();
    if (input.value) renderResults(input.value);
  };

  const close = () => {
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
    previous?.focus({preventScroll:true});
  };
  resultsEl.addEventListener('click',e=>{if((e.target as Element).closest('a')) close();});
  backdrop.addEventListener('keydown',e=>{
    if(e.key!=='Tab') return;
    const last=Array.from(backdrop.querySelectorAll<HTMLElement>('button,a')).pop()??input;
    if(e.shiftKey && document.activeElement===input){e.preventDefault();last.focus();}
    else if(!e.shiftKey && document.activeElement===last){e.preventDefault();input.focus();}
  });

  openBtn?.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  input.addEventListener('input', () => renderResults(input.value));
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (backdrop.classList.contains('open')) close();
      else open();
    } else if (e.key === 'Escape' && backdrop.classList.contains('open')) {
      close();
    }
  });
}

function setupGlossaryFilter() {
  const input = document.getElementById('glossary-filter-input') as HTMLInputElement | null;
  const countEl = document.getElementById('glossary-filter-count');
  if (!input || !countEl) return;

  const rows = Array.from(document.querySelectorAll<HTMLTableRowElement>('.prose tbody tr'));
  const total = rows.length;
  countEl.textContent = `共 ${total} 条词条`;

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    let shown = 0;
    for (const row of rows) {
      const match = !q || row.innerText.toLowerCase().includes(q);
      row.style.display = match ? '' : 'none';
      if (match) shown++;
    }
    countEl.textContent = q ? `匹配 ${shown} / ${total} 条` : `共 ${total} 条词条`;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupThemeAndMenu();
  setupReadingProgress();
  setupProseEnhancements();
  setupLightbox();
  setupTocScrollSpy();
  setupSearch();
  setupGlossaryFilter();
  renderMermaidDiagrams(getTheme());
});
