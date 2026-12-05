# Known issues and verification limits

- **Fire TV runtime.** The release is built and package-validated. Physical launch, remote key delivery, on-screen keyboard, account persistence, subtitles, playback, audio sync and memory use on AFTCL001 remain untested.
- **Virtual device.** The cloud host has no /dev/kvm. The VVD was skipped and no virtual launch result exists.
- **Hosted playback.** The cloud desktop test reached the hosted page, but browser startup did not reach video playback. An observed Stremio script request returned HTTP 403 through the cloud network. Independent desktop checks verified the licensed trailer’s codecs, play, pause, seeking and fullscreen. See [status](STATUS.md) for evidence levels.
- **Codec support.** Amazon documents that HEVC can hang without a playback error on the Fire TV Stick HD (2026) with Vega OS 2.0. Start with HTTPS H.264/AAC. [Amazon release notes](https://developer.amazon.com/docs/vega/2.0/vega-release-notes#hevc-playback-fails-on-fire-tv-stick-hd-2026)
- **Hosted UI and authentication.** Stremio can change independently of the package. VELO allows same-origin page navigation and leaves session data in the WebView. Popup sign-in, off-origin callbacks and third-party-cookie flows may be unavailable. Test the first-party login and sign-out path on hardware.
- **Streaming server.** Features requiring a local streaming server are outside this release. There is no server, proxy or bundled provider.
- **Build diagnostics.** Vega's installer printed a performance-tool initialization traceback before reporting a successful SDK installation. It also printed the expected VVD skip. The build reported a missing optional loose-assets directory and used the default app icon. VPT accepted the package.
