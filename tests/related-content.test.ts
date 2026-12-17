import assert from "node:assert/strict";
import test from "node:test";
import {
	buildRelatedContent,
	type RelatedCandidate,
} from "../src/utils/related-content.ts";

const sampleCandidates: RelatedCandidate[] = [
	{
		kind: "posts",
		slug: "astro-setup",
		url: "/posts/astro-setup/",
		title: "Astro 博客初始化指南",
		published: new Date("2025-09-30T08:00:00Z"),
		category: "教程",
		tags: ["Astro", "前端", "主题"],
		series: "Astro 建站指南",
		seriesOrder: 1,
	},
	{
		kind: "posts",
		slug: "astro-deploy",
		url: "/posts/astro-deploy/",
		title: "Astro 静态部署与优化",
		published: new Date("2026-01-12T09:15:00Z"),
		category: "教程",
		tags: ["Astro", "前端", "部署"],
		series: "Astro 建站指南",
		seriesOrder: 2,
	},
	{
		kind: "posts",
		slug: "ts-patterns",
		url: "/posts/ts-patterns/",
		title: "TypeScript 类型体操实战",
		published: new Date("2026-05-20T09:30:00Z"),
		category: "工程实践",
		tags: ["TypeScript", "架构", "设计模式"],
	},
	{
		kind: "posts",
		slug: "ts-tooling",
		url: "/posts/ts-tooling/",
		title: "TypeScript 工程化工具链",
		published: new Date("2026-05-24T03:35:00Z"),
		category: "工程实践",
		tags: ["TypeScript", "架构"],
	},
	{
		kind: "notes",
		slug: "css-selectors",
		url: "/notes/css-selectors/",
		title: "CSS 选择器速记",
		published: new Date("2025-05-14T02:48:00Z"),
		category: "学习笔记",
		tags: ["CSS", "样式"],
	},
	{
		kind: "posts",
		slug: "travel-log",
		url: "/posts/travel-log/",
		title: "周末徒步记",
		published: new Date("2026-10-27T02:16:00Z"),
		category: "生活",
		tags: ["游记"],
	},
];

test("series mode returns ordered series items and marks current entry", () => {
	const result = buildRelatedContent(sampleCandidates[1], sampleCandidates, 4);
	assert.equal(result.mode, "series");
	assert.equal(result.seriesName, "Astro 建站指南");
	assert.deepEqual(
		result.items.map((item) => [item.slug, Boolean(item.isCurrent)]),
		[
			["astro-setup", false],
			["astro-deploy", true],
		],
	);
});

test("related mode ranks by shared tags and category and excludes unrelated posts", () => {
	const result = buildRelatedContent(sampleCandidates[2], sampleCandidates, 4);
	assert.equal(result.mode, "related");
	assert.equal(result.items.length, 1);
	assert.equal(result.items[0].slug, "ts-tooling");
	assert.deepEqual(result.items[0].matchedTags, ["TypeScript", "架构"]);
	assert.equal(result.items[0].sameCategory, true);
});

test("related mode returns empty list when no tag or category overlaps", () => {
	const result = buildRelatedContent(sampleCandidates[5], sampleCandidates, 4);
	assert.equal(result.mode, "related");
	assert.equal(result.items.length, 0);
});

test("singleton series falls back to related content instead of showing 1-item series", () => {
	const loneSeries: RelatedCandidate = {
		...sampleCandidates[2],
		series: "独立系列",
	};
	const result = buildRelatedContent(
		loneSeries,
		[loneSeries, ...sampleCandidates.slice(3)],
		4,
	);
	assert.equal(result.mode, "related");
	assert.equal(result.items[0]?.slug, "ts-tooling");
});
