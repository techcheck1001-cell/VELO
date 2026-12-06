# Test matrix

Record package SHA-256, SDK, OS build, hardware model, display mode, network and result per row. Strip names, tokens, cookies, URLs with account parameters and device identifiers from shared evidence.

| Level | Method | Acceptance evidence |
|---|---|---|
| 1 — Static | npm ci, typecheck, lint, parse TOML, project doctor and VPT validation | Exit codes, identity and required services. Review cleartext, storage, callbacks, explicit destinations, telemetry and installed dependency advisories. |
| 2 — Automated | npm test | First-party URL rules, loading/error/retry, main-frame distinction, bridge allowlist and fixed media fixture. Mocked components cannot verify Chromium or the OS. |
| 3 — Compile | Build ARMv7 Release, inspect VPT metadata and contents, validate and checksum | Expected package/component, correct arch and executable bundle. Record package size, hash and SDK output. |
| 4 — VVD | On a supported host, build the matching virtual architecture, launch, repeat navigation, site-load, playback and network-retry checks | Record virtual architecture and OS. The Linux VVD booted on GitHub but lacked the WebView 4 system module. The Apple Silicon VVD test is pending. |
| 5 — Hardware | Install the exact ARMv7 checksum using INSTALLATION.md | Complete each operation below on AFTCL001. |

### Physical acceptance record

All boxes are pending until observed on the target.

- [ ] Authorize Developer Mode, select the correct device, install, cold-launch twice and time first usable focus.
- [ ] Navigate all four directions, Select and Back across cards, long lists and dialogs. Check focus outline, page scrolling, no double activation, safe root exit and Home/relaunch.
- [ ] Sign in using the official interface, edit text with the remote keyboard, cancel without submission, test sign-out and sign-in again. Record separately any unsupported popup-based flow.
- [ ] Kill and relaunch, then reboot the stick. Confirm intended account persistence. Sign out and verify that state also survives restart.
- [ ] Turn the network off before launch. Verify native Retry can be focused. Restore network and retry once. Trigger a failed resource inside a loaded page and confirm the whole page remains available.
- [ ] At home press Back and choose the Sintel trailer. Observe first frame and sound, pause/play, seek forward/backward, fullscreen and Back. Listen for lip-sync drift. Check the web player and physical transport buttons separately.
- [ ] With an authorized subtitled fixture, select, change and disable captions. Record language, format, timing and font readability. The trailer alone does not establish subtitle support.
- [ ] Open an authorized unsupported stream. Record error or timeout, Back/recovery and whether the app responds. Test HEVC only as a separately identified known device limitation.
- [ ] Use Amazon’s profiler or Activity Monitor to record cold/steady/peak memory. Run authorized playback for 60 minutes, including ten open/close cycles. Check for audio continuing after exit and growing retained memory.
- [ ] Check offline startup, sleep/resume, reboot, final sign-out and uninstall. Record build hash with failures.

**Playback fixture.** Sintel trailer, © Blender Foundation, CC BY 3.0. The W3C HTTPS copy measured H.264 High 854×480, AAC-LC stereo and 52.208 seconds using ffprobe. VELO opens a first-party Stremio player link carrying the fixture URL. It distributes no media bytes. [Fixture](https://media.w3.org/2010/05/sintel/trailer.mp4) · [Blender film credits and license](https://studio.blender.org/films/sintel/).
