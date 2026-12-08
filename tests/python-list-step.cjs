'use strict';
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');
const base = (process.env.BASE_URL || 'https://informatika191080-source.github.io/klas').replace(/\/$/, '');
(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] } : {});
  try {
    for (const width of [320, 390, 768, 1440]) {
      const p = await browser.newPage({ viewport: { width, height: 880 }, ignoreHTTPSErrors: true, ...(process.env.PLAYWRIGHT_PROXY ? {proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{}) });
      const errors = [];
      p.on('pageerror', error => errors.push(error.message));
      p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(base)) errors.push(r.status() + ' ' + r.url()); });
      assert.equal((await p.goto(base + '/9/python-list-step.html')).status(), 200);
      const get = id => p.locator('#python-' + id);
      if (width < 940) assert(await p.evaluate(() => {
        const header = document.getElementById('adventure-header').getBoundingClientRect();
        return header.top >= 0 && header.bottom <= document.querySelector('main').getBoundingClientRect().top;
      }));
      const saved = await p.evaluate(() => ({...localStorage}));
      const text = async (id, value) => assert.equal(await get(id).textContent(), value);
      const next = get('next');
      await text('list', 'Ще не створено');
      await next.focus();
      await p.keyboard.press('Enter');
      await text('list', '[3, 5]');
      await text('length', '2');
      await get('help').click();
      await text('hint', 'append додає одне значення в кінець. Спробуй уявити, де саме з’явиться нове число.');
      await p.keyboard.press('Escape');
      await p.locator('#bip-dialog').waitFor({state:'hidden'});
      assert.equal(await p.evaluate(() => document.activeElement.id), 'python-help');
      await next.click();
      await text('list', '[3, 5, 7]');
      await text('length', '3');
      await text('output', 'Ще нічого');
      assert.equal(await p.locator('#python-code [aria-current="step"] code').textContent(), 'numbers.append(7)');
      await next.click();
      await text('list', '[4, 5, 7]');
      await text('length', '3');
      await next.click();
      await text('output', '3');
      assert.equal(await next.getAttribute('aria-disabled'), 'true');
      await p.keyboard.press('Enter');
      await text('counter', 'Виконано 4 із 4 рядків');
      const verifyPython = async () => {
        const lines = await p.locator('#python-code code').allTextContents();
        const expected = execFileSync('python3', ['-c', lines.join('\n') + '\nprint(numbers)'], {encoding:'utf8'}).trim().split('\n');
        await text('output', expected[0]);
        await text('list', expected[1]);
      };
      await verifyPython();
      await get('value').selectOption('12');
      await text('counter', 'Виконано 0 із 4 рядків');
      await get('run').click();
      await verifyPython();
      await get('reset').click();
      await text('list', 'Ще не створено');
      await next.click();
      await get('run').click();
      await verifyPython();
      assert.deepEqual(await p.evaluate(() => ({...localStorage})), saved);
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const overlap = await p.locator('.python-step-controls button').evaluateAll(buttons => buttons.some((a,i) => buttons.slice(i+1).some(b => {
        const r=a.getBoundingClientRect(), s=b.getBoundingClientRect();
        return Math.min(r.right,s.right)>Math.max(r.left,s.left) && Math.min(r.bottom,s.bottom)>Math.max(r.top,s.top);
      })));
      assert.equal(overlap, false);
      assert.deepEqual(errors, []);
      console.log(width + ' px: steps, replay, keyboard, BIP, CPython parity, layout, progress unchanged');
      await p.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
