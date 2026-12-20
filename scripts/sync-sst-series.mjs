import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BLOG_ROOT = path.resolve(__dirname, '..');
const SOURCE_DIR = path.resolve(BLOG_ROOT, '..', 'simcenter-sst-blog-series');

const POSTS_META = [
  {
    srcFile: '01-overview-and-selection.md',
    slug: '01-overview-and-selection',
    order: 1,
    shortTitle: '破局与全景：软件选型与全流程地图',
    description:
      '精译 Mynaric 商业航天激光通信终端热建模提速 83% 案例与 ATA 官方指南，横向对比 SST、Thermal Desktop 与 ESATAN-TMS，绘制端到端装配有限元协同全流程地图。',
    pubDate: '2026-12-15',
    tags: ['Simcenter 3D SST', '软件选型', '商业航天', '工作流'],
    cover: '/images/sst-series/fig01_mynaric_impact.png',
    coverAlt: 'Mynaric 商业航天激光通信终端热建模效率跃迁图',
  },
  {
    srcFile: '02-gpu-raytracing-and-troubleshooting.md',
    slug: '02-gpu-raytracing-and-troubleshooting',
    order: 2,
    shortTitle: '算力革命：GPU 光追辐射与收敛排坑',
    description:
      '精译 Maya HTT GPU 光线追踪核心技术博文，融合 TMG 轨道角系数理论、NASA TFAWS 2023 大模型加速基准、50 页自检手册与 Radiation Patch 收敛排坑清单。',
    pubDate: '2026-12-16',
    tags: ['GPU 光线追踪', '轨道辐射', '角系数', '排坑指南'],
    cover: '/images/sst-series/fig04_gpu_speedup_benchmark.png',
    coverAlt: 'GPU 光线追踪实测加速比与建模范式演进对比图',
  },
  {
    srcFile: '03-mli-coupling-and-heat-pipes.md',
    slug: '03-mli-coupling-and-heat-pipes',
    order: 3,
    shortTitle: '星上核心组件：MLI、热耦合与恒导热管',
    description:
      '系统拆解多层隔热组件（MLI）四类建模法、装配体非共节点热耦合与 1:5 网格规范，以及蜂窝板内嵌恒导热管（CCHP）实操与 2406 版本 Bug 101709 避坑指南。',
    pubDate: '2026-12-17',
    tags: ['MLI 多层隔热', '热耦合', '恒导热管 CCHP', '组件建模'],
    cover: '/images/sst-series/fig09_cchp_honeycomb_case.png',
    coverAlt: '蜂窝板内嵌恒导热管传热路径与实测降温效果对比图',
  },
  {
    srcFile: '04-lunar-martian-and-thermoelastic.md',
    slug: '04-lunar-martian-and-thermoelastic',
    order: 4,
    shortTitle: '极端深空与光机热一体：月火环境与 STOP',
    description:
      '对比月球真空月壤与火星沙尘暴辐射环境，精译 NASA LRO 月球南极着陆点选址与 Astrolab FLEX 月球车机构运动、异构网格热-结构映射（STOP）实战。',
    pubDate: '2026-12-18',
    tags: ['月球热环境', '火星仿真', '机构运动', '光机热 STOP'],
    cover: '/images/sst-series/fig10_moon_vs_mars_thermal.png',
    coverAlt: '月球与火星表面热环境物理机制对比图',
  },
  {
    srcFile: '05-1d-3d-cosim-orbital-datacenter.md',
    slug: '05-1d-3d-cosim-orbital-datacenter',
    order: 5,
    shortTitle: '跳出纯 3D：轨道数据中心与 1D/3D 联合仿真',
    description:
      '拆解轨道数据中心 SST + Amesim + HEEDS 多物理场联合优化架构与相变热管五段式 1D/3D 耦合工作流，提炼纯 3D 等效与系统级联仿的工程选用判据。',
    pubDate: '2026-12-19',
    tags: ['1D/3D 联合仿真', 'Simcenter Amesim', '轨道数据中心', '相变热管'],
    cover: '/images/sst-series/fig13_orbital_datacenter_cosim.png',
    coverAlt: '轨道数据中心 SST + Amesim + HEEDS 多物理场联合仿真架构图',
  },
  {
    srcFile: '06-rom-tbt-correlation-and-nxopen.md',
    slug: '06-rom-tbt-correlation-and-nxopen',
    order: 6,
    shortTitle: '工程闭环：热降阶模型、试验修正与 Python 自动化',
    description:
      '打通热降阶模型（ROM / PARAM REDUCE / GMM-TMM）、ESA 伴随法热平衡试验（TBT）自动修正与 NXOpen Python 批量自动化前处理最后一公里。',
    pubDate: '2026-12-20',
    tags: ['热降阶模型 ROM', 'TBT 试验修正', 'NXOpen Python', '工程自动化'],
    cover: '/images/sst-series/fig16_rom_param_reduce_flow.png',
    coverAlt: '空间热降阶模型 PARAM REDUCE 工作流与火星直升机周期对比图',
  },
];

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (!entry.name.endsWith('.md')) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function countWords(md) {
  const plain = md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*`~|_$-]/g, ' ');
  const cjk = (plain.match(/[\u4e00-\u9fff]/g) || []).length;
  const words = (plain.match(/[A-Za-z0-9_]+/g) || []).length;
  return cjk + words;
}

function stripFirstH1(content) {
  const lines = content.split(/\r?\n/);
  let inCode = false;
  let extractedTitle = '';
  const out = [];
  let stripped = false;
  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCode = !inCode;
    }
    if (!inCode && !stripped && /^#\s+(.+)$/.test(line)) {
      extractedTitle = line.replace(/^#\s+/, '').trim();
      stripped = true;
      continue;
    }
    out.push(line);
  }
  return { title: extractedTitle, body: out.join('\n').replace(/^\n+/, '') };
}

function rewriteLinks(content) {
  let text = content;
  // Rewrite image paths: images/... or ./images/... -> /images/sst-series/...
  text = text.replace(
    /(!\[[^\]]*\]\()(?:\.\/)?images\/([^)]+)\)/g,
    '$1/images/sst-series/$2)'
  );
  // Rewrite relative article links: ./0X-....md or 0X-....md (with optional #hash)
  text = text.replace(
    /(\[[^\]]+\]\()(?:\.\/)?(0[1-6]-[a-z0-9-]+)\.md(#[^)]*)?\)/g,
    (_, prefix, slug, hash) => `${prefix}/posts/${slug}/${hash || ''})`
  );
  // Rewrite GLOSSARY.md links
  text = text.replace(
    /(\[[^\]]+\]\()(?:\.\/)?GLOSSARY\.md(#[^)]*)?\)/g,
    (_, prefix, hash) => `${prefix}/glossary/${hash || ''})`
  );
  // Rewrite README.md links
  text = text.replace(
    /(\[[^\]]+\]\()(?:\.\/)?README\.md(#[^)]*)?\)/g,
    (_, prefix, hash) => `${prefix}/series/simcenter-sst/${hash || ''})`
  );
  return text;
}

function yamlEscape(str) {
  return JSON.stringify(str);
}

function main() {
  if (!fs.existsSync(SOURCE_DIR)) {
    console.error(`Source directory not found: ${SOURCE_DIR}`);
    process.exit(1);
  }

  const publicImagesDir = path.join(BLOG_ROOT, '.imports', 'public', 'images', 'sst-series');
  const postsOutDir = path.join(BLOG_ROOT, '.imports', 'content', 'posts');
  const pagesOutDir = path.join(BLOG_ROOT, '.imports', 'content', 'pages');

  fs.mkdirSync(postsOutDir, { recursive: true });
  fs.mkdirSync(pagesOutDir, { recursive: true });

  // 1. Copy all images
  copyDirRecursive(path.join(SOURCE_DIR, 'images'), publicImagesDir);

  // 2. Sync 6 posts
  for (const meta of POSTS_META) {
    const raw = fs.readFileSync(path.join(SOURCE_DIR, meta.srcFile), 'utf8');
    const { title, body } = stripFirstH1(raw);
    const rewritten = rewriteLinks(body);
    const wordCount = countWords(rewritten);
    const readingMinutes = Math.max(5, Math.round(wordCount / 380));
    const figureCount = (rewritten.match(/!\[[^\]]*\]\(/g) || []).length;

    const cleanTitle = (title || meta.shortTitle).replace(/^第\s*\d+\s*篇[：:]\s*/, '');

    const frontmatter = [
      '---',
      `title: ${yamlEscape(cleanTitle)}`,
      `shortTitle: ${yamlEscape(meta.shortTitle)}`,
      `description: ${yamlEscape(meta.description)}`,
      `pubDate: ${meta.pubDate}`,
      `series: ${yamlEscape('Simcenter 3D SST 深度译注专栏 · 第一期')}`,
      `seriesOrder: ${meta.order}`,
      `seriesTotal: 6`,
      `tags: [${meta.tags.map(yamlEscape).join(', ')}]`,
      `cover: ${yamlEscape(meta.cover)}`,
      `coverAlt: ${yamlEscape(meta.coverAlt)}`,
      `wordCount: ${wordCount}`,
      `readingMinutes: ${readingMinutes}`,
      `figureCount: ${figureCount}`,
      '---',
      '',
    ].join('\n');

    fs.writeFileSync(
      path.join(postsOutDir, `${meta.slug}.md`),
      frontmatter + rewritten,
      'utf8'
    );
    console.log(`Synced post: ${meta.slug}.md (${wordCount} words, ${figureCount} figs)`);
  }

  // 3. Sync README -> pages/series-sst.md
  {
    const raw = fs.readFileSync(path.join(SOURCE_DIR, 'README.md'), 'utf8');
    const { title, body } = stripFirstH1(raw);
    const rewritten = rewriteLinks(body);
    const wordCount = countWords(rewritten);
    const fm = [
      '---',
      `title: ${yamlEscape(title || 'Simcenter 3D SST 深度译注专栏（第一期）')}`,
      `subtitle: ${yamlEscape('主篇精译 + 多源互证 + 工程评注 · 6 篇连载导航与原始文献索引')}`,
      `description: ${yamlEscape('Simcenter 3D Space Systems Thermal（SST）中文深度译注专栏第一期完整目录、三条角色阅读路径、配图总览与官方原始链接索引。')}`,
      `updatedDate: 2026-12-20`,
      `wordCount: ${wordCount}`,
      '---',
      '',
    ].join('\n');
    fs.writeFileSync(path.join(pagesOutDir, 'series-sst.md'), fm + rewritten, 'utf8');
    console.log(`Synced page: series-sst.md (${wordCount} words)`);
  }

  // 4. Sync GLOSSARY -> pages/glossary.md
  {
    const raw = fs.readFileSync(path.join(SOURCE_DIR, 'GLOSSARY.md'), 'utf8');
    const { title, body } = stripFirstH1(raw);
    const rewritten = rewriteLinks(body);
    const wordCount = countWords(rewritten);
    const fm = [
      '---',
      `title: ${yamlEscape(title || 'Simcenter 3D SST 专栏统一术语表')}`,
      `subtitle: ${yamlEscape('14 项强制基准术语 + 47 条分类核心词条 + 27 条缩略语与译注体例规范')}`,
      `description: ${yamlEscape('Simcenter 3D Space Systems Thermal（SST）与航天热控中英术语统一对照表与工程翻译规范。')}`,
      `updatedDate: 2026-12-20`,
      `wordCount: ${wordCount}`,
      '---',
      '',
    ].join('\n');
    fs.writeFileSync(path.join(pagesOutDir, 'glossary.md'), fm + rewritten, 'utf8');
    console.log(`Synced page: glossary.md (${wordCount} words)`);
  }

  console.log('Staged in .imports/ only. Review changes before merging.');
}

main();
