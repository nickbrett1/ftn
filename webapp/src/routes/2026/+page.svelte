<script>
	import { onMount, untrack } from 'svelte';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import data from '$lib/data/2026.json';

	const scenes = [
		{ id: 'open', title: '2026' },
		{ id: 'numbers', title: 'The year in numbers' },
		{ id: 'machines', title: 'Two machines' },
		{ id: 'factory', title: 'The factory' },
		{ id: 'fleet', title: 'The agent fleet' },
		{ id: 'highlights', title: 'Highlights' },
		{ id: 'traffic', title: 'The traffic story' },
		{ id: 'writing', title: 'The writing' },
		{ id: 'outro', title: 'Three things' }
	];

	const lastScene = scenes.length - 1;
	// how long each scene holds in play mode (ms)
	const durations = [4000, 7000, 7000, 8000, 7000, 8000, 9000, 7000, 6000];

	const monthNames = [
		'Jan',
		'Feb',
		'Mar',
		'Apr',
		'May',
		'Jun',
		'Jul',
		'Aug',
		'Sep',
		'Oct',
		'Nov',
		'Dec'
	];

	let index = $state(0);
	let enhanced = $state(false);
	let playing = $state(false);
	let progress = $state(0);
	let showIndex = $state(false);
	let heroCount = $state(data.totals.reposCreated);

	const maxMonth = Math.max(...data.monthly.map((m) => m.created));

	const stats = [
		{ value: data.totals.reposCreated, label: 'public repos created in 2026' },
		{ value: data.totals.genprojGenerated, label: 'generated with genproj' },
		{ value: data.totals.publicRepos, label: 'public repos in total' },
		{ value: data.totals.reposBeforeYear, label: 'repos predating the year' },
		{ value: data.totals.notes, label: 'notes in the vault' },
		{ value: data.totals.agents, label: 'agents on the proxy' },
		{ value: data.totals.machines, label: 'machines' },
		{ value: data.posts.length, label: 'project posts' }
	];

	// capability tags across the 28 genproj-generated repos, most frequent first
	const capabilityCounts = $derived.by(() => {
		const m = new Map();
		for (const r of data.repos) {
			for (const c of r.capabilities ?? []) {
				const key = c.toLowerCase();
				const entry = m.get(key) ?? { label: c, count: 0 };
				entry.count += 1;
				m.set(key, entry);
			}
		}
		return [...m.values()].sort((a, b) => b.count - a.count);
	});

	function go(i) {
		const clamped = Math.min(lastScene, Math.max(0, i));
		if (clamped === index) return;
		index = clamped;
		progress = 0;
	}

	function togglePlay() {
		if (playing) {
			playing = false;
			return;
		}
		if (index >= lastScene) {
			index = 0;
			progress = 0;
		}
		playing = true;
	}

	onMount(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		// without JS (or with reduced motion) the page is a plain list of all scenes
		enhanced = !mq.matches;

		const onKey = (e) => {
			if (e.key === 'Escape') {
				showIndex = !showIndex;
				return;
			}
			if (e.key === 'p' || e.key === 'P') {
				togglePlay();
				return;
			}
			if (showIndex) return;
			const forward =
				e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey);
			const back = e.key === 'ArrowLeft' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey);
			if (forward) {
				e.preventDefault();
				playing = false;
				go(index + 1);
			} else if (back) {
				e.preventDefault();
				playing = false;
				go(index - 1);
			} else if (e.key === 'Home') {
				playing = false;
				go(0);
			} else if (e.key === 'End') {
				playing = false;
				go(lastScene);
			}
		};
		window.addEventListener('keydown', onKey);

		let touchX = 0;
		const onTouchStart = (e) => {
			touchX = e.touches[0].clientX;
		};
		const onTouchEnd = (e) => {
			const dx = e.changedTouches[0].clientX - touchX;
			if (Math.abs(dx) > 60) {
				playing = false;
				go(index + (dx < 0 ? 1 : -1));
			}
		};
		window.addEventListener('touchstart', onTouchStart, { passive: true });
		window.addEventListener('touchend', onTouchEnd, { passive: true });

		return () => {
			window.removeEventListener('keydown', onKey);
			window.removeEventListener('touchstart', onTouchStart);
			window.removeEventListener('touchend', onTouchEnd);
		};
	});

	// play mode: advance scenes on a per-scene timer
	$effect(() => {
		if (!playing) return;

		let raf = 0;
		let last = performance.now();

		const tick = (now) => {
			const still = untrack(() => {
				const dt = Math.min(250, now - last);
				last = now;
				const dur = durations[index] ?? 6000;
				const p = progress + dt / dur;
				if (p >= 1) {
					if (index >= lastScene) {
						progress = 1;
						playing = false;
						return false;
					}
					progress = 0;
					index += 1;
				} else {
					progress = p;
				}
				return true;
			});
			if (still) raf = requestAnimationFrame(tick);
		};

		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	});

	// the cold-open count: 0 → 46 when the deck is live
	$effect(() => {
		if (!enhanced || index !== 0) return;
		const target = data.totals.reposCreated;
		const t0 = performance.now();
		const dur = 1200;
		let raf = 0;
		heroCount = 0;
		const step = (now) => {
			const p = Math.min(1, (now - t0) / dur);
			const eased = 1 - Math.pow(1 - p, 3);
			heroCount = Math.round(target * eased);
			if (p < 1) raf = requestAnimationFrame(step);
			else heroCount = target;
		};
		raf = requestAnimationFrame(step);
		return () => {
			cancelAnimationFrame(raf);
			heroCount = target;
		};
	});
</script>

<svelte:head>
	<title>2026 — a year in review</title>
	<meta
		name="description"
		content="2026 in review: 46 public repositories, two new machines, 31 agents, and a camera pointed at the West Side Highway."
	/>
</svelte:head>

<Header />

<div class="deck" class:enhanced class:playing>
	<p class="nojs-note">
		The full year as a list. Scene-by-scene playback needs JavaScript and motion.
	</p>

	<main>
		<!-- 0 · Cold open -->
		<section class="scene" class:active={index === 0} aria-label="2026">
			<div class="scene-inner">
				<p class="kicker rise">A year in review</p>
				<h1 class="hero-year rise" style="--d:60ms">2026</h1>
				<div class="hero-count rise" style="--d:140ms">
					<span class="hero-num" aria-hidden="true">{heroCount}</span>
					<span class="hero-label">public repositories<br />created this year</span>
				</div>
				<p class="lede rise" style="--d:240ms">
					Forty-six new repositories, two new machines, thirty-one agents, and one camera pointed at
					a highway.
				</p>
			</div>
		</section>

		<!-- 1 · The year in numbers -->
		<section class="scene" class:active={index === 1} aria-label="The year in numbers">
			<div class="scene-inner">
				<p class="kicker rise">The year in numbers</p>
				<h2 class="title rise" style="--d:50ms">Forty-six repos in twelve months.</h2>

				<div class="stat-grid">
					{#each stats as s, i}
						<div class="stat rise" style="--d:{80 + i * 40}ms">
							<span class="stat-num">{s.value}</span>
							<span class="stat-label">{s.label}</span>
						</div>
					{/each}
				</div>

				<div class="months rise" style="--d:420ms" aria-label="Repos created per month">
					{#each data.monthly as m, i}
						<div class="month">
							<div class="month-track">
								<div
									class="month-bar"
									style="height:{maxMonth ? (m.created / maxMonth) * 100 : 0}%; --d:{480 +
										i * 30}ms"
								></div>
							</div>
							<span class="month-n">{m.created}</span>
							<span class="month-m">{monthNames[i]}</span>
						</div>
					{/each}
				</div>

				<p class="foot rise" style="--d:520ms">
					Public repos only. Churn — commits, lines added and deleted — is not collected:
					<span class="mono">{data.sources.churn}</span>
				</p>
			</div>
		</section>

		<!-- 2 · Two machines -->
		<section class="scene" class:active={index === 2} aria-label="Two machines">
			<div class="scene-inner">
				<p class="kicker rise">Two machines</p>
				<h2 class="title rise" style="--d:60ms">One box runs the fleet. One box runs a camera.</h2>

				<div class="machines">
					{#each data.machines as m, i}
						<article class="machine rise" style="--d:{120 + i * 120}ms">
							<header class="machine-head">
								<h3 class="machine-name">{m.name}</h3>
								<span class="machine-model">{m.model}</span>
							</header>
							<dl class="machine-meta">
								<div>
									<dt>CPU</dt>
									<dd>{m.cpu}</dd>
								</div>
								<div>
									<dt>OS</dt>
									<dd>{m.os}</dd>
								</div>
								<div>
									<dt>Role</dt>
									<dd>{m.role}</dd>
								</div>
								<div>
									<dt>Decided</dt>
									<dd class="mono">{m.decided}</dd>
								</div>
							</dl>
							<ul class="runs">
								{#each m.runs as r}
									<li>{r}</li>
								{/each}
							</ul>
							<p class="machine-note">{m.note}</p>
						</article>
					{/each}
				</div>
			</div>
		</section>

		<!-- 3 · The factory -->
		<section class="scene" class:active={index === 3} aria-label="The factory">
			<div class="scene-inner">
				<p class="kicker rise">The factory</p>
				<h2 class="title rise" style="--d:60ms">genproj: pick capabilities, get a repository.</h2>

				<div class="factory">
					<div class="factory-col rise" style="--d:140ms">
						<p class="panel-label">Capability catalog</p>
						<ul class="chips">
							{#each capabilityCounts.slice(0, 12) as c, i}
								<li class="chip rise" style="--d:{180 + i * 25}ms">
									<span>{c.label}</span>
									<em>{c.count}</em>
								</li>
							{/each}
						</ul>
						<p class="panel-note">
							Every generated project carries goose + the Antigravity CLI, a
							<code>a2a-goose</code> container agent (<code>&lt;repo&gt;-dev</code>), Doppler and
							gitleaks. Locked capabilities cannot be unticked.
						</p>
					</div>

					<div class="factory-col rise" style="--d:220ms">
						<p class="panel-label">What the generated repos carry</p>
						<ul class="carry">
							<li>goose, with project MCP servers and recipes</li>
							<li>an a2a-goose container agent, one per devcontainer</li>
							<li>Doppler secrets wiring</li>
							<li>gitleaks secret scanning</li>
						</ul>
						<p class="factory-stat">
							<span class="big-num">{data.totals.genprojGenerated}</span>
							<span class="factory-stat-n">
								of {data.totals.reposCreated} repos created this year carry genproj output.
							</span>
						</p>
					</div>
				</div>

				<p class="links rise" style="--d:320ms">
					<a href="/projects/genproj">Read about genproj →</a>
					<a href="https://github.com/nickbrett1/genproj" target="_blank" rel="noreferrer">
						github.com/nickbrett1/genproj
					</a>
				</p>
			</div>
		</section>

		<!-- 4 · The agent fleet -->
		<section class="scene" class:active={index === 4} aria-label="The agent fleet">
			<div class="scene-inner">
				<p class="kicker rise">The agent fleet</p>
				<h2 class="title rise" style="--d:50ms">{data.totals.agents} agents on one proxy.</h2>

				<div class="fleet">
					<div class="fleet-card rise" style="--d:120ms">
						<p class="panel-label">Host goose agents</p>
						<ul class="tokens">
							{#each data.fleet.hosts as h}<li>{h}</li>{/each}
						</ul>
						<p class="panel-note">
							one a2a-goose node per host — the working directory is the namespace, skills are
							projected from goose recipes
						</p>
					</div>

					<div class="fleet-card rise" style="--d:200ms">
						<p class="panel-label">Container agents</p>
						<p class="big-num">{data.fleet.containerCount}</p>
						<p class="panel-note">
							one per devcontainer, named <span class="mono">{data.fleet.containerPattern}</span>
						</p>
					</div>

					<div class="fleet-card rise" style="--d:280ms">
						<p class="panel-label">App agent</p>
						<ul class="tokens">
							{#each data.fleet.app as a}<li>{a}</li>{/each}
						</ul>
						<p class="panel-note">
							LiteLLM gateway · MCPHub · Phoenix tracing · notes-mcp at the side
						</p>
					</div>
				</div>
			</div>
		</section>

		<!-- 5 · Highlights -->
		<section class="scene" class:active={index === 5} aria-label="Highlights">
			<div class="scene-inner">
				<p class="kicker rise">Highlights</p>
				<h2 class="title rise" style="--d:50ms">Eight things worth a look.</h2>

				<div class="cards">
					{#each data.highlights as h, i}
						<article class="hcard rise" style="--d:{80 + i * 40}ms">
							<p class="hcard-label">{h.label}</p>
							<h3 class="hcard-name">
								<a href={h.href} target="_blank" rel="noreferrer">{h.name}</a>
							</h3>
							<p class="hcard-blurb">{h.blurb}</p>
							{#if h.post}
								<a class="hcard-post" href={h.post}>{h.postTitle ?? 'Read the post'} →</a>
							{/if}
						</article>
					{/each}
				</div>
			</div>
		</section>

		<!-- 6 · The traffic story -->
		<section class="scene" class:active={index === 6} aria-label="The traffic story">
			<div class="scene-inner">
				<p class="kicker rise">The traffic story</p>
				<h2 class="title rise" style="--d:50ms">
					A camera on the windowsill counts the West Side Highway.
				</h2>

				<ol class="steps">
					{#each data.traffic.steps as s, i}
						<li class="step rise" style="--d:{80 + i * 60}ms">
							<span class="step-label">{s.label}</span>
							<span class="step-value">{s.value}</span>
						</li>
					{/each}
				</ol>

				<p class="foot rise" style="--d:560ms">{data.traffic.note}</p>

				<p class="links rise" style="--d:600ms">
					<a href={data.traffic.href} target="_blank" rel="noreferrer">{data.traffic.repo} →</a>
				</p>
			</div>
		</section>

		<!-- 7 · The writing -->
		<section class="scene" class:active={index === 7} aria-label="The writing">
			<div class="scene-inner">
				<p class="kicker rise">The writing</p>
				<h2 class="title rise" style="--d:50ms">Nine posts the year shipped.</h2>

				<div class="posts">
					{#each data.posts as p, i}
						<a class="post rise" href={p.href} style="--d:{80 + i * 45}ms">
							<span class="post-title">{p.title}</span>
							<span class="post-blurb">{p.blurb}</span>
						</a>
					{/each}
				</div>
			</div>
		</section>

		<!-- 8 · Three things -->
		<section class="scene" class:active={index === 8} aria-label="Three things">
			<div class="scene-inner">
				<p class="kicker rise">Three things</p>
				<h2 class="title rise" style="--d:50ms">What the year taught me.</h2>

				<ol class="lessons">
					<li class="lesson rise" style="--d:120ms">
						<span class="lesson-n">01</span>
						<div>
							<h3>The scaffold is the product.</h3>
							<p>genproj turned a repeatable setup into 28 of the year's 46 repositories.</p>
						</div>
					</li>
					<li class="lesson rise" style="--d:220ms">
						<span class="lesson-n">02</span>
						<div>
							<h3>Numbers need a source.</h3>
							<p>
								A $44 surprise bill, 47 cars counted against 58 by hand, a camera that “restarted”
								when it was really switching resolution: measure, then believe.
							</p>
						</div>
					</li>
					<li class="lesson rise" style="--d:320ms">
						<span class="lesson-n">03</span>
						<div>
							<h3>Small machines, single jobs.</h3>
							<p>
								tiny exists to stream one camera; ryzen runs the whole gateway plane. Both were the
								right size.
							</p>
						</div>
					</li>
				</ol>

				<p class="outro rise" style="--d:420ms">See you in 2027.</p>

				<p class="links rise" style="--d:500ms">
					<a href="https://github.com/nickbrett1" target="_blank" rel="noreferrer">GitHub</a>
					<a href="/projects">Projects</a>
					<a href="/2026/all">Everything, as a list</a>
				</p>
			</div>
		</section>
	</main>

	{#if enhanced}
		<div class="controls" aria-label="Deck controls">
			<div class="rail" aria-hidden="true">
				{#each scenes as s, i}
					<span class="seg" class:done={i < index} class:now={i === index}>
						<span
							class="seg-fill"
							style={i === index ? `transform: scaleX(${Math.min(1, progress)})` : undefined}
						></span>
					</span>
				{/each}
			</div>
			<div class="controls-row">
				<button
					class="ctl"
					onclick={() => go(index - 1)}
					disabled={index === 0}
					aria-label="Previous scene"
				>
					←
				</button>
				<button class="ctl ctl-play" onclick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
					{playing ? 'Pause' : 'Play'}
				</button>
				<button
					class="ctl"
					onclick={() => go(index + 1)}
					disabled={index === lastScene}
					aria-label="Next scene"
				>
					→
				</button>
				<span class="ctl-title">{scenes[index].title}</span>
				<span class="ctl-count">
					{String(index + 1).padStart(2, '0')} / {String(scenes.length).padStart(2, '0')}
				</span>
				<button class="ctl" onclick={() => (showIndex = !showIndex)} aria-label="Scene index">
					Index
				</button>
				<a class="ctl ctl-all" href="/2026/all">All</a>
			</div>
		</div>

		{#if showIndex}
			<div class="index-overlay" role="dialog" aria-label="Scene index">
				<ol class="index-list">
					{#each scenes as s, i}
						<li>
							<button
								class="index-item"
								class:cur={i === index}
								onclick={() => {
									go(i);
									showIndex = false;
								}}
							>
								<span class="mono">{String(i + 1).padStart(2, '0')}</span>
								{s.title}
							</button>
						</li>
					{/each}
				</ol>
			</div>
		{/if}
	{/if}
</div>

{#if !enhanced}
	<Footer />
{/if}

<style>
	.deck {
		--bg: #09090b;
		--panel: #111113;
		--line: #27272a;
		--fg: #e4e4e7;
		--muted: #8b8b93;
		--accent: #34d399;
		--warm: #fce4b8;
		background: var(--bg);
		color: var(--fg);
		min-height: 100dvh;
	}

	.nojs-note {
		max-width: 1080px;
		margin: 0 auto;
		padding: 1rem 1.25rem 0;
		color: var(--muted);
		font-size: 0.8rem;
	}

	.deck.enhanced .nojs-note {
		display: none;
	}

	.scene {
		padding: 2.5rem 1.25rem;
		border-bottom: 1px solid var(--line);
	}

	.scene-inner {
		width: 100%;
		max-width: 1080px;
		margin: 0 auto;
	}

	.deck.enhanced .scene {
		min-height: 100dvh;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 4rem 1.5rem 7rem;
		border-bottom: 0;
	}

	.deck.enhanced .scene:not(.active) {
		display: none;
	}

	.deck.enhanced .scene.active {
		animation: fadein 0.35s ease both;
	}

	.deck.enhanced .scene.active .rise {
		animation: rise 0.55s cubic-bezier(0.2, 0.7, 0.2, 1) both;
		animation-delay: var(--d, 0ms);
	}

	@keyframes fadein {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}

	.kicker {
		font-size: 0.75rem;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--accent);
		margin: 0 0 1rem;
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
	}

	.title {
		font-size: clamp(1.8rem, 4.5vw, 3.2rem);
		line-height: 1.05;
		letter-spacing: -0.02em;
		font-weight: 700;
		margin: 0 0 2.5rem;
	}

	.lede {
		color: var(--muted);
		max-width: 46ch;
		font-size: 1.05rem;
		margin: 1.5rem 0 0;
	}

	.hero-year {
		font-size: clamp(4rem, 18vw, 12rem);
		font-weight: 800;
		line-height: 0.85;
		letter-spacing: -0.05em;
		margin: 0;
	}

	.hero-count {
		display: flex;
		align-items: baseline;
		gap: 1rem;
		margin-top: 1.25rem;
		flex-wrap: wrap;
	}

	.hero-num {
		font-size: clamp(2.5rem, 8vw, 5rem);
		font-weight: 800;
		color: var(--accent);
		font-variant-numeric: tabular-nums;
		line-height: 1;
	}

	.hero-label {
		color: var(--muted);
		font-size: 1rem;
		text-transform: uppercase;
		letter-spacing: 0.16em;
	}

	.stat-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
		gap: 1px;
		background: var(--line);
		border: 1px solid var(--line);
	}

	.stat {
		background: var(--bg);
		padding: 1.1rem 1.2rem;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	.stat-num {
		font-size: 2.2rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		line-height: 1.1;
	}

	.stat-label {
		color: var(--muted);
		font-size: 0.8rem;
	}

	.months {
		display: grid;
		grid-template-columns: repeat(12, 1fr);
		gap: 0.5rem;
		margin-top: 2rem;
		align-items: end;
	}

	.month {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
	}

	.month-track {
		height: 90px;
		width: 100%;
		display: flex;
		align-items: flex-end;
	}

	.month-bar {
		width: 100%;
		background: var(--accent);
		opacity: 0.8;
		transform-origin: bottom;
		border-radius: 2px 2px 0 0;
	}

	.deck.enhanced .scene.active .month-bar {
		animation: bar 0.6s cubic-bezier(0.2, 0.7, 0.2, 1) both;
		animation-delay: var(--d, 0ms);
	}

	@keyframes bar {
		from {
			transform: scaleY(0);
		}
		to {
			transform: scaleY(1);
		}
	}

	.month-n {
		font-size: 0.7rem;
		font-variant-numeric: tabular-nums;
	}

	.month-m {
		font-size: 0.65rem;
		color: var(--muted);
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}

	.foot {
		margin-top: 1.5rem;
		color: var(--muted);
		font-size: 0.8rem;
		line-height: 1.5;
	}

	.mono {
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 0.75rem;
	}

	.machines {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
		gap: 1.25rem;
	}

	.machine {
		border: 1px solid var(--line);
		background: var(--panel);
		padding: 1.25rem;
		border-radius: 14px;
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
	}

	.machine-head {
		display: flex;
		align-items: baseline;
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	.machine-name {
		font-size: 1.6rem;
		font-weight: 700;
		margin: 0;
		color: var(--accent);
	}

	.machine-model {
		color: var(--muted);
		font-size: 0.85rem;
	}

	.machine-meta {
		margin: 0;
		display: grid;
		gap: 0.35rem;
	}

	.machine-meta > div {
		display: flex;
		gap: 0.75rem;
		font-size: 0.85rem;
	}

	.machine-meta dt {
		color: var(--muted);
		min-width: 4.5rem;
	}

	.machine-meta dd {
		margin: 0;
	}

	.runs {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
	}

	.runs li {
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 0.72rem;
		padding: 0.25rem 0.5rem;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: #0d0d10;
	}

	.machine-note {
		margin: 0;
		color: var(--muted);
		font-size: 0.85rem;
		border-left: 2px solid var(--accent);
		padding-left: 0.75rem;
	}

	.factory {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		gap: 1.5rem;
	}

	.panel-label {
		font-size: 0.7rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--muted);
		margin: 0 0 0.75rem;
	}

	.chips {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		border: 1px solid var(--line);
		background: var(--panel);
		padding: 0.35rem 0.65rem;
		border-radius: 8px;
		font-size: 0.8rem;
	}

	.chip em {
		font-style: normal;
		color: var(--accent);
		font-variant-numeric: tabular-nums;
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
	}

	.carry {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 0.5rem;
		font-size: 0.9rem;
	}

	.carry li {
		padding-left: 1.1rem;
		position: relative;
	}

	.carry li::before {
		content: '✓';
		position: absolute;
		left: 0;
		color: var(--accent);
	}

	.factory-stat {
		margin: 1.25rem 0 0;
		color: var(--muted);
		font-size: 0.85rem;
		display: flex;
		align-items: baseline;
		gap: 0.6rem;
		flex-wrap: wrap;
	}

	.factory-stat-n {
		flex: 1 1 12rem;
	}

	.big-num {
		font-size: 2.4rem;
		font-weight: 800;
		color: var(--accent);
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}

	.panel-note {
		color: var(--muted);
		font-size: 0.8rem;
		margin: 0.75rem 0 0;
		line-height: 1.5;
	}

	.links {
		margin-top: 1.75rem;
		display: flex;
		flex-wrap: wrap;
		gap: 1.25rem;
		font-size: 0.9rem;
	}

	.links a {
		color: var(--warm);
		text-decoration: none;
		border-bottom: 1px solid rgba(252, 228, 184, 0.3);
	}

	.links a:hover {
		border-color: var(--warm);
	}

	.fleet {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
		gap: 1.25rem;
	}

	.fleet-card {
		border: 1px solid var(--line);
		background: var(--panel);
		padding: 1.25rem;
		border-radius: 14px;
	}

	.tokens {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 0.35rem;
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 0.8rem;
	}

	.tokens li {
		padding-left: 0.9rem;
		position: relative;
	}

	.tokens li::before {
		content: '▸';
		position: absolute;
		left: 0;
		color: var(--accent);
	}

	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
		gap: 0.9rem;
	}

	.hcard {
		border: 1px solid var(--line);
		background: var(--panel);
		padding: 1rem 1.1rem;
		border-radius: 12px;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.hcard-label {
		margin: 0;
		font-size: 0.65rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--accent);
	}

	.hcard-name {
		margin: 0;
		font-size: 1.15rem;
	}

	.hcard-name a {
		color: var(--fg);
		text-decoration: none;
	}

	.hcard-name a:hover {
		color: var(--warm);
	}

	.hcard-blurb {
		margin: 0;
		color: var(--muted);
		font-size: 0.82rem;
		line-height: 1.45;
	}

	.hcard-post {
		margin-top: 0.25rem;
		font-size: 0.78rem;
		color: var(--warm);
		text-decoration: none;
	}

	.steps {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 0.4rem;
	}

	.step {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		align-items: baseline;
		border-bottom: 1px solid var(--line);
		padding: 0.55rem 0;
		font-size: 0.9rem;
		flex-wrap: wrap;
	}

	.step-label {
		color: var(--muted);
	}

	.step-value {
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
	}

	.posts {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
		gap: 0.75rem;
	}

	.post {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		border: 1px solid var(--line);
		background: var(--panel);
		padding: 0.95rem 1rem;
		border-radius: 12px;
		text-decoration: none;
		color: inherit;
	}

	.post:hover {
		border-color: var(--accent);
	}

	.post-title {
		font-weight: 600;
		font-size: 0.95rem;
	}

	.post-blurb {
		color: var(--muted);
		font-size: 0.8rem;
	}

	.lessons {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 1.25rem;
	}

	.lesson {
		display: flex;
		gap: 1rem;
		align-items: flex-start;
	}

	.lesson-n {
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		color: var(--accent);
		font-size: 0.85rem;
		padding-top: 0.2rem;
	}

	.lesson h3 {
		margin: 0 0 0.25rem;
		font-size: 1.15rem;
	}

	.lesson p {
		margin: 0;
		color: var(--muted);
		font-size: 0.9rem;
	}

	.outro {
		margin: 2rem 0 0;
		font-size: clamp(1.4rem, 3vw, 2rem);
		font-weight: 700;
	}

	.controls {
		position: fixed;
		inset: auto 0 0 0;
		z-index: 40;
		padding: 0.75rem 1rem 1rem;
		background: linear-gradient(
			to top,
			rgba(9, 9, 11, 0.98),
			rgba(9, 9, 11, 0.7) 70%,
			rgba(9, 9, 11, 0)
		);
	}

	.rail {
		display: flex;
		gap: 4px;
		margin-bottom: 0.75rem;
		max-width: 1080px;
		margin-inline: auto;
	}

	.seg {
		flex: 1;
		height: 2px;
		background: rgba(255, 255, 255, 0.12);
		position: relative;
		overflow: hidden;
		border-radius: 2px;
	}

	.seg.done {
		background: rgba(52, 211, 153, 0.7);
	}

	.seg-fill {
		position: absolute;
		inset: 0;
		background: var(--accent);
		transform-origin: left;
		transform: scaleX(0);
	}

	.controls-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		max-width: 1080px;
		margin: 0 auto;
		font-size: 0.8rem;
	}

	.ctl {
		background: #17171a;
		border: 1px solid var(--line);
		color: var(--fg);
		border-radius: 8px;
		padding: 0.35rem 0.6rem;
		font-size: 0.8rem;
		cursor: pointer;
	}

	.ctl:disabled {
		opacity: 0.35;
		cursor: default;
	}

	.ctl-play {
		min-width: 4.2rem;
	}

	.ctl-title {
		flex: 1;
		color: var(--muted);
		margin-left: 0.5rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.ctl-count {
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		color: var(--muted);
	}

	.ctl-all {
		text-decoration: none;
		color: var(--muted);
		border: 1px solid var(--line);
		border-radius: 8px;
		padding: 0.35rem 0.6rem;
	}

	.index-overlay {
		position: fixed;
		inset: 0;
		z-index: 50;
		background: rgba(9, 9, 11, 0.94);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2rem;
	}

	.index-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 0.4rem;
		width: min(560px, 100%);
	}

	.index-item {
		width: 100%;
		text-align: left;
		background: transparent;
		border: 1px solid var(--line);
		color: var(--fg);
		padding: 0.7rem 0.9rem;
		border-radius: 10px;
		font-size: 0.95rem;
		cursor: pointer;
		display: flex;
		gap: 0.75rem;
	}

	.index-item.cur {
		border-color: var(--accent);
		color: var(--warm);
	}
</style>
