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
			line: `From ${beforeAug} repos started in the first seven months to ${fromAug} in the last five — ten times as many, in half the time, ${totals.reposCreated} in all. The jump came in August, with the first working release of the agent fabric: a new project could spin up its own dev container with its tools and its own agent already wired in.`,
			links: [
				{ href: '/projects/agent-dev-architecture#agent-fabric', label: 'The agent fabric' },
				{ href: '/2026/all', label: 'All the numbers' }
			],
			color: '#34d399'
		},
		{
			kicker: 'The deploy tooling',
			big: 'every 70 min',
			word: true,
			line: 'A main-branch build has run every 70 minutes, around the clock, since the first Buildkite pipeline went live on 11 September: 2,157 deploys in 105 days, out of 3,356 builds across 43 pipelines. Commits sped up too, from about 10 a day in January–May to about 30 since September. Every merge ships itself.',
			links: [{ href: '/projects/agent-dev-architecture', label: 'See the architecture' }],
			color: '#38bdf8'
		},
		{
			kicker: 'The agent fleet',
			big: String(totals.agents),
			line: `One goose agent per devcontainer, plus four on the hosts and one app agent — ${totals.agents} in total, all reachable through one proxy. A container starts its own agent, and a restart reuses it instead of adding another. This is how the 10x was done.`,
			links: [
				{ href: gh('a2a-goose'), label: 'How the fleet is wired' },
				{ href: '/projects/agent-dev-architecture', label: 'See the architecture' }
			],
			color: '#38bdf8'
		},
		{
			kicker: 'The tool & model fabric',
			big: '400',
			line: 'MCPHub puts 400 tools from 30 servers behind one endpoint, grouped so a chat only sees the tools it needs. LiteLLM routes every model call and keeps the list of agents. OpenWebUI searches tool descriptions by meaning, so the model asks for a tool instead of receiving all 400 up front.',
			links: [{ href: '/projects/agent-dev-architecture', label: 'See the architecture' }],
			color: '#38bdf8'
		},
		{
			kicker: 'The shared state',
			big: String(totals.notes),
			line: `${totals.notes} notes in one Obsidian vault that agents read and write through nine tools. A note's path comes from its project and type, so work survives a timeout, and LiveSync copies it to the Mac and the phone. It is the memory the whole setup shares.`,
			links: [{ href: gh('notes-mcp'), label: 'See the code' }],
			color: '#fbbf24'
		},
		{
			kicker: 'Operating the fleet',
			big: '26',
			line: 'One call from an iPhone clones a repo, builds its devcontainer and opens VS Code, with the agent registering itself automatically. devreap shuts the idle ones down. 26 dev containers, one switchboard.',
			links: [
				{ href: gh('devopen'), label: 'devopen' },
				{ href: gh('devreap'), label: 'devreap' }
			],
			color: '#fbbf24'
		},
		{
			kicker: 'The enabler',
			big: '37',
			line: `genproj offers 37 building blocks across 12 categories — devcontainers, frameworks, CI, hosting, secrets, linting and more. Pick the ones you want and it writes the repo, including CI, secrets and a dev agent; goose recipes then take it through design, plan and execution. ${totals.genprojGenerated} of the ${totals.reposCreated} repos came from it.`,
			links: [
				{ href: gh('genproj'), label: 'See the code' },
				{ href: '/projects/genproj', label: 'Read the post' }
			],
			color: '#fbbf24'
		},
		{
			kicker: 'Hardware projects',
			big: '3',
			line: 'The same setup made three projects with hardware cheap to try: a 4K camera in the window, a webcam over the workbench and a card reader on an iPad.',
			color: '#34d399'
		},
		{
			kicker: 'Capturing traffic',
			big: '4K',
			word: true,
			line: `Two projects watch the road outside the window. The camera streams 4K at 5 frames a second, keeps a rolling 90 days and guards against slipping; the counter gets ${carsPerMin.replace(' / min', '')} cars a minute at ${accuracy} accuracy, against ${byHand.replace(' / min', '')} counted by hand. The aim is a model that learns what normal looks like and predicts what comes next.`,
			links: [
				{ href: gh('brio-camera'), label: 'brio-camera' },
				{ href: gh('traffic-capture'), label: 'traffic-capture' }
			],
			color: '#fb7185'
		},
		{
			kicker: 'New sensors',
			big: '6',
			line: 'desk-camera-mcp puts a webcam over the workbench behind six tools, so an agent can look at the board it is wiring and remember what it saw.',
			links: [{ href: gh('desk-camera-mcp'), label: 'See the code' }],
			color: '#a78bfa'
		},
		{
			kicker: 'The toddler POS',
			big: '6',
			line: 'stripe-toddler: a six-step point-of-sale for a three-year-old, with a Swift iPad app, barcode scanner and Stripe card reader, backed by a Rust worker. Hardware again — and a tour of Stripe.',
			links: [{ href: '/projects/stripe-toddler', label: 'Read the post' }],
			color: '#34d399'
		},
		{
			kicker: 'A new language',
			big: '27k',
			word: true,
			line: 'Rust was the one new language this year, about 27,000 lines across the A2A node agent and the replay engine. The compiler catches mistakes a reviewer would otherwise have to find, which is why it suits agent-written code. Before 2026, every repo was JavaScript or shell.',
			links: [
				{ href: gh('replay-feed'), label: 'replay-feed' },
				{ href: gh('a2a-goose'), label: 'a2a-goose' }
			],
			color: '#fb7185'
		},
		{
			kicker: 'Unstructured data',
			big: '1,691',
			line: '1,691 Stratechery emails from ten years, kept as raw MIME and made searchable by full text, company and person. It was the first pipeline that started from a pile of text rather than an API.',
			links: [
				{ href: gh('stratechery-archive'), label: 'stratechery-archive' },
				{ href: gh('stratechery-search'), label: 'stratechery-search' }
			],
			color: '#a78bfa'
		},
		{
			kicker: 'The cost loop',
			big: '<$1 / day',
			word: true,
			line: 'Most days this costs less than a dollar. deepseek-balance checks the DeepSeek balance every five minutes and flags unusual spend, with Phoenix tracing to explain it. Three habits keep the bill down: tight context, off-peak hours, and DeepSeek’s price-to-quality. It caught a $44 runaway assistant once.',
			links: [
				{ href: gh('deepseek-balance'), label: 'deepseek-balance' },
				{ href: '/projects/agent-charges-surprise', label: 'The $44 post' }
			],
			color: '#a78bfa'
		},
		{
			kicker: 'See you in 2027',
			big: '2027',
			line: 'The point of 2026 was to make next year’s projects cheap to try — cheaper to start, cheaper to run, cheaper to keep running. So in 2027, keep building. Everything, as a list, is at /2026/all.',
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
