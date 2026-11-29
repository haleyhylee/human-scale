// renders several presets in one browser: node shots.cjs jobs.json
// job: { preset, extra, play (default true), wait, anim, evalBefore, eval, shots: [{ f, def, dir:[x,y,z] (in the person's frame), dist, tgt: 'p'|'h'|'head'|[x,y,z] (person frame), dy, fov, w, h }] }
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 700, height: 800 } })).newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto('http://127.0.0.1:8766/index.html', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.querySelector('.app').classList.add('full')); // the view filling the page
  await page.waitForTimeout(800);
  await page.addStyleTag({ content: 'body.clean * { visibility: hidden !important } body.clean canvas { visibility: visible !important }' });
  fs.mkdirSync('/tmp/gl', { recursive: true });
  for (const job of jobs) {
    await page.evaluate(([k, ex, pre]) => {
      document.body.classList.remove('clean');
      document.getElementById('tipdock').style.display = 'none';
      window.__preset(k); Object.assign(window.__S, ex || {});
      if (pre) (new Function(pre))();
      window.__refresh({ rebuild: true, refit: true });
    }, [job.preset, job.extra, job.evalBefore]);
    if (job.play !== false) { await page.evaluate(() => { const b = document.getElementById('btnPlay'); if (b.getAttribute('aria-pressed') !== 'true') b.click(); }); await page.waitForTimeout(job.wait || 600); for (let i = 0; i < 40 && (await page.evaluate(() => window.__anim.phase === 'reach')); i++) await page.waitForTimeout(150); await page.waitForTimeout(300); }
    else await page.evaluate(() => { const b = document.getElementById('btnPlay'); if (b.getAttribute('aria-pressed') === 'true') b.click(); });
    if (job.anim) await page.evaluate((a) => { Object.assign(window.__anim, a); window.__refresh({}); }, job.anim);
    await page.waitForTimeout(400);
    if (job.eval) console.log(job.preset, await page.evaluate((src) => { try { return String((new Function(src))()); } catch (e) { return 'ERR ' + e.message; } }, job.eval));
    await page.evaluate(([c, g]) => { document.body.classList.toggle('clean', c !== false); window.__S.guides = !!g; window.__refresh({}); }, [job.clean, job.guides]);
    for (const s of job.shots || []) {
      if (s.def) await page.evaluate(() => window.__fit());
      else await page.evaluate((s) => {
        const V = window.__V3, hu = window.__human; hu.updateMatrixWorld(true);
        let t;
        if (s.tgt === 'p') { const b = new window.__THREE.Box3().setFromObject(window.__product); t = b.getCenter(new V()); }
        else if (s.tgt === 'h') { t = new V(); window.__hands[0].g.getWorldPosition(t); }
        else if (s.tgt === 'hl') { t = new V(); window.__hands[1].g.getWorldPosition(t); }
        else if (s.tgt === 'head') t = window.__R.head.getWorldPosition(new V());
        else t = hu.localToWorld(new V(...s.tgt));
        t.y += s.dy || 0;
        const d = new V(...s.dir).applyQuaternion(hu.quaternion);
        window.__look(d.x, d.y, d.z, s.dist, s.fov || 30, [t.x, t.y, t.z]);
      }, s);
      await page.waitForTimeout(250);
      await page.screenshot({ path: `/tmp/gl/${s.f}.png`, clip: { x: 0, y: 0, width: s.w || 700, height: s.h || 640 } });
    }
  }
  console.log('errors', errs.join(' | ') || 'none');
  await browser.close();
})();
