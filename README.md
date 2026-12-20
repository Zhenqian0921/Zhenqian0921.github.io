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

### 本地私人管理台

管理台推荐使用 Node.js 24.5+，本机验证版本为 25.6.1。先运行 `npm run build`，再运行 `npm run admin`。修改文章或新增资源后重新构建并重启管理服务。构建后可用 `npm run admin:test` 运行隔离测试。

- [管理台](http://127.0.0.1:4380/manage/) 读取本机 .admin-data/login.txt 的随机码登录。会话 8 小时，退出或重启会失效。登录码泄露后停止服务，将该文件移出项目再重启生成新码。不要分享登录码或数据库。
- [采集预览](http://127.0.0.1:4381/) 只记录经过此端口的本机请求。不要对公网开放这两个端口。公网统计另存于 D1，原站脚本、Worker 与本机分开查看。
- 首次启动时可导入本地编辑计划（计划文件不提交）。此后管理台中的排期独立存于 .admin-data/blog.sqlite，修改不会回写 Markdown、提交 Git 或发布文章。
- 导出 JSON 包含选题、草稿、云端缓存和最近 365 天统计，注意保密。完整备份请先停服务再复制 .admin-data 下的数据库及同名辅助文件。恢复也要先停服务。当前未提供 JSON 导入。
- 以北京时间汇总请求，不写入 IP、原始来源地址、完整 User-Agent、搜索内容或访客 ID。每个有请求的日期首次写入时清理超过 365 天的统计。分类仅根据客户端声明推测，AI 引荐单独统计。预览页会采集阅读和交互事件，浏览器启用 DNT 或 GPC 时跳过脚本事件。
- 公开构建新增 /api/articles.json、/llms.txt 和每篇文章下的 index.md。正文将以 Markdown 原文提供，勿在正文和注释中存放私有信息。管理模块和数据目录不属于公开构建。

### 公网运营 V3

- 管理台启动及每天检查外链报告是否超过七天，过期时复查公开文章中已列入允许列表的 HTTPS 来源。不跟随跳转，404 和 410 用 GET 再查。手动执行 `npm run admin:links` 可立即刷新。运营周报同时展示来源、文章时效、元数据缺项与选题提示。

- Worker 提供 [博客](https://zhenqian-blog.zhenqian0921-blog.workers.dev/)、公开的 /mcp 和 /_read 采集接口。GitHub Pages 通过 src/config/collector.json 选择采集域名。没有脚本的客户端直连原站不会计入请求。按日聚合，探针流量单列。客户端名称是声明；只有边缘提供机器人验证信号时才额外标记。
- 本机有 Wrangler 授权时用 `node admin/cloud.mjs` 更新统计。管理台启动后每 30 分钟尝试同步，运营周报按当前来源实时计算近七日对比。同步错误保留旧缓存，不代表近期没有流量。
- 使用 `node admin/stdio.mjs` 启动只读 MCP，或连接 Worker 的 /mcp（无状态 JSON HTTP）。本机 stdio 使用 dist 文件，公开 MCP 使用 Worker 部署的静态快照。所有工具只返回公开内容，不执行下载的代码。
- 编辑台支持独立文章草稿和简版预览。发布前先保存，再输入链接名确认。要求干净的 main 与远程一致，运行本地构建和链接检查，仅提交新增文章。已推送不表示 Pages 构建成功，另查 Actions。若 Worker 待同步，请按下文重新部署。
- 生产配置位于本机 .admin-data/production.json。可根据 edge/wrangler.json 重建，修改 main 为 ../edge/worker.mjs，填入已有 D1 的 ID。使用 `npm install --prefix .admin-data/cli wrangler@4.176.0` 安装 CLI，登录后用 `node .admin-data/cli/node_modules/wrangler/bin/wrangler.js d1 execute DB --remote --config .admin-data/production.json --file edge/schema.sql` 初始化表。
- 手工发布需分别更新两个站点。完成构建后运行 `node .admin-data/cli/node_modules/wrangler/bin/wrangler.js deploy --config .admin-data/production.json`，推送 main 后等 Pages 部署完成，再运行 `node scripts/verify-public.mjs`。脚本会向公网发送标注为验收的请求。

### 文章发布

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
