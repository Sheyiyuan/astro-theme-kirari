---
title: "Kirari：为阅读与表达而生的 Astro 毛玻璃博客主题"
published: 2026-12-13 10:00
description: "探索 Kirari 主题的核心设计理念与全部亮点特性——毛玻璃亮暗双背景、混合搜索与页内高亮定位、多维分面筛选、点状目录导轨与按需懒加载性能架构。"
image: "./images/cover.webp"
tags: ["example", "Kirari", "Astro", "博客主题"]
category: "主题介绍"
draft: false
pin: 10
lang: ""
comments: true
sponsor: true
---

**Kirari（キラリ）** 是一个基于 [Astro](https://astro.build/) 与 Tailwind CSS 构建的现代毛玻璃风格个人博客主题。它在 [Fuwari](https://github.com/saicaca/fuwari) 的美学基因上进一步演进，专注把 **内容检索、长文阅读体验、视觉一致性与静态性能** 打磨到开箱即用的水准。

:::tip[关于示例内容]
本篇为官网展示文章（带有 `example` 标签）。克隆或通过脚手架初始化后，执行 `pnpm clean:examples` 即可一键清理所有官方示例内容，马上开始写作。
:::

## 为什么选择 Kirari？

### 1. 通透而不失可读性的毛玻璃系统

Kirari 内置全屏亮/暗双背景切换与可调毛玻璃面板（`glassConfig`）：

- 浅色与深色模式可分别配置不同背景图（如晴空与星夜），切换主题时背景自动跟随过渡。
- 顶部导航栏内置 **纯净背景（空屏赏图）** 开关，一键隐藏 UI 欣赏壁纸，支持可选叠加电子签名 SVG，按 `Esc` 或切页自动恢复。
- 主题色采用 OKLCH 色彩空间，仅需修改一个 `hue` 数值即可让全站按钮、高亮与导轨配色和谐联动。

### 2. 混合搜索与页内高亮定位

传统静态博客搜索往往只能把读者带到文章开头，而在长文章里仍要手动 `Ctrl + F`。Kirari 结合 Pagefind 与页内定位引擎实现了更自然的检索体验：

- **智能默认范围**：在首页默认优先搜索全站；在文章、笔记或任意内页默认优先搜索当前页，也可一键切换范围。
- **精准落点与高亮**：支持直接点击子章节锚点跳转，并在跳转后自动平滑滚动到匹配片段进行高亮定位。

### 3. 多维组合筛选面板

点击或悬停左侧边栏的 **分类** 与 **标签** 卡片，会唤起浮动分面筛选面板（移动端自动变为底部抽屉）：

- 支持按 **内容类型 + 分类（OR）+ 标签（AND）** 自由组合条件。
- 选项后的计数会随当前已选条件实时重算，不再点出空结果页。

### 4. 为长文打磨的阅读体验

- **毛玻璃目录卡 + 点状进度导轨**：桌面端文章右侧展示毛玻璃目录卡，隐藏生硬的原生滚动条，改用交互式点状与溢出胶囊导轨，实时追踪当前阅读章节；移动端在文章顶部提供折叠目录。
- **零回流进度同步**：顶部细进度条与右下角「回到顶部」按钮外圈进度环通过缓存几何与 `rAF` 同步渲染，滚动丝滑不掉帧。
- **三类内容体系 + 工坊页**：内置 `posts`（篇章）、`notes`（笔记）、`essays`（随笔）三套内容集合与 `/projects/` 作品工坊页，支持二级下拉导航菜单。

## 架构与性能概览

Kirari 在构建与运行时对重型依赖进行了严格按需拆分，确保普通文字页面的首屏极度轻量：

```mermaid
flowchart LR
    MD["Markdown / MDX 内容"] --> AST["Remark & Rehype 管线"]
    AST --> BUILD["Astro 静态构建 + Sharp 图像优化"]
    BUILD --> PF["Pagefind 静态搜索索引"]
    BUILD --> RT["按需动态懒加载"]
    RT --> M["Mermaid（有图表时加载）"]
    RT --> P["PhotoSwipe（有图片时加载）"]
    RT --> K["KaTeX CSS（有公式时加载）"]
```

## 写作语法快速一览

Kirari 原生支持 Expressive Code 代码高亮（行号、折叠、Diff 与行标记）、Admonition 提示块、KaTeX 数学公式、Mermaid 图表与 GitHub/Bilibili 嵌入：

```ts title="src/config.ts" {3-6}
export const siteConfig: SiteConfig = {
  title: "我的博客",
  background: {
    type: "image",
    src: { light: "assets/images/bg-light.webp", dark: "assets/images/bg-dark.webp" },
  },
  zenBg: { enable: true },
};
```

同时支持行内公式 $E = mc^2$ 与块级数学公式渲染：

$$
\text{Kirari} = \text{Astro} + \text{Glassmorphism} + \int_0^1 \text{Reading Experience}\,dt
$$

想立即搭建属于自己的站点？继续阅读配套笔记：[Kirari 快速上手：克隆模板与 npm 脚手架安装指南](/notes/quick-start/)。
