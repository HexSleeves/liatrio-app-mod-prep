#!/usr/bin/env bash
set -euo pipefail

DRIFT_PATH="apps/api/drizzle"

if [ -n "$(git status --porcelain "$DRIFT_PATH")" ]; then
  echo "::error::Schema changed but migrations not committed."
  echo "Run: pnpm --filter @repo/api db:generate, then commit the result."
  git status --porcelain "$DRIFT_PATH"
  echo "----- diff -----"
  git diff "$DRIFT_PATH"
  exit 1
fi

echo "No migration drift."
