// @vitest-environment jsdom
import { render, screen } from '@testing-library/svelte';
import Page from '../../../../src/routes/projects/agent-dev-architecture/+page.svelte';
import { vi, describe, it, expect } from 'vitest';

// Mock child components to avoid deep rendering issues
vi.mock(
	'../../../../src/routes/projects/agent-dev-architecture/AgentDevArchitectureHTML.svelte',
	() => ({
		default: vi.fn()
	})
);

// Mock Header and Footer
vi.mock('$lib/components/Header.svelte', () => ({ default: vi.fn() }));
vi.mock('$lib/components/Footer.svelte', () => ({ default: vi.fn() }));

describe('Agent Dev Architecture Page', () => {
	it('displays the title', () => {
		render(Page);
		expect(screen.getByText('Agent Development Architecture')).toBeInTheDocument();
	});

	it('explains the superstructure', () => {
		render(Page);
		expect(
			screen.getByText('The environment I use to design, build and run software with agents.')
		).toBeInTheDocument();
		expect(screen.getByText(/turns it into work/i)).toBeInTheDocument();
	});

	it('links to related articles', () => {
		render(Page);
		expect(screen.getByRole('link', { name: '2026 — A Year in Review' })).toHaveAttribute(
			'href',
			'/projects/year-in-review'
		);
		expect(screen.getByRole('link', { name: 'Building with AI Agents' })).toHaveAttribute(
			'href',
			'/projects/building-with-ai'
		);
		expect(screen.getByRole('link', { name: 'Vibe Coding with Spec Kit' })).toHaveAttribute(
			'href',
			'/projects/speckit-dev'
		);
	});

	it('shows when the architecture was last reviewed', () => {
		render(Page);
		expect(screen.getByText(/current as of/i)).toBeInTheDocument();
		expect(screen.getByText('27 December 2026')).toHaveAttribute('datetime', '2026-12-27');
	});

	it('advertises the page on social cards', () => {
		render(Page);
		const meta = (selector) => document.head.querySelector(selector)?.getAttribute('content');
		expect(meta('meta[property="og:title"]')).toBe('Agent Development Architecture');
		expect(meta('meta[property="og:description"]')).toBe(
			'An interactive map of my agentic development environment: the human ↔ agent interface, the agent fabric, control loops and the substrate beneath.'
		);
		expect(meta('meta[property="og:image"]')).toBe(
			'https://fintechnick.com/projects/agent-dev-architecture/og.png'
		);
		expect(meta('meta[property="og:url"]')).toBe(
			'https://fintechnick.com/projects/agent-dev-architecture'
		);
		expect(meta('meta[property="og:image:width"]')).toBe('1200');
		expect(meta('meta[property="og:image:height"]')).toBe('630');
		expect(meta('meta[property="og:image:type"]')).toBe('image/png');
		expect(meta('meta[property="og:type"]')).toBe('article');
		expect(meta('meta[name="twitter:card"]')).toBe('summary_large_image');
		expect(meta('meta[name="twitter:image"]')).toBe(
			'https://fintechnick.com/projects/agent-dev-architecture/og.png'
		);
	});
});
