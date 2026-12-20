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

	const gh = (repo) => `https://github.com/nickbrett1/${repo}`;

	// Written for someone who was not there: no inside numbers, and every big
	// claim links to the repo or the post it came from.
	//   green  · the year, and the crowd-pleasers
	//   amber  · the factory
	//   sky    · the agent fleet
	//   rose   · the camera pipeline
	//   violet · data, precision and the bill
	const cards = [
		{
			kicker: 'A year in review',
			big: String(data.year),
			line: `${totals.reposCreated} public repos. ${totals.agents} agents. One camera pointed at the West Side Highway.`,
			color: '#34d399'
		},
		{
			kicker: 'Public repositories created',
			big: String(totals.reposCreated),
			line: `${totals.genprojGenerated} of them came out of a single generator.`,
			href: '/2026/all',
			link: 'All the numbers',
			color: '#34d399'
		},
		{
			kicker: 'The factory',
			big: 'genproj',
			word: true,
			line: 'One capability catalog writes a whole repo: files, devcontainer, CI and secrets wiring.',
			href: gh('genproj'),
			link: 'See the code',
			color: '#fbbf24'
		},
		{
			kicker: 'The agent fleet',
			big: String(totals.agents),
			line: 'Four host geese, 26 container agents and one app agent — all on a single tailnet.',
			color: '#38bdf8'
		},
		{
			kicker: 'The agents',
			big: 'a2a-goose',
			word: true,
			line: 'One process per host. The working directory is the namespace; skills come from goose recipes.',
			href: gh('a2a-goose'),
			link: 'See the code',
			color: '#38bdf8'
		},
		{
			kicker: 'Mission control',
			big: 'roost',
			word: true,
			line: 'A dashboard for the fleet: one page to watch every agent. Each agent dials out over a single WebSocket, so the hub only routes. Commands still to come.',
			href: gh('roost'),
			link: 'See the code',
			color: '#38bdf8'
		},
		{
			kicker: 'The camera',
			big: 'brio-camera',
			word: true,
			line: 'ustreamer on a tiny PC. The \u201ckeeps restarting\u201d alarm was really hd\u21944k switching — restarts and switches are counted apart now.',
			href: gh('brio-camera'),
			link: 'See the code',
			color: '#fb7185'
		},
		{
			kicker: 'The recorder',
			big: 'traffic-capture',
			word: true,
			line: '4K MJPEG off the windowsill: road-band crop, 5 fps, a camera-position guard and a 90-day prune.',
			href: gh('traffic-capture'),
			link: 'See the code',
			color: '#fb7185'
		},
		{
			kicker: 'Cars counted per minute',
			big: carsPerMin.replace(' / min', ''),
			line: `By the detector, against ${byHand} by hand — ${accuracy} accuracy at ${fps} on a CPU.`,
			href: gh('traffic-capture'),
			link: 'How it was counted',
			color: '#fb7185'
		},
		{
			kicker: 'The desk camera',
			big: 'desk-camera-mcp',
			word: true,
			line: 'Six tools on the Mac Studio, a 2,000-frame cap, and no bearer token — the tailnet is the control.',
			href: gh('desk-camera-mcp'),
			link: 'See the code',
			color: '#fb7185'
		},
		{
			kicker: 'The library',
			big: 'reader',
			word: true,
			line: 'Ingests video-game books into SQLite plus a LanceDB index. gallery is the search surface: hybrid vector and BM25.',
			href: gh('reader'),
			link: 'See the code',
			color: '#a78bfa'
		},
		{
			kicker: 'The catalogue',
			big: 'game-catalog',
			word: true,
			line: 'Email to facts: a PlayStation catalogue from PSN and receipts, enriched with IGDB.',
			href: gh('game-catalog'),
			link: 'See the code',
			color: '#a78bfa'
		},
		{
			kicker: 'Precision engineering',
			big: 'replay-feed',
			word: true,
			line: 'Rust market-data replay paced to a clock, so a feed handler cannot tell replay from live.',
			href: gh('replay-feed'),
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
			kicker: 'The crowd-pleaser',
			big: 'stripe-toddler',
			word: true,
			line: 'Swift iPad point-of-sale for a three-year-old: Stripe Terminal M2, barcode scanner, App Attest.',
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
			kicker: 'See you in 2027',
			big: '2027',
			line: 'The whole dashboard lives at /2026. Everything, as a list, is at /2026/all.',
			href: '/2026',
			link: 'Open the deck',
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
		content="Swipe through 2026: 46 public repos, 31 agents, one camera on the West Side Highway."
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
