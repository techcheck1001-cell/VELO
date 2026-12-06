import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { HOME_URL } from '../../src/policy.ts';
import { tvPage } from '../../src/tvPage.ts';

const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', error => console.log('Page error:', error.message));
  await page.addInitScript(`
    window.veloMessages = [];
    window.veloActivations = [];
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (link) window.veloActivations.push(link.hash);
    }, true);
    window.ReactNativeWebView = { postMessage: message => window.veloMessages.push(message) };
    ${tvPage}
  `);
  await page.goto(HOME_URL, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Array.from(document.querySelectorAll('a[href],button,[tabindex]'))
    .filter(element => element.tabIndex >= 0 && element.getClientRects().length > 0).length > 3);
  const focus = () => page.evaluate(() => {
    const element = document.activeElement;
    return {
      tag: element.tagName,
      path: element instanceof HTMLAnchorElement ? element.hash : '',
      label: (element.getAttribute('aria-label') || element.getAttribute('placeholder') || element.innerText || '').trim().slice(0, 60),
      outline: getComputedStyle(element).outlineWidth,
    };
  });
  // Stremio shows the Search label in a noninteractive placeholder while it loads.
  await page.waitForFunction(() => [...document.querySelectorAll('input,[tabindex]')].some(element =>
    element.tabIndex >= 0 && element.getClientRects().length > 0 &&
    (element.getAttribute('placeholder') || element.getAttribute('aria-label') || element.innerText || '').trim() === 'Search or paste link'
  ));
  console.log('Initial route', new URL(page.url()).hash);
  await page.keyboard.press('ArrowDown');
  const first = await focus();
  console.log('Initial directional focus', first);
  assert.equal(first.label, 'Board', 'The first direction should focus Board');
  assert.ok(first.path, 'Board should be a same-page link');
  assert.equal(first.outline, '4px', 'The focused control should have the VELO outline');
  await page.keyboard.press('ArrowRight');
  const next = await focus();
  console.log('Focus after Right', next);
  assert.match(next.label, /search/i, 'Right should focus Search');
  assert.equal(next.outline, '4px');
  if (next.tag !== 'INPUT') await page.keyboard.press('Enter');
  await page.waitForFunction(() => {
    const element = document.activeElement;
    return element instanceof HTMLInputElement && element.selectionStart !== null;
  });
  await page.keyboard.insertText('ab');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await page.evaluate(() => document.activeElement.selectionStart), 1, 'Left should move the text caret');
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !(document.activeElement instanceof HTMLInputElement));
  assert.deepEqual(await page.evaluate(() => window.veloMessages), []);
  if (!['', '#/'].includes(new URL(page.url()).hash)) {
    await page.keyboard.press('Escape');
    await page.waitForURL(url => ['', '#/'].includes(url.hash));
  }
  await page.keyboard.press('ArrowDown');
  assert.deepEqual(await focus(), first);
  await page.keyboard.press('Enter');
  assert.deepEqual(await page.evaluate(() => window.veloActivations), [first.path], 'Select should activate Board once');
  await page.keyboard.press('Escape');
  assert.deepEqual(await page.evaluate(() => window.veloMessages), ['menu']);
  console.log('PASS directional focus, Select, search caret, Back from editing and root Back on the hosted page');
} finally {
  await browser.close();
}
