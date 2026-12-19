function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function visit(node, cb) {
  if (!node || typeof node !== 'object') return;
  cb(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      visit(child, cb);
    }
  }
}

export function remarkMermaid() {
  return (tree) => {
    visit(tree, (node) => {
      if (node.type === 'code' && node.lang === 'mermaid') {
        const raw = node.value || '';
        const encoded = encodeURIComponent(raw);
        node.type = 'html';
        node.value = `<figure class="mermaid-figure" data-mermaid-encoded="${encoded}"><div class="mermaid-stage"><pre class="mermaid">${escapeHtml(raw)}</pre></div><figcaption class="mermaid-caption">交互流程图 · 点击可全屏缩放查看</figcaption></figure>`;
        delete node.lang;
        delete node.meta;
      }
    });
  };
}
