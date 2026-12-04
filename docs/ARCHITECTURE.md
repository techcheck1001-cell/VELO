# ADR 001 • Hosted WebView first

Accepted for the experimental v0.1 build, 2026-12-03. The first decision gate is whether an authorized browser-compatible stream can be controlled with the target remote on the HD stick.

| Option | Trade-off and disposition |
|---|---|
| A. Hosted Stremio Web | Selected. Small package, existing account flow, no local server. Remote UI changes independently of this binary. Offline use, popup sign-in and codec compatibility are constrained. |
| B. Bundled Stremio Web | Pins frontend behavior and can reduce startup network dependencies. Adds a web build, upgrades, GPL compliance and a larger distribution. Defer until hosted UI drift is demonstrated. |
| C. Independent native client | Better control of TV focus and service boundaries. Requires new UI, authentication, library and player work plus contractual review. Defer to a separate product decision. |
| D. Web UI with native playback | Could improve codec support and transport controls. Adds a sensitive URL-to-player bridge, focus handoff and teardown. Revisit only with an authorized reproducible failure and documented native capability. |

The app owns loading, recovery and the small TV navigation adaptation. The service owns credentials, account UI, media selection and playback. Browser storage stays scoped to the hosted service. No in-app analytics, saved credentials, proxy or background service. Subresource requests originate from hosted code and remain subject to the browser's security model.

If hardware testing shows a failure, capture OS/SDK, fixture codec/profile and redacted symptoms. Test the same fixture in a minimal WebView and the official native video sample. That comparison determines whether to fix the wrapper, report a platform defect, or prototype D. Independent branding and commercial distribution require separate rights and trademark review.
