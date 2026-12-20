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
      localStorage.setItem('aerocae-theme-pref', pref);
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

  const menuBtn = document.getElementById('mobile-menu-btn');
  const nav = document.getElementById('site-nav');
  menuBtn?.addEventListener('click', () => {
    nav?.classList.toggle('mobile-open');
  });
}

function setupReadingProgress() {
  const bar = document.getElementById('reading-progress');
  if (!bar) return;
  const update = () => {
    const doc = document.documentElement;
    const total = doc.scrollHeight - doc.clientHeight;
    const pct = total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0;
    bar.style.width = `${pct}%`;
  };
  window.addEventListener('scroll', update, { passive: true });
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

  // Attach to all prose images and banner images
  document.querySelectorAll<HTMLImageElement>('.prose img, .zoomable-img').forEach((img) => {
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
  const tocLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.chiri-toc a[href^="#"]'));
  if (!tocLinks.length) return;

  const headingEls = tocLinks
    .map((a) => {
      const id = decodeURIComponent(a.getAttribute('href')?.replace(/^#/, '') || '');
      return id ? document.getElementById(id) : null;
    })
    .filter((el): el is HTMLElement => Boolean(el));

  if (!headingEls.length) return;

  const linkById = new Map<string, HTMLAnchorElement>();
  tocLinks.forEach((a) => {
    const id = decodeURIComponent(a.getAttribute('href')?.replace(/^#/, '') || '');
    if (id) linkById.set(id, a);
  });

  const setActive = (id: string) => {
    tocLinks.forEach((a) => a.classList.remove('active'));
    linkById.get(id)?.classList.add('active');
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length > 0) {
        setActive(visible[0].target.id);
      }
    },
    { rootMargin: '-80px 0px -70% 0px', threshold: 0 }
  );

  headingEls.forEach((el) => observer.observe(el));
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
        '<div class="search-empty">输入关键词即时检索全部 6 篇深度文章与统一术语表</div>';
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

  const open = async () => {
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
    input.focus();
    await loadIndex();
    if (input.value) renderResults(input.value);
  };

  const close = () => {
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
  };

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
