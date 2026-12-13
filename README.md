# Kirari

一个现代化的毛玻璃风格 Astro 个人博客主题，基于 [Fuwari](https://github.com/saicaca/fuwari) 演进，强化了搜索定位、多维筛选、目录导轨与阅读体验。

[English](./README.en.md) | 简体中文

## 特性

- **毛玻璃视觉系统**：可配置模糊半径、卡片/面板透明度与细边框，支持浅色/深色模式及亮暗双背景图自动切换
- **三类内容体系**：内置篇章（`posts`）、笔记（`notes`）、随笔（`essays`）三集合，支持置顶、草稿与随笔多图画廊
- **混合搜索与页内定位**：基于 Pagefind，首页优先全站、内页优先当前页并可一键切换，支持子章节跳转与页内高亮定位
- **多维组合筛选**：侧边栏分类/标签支持悬停或点击唤起分面筛选面板，按 `类型 + 分类(OR) + 标签(AND)` 自由组合
- **新版阅读体验**：毛玻璃目录卡 + 点状/溢出胶囊导轨、移动端折叠目录、顶部阅读进度条与回到顶部环形进度同步
- **纯净背景与开场动画**：支持一键隐藏 UI 欣赏背景（可选叠加电子签名）及每会话仅播一次的轻量首页开场动画
- **二级下拉导航与工坊页**：导航栏支持下拉分组与动态选中标题，内置 `/projects/` 作品工坊页与 `/links/` 友人帐（含信息一键复制）
- **写作与性能**：Expressive Code、KaTeX、Mermaid、PhotoSwipe 灯箱全按需动态懒加载，OG 分享图自动压缩，内置 Swup 无刷新过渡、Giscus 评论、RSS、Sitemap 与 i18n

## 快速开始

### 使用模板

在 GitHub 上点击 **Use this template** 按钮创建新仓库。

### 使用脚手架

```bash
npm create kirari@latest
# 或
pnpm create kirari
# 或
npx create-kirari
```

### 手动安装

1. 克隆本仓库并安装依赖：

```bash
pnpm install
```

2. 启动开发服务器：

```bash
pnpm dev
```

3. 打开浏览器访问 `http://localhost:4321`。

## 常用命令

```bash
pnpm dev                         # 启动本地开发服务器
pnpm new                         # 交互式创建篇章 / 笔记 / 随笔
pnpm clean:examples -- --dry-run # 预览带 example 标签的官方示例内容
pnpm clean:examples              # 一键删除所有带 example 标签的官方示例内容
pnpm typ --changed               # 检查中文文案排版规范
pnpm check                       # 运行 Astro / TypeScript 类型检查
pnpm test                        # 运行筛选与搜索定位单元测试
pnpm lint                        # 使用 Biome 检查并修复代码格式
pnpm build                       # 构建静态站点并生成 Pagefind 搜索索引
pnpm preview                     # 预览构建产物
```

## 配置说明

主配置文件位于 [`src/config.ts`](./src/config.ts)（完整类型定义见 [`src/types/config.ts`](./src/types/config.ts)）：

- `siteConfig`：站点标题、副标题、建站日期、时区、语言、主题色（`hue` / `fixed`）、目录深度、全屏背景（单图 / 亮暗双图 / 纯色 / 自动封面）、鼠标火花粒子特效、纯净背景模式（`zenBg`）与 `favicon`
- `navBarConfig`：导航菜单（支持内置预设、自定义链接、二级 `children` 下拉分组、分隔线与外链）
- `homePageConfig`：首页板块顺序、最近文章/随笔条数、近况状态条（`nowStatus`）与轻量开场动画（`introAnimation`）
- `profileConfig` / `friendsConfig`：侧边栏作者信息、社交链接与友人帐列表
- `glassConfig`：毛玻璃开关、模糊半径、卡片/浮层透明度与细边框
- `licenseConfig` / `expressiveCodeConfig` / `giscusConfig` / `sponsorConfig`：版权许可、代码高亮主题、Giscus 评论与赞助弹窗

工坊作品页数据位于 [`src/constants/projects.ts`](./src/constants/projects.ts)，可按分组自由维护项目卡片与状态徽章。

### 亮暗双背景示例

```ts
background: {
  type: "image",
  src: {
    light: "assets/images/bg-light.webp",
    dark: "assets/images/bg-dark.webp",
  },
  position: "center",
  opacity: 0.75,
}
```

### 纯净背景与开场动画示例

```ts
// siteConfig.zenBg
zenBg: {
  enable: true,
  // signature: "/images/signature.svg", // 可选：放入 public/ 下的电子签名
}

// homePageConfig.introAnimation
introAnimation: {
  enable: true,
  durationMs: 900,
}
```

## 写作与 Frontmatter

使用 `pnpm new` 创建内容，或在 `src/content/posts/`、`src/content/notes/`、`src/content/essays/` 中手动新建目录与 Markdown/MDX 文件。

### 篇章 / 笔记 Frontmatter

```yaml
---
title: 文章标题
published: 2026-01-01
description: "文章摘要"
image: "./images/cover.webp"
tags: ["Astro", "Kirari"]
category: "入门"
pin: 0
draft: false
comments: true
sponsor: true
---
```

### 随笔 Frontmatter

```yaml
---
published: 2026-01-01
title: "随笔标题（可选）"
tags: ["日常"]
pin: 0
draft: false
comments: true
---
```

更多详细用法请查看内置示例文章 [`src/content/posts/hello-world/index.md`](./src/content/posts/hello-world/index.md) 与 [`src/content/notes/markdown-features/index.md`](./src/content/notes/markdown-features/index.md)。

## AI 协作支持（AGENTS.md & Skills）

本仓库内置了 [`AGENTS.md`](./AGENTS.md) 与 `.agents/skills/` 技能包，开箱适配主流 AI 编程与写作助手：

- **`kirari-content-authoring`**：辅助起草、润色文章/笔记/随笔，遵循 Frontmatter 与图片目录规范。
- **`chinese-copywriting-guidelines`**：配合 `pnpm typ` 自动校验并遵循中文文案排版指北。
- **`kirari-theme-customization`**：指导 AI 安全进行配置扩展、样式微调与新功能二次改造（规避 Tailwind v3 / Stylus / Swup / 懒加载常见坑）。

## 部署环境变量

在 [`astro.config.mjs`](./astro.config.mjs) 中支持通过环境变量覆盖构建配置：

- `ASTRO_SITE`：生产站点 URL（例如 `https://blog.example.com/`）
- `ASTRO_OUT_DIR`：自定义构建输出目录（默认 `./dist`）

## 许可证

MIT License — 详情见 [LICENSE](LICENSE)。
