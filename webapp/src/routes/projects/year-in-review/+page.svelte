<script>
	import { onMount } from 'svelte';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Fireworks from '$lib/components/Fireworks.svelte';
	import data from '$lib/data/2026.json';

	// Every number comes from 2026.json — the same file the full dashboard at /2026 reads.
	const totals = data.totals;
	const busiestMonth = Math.max(...data.monthly.map((m) => m.created));
	const traffic = data.traffic.steps;
	const accuracy = traffic.find((s) => s.value.includes('%'))?.value ?? '81%';
	const fps = traffic.find((s) => s.value.includes('fps'))?.value ?? '13.8 fps';
	const carsPerMin = traffic.find((s) => s.value.includes('/ min'))?.value ?? '47 / min';
	const byHand = traffic.find((s) => s.label === 'Hand count')?.value ?? '58 / min';

	// The year, grouped by cluster — one colour per cluster.
	//   green  · the year, and the crowd-pleasers
	//   amber  · the factory and the dev tooling
	//   sky    · the agent fleet and the machines
	//   rose   · the camera pipeline
	//   violet · data, reading, precision and self-measurement
	// Repos left off the cards: gaggle (abandoned), agy-telemetry, goose-recipes,
	// parquet-peek, miniflux-feed-dedup, ui-shadcn-smoke, netwatch-dash, data-scout,
	// dagster-tutorial.
	const cards = [
		{
			kicker: 'A year in review',
			big: String(data.year),
			line: `${totals.reposCreated} public repos. ${totals.agents} agents. Two machines, one camera. Swipe.`,
			color: '#34d399'
		},
		{
			kicker: 'Public repositories created',
			big: String(totals.reposCreated),
			line: 'Twenty-eight of them came out of one generator.',
			color: '#34d399'
		},
		{
			kicker: 'Repos created in one month',
			big: String(busiestMonth),
			line: 'August and September tied at eleven. October added nine.',
			color: '#34d399'
		},
		{
			kicker: 'Generated with genproj',
			big: String(totals.genprojGenerated),
			line: 'One capability catalog, twenty-eight repositories.',
			color: '#fbbf24'
		},
		{
			kicker: 'The factory',
			big: 'genproj',
			word: true,
			line: 'Capability catalog to working repo: files, devcontainer, CI, secrets wiring.',
			href: '/projects/genproj',
			link: 'Read the post',
			color: '#fbbf24'
		},
		{
			kicker: 'The design system',
			big: '3',
			line: 'ui-registry publishes @nb/theme, @nb/ui and @nb/blocks as a shadcn registry.',
			href: 'https://github.com/nickbrett1/ui-registry',
			link: 'See the registry',
			color: '#fbbf24'
		},
		{
			kicker: 'Remote devcontainers',
			big: 'devopen',
			word: true,
			line: 'One HTTP call clones, builds and opens a devcontainer. devreap shuts down the idle ones.',
			href: 'https://github.com/nickbrett1/devopen',
			link: 'See the code',
			color: '#fbbf24'
		},
		{
			kicker: 'Agents on one proxy',
			big: String(totals.agents),
			line: `${data.fleet.hosts.length} host goose, ${data.fleet.containerCount} containers, ${data.fleet.app.length} app agent.`,
			color: '#38bdf8'
		},
		{
			kicker: 'The agents',
			big: 'a2a-goose',
			word: true,
			line: 'One process per host. The working directory is the namespace; skills come from goose recipes.',
			href: 'https://github.com/nickbrett1/a2a-goose',
			link: 'See the code',
			color: '#38bdf8'
		},
		{
			kicker: 'Mission control',
			big: 'roost',
			word: true,
			line: 'Agents dial out over one WebSocket. The hub is a router, not a store. Commands still to come.',
			href: 'https://github.com/nickbrett1/roost',
			link: 'See the code',
			color: '#38bdf8'
		},
		{
			kicker: 'MCP servers shipped',
			big: '7',
			line: 'nas-port, nas-reach, dagu, circleci, vikunja, notes and desk-camera — all seven in one year.',
			color: '#38bdf8'
		},
		{
			kicker: 'Machines that mattered',
			big: String(totals.machines),
			line: 'ryzen runs the plane; tiny streams one 4K camera. Decided 13 Oct and 7 Dec.',
			color: '#38bdf8'
		},
		{
			kicker: 'The camera',
			big: 'brio-camera',
			word: true,
			line: 'ustreamer on tiny. The “keeps restarting” alarm was really hd↔4k switching — restarts and switches are now counted apart.',
			href: 'https://github.com/nickbrett1/brio-camera',
			link: 'See the code',
			color: '#fb7185'
		},
		{
			kicker: 'The recorder',
			big: 'traffic-capture',
			word: true,
			line: '4K MJPEG off the windowsill: road-band crop, 5 fps, camera-position guard, 90-day prune.',
			href: 'https://github.com/nickbrett1/traffic-capture',
			link: 'See the code',
			color: '#fb7185'
		},
		{
			kicker: 'Cars counted per minute',
			big: carsPerMin.replace(' / min', ''),
			line: `${carsPerMin} by the detector. ${byHand} by hand.`,
			color: '#fb7185'
		},
		{
			kicker: 'Detector accuracy',
			big: accuracy,
			line: `YOLOv8s, CPU only, at 4K. ${fps}, 2.7× headroom.`,
			color: '#fb7185'
		},
		{
			kicker: 'The desk camera',
			big: 'desk-camera-mcp',
			word: true,
			line: 'FastMCP on the Mac Studio, six tools, a 2000-frame cap, and no bearer token — the tailnet is the control.',
			href: 'https://github.com/nickbrett1/desk-camera-mcp',
			link: 'See the code',
			color: '#fb7185'
		},
		{
			kicker: 'The library',
			big: 'reader',
			word: true,
			line: 'Ingests video-game books only: SQLite plus a LanceDB index, with a prune verb that rehearses first.',
			href: 'https://github.com/nickbrett1/reader',
			link: 'See the code',
			color: '#a78bfa'
		},
		{
			kicker: 'The bookshelf',
			big: 'gallery',
			word: true,
			line: 'Serving surface for reader: opens its data dir read-only. Hybrid vector + BM25 search, concept pages, a plate wall.',
			href: 'https://github.com/nickbrett1/gallery',
			link: 'See the code',
			color: '#a78bfa'
		},
		{
			kicker: 'The catalogue',
			big: 'game-catalog',
			word: true,
			line: 'Email to facts: the PlayStation catalogue from PSN and retailer receipts, enriched with IGDB. Dagster orchestration.',
			href: 'https://github.com/nickbrett1/game-catalog',
			link: 'See the code',
			color: '#a78bfa'
		},
		{
			kicker: 'Stratechery, searchable',
			big: '2',
			line: 'stratechery-archive stores the issues; stratechery-search makes them findable.',
			color: '#a78bfa'
		},
		{
			kicker: 'Precision engineering',
			big: 'replay-feed',
			word: true,
			line: 'Rust market-data replay paced to a clock, so a feed handler cannot tell replay from live.',
			href: 'https://github.com/nickbrett1/replay-feed',
			link: 'See the code',
			color: '#a78bfa'
		},
		{
			kicker: 'The $44 surprise',
			big: '$44',
			line: 'An autonomous assistant ran up a bill in minutes. deepseek-balance exists so the next one is seen early.',
			href: '/projects/agent-charges-surprise',
			link: 'Read the post',
			color: '#a78bfa'
		},
		{
			kicker: 'Self-measurement',
			big: '3',
			line: 'deepseek-balance for spend, github-stats for weekly diffs, circleci-stats for credits.',
			color: '#a78bfa'
		},
		{
			kicker: 'The crowd-pleaser',
			big: 'stripe-toddler',
			word: true,
			line: 'Swift iPad POS for a three-year-old: Stripe Terminal M2, barcode scanner, App Attest.',
			href: '/projects/stripe-toddler',
			link: 'Read the post',
			color: '#34d399'
		},
		{
			kicker: 'The first swing',
			big: 'agent-swarm',
			word: true,
			line: 'Cloudflare Workers AI, Browser Rendering and the Agents SDK, driving autonomous e-commerce agents.',
			href: '/projects/agent-swarm',
			link: 'Read the post',
			color: '#34d399'
		},
		{
			kicker: 'Notes in the vault',
			big: String(totals.notes),
			line: 'notes-mcp serves nine tools and the filing convention.',
			color: '#a78bfa'
		},
		{
			kicker: 'Project posts shipped',
			big: String(data.posts.length),
			line: 'From a toddler POS to a market-data replay.',
			color: '#fbbf24'
		},
		{
			kicker: 'See you in 2027',
			big: '2027',
			line: 'The whole dashboard lives at /2026. Everything, as a list, is at /2026/all.',
			href: '/2026/all',
			link: 'All the numbers',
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
		content="Swipe through 2026: 46 public repos, 28 made by genproj, 31 agents, 2 machines and a camera on the West Side Highway."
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
				{#if c.href}
					<a class="text-c rise" style="--d:280ms" href={c.href} target="_blank" rel="noreferrer"
						>{c.link}</a
					>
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
		margin: 0;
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
	.card a {
		margin-top: 0.75rem;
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
