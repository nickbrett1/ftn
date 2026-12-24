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
		expect(screen.getByText(/I think of it as one stack/i)).toBeInTheDocument();
		expect(
			screen.getByText(/they create new projects and agents and feed back into the fabric/i)
		).toBeInTheDocument();
	});

	it('links to related articles', () => {
		render(Page);
		expect(screen.getByRole('link', { name: 'Building with AI Agents' })).toHaveAttribute(
			'href',
			'/projects/building-with-ai'
		);
		expect(screen.getByRole('link', { name: 'Vibe Coding with Spec Kit' })).toHaveAttribute(
			'href',
			'/projects/speckit-dev'
		);
	});
});
