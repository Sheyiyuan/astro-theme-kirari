# Kirari

A modern glassmorphism personal blog theme for Astro, evolved from [Fuwari](https://github.com/saicaca/fuwari) with enhanced search, multi-facet filtering, interactive TOC rail, and refined reading UX.

English | [简体中文](./README.md)

## Features

- **Glassmorphism & Dual Backgrounds**: Configurable blur radius, card/panel opacity, subtle borders, customizable theme hue, and automatic light/dark wallpaper switching
- **Three Content Collections**: Dedicated `posts`, `notes`, and `essays` collections with pinning, drafts, and automatic 3×3 essay image galleries
- **Hybrid Search & In-Page Locate**: Powered by Pagefind — defaults to site-wide search on the home page and current-page search on inner pages, with sub-heading jumps and in-page match highlighting
- **Multi-Facet Filter Panel**: Hover or click sidebar categories/tags to open a floating filter panel (bottom drawer on mobile) combining `type + category (OR) + tags (AND)` with live facet counts
- **Upgraded Reading UX**: Frosted-glass TOC card with dot/overflow-pill progress rail, mobile collapsible TOC, and zero-reflow synchronized top progress bar + BackToTop progress ring
- **Zen Background & Intro Animation**: One-click distraction-free background viewer (with optional signature overlay) and lightweight session-once home intro animation
- **Dropdown Navbar & Workshop Page**: Supports nested dropdown menus with dynamic active labels, built-in `/projects/` showcase template, and `/links/` friend links with one-click copy buttons
- **Writing & Performance**: Expressive Code, KaTeX, Mermaid, and PhotoSwipe dynamically lazy-loaded on demand; automatic OG share image optimization; Swup transitions, Giscus comments, RSS, Sitemap, and i18n

## Quick Start

### Use Template

Click the **Use this template** button on GitHub to create a new repository.

### Use CLI

```bash
npm create kirari@latest
# or
pnpm create kirari
# or
npx create-kirari
```

### Manual Setup

1. Clone this repository and install dependencies:

```bash
pnpm install
```

2. Start the development server:

```bash
pnpm dev
```

3. Open `http://localhost:4321` in your browser.

## Scripts

```bash
pnpm dev                         # Start local dev server
pnpm new                         # Interactively scaffold a new post, note, or essay
pnpm clean:examples -- --dry-run # Preview official demo entries tagged with "example"
pnpm clean:examples              # Remove all official demo entries tagged with "example"
pnpm typ --changed               # Check Chinese copywriting typography rules
pnpm check                       # Run Astro & TypeScript diagnostics
pnpm test                        # Run unit tests for filtering and search locate
pnpm lint                        # Check and format source files with Biome
pnpm build                       # Build static site and generate Pagefind index
pnpm preview                     # Preview the production build
```

## Configuration

Edit [`src/config.ts`](./src/config.ts) (full TypeScript types in [`src/types/config.ts`](./src/types/config.ts)):

- `siteConfig`: Site title, subtitle, start date, timezone, language, theme color (`hue` / `fixed`), TOC depth, full-screen background (single image / `{ light, dark }` pair / solid color / auto cover), mouse spark canvas, Zen background (`zenBg`), and `favicon`
- `navBarConfig`: Navigation items supporting presets, custom links, dropdown `children`, dividers, and external links
- `homePageConfig`: Home section order, recent counts, optional `nowStatus` bar, and session-once `introAnimation`
- `profileConfig` / `friendsConfig`: Author profile card, social links, and friend links
- `glassConfig`: Frosted-glass blur, card/panel opacity, and borders
- `licenseConfig` / `expressiveCodeConfig` / `giscusConfig` / `sponsorConfig`: License block, code theme, Giscus comments, and sponsor modal

Customize the `/projects/` showcase in [`src/constants/projects.ts`](./src/constants/projects.ts).

### Light / Dark Dual Background Example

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

## Writing Content

Run `pnpm new` or create Markdown/MDX entries under `src/content/posts/`, `src/content/notes/`, or `src/content/essays/`.

### Post / Note Frontmatter

```yaml
---
title: Post Title
published: 2026-01-01
description: "Short summary"
image: "./images/cover.webp"
tags: ["Astro", "Kirari"]
category: "Guide"
pin: 0
draft: false
comments: true
sponsor: true
---
```

### Essay Frontmatter

```yaml
---
published: 2026-01-01
title: "Optional Title"
tags: ["Journal"]
pin: 0
draft: false
comments: true
---
```

See the bundled guide [`src/content/posts/hello-world/index.md`](./src/content/posts/hello-world/index.md) and [`src/content/notes/markdown-features/index.md`](./src/content/notes/markdown-features/index.md) for live examples.

## AI Agent Support (`AGENTS.md` & Skills)

This template ships with [`AGENTS.md`](./AGENTS.md) and built-in skills under `.agents/skills/` so AI coding/writing assistants can help right out of the box:

- **`kirari-content-authoring`**: Draft, polish, and organize posts, notes, and essays following Kirari's schema and media conventions.
- **`chinese-copywriting-guidelines`**: Enforce Chinese typography standards together with `pnpm typ`.
- **`kirari-theme-customization`**: Safely extend configuration, tweak styles, and add new features without breaking Swup transitions, glassmorphism, or lazy-loading performance.

## Deployment Environment Variables

Supported in [`astro.config.mjs`](./astro.config.mjs):

- `ASTRO_SITE`: Production site URL (e.g., `https://blog.example.com/`)
- `ASTRO_OUT_DIR`: Custom build output directory (default: `./dist`)

## License

MIT License — see [LICENSE](LICENSE) for details.
