export interface TextMatchRange {
	start: number;
	end: number;
	term: string;
}

export interface PendingSearchLocate {
	pathname: string;
	hash?: string;
	query: string;
	snippet?: string;
	ts: number;
}

export interface InPageSearchHit {
	index: number;
	heading: string;
	headingId: string;
	excerpt: string;
}

export interface InPageSearchResult {
	total: number;
	items: InPageSearchHit[];
}

export type ContentKind = "posts" | "notes" | "essays" | "page";

export function normalizePathname(pathname: string): string {
	let decoded = pathname;
	try {
		decoded = decodeURI(pathname);
	} catch {
		decoded = pathname;
	}
	if (!decoded.startsWith("/")) decoded = `/${decoded}`;
	return decoded.length > 1 && decoded.endsWith("/")
		? decoded.slice(0, -1)
		: decoded;
}

/**
 * Strip HTML tags (like `<mark>`) and ellipsis from Pagefind excerpts so the
 * plain phrase can be used to disambiguate which occurrence inside a long
 * article/section the user clicked on.
 */
export function extractPlainSnippet(excerptHtml: string): string {
	return excerptHtml
		.replace(/<[^>]+>/g, " ")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&amp;/g, "&")
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/[\u2026…]+/g, " ")
		.replace(/\s+/g, " ")
		.trim();
}

/**
 * Extract highlighted `<mark>` phrases from a Pagefind excerpt in order.
 * These are the exact substrings Pagefind matched in the document (often more
 * precise than the raw user query when Pagefind performs CJK segmentation or
 * stemming).
 */
export function extractMarkedPhrases(excerptHtml: string): string[] {
	const phrases: string[] = [];
	const seen = new Set<string>();
	const regex = /<mark[^>]*>([\s\S]*?)<\/mark>/gi;
	for (const match of excerptHtml.matchAll(regex)) {
		const text = extractPlainSnippet(match[1] ?? "");
		const key = text.toLowerCase();
		if (text && !seen.has(key)) {
			seen.add(key);
			phrases.push(text);
		}
	}
	return phrases;
}

/**
 * Build ordered search terms from the user's raw query and optional marked
 * phrases extracted from Pagefind's excerpt.
 */
export function buildSearchTerms(
	query: string,
	markedPhrases: string[] = [],
): string[] {
	const cleaned = query.trim().replace(/\s+/g, " ");
	const terms: string[] = [];
	const seen = new Set<string>();

	const push = (raw: string) => {
		const t = raw.trim();
		if (!t) return;
		const key = t.toLowerCase();
		if (seen.has(key)) return;
		seen.add(key);
		terms.push(t);
	};

	if (cleaned) {
		push(cleaned);
		const parts = cleaned.split(/\s+/).filter(Boolean);
		if (parts.length > 1) {
			for (const part of parts) {
				// Avoid noisy 1-char ASCII tokens when multi-word query is used,
				// but keep 1-char CJK characters.
				if (part.length === 1 && part.charCodeAt(0) <= 0x7f) continue;
				push(part);
			}
		}
	}

	for (const phrase of markedPhrases) {
		if (
			phrase.length === 1 &&
			phrase.charCodeAt(0) <= 0x7f &&
			terms.length > 0
		) {
			continue;
		}
		push(phrase);
	}

	return terms;
}

/**
 * Find non-overlapping case-insensitive occurrences of search terms inside
 * `text`. If the full query (first term) matches at least once, prefer full
 * query matches; otherwise fall back to all sub-terms sorted by length descending.
 */
export function findTextMatches(
	text: string,
	terms: string[],
	maxMatches = 200,
): TextMatchRange[] {
	if (!text || terms.length === 0) return [];
	const lower = text.toLowerCase();

	const findForList = (list: string[]): TextMatchRange[] => {
		const rawMatches: TextMatchRange[] = [];
		const ordered = [...list].sort((a, b) => b.length - a.length);
		for (const term of ordered) {
			const needle = term.toLowerCase();
			if (!needle) continue;
			let pos = 0;
			while (pos <= lower.length - needle.length) {
				const idx = lower.indexOf(needle, pos);
				if (idx === -1) break;
				rawMatches.push({
					start: idx,
					end: idx + needle.length,
					term,
				});
				pos = idx + needle.length;
				if (rawMatches.length >= maxMatches * 2) break;
			}
		}

		rawMatches.sort((a, b) => a.start - b.start || b.end - a.end);
		const merged: TextMatchRange[] = [];
		let lastEnd = -1;
		for (const m of rawMatches) {
			if (m.start < lastEnd) continue;
			merged.push(m);
			lastEnd = m.end;
			if (merged.length >= maxMatches) break;
		}
		return merged;
	};

	const primary = findForList([terms[0]]);
	if (primary.length > 0 || terms.length === 1) {
		return primary;
	}
	return findForList(terms.slice(1));
}

/**
 * Pick the best match index to focus first, preferring:
 * 1. Matches inside the target section (when a `#heading` anchor was clicked)
 * 2. Matches whose surrounding context overlaps most with the clicked snippet
 * 3. Earlier matches on tie
 */
export function pickBestMatchIndex(options: {
	text: string;
	matches: TextMatchRange[];
	snippet?: string;
	inSectionFlags?: boolean[];
}): number {
	const { text, matches, snippet = "", inSectionFlags = [] } = options;
	if (matches.length === 0) return -1;

	const normalizedSnippet = snippet.trim().toLowerCase().replace(/\s+/g, " ");
	const snippetTokens = normalizedSnippet
		.split(/[\s,.;:!?，。；：！？、()（）「」【】"']+/)
		.filter((token) => token.length >= 2);

	const hasSectionHit = inSectionFlags.some(Boolean);
	let bestIdx = 0;
	let bestScore = -1;

	for (let i = 0; i < matches.length; i++) {
		const inSection = Boolean(inSectionFlags[i]);
		if (hasSectionHit && !inSection) continue;

		let score = inSection ? 1000 : 0;
		if (normalizedSnippet) {
			const m = matches[i];
			const tightStart = Math.max(0, m.start - 24);
			const tightEnd = Math.min(text.length, m.end + 24);
			const tightContext = text
				.slice(tightStart, tightEnd)
				.toLowerCase()
				.replace(/\s+/g, " ");

			const wideStart = Math.max(0, m.start - 72);
			const wideEnd = Math.min(text.length, m.end + 72);
			const wideContext = text
				.slice(wideStart, wideEnd)
				.toLowerCase()
				.replace(/\s+/g, " ");

			const matchedLower = text.slice(m.start, m.end).toLowerCase();
			const snippetHitPos = normalizedSnippet.indexOf(matchedLower);
			if (snippetHitPos !== -1) {
				const beforeExpected = normalizedSnippet
					.slice(Math.max(0, snippetHitPos - 14), snippetHitPos)
					.trim();
				const afterExpected = normalizedSnippet
					.slice(
						snippetHitPos + matchedLower.length,
						snippetHitPos + matchedLower.length + 14,
					)
					.trim();
				const beforeActual = text
					.slice(Math.max(0, m.start - 20), m.start)
					.toLowerCase()
					.replace(/\s+/g, " ");
				const afterActual = text
					.slice(m.end, Math.min(text.length, m.end + 20))
					.toLowerCase()
					.replace(/\s+/g, " ");

				if (
					beforeExpected.length >= 2 &&
					beforeActual.includes(beforeExpected)
				) {
					score += 400;
				}
				if (afterExpected.length >= 2 && afterActual.includes(afterExpected)) {
					score += 400;
				}
			}

			for (const token of snippetTokens) {
				if (tightContext.includes(token)) {
					score += Math.min(30, token.length * 4);
				} else if (wideContext.includes(token)) {
					score += Math.min(10, token.length * 2);
				}
			}
		}

		if (score > bestScore) {
			bestScore = score;
			bestIdx = i;
		}
	}

	return bestIdx;
}

export function detectContentKind(urlPath: string): ContentKind {
	const normalized = normalizePathname(urlPath);
	if (normalized.startsWith("/posts/")) return "posts";
	if (normalized.startsWith("/notes/")) return "notes";
	if (normalized.startsWith("/essays/")) return "essays";
	return "page";
}

export function getContentKindLabel(kind: ContentKind): string {
	switch (kind) {
		case "posts":
			return "文章";
		case "notes":
			return "笔记";
		case "essays":
			return "随笔";
		default:
			return "页面";
	}
}

export function escapeHtml(raw: string): string {
	return raw
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

/**
 * Build a safe HTML excerpt around a match inside `text`, escaping all source
 * characters before wrapping the matched slice in `<mark>...</mark>`.
 */
export function buildHighlightedSnippet(
	text: string,
	match: Pick<TextMatchRange, "start" | "end">,
	radius = 36,
): string {
	const rawStart = Math.max(0, match.start - radius);
	const rawEnd = Math.min(text.length, match.end + radius);

	const before = text.slice(rawStart, match.start).replace(/\s+/g, " ");
	const hit = text.slice(match.start, match.end).replace(/\s+/g, " ");
	const after = text.slice(match.end, rawEnd).replace(/\s+/g, " ");

	const prefix = rawStart > 0 ? "…" : "";
	const suffix = rawEnd < text.length ? "…" : "";

	return `${prefix}${escapeHtml(before)}<mark>${escapeHtml(hit)}</mark>${escapeHtml(after)}${suffix}`;
}

const STORAGE_KEY = "blog_search_locate_pending";
const PENDING_TTL_MS = 30_000;
const BAR_ID = "search-locate-bar";
const SKIP_SELECTOR =
	"script, style, noscript, svg, .katex-mathml, .anchor-icon, [data-pagefind-ignore], #search-locate-bar";
const BLOCK_TAGS = new Set([
	"ADDRESS",
	"ARTICLE",
	"ASIDE",
	"BLOCKQUOTE",
	"DD",
	"DETAILS",
	"DIV",
	"DL",
	"DT",
	"FIGCAPTION",
	"FIGURE",
	"FOOTER",
	"H1",
	"H2",
	"H3",
	"H4",
	"H5",
	"H6",
	"HEADER",
	"HR",
	"LI",
	"MAIN",
	"NAV",
	"OL",
	"P",
	"PRE",
	"SECTION",
	"SUMMARY",
	"TABLE",
	"TBODY",
	"TD",
	"TFOOT",
	"TH",
	"THEAD",
	"TR",
	"UL",
]);

interface TextSegment {
	node: Text;
	start: number;
	end: number;
}

interface ActiveLocateState {
	query: string;
	ranges: Range[];
	marks: HTMLElement[];
	activeIndex: number;
	usedCssHighlights: boolean;
	keyHandler?: (e: KeyboardEvent) => void;
}

let activeState: ActiveLocateState | null = null;

function supportsCssHighlights(): boolean {
	return (
		typeof CSS !== "undefined" &&
		"highlights" in CSS &&
		typeof Highlight !== "undefined"
	);
}

export function queueSearchLocate(
	payload: Omit<PendingSearchLocate, "ts"> & { excerptHtml?: string },
): void {
	const snippet =
		payload.snippet ??
		(payload.excerptHtml ? extractPlainSnippet(payload.excerptHtml) : "");
	const markedPhrases = payload.excerptHtml
		? extractMarkedPhrases(payload.excerptHtml)
		: [];
	const item: PendingSearchLocate & { markedPhrases?: string[] } = {
		pathname: normalizePathname(payload.pathname),
		hash: payload.hash || "",
		query: payload.query.trim(),
		snippet,
		markedPhrases,
		ts: Date.now(),
	};
	(
		window as Window & {
			__searchLocatePending?: PendingSearchLocate & {
				markedPhrases?: string[];
			};
		}
	).__searchLocatePending = item;
	try {
		sessionStorage.setItem(STORAGE_KEY, JSON.stringify(item));
	} catch {
		// Ignore storage quota/privacy mode errors
	}
}

function consumePendingLocate():
	| (PendingSearchLocate & { markedPhrases?: string[] })
	| null {
	const win = window as Window & {
		__searchLocatePending?: PendingSearchLocate & { markedPhrases?: string[] };
	};
	let candidate = win.__searchLocatePending ?? null;
	if (!candidate) {
		try {
			const raw = sessionStorage.getItem(STORAGE_KEY);
			if (raw) candidate = JSON.parse(raw);
		} catch {
			candidate = null;
		}
	}

	const currentPath = normalizePathname(window.location.pathname);

	if (candidate) {
		const isFresh = Date.now() - candidate.ts <= PENDING_TTL_MS;
		const pathMatches = normalizePathname(candidate.pathname) === currentPath;
		if (!isFresh) {
			win.__searchLocatePending = undefined;
			try {
				sessionStorage.removeItem(STORAGE_KEY);
			} catch {}
			candidate = null;
		} else if (pathMatches) {
			win.__searchLocatePending = undefined;
			try {
				sessionStorage.removeItem(STORAGE_KEY);
			} catch {}
			return candidate;
		}
	}

	// Optional shareable query param fallback: ?hl=keyword
	const params = new URLSearchParams(window.location.search);
	const hl = params.get("hl")?.trim();
	if (hl) {
		return {
			pathname: currentPath,
			hash: window.location.hash,
			query: hl,
			snippet: "",
			ts: Date.now(),
		};
	}

	return null;
}

function getSearchRoot(): HTMLElement | null {
	return (
		document.querySelector<HTMLElement>(
			"[data-pagefind-body].markdown-content",
		) ||
		document.querySelector<HTMLElement>(".markdown-content") ||
		document.querySelector<HTMLElement>("[data-pagefind-body]") ||
		document.querySelector<HTMLElement>("main")
	);
}

function getNearestBlock(node: Node, root: HTMLElement): Element | null {
	let cur: Node | null = node.parentNode;
	while (cur && cur !== root) {
		if (cur instanceof Element && BLOCK_TAGS.has(cur.tagName)) {
			return cur;
		}
		cur = cur.parentNode;
	}
	return root;
}

function collectTextIndex(root: HTMLElement): {
	fullText: string;
	segments: TextSegment[];
} {
	const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
		acceptNode(node) {
			if (!node.nodeValue || !node.nodeValue.trim()) {
				return NodeFilter.FILTER_REJECT;
			}
			const parent = node.parentElement;
			if (!parent || parent.closest(SKIP_SELECTOR)) {
				return NodeFilter.FILTER_REJECT;
			}
			return NodeFilter.FILTER_ACCEPT;
		},
	});

	const segments: TextSegment[] = [];
	const parts: string[] = [];
	let offset = 0;
	let lastBlock: Element | null = null;

	let current = walker.nextNode();
	while (current) {
		const textNode = current as Text;
		const block = getNearestBlock(textNode, root);
		if (lastBlock && block !== lastBlock) {
			parts.push("\n");
			offset += 1;
		}
		lastBlock = block;
		const val = textNode.nodeValue ?? "";
		segments.push({ node: textNode, start: offset, end: offset + val.length });
		parts.push(val);
		offset += val.length;
		current = walker.nextNode();
	}

	return { fullText: parts.join(""), segments };
}

function locateSegment(
	segments: TextSegment[],
	index: number,
): { segment: TextSegment; offset: number } | null {
	let lo = 0;
	let hi = segments.length - 1;
	while (lo <= hi) {
		const mid = (lo + hi) >> 1;
		const seg = segments[mid];
		if (index < seg.start) {
			hi = mid - 1;
		} else if (index >= seg.end) {
			lo = mid + 1;
		} else {
			return { segment: seg, offset: index - seg.start };
		}
	}
	return null;
}

function buildRange(
	segments: TextSegment[],
	start: number,
	end: number,
): Range | null {
	const s = locateSegment(segments, start);
	const e = locateSegment(segments, Math.max(start, end - 1));
	if (!s || !e) return null;
	try {
		const range = document.createRange();
		range.setStart(s.segment.node, s.offset);
		range.setEnd(e.segment.node, e.offset + 1);
		return range;
	} catch {
		return null;
	}
}

function resolveTargetHeading(hash?: string): HTMLElement | null {
	const raw = (hash || window.location.hash || "").replace(/^#/, "").trim();
	if (!raw) return null;
	let decoded = raw;
	try {
		decoded = decodeURIComponent(raw);
	} catch {
		decoded = raw;
	}
	return (
		document.getElementById(decoded) || document.getElementById(raw) || null
	);
}

function isRangeInTargetSection(
	range: Range,
	heading: HTMLElement | null,
	root: HTMLElement,
): boolean {
	if (!heading) return false;
	const section = heading.closest("section");
	if (section && root.contains(section) && section !== root) {
		return section.contains(range.startContainer);
	}
	// Fallback when markdown isn't wrapped in <section>: check document order after heading
	const rel = heading.compareDocumentPosition(range.startContainer);
	return Boolean(rel & Node.DOCUMENT_POSITION_FOLLOWING);
}

function expandCollapsedAncestors(node: Node): void {
	let cur: Node | null = node;
	while (cur) {
		if (cur instanceof HTMLDetailsElement && !cur.open) {
			cur.open = true;
		}
		cur = cur.parentNode;
	}
}

function scrollToRect(rect: DOMRect): void {
	if (rect.width === 0 && rect.height === 0) return;
	const viewportOffset = Math.max(128, Math.round(window.innerHeight * 0.28));
	const targetY = Math.max(0, window.scrollY + rect.top - viewportOffset);
	window.scrollTo({
		top: targetY,
		behavior: "smooth",
	});
}

function flashElement(el: HTMLElement): void {
	el.classList.remove("search-locate-heading-flash");
	void el.offsetWidth;
	el.classList.add("search-locate-heading-flash");
	window.setTimeout(() => {
		el.classList.remove("search-locate-heading-flash");
	}, 1800);
}

function applyFallbackMarks(ranges: Range[]): HTMLElement[] {
	const marks: HTMLElement[] = [];
	// Wrap from end to start so earlier offsets remain valid
	for (let i = ranges.length - 1; i >= 0; i--) {
		const range = ranges[i];
		if (range.startContainer !== range.endContainer) continue;
		if (!(range.startContainer instanceof Text)) continue;
		try {
			const mark = document.createElement("mark");
			mark.className = "search-locate-mark";
			mark.dataset.searchLocateHit = "true";
			range.surroundContents(mark);
			marks.unshift(mark);
		} catch {
			// Skip ranges that cannot be cleanly wrapped
		}
	}
	return marks;
}

function unwrapFallbackMarks(marks: HTMLElement[]): void {
	for (const mark of marks) {
		const parent = mark.parentNode;
		if (!parent) continue;
		while (mark.firstChild) {
			parent.insertBefore(mark.firstChild, mark);
		}
		parent.removeChild(mark);
		parent.normalize();
	}
}

function syncHighlightsAndScroll(index: number): void {
	if (!activeState) return;
	const total = activeState.usedCssHighlights
		? activeState.ranges.length
		: activeState.marks.length;
	if (total === 0) return;

	const safeIndex = ((index % total) + total) % total;
	activeState.activeIndex = safeIndex;

	if (activeState.usedCssHighlights && supportsCssHighlights()) {
		const all = new Highlight(...activeState.ranges);
		const active = new Highlight(activeState.ranges[safeIndex]);
		CSS.highlights.set("search-hit", all);
		CSS.highlights.set("search-hit-active", active);

		const targetRange = activeState.ranges[safeIndex];
		expandCollapsedAncestors(targetRange.startContainer);
		const rect = targetRange.getBoundingClientRect();
		scrollToRect(rect);
	} else {
		activeState.marks.forEach((mark, i) => {
			mark.classList.toggle("search-locate-mark-active", i === safeIndex);
		});
		const targetMark = activeState.marks[safeIndex];
		if (targetMark) {
			expandCollapsedAncestors(targetMark);
			scrollToRect(targetMark.getBoundingClientRect());
		}
	}

	updateNavigatorBar(activeState.query, safeIndex, total);
}

function removeNavigatorBar(): void {
	document.getElementById(BAR_ID)?.remove();
}

function updateNavigatorBar(query: string, index: number, total: number): void {
	let bar = document.getElementById(BAR_ID);
	if (!bar) {
		bar = document.createElement("div");
		bar.id = BAR_ID;
		bar.setAttribute("role", "region");
		bar.setAttribute("aria-label", "文内搜索定位");
		bar.className = "search-locate-bar";
		bar.innerHTML = `
			<span class="search-locate-query" data-sl-query></span>
			<span class="search-locate-count" data-sl-count></span>
			<div class="search-locate-actions">
				<button type="button" class="search-locate-btn" data-sl-prev aria-label="上一处匹配" title="上一处匹配 (Shift+F3)">↑</button>
				<button type="button" class="search-locate-btn" data-sl-next aria-label="下一处匹配" title="下一处匹配 (F3)">↓</button>
				<button type="button" class="search-locate-btn" data-sl-close aria-label="清除高亮" title="清除高亮 (Esc)">✕</button>
			</div>
		`;
		bar.querySelector("[data-sl-prev]")?.addEventListener("click", () => {
			if (activeState) syncHighlightsAndScroll(activeState.activeIndex - 1);
		});
		bar.querySelector("[data-sl-next]")?.addEventListener("click", () => {
			if (activeState) syncHighlightsAndScroll(activeState.activeIndex + 1);
		});
		bar.querySelector("[data-sl-close]")?.addEventListener("click", () => {
			clearSearchLocate();
		});
		document.body.appendChild(bar);
	}

	const queryEl = bar.querySelector("[data-sl-query]");
	const countEl = bar.querySelector("[data-sl-count]");
	if (queryEl) {
		queryEl.textContent = `「${query}」`;
	}
	if (countEl) {
		countEl.textContent = `${index + 1} / ${total}`;
	}
}

export function clearSearchLocate(): void {
	if (activeState?.keyHandler) {
		window.removeEventListener("keydown", activeState.keyHandler);
	}
	if (supportsCssHighlights()) {
		CSS.highlights.delete("search-hit");
		CSS.highlights.delete("search-hit-active");
	}
	if (activeState?.marks?.length) {
		unwrapFallbackMarks(activeState.marks);
	}
	activeState = null;
	removeNavigatorBar();
}

function extractHeadingText(heading: HTMLElement): string {
	const clone = heading.cloneNode(true) as HTMLElement;
	for (const ignored of clone.querySelectorAll(
		".anchor-icon, [data-pagefind-ignore]",
	)) {
		ignored.remove();
	}
	return (clone.textContent || "").replace(/\s+/g, " ").trim();
}

function findHeadingForNode(
	node: Node,
	root: HTMLElement,
	headings: HTMLElement[],
): HTMLElement | null {
	const el = node instanceof Element ? node : node.parentElement;
	if (el) {
		const selfHeading = el.closest<HTMLElement>("h1, h2, h3, h4, h5, h6");
		if (selfHeading && root.contains(selfHeading)) {
			return selfHeading;
		}
		let section = el.closest("section");
		while (section && root.contains(section) && section !== root) {
			const directHeading = section.querySelector<HTMLElement>(
				":scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6",
			);
			if (directHeading) return directHeading;
			section = section.parentElement?.closest("section") ?? null;
		}
	}

	let nearest: HTMLElement | null = null;
	for (const h of headings) {
		const rel = h.compareDocumentPosition(node);
		if (rel & Node.DOCUMENT_POSITION_FOLLOWING) {
			nearest = h;
		} else {
			break;
		}
	}
	return nearest;
}

export function searchInCurrentPage(
	query: string,
	maxItems = 20,
): InPageSearchResult {
	const trimmed = query.trim();
	if (!trimmed) return { total: 0, items: [] };

	const root = getSearchRoot();
	if (!root) return { total: 0, items: [] };

	const terms = buildSearchTerms(trimmed);
	const { fullText, segments } = collectTextIndex(root);
	const matches = findTextMatches(fullText, terms);
	if (matches.length === 0) return { total: 0, items: [] };

	const headings = Array.from(
		root.querySelectorAll<HTMLElement>("h1, h2, h3, h4, h5, h6"),
	);
	const items: InPageSearchHit[] = [];
	let validIndex = 0;

	for (const m of matches) {
		const range = buildRange(segments, m.start, m.end);
		if (!range) continue;
		if (items.length < maxItems) {
			const headingEl = findHeadingForNode(
				range.startContainer,
				root,
				headings,
			);
			items.push({
				index: validIndex,
				heading: headingEl ? extractHeadingText(headingEl) : "",
				headingId: headingEl?.id || "",
				excerpt: buildHighlightedSnippet(fullText, m, 38),
			});
		}
		validIndex += 1;
	}

	return { total: validIndex, items };
}

export function locateInCurrentPage(payload: {
	query: string;
	hash?: string;
	snippet?: string;
	markedPhrases?: string[];
	targetIndex?: number;
}): boolean {
	clearSearchLocate();

	const root = getSearchRoot();
	const heading = resolveTargetHeading(payload.hash);
	if (!root) {
		if (heading) {
			expandCollapsedAncestors(heading);
			scrollToRect(heading.getBoundingClientRect());
			flashElement(heading);
			return true;
		}
		return false;
	}

	const terms = buildSearchTerms(payload.query, payload.markedPhrases ?? []);
	const { fullText, segments } = collectTextIndex(root);
	const matches = findTextMatches(fullText, terms);

	const built: Array<{
		range: Range;
		matchIndex: number;
		inSection: boolean;
	}> = [];
	for (let i = 0; i < matches.length; i++) {
		const m = matches[i];
		const range = buildRange(segments, m.start, m.end);
		if (!range) continue;
		built.push({
			range,
			matchIndex: i,
			inSection: isRangeInTargetSection(range, heading, root),
		});
	}

	if (built.length === 0) {
		if (heading) {
			expandCollapsedAncestors(heading);
			scrollToRect(heading.getBoundingClientRect());
			flashElement(heading);
			return true;
		}
		return false;
	}

	const validMatches = built.map((b) => matches[b.matchIndex]);
	const inSectionFlags = built.map((b) => b.inSection);
	const bestIndex =
		typeof payload.targetIndex === "number" &&
		payload.targetIndex >= 0 &&
		payload.targetIndex < built.length
			? payload.targetIndex
			: pickBestMatchIndex({
					text: fullText,
					matches: validMatches,
					snippet: payload.snippet,
					inSectionFlags,
				});

	const useCss = supportsCssHighlights();
	const ranges = built.map((b) => b.range);
	const marks = useCss ? [] : applyFallbackMarks(ranges);

	if (!useCss && marks.length === 0) {
		if (heading) {
			expandCollapsedAncestors(heading);
			scrollToRect(heading.getBoundingClientRect());
			flashElement(heading);
			return true;
		}
		return false;
	}

	const keyHandler = (e: KeyboardEvent) => {
		if (!activeState) return;
		if (e.key === "Escape") {
			clearSearchLocate();
			return;
		}
		if (e.key === "F3") {
			e.preventDefault();
			syncHighlightsAndScroll(activeState.activeIndex + (e.shiftKey ? -1 : 1));
		}
	};

	activeState = {
		query: payload.query,
		ranges,
		marks,
		activeIndex: Math.max(0, bestIndex),
		usedCssHighlights: useCss,
		keyHandler,
	};

	window.addEventListener("keydown", keyHandler);
	syncHighlightsAndScroll(Math.max(0, bestIndex));
	return true;
}

export function runPendingSearchLocate(): void {
	const pending = consumePendingLocate();
	if (!pending) return;

	// Wait briefly for Swup transition / layout & custom scrollbars to settle
	requestAnimationFrame(() => {
		window.setTimeout(() => {
			locateInCurrentPage(pending);
		}, 120);
	});
}
