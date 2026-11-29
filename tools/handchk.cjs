// hands (and optionally the product) poking into the product and the body
// node handchk.cjs [--play] [--prod] [--hold] preset[:place] ...
//   --play  checks the end of the action (reach 1, open 1); --prod also tests the product's vertices against the body
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const args = process.argv.slice(2), flags = args.filter((a) => a.startsWith('--')), keys = args.filter((a) => !a.startsWith('--'));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader'] }); const p = await (await b.newContext()).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:8766/index.html', { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
  const chk = fs.readFileSync(__dirname + '/handchk_page.js', 'utf8');
  await p.evaluate((src) => window.__ev(src), chk);
  for (const kk of keys) {
    const [k, place, ...extra] = kk.split(':');
    const res = await p.evaluate(([k, place, flags, extra]) => window.__handchk(k, place, flags, extra), [k, place || '', flags, extra]);
    console.log(res);
  }
  console.log('errors', errs.join(' | ') || 'none'); await b.close();
})();
