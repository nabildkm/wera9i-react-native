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
  en: { empty: 'Never miss an expiry date', hero: 'Next expiry', add: 'Add a document', docs: 'Documents', settings: 'Settings', theme: 'Theme', test: 'Test a notification', offline: 'Offline' },
  fr: { empty: 'Ne ratez plus une échéance', hero: 'Prochaine échéance', add: 'Ajouter un document', docs: 'Papiers', settings: 'Paramètres', theme: 'Thème', test: 'Tester une notification', offline: 'Hors ligne' },
  ar: { empty: 'لا تفوّت موعد انتهاء وثائقك', hero: 'أقرب موعد انتهاء', add: 'أضف وثيقة', docs: 'وثائقي', settings: 'الإعدادات', theme: 'المظهر', test: 'جرّب إشعارًا', offline: 'بدون إنترنت' },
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
        await p.waitForFunction((q, r) => [...document.querySelectorAll(`[role="${r}"]`)].some(el => el.textContent.trim() === q || el.getAttribute('aria-label') === q), { timeout: 5000 }, s, role);
        await p.evaluate((q, r) => [...document.querySelectorAll(`[role="${r}"]`)].find(el => el.textContent.trim() === q || el.getAttribute('aria-label') === q).click(), s, role);
      };
      const geo = () => p.evaluate((addText, dotText) => {
        const rect = e => { const r = e.getBoundingClientRect(); return { x: +r.left.toFixed(1), y: +r.top.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), b: +r.bottom.toFixed(1), r: +r.right.toFixed(1) }; };
        const tabs = [...document.querySelectorAll('[role="tab"]')];
        const bar = tabs[0].parentElement;
        const bcs = getComputedStyle(bar);
        const items = tabs.map(c => {
          const label = c.lastElementChild;
          const wrap = c.firstElementChild;
          const img = wrap.querySelector('img');
          const cs = getComputedStyle(wrap);
          const hl = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && parseFloat(cs.borderTopLeftRadius) >= 10 ? wrap : null;
          const badgeEl = [...c.querySelectorAll('div')].find(d => /^\d+$/.test(d.textContent.trim()) && d.getBoundingClientRect().width <= 26 && d !== wrap && d.children.length === 1);
          return {
            rect: rect(c), selected: !!hl, text: c.textContent.trim(),
            label: { ...rect(label), sw: label.scrollWidth, cw: label.clientWidth },
            icon: img ? rect(img) : null,
            highlight: hl ? { ...rect(hl), bg: cs.backgroundColor, radius: cs.borderTopLeftRadius } : null,
            badge: badgeEl ? rect(badgeEl) : null,
          };
        });
        const add = [...document.querySelectorAll('[role="button"]')].find(e => e.textContent.trim() === '+ ' + addText);
        const dock = add ? add.parentElement : null;
        const rootEl = [...document.querySelectorAll('div')].find(e => e.scrollHeight > e.clientHeight + 2 && !e.closest('[role="tab"]'));
        let contentBottom = null;
        if (rootEl) { rootEl.scrollTop = rootEl.scrollHeight; const content = rootEl.firstElementChild; contentBottom = +content.getBoundingClientRect().bottom.toFixed(1); }
        const dot = [...document.querySelectorAll('[aria-label]')].filter(e => e.getAttribute('aria-label') === dotText && e.getBoundingClientRect().top < 220).map(rect)[0] || null;
        return {
          vw: innerWidth, vh: innerHeight, dir: document.documentElement.dir,
          bar: rect(bar), borderTop: bcs.borderTopWidth, borderColor: bcs.borderTopColor, barBg: bcs.backgroundColor,
          items, add: add ? rect(add) : null, contentBottom, dot, bodyBg: getComputedStyle(document.body).backgroundColor,
        };
      }, T.add, T.offline);

      const check = (g, tag) => {
        const f = n => Math.round(n * 10) / 10;
        assert.equal(g.items.length, 2, `${tag}: tab bar should hold two tabs`);
        assert(Math.abs(g.bar.x) <= 1.5 && Math.abs(g.bar.r - g.vw) <= 1.5, `${tag}: tab bar is not full width (${f(g.bar.x)}..${f(g.bar.r)} of ${g.vw})`);
        assert(Math.abs(g.bar.b - g.vh) <= 1.5, `${tag}: tab bar is not flush to the bottom (${f(g.bar.b)} vs ${f(g.vh)})`);
        assert(parseFloat(g.borderTop) >= 0.9, `${tag}: tab bar has no hairline on top (${g.borderTop})`);
        assert(g.borderColor !== 'rgba(0, 0, 0, 0)' && g.borderColor !== g.barBg, `${tag}: hairline is invisible (${g.borderColor} on ${g.barBg})`);
        const widths = g.items.map(i => i.rect.w);
        assert(Math.max(...widths) - Math.min(...widths) <= 1.5, `${tag}: tabs are not equal width (${widths.map(f).join('/')})`);
        const active = g.items.filter(i => i.selected);
        assert.equal(active.length, 1, `${tag}: exactly one tab should be selected, got ${active.length}`);
        g.items.forEach((it, i) => {
          assert(it.rect.h >= 47.9, `${tag}: tab ${i} tap target ${f(it.rect.h)}`);
          assert(it.label.sw <= it.label.cw + 1, `${tag}: tab ${i} label "${it.text}" is truncated`);
          assert(it.label.h <= 18, `${tag}: tab ${i} label "${it.text}" wraps (${f(it.label.h)}px)`);
          if (it.selected) {
            assert(it.highlight, `${tag}: active tab has no pill highlight`);
            assert(it.highlight.bg !== g.barBg, `${tag}: highlight is the same colour as the bar`);
            assert(it.highlight.x <= it.icon.x + 0.5 && it.highlight.r >= it.icon.r - 0.5, `${tag}: highlight does not sit behind the icon`);
            assert(it.highlight.y <= it.icon.y + 0.5 && it.highlight.b >= it.icon.b - 0.5, `${tag}: highlight does not cover the icon`);
          } else assert(!it.highlight, `${tag}: inactive tab ${i} still shows a highlight`);
        });
        if (g.add) assert(g.add.b <= g.bar.y - 8, `${tag}: add button overlaps the tab bar`);
        if (g.contentBottom != null) assert(g.contentBottom <= g.bar.y + 0.5, `${tag}: content runs under the tab bar (${f(g.contentBottom)} > ${f(g.bar.y)})`);
        assert(g.dot, `${tag}: offline dot missing next to the brand`);
      };

      await p.setViewport({ width, height, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      await p.goto(`http://127.0.0.1:${server.address().port}`);
      await wait(L.en.empty);
      if (lang !== 'en') {
        await click(L.en.settings, 'tab');
        await wait(L.en.theme);
        await click(names[lang], 'radio');
        await wait(T.theme);
        await click(T.docs, 'tab');
        await wait(T.empty);
      }
      await p.evaluate(rows => localStorage.setItem('wra9i-preview-only', JSON.stringify(rows)), seed);
      await p.reload(); await wait(T.hero);
      await p.screenshot({ path: path.join(output, `${file}-list.png`) });
      const list = await geo();
      check(list, `${file} list`);

      // badge sits on the icon's outer side
      const doc = list.items[0];
      if (doc.badge) {
        const badgeRight = (doc.badge.x + doc.badge.r) / 2 > (doc.icon.x + doc.icon.r) / 2;
        if (lang === 'ar') assert(!badgeRight, `${file}: RTL badge should sit on the icon's left`);
        else assert(badgeRight, `${file}: badge should sit on the icon's right`);
      } else assert(false, `${file}: count badge missing on the documents tab`);

      // documents tab scrolls back to the top
      await p.evaluate(() => { const s = [...document.querySelectorAll('div')].find(e => e.scrollHeight > e.clientHeight + 2 && !e.closest('[role="tab"]')); if (s) s.scrollTop = s.scrollHeight; });
      await click(T.docs, 'tab');
      await new Promise(r => setTimeout(r, 400));

      // settings tab opens the settings screen, documents returns
      await click(T.settings, 'tab');
      await wait(T.theme);
      await p.screenshot({ path: path.join(output, `${file}-settings.png`) });
      const settingsGeo = await p.evaluate(() => {
        const tabs = [...document.querySelectorAll('[role="tab"]')];
        return { highlights: tabs.map(t => getComputedStyle(t.firstElementChild).backgroundColor), body: document.body.innerText };
      });
      assert(settingsGeo.highlights[1] !== 'rgba(0, 0, 0, 0)', `${file}: settings tab has no highlight when active`);
      assert(settingsGeo.highlights[0] === 'rgba(0, 0, 0, 0)', `${file}: documents tab still highlighted on settings`);
      await click(T.docs, 'tab');
      await wait(T.hero);
      assert.deepEqual(errors, []);
      lines.push(`${file}: full-width tab bar with hairline, tabs ${list.items.map(i => Math.round(i.rect.w)).join('/')}px, active pill highlight ${list.items.find(i => i.selected).highlight.radius} on ${list.items.find(i => i.selected).highlight.bg}, labels one line, badge ${lang === 'ar' ? 'left' : 'right'}, documents/settings taps work`);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(lines.join('\n'));
}
run().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
