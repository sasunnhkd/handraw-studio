const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:4173/';
(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const context = await browser.newContext({permissions:['clipboard-read','clipboard-write']});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + '#report');
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    const count = async n => assert.equal(await page.locator('article').count(), n);
    await count(372);
    for (const width of [320,390,768,1440,390]) {
      await page.setViewportSize({width,height:844});
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.selectOption('#staticFit','unknown');
    await count(125);
    await page.click('.open');
    await page.waitForSelector('#findings p');
    assert.match(await page.innerText('#findings'),/unknown/);
    await page.keyboard.press('Escape');
    await page.selectOption('#staticFit','good');
    await count(76);
    await page.selectOption('#videoFit','recommended');
    await count(await page.evaluate(()=>HANDRAW_SVG_REPORT.rows.filter(r=>r.suitability==='good' && r.video.fit==='recommended').length));
    await page.selectOption('#staticFit','all');
    await count(24);
    await page.selectOption('#videoFit','conditional');
    await page.click('[value=FA]');
    await page.fill('input','FA-018');
    await count(1);
    await page.click('.open');
    await page.waitForSelector('#findings a');
    await page.locator('#findings img').evaluateAll(async imgs=>{
      if (imgs.length !== 2) throw Error('Missing comparison');
      await Promise.all(imgs.map(img=>img.decode()));
    });
    assert.match(await page.getAttribute('#findings a','href'),/FA-018.svg$/);
    await page.click('#detail .close');
    await page.click('#explore');
    await page.click('.copy');
    assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/Restyle/);
    await page.click('#report');
    await context.setOffline(true);
    await page.reload();
    await page.selectOption('#staticFit','conditional');
    await count(86);
    await page.click('.open');
    await page.waitForSelector('#findings h4');
    assert.match(await page.innerText('#findings'),/No downloadable SVG/);
    assert.deepEqual(errors,[]);
    console.log('Report checks passed');
  } finally { await browser.close(); }
})();
