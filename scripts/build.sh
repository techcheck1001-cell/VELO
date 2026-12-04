#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
test "$(node --version)" = "v$(cat .nvmrc)"
version_info=$(vega -v --json)
printf '%s\n' "$version_info"
expected=$(node -p "require('./vega-sdk-requirements.json').vegaSdkVersion")
printf '%s' "$version_info" | jq -e --arg version "$expected" '.sdkInstalled == true and (.sdkVersion | split("@") | last) == $version' >/dev/null
vega project install --fix
npm ci --no-audit --no-fund
vega project doctor
npm run typecheck
npm run lint
npm test
npm run build
bash scripts/validate-package.sh
