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
const labels = {
  en: { docs: 'Documents', back: 'Back', list: 'My documents', empty: 'Never miss an expiry date', hero: 'Next expiry', add: 'Add a document', save: 'Save', dateErr: 'Choose an expiry date.', settings: 'Settings', theme: 'Theme', language: 'Language', reminders: 'Reminders', test: 'Test a notification', temp: 'Test a notification now', passport: 'Passport', ninety: '90 d', expired: 'Expired', noResults: 'No documents in this filter.', auto: 'Automatic', light: 'Light', dark: 'Dark' },
  fr: { docs: 'Papiers', back: 'Retour', list: 'Mes papiers', empty: 'Ne ratez plus une échéance', hero: 'Prochaine échéance', add: 'Ajouter un document', save: 'Enregistrer', dateErr: 'Choisissez une date d’expiration.', settings: 'Paramètres', theme: 'Thème', language: 'Langue', reminders: 'Rappels', test: 'Tester une notification', temp: 'Tester une notification maintenant', passport: 'Passeport', ninety: '90 j', expired: 'Expirés', noResults: 'Aucun document dans ce filtre.', auto: 'Automatique', light: 'Clair', dark: 'Sombre' },
  ar: { docs: 'وثائقي', back: 'رجوع', list: 'وثائقي', empty: 'لا تفوّت موعد انتهاء وثائقك', hero: 'أقرب موعد انتهاء', add: 'أضف وثيقة', save: 'حفظ', dateErr: 'اختر تاريخ انتهاء الصلاحية.', settings: 'الإعدادات', theme: 'المظهر', language: 'اللغة', reminders: 'التذكيرات', test: 'جرّب إشعارًا', temp: 'جرّب إشعار دابا', passport: 'جواز السفر', ninety: '٩٠ يوم', expired: 'منتهية', noResults: 'لا توجد وثائق ضمن هذا الفلتر.', auto: 'تلقائي', light: 'فاتح', dark: 'غامق' },
};
const names = { en: 'English', fr: 'Français', ar: 'العربية' };
const LIGHT_BG = 'rgb(246, 244, 238)';
const DARK_BG = 'rgb(14, 20, 17)';
const iso = n => { const d = new Date(); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const seed = [{ id: 1, title: '', type: 'passport', expires_on: iso(84), created_at: `${iso(-23)}T12:00:00Z`, remind_days_before: 30 }];

async function run() {
  await mkdir(output, { recursive: true });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const lines = [];
  try {
    for (const [width, height] of [[320, 568], [360, 640], [390, 844], [430, 932], [430, 500]]) for (const lang of ['en', 'fr', 'ar']) {
      const ctx = await browser.createBrowserContext(); const p = await ctx.newPage(); const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      const L = labels[lang]; const file = `${lang}-${width}x${height}`;
      const wait = text => p.waitForFunction(s => document.body.innerText.includes(s), { timeout: 5000 }, text);
      const bg = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor);
      const click = async (s, role = 'button') => { await p.waitForFunction((q, r) => [...document.querySelectorAll(`[role="${r}"]`)].some(el => el.textContent.trim() === q || el.getAttribute('aria-label') === q), { timeout: 5000 }, s, role); await p.evaluate((q, r) => [...document.querySelectorAll(`[role="${r}"]`)].find(el => el.textContent.trim() === q || el.getAttribute('aria-label') === q).click(), s, role); };
      const snap = async screen => {
        assert.equal(await p.evaluate(() => innerWidth), width);
        assert(await p.evaluate(() => [...document.querySelectorAll('[role="button"],[role="radio"],[role="tab"],input[type=date]')].every(e => { const r = e.getBoundingClientRect(); return r.height >= 47.9 && r.left >= -1 && r.right <= innerWidth + 1; })));
        await p.screenshot({ path: path.join(output, `${file}-${screen}.png`) });
      };
      const openSettings = async () => { await click(L.settings, 'tab'); await wait(L.theme); };
      const openList = async () => { await click(L.docs, 'tab'); await p.waitForFunction(s => document.body.innerText.includes(s), { timeout: 5000 }, L.hero).catch(() => wait(L.empty)); };
      const dateColors = () => p.evaluate(() => {
        const leaves = [...document.querySelectorAll('div,span')].filter(e => e.children.length === 0);
        const hero = leaves.find(e => e.textContent.includes('\u00b7'));
        const meta = leaves.find(e => /^(Expires|Expire le|Expired|Expir\u00e9 le|\u062a\u0646\u062a\u0647\u064a \u0641\u064a|\u0627\u0646\u062a\u0647\u062a \u0641\u064a)/.test(e.textContent.trim()) && /[\/.-]/.test(e.textContent));
        return { hero: hero ? getComputedStyle(hero).color : null, meta: meta ? getComputedStyle(meta).color : null };
      });
      const clickContains = async text => { await p.evaluate(q => { const el = [...document.querySelectorAll('[role="button"]')].find(e => e.textContent.includes(q)); if (el) el.click(); }, text); };

      await p.setViewport({ width, height, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      await p.goto(`http://127.0.0.1:${server.address().port}`);
      await wait(labels.en.empty);
      assert.equal(await bg(), LIGHT_BG, `${file}: default theme is not light`);
      if (lang !== 'en') { await click(labels.en.settings, 'tab'); await wait(labels.en.theme); await click(names[lang], 'radio'); await wait(L.theme); await click(L.docs, 'tab'); await wait(L.empty); }
      assert.equal(await p.evaluate(() => document.documentElement.dir), lang === 'ar' ? 'rtl' : 'ltr');
      assert.equal(await p.evaluate(() => document.documentElement.lang), lang);
      await snap('empty');

      await p.evaluate(rows => localStorage.setItem('wra9i-preview-only', JSON.stringify(rows)), seed); await p.reload(); await wait(L.hero);
      await snap('list');
      const lightDates = await dateColors();
      assert.equal(lightDates.meta, 'rgb(69, 82, 76)', `${file}: light card date colour is ${lightDates.meta}`);
      assert.equal(lightDates.hero, 'rgb(232, 245, 239)', `${file}: light hero date colour is ${lightDates.hero}`);
      const expiry = await p.evaluate(() => [...document.querySelectorAll('[role=button]')].find(el => el.textContent.includes('84') || el.textContent.includes('٨٤'))?.textContent);
      assert(expiry?.includes(L.passport));
      if (lang === 'ar') {
        const b = await p.evaluate(() => { const a = [...document.querySelectorAll('[role=button]')], target = a.find(e => e.textContent.includes('جواز السفر')); return [target.firstElementChild.getBoundingClientRect().left, target.lastElementChild.getBoundingClientRect().left]; });
        assert(b[0] > b[1], 'RTL row icon should be right of badge');
      }
      const count = lang === 'ar' ? '٠' : '0';
      await click(`${L.expired} ${count}`); await wait(L.noResults);

      // add screen, in light
      await click(`+ ${L.add}`); await wait(L.add); await p.waitForSelector('input[type=date]');
      await snap('add');
      await click(L.save); await wait(L.dateErr);
      await click(L.passport, 'radio'); await click(L.ninety, 'radio');
      await p.$eval('input[type=date]', (node, iso) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(node, iso);
        node.dispatchEvent(new Event('input', { bubbles: true })); node.dispatchEvent(new Event('change', { bubbles: true }));
      }, iso(60));
      await click(L.save); await wait(L.hero);
      const docs = await p.evaluate(() => JSON.parse(localStorage.getItem('wra9i-preview-only')));
      assert.equal(docs.length, 2); assert(docs.some(d => d.remind_days_before === 90 && d.type === 'passport' && d.title === ''));

      // settings: three blocks, flags, then dark mode
      await openSettings();
      await snap('settings');
      const settingsInfo = await p.evaluate(() => {
        const text = document.body.innerText;
        const radios = [...document.querySelectorAll('[role="radio"]')];
        const flags = [...document.querySelectorAll('img')].map(i => ({ w: i.getBoundingClientRect().width, ok: i.naturalWidth > 0 }));
        return { text, radios: radios.length, flags };
      });
      assert(settingsInfo.radios >= 6, `${file}: expected theme and language radios, got ${settingsInfo.radios}`);
      const mustShow = [L.theme, L.language, L.auto, L.light, L.dark, names.en, names.fr, names.ar];
      mustShow.forEach(s => assert(settingsInfo.text.includes(s), `${file}: settings missing "${s}"`));
      [L.reminders, 'Scheduled reminders'].forEach(s => assert(!settingsInfo.text.includes(s), `${file}: reminders block still on the settings screen ("${s}")`));
      assert(settingsInfo.text.includes(L.temp), `${file}: the temporary notification test row is missing`);
      assert(settingsInfo.flags.filter(f => f.w >= 20 && f.ok).length >= 3, `${file}: the three flags did not render (${JSON.stringify(settingsInfo.flags)})`);

      await click(L.dark, 'radio');
      await p.waitForFunction(bg => getComputedStyle(document.body).backgroundColor === bg, { timeout: 5000 }, DARK_BG);
      await snap('settings-dark');
      await openList(); await snap('list-dark');
      const darkDates = await dateColors();
      assert.equal(darkDates.meta, 'rgb(176, 190, 182)', `${file}: dark card date colour is ${darkDates.meta}`);
      assert.equal(darkDates.hero, 'rgb(220, 239, 229)', `${file}: dark hero date colour is ${darkDates.hero}`);
      await click(`+ ${L.add}`); await wait(L.add); await p.waitForSelector('input[type=date]'); await snap('add-dark');
      await clickContains(L.back); await wait(L.hero);

      // dark persists across a reload
      await p.reload(); await wait(L.hero);
      assert.equal(await bg(), DARK_BG, `${file}: dark theme did not persist across reload`);
      assert.equal(await p.evaluate(() => localStorage.getItem('wra9i-preview-theme')), 'dark');

      await openSettings(); await click(L.light, 'radio');
      await p.waitForFunction(bg => getComputedStyle(document.body).backgroundColor === bg, { timeout: 5000 }, LIGHT_BG);
      await openList();

      assert.deepEqual(errors, []);
      console.log(`${file}: empty/list/add/settings in light and dark, flags, theme/language radios, date colours in both themes, theme persists, language persists, filter, date validation, 90-day save passed`);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(lines.join('\n'));
}
run().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
