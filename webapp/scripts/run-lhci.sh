#!/bin/bash
# Exit on error
set -e

# Temporarily remove "ai" binding to prevent Wrangler from requiring remote Cloudflare authentication during local preview
if [ -f wrangler.jsonc ]; then
    echo "⚠️  Temporarily removing 'ai' binding from wrangler.jsonc for Lighthouse run..."
    cp wrangler.jsonc wrangler.jsonc.bak
    # wrangler.jsonc is JSONC: strip whole-line // comments before jq (1.6 rejects them)
    sed 's|^[[:space:]]*//.*$||' wrangler.jsonc.bak | jq 'del(.ai) | del(.env[].ai)' > wrangler.jsonc
fi

echo "🚀 Starting SvelteKit preview server..."
# Disable Miniflare's dev registry. Wrangler's getPlatformProxy (used by
# adapter-cloudflare during preview) points Miniflare at the shared dev registry
# directory and starts a chokidar/inotify watcher on it. On a busy CI host the
# inotify instance limit is exhausted, so the watcher throws
# `EMFILE: too many open files, watch '.../.wrangler/registry'` and kills the
# preview server before Lighthouse can run (build #654). An empty
# WRANGLER_REGISTRY_PATH makes Miniflare treat the dev registry as disabled —
# exactly what we want: preview serves a single Worker and has no need to
# discover other wrangler dev sessions.
export WRANGLER_REGISTRY_PATH=""
# Start server in the background
LIGHTHOUSE_ENABLED=true npx vite preview --host 127.0.0.1 --port 4173 &
SERVER_PID=$!

# Ensure the server process is killed and wrangler.jsonc is restored when the script exits
cleanup() {
    echo "🧹 Cleaning up preview server (PID $SERVER_PID)..."
    kill $SERVER_PID || true
    if [ -f wrangler.jsonc.bak ]; then
        echo "🔄 Restoring original wrangler.jsonc..."
        mv wrangler.jsonc.bak wrangler.jsonc
    fi
}
trap cleanup EXIT

echo "⏳ Waiting for server to respond on http://127.0.0.1:4173/..."
MAX_ATTEMPTS=30
ATTEMPT=0
while true; do
    if curl -s -f http://127.0.0.1:4173/ > /dev/null; then
        echo "✅ Server is ready and pre-warmed!"
        break
    fi
    ATTEMPT=$((ATTEMPT + 1))
    if [ $ATTEMPT -ge $MAX_ATTEMPTS ]; then
        echo "❌ Timeout waiting for server to respond"
        exit 1
    fi
    sleep 1
done

echo "📊 Running Lighthouse CI..."
npx lhci autorun --config=./.lighthouserc.cjs
