/**
 * @fileoverview Guards for the build-speed changes.
 *
 *   * `code_test` runs in parallel with `build` (it never reads build
 *     artifacts), so deploy must depend on BOTH.
 *   * the lockfile drift check is gated on dependency-manifest changes, so a
 *     route-only diff does not spend ~35s re-resolving package-lock.json.
 *   * deploy downloads only `.svelte-kit/cloudflare/**`, which is all wrangler
 *     uploads.
 */

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');
const read = (...parts) => fs.readFileSync(path.join(repoRoot, ...parts), 'utf8');

const heavyYml = read('.buildkite', 'steps', 'heavy.yml');
const productionYml = read('.buildkite', 'steps', 'deploy-production.yml');
const previewYml = read('.buildkite', 'steps', 'deploy-preview.yml');
const bootstrap = read('.buildkite', 'bootstrap.sh');
const lockCheck = read('.buildkite', 'scripts', 'lockfile-drift-check.sh');

function stepBlock(yml, key) {
	const start = yml.indexOf(`key: ${key}`);
	expect(start).toBeGreaterThan(-1);
	const next = yml.indexOf('\n  - label:', start);
	return yml.slice(start, next === -1 ? undefined : next);
}

describe('build speed', () => {
	it('runs code_test in parallel with build', () => {
		expect(stepBlock(heavyYml, 'code_test')).not.toMatch(/^\s+depends_on:/m);
	});

	it('makes deploy wait for both build and code_test', () => {
		for (const yml of [productionYml, previewYml]) {
			const block = stepBlock(yml, yml.includes('deploy_preview') ? 'deploy_preview' : 'deploy');
			expect(block).toMatch(/depends_on:[\s\S]*?-\s*build\b/);
			expect(block).toMatch(/depends_on:[\s\S]*?-\s*code_test\b/);
		}
	});

	it('downloads the whole .svelte-kit tree for deploy', () => {
		// `_worker.js` imports ../output/server/index.js and
		// ../cloudflare-tmp/manifest.js, so trimming the download breaks wrangler
		// (build #576).
		for (const yml of [productionYml, previewYml]) {
			expect(yml).toContain('"webapp/.svelte-kit/**"');
		}
	});

	it('substitutes the lockfile check flag from bootstrap', () => {
		expect(heavyYml).toContain('LOCKFILE_DRIFT_CHECK: "__LOCKFILE_CHECK__"');
		expect(bootstrap).toContain('__LOCKFILE_CHECK__');
	});

	it('skips the lockfile drift check unless manifests changed', () => {
		expect(lockCheck).toContain('LOCKFILE_DRIFT_CHECK');
		expect(lockCheck).toMatch(/exit 0/);
	});
});
