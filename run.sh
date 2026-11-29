#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"

HOST="${HOST:-127.0.0.1}"
PORT="${PORT:-8080}"

exec python3 -m http.server "$PORT" --bind "$HOST" --directory dist
