# Liu Zhenqian

个人博客源码仓库，托管于 GitHub Pages：**<https://zhenqian0921.github.io>**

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

# 2. 可选导入。上级目录的旧 SST 原稿仅写入 .imports/ 暂存区，需比对合并，避免覆盖编辑稿。
npm run sync

# 3. 本地构建校验
npm run build
python scripts/check-blog.py  # Python 3.9+

# 4. 推送即自动触发 GitHub Actions 上线
git add .
git commit -m "post: add new article"
git push
```

新增独立文章时，只需在 `src/content/posts/` 下创建 `.md` 文件并填写标准 frontmatter，图片放入 `public/images/`，推送到 `main` 分支即可自动部署。

## 文章与专栏维护

- 在 src/lib/library.ts 登记专栏的 id、标题、简介和状态。每篇文章填 seriesId 与从 1 开始的连续 seriesOrder，独立文章省略两项。上下篇按专栏分组，归档按发布日期倒序。
- featured 控制首页精选。related 填文章文件名数组（不含扩展名），填写前检查关联内容是否直接帮助读者。已有文章改标题时保留文件名，章节改名时在 src/config/legacy-headings.json 补充旧锚点至新锚点的映射。
- revisions 按新到旧写 date 和 note。引用原始资料时注明作者、出处、版本和适用范围，译注模板见 docs/source-template.md。区分来源数据、推导和本地试算。
- 实验材料按主题存入 public/downloads/ 子目录。attachments 填 label 和以 /downloads/ 开头的 file，项目页自动收录。发布前去除个人路径与非公开数据，核实再分发权限。
- 复算示例可运行 python public/downloads/cooling/cooling.py，结果写入同目录 cooling.csv。可与解析温度 20 + 60 exp(-2) 对照。
- 搜索索引按二、三级标题分节。构建后检查脚本验证内部路径、锚点、旧链接目标、附件、相邻文章、RSS 收录和公式渲染错误。外部引用与浏览器交互需要另行检查。
