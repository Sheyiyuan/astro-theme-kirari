---
title: Kirari 主题使用指南
published: 2026-01-01
description: "快速了解 Kirari 博客主题的核心功能、目录结构、常用配置与写作工作流。"
image: "./images/cover.webp"
tags: ["Kirari", "Astro", "使用指南"]
category: "入门"
draft: true
pin: 1
lang: ""
comments: true
sponsor: true
---

:::note[草稿示例说明]
本文默认处于草稿状态（`draft: true`），仅在本地开发预览（`pnpm dev`）中可见，不会随生产构建（`pnpm build`）发布到线上页面。
:::

欢迎来到你的新博客！这是一篇关于 **Kirari** 主题的使用指南，帮助你快速上手网站的核心功能与日常写作流程。

## 网站核心功能

Kirari 是基于 Astro 构建的现代毛玻璃风格个人博客主题，内置了完整的阅读、检索与展示体验：

### 1. 三类内容体系

网站将内容划分为三个独立集合，按不同写作场景各司其职：

- **篇章（`/passage/`）**：长篇技术文章、教程与深度思考，支持封面图、分类、标签、置顶与目录导轨。
- **笔记（`/notes/`）**：结构化知识笔记与速查手册，同样支持分类、标签与目录（参考 [Markdown 功能指南](/notes/markdown-features/)）。
- **随笔（`/essays/`）**：轻量想法与日常碎片记录，支持免标题自动提取首段摘要，正文图片自动排版为最多 `3 × 3` 预览画廊。

### 2. 混合搜索与页内定位

点击顶栏搜索框（或直接使用键盘输入）即可唤起搜索面板：

- 在 **首页** 时默认优先搜索全站（基于 Pagefind 静态索引）。
- 在 **文章/笔记/页面内** 时默认优先搜索当前页面，并可一键切换至全站搜索。
- 支持按内容类型筛选、点击子章节直接锚点跳转，并在跳转后自动高亮定位正文匹配片段。

### 3. 多维组合筛选

在左侧边栏点击或悬停 **分类** 与 **标签** 卡片，会弹出多维筛选面板（移动端为底部抽屉）：

- 支持 **类型 + 分类（OR） + 标签（AND）** 自由组合。
- 每个选项后的数字会随当前条件实时分面重算，确认后跳转到 `/archive/` 归档页查看结果。

### 4. 阅读与视觉体验

- **毛玻璃目录卡 + 进度导轨**：桌面端文章右侧提供毛玻璃目录卡与点状/溢出胶囊导轨，实时高亮当前阅读章节；移动端在文章顶部提供折叠目录。
- **阅读进度同步**：页面顶部细进度条与右下角「回到顶部」按钮外圈进度环同步更新。
- **纯净背景模式（空屏赏图）**：点击导航栏右侧的画面图标可一键隐藏界面 UI 欣赏背景图，按 `Esc` 或点击右上角「退出空屏」即可恢复。
- **亮暗双背景 & 主题色**：支持自动跟随系统或手动切换浅色/深色模式（配套切换亮/暗背景图），并可在显示设置面板中实时调节主题色相。
- **下拉导航与工坊页**：支持二级下拉菜单分组与选中子项动态标题；内置 `/projects/` 工坊作品页与 `/links/` 友人帐（含本站信息一键复制）。

## 站点配置指南

打开 `src/config.ts` 即可定制绝大多数站点选项：

```ts
export const siteConfig: SiteConfig = {
  title: "我的博客",
  subtitle: "一个由 Kirari 驱动的个人博客",
  siteStartDate: "2024-01-01",
  lang: "zh_CN",
  themeColor: { hue: 250, fixed: false },
  background: {
    type: "image",
    src: {
      light: "assets/images/bg-light.webp",
      dark: "assets/images/bg-dark.webp",
    },
    position: "center",
    opacity: 0.75,
  },
  zenBg: {
    enable: true,
    // signature: "/images/signature.svg", // 可选：放入 public/ 下的电子签名
  },
};
```

其他常用配置模块：

- `navBarConfig`：自定义导航菜单、二级 `children` 下拉分组、分隔线与外链。
- `homePageConfig`：配置首页板块顺序、最近条目数、近况状态条 `nowStatus` 以及会话级开场动画 `introAnimation`。
- `glassConfig`：调节毛玻璃模糊半径、卡片/面板不透明度与细边框。
- `profileConfig` / `friendsConfig` / `giscusConfig` / `sponsorConfig`：个人资料、友人帐、Giscus 评论与赞助弹窗。
- `src/constants/projects.ts`：编辑 `/projects/` 工坊页的项目分组与状态徽章。

## 日常写作工作流

### 1. 使用脚手架新建内容

在项目根目录执行：

```bash
pnpm new
```

按交互提示选择类型（篇章 / 笔记 / 随笔）并填写标题、标签等信息，脚手架会自动生成规范的目录与 Frontmatter。

### 2. Frontmatter 常用字段

| 字段 | 说明 |
| --- | --- |
| `title` | 标题（随笔中可选，留空时自动提取首段） |
| `published` | 发布时间，支持 `YYYY-MM-DD` 或 `YYYY-MM-DD HH:mm:ss` |
| `description` | 摘要描述，用于列表卡片与 SEO |
| `image` | 封面图路径（如 `./images/cover.webp`），同时用于 OG 分享图 |
| `category` / `tags` | 分类与标签数组 |
| `pin` | 置顶优先级，数字越大越靠前，`0` 为不置顶 |
| `draft` | 草稿开关：设为 `true` 时仅在 `pnpm dev` 中可见，生产构建自动排除 |
| `comments` / `sponsor` | 单篇评论与赞助入口开关 |

### 3. 本地预览与构建

```bash
pnpm dev      # 本地开发预览（http://localhost:4321）
pnpm check    # Astro 与 TypeScript 类型检查
pnpm test     # 运行筛选与搜索定位单元测试
pnpm build    # 生产构建并生成 Pagefind 搜索索引
```

祝你写作愉快，用 Kirari 记录属于自己的故事！
