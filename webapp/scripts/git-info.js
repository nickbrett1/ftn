import { execFileSync } from 'node:child_process';

/**
 * Run a git command, tolerating environments where git refuses to work
 * (e.g. a container running against a repo owned by another uid, where
 * git complains about "dubious ownership" unless safe.directory is set).
 *
 * @param {string[]} args
 * @param {string} cwd
 * @returns {string} trimmed stdout, or '' when the command fails
 */
export function runGit(args, cwd = process.cwd()) {
	try {
		return execFileSync('git', ['-c', 'safe.directory=*', ...args], {
			cwd,
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore']
		}).trim();
	} catch {
		return '';
	}
}

function firstNonEmpty(...values) {
	for (const value of values) {
		if (typeof value === 'string' && value.trim()) return value.trim();
	}
	return '';
}

function shortCommit(commit) {
	return commit ? commit.slice(0, 7) : '';
}

/**
 * Resolve the branch and commit for build-time stamping.
 *
 * CI providers set the branch/commit explicitly in the environment, which is
 * more reliable than asking git: Buildkite checkouts are often detached and
 * containers can fail git's ownership check. Environment variables therefore
 * win, and git is used as the fallback for local builds.
 *
 * @param {object} [options]
 * @param {NodeJS.ProcessEnv} [options.env]
 * @param {string} [options.cwd]
 * @param {(args: string[], cwd: string) => string} [options.git]
 * @returns {{ commitHash: string, branchName: string, buildTime: string }}
 */
export function getGitInfo({ env = process.env, cwd = process.cwd(), git = runGit } = {}) {
	const gitLookup = (...args) => git(args, cwd);

	const commit = firstNonEmpty(
		env.BUILDKITE_COMMIT,
		env.GITHUB_SHA,
		env.CF_PAGES_COMMIT_SHA,
		env.WORKERS_CI_COMMIT,
		env.CI_COMMIT_SHA,
		gitLookup('rev-parse', 'HEAD')
	);
	// `git rev-parse --short` returns 7 characters already; CI variables hold
	// the full SHA, so normalise both to the same short form.
	const commitHash = shortCommit(commit);

	const branch = firstNonEmpty(
		env.BUILDKITE_BRANCH,
		env.GITHUB_HEAD_REF,
		env.GITHUB_REF_NAME,
		env.CF_PAGES_BRANCH,
		env.WORKERS_CI_BRANCH,
		env.CI_COMMIT_BRANCH,
		gitLookup('branch', '--show-current')
	);

	return {
		commitHash: commitHash || 'unknown',
		branchName: branch || 'unknown',
		buildTime: new Date().toISOString()
	};
}
