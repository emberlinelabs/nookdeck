#!/bin/sh
# Rebuild the web apps and embed them in the agent. A running `bun run dev` restarts by itself; with none, start it.
# shortcut: looks for the agent on the default port 7420 only.
set -e
cd "$(dirname "$0")"
bun run build:web
bun run gen-assets
lsof -nP -iTCP:7420 -sTCP:LISTEN >/dev/null || exec bun run dev
