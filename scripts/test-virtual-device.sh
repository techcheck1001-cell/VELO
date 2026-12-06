#!/usr/bin/env bash
set -euo pipefail

if (( $# > 1 )) || { (( $# == 1 )) && [[ $1 != --check-host ]]; }; then
  printf 'Usage: bash scripts/test-virtual-device.sh [--check-host]\n' >&2
  exit 2
fi

host_os=$(uname -s)
host_arch=$(uname -m)
printf 'Host: %s %s\n' "$host_os" "$host_arch"
if [[ $host_os != Darwin || $host_arch != arm64 ]]; then
  printf 'BLOCKED: VELO needs a native Apple Silicon macOS host for virtual WebView testing.\n' >&2
  exit 2
fi

hv_support=$(sysctl -n kern.hv_support 2>/dev/null || true)
printf 'Hypervisor support: %s\n' "${hv_support:-unavailable}"
if [[ $hv_support != 1 ]]; then
  printf 'BLOCKED: macOS does not expose hardware virtualization to this host.\n' >&2
  exit 2
fi
if [[ ${1:-} == --check-host ]]; then
  printf 'PASS: Apple Silicon host exposes hardware virtualization.\n'
  exit 0
fi

if ! command -v vega >/dev/null; then
  printf 'BLOCKED: load the installed Vega SDK environment before running the test.\n' >&2
  exit 2
fi

repo_dir=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
package_dir="$repo_dir/downloads/0.1.1"
package="$package_dir/velo-tv_aarch64.vpkg"
component=org.velo.tv.main

printf '\nVerify the published aarch64 package\n'
(cd "$package_dir" && shasum -a 256 -c SHA256SUMS-aarch64)
vega -v
vega exec vpt validate "$package"

printf '\nFind or start the virtual device\n'
if ! vega device info -d VirtualDevice >/dev/null 2>&1; then
  vega virtual-device start --timeout 240
fi

printf '\nInstall and launch VELO on the virtual device\n'
vega run-app "$package" "$component" -d VirtualDevice

printf '\nCheck the component after 10 seconds\n'
sleep 10
running_apps=$(vega device running-apps -d VirtualDevice)
printf '%s\n' "$running_apps"
if ! grep -Fq "$component" <<< "$running_apps"; then
  printf 'FAIL: VELO is missing from the virtual device running-app list.\n' >&2
  exit 1
fi

printf 'PASS: VELO remained running on the virtual device.\n'
printf 'The device is open for verifying the visible WebView, remote input and trailer playback.\n'
