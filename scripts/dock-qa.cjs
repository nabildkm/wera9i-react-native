const { createServer } = require('node:http');
const { readFile, mkdir } = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const puppeteer = require('puppeteer-core');
const [root, output] = process.argv.slice(2);
const server = createServer(async (req, res) => {
  const name = new URL(req.url, 'http://localhost').pathname;
  try {
    const file = name === '/' ? 'index.html' : name.slice(1);
    const data = await readFile(path.join(root, file));
    res.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.ico': 'image/x-icon' }[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  } catch { res.writeHead(404); res.end(); }
});
const labels = {
  en: { list: 'My documents', backup: 'Backup', empty: 'Never miss an expiry date', hero: 'Next expiry', add: 'Add a document', language: 'Language', offline: 'Offline' },
  fr: { list: 'Mes papiers', backup: 'Sauvegarde', empty: 'Ne ratez plus une échéance', hero: 'Prochaine échéance', add: 'Ajouter un document', language: 'Langue', offline: 'Hors ligne' },
  ar: { list: 'وثائقي', backup: 'النسخ الاحتياطي', empty: 'لا تفوّت موعد انتهاء وثائقك', hero: 'أقرب موعد انتهاء', add: 'أضف وثيقة', language: 'اللغة', offline: 'بدون إنترنت' },
};
const names = { en: 'English', fr: 'Français', ar: 'العربية' };
const isoOffset = days => { const d = new Date(); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };
const seed = [{ id: 1, title: '', type: 'passport', expires_on: isoOffset(84), created_at: `${isoOffset(-23)}T12:00:00Z`, remind_days_before: 30 }];

async function run() {
  await mkdir(output, { recursive: true });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const report = [];
  try {
    for (const [width, height] of [[320, 568], [390, 844], [430, 500]]) for (const lang of ['en', 'fr', 'ar']) {
      const ctx = await browser.createBrowserContext();
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      const L = labels[lang];
      const file = `${lang}-${width}x${height}`;
      const wait = txt => p.waitForFunction(s => document.body.innerText.includes(s), { timeout: 5000 }, txt);
      const click = async (s, role = 'button') => {
        await p.waitForFunction((q, r) => [...document.querySelectorAll(`[role="${r}"]`)].some(el => el.textContent.trim() === q || el.getAttribute('aria-label') === q), { timeout: 5000 }, s, role);
        await p.evaluate((q, r) => [...document.querySelectorAll(`[role="${r}"]`)].find(el => el.textContent.trim() === q || el.getAttribute('aria-label') === q).click(), s, role);
      };
      const geo = async screen => {
        const g = await p.evaluate(offline => {
          const rect = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, b: r.bottom, r: r.right }; };
          const btn = txt => [...document.querySelectorAll('[role="button"]')].find(e => e.textContent.trim() === txt);
          const add = btn('+ ' + document.body.dataset.add);
          const dock = add.parentElement;
          const bar = dock.lastElementChild;
          const kids = [...bar.children].map(rect);
          const above = [...document.querySelectorAll('div')].filter(e => e.textContent.trim() === offline && e.children.length <= 2).map(rect).filter(r => r.b <= dock.getBoundingClientRect().top + 1).length;
          const root = [...dock.parentElement.children].find(e => e !== dock);
          const scroll = [root, ...root.querySelectorAll('div')].find(e => e.scrollHeight > e.clientHeight + 2) || root;
          let contentBottom = null, lastControl = null;
          if (scroll) {
            scroll.scrollTop = scroll.scrollHeight;
            const content = scroll.firstElementChild;
            const cr = content.getBoundingClientRect();
            contentBottom = cr.bottom;
            const controls = [...content.querySelectorAll('[role="button"],[role="radio"]')].map(rect);
            lastControl = controls.length ? Math.max(...controls.map(c => c.b)) : null;
          }
          return { vw: innerWidth, vh: innerHeight, dock: rect(dock), add: rect(add), bar: rect(bar), kids, badgeAbove: above, barText: bar.textContent, contentBottom, lastControl, dir: document.documentElement.dir };
        }, L.offline);
        return { screen, ...g };
      };
      const check = (g, tag) => {
        const f = n => Math.round(n * 10) / 10;
        assert(Math.abs(g.dock.b - g.vh) <= 1.5, `${tag}: dock bottom ${f(g.dock.b)} != viewport ${g.vh}`);
        assert(Math.abs(g.dock.x) <= 1 && Math.abs(g.dock.r - g.vw) <= 1, `${tag}: dock not full width`);
        assert(g.add.b <= g.bar.y + 0.5, `${tag}: primary button overlaps bar`);
        assert(g.bar.y - g.add.b >= 1, `${tag}: no gap between primary button and bar`);
        assert(g.bar.h <= 60, `${tag}: bar wrapped, height ${f(g.bar.h)}`);
        assert.equal(g.kids.length, 3, `${tag}: bar should hold three controls`);
        g.kids.forEach((k, i) => {
          if (i > 0) assert(k.h >= 47.9, `${tag}: control ${i} tap target ${f(k.h)}`);
          assert(k.x >= g.dock.x - 0.5 && k.r <= g.dock.r + 0.5, `${tag}: control ${i} outside dock width`);
          assert(k.y >= g.bar.y - 0.5 && k.b <= g.bar.b + 0.5, `${tag}: control ${i} outside bar row`);
        });
        const byX = [...g.kids].sort((a, b) => a.x - b.x);
        for (let i = 1; i < byX.length; i++) assert(byX[i].x - byX[i - 1].r >= 3, `${tag}: controls ${i - 1}/${i} touch or overlap`);
        if (lang === 'ar') assert(g.kids[0].x > g.kids[2].x, `${tag}: RTL badge should sit right of backup`);
        else assert(g.kids[0].x < g.kids[2].x, `${tag}: LTR badge should sit left of backup`);
        assert.equal(g.badgeAbove, 0, `${tag}: offline badge still rendered above the dock`);
        assert(g.barText.includes(L.offline), `${tag}: offline badge missing from the bottom bar`);
        if (g.contentBottom != null) assert(g.contentBottom <= g.dock.y + 0.5, `${tag}: scroll content runs under the dock (${f(g.contentBottom)} > ${f(g.dock.y)})`);
        if (g.lastControl != null) assert(g.lastControl <= g.dock.y + 0.5, `${tag}: last control runs under the dock`);
      };
      await p.setViewport({ width, height, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      await p.goto(`http://127.0.0.1:${server.address().port}`);
      await wait(labels.en.empty);
      await p.evaluate(t => { document.body.dataset.add = t; }, L.add);
      if (lang !== 'en') { await click(labels.en.language); await click(names[lang], 'radio'); }
      await wait(L.empty); await p.reload(); await wait(L.empty);
      await p.evaluate(t => { document.body.dataset.add = t; }, L.add);
      const empty = await geo('empty'); check(empty, `${file} empty`);
      await p.screenshot({ path: path.join(output, `${file}-empty.png`) });
      const emptyEnd = await geo('empty'); check(emptyEnd, `${file} empty end`);
      await p.screenshot({ path: path.join(output, `${file}-empty-end.png`) });

      await p.evaluate(rows => localStorage.setItem('wra9i-preview-only', JSON.stringify(rows)), seed);
      await p.reload(); await wait(L.hero);
      await p.evaluate(t => { document.body.dataset.add = t; }, L.add);
      const list = await geo('list'); check(list, `${file} list`);
      await p.screenshot({ path: path.join(output, `${file}-list.png`) });
      const listEnd = await geo('list'); check(listEnd, `${file} list end`);
      await p.screenshot({ path: path.join(output, `${file}-list-end.png`) });

      // language picker opens inside the dock without wrapping
      await p.evaluate(t => { document.body.dataset.add = t; }, L.add);
      await click(L.language);
      const pick = await p.evaluate(() => {
        const rect = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, b: r.bottom, r: r.right }; };
        const pills = [...document.querySelectorAll('[role="radio"]')].map(e => rect(e));
        const add = [...document.querySelectorAll('[role="button"]')].find(e => e.textContent.trim().startsWith('+'));
        const dock = add.parentElement;
        return { pills, dock: rect(dock), vw: innerWidth };
      });
      assert.equal(pick.pills.length, 3, `${file}: picker should offer three languages`);
      pick.pills.forEach(r => assert(r.x >= pick.dock.x - 0.5 && r.r <= pick.dock.r + 0.5, `${file}: language pill outside dock`));
      assert(Math.max(...pick.pills.map(r => r.b)) - Math.min(...pick.pills.map(r => r.y)) <= 56, `${file}: language pills wrapped`);
      await p.screenshot({ path: path.join(output, `${file}-lang.png`) });
      await click(names[lang], 'radio');
      await wait(L.hero);
      assert.deepEqual(errors, []);
      report.push(`${file}: dock flush to bottom, three controls on one line (${empty.kids.map(k => Math.round(k.w)).join('/')}px wide), badge ${lang === 'ar' ? 'right' : 'left'}, no overlap with button, content or scroll end`);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(report.join('\n'));
}
run().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
