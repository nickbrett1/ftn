<script>
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import data from '$lib/data/2026.json';

	const repos = [...data.repos].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
</script>

<svelte:head>
	<title>2026 — everything, as a list</title>
	<meta
		name="description"
		content="The 2026 year in review as a plain, readable list: 46 public repos, two machines, 31 agents, nine posts."
	/>
</svelte:head>

<Header />

<main class="min-h-screen bg-zinc-950 text-zinc-100">
	<div class="mx-auto max-w-5xl px-5 py-12 space-y-16">
		<header class="space-y-3">
			<p class="text-xs uppercase tracking-[0.22em] text-emerald-400 font-mono">2026 · the scan</p>
			<h1 class="text-4xl md:text-5xl font-bold tracking-tight">2026, as a list.</h1>
			<p class="text-zinc-400 max-w-2xl">
				Everything in the year-in-review deck, as plain text. No animation, no JavaScript.
				<a class="text-amber-100 underline decoration-amber-100/30" href="/2026">
					Back to the deck →
				</a>
			</p>
		</header>

		<section>
			<h2 class="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono mb-3">Totals</h2>
			<dl class="grid grid-cols-2 sm:grid-cols-4 gap-px bg-zinc-800 border border-zinc-800">
				<div class="bg-zinc-950 p-4">
					<dt class="text-xs text-zinc-500">repos created</dt>
					<dd class="text-3xl font-bold tabular-nums">{data.totals.reposCreated}</dd>
				</div>
				<div class="bg-zinc-950 p-4">
					<dt class="text-xs text-zinc-500">generated with genproj</dt>
					<dd class="text-3xl font-bold tabular-nums">{data.totals.genprojGenerated}</dd>
				</div>
				<div class="bg-zinc-950 p-4">
					<dt class="text-xs text-zinc-500">notes</dt>
					<dd class="text-3xl font-bold tabular-nums">{data.totals.notes}</dd>
				</div>
				<div class="bg-zinc-950 p-4">
					<dt class="text-xs text-zinc-500">agents</dt>
					<dd class="text-3xl font-bold tabular-nums">{data.totals.agents}</dd>
				</div>
			</dl>
			<p class="mt-3 text-xs text-zinc-500">
				Public repos only. {data.sources.notes} Churn not collected.
			</p>
		</section>

		<section>
			<h2 class="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono mb-3">
				Repos created in 2026 ({repos.length})
			</h2>
			<ol class="divide-y divide-zinc-800 border-y border-zinc-800">
				{#each repos as r}
					<li class="py-2.5 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
						<a
							class="font-mono text-sm text-amber-100 hover:underline shrink-0 sm:w-56"
							href={r.url}
							target="_blank"
							rel="noreferrer"
						>
							{r.name}
						</a>
						<span class="text-xs text-zinc-500 font-mono shrink-0 sm:w-20">{r.createdAt}</span>
						<span class="text-sm text-zinc-400 flex-1">{r.description}</span>
						{#if r.post}
							<a class="text-xs text-emerald-400 hover:underline shrink-0" href={r.post}>post →</a>
						{/if}
					</li>
				{/each}
			</ol>
		</section>

		<section>
			<h2 class="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono mb-3">Two machines</h2>
			<div class="grid sm:grid-cols-2 gap-4">
				{#each data.machines as m}
					<div class="border border-zinc-800 rounded-xl p-4">
						<h3 class="text-lg font-bold text-emerald-400">{m.name}</h3>
						<p class="text-xs text-zinc-500">{m.model}</p>
						<dl class="mt-3 text-sm space-y-1">
							<div class="flex gap-2">
								<dt class="text-zinc-500 w-16 shrink-0">CPU</dt>
								<dd>{m.cpu}</dd>
							</div>
							<div class="flex gap-2">
								<dt class="text-zinc-500 w-16 shrink-0">OS</dt>
								<dd>{m.os}</dd>
							</div>
							<div class="flex gap-2">
								<dt class="text-zinc-500 w-16 shrink-0">Role</dt>
								<dd>{m.role}</dd>
							</div>
						</dl>
						<p class="mt-3 text-xs text-zinc-400 flex flex-wrap gap-1.5">
							{#each m.runs as r}<span
									class="font-mono border border-zinc-700 rounded-full px-2 py-0.5"
								>
									{r}
								</span>{/each}
						</p>
					</div>
				{/each}
			</div>
		</section>

		<section>
			<h2 class="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono mb-3">Highlights</h2>
			<ul class="grid sm:grid-cols-2 gap-3">
				{#each data.highlights as h}
					<li class="border border-zinc-800 rounded-xl p-4">
						<p class="text-[10px] uppercase tracking-[0.16em] text-emerald-400">{h.label}</p>
						<h3 class="font-semibold">
							<a class="hover:underline" href={h.href} target="_blank" rel="noreferrer">{h.name}</a>
						</h3>
						<p class="text-sm text-zinc-400">{h.blurb}</p>
						{#if h.post}<a class="text-xs text-amber-100 hover:underline" href={h.post}>
								{h.postTitle} →
							</a>{/if}
					</li>
				{/each}
			</ul>
		</section>

		<section>
			<h2 class="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono mb-3">
				The traffic story
			</h2>
			<ol class="grid gap-1 text-sm">
				{#each data.traffic.steps as s}
					<li class="flex justify-between gap-4 border-b border-zinc-800 py-1.5">
						<span class="text-zinc-400">{s.label}</span>
						<span class="font-mono">{s.value}</span>
					</li>
				{/each}
			</ol>
			<p class="mt-3 text-xs text-zinc-500">{data.traffic.note}</p>
			<p class="mt-2 text-sm">
				<a
					class="text-amber-100 hover:underline"
					href={data.traffic.href}
					target="_blank"
					rel="noreferrer"
				>
					{data.traffic.repo} →
				</a>
			</p>
		</section>

		<section>
			<h2 class="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono mb-3">Writing</h2>
			<ul class="grid sm:grid-cols-2 gap-3">
				{#each data.posts as p}
					<li class="border border-zinc-800 rounded-xl p-4">
						<a class="font-semibold hover:underline" href={p.href}>{p.title}</a>
						<p class="text-sm text-zinc-400">{p.blurb}</p>
					</li>
				{/each}
			</ul>
		</section>

		<section>
			<h2 class="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono mb-3">Timeline</h2>
			<ol class="grid gap-1 text-sm">
				{#each data.timeline as t}
					<li class="flex gap-4 border-b border-zinc-800 py-1.5">
						<span class="font-mono text-zinc-500 w-24 shrink-0">{t.date}</span>
						<span>{t.title}</span>
						{#if t.kind === 'host'}<span
								class="text-[10px] uppercase tracking-wide text-emerald-400"
							>
								host
							</span>{/if}
					</li>
				{/each}
			</ol>
		</section>

		<section>
			<h2 class="text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono mb-3">
				Technologies ({data.technologies.length})
			</h2>
			<ul class="flex flex-wrap gap-1.5">
				{#each data.technologies as t}
					<li class="text-xs border border-zinc-700 rounded-full px-2.5 py-1 text-zinc-300">
						{t.name}
					</li>
				{/each}
			</ul>
		</section>
	</div>
</main>

<Footer />
