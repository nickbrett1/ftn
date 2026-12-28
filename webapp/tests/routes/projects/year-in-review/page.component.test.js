// @vitest-environment jsdom
import { render, waitFor } from '@testing-library/svelte';
import Page from '../../../../src/routes/projects/year-in-review/+page.svelte';
import { vi, describe, it, expect } from 'vitest';

// Mock child components so the deck renders without its animations
vi.mock('$lib/components/Header.svelte', () => ({ default: vi.fn() }));
vi.mock('$lib/components/Footer.svelte', () => ({ default: vi.fn() }));
vi.mock('$lib/components/Fireworks.svelte', () => ({ default: vi.fn() }));

const meta = (selector) => document.head.querySelector(selector)?.getAttribute('content');

describe('2026 Year in Review Page', () => {
	it('advertises the page on social cards', async () => {
		render(Page);
		await waitFor(() => expect(meta('meta[property="og:title"]')).toBeTruthy());
		expect(meta('meta[property="og:title"]')).toBe('2026 — A Year in Review');
		expect(meta('meta[property="og:description"]')).toBe(
			'A tenfold jump in side projects: the agent fabric, fleet and tooling that made it possible.'
		);
		expect(meta('meta[property="og:image"]')).toBe(
			'https://fintechnick.com/projects/year-in-review/og.png'
		);
		expect(meta('meta[property="og:url"]')).toBe('https://fintechnick.com/projects/year-in-review');
		expect(meta('meta[property="og:image:width"]')).toBe('1200');
		expect(meta('meta[property="og:image:height"]')).toBe('630');
		expect(meta('meta[property="og:image:type"]')).toBe('image/png');
		expect(meta('meta[property="og:type"]')).toBe('article');
		expect(meta('meta[name="twitter:card"]')).toBe('summary_large_image');
		expect(meta('meta[name="twitter:image"]')).toBe(
			'https://fintechnick.com/projects/year-in-review/og.png'
		);
	});
});
