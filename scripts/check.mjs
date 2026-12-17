import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { preview } from 'vite';

const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
const base = server.resolvedUrls.local[0];
const failures = [];
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.STUDIO_CHROMIUM, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const reading = await browser.newPage({ javaScriptEnabled: false });
  assert.ok((await reading.goto(base + 'reading/')).ok());
  assert.equal(await reading.locator('h1').textContent(), 'Weiqing Xu.');
  for (const id of ['research', 'work', 'reading']) {
    assert.ok(await reading.locator('#' + id).isVisible());
  }
  assert.ok(await reading.locator('a[href="?book=cv"]').count());
  await reading.close();
  console.log('Reading view works without JavaScript.');

  const room = await browser.newPage({ viewport: { width: 1400, height: 860 }, locale: 'en-US' });
  room.setDefaultTimeout(90000);
  room.on('pageerror', error => failures.push(error.message));
  room.on('response', r => {
    if (r.url().startsWith(base) && r.status() >= 400) failures.push(r.status() + ' ' + r.url());
  });
  assert.ok((await room.goto(base)).ok());
  await room.locator('.cabinet-stage canvas').first().waitFor();
  await room.locator('.scene-boot').waitFor({ state: 'hidden' });
  assert.equal(await room.locator('.accessible-lockers button').count(), 12);
  if (process.env.ROOM_SCREENSHOT) {
    await room.waitForTimeout(2200);
    await room.screenshot({ path: process.env.ROOM_SCREENSHOT });
  }
  console.log("Loaded all twelve cabinet shortcuts.");
  await room.getByTestId('locker-pixel').press('Enter');
  await room.locator('.cabinet-stage.is-pixel .back-to-wall').waitFor();
  console.log("Opened the pixel art cabinet.");
  await room.locator('.back-to-wall').click();
  await room.locator('.app[data-view="collection"]').waitFor();
  await room.locator('.locker-detail').waitFor({ state: 'hidden' });
  assert.deepEqual(failures, []);
  console.log('Room, cabinet navigation and return to the wall passed.');
} finally {
  await browser?.close();
  await server.close();
}
