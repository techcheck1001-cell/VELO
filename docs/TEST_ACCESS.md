# Access for the remaining VELO tests

## Vega WebView without a Fire TV

Use an Apple Silicon Mac with hardware virtualization and the Vega SDK virtual-device image. A borrowed Mac is enough. Scaleway also lists a dedicated M2 Mac mini with 16 GB RAM and remote desktop at €0.17 per hour. The 24-hour minimum is €4.08 before tax at that rate. Check availability and the total at checkout. [Amazon WebView guide](https://developer.amazon.com/docs/vega/2.0/develop-your-app-with-webview) · [Scaleway pricing](https://www.scaleway.com/en/pricing/apple-silicon/) · [Rental terms](https://www.scaleway.com/en/docs/apple-silicon/how-to/create-mac-mini/) · [Remote desktop setup](https://www.scaleway.com/en/docs/apple-silicon/how-to/access-remote-desktop-mac-mini/)

Run the [Mac smoke test](BUILD.md#apple-silicon-virtual-device-test) with the published aarch64 package. In the emulator, confirm the Stremio home page appears, navigate to Search and back, and play, pause, seek and enter fullscreen with the Sintel trailer. If the remote desktop has no audio, record audio as unverified. Check physical key delivery, hardware decoding, audio output and device performance on the Fire TV.

## Physical Fire TV acceptance

Use a Fire TV Stick HD (2026), model `AFTCL001`, updated to Vega OS 2.0. A tester with a Fire TV Stick 4K Select (2025), model `AFTCA002`, can use the same ARMv7 package on Vega OS 2.0 for an initial hardware test. Record the model and keep AFTCL001 acceptance pending until tested on the exact target. [HD specifications](https://developer.amazon.com/docs/device-specs/device-specifications-fire-tv-streaming-media-player?v=ftvstickhd_2026) · [4K Select specifications](https://developer.amazon.com/docs/device-specs/device-specifications-fire-tv-streaming-media-player?v=ftvstick4kselect)

- **One tester with Developer Mode.** Share the [ARMv7 package and checksum](../downloads/0.1.1) and the [installation guide](INSTALLATION.md). The tester can sideload over USB or configure VDA over TCP/IP on their local network.
- **Invited testers using the Fire TV interface.** Amazon Live App Testing accepts VPKG files for private distribution. This route needs an Amazon Developer Console app, required metadata and consenting testers with eligible devices. Testers install using their invitation or Appstore Beta Hub. [Live App Testing setup](https://developer.amazon.com/docs/vega/2.0/live-app-testing) · [Appstore Beta Hub setup](https://developer.amazon.com/apps-and-games/blogs/2026/12/test-in-parallel-and-release-each-binary-on-its-own-schedule)

### First run for a tester

1. Open VELO and confirm that Stremio renders. Use the supplied Fire TV remote to move focus, select Search, type, and Back out.
2. Return to Stremio home and press Back. Choose **Play Sintel test trailer**. Check the first frame and audio, pause and resume, seek in both directions, enter fullscreen, then return with Back.
3. Sign in through the official interface with a test account, reopen the app to check persistence, then sign out and reopen again. Keep credentials and account details out of the report.
4. Report the model, Vega OS build, package SHA-256 and PASS, FAIL or NOT TESTED per check. For failures, include what was on screen and which key led to it. Use the [full test matrix](TEST_PLAN.md) for recovery, captions, performance and longer sessions.
