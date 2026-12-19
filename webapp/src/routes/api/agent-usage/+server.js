// webapp/src/routes/api/agent-usage/+server.js
import { json } from '@sveltejs/kit';
import { requireUser } from '$lib/server/require-user.js';
import { fetchAgentUsageSnapshot } from '$lib/server/agent-usage.js';

/**
 * Agent Usage API Endpoint
 *
 * Returns per-project goose/agent LLM usage, read from a snapshot in the wdi
 * R2 bucket that scripts/agent-usage-snapshot.py writes on ryzen.
 *
 * Usage:
 * GET /api/agent-usage
 *
 * Returns the snapshot verbatim:
 * {
 *   "generatedAt": "2026-12-19T16:00:00Z",
 *   "windowDays": 30,
 *   "since": "2026-11-19T00:00:00Z",
 *   "source": "phoenix",
 *   "attribution": { "method": "a2a-dispatch-window", "totalGooseCalls": 0,
 *                    "attributedCalls": 0, "unattributedCalls": 0 },
 *   "excludedPrivateRepos": ["bd", "dagu-dags", "marketdata-requests", ...],
 *   "buckets": [
 *     { "id": "ftn", "kind": "project",
 *       "agents": [{ "agent_id": "...", "agent_name": "ftn-dev", "project": "ftn",
 *                    "days": { "2026-12-18": { "calls": 12, "prompt_tokens": 1,
 *                                              "completion_tokens": 1 } } }],
 *       "days": [{ "day": "2026-12-18", "calls": 12, "prompt_tokens": 1,
 *                  "completion_tokens": 1 }],
 *       "totals": { "calls": 12, "prompt_tokens": 1, "completion_tokens": 1 } }
 *   ]
 * }
 *
 * `buckets` holds one entry per public project plus a `host` bucket for the
 * host-level goose agents (which are not project work), sorted by call count.
 * Private repos are excluded by the snapshot script.
 *
 * `attribution.unattributedCalls` is goose traffic that bypassed A2A (direct
 * goose CLI use), so it cannot be attributed to a project — reported rather
 * than hidden.
 */
export async function GET(event) {
	const unauthorized = await requireUser(event);
	if (unauthorized instanceof Response) {
		return unauthorized;
	}

	try {
		const snapshot = await fetchAgentUsageSnapshot(event.platform);
		if (!snapshot) {
			return json({ error: 'No agent usage snapshot available yet' }, { status: 404 });
		}
		return json(snapshot);
	} catch (error) {
		console.error('Failed to read agent usage snapshot:', error);
		return json(
			{ error: 'Failed to read agent usage snapshot', details: error.message },
			{ status: 500 }
		);
	}
}
