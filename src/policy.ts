export const HOME_URL = 'https://web.stremio.com/';
export const HOME_SOURCE = {uri: HOME_URL};

// The native navigation veto receives an absolute URL. Match the entire origin
// boundary without depending on a particular Hermes URL polyfill.
export function isHostedPage(url: string): boolean {
  return (
    /^https:\/\/web\.stremio\.com(?::443)?\//i.test(url) &&
    // Reject control bytes before Chromium normalizes the requested URL.
    // eslint-disable-next-line no-control-regex
    !/[\u0000-\u0020\u007f\\]/.test(url)
  );
}

export type LoadState = 'loading' | 'ready' | 'error';

export function loadState(previous: LoadState, next: LoadState): LoadState {
  // A late finish event after a main-frame failure must not erase Retry.
  return previous === 'error' ? previous : next;
}

// Stremio Core represents a stream as base64(zlib(JSON)), URL-escaped.
export const TEST_SOURCE = {
  uri:
    HOME_URL +
    '#/player/eAEBOQDG%2F3sidXJsIjoiaHR0cHM6Ly9tZWRpYS53My5vcmcvMjAxMC8wNS9zaW50ZWwvdHJhaWxlci5tcDQifRvqEsw%3D',
};
