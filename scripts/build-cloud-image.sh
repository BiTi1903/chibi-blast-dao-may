#!/usr/bin/env bash
# Build from the committed runtime only. Never send a checkout or cloud credentials to Docker.
set -euo pipefail
cd "$(dirname "$0")/.."
sha=$(git rev-parse HEAD)
git archive "$sha" -- package.json production.json server.mjs firestore.mjs worker drizzle public scripts/cloud-run.Dockerfile \
  ':(exclude)public/*.apk' ':(exclude)public/check-local.html' |
  docker build -f scripts/cloud-run.Dockerfile -t "chibi:$sha" -
