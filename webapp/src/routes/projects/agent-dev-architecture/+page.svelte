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
</svelte:head>

<div class="min-h-screen bg-zinc-900 flex flex-col">
	<Header />
	<main class="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 relative">
		<h1 class="text-3xl font-bold text-white text-center my-8">Agent Development Architecture</h1>

		<div class="max-w-4xl mx-auto mb-10 text-center text-gray-300 space-y-5">
			<p class="text-lg">
				This is the environment I use every day to design, build and run software with agents. It is
				the machinery behind the articles on this site: how I express intent, the fabric that turns
				intent into action, and the loops that create and keep the whole thing alive.
			</p>
			<p>
				I think of it as one stack. At the top is the
				<strong class="text-emerald-400">human ↔ agent interface</strong> — where I express intent,
				whether from OpenWebUI, my phone or a foot pedal at my desk. Beneath it is the
				<strong class="text-emerald-400">agent fabric</strong>, split into four planes: Tools (what
				an agent can do), Models (what answers), Agents (who does the work) and Memory &amp;
				protocol (what agents know and how work is handed over).
			</p>
			<p>
				Around the fabric sit the
				<strong class="text-emerald-400">control loops</strong> — the spec-first lifecycle, cost
				&amp; observability, and run &amp; recover — which are arguably the most architectural part:
				they create new projects and agents and feed back into the fabric. Everything rests on a
				<strong class="text-emerald-400">substrate</strong>: Tailscale for the network, and a small
				fleet of Docker hosts that is deliberately interchangeable.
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
