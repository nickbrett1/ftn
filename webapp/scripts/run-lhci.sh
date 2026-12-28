#!/bin/bash
# Exit on error
set -e

# Temporarily remove "ai" and "services" bindings from wrangler.jsonc for the
# local preview:
#  - "ai" binds to a remote Cloudflare account, so Wrangler requires auth.
#  - "services" (GENPROJ) makes Miniflare start its dev-registry chokidar
#    watcher on the shared ~/.wrangler/registry directory. On a busy CI host the
#    inotify instance limit is exhausted and the watcher throws
#    `EMFILE: too many open files, watch '.../.wrangler/registry'`, killing the
#    preview server before Lighthouse can run (build #654). With no service
#    bindings Miniflare doesn't watch anything at all. The app falls back to the
#    public origin (or doesn't need GENPROJ) when the binding is absent, and the
#    page Lighthouse audits doesn't use it.
# KNOWN LIMITATION: disabling the dev registry via WRANGLER_REGISTRY_PATH=""
# instead fails at startup — without the registry Miniflare has no proxy for the
# GENPROJ service binding ("refers to a service ... but no such service is
# defined", build #656).
if [ -f wrangler.jsonc ]; then
    echo "⚠️  Temporarily removing 'ai' and 'services' bindings from wrangler.jsonc for Lighthouse run..."
    cp wrangler.jsonc wrangler.jsonc.bak
    # wrangler.jsonc is JSONC: strip whole-line // comments before jq (1.6 rejects them)
    sed 's|^[[:space:]]*//.*$||' wrangler.jsonc.bak | jq 'del(.ai) | del(.env[].ai) | del(.services) | del(.env[].services)' > wrangler.jsonc
fi

echo "🚀 Starting SvelteKit preview server..."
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
