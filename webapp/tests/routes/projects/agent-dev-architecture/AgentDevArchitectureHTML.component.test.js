// @vitest-environment jsdom
import { render, screen, fireEvent, within } from '@testing-library/svelte';
import { describe, it, expect } from 'vitest';
import AgentDevArchitectureHTML from '../../../../src/routes/projects/agent-dev-architecture/AgentDevArchitectureHTML.svelte';

function section(name) {
	return screen.getByRole('region', { name });
}

describe('AgentDevArchitectureHTML', () => {
	it('renders the four bands and four agent-fabric planes', () => {
		render(AgentDevArchitectureHTML);

		expect(screen.getByText('Human ↔ agent interface')).toBeInTheDocument();
		expect(screen.getByText('Agent fabric')).toBeInTheDocument();
		expect(screen.getByText('Control loops')).toBeInTheDocument();
		expect(screen.getByText('Substrate')).toBeInTheDocument();

		expect(within(section('Agent fabric')).getByText('Tools')).toBeInTheDocument();
		expect(within(section('Agent fabric')).getByText('Models')).toBeInTheDocument();
		expect(within(section('Agent fabric')).getByText('Agents')).toBeInTheDocument();
		expect(within(section('Agent fabric')).getByText('Memory & protocol')).toBeInTheDocument();

		expect(within(section('Human ↔ agent interface')).getByText('OpenWebUI')).toBeInTheDocument();
		expect(within(section('Substrate')).getByText('Tailscale')).toBeInTheDocument();
	});

	it('opens the info panel when an item is clicked and closes it', async () => {
		render(AgentDevArchitectureHTML);

		const mcphubButton = within(section('Tools')).getByText('MCPHub').closest('button');
		await fireEvent.click(mcphubButton);

		expect(mcphubButton).toHaveAttribute('aria-pressed', 'true');
		expect(screen.getByText(/MCPhub exposes all of my MCP tools/i)).toBeInTheDocument();
		expect(screen.getByText('Tool plane')).toBeInTheDocument();

		const closeButton = screen.getByText('Close');
		await fireEvent.click(closeButton);
		expect(mcphubButton).toHaveAttribute('aria-pressed', 'false');
	});

	it('toggles the panel closed when selecting the same item twice', async () => {
		render(AgentDevArchitectureHTML);

		const litellmButton = within(section('Models')).getByText('LiteLLM').closest('button');
		await fireEvent.click(litellmButton);
		expect(litellmButton).toHaveAttribute('aria-pressed', 'true');
		expect(
			screen.getByText(/Every LLM and embedding call goes through LiteLLM/i)
		).toBeInTheDocument();

		await fireEvent.click(litellmButton);
		expect(litellmButton).toHaveAttribute('aria-pressed', 'false');
	});

	it('explains embeddings-based tool search', async () => {
		render(AgentDevArchitectureHTML);

		const toolSearchButton = within(section('Tools'))
			.getByText('Tool search (embeddings)')
			.closest('button');
		await fireEvent.click(toolSearchButton);

		expect(screen.getByText(/search_tools\(query, count\) and call_tool/i)).toBeInTheDocument();
		expect(screen.getByText(/Cohere Embed v5 \(pro\) via LiteLLM/i)).toBeInTheDocument();
		expect(
			screen.getByText(/search_tools \/ call_tool · cohere\/embed-v5\.0/i)
		).toBeInTheDocument();
	});

	it('renders control loops with project links and badges', async () => {
		render(AgentDevArchitectureHTML);

		const specLoopButton = within(section('Control loops'))
			.getByText('Spec-first lifecycle')
			.closest('button');
		await fireEvent.click(specLoopButton);

		expect(screen.getByText(/genproj generates a repository/i)).toBeInTheDocument();
		expect(screen.getByText('Control loop · lifecycle')).toBeInTheDocument();

		const link = screen.getByText('Vibe Coding with Spec Kit');
		expect(link).toBeInTheDocument();
		expect(link.closest('a')).toHaveAttribute('href', '/projects/speckit-dev');

		const myProjectBadges = screen.getAllByText('My Project');
		expect(myProjectBadges.length).toBeGreaterThan(0);
		expect(myProjectBadges[0]).toHaveClass('text-emerald-300');
	});

	it('renders reference links and icons', async () => {
		const { container } = render(AgentDevArchitectureHTML);

		expect(container.querySelectorAll('svg').length).toBeGreaterThan(5);

		const openWebuiButton = within(section('Human ↔ agent interface'))
			.getByText('OpenWebUI')
			.closest('button');
		await fireEvent.click(openWebuiButton);

		const referenceBadge = screen.getByText('Reference');
		expect(referenceBadge).toBeInTheDocument();
		expect(referenceBadge).toHaveClass('text-blue-300');

		const link = screen.getByText('Open WebUI');
		expect(link.closest('a')).toHaveAttribute('href', 'https://openwebui.com/');
	});
});
