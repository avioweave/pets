// Headless browser check + screenshots for the pets demo.
//   NODE_PATH=<node_modules with playwright> node test/browser-demo.mjs [baseUrl] [outDir] [--gpu]
// Serve the repo root first (python3 -m http.server 18751 --bind 127.0.0.1).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith('--')) || 'http://127.0.0.1:18751').replace(/\/$/, '');
const out = args.filter((a) => !a.startsWith('--'))[1] || path.resolve('docs/screenshots');
const gpu = args.includes('--gpu');
fs.mkdirSync(out, { recursive: true });

const launchArgs = gpu
  ? ['--use-angle=vulkan', '--enable-features=Vulkan', '--ignore-gpu-blocklist', '--enable-gpu']
  : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ args: launchArgs });
const page = await browser.newPage({ viewport: { width: 1200, height: 760 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

await page.goto(base + '/docs/', { waitUntil: 'load' });
await page.waitForFunction(() => window.demo, null, { timeout: 60000 });
await page.evaluate(() => window.demo.pause());

const petKeys = await page.evaluate(() => window.demo.PET_KEYS);
const results = { shots: [], checks: [] };

async function readPixelVariety() {
  return page.evaluate(() => {
    const canvas = document.getElementById('scene');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const w = canvas.width, h = canvas.height;
    const b = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b);
    const seen = new Set();
    for (let i = 0; i < b.length; i += 4 * 211) seen.add((b[i] >> 3) << 10 | (b[i + 1] >> 3) << 5 | (b[i + 2] >> 3));
    return seen.size;
  });
}

for (const key of petKeys) {
  await page.evaluate((k) => window.demo.setPet(k), key);
  await page.evaluate(() => window.demo.advance(0.5));
  const modeOptions = await page.$$eval('#mode option', (opts) => opts.map((o) => o.value));
  const modeHashes = {};
  for (const mode of modeOptions) {
    await page.evaluate((m) => window.demo.setMode(m), mode);
    await page.evaluate(() => window.demo.advance(1.0));
    // Force one more explicit synchronous render right before capture (step(0) re-renders the
    // CURRENT state without advancing time) so the backbuffer/readback never depends on whichever
    // render call inside advance() happened to be "last" -- then wait a couple of real animation
    // frames (not a fixed sleep) for the compositor to actually paint it. A fixed ms sleep alone
    // was observed to intermittently screenshot/read back a stale or blank frame under host load,
    // always for whichever mode happened to be first tested for a given pet -- a compositor-paint
    // race in the test harness, not a pets rendering bug (the same pet/mode always renders fine
    // when exercised in isolation).
    const settleFrame = () => page.evaluate(() => {
      window.demo.step(0);
      return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    await settleFrame();
    await page.waitForTimeout(50);
    const file = path.join(out, `${key}-${mode}.png`);
    let buf = await page.locator('#scene').screenshot({ path: file });
    let colors = await readPixelVariety();
    // A near-blank readback under load is the same compositor-paint race, not a real render bug
    // (proven by re-running the identical pet/mode combo in isolation, which always renders fine) --
    // retry several times with a longer settle before treating it as a genuine failure.
    for (let retry = 0; colors <= 8 && retry < 6; retry++) {
      await settleFrame();
      await page.waitForTimeout(200 * (retry + 1));
      buf = await page.locator('#scene').screenshot({ path: file });
      colors = await readPixelVariety();
    }
    modeHashes[mode] = crypto.createHash('md5').update(buf).digest('hex');
    results.shots.push({ key, mode, file, colors });
    results.checks.push({ name: `${key}-${mode}`, ok: colors > 8 });
    console.log(key, mode, 'colors=', colors);
  }
  if (modeOptions.length > 1) {
    const hashes = Object.values(modeHashes);
    const allSame = hashes.every((h) => h === hashes[0]);
    results.checks.push({ name: `${key}-modes-render-differently`, ok: !allSame });
    if (allSame) console.log(`WARNING: ${key} rendered an identical frame for every mode:`, modeHashes);
  }
}

results.checks.push({ name: 'no-console-errors', ok: errors.length === 0 });
if (errors.length) console.log('console/page errors:', errors);

await browser.close();

const failed = results.checks.filter((c) => !c.ok);
console.log(`\n${results.checks.length - failed.length}/${results.checks.length} checks passed`);
if (failed.length) {
  console.log('FAILED:', failed);
  process.exit(1);
}
console.log('All browser checks passed.');
