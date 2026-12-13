#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const contentRoot = path.join(rootDir, "src", "content");
const COLLECTIONS = ["posts", "notes", "essays"];
const TARGET_TAG = "example";

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run") || args.has("-n");

function extractFrontmatter(raw) {
	const normalized = raw.replace(/\r\n/g, "\n");
	const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
	return match ? match[1] : null;
}

function parseTagsFromFrontmatter(frontmatter) {
	const lines = frontmatter.split("\n");
	const tags = [];

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		const keyMatch = line.match(/^tags\s*:\s*(.*)$/);
		if (!keyMatch) continue;

		const rest = keyMatch[1].trim();
		if (rest.startsWith("[") && rest.endsWith("]")) {
			const inner = rest.slice(1, -1).trim();
			if (!inner) return tags;
			for (const part of inner.split(",")) {
				const cleaned = part.trim().replace(/^["']|["']$/g, "").trim();
				if (cleaned) tags.push(cleaned);
			}
			return tags;
		}

		// Multi-line YAML list format:
		// tags:
		//   - example
		if (!rest) {
			for (let j = i + 1; j < lines.length; j++) {
				const itemMatch = lines[j].match(/^\s+-\s+(.+)$/);
				if (!itemMatch) break;
				const cleaned = itemMatch[1].trim().replace(/^["']|["']$/g, "").trim();
				if (cleaned) tags.push(cleaned);
			}
			return tags;
		}
	}

	return tags;
}

function collectMarkdownFiles(dir) {
	const results = [];
	if (!fs.existsSync(dir)) return results;

	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const fullPath = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			results.push(...collectMarkdownFiles(fullPath));
		} else if (entry.isFile() && /\.(md|mdx)$/i.test(entry.name)) {
			results.push(fullPath);
		}
	}
	return results;
}

function resolveRemovalTarget(filePath, collectionDir) {
	const parentDir = path.dirname(filePath);
	const baseName = path.basename(filePath).toLowerCase();
	if (
		(baseName === "index.md" || baseName === "index.mdx") &&
		parentDir !== collectionDir
	) {
		return { targetPath: parentDir, isDir: true };
	}
	return { targetPath: filePath, isDir: false };
}

const targets = new Map();

for (const collection of COLLECTIONS) {
	const collectionDir = path.join(contentRoot, collection);
	for (const filePath of collectMarkdownFiles(collectionDir)) {
		const raw = fs.readFileSync(filePath, "utf8");
		const fm = extractFrontmatter(raw);
		if (!fm) continue;

		const tags = parseTagsFromFrontmatter(fm);
		if (!tags.some((tag) => tag.toLowerCase() === TARGET_TAG)) continue;

		const target = resolveRemovalTarget(filePath, collectionDir);
		targets.set(target.targetPath, target);
	}
}

if (targets.size === 0) {
	console.log(`未找到带有 "${TARGET_TAG}" 标签的示例内容。`);
	process.exit(0);
}

console.log(
	dryRun
		? `[dry-run] 检测到以下 ${targets.size} 项带 "${TARGET_TAG}" 标签的示例内容（未执行删除）：`
		: `正在清理 ${targets.size} 项带 "${TARGET_TAG}" 标签的示例内容：`,
);

for (const { targetPath, isDir } of targets.values()) {
	const rel = path.relative(rootDir, targetPath);
	console.log(`  - ${rel}${isDir ? "/" : ""}`);
	if (!dryRun) {
		fs.rmSync(targetPath, { recursive: isDir, force: true });
	}
}

if (dryRun) {
	console.log("\n确认无误后，去掉 --dry-run 再次运行即可删除。");
} else {
	console.log("\n示例内容已全部清理完成！");
}
