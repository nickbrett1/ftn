// @vitest-environment jsdom
import { render, screen, fireEvent, within } from '@testing-library/svelte';
import { describe, it, expect } from 'vitest';
import AgentDevArchitectureHTML from '../../../../src/routes/projects/agent-dev-architecture/AgentDevArchitectureHTML.svelte';

function layer(name) {
	return screen.getByRole('region', { name });
}

describe('AgentDevArchitectureHTML', () => {
	it('renders the three layers and supporting projects', () => {
		render(AgentDevArchitectureHTML);

		expect(screen.getByText('Frontend')).toBeInTheDocument();
		expect(screen.getByText('Coordination / middleware')).toBeInTheDocument();
		expect(screen.getByText('Backend / servers')).toBeInTheDocument();
		expect(screen.getByText('Alongside this · supporting projects')).toBeInTheDocument();
		expect(within(layer('Frontend')).getByText('OpenWebUI')).toBeInTheDocument();
		expect(within(layer('Coordination / middleware')).getByText('MCPHub')).toBeInTheDocument();
		expect(within(layer('Coordination / middleware')).getByText('LiteLLM')).toBeInTheDocument();
	});

	it('opens the info panel when an item is clicked and closes it', async () => {
		render(AgentDevArchitectureHTML);

		const mcphubButton = within(layer('Coordination / middleware'))
			.getByText('MCPHub')
			.closest('button');
		await fireEvent.click(mcphubButton);

		expect(mcphubButton).toHaveAttribute('aria-pressed', 'true');
		expect(screen.getByText(/MCPhub exposes all of my MCP tools/i)).toBeInTheDocument();
		expect(screen.getByText('Middleware')).toBeInTheDocument();

		const closeButton = screen.getByText('Close');
		await fireEvent.click(closeButton);
		expect(mcphubButton).toHaveAttribute('aria-pressed', 'false');
	});

	it('toggles the panel closed when selecting the same item twice', async () => {
		render(AgentDevArchitectureHTML);

		const litellmButton = within(layer('Coordination / middleware'))
			.getByText('LiteLLM')
			.closest('button');
		await fireEvent.click(litellmButton);
		expect(litellmButton).toHaveAttribute('aria-pressed', 'true');
		expect(screen.getByText(/All of my LLM calls go through LiteLLM/i)).toBeInTheDocument();

		await fireEvent.click(litellmButton);
		expect(litellmButton).toHaveAttribute('aria-pressed', 'false');
	});

	it('explains embeddings-based tool search', async () => {
		render(AgentDevArchitectureHTML);

		const toolSearchButton = within(layer('Coordination / middleware'))
			.getByText('Tool search (embeddings)')
			.closest('button');
		await fireEvent.click(toolSearchButton);

		expect(screen.getByText(/search_tools\(query, count\) and call_tool/i)).toBeInTheDocument();
		expect(screen.getByText(/Cohere Embed v5 \(pro\) via LiteLLM/i)).toBeInTheDocument();
		expect(
			screen.getByText(/search_tools \/ call_tool · cohere\/embed-v5\.0/i)
		).toBeInTheDocument();
	});

	it('renders project links with badges and descriptions', async () => {
		render(AgentDevArchitectureHTML);

		const deepseekButton = within(layer('Supporting projects'))
			.getByText('DeepSeek-balance')
			.closest('button');
		await fireEvent.click(deepseekButton);

		const link = screen.getByText('Runaway AI Agents');
		expect(link).toBeInTheDocument();
		expect(link.closest('a')).toHaveAttribute('href', '/projects/agent-charges-surprise');

		const myProjectBadge = screen.getByText('My Project');
		expect(myProjectBadge).toBeInTheDocument();
		expect(myProjectBadge).toHaveClass('text-emerald-300');

		expect(screen.getByText(/ran up a \$44 bill/i)).toBeInTheDocument();
	});

	it('renders reference links and icons', async () => {
		const { container } = render(AgentDevArchitectureHTML);

		expect(container.querySelectorAll('svg').length).toBeGreaterThan(5);

		const openWebuiButton = within(layer('Frontend')).getByText('OpenWebUI').closest('button');
		await fireEvent.click(openWebuiButton);

		const referenceBadge = screen.getByText('Reference');
		expect(referenceBadge).toBeInTheDocument();
		expect(referenceBadge).toHaveClass('text-blue-300');

		const link = screen.getByText('Open WebUI');
		expect(link.closest('a')).toHaveAttribute('href', 'https://openwebui.com/');
	});
});
