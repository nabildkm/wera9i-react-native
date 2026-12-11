const { createServer } = require('node:http');
const { readFile, mkdir } = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const puppeteer = require('puppeteer-core');
const [root, output] = process.argv.slice(2);
const server = createServer(async (req, res) => {
  const name = new URL(req.url, 'http://localhost').pathname;
  try {
    const f = name === '/' ? 'index.html' : name.slice(1);
    const d = await readFile(path.join(root, f));
    res.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.ico': 'image/x-icon' }[path.extname(f)] || 'application/octet-stream' });
    res.end(d);
  } catch { res.writeHead(404); res.end(); }
});
const L = {
  en: { empty: 'Never miss an expiry date', hero: 'Next expiry', add: 'Add a document', backup: 'Backup', docs: 'Documents', language: 'Language', offline: 'Offline', back: 'Back' },
  fr: { empty: 'Ne ratez plus une échéance', hero: 'Prochaine échéance', add: 'Ajouter un document', backup: 'Sauvegarde', docs: 'Papiers', language: 'Langue', offline: 'Hors ligne', back: 'Retour' },
  ar: { empty: 'لا تفوّت موعد انتهاء وثائقك', hero: 'أقرب موعد انتهاء', add: 'أضف وثيقة', backup: 'النسخ الاحتياطي', docs: 'وثائقي', language: 'اللغة', offline: 'بدون إنترنت', back: 'رجوع' },
};
const names = { en: 'English', fr: 'Français', ar: 'العربية' };
const iso = n => { const d = new Date(); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const seed = [{ id: 1, title: '', type: 'passport', expires_on: iso(84), created_at: `${iso(-23)}T12:00:00Z`, remind_days_before: 30 }];

async function run() {
  await mkdir(output, { recursive: true });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const lines = [];
  try {
    for (const [width, height] of [[320, 568], [360, 640], [390, 844], [430, 500]]) for (const lang of ['en', 'fr', 'ar']) {
      const ctx = await browser.createBrowserContext();
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      const T = L[lang];
      const file = `${lang}-${width}x${height}`;
      const wait = txt => p.waitForFunction(s => document.body.innerText.includes(s), { timeout: 5000 }, txt);
      const click = async (s, role = 'button') => {
        await p.waitForFunction((q, r) => [...document.querySelectorAll(`[role="${r}"]`)].some(el => (el.textContent.trim() === q || el.getAttribute('aria-label') === q || el.textContent.trim().endsWith(q))), { timeout: 5000 }, s, role);
        await p.evaluate((q, r) => [...document.querySelectorAll(`[role="${r}"]`)].find(el => (el.textContent.trim() === q || el.getAttribute('aria-label') === q || el.textContent.trim().endsWith(q))).click(), s, role);
      };
      const geo = () => p.evaluate(addText => {
        const rect = e => { const r = e.getBoundingClientRect(); return { x: +r.left.toFixed(1), y: +r.top.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), b: +r.bottom.toFixed(1), r: +r.right.toFixed(1) }; };
        const add = [...document.querySelectorAll('[role="button"]')].find(e => e.textContent.trim() === '+ ' + addText);
        const dock = add.parentElement;
        const bar = dock.lastElementChild;
        const items = [...bar.children].filter(c => c.getAttribute('role') === 'button').map(c => {
          const label = c.lastElementChild;
          const wrap = c.firstElementChild;
          const img = wrap.querySelector('img');
          const badge = wrap.children.length > 1 ? wrap.children[1] : null;
          return { rect: rect(c), text: c.textContent.trim(), label: { ...rect(label), sw: label.scrollWidth, cw: label.clientWidth, lh: +getComputedStyle(label).lineHeight.replace('px', '') || 0 }, icon: img ? rect(img) : null, badge: badge ? rect(badge) : null };
        });
        const cs = getComputedStyle(bar);
        const root = [...dock.parentElement.children].find(e => e !== dock);
        const scroll = [root, ...root.querySelectorAll('div')].find(e => e.scrollHeight > e.clientHeight + 2) || root;
        scroll.scrollTop = scroll.scrollHeight;
        const content = scroll.firstElementChild;
        const controls = [...content.querySelectorAll('[role="button"],[role="radio"]')].map(rect);
        const dot = [...document.querySelectorAll('[aria-label]')].filter(e => e.getAttribute('aria-label') === dotText && e.getBoundingClientRect().top < 200).map(rect)[0] || null;
        return {
          vw: innerWidth, vh: innerHeight, dir: document.documentElement.dir,
          dock: rect(dock), bar: rect(bar), add: rect(add), radius: cs.borderTopLeftRadius, shadow: cs.boxShadow,
          items, dot, offlineInBar: bar.textContent.includes(dotText),
          scrollerTop: scroll.scrollTop, contentBottom: +content.getBoundingClientRect().bottom.toFixed(1),
          lastControl: controls.length ? Math.max(...controls.map(c => c.b)) : null,
          scrollEl: null,
        };
      }, T.add).catch(async e => { throw e; });
      const geoWithDot = () => p.evaluate((addText, dotText) => {
        const rect = e => { const r = e.getBoundingClientRect(); return { x: +r.left.toFixed(1), y: +r.top.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), b: +r.bottom.toFixed(1), r: +r.right.toFixed(1) }; };
        const add = [...document.querySelectorAll('[role="button"]')].find(e => e.textContent.trim() === '+ ' + addText);
        const dock = add.parentElement;
        const bar = dock.lastElementChild;
        const items = [...bar.children].filter(c => c.getAttribute('role') === 'button').map(c => {
          const label = c.lastElementChild;
          const wrap = c.firstElementChild;
          const img = wrap.querySelector('img');
          const badge = wrap.children.length > 1 ? wrap.children[1] : null;
          return { rect: rect(c), text: c.textContent.trim(), label: { ...rect(label), sw: label.scrollWidth, cw: label.clientWidth }, icon: img ? rect(img) : null, badge: badge ? rect(badge) : null };
        });
        const cs = getComputedStyle(bar);
        const root = [...dock.parentElement.children].find(e => e !== dock);
        const scroll = [root, ...root.querySelectorAll('div')].find(e => e.scrollHeight > e.clientHeight + 2) || root;
        scroll.scrollTop = scroll.scrollHeight;
        const content = scroll.firstElementChild;
        const controls = [...content.querySelectorAll('[role="button"],[role="radio"]')].map(rect);
        const dot = [...document.querySelectorAll('[aria-label]')].filter(e => e.getAttribute('aria-label') === dotText && e.getBoundingClientRect().top < 200).map(rect)[0] || null;
        return {
          vw: innerWidth, vh: innerHeight, dir: document.documentElement.dir,
          dock: rect(dock), bar: rect(bar), add: rect(add), radius: cs.borderTopLeftRadius, shadow: cs.boxShadow,
          items, dot, offlineInBar: bar.textContent.includes(dotText),
          contentBottom: +content.getBoundingClientRect().bottom.toFixed(1),
          lastControl: controls.length ? Math.max(...controls.map(c => c.b)) : null,
        };
      }, T.add, T.offline);

      const check = (g, tag, expectBadge) => {
        const f = n => Math.round(n * 10) / 10;
        assert(Math.abs(g.dock.b - g.vh) <= 1.5, `${tag}: dock not flush to the bottom`);
        assert(g.bar.x >= 8 && g.bar.r <= g.vw - 8, `${tag}: bar is not inset from the screen edges (${f(g.bar.x)}..${f(g.bar.r)} of ${g.vw})`);
        assert(g.bar.w <= g.vw - 16, `${tag}: bar is full width`);
        assert(g.bar.b <= g.vh - 8, `${tag}: bar sits on the screen edge instead of floating`);
        assert(parseFloat(g.radius) >= 20, `${tag}: bar corner radius ${g.radius}`);
        assert(g.shadow && g.shadow !== 'none', `${tag}: bar has no shadow`);
        assert(g.add.b <= g.bar.y - 8, `${tag}: add button overlaps the bar`);
        assert.equal(g.items.length, 3, `${tag}: bar should hold three items`);
        g.items.forEach((it, i) => {
          assert(it.rect.x >= g.bar.x - 0.5 && it.rect.r <= g.bar.r + 0.5, `${tag}: item ${i} outside the bar`);
          assert(it.rect.h >= 47.9, `${tag}: item ${i} tap target ${f(it.rect.h)}`);
          assert(it.label.sw <= it.label.cw + 1, `${tag}: item ${i} label "${it.text}" is truncated`);
          assert(it.label.h <= 18, `${tag}: item ${i} label "${it.text}" wraps (${f(it.label.h)}px)`);
          if (expectBadge) assert(it.badge, `${tag}: count badge missing`);
        });
        if (expectBadge) {
          const doc = g.items[0];
          const badgeRight = (doc.badge.x + doc.badge.r) / 2 > (doc.icon.x + doc.icon.r) / 2;
          if (lang === 'ar') assert(!badgeRight, `${tag}: RTL badge should sit on the icon's left`);
          else assert(badgeRight, `${tag}: badge should sit on the icon's right`);
          assert(doc.badge.y < doc.icon.y + 6, `${tag}: badge should sit on the icon's top corner`);
        }
        assert(!g.offlineInBar, `${tag}: offline text still inside the bar`);
        if (g.lastControl != null) assert(g.lastControl <= g.dock.y + 0.5, `${tag}: last control runs under the dock`);
        assert(g.contentBottom <= g.dock.y + 0.5, `${tag}: content runs under the dock (${f(g.contentBottom)} > ${f(g.dock.y)})`);
      };

      await p.setViewport({ width, height, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      await p.goto(`http://127.0.0.1:${server.address().port}`);
      await wait(L.en.empty);
      if (lang !== 'en') { await click(L.en.language); await click(names[lang], 'radio'); }
      await wait(T.empty); await p.reload(); await wait(T.empty);
      await p.evaluate(() => { const s = [...document.querySelectorAll('div')].find(e => e.scrollHeight > e.clientHeight + 2); if (s) s.scrollTop = 0; });
      await p.screenshot({ path: path.join(output, `${file}-empty.png`) });
      const emptyEnd = await geoWithDot(); check(emptyEnd, `${file} empty-end`, false);
      await p.screenshot({ path: path.join(output, `${file}-empty-end.png`) });

      await p.evaluate(rows => localStorage.setItem('wra9i-preview-only', JSON.stringify(rows)), seed);
      await p.reload(); await wait(T.hero);
      await p.evaluate(() => { const s = [...document.querySelectorAll('div')].find(e => e.scrollHeight > e.clientHeight + 2); if (s) s.scrollTop = 0; });
      await p.screenshot({ path: path.join(output, `${file}-list.png`) });
      const list = await geoWithDot(); check(list, `${file} list-end`, true);
      assert(list.dot, `${file}: offline dot missing next to the brand`);
      await p.screenshot({ path: path.join(output, `${file}-list-end.png`) });

      // documents tab scrolls back to the top
      await p.evaluate(() => { const s = [...document.querySelectorAll('div')].find(e => e.scrollHeight > e.clientHeight + 2); if (s) s.scrollTop = s.scrollHeight; });
      const beforeTop = await p.evaluate(() => { const s = [...document.querySelectorAll('div')].find(e => e.scrollHeight > e.clientHeight + 2); return s ? s.scrollTop : 0; });
      await click(T.docs);
      await new Promise(r => setTimeout(r, 500));
      const afterTop = await p.evaluate(() => { const s = [...document.querySelectorAll('div')].find(e => e.scrollHeight > e.clientHeight + 2); return s ? s.scrollTop : 0; });
      assert(beforeTop > 0 ? afterTop < 2 : afterTop === 0, `${file}: documents tab did not scroll to the top`);

      // language tab opens the three choices inside the viewport
      await click(T.language);
      await p.waitForFunction(() => document.querySelectorAll('[role="radio"]').length === 3, { timeout: 5000 });
      const pop = await p.evaluate(() => {
        const rect = e => { const r = e.getBoundingClientRect(); return { x: +r.left.toFixed(1), y: +r.top.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), b: +r.bottom.toFixed(1), r: +r.right.toFixed(1) }; };
        const pills = [...document.querySelectorAll('[role="radio"]')].map(rect);
        return { pills, vw: innerWidth, vh: innerHeight };
      });
      pop.pills.forEach(r => assert(r.x >= -0.5 && r.r <= pop.vw + 0.5 && r.y >= -0.5 && r.b <= pop.vh + 0.5, `${file}: language choice outside the viewport`));
      assert(Math.max(...pop.pills.map(r => r.b)) - Math.min(...pop.pills.map(r => r.y)) <= 56, `${file}: language choices wrapped`);
      await p.screenshot({ path: path.join(output, `${file}-lang.png`) });
      await click(names[lang], 'radio');
      await p.waitForFunction(() => document.querySelectorAll('[role="radio"]').length === 0, { timeout: 5000 });

      // backup tab opens the backup screen, back returns
      await click(T.backup);
      await wait(T.language);
      await click(T.back);
      await wait(T.hero);

      assert.deepEqual(errors, []);
      lines.push(`${file}: pill inset ${Math.round(list.bar.x)}px each side, ${Math.round(list.bar.h)}px tall, radius ${list.radius}, items ${list.items.map(i => Math.round(i.rect.w)).join('/')}px, labels one line, badge ${lang === 'ar' ? 'left' : 'right'}, documents/backup/language taps work`);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(lines.join('\n'));
}
run().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
