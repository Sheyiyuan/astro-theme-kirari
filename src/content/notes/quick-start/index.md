---
title: "Kirari 快速上手：克隆模板与 npm 脚手架安装指南"
published: 2026-12-13 10:30
description: "通过 npm 脚手架或克隆 GitHub 模板快速搭建 Kirari 博客，完成基础配置、一键清理官方示例内容并部署上线。"
image: "./images/cover.webp"
firstLineIndent: "0em"
tags: ["example", "Kirari", "安装指南", "Astro"]
category: "快速开始"
draft: false
pin: 10
lang: ""
comments: true
sponsor: true
---

本篇笔记介绍如何快速安装 **Kirari** 主题、完成首次个性化配置，并一键清理官方示例内容开始你自己的博客写作。

:::note[环境要求]
建议使用 **Node.js 20+**（推荐 Node 22 LTS）与 **pnpm 9+**。
:::

## 1. 获取主题代码

### 方式一：使用 npm / pnpm 脚手架（推荐）

在终端中直接运行创建命令，按提示完成初始化：

```bash title="使用 pnpm"
pnpm create kirari
```

```bash title="使用 npm / npx"
npm create kirari@latest
# 或
npx create-kirari
```

### 方式二：使用 GitHub 模板或直接克隆

你也可以在 [Sheyiyuan/astro-theme-kirari](https://github.com/Sheyiyuan/astro-theme-kirari) 页面点击 **Use this template** 创建自己的仓库，或直接克隆到本地：

```bash title="克隆并安装依赖"
git clone https://github.com/Sheyiyuan/astro-theme-kirari.git my-blog
cd my-blog
pnpm install
```

::github{repo="Sheyiyuan/astro-theme-kirari"}

## 2. 本地启动与预览

安装依赖后启动开发服务器：

```bash
pnpm dev
```

打开浏览器访问 `http://localhost:4321` 即可看到完整的主题演示效果。开发模式下同时可以看到 `draft: true` 的参考草稿（包括 `hello-world` 与 `markdown-features`）。

## 3. 一键清理官方示例内容

所有用于官网展示的正式示例文章、笔记和随笔均带有 `example` 标签。准备好开始写自己的博客时，只需执行：

```bash title="先预览将被清理的示例文件"
pnpm clean:examples -- --dry-run
```

确认无误后执行清理：

```bash title="一键删除所有带 example 标签的示例内容"
pnpm clean:examples
```

:::tip[安全说明]
`pnpm clean:examples` 只会删除 frontmatter `tags` 中包含 `example` 的正式示例目录及其内部配图，不会删除 `draft: true` 的本地参考模板，也不会影响你自己新建的内容。
:::

## 4. 首次个性化配置清单

1. **站点基本信息**：编辑 `src/config.ts`，修改 `siteConfig`（站点名称、副标题、建站日期、主题色 `hue`）、`profileConfig`（头像与个人简介）与 `friendsConfig`。
2. **替换视觉素材**：将你自己的头像与亮/暗背景图放入 `src/assets/images/`，并在 `src/config.ts` 中更新路径；可选在 `public/images/` 放入电子签名 SVG 并配置到 `siteConfig.zenBg.signature` 与 `homePageConfig.introAnimation.signature`。
3. **定制导航与工坊页**：在 `navBarConfig.links` 中调整导航与二级下拉菜单，在 `src/constants/projects.ts` 中维护 `/projects/` 作品清单。
4. **新建第一篇文章**：运行 `pnpm new`，按交互提示选择篇章、笔记或随笔即可自动生成规范目录。

## 5. 检查、测试与生产构建

推送部署前，推荐依次执行以下命令验证站点健康度：

```bash title="完整构建与验证"
pnpm check   # Astro 与 TypeScript 类型检查
pnpm test    # 运行筛选与搜索定位单元测试
pnpm lint    # Biome 代码格式与规范检查
pnpm build   # 生产构建并生成 Pagefind 静态搜索索引
```

部署到 GitHub Pages、Vercel 或 Cloudflare Pages 时，可通过环境变量指定线上域名：

```bash
ASTRO_SITE="https://blog.example.com/" pnpm build
```
