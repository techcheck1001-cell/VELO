# Community port audit • 2026-12-03

Reviewed the [community tree at 288c713](https://github.com/deyrudra/StremioFireTvVegaOS/tree/288c7133d63a343aa108f6856f5e0d33efa2e2cf) read-only. No third-party installer ran.

| Area | Observed | Decision |
|---|---|---|
| src/App.tsx | Hosts Stremio with a hardcoded localhost:11470 streaming server. Injects extensive page controls and focus detection. Enables mixed content and logs raw bridge payloads. | Original minimal wrapper with fixed HTTPS origin, no server, restricted bridge messages and no event or URL logging. |
| manifest.toml | Parses as TOML. Generic project identity, OS 1.2, tool-owned OS module, native media dependencies and wildcard cleartext. | Use OS 2.0 identity and SDK-managed compatibility. Limit manifest services to actual WebView needs. |
| manifest-services.toml | A complete second manifest. Python tomllib rejects line 66 because the cleartext table appears twice. | Do not merge this fragment. |
| package.json and package-lock.json | RN 0.83.0, React 19.2.0, WebView 4.0.2 and Kepler 4.0.1 in lock v3; scripts invoke build-vega. Native W3C media is unnecessary for the initial browser architecture. | Generate from the pinned SDK and use its platform dependency checks. |
| apply-to-kepler-project.sh | Copies App.tsx over a target, writes a fixed backup, runs npm install with a range and leaves manifest edits to the developer. | No script or source copied. |
| Metro/Babel/Jest config and tests | Based on a template. Metro contains stray plus signs in its comment. App.spec.tsx checks obsolete tile test IDs and a snapshot. Tile tests exercise template UI. No playback evidence. | Test the wrapper's own navigation, failure and retry paths. |
| Embedded server | Separate Go module declares Go 1.26, torrent/DHT, UPnP and archive dependencies. Its own license is MIT. Source presence and localhost URL do not establish a lifecycle-managed, compatible Vega service. | Exclude server, Go toolchain, torrent transport, discovery and background services. |
| Rights | GitHub reports no repository license. Two GPL-2.0 notices refer to Stremio. A subdirectory MIT grant and those notices do not clearly grant use of the wrapper. | No wrapper, logos or server code reused. |

The [Stremio Web tree](https://github.com/Stremio/stremio-web/tree/4c4eae71f7dfd59efe1ed9296546a2daba8f7101) reports GPL-2.0. Its Button component supports Enter and tabIndex and its player route accepts an encoded stream. VELO loads the hosted service. A future bundled derivative requires a separate GPL and dependency review. [Stremio Core](https://github.com/Stremio/stremio-core/tree/59be1830c26bb8a14ea11177a0a97930a2f44095) reports MIT and is not linked. [Astra TV](https://github.com/AmbientFlare/astra-tv/blob/3c563fa898857650e3ec058a39635f3c3ad1224a/LICENSE.md) has a reference-only license with a future conversion provision. Its package scripts corroborate the ARMv7 target switch. No Astra implementation is included.
