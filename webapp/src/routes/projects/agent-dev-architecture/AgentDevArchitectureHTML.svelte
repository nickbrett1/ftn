<!-- eslint-disable sonarjs/no-use-of-empty-return-value -->
<script>
	import { fly } from 'svelte/transition';

	let selectedItem = $state.raw(null);

	const data = {
		flow: ['You', 'OpenWebUI', 'Tool search', 'MCPHub', 'LiteLLM', 'Dev-container agent'],
		layers: [
			{
				id: 'frontend',
				number: '1',
				title: 'Frontend',
				subtitle: 'The pieces I touch to drive the agents',
				items: [
					{
						id: 'openwebui',
						category: 'Frontend',
						title: 'OpenWebUI',
						tagline: 'Main driver · semantic tool search',
						summary:
							'Chat UI whose “models” are MCP tool groups, with embeddings-based tool search.',
						description:
							"My daily driver. The 'models' in the dropdown are different collections of MCP tools for different tasks: a 'media' model for querying my movie and game library, a 'data' group for downloading and analysing datasets, and so on. There is also an 'all' preset that can reach every group's tools (~400 in total), so not knowing which domain a task belongs to is no longer a dead end. Native tool search finds the right tool: large tool specs are deferred into an <available_tools> manifest and retrieved with search_tools + call_tool, ranked by embeddings (Cohere Embed v5 via LiteLLM) rather than exact-keyword BM25. Every group also carries the a2a tools to list and call agents, so any conversation can escalate into a deeper agent workflow. SearXNG gives the models structured web search and open-terminal gives them a code sandbox.",
						examples:
							'OpenWebUI · tool search (embeddings) · Cohere Embed v5 · SearXNG · open-terminal',
						icon: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
						links: [
							{
								text: 'Open WebUI',
								url: 'https://openwebui.com/',
								type: 'reference',
								description: 'The self-hosted chat interface that fronts my tool groups.'
							}
						]
					},
					{
						id: 'blink',
						category: 'Frontend',
						title: 'Blink (iOS)',
						tagline: 'Agents from my phone',
						summary: 'Mosh from my phone into any machine or dev container.',
						description:
							"An iOS terminal that can mosh into any of my computers, including the dozens of dev containers. It is really useful when I want to work on a particular machine or in a specific project while on the go: a connection URL is just the container's tailnet name, and mosh survives roaming and sleep.",
						examples: 'Blink Shell · mosh · iOS',
						icon: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M11 18h2',
						links: [
							{
								text: 'Blink Shell',
								url: 'https://blink.sh/',
								type: 'reference',
								description: 'iOS terminal with mosh and SSH support.'
							}
						]
					},
					{
						id: 'desk-rig',
						category: 'Frontend',
						title: 'Desk camera rig',
						tagline: 'Hands-free input',
						summary: 'Webcam, microphone and foot pedal pointed at my workbench.',
						description:
							'A webcam pointing down at my desk, with a microphone and a foot pedal. It means I can ask my agents for help while both hands are busy working on circuit boards: press the pedal, talk, and the desk-camera MCP lets the agent see what I am looking at.',
						examples: 'desk-camera MCP · microphone · foot pedal',
						icon: 'M3 7h4l2-2h6l2 2h4a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
						links: []
					}
				]
			},
			{
				id: 'middleware',
				number: '2',
				title: 'Coordination / middleware',
				subtitle: 'Discovery, routing and shared context between the frontend and the agents',
				items: [
					{
						id: 'mcphub',
						category: 'Middleware',
						title: 'MCPHub',
						tagline: 'Tool gateway',
						summary: 'Exposes MCP tools, groups them by domain, and offers an `all` union.',
						description:
							"MCPhub exposes all of my MCP tools over the tailnet and groups them into categories: the same categories that appear as selectable 'models' in OpenWebUI (core, dev, data, media, ops, design, llm-cost and more). Clients are simply handed a group URL, so adding a tool or changing what a group contains is a configuration change rather than a client rebuild. An `all` group is the union of every domain group with the existing allowlists (doppler and vikunja excluded): 30 servers and ~400 tools behind one endpoint. The a2a server is collapsed to just list_agents and ask_agent in every group, removing ~31 redundant per-agent tool specs from each.",
						examples: 'groups + all (~400 tools) · a2a collapsed to 2 · streamable HTTP',
						icon: 'M12 2v6 M12 16v6 M4.9 4.9l4.2 4.2 M14.9 14.9l4.2 4.2 M2 12h6 M16 12h6 M4.9 19.1l4.2-4.2 M14.9 9.1l4.2-4.2 M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
						links: []
					},
					{
						id: 'litellm',
						category: 'Middleware',
						title: 'LiteLLM',
						tagline: 'LLM gateway & agent registry',
						summary: 'Routes every LLM and embedding call, and registers every agent.',
						description:
							'All of my LLM calls go through LiteLLM so I can track usage, attribute cost and switch models easily. I lean on DeepSeek models for their cost-to-performance. It also serves the Cohere Embed v5 embeddings that OpenWebUI uses to rank MCP tools in tool search (2048-dim, ~120 ms per query). LiteLLM is also the agent registry: a dev container agent registers its card URL with the proxy, and that registry is what the a2a MCP discovers and calls.',
						examples: 'DeepSeek · model routing · Cohere Embed v5 · /v1/agents',
						icon: 'M6 3v6a3 3 0 0 0 3 3h6a3 3 0 0 1 3 3v6 M4 3h4 M16 21h4 M3 12h3 M18 12h3',
						links: [
							{
								text: 'LiteLLM',
								url: 'https://github.com/BerriAI/litellm',
								type: 'reference',
								description: 'The proxy that routes model calls and keeps the agent registry.'
							}
						]
					},
					{
						id: 'tool-search',
						category: 'Middleware',
						title: 'Tool search (embeddings)',
						tagline: 'Finding the right MCP tool',
						summary: 'Defers large tool specs and retrieves the right one by embedding similarity.',
						description:
							'OpenWebUI native tool search, switched on and ranked with embeddings. Tools whose spec is over the defer threshold (400 chars) are moved out of the provider tools array into an available-tools manifest; the model gets two always-eager meta-tools, search_tools(query, count) and call_tool(calls), and search_tools returns the full argument schema. Ranking uses Cohere Embed v5 (pro) via LiteLLM instead of BM25, so paraphrased requests find the right tool: “how much memory is the box using” resolves to dozzle container stats, “search the web for a url” to fetch, and “screenshot” to the camera tool. A small always-loaded core (notes, fetch, a2a) stays eager. Warm-up embeds ~297 tool specs in a few seconds; vector search is ~120 ms per query, cached in-process.',
						examples:
							'deferred manifest · search_tools / call_tool · cohere/embed-v5.0 · always_loaded core',
						icon: 'M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M21 21l-4.35-4.35 M11 7v8 M7 11h8',
						links: []
					},
					{
						id: 'devopen',
						category: 'Middleware',
						title: 'devopen',
						tagline: 'Dev container launcher',
						summary: 'Starts a dev container that spawns its own registered agent.',
						description:
							'devopen launches a dev container for any of my projects. When one starts it spawns that container’s own goose agent, named <repo>-dev, which registers itself with LiteLLM. That is how a new project joins the fleet: a container, an agent, a card URL. genproj scaffolds the repo and devcontainer, and goose recipes drive the spec-first workflow inside it.',
						examples: 'dev containers · a2a-goose · genproj · goose recipes',
						icon: 'M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10',
						links: []
					},
					{
						id: 'a2a',
						category: 'Middleware',
						title: 'a2a MCP',
						tagline: 'Agent directory',
						summary: 'list_agents / ask_agent for the whole fleet, exposed through MCPHub.',
						description:
							'An MCP server exposing just two tools, list_agents and ask_agent, registered in MCPHub so every front-end group can discover the fleet. The 31 per-agent wrappers were collapsed into the generic ask_agent in every group, saving ~30 redundant tool specs per group. It proxies LiteLLM’s registry. The same agents are also synced into OpenWebUI as “models”, so I can start a conversation with any registered agent from the dropdown. Around 30 agents are live: one per dev container plus the long-lived goose agents on my machines.',
						examples: 'list_agents · ask_agent · ~30 agents',
						icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
						links: []
					},
					{
						id: 'tailscale',
						category: 'Middleware',
						title: 'Tailscale',
						tagline: 'Private network & DNS',
						summary: 'Every machine and container is reachable by name on the tailnet.',
						description:
							'All my machines and containers register with Tailscale. It provides remote access without exposing services to the public internet, security and identity between machines, and DNS resolution that is good enough to mosh into a container from my phone using just its project name.',
						examples: 'tailnet · MagicDNS · ACLs · mosh',
						icon: 'M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1-8.5 15a12 12 0 0 1-8.5-15a12 12 0 0 0 8.5-3z',
						links: [
							{
								text: 'Tailscale',
								url: 'https://tailscale.com/',
								type: 'reference',
								description: 'The mesh network that ties the machines and containers together.'
							}
						]
					},
					{
						id: 'notes',
						category: 'Middleware',
						title: 'Notes & conventions',
						tagline: 'Passing work between agents',
						summary: 'Obsidian vault + notes-mcp, with an inbox for hand-offs.',
						description:
							'An Obsidian vault of markdown notes, served to agents through notes-mcp and readable on iOS. It is where I write designs, specs and longer requests, and where agents report back. Folder and frontmatter conventions, including an inbox/ folder for hand-offs, make passing work between agents reliable instead of depending on chat history.',
						examples: 'Obsidian · notes-mcp · inbox/ · conventions',
						icon: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z M14 2v6h6 M8 13h8 M8 17h5',
						links: []
					}
				]
			},
			{
				id: 'backend',
				number: '3',
				title: 'Backend / servers',
				subtitle: 'Where the services, builds and data live',
				items: [
					{
						id: 'infra-box',
						category: 'Backend',
						title: 'Infra box (N150)',
						tagline: 'Connectivity services',
						summary: 'Low-power box for OpenWebUI, LiteLLM, MCPHub and Phoenix.',
						description:
							'A low-power N150 mini PC dedicated to connectivity services: OpenWebUI, LiteLLM, MCPHub and Phoenix, which collects traces for cost accounting and spend dashboards. The aim is to make the agent stack independent of the workhorse so it stays up when ryzen is busy or rebooting. (As of December 2026 the move off ryzen is in progress.)',
						examples: 'OpenWebUI · LiteLLM · MCPHub · Phoenix',
						icon: 'M4 3h16a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z M4 13h16a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1z M7 7h.01 M7 17h.01',
						links: []
					},
					{
						id: 'workhorse',
						category: 'Backend',
						title: 'Workhorse: ryzen (UM790 Pro)',
						tagline: 'Project code & builds',
						summary: 'Powerful mini PC for my own code, Buildkite builds and experiments.',
						description:
							'A more powerful mini PC (UM790 Pro, 65GB RAM) where my own code runs: software builds on Buildkite, experimental containers, project stacks, OpenHands and most of my MCP servers. The plan is for it to be disposable compute, separate from the connectivity services.',
						examples: 'Buildkite · Docker · OpenHands · project containers',
						icon: 'M4 4h16v16H4z M9 9h6v6H9z M9 1v3 M15 1v3 M9 20v3 M15 20v3 M1 9h3 M1 15h3 M20 9h3 M20 15h3',
						links: []
					},
					{
						id: 'nas',
						category: 'Backend',
						title: 'NAS (Synology DS220+)',
						tagline: 'Backups & big datasets',
						summary: 'Long-term storage for restic backups and large datasets.',
						description:
							'Long-term storage: restic backups of container state and services, plus the large datasets that would be expensive to keep on the compute boxes. It is low-power and always on, and it also runs the backup Pi-hole for DNS redundancy.',
						examples: 'restic · datasets · backups',
						icon: 'M4 7v10c0 2.21 3.58 4 8 4s8-1.79 8-4V7 M4 7c0 2.21 3.58 4 8 4s8-1.79 8-4 M4 7c0-2.21 3.58-4 8-4s8 1.79 8 4 M4 12c0 2.21 3.58 4 8 4s8-1.79 8-4',
						links: []
					}
				]
			}
		],
		otherMachines: [
			{
				id: 'mac-studio',
				category: 'Also on the tailnet',
				title: 'Mac Studio',
				tagline: 'Desktop & dev containers',
				summary: 'Desktop, fallback build server, dev containers, devopen and camera MCPs.',
				description:
					'My desktop machine is also part of the fleet: it hosts dev containers, runs devopen and the desk-camera and Chrome DevTools MCP servers, and acts as a fallback build server.',
				examples: 'devopen · desk-camera MCP · chrome-devtools MCP',
				icon: 'M2 4h20v12H2z M8 20h8 M12 16v4',
				links: []
			},
			{
				id: 'tiny',
				category: 'Also on the tailnet',
				title: 'tiny',
				tagline: 'Sill computer',
				summary: 'ThinkCentre that handles the webcam stream and radio pickup.',
				description:
					'A ThinkCentre “sill computer” that handles the webcam stream and radio pickup, with its own tiny-goose agent on the tailnet.',
				examples: 'webcam streamer · radio pickup · tiny-goose',
				icon: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M2 12h20 M12 2a15 15 0 0 1 0 20 M12 2a15 15 0 0 0 0 20',
				links: []
			}
		],
		supporting: [
			{
				id: 'deepseek-balance',
				category: 'Supporting project',
				title: 'DeepSeek-balance',
				summary: 'Spend tracking and cost-outlier alerts.',
				description:
					'We use DeepSeek’s models extensively because of their good cost-to-performance. Phoenix traces feed a reconciliation service that tracks spend against DeepSeek balance snapshots, alerts on cost outliers that cannot be explained (often context bloat), and publishes a real-time spend dashboard.',
				examples: 'Phoenix traces · cost attribution · alerts · spend dashboard',
				icon: 'M12 2v20 M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
				links: [
					{
						text: 'Runaway AI Agents',
						url: '/projects/agent-charges-surprise',
						type: 'project',
						description:
							'What happened when an autonomous assistant ran up a $44 bill - and why cost outliers matter.'
					}
				]
			},
			{
				id: 'watchtower',
				category: 'Supporting project',
				title: 'Watchtower',
				summary: 'Automatic container image updates.',
				description:
					'My unit of deployment is a Docker container, and Watchtower runs on my servers to pull down new images - either my own containers or the services I use - and restart them. Opt-in labels keep updates scoped and staggered; it works really well for auto-updating software.',
				examples: 'Docker · image auto-updates · opt-in labels',
				icon: 'M21 12a9 9 0 1 1-3-6.7 M21 3v6h-6',
				links: [
					{
						text: 'Watchtower',
						url: 'https://containrrr.dev/watchtower/',
						type: 'reference',
						description: 'Automated Docker container image updates.'
					}
				]
			},
			{
				id: 'dagu-restic',
				category: 'Supporting project',
				title: 'Dagu + restic',
				summary: 'Scheduled backups and container watchdogs.',
				description:
					'Dagu schedules the household chores - vault backups, OpenWebUI database backups, container watch, turn watchdogs and data-request automation - while restic snapshots container state to the NAS (with a backup-dash dashboard). Together they make the infra stack rebuildable and disposable.',
				examples: 'Dagu · restic · backup-dash',
				icon: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 6v6l4 2',
				links: []
			},
			{
				id: 'genproj',
				category: 'Supporting project',
				title: 'genproj + goose recipes',
				summary: 'The project factory and spec-first workflow.',
				description:
					'How a new project comes to life: genproj generates a repository with the tools I value (devcontainer, CI, secrets and agents), and goose recipes walk it through design-project, generate-plan, scaffold-project, execute-plan and validate-spec. That structured workflow is what feeds the dev containers.',
				examples: 'genproj · design-project · execute-plan · validate-spec',
				icon: 'M14.7 6.3a4 4 0 0 0-5.6 5.6L3 18v3h3l6.1-6.1a4 4 0 0 0 5.6-5.6l-2.8 2.8-2.4-.4-.4-2.4z',
				links: [
					{
						text: 'Vibe Coding with Spec Kit',
						url: '/projects/speckit-dev',
						type: 'project',
						description: 'What I learned trying structured, spec-first workflows with agents.'
					},
					{
						text: 'Building with AI Agents',
						url: '/projects/building-with-ai',
						type: 'project',
						description: 'Ten lessons from building a project with an agent.'
					}
				]
			}
		]
	};

	function select(item) {
		selectedItem = selectedItem === item ? null : item;
	}

	function isSelected(item) {
		return selectedItem === item;
	}

	function hasProjectLink(item) {
		return item.links?.some((link) => link.type === 'project') ?? false;
	}
</script>

{#snippet animatedArrow()}
	<svg
		class="w-6 h-10 text-emerald-500/50"
		viewBox="0 0 24 40"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
		aria-hidden="true"
	>
		<path d="M12 0V32" stroke="currentColor" stroke-width="2" class="animate-dash" />
		<path
			d="M6 26L12 32L18 26"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg>
{/snippet}

{#snippet icon(path, classes = '')}
	<svg
		class="w-6 h-6 {classes}"
		fill="none"
		viewBox="0 0 24 24"
		stroke="currentColor"
		aria-hidden="true"
	>
		<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={path} />
	</svg>
{/snippet}

{#snippet projectIndicator()}
	<div class="absolute top-2 right-2 text-purple-400" title="Contains Project Example">
		<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
			<path
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width="2"
				d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
			/>
		</svg>
	</div>
{/snippet}

{#snippet featureCard(item)}
	<button
		type="button"
		class="p-4 bg-zinc-800 border border-emerald-500/30 rounded-lg hover:bg-zinc-700 transition-all text-left relative"
		onclick={() => select(item)}
		aria-pressed={isSelected(item)}
		class:ring-2={isSelected(item)}
		class:ring-emerald-400={isSelected(item)}
	>
		{#if hasProjectLink(item)}
			{@render projectIndicator()}
		{/if}
		<div class="flex items-start gap-3">
			<span
				class="shrink-0 rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-2 text-emerald-400"
			>
				{@render icon(item.icon)}
			</span>
			<div class="min-w-0">
				<div class="font-bold leading-tight">{item.title}</div>
				{#if item.tagline}
					<div class="text-[11px] uppercase tracking-wider text-amber-200/80 mt-1">
						{item.tagline}
					</div>
				{/if}
				<p class="text-xs text-zinc-400 mt-2">{item.summary}</p>
			</div>
		</div>
	</button>
{/snippet}

<div
	class="w-full p-4 md:p-8 bg-zinc-900 text-zinc-200 font-sans rounded-xl {selectedItem
		? 'pb-64 md:pb-48'
		: ''}"
>
	<!-- Flow strip -->
	<div
		class="mb-6 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-400"
		aria-label="Request flow"
	>
		<span class="uppercase tracking-widest text-zinc-500">A request flows</span>
		{#each data.flow as step, index (step)}
			{#if index > 0}
				<span class="text-emerald-500/60">→</span>
			{/if}
			<span class="px-2 py-1 rounded bg-zinc-800 border border-zinc-700 text-zinc-300">
				{step}
			</span>
		{/each}
	</div>

	<div class="flex flex-col gap-2">
		{#each data.layers as layer (layer.id)}
			<section aria-label={layer.title}>
				<div class="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 mb-3">
					<h3 class="text-sm font-bold text-amber-100 uppercase tracking-wider">
						<span
							class="inline-flex items-center justify-center w-5 h-5 mr-2 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px]"
							>{layer.number}</span
						>
						{layer.title}
					</h3>
					<p class="text-xs text-zinc-400">{layer.subtitle}</p>
				</div>

				<div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
					{#each layer.items as item (item.id)}
						{@render featureCard(item)}
					{/each}
				</div>

				{#if layer.id === 'backend'}
					<div class="mt-4">
						<div class="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
							Also on the tailnet
						</div>
						<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
							{#each data.otherMachines as item (item.id)}
								{@render featureCard(item)}
							{/each}
						</div>
					</div>
				{/if}
			</section>

			{#if layer.id !== 'backend'}
				<div class="flex justify-center py-3">
					{@render animatedArrow()}
				</div>
			{/if}
		{/each}

		<!-- Supporting projects -->
		<section
			class="mt-8 pt-6 border-t border-dashed border-zinc-700"
			aria-label="Supporting projects"
		>
			<div class="mb-3">
				<h3 class="text-sm font-bold text-amber-100 uppercase tracking-wider">
					Alongside this · supporting projects
				</h3>
				<p class="text-xs text-zinc-400 mt-1">
					Smaller tools that keep the operation healthy, cheap to run and easy to rebuild
				</p>
			</div>
			<div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
				{#each data.supporting as item (item.id)}
					{@render featureCard(item)}
				{/each}
			</div>
		</section>
	</div>

	<!-- Info panel -->
	{#if selectedItem}
		<div
			transition:fly={{ y: 50, duration: 300 }}
			class="fixed bottom-0 left-0 right-0 p-6 bg-zinc-900/95 backdrop-blur-md border-t border-emerald-500/50 shadow-2xl z-50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
		>
			<div class="flex-1">
				<div class="flex flex-wrap items-center gap-2 mb-1">
					<h4 class="text-lg font-bold text-emerald-400">{selectedItem.title}</h4>
					<span
						class="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 text-[10px] font-bold uppercase border border-zinc-700"
						>{selectedItem.category}</span
					>
				</div>
				<p class="text-zinc-300 text-sm md:text-base">{selectedItem.description}</p>

				{#if selectedItem.examples}
					<div class="mt-2 text-sm text-zinc-400">
						<span class="font-bold text-zinc-500 uppercase text-xs">Tools:</span>
						{selectedItem.examples}
					</div>
				{/if}

				{#if selectedItem.links && selectedItem.links.length > 0}
					<div class="mt-4 flex flex-col gap-3">
						<div class="text-xs font-bold text-zinc-500 uppercase">Related content</div>
						{#each selectedItem.links as link (link.url)}
							<div class="flex flex-col gap-1">
								<div class="flex items-center gap-2">
									{#if link.type === 'project'}
										<span
											class="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase border border-emerald-500/30"
											>My Project</span
										>
									{:else}
										<span
											class="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px] font-bold uppercase border border-blue-500/30"
											>Reference</span
										>
									{/if}
									<a
										href={link.url}
										target="_blank"
										rel="noopener noreferrer"
										class="text-emerald-400 hover:text-emerald-300 underline text-sm flex items-center gap-1 group"
									>
										{link.text}
										<svg
											class="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
											fill="none"
											viewBox="0 0 24 24"
											stroke="currentColor"
											aria-hidden="true"
										>
											<path
												stroke-linecap="round"
												stroke-linejoin="round"
												stroke-width="2"
												d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
											/>
										</svg>
									</a>
								</div>
								{#if link.description}
									<p class="text-xs text-zinc-400 pl-2 border-l-2 border-zinc-700 ml-1">
										{link.description}
									</p>
								{/if}
							</div>
						{/each}
					</div>
				{/if}
			</div>
			<button
				type="button"
				class="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-bold rounded border border-zinc-600 shrink-0"
				onclick={() => (selectedItem = null)}
			>
				Close
			</button>
		</div>
	{/if}
</div>

<style>
	@keyframes dash {
		to {
			stroke-dashoffset: 0;
		}
	}
	.animate-dash {
		stroke-dasharray: 5;
		stroke-dashoffset: 10;
		animation: dash 1s linear infinite;
	}
</style>
