function visit(node, cb) {
  if (!node || typeof node !== 'object') return;
  cb(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      visit(child, cb);
    }
  }
}

export function rehypeImgAttrs() {
  return (tree) => {
    visit(tree, (node) => {
      if (node.type === 'element' && node.tagName === 'img') {
        node.properties = node.properties || {};
        if (!node.properties.loading) node.properties.loading = 'lazy';
        if (!node.properties.decoding) node.properties.decoding = 'async';
      }
    });
  };
}
