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
      label: (element.getAttribute('aria-label') || element.innerText || '').trim().slice(0, 60),
      outline: getComputedStyle(element).outlineWidth,
    };
  });
  console.log('Initial route', new URL(page.url()).hash);
  await page.keyboard.press('ArrowDown');
  const first = await focus();
  console.log('Initial directional focus', first);
  assert.notEqual(first.tag, 'BODY', 'The first direction should focus a control');
  assert.equal(first.outline, '4px', 'The focused control should have the VELO outline');
  await page.keyboard.press('ArrowRight');
  const next = await focus();
  console.log('Focus after Right', next);
  assert.notDeepEqual(next, first, 'Right should move focus to another control');
  await page.keyboard.press('ArrowLeft');
  assert.deepEqual(await focus(), first, 'Left should return to the first control');
  await page.keyboard.press('Escape');
  assert.deepEqual(await page.evaluate(() => window.veloMessages), ['menu']);
  console.log('PASS initial focus, directional movement, visible focus and root Back on the hosted page');
} finally {
  await browser.close();
}
