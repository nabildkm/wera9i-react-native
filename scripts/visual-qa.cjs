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
  en: { docs: 'Documents', back: 'Back', list: 'My documents', empty: 'Never miss an expiry date', hero: 'Next expiry', add: 'Add a document', save: 'Save', expiry: 'Expiry date', chooseDate: 'Choose a date', dateErr: 'Choose an expiry date.', settings: 'Settings', theme: 'Theme', language: 'Language', reminders: 'Reminders', test: 'Test a notification', temp: 'Test a notification now', passport: 'Passport', ninety: '90 d', expired: 'Expired', noResults: 'No documents in this filter.', auto: 'Automatic', light: 'Light', dark: 'Dark' },
  fr: { docs: 'Papiers', back: 'Retour', list: 'Mes papiers', empty: 'Ne ratez plus une échéance', hero: 'Prochaine échéance', add: 'Ajouter un document', save: 'Enregistrer', expiry: 'Date d’expiration', chooseDate: 'Choisir une date', dateErr: 'Choisissez une date d’expiration.', settings: 'Paramètres', theme: 'Thème', language: 'Langue', reminders: 'Rappels', test: 'Tester une notification', temp: 'Tester une notification maintenant', passport: 'Passeport', ninety: '90 j', expired: 'Expirés', noResults: 'Aucun document dans ce filtre.', auto: 'Automatique', light: 'Clair', dark: 'Sombre' },
  ar: { docs: 'وثائقي', back: 'رجوع', list: 'وثائقي', empty: 'لا تفوّت موعد انتهاء وثائقك', hero: 'أقرب موعد انتهاء', add: 'أضف وثيقة', save: 'حفظ', expiry: 'تاريخ الانتهاء', chooseDate: 'اختر تاريخًا', dateErr: 'اختر تاريخ انتهاء الصلاحية.', settings: 'الإعدادات', theme: 'المظهر', language: 'اللغة', reminders: 'التذكيرات', test: 'جرّب إشعارًا', temp: 'جرّب إشعار دابا', passport: 'جواز السفر', ninety: '٩٠ يوم', expired: 'منتهية', noResults: 'لا توجد وثائق ضمن هذا الفلتر.', auto: 'تلقائي', light: 'فاتح', dark: 'غامق' },
};
const names = { en: 'English', fr: 'Français', ar: 'العربية' };
const LIGHT_BG = 'rgb(246, 244, 238)';
const DARK_BG = 'rgb(14, 20, 17)';
// calendar colours straight from PALETTES: hero header, primary fill for the chosen day and Save, brand for Cancel
const LIGHT_CAL = { header: 'rgb(11, 93, 79)', selected: 'rgb(11, 93, 79)', cancel: 'rgb(11, 93, 79)' };
const DARK_CAL = { header: 'rgb(18, 70, 58)', selected: 'rgb(20, 107, 85)', cancel: 'rgb(99, 214, 168)' };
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
        assert(await p.evaluate(() => [...document.querySelectorAll('[role="button"],[role="radio"],[role="tab"]')].every(e => { const r = e.getBoundingClientRect(); return r.height >= 47.9 && r.left >= -1 && r.right <= innerWidth + 1; })));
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

      // the in-app calendar replaced the native date dialog, so the date is set by opening the
      // sheet, moving a month and tapping a day instead of filling an input[type=date]
      const waitForTrigger = () => p.waitForFunction(l => [...document.querySelectorAll('[role="button"]')].some(e => (e.getAttribute('aria-label') || '').startsWith(l + ':')), { timeout: 5000 }, L.expiry);
      const openCalendar = async () => {
        await waitForTrigger();
        await p.evaluate(l => [...document.querySelectorAll('[role="button"]')].find(e => (e.getAttribute('aria-label') || '').startsWith(l + ':')).click(), L.expiry);
        await p.waitForSelector('[data-testid="calendar-sheet"]', { timeout: 5000 });
        // the sheet fades in; wait until it is fully opaque so a screenshot shows the real state
        await p.waitForFunction(() => {
          const el = document.querySelector('[data-testid="calendar-sheet"]');
          if (!el) return false;
          for (let n = el; n; n = n.parentElement) if (parseFloat(getComputedStyle(n).opacity) < 1) return false;
          return true;
        }, { timeout: 5000 });
      };
      const clickSel = async sel => { await p.waitForSelector(sel, { timeout: 5000 }); await p.evaluate(q => document.querySelector(q).click(), sel); };
      const monthText = () => p.evaluate(() => document.querySelector('[data-testid="calendar-header"]').innerText.trim());
      const calendarInfo = () => p.evaluate(() => {
        const rect = e => { const r = e.getBoundingClientRect(); return { x: +r.left.toFixed(1), y: +r.top.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), b: +r.bottom.toFixed(1), r: +r.right.toFixed(1) }; };
        const one = q => document.querySelector(q);
        const sheet = one('[data-testid="calendar-sheet"]');
        const header = one('[data-testid="calendar-header"]');
        const selected = one('[data-testid="cal-day-selected"]');
        const save = one('[data-testid="calendar-save"]');
        const cancel = one('[data-testid="calendar-cancel"]');
        const days = [...document.querySelectorAll('[data-testid^="cal-day"]')].map(rect);
        const byRow = {};
        days.forEach(d => { const k = Math.round(d.y); byRow[k] = (byRow[k] || 0) + 1; });
        const weekRow = one('[data-testid="cal-weekrow"]');
        const weekLabels = weekRow ? [...weekRow.children] : [];
        return {
          vw: innerWidth, vh: innerHeight, dir: document.documentElement.dir,
          sheet: rect(sheet),
          headerBg: header ? getComputedStyle(header).backgroundColor : null,
          selectedBg: selected && selected.firstElementChild ? getComputedStyle(selected.firstElementChild).backgroundColor : null,
          saveBg: save ? getComputedStyle(save).backgroundColor : null,
          cancelColor: cancel && cancel.firstElementChild ? getComputedStyle(cancel.firstElementChild).color : null,
          days, rows: Object.values(byRow), cols: new Set(days.map(d => Math.round(d.x))).size,
          weekLabels: weekLabels.map(e => ({ w: e.getBoundingClientRect().width, sw: e.scrollWidth, text: e.textContent })),
          scrollW: document.documentElement.scrollWidth,
        };
      });
      const checkCalendar = (g, tag, want) => {
        assert.equal(g.headerBg, want.header, `${tag}: header is ${g.headerBg}, expected ${want.header}`);
        assert.equal(g.selectedBg, want.selected, `${tag}: selected day is ${g.selectedBg}, expected ${want.selected}`);
        assert.equal(g.saveBg, want.selected, `${tag}: Save is ${g.saveBg}, expected ${want.selected}`);
        assert.equal(g.cancelColor, want.cancel, `${tag}: Cancel text is ${g.cancelColor}, expected ${want.cancel}`);
        assert(g.sheet.x >= -1 && g.sheet.r <= g.vw + 1, `${tag}: the sheet overflows horizontally (${g.sheet.x}..${g.sheet.r} of ${g.vw})`);
        assert(g.sheet.y >= -1 && g.sheet.b <= g.vh + 1, `${tag}: the sheet is off screen (${g.sheet.y}..${g.sheet.b} of ${g.vh})`);
        assert(g.scrollW <= g.vw, `${tag}: the page overflows horizontally (${g.scrollW} > ${g.vw})`);
        assert(g.days.length >= 28 && g.days.length <= 31, `${tag}: ${g.days.length} day cells`);
        assert(g.rows.length >= 4 && g.rows.length <= 6, `${tag}: ${g.rows.length} week rows`);
        assert.equal(g.cols, 7, `${tag}: the grid has ${g.cols} columns`);
        assert(Math.max(...g.rows) === 7, `${tag}: no week row is full (${g.rows.join('/')})`);
        g.days.forEach((d, i) => {
          assert(d.h >= 47.9, `${tag}: day cell ${i} tap target is ${d.h}`);
          assert(d.x >= g.sheet.x - 1 && d.r <= g.sheet.r + 1, `${tag}: day cell ${i} sticks out of the sheet`);
          assert(d.y >= g.sheet.y - 1 && d.b <= g.sheet.b + 1, `${tag}: day cell ${i} is clipped by the sheet`);
        });
        assert.equal(g.weekLabels.length, 7, `${tag}: ${g.weekLabels.length} weekday labels`);
        g.weekLabels.forEach((l, i) => assert(l.sw <= l.w + 1, `${tag}: weekday label ${i} "${l.text}" is clipped (${l.sw} > ${l.w})`));
      };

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
      await click(`+ ${L.add}`); await wait(L.add); await waitForTrigger();
      await snap('add');
      // the three quick date chips sit right under the field, on one row, nothing clipped at 320px
      const chips = await p.evaluate(() => {
        const rect = e => { const r = e.getBoundingClientRect(); return { x: +r.left.toFixed(1), y: +r.top.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), b: +r.bottom.toFixed(1), r: +r.right.toFixed(1) }; };
        return [...document.querySelectorAll('[data-testid="date-chip"]')].map(e => {
          const label = e.firstElementChild && e.firstElementChild.firstElementChild;
          return { text: e.textContent.trim(), ...rect(e), label: label ? rect(label) : null };
        });
      });
      assert.equal(chips.length, 3, `${file}: expected three quick date chips, got ${JSON.stringify(chips)}`);
      const chipTops = chips.map(c => c.y);
      assert(Math.max(...chipTops) - Math.min(...chipTops) <= 1, `${file}: the quick date chips are not on one row (${chipTops.join('/')})`);
      chips.forEach((c, i) => {
        assert(c.h >= 47.9, `${file}: chip ${i} tap target is ${c.h}`);
        assert(c.x >= 19 && c.r <= width - 19, `${file}: chip ${i} "${c.text}" sticks out (${c.x}..${c.r} of ${width})`);
        assert(c.label && c.label.h <= 22, `${file}: chip ${i} "${c.text}" label wrapped (${c.label && c.label.h})`);
      });
      await click(L.save); await wait(L.dateErr);
      await click(L.passport, 'radio'); await click(L.ninety, 'radio');
      // tapping a chip sets the date straight away and marks itself
      await p.evaluate(() => document.querySelectorAll('[data-testid="date-chip"]')[0].click());
      const afterChip = await p.evaluate(l => [...document.querySelectorAll('[role="button"]')].find(e => (e.getAttribute('aria-label') || '').startsWith(l + ':')).getAttribute('aria-label'), L.expiry);
      assert(!afterChip.includes(L.chooseDate), `${file}: the chip did not set a date (${afterChip})`);
      const chipBg = await p.evaluate(() => getComputedStyle(document.querySelectorAll('[data-testid="date-chip"]')[0].firstElementChild).backgroundColor);
      assert.equal(chipBg, LIGHT_CAL.selected, `${file}: the tapped chip is not marked active (${chipBg})`);
      await openCalendar();
      await snap('calendar-light');
      const g = await calendarInfo();
      checkCalendar(g, `${file} calendar light`, LIGHT_CAL);
      // choosing another day must leave today's ring in place next to the filled chosen day
      await p.evaluate(() => {
        const cells = [...document.querySelectorAll('[data-testid^="cal-day"]')];
        const current = document.querySelector('[data-testid="cal-day-selected"]');
        cells.filter(c => c !== current).pop().click();
      });
      await snap('calendar-picked');
      const marks = await p.evaluate(() => [...document.querySelectorAll('[data-testid^="cal-day"]')].map(c => {
        const cs = getComputedStyle(c.firstElementChild);
        return { border: cs.borderTopWidth, bg: cs.backgroundColor };
      }).filter(x => x.border !== '0px' || x.bg !== 'rgba(0, 0, 0, 0)'));
      assert.equal(marks.length, 2, `${file}: expected today's ring plus the chosen day, got ${JSON.stringify(marks)}`);
      assert(marks.some(m => m.bg === LIGHT_CAL.selected), `${file}: the chosen day is not filled green (${JSON.stringify(marks)})`);
      assert(marks.some(m => m.border !== '0px'), `${file}: today has no ring (${JSON.stringify(marks)})`);
      const month0 = await monthText();
      await clickSel('[data-testid="calendar-next"]');
      await p.waitForFunction(t => document.querySelector('[data-testid="calendar-header"]').innerText.trim() !== t, { timeout: 5000 }, month0);
      const day15 = lang === 'ar' ? '١٥' : '15';
      await p.evaluate(txt => { const el = [...document.querySelectorAll('[data-testid^="cal-day"]')].find(e => e.textContent.trim() === txt); el.click(); }, day15);
      await clickSel('[data-testid="calendar-save"]');
      await p.waitForSelector('[data-testid="calendar-sheet"]', { hidden: true });
      const triggerLabel = await p.evaluate(l => [...document.querySelectorAll('[role="button"]')].find(e => (e.getAttribute('aria-label') || '').startsWith(l + ':')).getAttribute('aria-label'), L.expiry);
      assert(!triggerLabel.includes(L.chooseDate), `${file}: trigger still reads "choose a date" after picking (${triggerLabel})`);
      await click(L.save); await wait(L.hero);
      const docs = await p.evaluate(() => JSON.parse(localStorage.getItem('wra9i-preview-only')));
      assert.equal(docs.length, 2); assert(docs.some(d => d.remind_days_before === 90 && d.type === 'passport' && d.title === '' && d.expires_on.endsWith('-15')));

      // settings: three blocks, flags, then dark mode
      await openSettings();
      await snap('settings');
      const settingsInfo = await p.evaluate(() => {
        const text = document.body.innerText;
        const radios = [...document.querySelectorAll('[role="radio"]')];
        const flags = [...document.querySelectorAll('img')].map(i => ({ w: i.getBoundingClientRect().width, ok: i.naturalWidth > 0 }));
        return { text, radios: radios.length, flags };
      });
      assert.equal(settingsInfo.radios, 6, `${file}: settings should hold exactly three theme and three language radios, got ${settingsInfo.radios}`);
      const mustShow = [L.theme, L.language, L.auto, L.light, L.dark, names.en, names.fr, names.ar];
      mustShow.forEach(s => assert(settingsInfo.text.includes(s), `${file}: settings missing "${s}"`));
      [L.reminders, 'Scheduled reminders', L.temp, L.test, 'Temporary test', 'Test a notification', 'Test a notification now'].forEach(s => assert(!settingsInfo.text.includes(s), `${file}: settings still shows a notification control ("${s}")`));
      assert(settingsInfo.flags.filter(f => f.w >= 20 && f.ok).length >= 3, `${file}: the three flags did not render (${JSON.stringify(settingsInfo.flags)})`);

      await click(L.dark, 'radio');
      await p.waitForFunction(bg => getComputedStyle(document.body).backgroundColor === bg, { timeout: 5000 }, DARK_BG);
      await snap('settings-dark');
      await openList(); await snap('list-dark');
      const darkDates = await dateColors();
      assert.equal(darkDates.meta, 'rgb(176, 190, 182)', `${file}: dark card date colour is ${darkDates.meta}`);
      assert.equal(darkDates.hero, 'rgb(220, 239, 229)', `${file}: dark hero date colour is ${darkDates.hero}`);
      await click(`+ ${L.add}`); await wait(L.add); await waitForTrigger(); await snap('add-dark');
      await openCalendar(); await snap('calendar-dark');
      const gDark = await calendarInfo();
      checkCalendar(gDark, `${file} calendar dark`, DARK_CAL);
      await clickSel('[data-testid="calendar-cancel"]');
      await p.waitForSelector('[data-testid="calendar-sheet"]', { hidden: true });
      await clickContains(L.back); await wait(L.hero);

      // dark persists across a reload
      await p.reload(); await wait(L.hero);
      assert.equal(await bg(), DARK_BG, `${file}: dark theme did not persist across reload`);
      assert.equal(await p.evaluate(() => localStorage.getItem('wra9i-preview-theme')), 'dark');

      await openSettings(); await click(L.light, 'radio');
      await p.waitForFunction(bg => getComputedStyle(document.body).backgroundColor === bg, { timeout: 5000 }, LIGHT_BG);
      await openList();

      assert.deepEqual(errors, []);
      console.log(`${file}: empty/list/add/settings in light and dark, flags, theme/language radios, date colours in both themes, theme persists, language persists, filter, date validation, in-app calendar green in both themes with no clipping, day picked and saved, three quick date chips on one row and working, settings holds only theme and language, 90-day save passed`);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(lines.join('\n'));
}
run().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => server.close());
