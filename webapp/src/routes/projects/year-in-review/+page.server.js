import { redirect } from '@sveltejs/kit';

// The year in review is the interactive deck at /2026 — not an article.
// Keep this route as the post's public URL and send it to the deck.
export function load() {
	redirect(308, '/2026');
}
