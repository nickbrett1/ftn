<script>
	import AgentDevArchitectureHTML from './AgentDevArchitectureHTML.svelte';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
</script>

<svelte:head>
	<title>Agent Development Architecture</title>
	<meta
		name="description"
		content="How I leverage agents in my development environment: an interactive diagram of the human ↔ agent interface, the agent fabric (tools, models, agents, memory & protocol), control loops and substrate behind my agentic workflow."
	/>
	<meta property="og:title" content="Agent Development Architecture" />
	<meta
		property="og:description"
		content="An interactive map of my agentic development environment: the human ↔ agent interface, the agent fabric, control loops and the substrate beneath."
	/>
	<meta
		property="og:image"
		content="https://fintechnick.com/projects/agent-dev-architecture/og.png"
	/>
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="Agent Development Architecture" />
	<meta property="og:url" content="https://fintechnick.com/projects/agent-dev-architecture" />
	<meta property="og:type" content="article" />
	<meta property="og:site_name" content="Fintech Nick" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="Agent Development Architecture" />
	<meta
		name="twitter:description"
		content="An interactive map of my agentic development environment: the human ↔ agent interface, the agent fabric, control loops and the substrate beneath."
	/>
	<meta
		name="twitter:image"
		content="https://fintechnick.com/projects/agent-dev-architecture/og.png"
	/>
</svelte:head>

<div class="min-h-screen bg-zinc-900 flex flex-col">
	<Header />
	<main class="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 relative">
		<h1 class="text-3xl font-bold text-white text-center my-8">Agent Development Architecture</h1>

		<div class="max-w-3xl mx-auto mb-10 text-center text-gray-300 space-y-3">
			<p class="text-lg">The environment I use to design, build and run software with agents.</p>
			<p>
				Intent enters through the <strong class="text-emerald-400">human ↔ agent interface</strong>.
				An <strong class="text-emerald-400">agent fabric</strong> of tools, models, agents and
				memory turns it into work. <strong class="text-emerald-400">Control loops</strong> create
				and maintain it, on a <strong class="text-emerald-400">substrate</strong> of Tailscale and a small
				Docker fleet.
			</p>
			<p class="text-sm text-gray-400">
				Current as of <time datetime="2026-12-27">27 December 2026</time>. This is a living
				description of the setup and will evolve as it changes.
			</p>
			<p class="text-sm text-gray-400 italic">
				Click any box for details. Purple stars mark related projects.
			</p>
		</div>

		<div class="bg-zinc-800/50 rounded-xl p-1 border border-zinc-700 shadow-xl overflow-hidden">
			<div class="diagram-container w-full overflow-x-auto pb-4 px-2">
				<div class="min-w-[350px]">
					<AgentDevArchitectureHTML />
				</div>
			</div>
		</div>

		<div class="max-w-4xl mx-auto mt-10 text-center text-gray-400 text-sm space-y-2">
			<p>
				Related reading:
				<a
					href="/projects/year-in-review"
					class="text-emerald-400 hover:text-emerald-300 underline"
				>
					2026 — A Year in Review
				</a>
				·
				<a
					href="/projects/building-with-ai"
					class="text-emerald-400 hover:text-emerald-300 underline"
				>
					Building with AI Agents
				</a>
				·
				<a href="/projects/speckit-dev" class="text-emerald-400 hover:text-emerald-300 underline">
					Vibe Coding with Spec Kit
				</a>
				·
				<a
					href="/projects/agent-charges-surprise"
					class="text-emerald-400 hover:text-emerald-300 underline"
				>
					Runaway AI Agents
				</a>
			</p>
		</div>
	</main>
	<Footer />
</div>
