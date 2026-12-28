<script>
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Card from '$lib/components/Card.svelte';
	import Milestone from '$lib/components/Milestone.svelte';
	import TwoSigma from '$lib/icons/TwoSigma.svelte';
	import Messenger from '$lib/icons/Messenger.svelte';
	import Bloomberg from '$lib/icons/Bloomberg.svelte';
	import {
		GithubBrands,
		DatabaseSolid,
		PenToSquareRegular,
		ToolboxSolid,
		PlaneDepartureSolid,
		ProjectDiagramSolid,
		ClipboardCheckSolid,
		RobotSolid,
		FileInvoiceDollarSolid,
		StoreSolid,
		CalendarDaysSolid,
		LayerGroupSolid,
		LinkedinInBrands,
		EnvelopeRegular
	} from 'svelte-awesome-icons';
	import { fly } from 'svelte/transition';
	import { backOut } from 'svelte/easing';
	import { onMount } from 'svelte';

	let BackgroundComponent = $state();
	let animate = $state(false);

	onMount(async () => {
		animate = true;
		const module = await import('$lib/components/Background.svelte');
		BackgroundComponent = module.default;
	});

	const metrics = [
		{ value: '~30', label: 'quantitative researchers served by the research platform' },
		{ value: '$60B+', label: 'AUM behind the data systems my teams built' },
		{ value: '4,000+', label: "data partners on Bloomberg's marketplace" },
		{ value: '20 years', label: 'in financial data' }
	];

	const platformPillars = [
		{
			title: 'Shared datasets',
			body: 'One trusted place for the datasets, features and derived artifacts the whole group works from.'
		},
		{
			title: 'Segmented compute, managed budget',
			body: 'Teams get the compute they need, with budget ownership that stays visible.'
		},
		{
			title: 'Fast iteration on small models',
			body: 'Short experiment loops on small models before committing to scale.'
		},
		{
			title: 'An engineered promotion path',
			body: 'The models that work get a clear route to the largest models — and their results come back to the group.'
		}
	];

	const projects = [
		{
			title: '2026 — A Year in Review',
			description:
				'The short version of 2026: a tenfold jump in new side projects, the agent tooling and fleet that made that pace possible, and the range of things it was used to build.',
			href: '/projects/year-in-review',
			icon: CalendarDaysSolid
		},
		{
			title: 'Agent Development Architecture',
			description:
				'An interactive map of my agentic development environment: the human ↔ agent interface, the agent fabric (tools, models, agents, memory), control loops and the substrate beneath.',
			href: '/projects/agent-dev-architecture',
			icon: LayerGroupSolid
		},
		{
			title: 'Toddler E-commerce with Stripe',
			description:
				'Building an iPad point-of-sale with a Stripe card reader and barcode scanner, driven by validated spec artifacts and a phone-first agent workflow.',
			href: '/projects/stripe-toddler',
			icon: StoreSolid
		},
		{
			title: 'Runaway AI Agents',
			description:
				'5 lessons learned when an autonomous assistant silently ran up a $44 API bill in minutes, and how to prevent it.',
			href: '/projects/agent-charges-surprise',
			icon: FileInvoiceDollarSolid
		},
		{
			title: 'Vibe Coding with Spec Kit',
			description:
				"Using 'Spec Kit' to define specifications for AI agents, aiming to turn 'vibe coding' into a more reliable engineering process.",
			href: '/projects/speckit-dev',
			icon: ClipboardCheckSolid
		},
		{
			title: 'Building with AI Agents',
			description:
				"10 thoughts on AI-assisted development from building a personal finance tool using Cursor's agent mode.",
			href: '/projects/building-with-ai',
			icon: RobotSolid
		},
		{
			title: 'Gemini 3 Data Architecture Diagram',
			description:
				"An experiment testing Gemini 3's multimodal capabilities by asking it to convert a photo of a data architecture diagram into interactive code.",
			href: '/home/data-arch-diagram',
			icon: ProjectDiagramSolid
		},
		{
			title: 'Modern ETL without a Data Warehouse',
			description:
				'A project using DuckDB and dbt to build a flexible, low-cost and manageable ETL solution without a Data Warehouse.',
			href: '/projects/dbt-duckdb',
			icon: DatabaseSolid
		},
		{
			title: 'Generate a Project',
			description:
				'A tool that generates a new repository with configuration for tools that I find are great productivity boosters.',
			href: '/projects/genproj',
			icon: ToolboxSolid
		},
		{
			title: 'Machine Learning for Flight Delays',
			description:
				'A machine learning system from work by Valliappa Lakshmana that uses USA flight data to predict whether a delay is likely for upcoming flights.',
			href: 'https://github.com/nickbrett1/data-science-on-gcp/',
			icon: PlaneDepartureSolid,
			external: true
		},
		{
			title: 'My Code',
			description: "Here you'll find all of my code. Feel free to embrace and extend.",
			href: 'https://github.com/nickbrett1/',
			icon: GithubBrands,
			external: true
		},
		{
			title: 'My Writings',
			description:
				"A collection of older articles focusing on things I've learned as a Software Engineering Manager.",
			href: 'https://medium.com/the-management-code',
			icon: PenToSquareRegular,
			external: true
		}
	];

	const BLOOMBERG = 'Bloomberg LP';
	const TWO_SIGMA = 'Two Sigma';

	const roles = [
		{
			from: 'Sept 2025',
			to: 'Current',
			heading: 'Head of Fast Forecasting Engineering',
			subheading: 'Trading Engineering @ Two Sigma',
			body: [
				'I lead engineering for a collaborative research platform that serves ~30 quantitative researchers building large sequence models: shared datasets, segmented compute against a managed budget, fast iteration on small models, and an engineered path to promote the ones that work. Code, configuration and experiment results from the largest models flow back to the whole group.',
				"The platform sits on Two Sigma's data systems — infrastructure my teams built, behind more than $60B AUM."
			],
			keywords: ['Research platforms', 'Sequence models', 'Compute budgeting', 'Data systems'],
			logo: { Icon: TwoSigma, tooltip: TWO_SIGMA, link: 'https://www.twosigma.com' }
		},
		{
			from: 'Jan 2023',
			to: 'Sept 2025',
			heading: 'Head of Data Platform & Differentiated Data Engineering',
			subheading: 'Data Engineering @ Two Sigma',
			body: [
				"Led the Data Platform team behind Two Sigma's Feature Catalog and data lineage, and a cross-functional team using LLM technology to build differentiated proprietary datasets."
			],
			keywords: ['Feature catalog', 'Data lineage', 'LLM tooling', 'Data platform'],
			logo: { Icon: TwoSigma, tooltip: TWO_SIGMA, link: 'https://www.twosigma.com' }
		},
		{
			from: 'Nov 2020',
			to: 'Dec 2022',
			heading: 'Senior Engineering Manager',
			subheading: 'Messenger @ Meta',
			body: [
				"Led multiple teams building the technology platform for the data generated by Messenger's billions of users, including a closed-form data lineage system that let the company make strong privacy guarantees."
			],
			keywords: ['Data platform', 'Data lineage', 'Privacy'],
			logo: { Icon: Messenger, tooltip: 'Meta Messenger', link: 'https://www.messenger.com/' }
		},
		{
			from: 'Jan 2018',
			to: 'Oct 2020',
			heading: 'Head of Product & Client Service for Data Contributions',
			subheading: BLOOMBERG,
			body: [
				"Ran Bloomberg's marketplace for 4,000+ data partners. Our teams served equity sales and equity research directly, and I led organizations from Tokyo to New York, Dubai to Sydney."
			],
			keywords: ['Marketplaces', 'Data partnerships', 'Product management', 'Global leadership'],
			logo: { Icon: Bloomberg, tooltip: BLOOMBERG, link: 'https://www.bloomberg.com/' }
		},
		{
			from: 'Apr 2006',
			to: 'Jan 2018',
			heading: 'Engineering & Engineering Leadership',
			subheading: BLOOMBERG,
			body: [
				'Engineering manager and hands-on engineer across market analytics, equity sales applications and market data onboarding. Personally prototyped the tools that became a seven-figure programme deployed across ~6 exchanges.'
			],
			keywords: ['Engineering management', 'C++', 'Market data', 'Prototyping'],
			logo: { Icon: Bloomberg, tooltip: BLOOMBERG, link: 'https://www.bloomberg.com/' }
		}
	];
</script>

<svelte:head>
	<title>Nick Brett — Platforms for quantitative research</title>
	<meta
		name="description"
		content="Nick Brett builds platforms for quantitative research. Twenty years in financial data, based in New York."
	/>
</svelte:head>

{#if BackgroundComponent}
	<BackgroundComponent />
{/if}

<Header />

<main class="relative">
	<!-- Hero -->
	<section id="top" class="mx-auto max-w-7xl px-4 pb-20 pt-8 md:px-6 md:pb-28 md:pt-16">
		<p class="font-mono text-xs uppercase tracking-[0.25em] text-green-400">
			Nick Brett · New York
		</p>

		<h1
			class="mt-6 max-w-5xl text-4xl font-black leading-[0.98] tracking-tight text-white sm:text-6xl md:text-7xl xl:text-8xl"
		>
			{#if animate}
				<span class="block" in:fly={{ y: 60, duration: 600, easing: backOut }}>
					I build platforms
				</span>
				<span class="block" in:fly={{ y: 60, delay: 120, duration: 600, easing: backOut }}>
					for quantitative
				</span>
				<span
					class="hero-accent block"
					in:fly={{ y: 60, delay: 240, duration: 600, easing: backOut }}
				>
					research.
				</span>
			{:else}
				<span class="block">I build platforms</span>
				<span class="block">for quantitative</span>
				<span class="hero-accent block">research.</span>
			{/if}
		</h1>

		<p class="mt-8 max-w-2xl text-pretty text-lg leading-relaxed text-white/80 md:text-xl">
			Based in New York. Twenty years in financial data. Today I lead engineering for a
			collaborative research platform serving ~30 quantitative researchers building large sequence
			models at Two Sigma.
		</p>
		<p class="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-white/60 md:text-lg">
			Engineer by background and still hands-on. I've also run a Product Management org, and owned
			both the architecture and the commercial outcome ever since.
		</p>

		<div class="mt-10 flex flex-wrap items-center gap-4">
			<a
				href="#projects"
				class="rounded-lg border-2 border-green-400 bg-green-400/10 px-5 py-2.5 text-sm font-bold uppercase tracking-wide text-green-300 transition-colors hover:bg-green-400 hover:text-zinc-950"
			>
				See selected work ↓
			</a>
			<a
				href="#experience"
				class="rounded-lg border border-white/25 px-5 py-2.5 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:border-white/60 hover:bg-white/10"
			>
				Track record
			</a>
			<a
				href="mailto:nick@fintechnick.com"
				class="px-2 text-sm font-medium text-white/70 underline decoration-white/30 underline-offset-4 transition-colors hover:text-green-400"
			>
				nick@fintechnick.com
			</a>
		</div>

		<dl
			class="mt-16 grid gap-px overflow-hidden rounded-lg border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4"
		>
			{#each metrics as metric (metric.label)}
				<div class="bg-zinc-950/70 p-6 backdrop-blur-sm">
					<dt class="text-sm leading-snug text-white/60">{metric.label}</dt>
					<dd class="mt-3 text-3xl font-black tracking-tight text-green-400">
						{metric.value}
					</dd>
				</div>
			{/each}
		</dl>
	</section>

	<div class="mx-auto flex max-w-7xl flex-col gap-y-24 px-4 pb-16 md:px-6">
		<!-- What I'm building now -->
		<section id="work" class="section">
			<div class="my-12 text-xl leading-none text-green-400 md:my-20">
				&rarr; WHAT I'M BUILDING NOW
			</div>

			<p
				class="mb-10 max-w-3xl text-pretty text-2xl font-medium leading-tight tracking-tight text-white md:text-3xl"
			>
				A collaborative research platform for ~30 quantitative researchers building large sequence
				models — so they can spend their time on the work, not the plumbing.
			</p>

			<div
				class="grid gap-4 items-stretch auto-rows-fr grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 text-white"
			>
				{#each platformPillars as pillar (pillar.title)}
					<Card>
						<div class="flex flex-col grow">
							<h2 class="text-xl font-bold leading-tight">{pillar.title}</h2>
							<p class="grow pt-4 text-white/75">{pillar.body}</p>
						</div>
					</Card>
				{/each}
			</div>

			<Card class="mt-4">
				<div class="flex flex-col gap-3 text-pretty md:flex-row md:items-baseline md:gap-8">
					<p class="shrink-0 text-xl font-bold text-green-400">Built on the data layer</p>
					<p class="text-white/80">
						Code, configuration and experimentation results from the largest models flow back to the
						whole group. The platform sits on Two Sigma's data systems — infrastructure my teams
						built, behind more than $60B AUM.
					</p>
				</div>
			</Card>
		</section>

		<!-- Selected projects -->
		<section id="projects" class="section">
			<div class="my-12 text-xl leading-none text-green-400 md:my-20">&rarr; SELECTED WORK</div>

			<p
				class="mb-10 max-w-2xl text-pretty text-2xl leading-tight tracking-tight text-white md:text-3xl"
			>
				Personal projects, tools and writing — things I've built to learn, and then used.
			</p>

			<div
				class="grid gap-4 items-stretch auto-rows-fr grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(280px,1fr))] lg:grid-cols-[repeat(auto-fill,minmax(312px,1fr))] text-white"
			>
				{#each projects as project (project.title)}
					{@const Icon = project.icon}
					<a
						href={project.href}
						class="flex grow text-white no-underline"
						rel={project.external ? 'noopener noreferrer' : undefined}
						target={project.external ? '_blank' : undefined}
					>
						<Card>
							<div class="flex flex-col grow">
								<div class="flex flex-row gap-3">
									<span class="text-xl font-bold leading-none pt-2 grow">{project.title}</span>
									<Icon class="size-10 shrink-0" aria-hidden="true" />
								</div>
								<p class="grow pt-5">{project.description}</p>
							</div>
						</Card>
					</a>
				{/each}
			</div>
		</section>

		<!-- Track record -->
		<section id="experience" class="section">
			<div class="my-12 text-xl leading-none text-green-400 md:my-20">&rarr; TRACK RECORD</div>

			<p
				class="mb-12 max-w-3xl text-pretty text-2xl leading-tight tracking-tight text-white md:text-3xl"
			>
				Where I've worked, what I've built, and the impact I've had.
			</p>

			<div
				class="relative space-y-12 pb-4 sm:pt-8 sm:before:absolute sm:before:inset-0 sm:before:left-[1px] sm:before:h-full sm:before:w-[1px] sm:before:-translate-x-px sm:before:bg-gradient-to-b sm:before:from-white/25 sm:before:via-white/25 sm:before:to-transparent"
			>
				{#each roles as role (role.from + role.to)}
					<Milestone
						from={role.from}
						to={role.to}
						heading={role.heading}
						subheading={role.subheading}
						body={role.body}
						keywords={role.keywords}
						logo={role.logo}
					/>
				{/each}
			</div>

			<p class="mt-8 text-sm text-white/60">
				<a class="link-yellow underline underline-offset-2" href="/#experience">
					Full career history, including all Bloomberg roles and earlier work &rarr;
				</a>
			</p>
		</section>

		<!-- Contact -->
		<section id="contact" class="section">
			<div class="my-12 text-xl leading-none text-green-400 md:my-20">&rarr; CONTACT</div>

			<div
				class="grid gap-4 items-stretch auto-rows-fr grid-cols-[repeat(auto-fill,minmax(312px,1fr))] text-white"
			>
				<div
					class="text-pretty p-2 text-2xl leading-tight tracking-tight md:p-6 md:text-right md:text-3xl"
				>
					Interested in research platforms, data infrastructure or building the team to do it? Drop
					me a note.
				</div>

				<a href="mailto:nick@fintechnick.com" class="flex grow text-white no-underline">
					<Card>
						<div class="flex flex-col items-center grow hover:text-green-400">
							<EnvelopeRegular aria-hidden="true" class="size-20 grow" />
							<span class="text-xl leading-none content-center pt-2 grow">Email</span>
						</div>
					</Card>
				</a>

				<a
					href="https://www.linkedin.com/in/nick-brett/"
					class="flex grow text-white no-underline"
					rel="noopener noreferrer"
					target="_blank"
				>
					<Card>
						<div class="flex flex-col items-center grow hover:text-sky-600">
							<LinkedinInBrands aria-hidden="true" class="size-20 grow" />
							<span class="text-xl leading-none content-center pt-2 grow">LinkedIn</span>
						</div>
					</Card>
				</a>
			</div>
		</section>
	</div>
</main>

<Footer />

<style>
	.hero-accent {
		background-image: linear-gradient(to right, #6ee7b7, #22c55e, #10b981);
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
		filter: drop-shadow(0 0 28px rgba(16, 185, 129, 0.25));
	}
</style>
