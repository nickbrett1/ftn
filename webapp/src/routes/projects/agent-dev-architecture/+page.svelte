<script>
	import AgentDevArchitectureHTML from './AgentDevArchitectureHTML.svelte';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
</script>

<svelte:head>
	<title>Agent Development Architecture</title>
	<meta
		name="description"
		content="How I leverage agents in my development environment: an interactive diagram of the frontend, coordination layer and servers behind my agentic workflow."
	/>
</svelte:head>

<div class="min-h-screen bg-zinc-900 flex flex-col">
	<Header />
	<main class="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 relative">
		<h1 class="text-3xl font-bold text-white text-center my-8">Agent Development Architecture</h1>

		<div class="max-w-4xl mx-auto mb-10 text-center text-gray-300 space-y-5">
			<p class="text-lg">
				This is the environment I use every day to design, build and run software with agents. It is
				the machinery behind the articles on this site: the things I touch to drive the agents, the
				coordination layer that discovers and connects them, and the servers that actually run them.
			</p>
			<p>
				I think of it in three layers. The <strong class="text-emerald-400">frontend</strong> is
				where I talk to the system, whether from OpenWebUI, my phone or a foot pedal at my desk. The
				<strong class="text-emerald-400">coordination layer</strong>
				turns my tools into MCP groups, uses embeddings-based tool search to pick the right one for a
				request, routes every model call through one proxy and keeps a live directory of agents. The
				<strong class="text-emerald-400">backend</strong> is the small fleet of machines that keep it
				all running.
			</p>
			<p class="text-sm text-gray-400 italic">
				Click any component below to see what it does and how it fits. Purple stars mark boxes that
				link to related projects.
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
					href="/projects/building-with-ai"
					class="text-emerald-400 hover:text-emerald-300 underline">Building with AI Agents</a
				>
				·
				<a href="/projects/speckit-dev" class="text-emerald-400 hover:text-emerald-300 underline"
					>Vibe Coding with Spec Kit</a
				>
				·
				<a
					href="/projects/agent-charges-surprise"
					class="text-emerald-400 hover:text-emerald-300 underline">Runaway AI Agents</a
				>
			</p>
		</div>
	</main>
	<Footer />
</div>
