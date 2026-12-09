// usage: node shot.js jobs.json   (jobs: [[htmlPath, outPng, w, h], ...])
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  // only local files + Google Fonts
  await page.route('**/*', (r) => {
    const u = r.request().url();
    if (u.startsWith('file:') || u.includes('fonts.googleapis.com') || u.includes('fonts.gstatic.com') || u.startsWith('data:')) return r.continue();
    return r.abort();
  });
  for (const [html, out, w, h] of jobs) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto('file://' + html, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: out, clip: { x: 0, y: 0, width: w, height: h } });
    console.log('ok', out);
  }
  await browser.close();
})();
