# 轨道热控与仿真笔记 · AeroCAE Thermal Lab

个人技术博客源码仓库，托管于 GitHub Pages：**<https://zhenqian0921.github.io>**

## 技术栈
- **Astro 5**（纯静态构建，零后端依赖）
- **KaTeX**（构建期预渲染 LaTeX 数学公式，字体与样式本地打包）
- **Mermaid**（深浅色主题自适应交互流程图 + 点击放大）
- **站内全文检索**（`Ctrl+K` 即时检索中英文关键词、标题与术语）
- **高清图片灯箱缩放**（支持 300 DPI 工程图无损缩放预览）
- **RSS 订阅**（`/rss.xml`）与 **Sitemap**（`/sitemap-index.xml`）

## 日常写作与发布

```bash
# 1. 本地预览
npm run dev

# 2. 如果更新了上级目录 simcenter-sst-blog-series 的专栏原稿，一键同步：
npm run sync

# 3. 本地构建校验
npm run build

# 4. 推送即自动触发 GitHub Actions 上线
git add .
git commit -m "post: add new article"
git push
```

新增独立文章时，只需在 `src/content/posts/` 下创建 `.md` 文件并填写标准 frontmatter，图片放入 `public/images/`，推送到 `main` 分支即可自动部署。
