# AGENTS.md — Kirari Astro Blog Theme

本文件为 AI 编程与写作助手（Antigravity / Claude Code / Codex / Cursor / Gemini CLI 等）提供 `astro-theme-kirari` 的仓库地图、开发约束与内置 Skills 指引。

## 1. 技术栈与项目结构

- **框架与样式**：Astro 5（静态输出 `output: "static"`）、Svelte 5（交互岛）、Tailwind CSS v3、Stylus（局部组件样式）、Biome（格式化与 lint）。
- **核心交互与内容**：Swup（无刷新页面过渡）、Pagefind（静态全文检索）、Expressive Code（代码高亮）、KaTeX（数学公式）、Mermaid（流程图）、PhotoSwipe（图片灯箱）、Sharp（图像优化）。

### 目录地图

```text
src/
├── config.ts                  # 主配置入口（站点、导航、首页、毛玻璃、评论、赞助等）
├── types/config.ts            # 全部配置项 TypeScript 类型定义
├── constants/
│   ├── constants.ts           # 全局常量（PAGE_SIZE、PAGE_WIDTH、主题模式）
│   ├── link-presets.ts        # 导航栏内置 LinkPreset 映射
│   └── projects.ts            # /projects/ 工坊作品页分组数据
├── content/
│   ├── config.ts              # Zod Content Collections Schema（posts/notes/essays/spec）
│   ├── posts/                 # 篇章（长文）
│   ├── notes/                 # 笔记（教程/速查）
│   ├── essays/                # 随笔（轻量动态/多图画廊）
│   └── spec/about.md          # 关于页正文
├── layouts/
│   ├── Layout.astro           # 全局壳：懒加载 Mermaid/PhotoSwipe/KaTeX、Swup 同步、进度条、纯净背景模式
│   └── MainGridLayout.astro   # 三栏主网格、毛玻璃桌面目录卡 + 点状导轨、MobileToc、FilterPanel
├── components/                # Astro 与 Svelte UI 组件（Navbar、Search、FilterPanel、TOC、BackToTop 等）
├── pages/                     # 路由页面（含 filter-index.json.ts、rss.xml.ts、projects.astro）
├── plugins/                   # Remark / Rehype / Expressive Code 插件
├── styles/                    # 全局 CSS / Stylus（main.css、markdown.css、variables.styl 等）
└── utils/                     # 内容、筛选、搜索定位、OG 图像压缩、RSS 等纯工具函数
scripts/
├── new-content.js             # 交互式脚手架（pnpm new）
├── clean-examples.js          # 一键清理带 example 标签的示例内容（pnpm clean:examples）
└── check-copywriting.js       # 中文文案排版检查（pnpm typ）
tests/                         # Node 原生单元测试（pnpm test）
```

## 2. 常用命令

```bash
pnpm dev                         # 本地开发服务器（http://localhost:4321）
pnpm new                         # 交互式创建篇章 / 笔记 / 随笔
pnpm clean:examples -- --dry-run # 预览带 example 标签的官方示例
pnpm clean:examples              # 删除带 example 标签的官方示例
pnpm typ --changed               # 检查变更 Markdown 的中文排版规范
pnpm check                       # Astro + TypeScript 类型检查
pnpm test                        # 运行筛选与搜索定位单元测试
pnpm lint                        # Biome 检查并自动格式化 ./src
pnpm build                       # 生产构建并生成 Pagefind 索引
```

> **提示**：不要在运行 `pnpm dev` 的同时执行 `pnpm build` / `pnpm check` 后继续复用旧 Vite 缓存；若开发服务器出现 Svelte `invalid_bundler_config` 水合错误，执行 `rm -rf node_modules/.vite && pnpm dev` 即可恢复。

## 3. 二次开发与样式红线（必读）

修改样式、布局或新增功能时，请务必遵守以下约束，避免踩坑：

1. **Tailwind v3 CSS 变量透明度语法**：禁止 `text-[var(--primary)]/85`、`bg-[var(--primary)]/10` 这类写法（Tailwind v3 无法解析 CSS 变量透明度并会静默失效）。改用 `bg-[var(--btn-regular-bg)]`、`opacity-85` 或标准 CSS `color-mix(in oklch, var(--primary) 16%, transparent)`。
2. **Stylus 中的 `color-mix`**：Stylus 会把 `in` 当作运算符报错；若在 `<style lang="stylus">` 中使用 `color-mix(in oklch, ...)`，必须包裹 `unquote("...")`，或直接写在普通 `<style>` 中。
3. **文字亮度阶梯**：本主题只定义了 `text-90`、`text-75`、`text-50`、`text-30`，**没有 `text-60`**。暗色模式下 `.prose` 外的自定义文本须显式指定 `text-90` / `text-75`。
4. **Swup 无刷新过渡兼容**：
   - 全局点击/键盘监听请使用幂等 `document` 事件委托（挂载 `window.__kirari...` 守卫防止重复绑定）。
   - 页面级状态刷新须挂钩 `window.swup.hooks.on("page:view" | "content:replace" | "visit:start")`。
   - 跨页常驻浮层（如 `FilterPanel`）应挂载在 Swup 容器之外；页内锚点链接须加 `data-no-swup`。
5. **性能红线**：
   - Mermaid、PhotoSwipe、KaTeX CSS、OverlayScrollbars 必须保持动态按需 `import()`，禁止在 `Layout.astro` 顶层静态导入。
   - `scroll` 回调中禁止写 `:root` CSS 变量、禁止调用 `getBoundingClientRect()` / `scrollHeight`，使用缓存几何 + `ResizeObserver` + `requestAnimationFrame`。
   - 不要给 `#back-to-top-btn` 添加 Tailwind `relative` 类（会覆盖 `position: fixed`）。
6. **纯净背景模式（Zen BG）**：`#zen-bg-overlay` 保持 `z-[60]`，且 `html.zen-bg-mode` 下必须对隐藏的 `#top-row`、`#main-grid` 禁用 `pointer-events`，确保退出按钮始终可点击。
7. **配置优先**：新增通用功能时优先在 `src/types/config.ts` 与 `src/config.ts` 暴露带合理默认值的配置项，避免在组件中硬编码个人站点信息。

## 4. 内置 Skills 指引

本仓库在 `.agents/skills/` 下内置了 3 个专用技能，遇到对应任务时请按需读取并严格遵循：

- **[kirari-content-authoring](./.agents/skills/kirari-content-authoring/SKILL.md)**：撰写、润色、整理篇章 / 笔记 / 随笔，规范 Frontmatter、配图与 Markdown/MDX 特性。
- **[chinese-copywriting-guidelines](./.agents/skills/chinese-copywriting-guidelines/SKILL.md)**：执行中文文案排版指北与 `pnpm typ` 校对。
- **[kirari-theme-customization](./.agents/skills/kirari-theme-customization/SKILL.md)**：对 Kirari 进行配置扩展、UI 排版微调、组件开发与新功能二次改造。

## 5. 完成任务前的验证清单

- 仅修改文档/文章：`pnpm typ --changed` + `pnpm check`
- 修改代码/样式/配置：`pnpm lint` + `pnpm check` + `pnpm test` + `pnpm build`
