import type { APIRoute } from "astro";
import type { FilterableItem } from "../utils/archive-list";
import {
	getSortedEssays,
	getSortedNotesList,
	getSortedPostsList,
} from "../utils/content-utils";

/**
 * Compact index of what the filter panel needs for faceted counts:
 * kind + category + tags only. Fetched lazily the first time the panel opens.
 */
export const GET: APIRoute = async () => {
	const [posts, notes, essays] = await Promise.all([
		getSortedPostsList(),
		getSortedNotesList(),
		getSortedEssays(),
	]);

	const body: FilterableItem[] = [
		...posts.map(
			(item): FilterableItem => ({
				kind: "post",
				category: item.data.category ?? "",
				tags: item.data.tags ?? [],
			}),
		),
		...notes.map(
			(item): FilterableItem => ({
				kind: "note",
				category: item.data.category ?? "",
				tags: item.data.tags ?? [],
			}),
		),
		...essays.map(
			(entry): FilterableItem => ({
				kind: "essay",
				category: "",
				tags: entry.data.tags ?? [],
			}),
		),
	];

	return new Response(JSON.stringify(body), {
		headers: { "Content-Type": "application/json; charset=utf-8" },
	});
};
