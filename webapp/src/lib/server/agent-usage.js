// webapp/src/lib/server/agent-usage.js
//
// Reads the agent-usage snapshot out of the wdi R2 bucket.
//
// The snapshot is written by scripts/agent-usage-snapshot.py, which runs on
// ryzen (where Phoenix and LiteLLM live) on a schedule. The Worker only ever
// reads it — it never talks to Phoenix, which is on the LAN/tailnet.

export const AGENT_USAGE_KEY = 'agent-usage/snapshot.json';

/**
 * Fetch the snapshot object.
 *
 * @param {object} platform - SvelteKit `platform` (Cloudflare bindings).
 * @returns {Promise<object|null>} the parsed snapshot, or null when the object
 *   has not been written yet.
 */
export async function fetchAgentUsageSnapshot(platform) {
	const bucket = platform?.env?.R2_WDI;
	if (!bucket) {
		throw new Error('R2_WDI binding is not available');
	}

	const object = await bucket.get(AGENT_USAGE_KEY);
	if (!object) {
		return null;
	}

	const text = await object.text();
	return JSON.parse(text);
}
