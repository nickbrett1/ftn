import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from '../../../../src/routes/api/agent-usage/+server.js';
import * as auth from '../../../../src/lib/server/require-user.js';

vi.mock('../../../../src/lib/server/require-user.js', () => ({
	requireUser: vi.fn()
}));

const SNAPSHOT = {
	generatedAt: '2026-12-19T16:00:00Z',
	windowDays: 30,
	since: '2026-11-19T00:00:00Z',
	source: 'phoenix',
	attribution: {
		method: 'a2a-dispatch-window',
		totalGooseCalls: 100,
		attributedCalls: 40,
		unattributedCalls: 60
	},
	excludedPrivateRepos: ['bd', 'dagu-dags', 'marketdata-requests', 'openclaw-nas', 'tdarr-nas'],
	buckets: [
		{
			id: 'ftn',
			kind: 'project',
			agents: [],
			days: [{ day: '2026-12-18', calls: 10, prompt_tokens: 1000, completion_tokens: 100 }],
			totals: { calls: 10, prompt_tokens: 1000, completion_tokens: 100 }
		}
	]
};

function makeBucket(body) {
	return {
		get: vi.fn().mockResolvedValue(
			body === null
				? null
				: {
						text: vi.fn().mockResolvedValue(JSON.stringify(body))
					}
		)
	};
}

describe('/api/agent-usage', () => {
	let event;

	beforeEach(() => {
		vi.resetAllMocks();
		auth.requireUser.mockResolvedValue(undefined);
		event = { platform: { env: { R2_WDI: makeBucket(SNAPSHOT) } } };
	});

	it('returns the snapshot', async () => {
		const response = await GET(event);
		const data = await response.json();

		expect(response.status).toBe(200);
		expect(data).toEqual(SNAPSHOT);
	});

	it('reads from the agent-usage snapshot key', async () => {
		await GET(event);

		expect(event.platform.env.R2_WDI.get).toHaveBeenCalledWith('agent-usage/snapshot.json');
	});

	it('returns 401 when unauthenticated', async () => {
		auth.requireUser.mockResolvedValue(
			Response.json({ error: 'Not authenticated' }, { status: 401 })
		);

		const response = await GET(event);

		expect(response.status).toBe(401);
		expect(event.platform.env.R2_WDI.get).not.toHaveBeenCalled();
	});

	it('returns 404 when the snapshot has not been written', async () => {
		event.platform.env.R2_WDI = makeBucket(null);

		const response = await GET(event);

		expect(response.status).toBe(404);
	});

	it('returns 500 when the R2 binding is missing', async () => {
		event.platform.env = {};

		const response = await GET(event);

		expect(response.status).toBe(500);
	});

	it('returns 500 when the snapshot is not valid JSON', async () => {
		event.platform.env.R2_WDI = {
			get: vi.fn().mockResolvedValue({ text: vi.fn().mockResolvedValue('not json') })
		};

		const response = await GET(event);

		expect(response.status).toBe(500);
	});
});
