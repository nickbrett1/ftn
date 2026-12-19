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
 *   "since": "2026-11-19T16:00:00Z",
 *   "source": "phoenix",
 *   "attribution": {
 *     "method": "a2a-dispatch-window",
 *     "totalGooseCalls": 100,
 *     "reportedCalls": 40,
 *     "excludedCalls": 5,
 *     "unknownAgentCalls": 0,
 *     "unattributedCalls": 55,
 *     "ambiguousCalls": 3
 *   },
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
 * `attribution` accounts for every goose call exactly once: reportedCalls
 * appear in `buckets`, excludedCalls went to a private repo, unknownAgentCalls
 * had a dispatch to an agent id not in the LiteLLM registry, and
 * unattributedCalls are goose traffic that bypassed A2A (direct CLI use) so no
 * project can be named. The four sum to totalGooseCalls.
 *
 * `ambiguousCalls` is a subset of reportedCalls + excludedCalls +
 * unknownAgentCalls: those calls sat inside overlapping dispatch windows of
 * more than one agent, and the narrowest window was used. It is the measure of
 * how much per-agent attribution rests on window geometry.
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
