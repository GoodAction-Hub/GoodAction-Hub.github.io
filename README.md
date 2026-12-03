# GoodAction Hub公益慈善生活平台

GoodAction Hub 是一个聚合公益活动、无障碍餐饮和课程信息的开源站点：

[![Open in GitHub Codespaces][3]][4]
[![Open in Gitpod][5]][6]

- 公益慈善活动截止日期（路径：`/zh-CN/activities/`）：基于 [hust-open-atom-club/open-source-deadlines][7] 改造，汇总会议、竞赛与活动的关键时间节点。
- 无障碍友好美食指南（路径：`/zh-CN/restaurants/`）：提供餐厅无障碍信息与导航入口。
- 公益课程（路径：`/zh-CN/tutoring/`）：提供课程介绍及相关学习资源。

## 模块来源说明

为便于理解项目结构与来源，现对两大模块的来源说明如下：

- 公益慈善活动截止日期（改造自开源项目）
  - 基于 [hust-open-atom-club/open-source-deadlines][7] 改造开发
  - 我们的改动：
    - 🎯 主题转换：从开源技术活动切换为公益慈善活动
    - 🎨 UI 增强：视觉与交互优化
    - 📊 数据适配：统一数据模型，适配公益活动特点
  - 致谢：感谢原项目团队的开源贡献与优秀架构

- 无障碍友好美食指南（原创模块）
  - 路径：`/zh-CN/restaurants/`
  - 目标：提升餐饮空间的无障碍友好度信息的可获得性
  - 内容：餐厅无障碍设施线索、就餐体验与导航建议

## 核心功能

- 公益慈善活动截止日期（路径：`/zh-CN/activities/`）
  - 汇总公益会议、竞赛与活动的关键时间节点，支持时区展示与人类可读日期
  - 提供「日历添加」与「倒计时」等便捷功能（组件参考：`components/AddToCalendar.tsx`、`components/CountdownTimer.tsx`、`components/TimelineItem.tsx`）
  - 活动数据由独立数据仓库统一维护并提供

- 无障碍友好美食指南（路径：`/zh-CN/restaurants/`）
  - 聚焦无障碍就餐体验与友好餐饮空间，提供更易获取的线索与导航入口
- 公益课程（路径：`/zh-CN/tutoring/`）
  - 支持搜索、按标签筛选及查看课程详情和资源

## 数据贡献指引

我们非常欢迎社区贡献。活动、餐厅和课程数据由独立数据仓库维护，请在以下仓库提交与更新：

- https://github.com/GoodAction-Hub/GoodAction-data

适用范围：

- 新增或修正公益活动（会议、竞赛、活动）信息
- 新增或修正无障碍友好美食地信息
- 补充无障碍要素、来源链接与说明
- 新增或修正课程及学习资源信息

提交方式：

- 在数据仓库发起 Pull Request
- 或在数据仓库提交 Issue，由维护者协助跟进

如对本仓库页面结构或展示逻辑有改进建议，欢迎在本仓库继续提交 PR 或在 Discussions 讨论。

💡 **新手友好提示**：如果您不熟悉 Pull Request 流程，也可以通过 Discussions 和 Issues 提交信息，我们来协助整理。

> 🎉 **每一份贡献都很珍贵，欢迎您的参与！**

## 开发指南

### 环境准备

本项目使用 PNPM 管理依赖，使用 [ViNext][14] 和 Vite 将 Next.js App Router 导出为静态站点。开发和部署使用 Node.js 26 和 PNPM 12。

### 本地启动

1. **克隆项目**

   ```bash
   git clone https://github.com/GoodAction-Hub/GoodAction-Hub.github.io.git
   cd GoodAction-Hub.github.io
   ```

2. **安装依赖**

   ```bash
   pnpm install
   ```

3. **激活 Git Hook（此步骤会在安装依赖后自动执行）**

   ```bash
   pnpm run prepare
   ```

4. **启动开发服务器**

   ```bash
   pnpm dev
   ```

5. **（可选）剪枝**

   ```bash
   pnpm knip
   ```

在浏览器中打开 Vite 输出的本地地址即可看到项目页面。语言路径为
`/zh-CN/`、`/zh-TW/` 和 `/en-US/`。构建时下载活动、餐厅和课程数据快照，
为每种语言生成每页最多 10 条的可见语义化目录和详情页；活动和餐厅目录还提供静态分页链接
（例如 `/zh-CN/activities/page/2/`）。浏览器按需动态导入同一 JSON 快照，
在本地搜索和筛选；筛选状态通过 URL 参数保存，分页链接则直接访问对应静态页面。
数据仓库更新后需要重新构建部署才能发布新目录和详情页。
活动收藏和显示时区由 MobX-RESTful 保存在浏览器 IndexedDB 中，首次使用时会
迁移旧的本地收藏与时区设置；IndexedDB 不可用时会记录错误，修改无法持久化。

餐厅推荐在浏览器内使用 Transformers.js 和 BGE-small-zh-v1.5 中文向量模型，
不再调用星火或推荐 API。打开餐厅页面的「AI 美食推荐官」，输入城市和中文偏好
即可测试；首次排序从站点静态资源下载约 24 MB 模型及约 22 MB ONNX 运行时，
后续缓存取决于浏览器。模型不可用时会提示并展示普通筛选结果。语义排序不能保证预算、
否定条件或无障碍设施准确，实际使用前请核实餐厅信息。

### 部署与运维

- 构建：`pnpm build`，下载数据并将完整静态站点导出到 `dist/client`。
- 本地验证静态站点：`npm start`；构建并预览：`pnpm preview`。
- 类型检查：`npm test`。
- Cloudflare Pages Git 集成：通过 Cloudflare GitHub App 连接仓库，设置生产分支、
  构建命令 `pnpm build` 和输出目录 `dist/client`；不要配置 Worker 部署命令或
  Pages Functions。数据仓库更新不会自动触发本站构建，需重新部署以更新快照。
- 手动构建并部署至名为 `goodaction-hub` 的 Pages 项目：`pnpm deploy`。

站点没有服务端 API、Pages Functions 或运行时 Worker。静态页面、JS、CSS、图片和字体
直接由 Pages 提供；`public/_redirects` 保留旧路径跳转。构建必须能访问数据仓库，
下载失败会中止部署，避免发布空目录。

安装依赖时会从 Hugging Face 下载固定版本的模型到 `public/models`，校验 SHA-256，
并复制已安装依赖中的 ONNX 运行时；这些文件不提交 Git，会随静态站点一起发布。
安装环境无法访问 Hugging Face 时，可设置 `HF_ENDPOINT` 为兼容的镜像地址；
下载内容仍须通过校验。构建或开发启动前会检查资源，跳过安装脚本时需手动运行
`node scripts/download-model.mjs`。部署前请核验模型及转换产物的分发许可。

### 反馈与支持

- 提交 Issue：用于报告 bug 或提出功能建议
- 发起讨论：欢迎在 Discussions 分享使用体验与数据来源
- 路由与无障碍建议：如发现路径大小写或页面访问问题，请附上平台与链接便于排查

### 技术栈

- **框架**: [ViNext][14] / Vite，兼容 [Next.js App router][9]
- **UI**: [Tailwind CSS][10] & [shadcn/ui][11]
- **状态管理**: [MobX][15]
- **搜索**: [Fuse.js][13]

[3]: https://github.com/codespaces/badge.svg
[4]: https://codespaces.new/GoodAction-Hub/GoodAction-Hub.github.io
[5]: https://gitpod.io/button/open-in-gitpod.svg
[6]: https://gitpod.io/?autostart=true#https://github.com/GoodAction-Hub/GoodAction-Hub.github.io
[7]: https://github.com/hust-open-atom-club/open-source-deadlines
[9]: https://nextjs.org/
[10]: https://tailwindcss.com/
[11]: https://ui.shadcn.com/
[13]: https://github.com/krisk/fuse
[14]: https://github.com/cloudflare/vinext
[15]: https://mobx.js.org/
