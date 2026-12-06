import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { TEST_SOURCE } from '../../src/policy.ts';
import { tvPage } from '../../src/tvPage.ts';

const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--autoplay-policy=no-user-gesture-required'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('response', (response) => {
    if (response.status() >= 400) {
      console.log('HTTP', response.status(), response.request().resourceType(), new URL(response.url()).hostname);
    }
  });
  await page.goto(TEST_SOURCE.uri, {waitUntil: 'domcontentloaded'});
  await page.evaluate(tvPage);
  console.log('Page title:', await page.title());
  try {
    await page.waitForFunction(() => {
      const video = document.querySelector('video');
      return video?.videoWidth > 0 && video.currentTime > 0.5 && !video.paused;
    }, null, {timeout: 60_000});
  } catch (error) {
    console.log('Visible page:', (await page.locator('body').innerText()).slice(0, 800));
    console.log('Media elements:', await page.locator('video').evaluateAll(videos =>
      videos.map(v => ({ readyState: v.readyState, paused: v.paused, error: v.error?.code }))));
    throw error;
  }
  const video = page.locator('video').first();
  const duration = await video.evaluate(v => v.duration);
  assert.ok(duration > 51 && duration < 53, 'Expected the 52-second Sintel trailer');
  console.log('Decoded trailer, duration', duration);
  await video.evaluate(v => v.pause());
  assert.equal(await video.evaluate(v => v.paused), true);
  await video.evaluate(v => { v.currentTime = 15; });
  await page.waitForFunction(() => {
    const video = document.querySelector('video');
    return !video.seeking && Math.abs(video.currentTime - 15) < 1;
  });
  await video.evaluate(v => v.requestFullscreen());
  assert.ok(await video.evaluate(v => document.fullscreenElement === v));
  console.log('PASS hosted trailer playback, pause, seek and fullscreen in desktop Chrome');
} finally {
  await browser.close();
}
