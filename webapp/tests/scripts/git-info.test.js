import { describe, it, expect, afterEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { getGitInfo, runGit } from '../../scripts/git-info.js';

function makeTempDir() {
	return fs.mkdtempSync(path.join(os.tmpdir(), 'ftn-git-info-'));
}

function initGitRepo(dir) {
	execFileSync('git', ['init', '-q', '-b', 'main'], { cwd: dir });
	execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: dir });
	execFileSync('git', ['config', 'user.name', 'Test User'], { cwd: dir });
	fs.writeFileSync(path.join(dir, 'file.txt'), 'hello');
	execFileSync('git', ['add', 'file.txt'], { cwd: dir });
	execFileSync('git', ['commit', '-q', '-m', 'init'], { cwd: dir });
}

describe('getGitInfo', () => {
	const originalPath = process.env.PATH;
	const tempDirs = [];

	afterEach(() => {
		process.env.PATH = originalPath;
		for (const dir of tempDirs.splice(0)) {
			fs.rmSync(dir, { recursive: true, force: true });
		}
	});

	it('uses Buildkite env vars when the checkout is detached or git fails', () => {
		const info = getGitInfo({
			env: {
				BUILDKITE_BRANCH: 'main',
				BUILDKITE_COMMIT: '3c020657b1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6'
			},
			// Empty dir has no git repo, so git lookups return ''.
			cwd: makeTempDir(),
			git: () => ''
		});

		expect(info.branchName).toBe('main');
		expect(info.commitHash).toBe('3c02065');
		expect(info.commitHash).not.toBe('unknown');
		expect(info.branchName).not.toBe('unknown');
	});

	it('falls back to GitHub env vars', () => {
		const info = getGitInfo({
			env: { GITHUB_HEAD_REF: 'feature/test', GITHUB_SHA: 'abcdef1234567890' },
			git: () => ''
		});

		expect(info.branchName).toBe('feature/test');
		expect(info.commitHash).toBe('abcdef1');
	});

	it('falls back to git for local builds', () => {
		const dir = makeTempDir();
		tempDirs.push(dir);
		initGitRepo(dir);

		const info = getGitInfo({ env: {}, cwd: dir });

		expect(info.branchName).toBe('main');
		expect(info.commitHash).toMatch(/^[0-9a-f]{7}$/);
		expect(info.commitHash).not.toBe('unknown');
	});

	it('queries git for commit and branch when no env vars are set', () => {
		const calls = [];
		const info = getGitInfo({
			env: {},
			cwd: '/tmp/ignored',
			git: (args) => {
				calls.push(args);
				if (args[0] === 'rev-parse') return '1234567890abcdef';
				if (args[0] === 'branch') return 'local-branch';
				return '';
			}
		});

		expect(calls).toEqual([
			['rev-parse', 'HEAD'],
			['branch', '--show-current']
		]);
		expect(info.branchName).toBe('local-branch');
		expect(info.commitHash).toBe('1234567');
	});

	it('runGit disables git safe.directory checks', () => {
		const dir = makeTempDir();
		tempDirs.push(dir);

		const argsFile = path.join(dir, 'args.txt');
		const fakeGit = path.join(dir, 'git');
		fs.writeFileSync(
			fakeGit,
			`#!/bin/sh\nprintf '%s\\n' "$@" > ${JSON.stringify(argsFile)}\necho ok\n`,
			{ mode: 0o755 }
		);
		process.env.PATH = `${dir}${path.delimiter}${originalPath}`;

		expect(runGit(['rev-parse', 'HEAD'], dir)).toBe('ok');
		const args = fs.readFileSync(argsFile, 'utf8').trim().split('\n');
		expect(args.slice(0, 2)).toEqual(['-c', 'safe.directory=*']);
		expect(args.slice(2)).toEqual(['rev-parse', 'HEAD']);
	});
});
