<!-- eslint-disable sonarjs/no-use-of-empty-return-value -->
<script>
	import { fly } from 'svelte/transition';

	let selectedItem = $state.raw(null);

	const data = {
		flow: ['You', 'OpenWebUI', 'Tool search', 'MCPHub', 'LiteLLM', 'Dev-container agent', 'Notes'],
		intent: [
			{
				id: 'openwebui',
				category: 'Human ↔ agent interface',
				title: 'OpenWebUI',
				tagline: 'Main conversational surface',
				summary: 'Presets over MCP groups, with embeddings-based tool search.',
				description:
					"My daily driver. Chat presets map to different MCP tool groups (core, dev, data, media, ops, design, llm-cost) plus an 'all' preset that can reach every group's tools (~400 in total). OpenWebUI's built-in tool search moves large tool specs into an available-tools manifest and lets the model retrieve the right one through OpenWebUI's two always-loaded meta-tools, search_tools and call_tool, ranked by Cohere Embed v5 via LiteLLM. Every group also carries the a2a tools to list and call agents, so a chat can escalate into a deeper agent workflow. SearXNG gives the models structured web search and open-terminal gives them a code sandbox.",
				examples: 'presets + all · tool search (embeddings) · SearXNG · open-terminal',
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
				category: 'Human ↔ agent interface',
				title: 'Blink (iOS)',
				tagline: 'Away from the desk',
				summary: 'mosh into any machine or dev container from my phone.',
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
				category: 'Human ↔ agent interface',
				title: 'Desk camera rig',
				tagline: 'Hands-free, hands busy',
				summary: 'Webcam, microphone and foot pedal pointed at my workbench.',
				description:
					'A webcam pointing down at my desk, with a microphone and a foot pedal. It means I can ask my agents for help while both hands are busy working on circuit boards: press the pedal, talk, and the desk-camera MCP lets the agent see what I am looking at.',
				examples: 'desk-camera MCP · microphone · foot pedal',
				icon: 'M3 7h4l2-2h6l2 2h4a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
				links: []
			}
		],
		planes: [
			{
				id: 'tools',
				title: 'Tools',
				subtitle: 'What an agent can do',
				items: [
					{
						id: 'mcphub',
						category: 'Tool plane',
						title: 'MCPHub',
						tagline: 'Tool gateway',
						summary: 'One gateway for MCP tools, grouped by domain plus an `all` union.',
						description:
							"MCPhub exposes all of my MCP tools over the tailnet and groups them into categories: the same categories that appear as selectable 'models' in OpenWebUI (core, dev, data, media, ops, design, llm-cost and more). Clients are simply handed a group URL, so adding a tool or changing what a group contains is a configuration change rather than a client rebuild. An `all` group is the union of every domain group with the existing allowlists (doppler and vikunja excluded): 30 servers and ~400 tools behind one endpoint. The a2a server is collapsed to just list_agents and ask_agent in every group, removing ~31 redundant per-agent tool specs from each.",
						examples: 'groups + all (~400 tools) · a2a collapsed to 2 · streamable HTTP',
						icon: 'M12 2v6 M12 16v6 M4.9 4.9l4.2 4.2 M14.9 14.9l4.2 4.2 M2 12h6 M16 12h6 M4.9 19.1l4.2-4.2 M14.9 9.1l4.2-4.2 M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
						links: []
					},
					{
						id: 'tool-search',
						category: 'Tool plane',
						title: 'Tool search (embeddings)',
						tagline: 'Find the right MCP tool',
						summary: 'Defers big tool specs and embeds them to retrieve the right tool.',
						description:
							'OpenWebUI’s built-in tool search, switched on and ranked with embeddings. Tools over the 400-char defer threshold move out of the provider tools array into an available-tools manifest; OpenWebUI then gives the model two always-eager meta-tools, search_tools(query, count) and call_tool(calls), and search_tools returns the full schema. Ranking uses Cohere Embed v5 (pro) via LiteLLM rather than BM25, so paraphrases resolve correctly: “how much memory is the box using” → dozzle container stats, “search the web for a url” → fetch, “screenshot” → camera. A small always-loaded core (notes, fetch, a2a) stays eager. ~297 specs are embedded once at warm-up (~4.7 s) and cached in process; each search only embeds the query text (~120 ms).',
						examples:
							'deferred manifest · search_tools / call_tool · cohere/embed-v5.0 · always_loaded',
						icon: 'M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M21 21l-4.35-4.35 M11 7v8 M7 11h8',
						links: []
					},
					{
						id: 'a2a',
						category: 'Tool plane',
						title: 'a2a MCP',
						tagline: 'Agent-to-agent calls',
						summary: 'list_agents / ask_agent for the whole fleet.',
						description:
							'An MCP server exposing just two tools, list_agents and ask_agent, registered in MCPHub so every front-end group can discover the fleet. The 31 per-agent wrappers were collapsed into the generic ask_agent in every group, saving ~30 redundant tool specs per group. It proxies LiteLLM’s agent registry. The same agents are also synced into OpenWebUI as “models”, so I can start a conversation with any registered agent from the dropdown.',
						examples: 'list_agents · ask_agent · ~30 agents',
						icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
						links: []
					}
				]
			},
			{
				id: 'models',
				title: 'Models',
				subtitle: 'What answers the call',
				items: [
					{
						id: 'litellm',
						category: 'Model plane',
						title: 'LiteLLM',
						tagline: 'Unified gateway & registry',
						summary: 'One gateway for chat, embeddings and the agent registry.',
						description:
							'Every LLM and embedding call goes through LiteLLM so I can track usage, attribute cost and switch models without changing clients. I lean on DeepSeek models for their cost-to-performance, and the same gateway serves Cohere Embed v5 for tool search: the ~297 tool specs are embedded once at warm-up and cached, and only the search text is embedded per lookup (2048-dim, ~120 ms). LiteLLM is also the agent registry: each dev container agent registers its card URL here, and the a2a MCP proxies discovery and calls to that registry.',
						examples: 'DeepSeek · Cohere Embed v5 · model routing · /v1/agents',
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
						id: 'chat-models',
						category: 'Model plane',
						title: 'Chat models (DeepSeek)',
						tagline: 'Default reasoning engine',
						summary: 'DeepSeek models chosen for cost-to-performance.',
						description:
							'DeepSeek models are my default chat model (base deepseek-v4-flash, 1M context), chosen for cost-to-performance. Phoenix traces and DeepSeek-balance keep an eye on what they cost, and LiteLLM makes switching presets or providers a configuration change. The model is deliberately behind a gateway so choosing a different one never changes the architecture above it. DeepSeek is text-only, so LiteLLM’s image router sends any request whose latest message contains an image to Gemini Flash (google/gemini-flash-latest) and strips images out of older history so text turns are not billed for vision. That route sits behind a kill-switch and is off at the moment while the Gemini credit is topped up.',
						examples: 'deepseek-v4-flash · 1M context · gemini-flash for images',
						icon: 'M9 3h6v3h3v3h3v6h-3v3h-3v3H9v-3H6v-3H3V9h3V6h3z M9 9h6v6H9z',
						links: []
					},
					{
						id: 'embeddings',
						category: 'Model plane',
						title: 'Embeddings (Cohere Embed v5)',
						tagline: 'Semantic ranking',
						summary: 'Embeds deferred tool specs so tool search understands paraphrases.',
						description:
							'Cohere Embed v5 (pro) via LiteLLM ranks the deferred MCP tool specs for OpenWebUI’s tool search. On the ~297-tool deferred set it beat BM25 on paraphrased requests, and the -fast model was noticeably noisier (generic “hub” tools surfaced for unrelated queries). 2048-dim; warm-up embeds ~297 specs (~103k tokens) once in 4.7 s and caches them in process (keyed on spec text), then each search embeds only the query text (~120 ms).',
						examples: 'cohere/embed-v5.0 · 2048-dim · via LiteLLM · ~120 ms/search',
						icon: 'M5 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M19 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M7 8l10 8 M19 8h.01 M5 16h.01',
						links: []
					}
				]
			},
			{
				id: 'agents',
				title: 'Agents',
				subtitle: 'Who does the work',
				items: [
					{
						id: 'devopen',
						category: 'Agent plane',
						title: 'devopen + dev containers',
						tagline: 'Project-scoped agents',
						summary: 'A container and its own goose agent per project.',
						description:
							'devopen launches a dev container for any of my projects. On start the container spawns its own goose agent, named <repo>-dev (one agent per repo), which registers its card URL with LiteLLM. That is how a project joins the fleet: a container, an agent, a card URL. Containers are the unit of deployment and join the tailnet under their project name.',
						examples: 'devopen · dev container · <repo>-dev · one agent per repo',
						icon: 'M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10',
						links: []
					},
					{
						id: 'goose-agents',
						category: 'Agent plane',
						title: 'Goose agents',
						tagline: 'The agent runtime',
						summary: 'One long-lived goose per dev container and per host.',
						description:
							'Goose is the agent runtime. Each dev container hosts a scoped agent (e.g. ftn-dev, data-scout-dev) with its own turn ceiling, and long-lived goose agents also run on the hosts. Tools arrive through MCPHub, and subagents plus recipes come from the goose recipes repo (design-project, generate-plan, scaffold-project, execute-plan, validate-spec).',
						examples: 'goose · A2A protocol · per-container & per-host agents',
						icon: 'M12 2a2 2 0 0 1 2 2v1h2a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h2V4a2 2 0 0 1 2-2z M9 11h.01 M15 11h.01 M9 15h6',
						links: []
					},
					{
						id: 'agent-registry',
						category: 'Agent plane',
						title: 'Agent registry & A2A',
						tagline: 'Who is available',
						summary: 'Agents register in LiteLLM and are reachable through a2a.',
						description:
							'LiteLLM holds the agent registry: each agent registers its card URL when it boots. The a2a MCP exposes list_agents and ask_agent over that registry, and the same agents are synced into OpenWebUI as “models” so I can start a conversation with any of them from the dropdown. Around 30 agents are live at a time: ~25 dev containers plus the long-lived goose agents on machines.',
						examples: 'agent card URLs · list_agents / ask_agent · synced to OpenWebUI',
						icon: 'M3 7h6l2 2h10v10H3z M8 13h8 M8 17h5',
						links: []
					}
				]
			},
			{
				id: 'memory',
				title: 'Memory & protocol',
				subtitle: 'What agents know and how work is handed over',
				items: [
					{
						id: 'notes',
						category: 'Memory & protocol',
						title: 'Notes vault',
						tagline: 'Shared long-term memory',
						summary: 'Obsidian markdown vault served to agents via notes-mcp.',
						description:
							'An Obsidian vault of markdown notes, served to agents through notes-mcp and readable on iOS. It is the long-term shared memory: designs, specs, investigation logs and agent work logs live here rather than in chat history, and notes are searchable, patchable and linkable by tools.',
						examples: 'Obsidian · notes-mcp · iOS · markdown',
						icon: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z M14 2v6h6 M8 13h8 M8 17h5',
						links: []
					},
					{
						id: 'conventions',
						category: 'Memory & protocol',
						title: 'Conventions & inbox',
						tagline: 'Hand-off protocol',
						summary: 'Folder/frontmatter conventions and an inbox/ for passing work.',
						description:
							'The vault has conventions on folder layout, frontmatter and filenames, plus dedicated hand-off folders such as inbox/. That turns passing a longer request or result between humans and agents into a file operation with a predictable shape, instead of hoping a chat context survives. Notes are the source of truth for plans and decisions — including the architecture note behind this diagram and the tool-exposure plan.',
						examples: 'frontmatter · folders · inbox/ · source of truth',
						icon: 'M22 12h-6l-2 3h-4l-2-3H2 M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z',
						links: []
					},
					{
						id: 'specs',
						category: 'Memory & protocol',
						title: 'Specs & plans',
						tagline: 'Durable work artifacts',
						summary: 'Design docs and plans that outlive a chat session.',
						description:
							'Longer work starts as a note: description/spec/plan/tasks and design docs. Those files are read by agents and updated as work progresses, and goose recipes turn them into projects. This is the memory that outlives any single chat and lets work be resumed by a different agent or on a different day.',
						examples: 'specs · plans · work logs · validate-spec',
						icon: 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2 M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2 M9 12h6 M9 16h6',
						links: []
					}
				]
			}
		],
		loops: [
			{
				id: 'spec-lifecycle',
				category: 'Control loop · lifecycle',
				title: 'Spec-first lifecycle',
				tagline: 'genproj + goose recipes',
				summary: 'Scaffolds a repo and its dev container, then drives design → plan → execute.',
				description:
					'The loop that creates new architecture rather than just running it. genproj generates a repository with the tools I value (devcontainer, CI, secrets and agents), and goose recipes walk it through design-project, generate-plan, scaffold-project, execute-plan and validate-spec. That is what produces dev containers and their per-repo agents: a new project joins the fleet by going through this loop.',
				examples:
					'genproj · design-project · generate-plan · scaffold-project · execute-plan · validate-spec',
				icon: 'M4 4h16v5H4z M4 15h16v5H4z M8 6.5h.01 M8 17.5h.01 M12 12a3 3 0 0 1 3-3h5 M17 6l3 3-3 3',
				links: [
					{
						text: 'Generate a Project (genproj)',
						url: '/projects/genproj',
						type: 'project',
						description: 'The tool that scaffolds a new project with my preferred tooling.'
					},
					{
						text: 'Vibe Coding with Spec Kit',
						url: '/projects/speckit-dev',
						type: 'project',
						description: 'What I learned trying structured, spec-first workflows with agents.'
					}
				]
			},
			{
				id: 'cost-loop',
				category: 'Control loop · economics',
				title: 'Cost & observability',
				tagline: 'Phoenix + DeepSeek-balance',
				summary: 'Traces feed spend reconciliation, context-bloat alerts and a spend dashboard.',
				description:
					'Phoenix collects traces from LiteLLM for cost accounting. DeepSeek-balance reconciles live spend against DeepSeek balance snapshots, flags bursts that cannot be explained — often context bloat from carrying too many tool specs — and publishes a real-time spend dashboard plus alerts. This loop is what makes it safe to run agents autonomously and makes model and tool choices measurable.',
				examples: 'Phoenix traces · DeepSeek-balance · cost outlier alerts · spend dashboard',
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
				id: 'run-loop',
				category: 'Control loop · operations',
				title: 'Run & recover',
				tagline: 'Buildkite + Watchtower + Dagu/restic',
				summary: 'CI builds, automatic image updates and scheduled backups.',
				description:
					'Buildkite builds and deploys my projects (including this site); Watchtower auto-updates container images with opt-in labels; Dagu schedules backups, container-watch and watchdogs, and restic snapshots container state (with backup-dash). Together they keep the agent fleet current and make the infra stack rebuildable.',
				examples: 'Buildkite · Watchtower · Dagu · restic · backup-dash',
				icon: 'M21 12a9 9 0 1 1-3-6.7 M21 3v6h-6',
				links: []
			}
		],
		substrate: [
			{
				id: 'tailscale',
				category: 'Substrate',
				title: 'Tailscale',
				tagline: 'Network, identity & DNS',
				summary: 'Private mesh network for every machine and container.',
				description:
					'All machines and containers join the tailnet. That gives remote access without exposing services to the public internet, security and identity between components, and MagicDNS names good enough to reach a dev container by project name from my phone. It is the network substrate every other box in this diagram sits on.',
				examples: 'tailnet · MagicDNS · ACLs · mosh · remote access',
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
				id: 'containers',
				category: 'Substrate',
				title: 'Container fleet & hosts',
				tagline: 'Docker, on a few small machines',
				summary: 'Every component is a container; the hosts are deliberately interchangeable.',
				description:
					'Everything runs as a Docker container across a small fleet. Which host runs a thing is deliberately unimportant — connectivity services, project code, CI and backups can move between machines without changing the contract. What matters is that every component is a container on the tailnet, so the agentic layer talks to it the same way wherever it lives.',
				examples: 'Docker · interchangeable hosts · tailnet',
				icon: 'M4 4h16v6H4z M4 14h16v6H4z M7 7h.01 M7 17h.01',
				links: []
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
		class="w-full p-4 bg-zinc-800 border border-emerald-500/30 rounded-lg hover:bg-zinc-700 transition-all text-left relative"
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
					<div class="text-xs text-amber-200/80 mt-1">{item.tagline}</div>
				{/if}
			</div>
		</div>
	</button>
{/snippet}

{#snippet sectionHeader(number, title, subtitle)}
	<div class="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 mb-3">
		<h3 class="text-sm font-bold text-amber-100 uppercase tracking-wider">
			<span
				class="inline-flex items-center justify-center w-5 h-5 mr-2 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px]"
			>
				{number}
			</span>
			{title}
		</h3>
		<p class="text-xs text-zinc-400">{subtitle}</p>
	</div>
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

	<!-- 01 Intent: human ↔ agent interface -->
	<section aria-label="Human ↔ agent interface">
		{@render sectionHeader('01', 'Human ↔ agent interface', 'How I express intent')}
		<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
			{#each data.intent as item (item.id)}
				{@render featureCard(item)}
			{/each}
		</div>
	</section>

	<div class="flex justify-center py-4">
		{@render animatedArrow()}
	</div>

	<!-- 02 Agent fabric: four planes -->
	<section id="agent-fabric" aria-label="Agent fabric" class="scroll-mt-24">
		{@render sectionHeader('02', 'Agent fabric', 'Tools, models, agents and memory')}
		<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
			{#each data.planes as plane (plane.id)}
				<section
					aria-label={plane.title}
					class="flex flex-col gap-3 p-3 rounded-xl border border-dashed border-zinc-700 bg-zinc-800/30"
				>
					<div>
						<h4 class="text-sm font-bold text-zinc-100 uppercase tracking-wider">{plane.title}</h4>
						<p class="text-[11px] text-zinc-400 mt-0.5">{plane.subtitle}</p>
					</div>
					<div class="flex flex-col gap-3">
						{#each plane.items as item (item.id)}
							{@render featureCard(item)}
						{/each}
					</div>
				</section>
			{/each}
		</div>
	</section>

	<div class="flex justify-center py-4">
		{@render animatedArrow()}
	</div>

	<!-- 03 Control loops -->
	<section id="control-loops" aria-label="Control loops" class="scroll-mt-24">
		{@render sectionHeader('03', 'Control loops', 'What builds and maintains it')}
		<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
			{#each data.loops as item (item.id)}
				{@render featureCard(item)}
			{/each}
		</div>
	</section>

	<!-- 04 Substrate -->
	<section aria-label="Substrate" class="mt-6 pt-5 border-t border-dashed border-zinc-700">
		{@render sectionHeader('04', 'Substrate', 'The network and hosts underneath')}
		<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
			{#each data.substrate as item (item.id)}
				{@render featureCard(item)}
			{/each}
		</div>
	</section>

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
					>
						{selectedItem.category}
					</span>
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
										>
											My Project
										</span>
									{:else}
										<span
											class="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px] font-bold uppercase border border-blue-500/30"
										>
											Reference
										</span>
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
