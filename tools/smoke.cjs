// every preset, every person, every view and Play: no page errors, no "undefined"/"NaN" text
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto('http://127.0.0.1:8766/index.html', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const keys = await page.evaluate(() => [...document.querySelectorAll('[data-preset]')].map((b) => b.dataset.preset));
  const people = await page.evaluate(() => [...document.querySelectorAll('[data-persona]')].map((b) => b.dataset.persona));
  const bad = [];
  for (const k of keys) {
    for (const p of [people[0], 'adultM', 'child', 'wheel'].filter((x) => people.includes(x))) {
      const r = await page.evaluate(([k, p]) => {
        document.querySelector(`[data-persona="${p}"]`).click();
        __preset(k);
        for (const v of ['first', 'front', 'side', 'top', 'bird', 'third']) { const b = document.querySelector(`[data-view="${v === 'bird' ? 'third' : v}"]`); if (!b.disabled) __view(v); }
        __play();
        const txt = document.getElementById('checks').textContent + document.getElementById('hudText').textContent;
        return /undefined|NaN|\[object/.test(txt) ? txt.slice(0, 200) : '';
      }, [k, p]);
      if (r) bad.push(`${k}/${p}: ${r}`);
      await page.waitForTimeout(120);
    }
  }
  await page.evaluate(() => __lang('ko'));
  await page.waitForTimeout(300);
  console.log('presets', keys.length, '| bad texts:', bad.length ? bad.join('\n') : 'none', '| errors:', errs.length ? [...new Set(errs)].join('\n') : 'none');
  await browser.close();
})();
