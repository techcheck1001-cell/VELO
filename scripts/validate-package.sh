#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
package=build/armv7-release/velo-tv_armv7.vpkg
test -s "$package"
vega exec vpt validate "$package"
info=$(vega exec vpt info --json "$package")
printf '%s\n' "$info" | jq -e '.id == "org.velo.tv" and .title == "VELO" and .version == "0.1.0" and .build_number == 1'
contents=$(vega exec vpt show-contents "$package")
for entry in bundle/index.hermes.bundle meta-info/signature/digest.json.sig manifest.toml; do
  grep -Fxq "$entry" <<< "$contents"
done
manifest=$(vega exec vpt dump "$package" manifest.toml)
for item in org.velo.tv.main /com.amazon.vega.os@IVega_2_0 /com.amazon.kepler.webview_4@IWebview_4; do
  grep -Fq "$item" <<< "$manifest"
done
mkdir -p artifacts
cp "$package" artifacts/
(cd artifacts && sha256sum velo-tv_armv7.vpkg > SHA256SUMS && sha256sum -c SHA256SUMS)
