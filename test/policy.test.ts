import {HOME_URL, isHostedPage, loadState, TEST_SOURCE} from '../src/policy';
import {inflateSync} from 'node:zlib';
import {Buffer} from 'node:buffer';

describe('hosted navigation', () => {
  test.each([
    HOME_URL,
    HOME_URL + '#/settings',
    'https://WEB.STREMIO.COM:443/login',
  ])('accepts a first-party page %s', (url) =>
    expect(isHostedPage(url)).toBe(true),
  );
  test.each([
    'http://web.stremio.com/',
    'https://web.stremio.com.other.test/',
    'https://web.stremio.com@other.test/',
    'https://other.test@web.stremio.com/',
    'https://web.stremio.com:8443/',
    'https://web.stremio.com\\@other.test/',
    'https://web.stremio.com/\n',
    'file:///pkg/',
    // eslint-disable-next-line no-script-url -- an explicitly denied test input
    'javascript:alert(1)',
    'about:blank',
    'https://stremio.com/',
    'data:text/html,',
    '//web.stremio.com/',
    '',
  ])('blocks %s', (url) => expect(isHostedPage(url)).toBe(false));
  it('opens the licensed HTTPS fixture inside the hosted player', () => {
    expect(isHostedPage(TEST_SOURCE.uri)).toBe(true);
    const encoded = TEST_SOURCE.uri.split('#/player/')[1];
    const bytes = Buffer.from(decodeURIComponent(encoded), 'base64');
    expect(JSON.parse(inflateSync(bytes).toString())).toEqual({
      url: 'https://media.w3.org/2010/05/sintel/trailer.mp4',
    });
  });
});

it('keeps failure visible when a late load finishes', () => {
  expect(loadState('loading', 'ready')).toBe('ready');
  expect(loadState('ready', 'error')).toBe('error');
  expect(loadState('error', 'ready')).toBe('error');
});
