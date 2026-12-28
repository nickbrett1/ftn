<script>
	import { onMount } from 'svelte';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Fireworks from '$lib/components/Fireworks.svelte';
	import data from '$lib/data/2026.json';

	// Every number comes from 2026.json.
	const totals = data.totals;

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
			line: 'The short version of 2026: a tenfold jump in new side projects, the agent tooling and fleet that made that pace possible, and the range of things it was used to build.',
			color: '#34d399'
		},
		{
			kicker: 'The 10x year',
			big: '10x',
			word: true,
			line: `From ${beforeAug} repos started in the first seven months to ${fromAug} in the last five — ten times as many in less time — ${totals.reposCreated} in all.`,
			items: [
				{ label: 'January–July', text: `${beforeAug} repos started in seven months` },
				{ label: 'August–December', text: `${fromAug} repos started in five months` }
			],
			outro:
				'The jump came in August, with the first working release of my agent fabric: a new project could spin up its own dev container with its tools and its own agent already wired in.',
			links: [{ href: '/projects/agent-dev-architecture', label: 'The architecture' }],
			color: '#34d399'
		},
		{
			kicker: 'The deploy tooling',
			big: 'every 70 min',
			word: true,
			line: 'On average, a main-branch build has run every 70 minutes, around the clock, since the first Buildkite pipeline went live on 11 September. Every merge ships itself.',
			items: [
				{
					label: '2,157 main-branch deploys',
					text: 'in 105 days since 11 September'
				},
				{
					label: '3,356 builds',
					text: 'across 43 pipelines'
				},
				{
					label: '10 → 30 commits a day',
					text: 'about 10 a day in January–May, about 30 since September'
				}
			],
			links: [
				{ href: 'https://buildkite.com/', label: 'Buildkite' },
				{ href: '/projects/agent-dev-architecture#control-loops', label: 'How it runs' }
			],
			color: '#38bdf8'
		},
		{
			kicker: 'The agent fleet',
			big: '3',
			line: `${totals.agents} agents, in three deliberately different classes:`,
			items: [
				{
					label: 'Project agent',
					text: 'lives in each repo’s sandboxed dev container, with the code, tests and tools'
				},
				{
					label: 'Host agent',
					text: 'lives on each home server, for deploys and machine management'
				},
				{
					label: 'Workflow agent',
					text: 'started by hand for a job, like data-sourcing-agent and data-download to go and find a dataset'
				}
			],
			links: [{ href: '/projects/agent-dev-architecture', label: 'See the architecture' }],
			color: '#38bdf8'
		},
		{
			kicker: 'The tool & model fabric',
			big: '400',
			line: 'Three pieces sit between the model and the work:',
			items: [
				{
					label: 'MCPHub',
					text: '400 tools from 30 servers behind one endpoint, grouped into sets for common workflows (core, dev, data, ops and more) so a chat is handed only the groups I choose'
				},
				{
					label: 'LiteLLM',
					text: 'routes every model call and acts as the registry of available agents'
				},
				{
					label: 'OpenWebUI',
					text: 'searches tool descriptions by meaning, so the model asks for a tool rather than receiving all 400 up front'
				}
			],
			links: [
				{ href: 'https://github.com/samanhappy/mcphub', label: 'MCPHub' },
				{ href: 'https://github.com/BerriAI/litellm', label: 'LiteLLM' },
				{ href: 'https://openwebui.com/', label: 'OpenWebUI' },
				{ href: '/projects/agent-dev-architecture#control-loops', label: 'How it runs' }
			],
			color: '#38bdf8'
		},
		{
			kicker: 'The shared state',
			big: String(totals.notes),
			line: `${totals.notes} notes in one Obsidian vault that agents read and write through nine tools. Agents record work as they go, and a note's path comes from its project and type, so after a timeout the next run finds the note and picks up where it left off. LiveSync copies the vault to my desktop and phone so the notes are available offline. It is the memory the whole setup shares.`,
			links: [
				{ href: 'https://obsidian.md', label: 'Obsidian' },
				{ href: gh('notes-mcp'), label: 'See the code' }
			],
			color: '#fbbf24'
		},
		{
			kicker: 'The enabler',
			big: '37',
			line: 'genproj offers 37 building blocks across 12 categories — devcontainers, frameworks, CI, hosting, secrets, linting and more:',
			items: [
				{ label: 'Pick', text: 'the building blocks the project needs' },
				{
					label: 'Generate',
					text: 'it writes the repo, including CI, secrets and a dev agent'
				},
				{
					label: 'Run',
					text: 'goose recipes take it through design, plan and execution'
				}
			],
			outro: `${totals.genprojGenerated} of the ${totals.reposCreated} repos came from it.`,
			links: [
				{ href: gh('genproj'), label: 'See the code' },
				{ href: '/projects/genproj', label: 'Try the genproj demo' }
			],
			color: '#fbbf24'
		},
		{
			kicker: 'Operating the fleet',
			big: '2m 25s',
			word: true,
			line: 'Measured end to end: one call on my phone to a running project. genproj already wrote the container, tooling and agent, so there is no setup to do:',
			items: [
				{
					label: 'First build — 2m 25s',
					text: 'devopen clones the repo, builds the dev container and opens VS Code, with the agent registering itself'
				},
				{ label: 'Reopen — 4.6 s', text: 'a stopped container comes back' },
				{
					label: 'Shutdown — devreap',
					text: 'shuts idle ones down; 26 sit behind one switchboard'
				}
			],
			links: [
				{ href: gh('devopen'), label: 'devopen' },
				{ href: gh('devreap'), label: 'devreap' }
			],
			color: '#fbbf24'
		},
		{
			kicker: 'Hardware projects',
			big: '3',
			line: 'The same setup made three projects with hardware cheap to try:',
			items: [
				{
					label: 'Traffic camera',
					text: 'a 4K camera in the window, capturing traffic to train a prediction model'
				},
				{
					label: 'Soldering webcam',
					text: 'a webcam over the workbench so an agent can help with soldering'
				},
				{
					label: 'Toddler toy shop',
					text: 'a card reader on an iPad for a three-year-old’s shop'
				}
			],
			links: [{ href: '/projects/stripe-toddler', label: 'Read the toddler POS post' }],
			color: '#34d399'
		},
		{
			kicker: 'A new interface',
			big: '3',
			line: 'A camera, a microphone and a Stream Deck foot pedal pointed at the workbench add three new ways to work with the agent — hands on the board, the agent in the room:',
			items: [
				{
					label: 'Microphone',
					text: 'talk to an agent while soldering, through the same chat'
				},
				{
					label: 'Camera',
					text: 'the agent can see the circuit board I am working on; the camera is exposed as MCP tools an agent can call'
				},
				{
					label: 'Foot pedal',
					text: 'a Stream Deck pedal gives push-to-talk, so I can ask the agent for help with both hands busy at the bench'
				}
			],
			links: [
				{ href: 'https://www.elgato.com/us/en/p/stream-deck-pedal', label: 'Stream Deck Pedal' },
				{ href: gh('desk-camera-mcp'), label: 'See the code' }
			],
			color: '#a78bfa'
		},
		{
			kicker: 'A new language',
			big: '27k',
			word: true,
			line: 'Rust was the one new language this year, about 27,000 lines across the A2A node agent and the replay engine. Its compile-time checks are more comprehensive than in most other languages, giving agents a stronger way to validate their own work before it is reviewed. Before 2026 the code was mostly JavaScript, with some Python; Rust was new.',
			links: [
				{ href: gh('replay-feed'), label: 'replay-feed' },
				{ href: gh('a2a-goose'), label: 'a2a-goose' }
			],
			color: '#fb7185'
		},
		{
			kicker: 'Unstructured data',
			big: '1,691',
			line: '1,691 Stratechery emails from ten years, kept as raw MIME and turned into something searchable. The point was learning the techniques:',
			items: [
				{ label: 'BM25', text: 'keyword ranking' },
				{ label: 'Embeddings', text: 'vector search' },
				{ label: 'Facets', text: 'over companies and people' }
			],
			outro: 'The agent setup made new approaches quick to try.',
			links: [
				{ href: 'https://stratechery.com', label: 'stratechery.com' },
				{ href: gh('stratechery-archive'), label: 'stratechery-archive' },
				{ href: gh('stratechery-search'), label: 'stratechery-search' }
			],
			color: '#a78bfa'
		},
		{
			kicker: 'The cost loop',
			big: '<$1 / day',
			word: true,
			line: 'Most days this costs less than a dollar. After an autonomous assistant ran up $44 in minutes, I built the cost loop so it could not happen quietly again:',
			items: [
				{
					label: 'Monitor',
					text: 'deepseek-balance checks the DeepSeek balance every five minutes, flags unusual spend and uses Phoenix traces to explain it'
				},
				{
					label: 'Three habits',
					text: 'tight context, off-peak hours, and DeepSeek’s price-to-quality'
				}
			],
			links: [
				{ href: 'https://www.deepseek.com/', label: 'DeepSeek' },
				{ href: '/projects/agent-dev-architecture#control-loops', label: 'The control loops' },
				{ href: gh('deepseek-balance'), label: 'deepseek-balance' },
				{ href: '/projects/agent-charges-surprise', label: 'The $44 post' }
			],
			color: '#a78bfa'
		},
		{
			kicker: 'See you in 2027',
			big: '2027',
			line: '2026 left me with a platform that helped me build more, learn more and have more fun. Here’s to more of that in 2027.',
			color: '#34d399'
		}
	];

	const last = cards.length - 1;

	let index = $state(0);
	let enhanced = $state(false);

	function go(i) {
		index = Math.min(last, Math.max(0, i));
		// Keep the current slide in the URL so browser back returns to it.
		const url = new URL(window.location.href);
		url.hash = index > 0 ? String(index) : '';
		globalThis.history.replaceState(globalThis.history.state, '', url);
	}

	onMount(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		// without JS (or with reduced motion) the cards are a plain stacked list
		enhanced = !mq.matches;

		// Restore the slide when returning from a linked page.
		const hashIndex = Number.parseInt(window.location.hash.slice(1), 10);
		if (Number.isInteger(hashIndex)) {
			index = Math.min(last, Math.max(0, hashIndex));
		}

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
	<title>2026 — the year in review</title>
	<meta
		name="description"
		content="2026 in review: 46 public repos, a fleet of 31 dev agents, a deploy about every 70 minutes, and a wider spread of projects than ever."
	/>
	<meta property="og:title" content="2026 — A Year in Review" />
	<meta
		property="og:description"
		content="A tenfold jump in side projects: the agent fabric, fleet and tooling that made it possible."
	/>
	<meta property="og:image" content="https://fintechnick.com/projects/year-in-review/og.png" />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="2026 — A Year in Review" />
	<meta property="og:url" content="https://fintechnick.com/projects/year-in-review" />
	<meta property="og:type" content="article" />
	<meta property="og:site_name" content="Fintech Nick" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="2026 — A Year in Review" />
	<meta
		name="twitter:description"
		content="A tenfold jump in side projects: the agent fabric, fleet and tooling that made it possible."
	/>
	<meta name="twitter:image" content="https://fintechnick.com/projects/year-in-review/og.png" />
</svelte:head>

<Header />

<main class="deck" class:enhanced>
	<div class="stage">
		{#each cards as c, i}
			<section class="card" class:active={index === i} style="--c:{c.color}">
				<p class="kicker rise" style="--d:0ms">{c.kicker}</p>
				<p class="big rise" class:word={c.word} style="--d:60ms">{c.big}</p>
				<p class="line rise" style="--d:180ms">{c.line}</p>
				{#if c.items}
					<ul class="classes rise" style="--d:230ms">
						{#each c.items as it}
							<li>
								<strong>{it.label}</strong>
								<span>{it.text}</span>
							</li>
						{/each}
					</ul>
				{/if}
				{#if c.outro}
					<p class="line outro rise" style="--d:270ms">{c.outro}</p>
				{/if}
				{#if c.links}
					<p class="links rise" style="--d:330ms">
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
	.classes {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
		gap: 0.9rem 1.5rem;
		max-width: 42rem;
		margin: 0.5rem 0 0;
		padding: 0;
		list-style: none;
		text-align: left;
	}
	.classes li {
		padding-left: 0.65rem;
		border-left: 2px solid var(--c, #38bdf8);
		font-size: clamp(0.85rem, 1.4vw, 1rem);
		line-height: 1.4;
		color: #d4d4d8;
	}
	.classes strong {
		display: block;
		margin-bottom: 0.15rem;
		font-size: 0.75rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--c, #38bdf8);
	}
	@media (max-width: 640px) {
		.classes {
			grid-template-columns: 1fr;
			gap: 0.6rem;
		}
	}
	.outro {
		margin-top: 0.6rem;
		font-size: clamp(0.95rem, 1.8vw, 1.2rem);
		color: #c4c4cc;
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
