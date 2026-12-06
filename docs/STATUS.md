# VELO release status

## VELO 0.1.0

The build ran December 3, 2026, local cloud session time. Package validation and the download bundle were rechecked December 5. The release was compiled from clean checkout `42a3927` with the official SDK in Ubuntu 22.04. Subsequent documentation commits record its evidence.

| Milestone | Result | Evidence |
|---|---|---|
| SDK setup and official Hello World | PASS | SDK 2.0.15159 and CLI 1.4.10. ARMv7 Release template built and passed VPT. [Template verification](evidence/baseline-package.txt) |
| VELO source checks | PASS | TypeScript, ESLint and Vega doctor passed. WebView and React Native system dependencies resolve for OS 2.0. |
| Automated tests | PASS | 23 tests in two suites. Navigation allowlist, scoped browser settings, loading, failure, timeout, retry and bridge handling. Directional focus, Select, text caret and root Back worked on a desktop Chromium test page. |
| VELO ARMv7 Release | PASS | SDK compiled ARMv7 Release. VPT validated `org.velo.tv` / `org.velo.tv.main`, OS 2.0 and the WebView system module. The archive contains the Hermes bundle and SDK digest signature. [Build and checks](evidence/clean-build.txt) |
| Authorized media fixture on desktop | PASS | The downloaded W3C clip played, paused, sought and entered fullscreen in Chromium with local range responses. [Desktop fixture check](evidence/desktop-fixture.txt) |
| Hosted media playback on desktop | PASS | GitHub-hosted Chrome decoded the 52.208-second Sintel trailer through VELO’s Stremio link. Pause, seek and fullscreen passed. An earlier cloud network returned HTTP 403 for a script. [Successful run](https://github.com/techcheck1001-cell/VELO/actions/runs/47659978638) · [Earlier attempt](evidence/desktop-hosted.txt) |
| Advisory scan | FAIL | npm audit reported one moderate underlying glob advisory, propagated to 20 packages. It reported no proposed fix and zero high or critical findings. This concerns the npm build dependency tree. [Registry result](evidence/npm-audit.json) |
| GitHub Actions | PASS | Ubuntu 22.04 compiled and validated ARMv7, passed 23 tests and uploaded the package and checksum. [Build log](https://github.com/techcheck1001-cell/VELO/actions/runs/47659763001) |
| Linux Vega Virtual Device | BLOCKED | GitHub runner passed KVM preflight. The x86_64 virtual device booted, then refused to install VELO because its image lacks the required WebView 4 module. [VVD run](https://github.com/techcheck1001-cell/VELO/actions/runs/47659731299) |
| Fire TV Stick HD | NOT TESTED | Device unavailable. Installability, account handling, runtime navigation and media playback must be tested on the target. |

**Release** `velo-tv_armv7.vpkg`. SHA-256 `f671a75c81b78651bd5e14842a2d4a53413232f82d3d271936d92663393cf799`. [Checksum file](evidence/SHA256SUMS)

## Development ledger

| Step | Commands actually executed and outcome |
|---|---|
| Research and tooling | Fetched the referenced Amazon developer pages and GitHub repository metadata and file contents using curl. Parsed both community manifests with Python tomllib and checked the versions in their npm lockfiles. Ran `npx -y @amazon-devices/amazon-devices-buildertools-mcp@1.0.22 init-context --agent codex --force` in a fresh build container after checking for preexisting configuration. The tool installed steering and official skills. The optional community clone failed TLS certificate verification. The active conversation tool list lacks the installed MCP integration. |
| SDK and baseline | Pulled and started `ubuntu:22.04` in rootless Docker. Downloaded the official CLI and verified its checksum from Amazon's metadata. Ran `vega sdk list-remote`. The first `vega sdk install 2.0.15159 --non-interactive` failed because tar could not restore an unmapped archive UID. Retried with `TAR_OPTIONS=--no-same-owner` and `SKIP_VVD_INSTALL=true`. Verified with `vega -v --json`. Ran the two `vega project generate` commands below. The first baseline bundling attempt used the embedded CLI before SDK registration and stopped after Hermes generation. The retry used the version-manager CLI and built the package. |
| Implementation and tests | Adapted the Amazon WebView template. Ran `vega project update-manifest --os-min 2.0 --os-version 2.0`, `vega project install --fix`, `npm install` to generate the lockfile and `npm ci` to verify it. Ran doctor, typecheck, lint and Jest. Replaced the SDK's interface-only Jest runtime with the React Native test preset while mocking the Vega WebView. Inspected the installed WebView's implementation and configured Back handling at mount. |
| Release | Cloned the source locally and ran `bash scripts/build.sh`. Ran `vega exec vpt validate`, `vpt info`, `vpt show-contents` and `vpt dump` via the SDK in validation. Ran `sha256sum -c SHA256SUMS` on the staged artifact. Checked the workflow YAML with PyYAML, scripts with `bash -n`, and ran `npm audit --omit=dev --json`. Used ffprobe on the authorized fixture. |

```sh
vega project generate --template helloWorld --name velo --packageId org.velo.tv --outputDir /work/baseline
vega project generate --template vegaWebview --name velo --packageId org.velo.tv --outputDir /work/webshell
vega project doctor
./node_modules/.bin/react-native build-vega --build-type Release --target armv7
bash scripts/build.sh
```

The next milestone is physical installation and the authorized H.264/AAC play, pause, seek and fullscreen sequence. Follow [the installation guide](INSTALLATION.md) and record outcomes in the [test matrix](TEST_PLAN.md).

## Repeat builds without hardware • December 5

Rebuilt twice with the pinned SDK, offline npm cache and `bash scripts/build.sh`. Both builds passed all 23 tests, project doctor and VPT validation. Re-cloning the delivered Git bundle into a different directory changed five generated module identifiers. Mapping those identifiers made the JavaScript bundle text identical. Rebuilding at the original path reproduced the JavaScript, Hermes bytecode, manifest and assets byte for byte. Comparing VPT-unpacked contents showed differences only under `meta-info/signature/` for the same-path build. Tar headers also carry build timestamps. The full package hash is specific to each build.

| SHA-256 scope | Value |
|---|---|
| Downloadable original package | `f671a75c81b78651bd5e14842a2d4a53413232f82d3d271936d92663393cf799` |
| Different-path repeat package | `735e6db32c28a49b45a02a4e5d96a4c30c2cc10c76bb4c328f28d0117f1c7293` |
| Same-path repeat package | `400ac9821f20e12b46aade362ad6c334355eff7d290176b89e9766f61667038c` |
| Hermes payload in original and same-path repeat | `c6567c2efea1fe59803595c8dcdf218b22f0733b3b4c9b90c57b0fc58d69a7fd` |

## Virtual device launch attempt • December 5

Built the Linux virtual-device target from the saved source using `react-native build-vega --build-type Release --target x86_64`. Amazon VPT validated the package. SHA-256 `6e5e06577e79a014d1e48f8ee733e26b18d66656664d92c450c6ef222a8c717f`.

Attempted `vega virtual-device start --no-gui --no-gl-accel --timeout 30`. The CLI reported that it could not find the virtual device at the SDK's vvd/images/tv path. The compile-only installation skipped that image. The outer Linux environment also lacks /dev/kvm and exposes neither vmx nor svm CPU flags. No virtual device booted and `vega device list` returned “No devices found.” Disabling OpenGL acceleration changes the graphics path. Amazon documents KVM as a Linux host requirement. [Amazon VVD troubleshooting](https://developer.amazon.com/docs/vega/2.0/kvd-issues)

A separate manual GitHub Actions workflow, **Vega virtual device launch**, requests the virtual image, checks host KVM access, builds x86_64, boots the device, installs VELO and checks the running-app list. Workflow syntax and CLI arguments were checked locally. A successful process check would establish launch only. Navigation, sign-in and playback need separate observations.

## Hosted verification • December 6

- **PASS, build.** Published the prepared source with `git push -u origin main` and dispatched `gh workflow run armv7.yml`. Two GitHub-hosted builds passed typecheck, lint, doctor, all 23 Jest tests, ARMv7 compilation and package validation. The original test binary and its checksum are in [downloads/0.1.0](../downloads/0.1.0). Fetching that binary from the public repository reproduced the SHA-256 listed above. [First build](https://github.com/techcheck1001-cell/VELO/actions/runs/47659763001) · [Second build](https://github.com/techcheck1001-cell/VELO/actions/runs/47659976973)
- **PASS, hosted web player.** Dispatched `gh workflow run hosted-playback.yml`. Headless desktop Chrome opened the app's exact Stremio trailer URL and ran its TV page script. The video decoded frames and advanced, paused, completed a seek to 15 seconds and entered fullscreen. Reported duration was 52.208333 seconds. [Chrome run](https://github.com/techcheck1001-cell/VELO/actions/runs/47659978638)
- **BLOCKED, Linux Vega runtime.** Dispatched `gh workflow run virtual-device.yml`. The official SDK compiled and validated x86_64. The VVD reported “Virtual device ready.” Running `vega run-app build/x86_64-release/velo-tv_x86_64.vpkg org.velo.tv.main -d VirtualDevice` returned exit 254 during installation. The missing module was `/com.amazon.kepler.webview_4@IWebview_4`. App launch, remote interaction, sign-in and playback inside Vega remain unverified. [VVD job](https://github.com/techcheck1001-cell/VELO/actions/runs/47659731299)
- **PASS, aarch64 packaging.** Cross-built the Apple Silicon VVD target using `react-native build-vega --build-type Release --target aarch64`. Amazon VPT validated the package. SHA-256 `d967d76105ca64a8b3b8c90008fb664feba111ede648d89cc713d6075cff60a3`. [Package and checksums](../downloads/0.1.0)
- **Next virtual test.** Boot an Apple Silicon Mac VVD, install the aarch64 build, open the VELO menu with Back and play the trailer using virtual remote input. Use the physical AFTCL001 later for decoder, remote and performance acceptance. [Mac commands](BUILD.md) · [Test matrix](TEST_PLAN.md)

## VELO 0.1.1 • Remote focus fixes

The navigation script now installs the key handler during early injection and waits for the document root before adding its focus style. Directional navigation skips controls with zero opacity, including the hosted page's invisible file-drop input.

- **PASS, local Chromium regression.** Injected the production script with Playwright before the DOM existed. Verified the focus outline, directional movement past a transparent input, Select, text caret movement and Back to the VELO menu bridge.
- **PASS, hosted Chrome.** Injected VELO’s script before the DOM existed, navigated from Board to Search, selected controls, moved the search caret, left text editing and received the VELO menu bridge signal on root Back. The same run played the authorized Sintel trailer, paused, sought and entered fullscreen. [Verification on main](https://github.com/techcheck1001-cell/VELO/actions/runs/47661687913)
- **PASS, native packages.** Ran TypeScript, ESLint and Jest (23 of 23), then built both release targets and ran Amazon VPT validation. The ARMv7 package uses version 0.1.1, build 2, and is intended for Fire TV Stick HD (2026) with Vega OS 2.0. The aarch64 package is for the Apple Silicon virtual device. [Packages and checksums](../downloads/0.1.1)
- **BLOCKED, Vega runtime.** The Amazon Linux registry lists 2.0.15159 as the latest stable SDK. Its Linux VVD booted and reported a missing WebView 4 module. Amazon's cloud Live Device Interaction documentation describes APK sideloading, and Amazon support confirmed that the service lacks VPKG support. A supported Apple Silicon host or compatible physical device is still needed to check the actual Vega WebView, account handling and remote input. [Amazon VVD guidance](https://developer.amazon.com/docs/vega/2.0/kvd-issues) · [Live Device Interaction documentation](https://developer.amazon.com/docs/app-testing/live-device-interaction-virtual) · [Amazon support response](https://community.amazondeveloper.com/t/can-t-we-test-vega-apps-on-appstore-quality-center/28258)

### Apple Silicon virtual-device preflight

- **BLOCKED, GitHub-hosted Mac.** Ran `gh workflow run macos-virtual-device.yml` on the standard public `macos-15` runner. It reported `Darwin arm64` and unavailable `kern.hv_support`. Preflight exited with code 2 before starting a virtual device. [Run log](https://github.com/techcheck1001-cell/VELO/actions/runs/47662146610) · [Apple Hypervisor requirements](https://developer.apple.com/documentation/hypervisor)
- **PASS, launch script checks.** Ran Bash syntax checking, verified the packaged aarch64 SHA-256 and ran the launch script against a stubbed Vega CLI. Exercised unsupported host, missing virtualization, first boot, reuse of a running device and the missing-app failure path. The script is ready for a Mac with working hardware virtualization. VELO’s WebView and playback inside Vega remain untested. [Smoke test instructions](BUILD.md#apple-silicon-virtual-device-test)
