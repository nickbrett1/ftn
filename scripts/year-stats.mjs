#!/usr/bin/env node
/**
 * year-stats.mjs — regenerate the data file behind the /<year> year-in-review deck.
 *
 *   node scripts/year-stats.mjs --year 2026                    # metadata only (GitHub API)
 *   node scripts/year-stats.mjs --year 2026 --clones ~/dev     # + churn from local clones
 *   node scripts/year-stats.mjs --year 2026 --no-churn
 *
 * Writes webapp/src/lib/data/<year>.json and is NOT run in CI: it needs a token and
 * (optionally) local clones, and the site build must never fail because GitHub is down.
 *
 * What is authoritative for what (see "sources" in the output):
 *   repos / created dates / languages / stars   -> GitHub REST (public repos only)
 *   generated-with-genproj + capability tags    -> the repo description text
 *   commits / added / deleted                   -> `git log --numstat` over the local clone
 *   notes / agents / machine facts              -> curated by hand in the committed JSON
 *
 * Private repos are excluded by construction: /users/<owner>/repos without a token
 * returns public repos only, and anything flagged private is dropped and counted in
 * `excludedPrivate` (never named).
 *
 * Curated blocks already in the output file (machines, timeline, highlights, posts,
 * technologies, traffic, fleet, notes) are PRESERVED — this script only replaces the
 * derived blocks (generated, totals, monthly, languages, repos, churn, sources).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(HERE, '..');

const arg = (name, fallback) => {
	const i = process.argv.indexOf(`--${name}`);
	return i === -1 ? fallback : process.argv[i + 1];
};

const OWNER = arg('owner', 'nickbrett1');
const YEAR = Number(arg('year', 2026));
const OUT = resolve(arg('out', join(REPO_ROOT, 'webapp/src/lib/data', `${YEAR}.json`)));
const CLONES = arg('clones', null);
const NO_CHURN = process.argv.includes('--no-churn');
const FROM = `${YEAR}-01-01T00:00:00Z`;
const TO = `${YEAR + 1}-01-01T00:00:00Z`;

function ghToken() {
	if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
	try {
		return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim();
	} catch {
		return null;
	}
}

async function ghJson(url, token) {
	const headers = { Accept: 'application/vnd.github+json' };
	if (token) headers.Authorization = `Bearer ${token}`;
	const res = await fetch(url, { headers });
	if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${url}`);
	return res.json();
}

async function listRepos(token) {
	const all = [];
	for (let page = 1; page <= 10; page++) {
		const batch = await ghJson(
			`https://api.github.com/users/${OWNER}/repos?per_page=100&page=${page}&type=owner&sort=created`,
			token
		);
		all.push(...batch);
		if (batch.length < 100) break;
	}
	return all;
}

/** "A Doppler, docker, … project generated with genproj" -> [capabilities] | null */
function capabilityTags(description) {
	const m = /^(.*?)\s+project generated with genproj$/i.exec(description ?? '');
	if (!m) return null;
	return m[1]
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);
}

function monthKey(iso) {
	return iso.slice(0, 7);
}

function sumChurnForClone(dir) {
	let commits = 0;
	let added = 0;
	let deleted = 0;
	let raw;
	try {
		raw = execFileSync(
			'git',
			[
				'-C',
				dir,
				'log',
				`--since=${FROM}`,
				`--until=${TO}`,
				'--no-merges',
				'--numstat',
				'--format=@@@%H'
			],
			{ encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }
		);
	} catch {
		return null;
	}
	for (const line of raw.split('\n')) {
		if (line.startsWith('@@@')) {
			commits++;
			continue;
		}
		if (!line) continue;
		const [a, d] = line.split('\t');
		if (a === '-' || d === '-') continue; // binary
		added += Number(a) || 0;
		deleted += Number(d) || 0;
	}
	return { commits, added, deleted };
}

async function main() {
	const token = ghToken();
	const raw = await listRepos(token);

	// Guard: never let a private repo into the data file, not even silently.
	const privateOnes = raw.filter((r) => r.private);
	const publicRepos = raw.filter((r) => !r.private && !r.fork);

	const inYear = publicRepos.filter((r) => r.created_at >= FROM && r.created_at < TO);

	// Which public repos did the year create vs. carry in from before?
	const beforeYear = publicRepos.filter((r) => r.created_at < FROM);

	const repos = inYear
		.map((r) => {
			const caps = capabilityTags(r.description);
			return {
				name: r.name,
				createdAt: r.created_at.slice(0, 10),
				language: r.language ?? null,
				stars: r.stargazers_count ?? 0,
				url: r.html_url,
				description: r.description ?? null,
				genproj: caps !== null,
				capabilities: caps ?? undefined,
				archived: r.archived ?? false
			};
		})
		.sort((a, b) => a.createdAt.localeCompare(b.createdAt));

	// Optional churn from local clones.
	let chunks = [];
	if (!NO_CHURN && CLONES && existsSync(CLONES)) {
		const names = new Set(repos.map((r) => r.name));
		for (const entry of readdirSync(CLONES)) {
			if (!names.has(entry)) continue;
			const dir = join(CLONES, entry);
			if (!existsSync(join(dir, '.git'))) continue;
			const c = sumChurnForClone(dir);
			if (c) chunks.push({ name: entry, ...c });
		}
		for (const repo of repos) {
			const c = chunks.find((x) => x.name === repo.name);
			if (c) Object.assign(repo, { commits: c.commits, added: c.added, deleted: c.deleted });
		}
	}

	const monthly = [];
	for (let m = 1; m <= 12; m++) {
		const key = `${YEAR}-${String(m).padStart(2, '0')}`;
		monthly.push({ month: key, created: inYear.filter((r) => monthKey(r.created_at) === key).length });
	}

	const langMap = new Map();
	for (const r of repos) {
		const key = r.language ?? 'none';
		langMap.set(key, (langMap.get(key) ?? 0) + 1);
	}
	const languages = [...langMap.entries()]
		.map(([name, count]) => ({ name, count }))
		.sort((a, b) => b.count - a.count);

	const genprojCount = repos.filter((r) => r.genproj).length;

	// Preserve hand-curated blocks from the committed file.
	let existing = {};
	if (existsSync(OUT)) {
		try {
			existing = JSON.parse(readFileSync(OUT, 'utf8'));
		} catch {
			existing = {};
		}
	}

	const churnDone = chunks.length > 0;
	const totals = {
		...(existing.totals ?? {}),
		publicRepos: publicRepos.length,
		reposCreated: inYear.length,
		genprojGenerated: genprojCount,
		reposBeforeYear: beforeYear.length,
		...(churnDone
			? {
					commits: chunks.reduce((a, c) => a + c.commits, 0),
					added: chunks.reduce((a, c) => a + c.added, 0),
					deleted: chunks.reduce((a, c) => a + c.deleted, 0)
				}
			: {})
	};

	const out = {
		...existing,
		generated: new Date().toISOString().slice(0, 10),
		year: YEAR,
		sources: {
			owner: OWNER,
			window: { from: FROM, to: TO },
			repoMetadata: 'GitHub REST /users/<owner>/repos (public only)',
			churn: churnDone
				? `git log --numstat --no-merges over local clones in ${CLONES} (${chunks.length} repos; --author not used: all commits in these repos are the owner's)`
				: 'not collected (pass --clones <dir>)',
			capabilities: 'genproj capability tags parsed from the repo description',
			curated: 'machines, timeline, highlights, posts, technologies, traffic, fleet, notes are hand-written',
			excludedPrivateCount: privateOnes.length
		},
		totals,
		monthly,
		languages,
		churn: churnDone ? chunks : undefined,
		repos
	};

	// repo->post mapping is curated: keep any `post`/`tagline` fields already written.
	if (existing.repos) {
		const byName = new Map(existing.repos.map((r) => [r.name, r]));
		for (const repo of out.repos) {
			const prev = byName.get(repo.name);
			if (!prev) continue;
			if (prev.tagline) repo.tagline = prev.tagline;
			if (prev.post) repo.post = prev.post;
		}
	}

	writeFileSync(OUT, `${JSON.stringify(out, null, '\t')}\n`);
	console.log(
		`wrote ${OUT}: ${out.repos.length} repos created in ${YEAR}, ${genprojCount} genproj-generated, ` +
			`${publicRepos.length} public repos total` +
			(churnDone ? `, churn from ${chunks.length} clones` : '') +
			`, ${privateOnes.length} private excluded`
	);
}

main().catch((err) => {
	console.error(err);
	process.exitCode = 1;
});
