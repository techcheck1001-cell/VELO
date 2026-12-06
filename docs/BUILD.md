# Build the ARMv7 release

## Toolchain

The verified build used an x86_64 Ubuntu 22.04 userspace, Vega SDK 2.0.15159, Vega CLI 1.4.10, and Node 22.22.0 with npm 10.9.4. The SDK checks platform dependencies and npm ci uses the committed lockfile. The lock selects React Native for Vega 4.0.2+rn0.83.0 and WebView 4.0.5.

The cloud host had two cgroup CPU cores, an 8 GiB memory limit and 7.5 GiB initially available. The SDK occupied about 3.8 GiB after install. Its compressed installer temporarily used another 1.2 GiB. Leave space for Ubuntu packages, the npm cache and the build. GitHub's standard Ubuntu runner is the configured CI target. [Amazon CI](https://developer.amazon.com/docs/vega/2.0/continuous-integration) · [GitHub runner sizes](https://docs.github.com/en/actions/reference/runners/github-hosted-runners)

## Ubuntu setup

Install Node from the version in .nvmrc. Use the system package manager for curl, ca-certificates, tar, jq, build-essential and lz4. Review Amazon's SDK license and installation instructions before installation. The workflow fetches and checksums the installer before executing it. [SDK setup](https://developer.amazon.com/docs/vega/2.0/install-vega-sdk) · [Program Materials License Agreement](https://developer.amazon.com/support/legal/pml)

```sh
export NONINTERACTIVE=true SKIP_VVD_INSTALL=true VEGA_SDK_VERSION=2.0.15159
curl -fsSL https://sdk-installer.vega.labcollab.net/get_vvm.sh -o /tmp/get_vvm.sh
sha256sum /tmp/get_vvm.sh
# The reviewed script's SHA-256 is 817e9d4d6fcee9a48abd9cb292eb5844299b41f8759134b8e64dea69a929186c.
bash /tmp/get_vvm.sh
source ~/vega/env
vega -v
bash scripts/build.sh
```

In rootless Docker the SDK archive can refer to unmapped owners. Export `TAR_OPTIONS=--no-same-owner` for installation to keep local ownership. The successful Docker run used the official CLI 1.4.10 and `vega sdk install 2.0.15159 --non-interactive` with this option. The VVD was skipped. In containers that need a proxy CA, pass the host trust bundle through the normal curl, Node and Git CA settings.

The script verifies toolchain versions, runs `vega project install --fix`, uses `npm ci`, runs doctor, TypeScript, ESLint and Jest, then invokes `react-native build-vega --build-type Release --target armv7`. Amazon VPT checks the package, the manifest and Hermes payload. The script writes the package and its checksum under `artifacts/`.

## GitHub Actions

Use the **VELO ARMv7 release** workflow. It runs on manual dispatch and relevant pushes to main. It uses a standard Ubuntu 22.04 runner label, pinned action revisions, a lockfile-based npm cache, read-only repository permissions and a 60-minute job timeout. The package, checksum and diagnostics are downloadable from the run for seven days.

The first [hosted ARMv7 build](https://github.com/techcheck1001-cell/VELO/actions/runs/47659763001) passed all 23 tests and validated the release package. Use the [current versioned download](../downloads/0.1.1) for the ARMv7 test package and its checksum.

The manual **Hosted trailer in desktop Chrome** workflow opens the same first-party player link as the VELO menu and injects the same TV navigation script. It starts with a fresh browser profile, checks video dimensions and duration, pauses, seeks and enters fullscreen. The workflow also injects the navigation script before the document exists and sends keyboard equivalents of the remote keys on the live home page. Both checks use desktop Chrome. [First successful run](https://github.com/techcheck1001-cell/VELO/actions/runs/47659978638)

## Apple Silicon virtual-device test

On an Apple Silicon Mac with the Vega SDK and virtual device image installed, run the smoke test from the repository root. It checks host virtualization, validates the checksum of the published aarch64 package, starts or reuses the virtual device, installs VELO and checks that it remains running after ten seconds. [aarch64 package](../downloads/0.1.1/velo-tv_aarch64.vpkg) · [Checksum](../downloads/0.1.1/SHA256SUMS-aarch64) · [Amazon VVD guide](https://developer.amazon.com/docs/vega/2.0/run-apps)

```sh
source ~/vega/env
bash scripts/test-virtual-device.sh
```

The script leaves the virtual device open. Confirm that the WebView displays Stremio, use the emulator’s arrow keys, Enter and Back, then select **Play Sintel test trailer** from the VELO menu. Record the rendered page and playback in the [test matrix](TEST_PLAN.md).

The `--check-host` option runs only the host preflight. The standard GitHub `macos-15` runner reported `Darwin arm64` and unavailable hypervisor support, which prevents the VVD from booting. [Preflight log](https://github.com/techcheck1001-cell/VELO/actions/runs/47662146610) · [GitHub runner limitations](https://docs.github.com/en/actions/reference/runners/github-hosted-runners#limitations-for-arm64-macos-runners)
