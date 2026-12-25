<script>
	import { onMount } from 'svelte';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Fireworks from '$lib/components/Fireworks.svelte';
	import data from '$lib/data/2026.json';

	// Every number comes from 2026.json — the same file the full dashboard at /2026 reads.
	const totals = data.totals;
	const traffic = data.traffic.steps;
	const accuracy = traffic.find((s) => s.value.includes('%'))?.value ?? '81%';
	const fps = traffic.find((s) => s.value.includes('fps'))?.value ?? '13.8 fps';
	const carsPerMin = traffic.find((s) => s.value.includes('/ min'))?.value ?? '47 / min';
	const byHand = traffic.find((s) => s.label === 'Hand count')?.value ?? '58 / min';

	// The pace changed in August: repos created before it vs from it onwards.
	const beforeAug = data.monthly
		.filter((m) => m.month < '2026-08')
		.reduce((sum, m) => sum + m.created, 0);
	const fromAug = totals.reposCreated - beforeAug;

	const gh = (repo) => `https://github.com/nickbrett1/${repo}`;
	const ext = (href) => !href.startsWith('/');

	// The year as a story, not a catalogue: how the 10x happened, the environment
	// that made it possible, and what that environment let me build.
	//   green  · the year, the hardware turn, the close
	//   sky    · the agent fleet and the deployment environment
	//   amber  · the shared state, the factory, operating the fleet
	//   rose   · the camera pipeline and Rust
	//   violet · the sensors and the text pipelines
	const cards = [
		{
			kicker: 'A year in review',
			big: String(data.year),
			line: 'How the year worked: a step change in what got built, a wider spread of projects than ever, and the agent-driven tooling that made it all possible.',
			color: '#34d399'
		},
		{
			kicker: 'The 10x year',
			big: '10x',
			word: true,
			line: `From ${beforeAug} public repos started in the first seven months to ${fromAug} in the last five — ten times as many, in half the time, ${totals.reposCreated} in all. The number is not the point; the step change in August is, and it has not gone back.`,
			links: [{ href: '/2026/all', label: 'All the numbers' }],
			color: '#34d399'
		},
		{
			kicker: 'The deploy tooling',
			big: '1 / 70 min',
			word: true,
			line: 'A main-branch Buildkite build every 70 minutes since 11 September, when the first pipeline went live — 2,157 in 105 days, about 20 a day, out of 3,356 builds across 43 pipelines. The commits came faster too: 7,600 on public repos, ~30 a day since September vs ~10 a day in January–May. Every merge deploys itself — the gain is how much ships without tending servers.',
			links: [{ href: '/projects/agent-dev-architecture', label: 'See the architecture' }],
			color: '#38bdf8'
		},
		{
			kicker: 'The agent fleet',
			big: String(totals.agents),
			line: 'How the 10x was done: goose agents speaking A2A — one per devcontainer (not a swarm per project), four on the hosts, one app agent, all behind one proxy on the tailnet. A devcontainer brings up its own agent; a restart reclaims its seat instead of adding a second.',
			links: [
				{ href: gh('a2a-goose'), label: 'How the fleet is wired' },
				{ href: '/projects/agent-dev-architecture', label: 'See the architecture' }
			],
			color: '#38bdf8'
		},
		{
			kicker: 'The tool & model fabric',
			big: '400',
			line: 'MCPHub groups ~400 MCP tools from 30 servers into domain groups — core, dev, data, media, ops, design, llm-cost and an all union — behind one endpoint. LiteLLM routes every model call: DeepSeek chat, Cohere embeddings, the agent registry. OpenWebUI’s tool search embeds the deferred specs, so a model asks for the right tool instead of carrying every schema.',
			links: [{ href: '/projects/agent-dev-architecture', label: 'See the architecture' }],
			color: '#38bdf8'
		},
		{
			kicker: 'The shared state',
			big: String(totals.notes),
			line: `${totals.notes} notes in one Obsidian vault, behind notes-mcp's nine tools: one tree — projects, infra, decisions, inbox — with the path derived from project + type, so a work order outlives a timed-out call. LiveSync replicates it to the Mac and the phone: the notes the agents write are the notes I read. The memory and protocol plane of the whole setup.`,
			links: [{ href: gh('notes-mcp'), label: 'See the code' }],
			color: '#fbbf24'
		},
		{
			kicker: 'Operating the fleet',
			big: '26',
			line: 'devopen: one HTTP call from an iPhone clones the repo, builds its devcontainer and opens VS Code — its goose agent boots and registers with LiteLLM automatically. devreap closes the idle ones. 26 dev containers behind one switchboard.',
			links: [
				{ href: gh('devopen'), label: 'devopen' },
				{ href: gh('devreap'), label: 'devreap' }
			],
			color: '#fbbf24'
		},
		{
			kicker: 'The enabler',
			big: '37',
			line: `genproj's catalog exposes 37 capabilities across 12 categories — devcontainers for Node, Python, Java, Rust and shell; frameworks from SvelteKit to Dagster and Pydantic AI; Buildkite or CircleCI; Cloudflare, GCP or container deploys; secrets, linting, monitoring, MicroPython, Xcode. Pick a few and it writes the whole repo — files, devcontainer, CI, Doppler secrets and a dev agent of its own — then goose recipes drive it through design, plan and execute. ${totals.genprojGenerated} of the ${totals.reposCreated} came out of it.`,
			links: [
				{ href: gh('genproj'), label: 'See the code' },
				{ href: '/projects/genproj', label: 'Read the post' }
			],
			color: '#fbbf24'
		},
		{
			kicker: 'Hardware projects',
			big: '3',
			line: 'The spread went beyond code: the same setup made three things that leave the screen cheap to try — a 4K camera in the window, a webcam over the workbench, a card reader on an iPad.',
			color: '#34d399'
		},
		{
			kicker: 'The camera',
			big: '4K',
			word: true,
			line: 'brio-camera: a Logitech Brio on the windowsill, streamed at 4K. The point is to capture traffic movement continuously, so there is a clean history to train a model on — one that learns what normal looks like on this road and predicts what comes next. The "keeps restarting" alarm turned out to be hd↔4k switching, so restarts and switches are counted apart now.',
			links: [{ href: gh('brio-camera'), label: 'See the code' }],
			color: '#fb7185'
		},
		{
			kicker: 'The recorder',
			big: '90 days',
			word: true,
			line: 'traffic-capture keeps the stream: 4K MJPEG, road-band crop, 5 fps, a guard against the camera slipping and a 90-day prune. The windowsill has a memory now — weeks of movement to learn from.',
			links: [{ href: gh('traffic-capture'), label: 'See the code' }],
			color: '#fb7185'
		},
		{
			kicker: 'Cars counted per minute',
			big: carsPerMin.replace(' / min', ''),
			line: `Against ${byHand} by hand — ${accuracy} accuracy at ${fps}, on a CPU. Then a Mamba model learns what normal looks like, so the day the road changes, the pipeline knows.`,
			links: [{ href: gh('traffic-capture'), label: 'How it was counted' }],
			color: '#fb7185'
		},
		{
			kicker: 'New sensors',
			big: '6',
			line: 'desk-camera-mcp: a webcam clamped over the workbench, behind six MCP tools, so an agent can look at — and remember — the board it is wiring. Agents wrote code all year; this gave them eyes on the bench.',
			links: [{ href: gh('desk-camera-mcp'), label: 'See the code' }],
			color: '#a78bfa'
		},
		{
			kicker: 'The toddler POS',
			big: '3',
			line: 'stripe-toddler: a Swift iPad point-of-sale for a three-year-old — Stripe Terminal M2, barcode scanner, App Attest. Hardware again — and a tour of Stripe.',
			links: [{ href: '/projects/stripe-toddler', label: 'Read the post' }],
			color: '#34d399'
		},
		{
			kicker: 'New languages',
			big: '2',
			line: 'Two Rust repos this year: the A2A node agent and the market-data replay engine. It is the language for agent-driven code: the type checker and the memory model catch at compile time what a reviewer would otherwise have to. Before 2026 every repo was JavaScript or shell.',
			links: [
				{ href: gh('replay-feed'), label: 'replay-feed' },
				{ href: gh('a2a-goose'), label: 'a2a-goose' }
			],
			color: '#fb7185'
		},
		{
			kicker: 'Unstructured data',
			big: '1,691',
			line: 'Ten years of Stratechery emails mirrored as raw MIME, then made searchable: full text, plus company and person facets over 47 tracked entities. The first pipeline that starts from a pile of text instead of an API.',
			links: [
				{ href: gh('stratechery-archive'), label: 'stratechery-archive' },
				{ href: gh('stratechery-search'), label: 'stratechery-search' }
			],
			color: '#a78bfa'
		},
		{
			kicker: 'The catalogue',
			big: 'game-catalog',
			word: true,
			line: 'The same idea, pointed at receipts: PSN mail and retailer receipts become a PlayStation catalogue, enriched from IGDB, orchestrated with Dagster. Email to facts, in a container on the NAS.',
			links: [{ href: gh('game-catalog'), label: 'See the code' }],
			color: '#a78bfa'
		},
		{
			kicker: 'The $44 surprise',
			big: '$44',
			line: 'An autonomous assistant ran up a bill in minutes. The cost loop is measured now: Phoenix traces, deepseek-balance reconciles spend against the balance, flags context bloat from too many tool specs and answers agents over MCP — so the next one is seen early.',
			links: [
				{ href: '/projects/agent-charges-surprise', label: 'Read the post' },
				{ href: gh('deepseek-balance'), label: 'deepseek-balance' }
			],
			color: '#a78bfa'
		},
		{
			kicker: 'See you in 2027',
			big: '2027',
			line: `${carsPerMin.replace(' / min', '')} cars a minute, counted from a windowsill. The point of 2026 was to make next year's projects cheap to try — so in 2027, keep building. Everything, as a list, is at /2026/all.`,
			links: [
				{ href: '/2026', label: 'Open the deck' },
				{ href: '/2026/all', label: 'All the numbers' }
			],
			color: '#34d399'
		}
	];

	const last = cards.length - 1;

	let index = $state(0);
	let enhanced = $state(false);

	function go(i) {
		index = Math.min(last, Math.max(0, i));
	}

	onMount(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		// without JS (or with reduced motion) the cards are a plain stacked list
		enhanced = !mq.matches;

		const onKey = (e) => {
			if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
				e.preventDefault();
				go(index + 1);
			} else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
				e.preventDefault();
				go(index - 1);
			} else if (e.key === 'Home') {
				go(0);
			} else if (e.key === 'End') {
				go(last);
			}
		};
		window.addEventListener('keydown', onKey);

		let startX = 0;
		const onStart = (e) => {
			startX = e.touches[0].clientX;
		};
		const onEnd = (e) => {
			const dx = e.changedTouches[0].clientX - startX;
			if (Math.abs(dx) > 60) go(index + (dx < 0 ? 1 : -1));
		};
		window.addEventListener('touchstart', onStart, { passive: true });
		window.addEventListener('touchend', onEnd, { passive: true });

		return () => {
			window.removeEventListener('keydown', onKey);
			window.removeEventListener('touchstart', onStart);
			window.removeEventListener('touchend', onEnd);
		};
	});
</script>

<svelte:head>
	<title>2026 — swipe the year</title>
	<meta
		name="description"
		content="Swipe through 2026: 46 public repos, a fleet of 31 dev agents, a deploy every 70 minutes, and a wider spread of projects than ever."
	/>
</svelte:head>

<Header />

<main class="deck" class:enhanced>
	<div class="stage">
		{#each cards as c, i}
			<section class="card" class:active={index === i} style="--c:{c.color}">
				<p class="kicker rise" style="--d:0ms">{c.kicker}</p>
				<p class="big rise" class:word={c.word} style="--d:60ms">{c.big}</p>
				<p class="line rise" style="--d:180ms">{c.line}</p>
				{#if c.links}
					<p class="links rise" style="--d:280ms">
						{#each c.links as l}
							<a
								class="text-c"
								href={l.href}
								target={ext(l.href) ? '_blank' : undefined}
								rel={ext(l.href) ? 'noreferrer' : undefined}
							>
								{l.label}
							</a>
						{/each}
					</p>
				{/if}
			</section>
		{/each}
	</div>

	{#if enhanced}
		<div class="controls">
			<div class="rail" style="--c:{cards[index].color}">
				{#each cards as card, i}
					<span class="seg" class:done={i < index} class:now={i === index}></span>
				{/each}
			</div>
			<div class="row">
				<button class="ctl" onclick={() => go(index - 1)} disabled={index === 0}>←</button>
				<button class="ctl" onclick={() => go(index + 1)} disabled={index === last}>→</button>
				<span class="count">{index + 1} / {cards.length}</span>
				<a class="ctl" href="/2026">Full deck</a>
				<a class="ctl" href="/2026/all">All the numbers</a>
			</div>
		</div>

		<Fireworks show={index === last} />
	{/if}
</main>

<Footer />

<style>
	.deck {
		min-height: 80vh;
		overflow: hidden;
		background: radial-gradient(circle at 50% 0%, #17251f 0%, #09090b 60%);
		color: white;
	}
	.stage {
		position: relative;
		min-height: 80vh;
	}
	.card {
		position: absolute;
		inset: 0;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		padding: 2rem 1.25rem;
		text-align: center;
		opacity: 0;
		visibility: hidden;
		transition: opacity 0.45s ease;
	}
	.card.active {
		opacity: 1;
		visibility: visible;
	}
	.card::before {
		content: '';
		position: absolute;
		inset: 12% 18%;
		z-index: -1;
		border-radius: 999px;
		background: radial-gradient(circle, var(--c, #34d399), transparent 70%);
		opacity: 0.22;
		filter: blur(30px);
	}
	.deck:not(.enhanced) .stage {
		display: grid;
		gap: 3rem;
		padding: 2rem 0;
	}
	.deck:not(.enhanced) .card {
		position: relative;
		inset: auto;
		opacity: 1;
		visibility: visible;
	}
	.kicker {
		margin: 0;
		font-size: 0.8rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--c, #34d399);
	}
	.big {
		/* A 0.9 line-height leaves the descenders sticking out below the content
		   box, and background-clip: text only paints inside the padding box — so
		   the g and j in "genproj" lose their tails. Pad the box out to cover the
		   overhang and pull it back with negative margins to keep the layout. */
		margin: 0 -0.06em -0.18em;
		padding: 0 0.06em 0.18em;
		font-weight: 800;
		font-size: clamp(4rem, 20vw, 13rem);
		line-height: 0.9;
		letter-spacing: -0.05em;
		background: linear-gradient(100deg, var(--c, #34d399), #fff 50%, var(--c, #34d399));
		background-size: 200% 100%;
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
		animation: shine 4s linear infinite;
	}
	.word {
		font-size: clamp(2.6rem, 10vw, 7rem);
		letter-spacing: -0.03em;
	}
	.line {
		margin: 0;
		max-width: 34rem;
		font-size: clamp(1.05rem, 2.2vw, 1.5rem);
		color: #e4e4e7;
	}
	.links {
		margin: 0.75rem 0 0;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.25rem 1.25rem;
	}
	.card a {
		font-weight: 600;
		text-decoration: underline;
	}
	.card a.text-c {
		color: var(--c, #34d399);
	}
	.deck.enhanced .rise {
		opacity: 0;
	}
	.deck.enhanced .card.active .rise {
		animation: rise 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both;
		animation-delay: var(--d, 0ms);
	}
	.controls {
		position: relative;
		z-index: 10;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1rem 1.25rem 2rem;
	}
	.rail {
		display: flex;
		gap: 0.35rem;
	}
	.seg {
		flex: 1;
		height: 0.25rem;
		border-radius: 999px;
		background: #3f3f46;
	}
	.seg.done {
		background: #a1a1aa;
	}
	.seg.now {
		background: var(--c, #34d399);
	}
	.row {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
	}
	.ctl {
		padding: 0.35rem 0.8rem;
		border: 1px solid #52525b;
		border-radius: 999px;
		background: #18181b;
		color: white;
		font-size: 0.9rem;
		text-decoration: none;
	}
	.ctl:disabled {
		opacity: 0.35;
	}
	.count {
		font-variant-numeric: tabular-nums;
		font-size: 0.9rem;
		color: #a1a1aa;
	}
	@keyframes shine {
		to {
			background-position: 200% 0;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(20px) scale(0.97);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.big {
			animation: none;
		}
	}
</style>
