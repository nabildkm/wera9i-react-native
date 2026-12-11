const { createServer } = require('node:http');
const { readFile, mkdir } = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const puppeteer = require('puppeteer-core');
const [root, output] = process.argv.slice(2);
const server = createServer(async (req,res) => {
  const name = new URL(req.url,'http://localhost').pathname;
  try {
    const file = name==='/'?'index.html':name.slice(1);
    const data=await readFile(path.join(root,file));
    res.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.png':'image/png','.ico':'image/x-icon'}[path.extname(file)]||'application/octet-stream'});res.end(data);
  } catch { res.writeHead(404);res.end(); }
});
const labels={en:{list:'My documents',backup:'Backup',empty:'Never miss an expiry date',hero:'Next expiry',add:'Add a document',save:'Save',dateErr:'Choose an expiry date.',language:'Language',passport:'Passport',ninety:'90 d',expired:'Expired',noResults:'No documents in this filter.'},fr:{list:'Mes papiers',backup:'Sauvegarde',empty:'Ne ratez plus une échéance',hero:'Prochaine échéance',add:'Ajouter un document',save:'Enregistrer',dateErr:'Choisissez une date d’expiration.',language:'Langue',passport:'Passeport',ninety:'90 j',expired:'Expirés',noResults:'Aucun document dans ce filtre.'},ar:{list:'وثائقي',backup:'النسخ الاحتياطي',empty:'لا تفوّت موعد انتهاء وثائقك',hero:'أقرب موعد انتهاء',add:'أضف وثيقة',save:'حفظ',dateErr:'اختر تاريخ انتهاء الصلاحية.',language:'اللغة',passport:'جواز السفر',ninety:'٩٠ يوم',expired:'منتهية',noResults:'لا توجد وثائق ضمن هذا الفلتر.'}};
const names={en:'English',fr:'Français',ar:'العربية'};
function isoOffset(days) { const d=new Date(); d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10); }
const seed=[{id:1,title:'',type:'passport',expires_on:isoOffset(84),created_at:`${isoOffset(-23)}T12:00:00Z`,remind_days_before:30}];
async function run() {
  await mkdir(output,{recursive:true});
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  try {
    for(const [width,height] of [[320,568],[360,640],[390,844],[430,932],[430,500]]) for(const lang of ['en','fr','ar']) {
      const ctx=await browser.createBrowserContext(); const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
      const L=labels[lang];const file=`${lang}-${width}x${height}`;
      const wait=text=>p.waitForFunction(s=>document.body.innerText.includes(s),{timeout:5000},text);
      const click=async(s,role='button')=>{await p.waitForFunction((q,r)=>[...document.querySelectorAll(`[role="${r}"]`)].some(el=>el.textContent.trim()===q || el.getAttribute('aria-label')===q),{timeout:5000},s,role);await p.evaluate((q,r)=>[...document.querySelectorAll(`[role="${r}"]`)].find(el=>el.textContent.trim()===q || el.getAttribute('aria-label')===q).click(),s,role);};
      const snap=async screen=>{
        assert.equal(await p.evaluate(()=>innerWidth),width);
        assert(await p.evaluate(()=>[...document.querySelectorAll('[role="button"],[role="radio"],input[type=date]')].every(e=>{const r=e.getBoundingClientRect();return r.height>=47.9 && r.left>=-1 && r.right<=innerWidth+1;})));
        await p.screenshot({path:path.join(output,`${file}-${screen}.png`)});
      };
      await p.setViewport({width,height,deviceScaleFactor:1,isMobile:true,hasTouch:true});
      await p.goto(`http://127.0.0.1:${server.address().port}`);
      await wait(labels.en.empty);
      if(lang!=='en'){await click(labels.en.language);await click(names[lang],'radio');}
      await wait(L.empty);await p.reload();await wait(L.empty);
      assert.equal(await p.evaluate(()=>document.documentElement.dir),lang==='ar'?'rtl':'ltr');
      assert.equal(await p.evaluate(()=>document.documentElement.lang),lang);
      await snap('empty');
      await click(L.backup);await wait(L.language);await snap('backup');
      await p.evaluate(rows=>localStorage.setItem('wra9i-preview-only',JSON.stringify(rows)),seed);await p.reload();await wait(L.hero);
      await snap('list');
      const expiry=await p.evaluate(()=>[...document.querySelectorAll('[role=button]')].find(el=>el.textContent.includes('84')||el.textContent.includes('٨٤'))?.textContent);
      assert(expiry?.includes(L.passport));
      if(lang==='ar'){
        const b=await p.evaluate(()=>{const a=[...document.querySelectorAll('[role=button]')],target=a.find(e=>e.textContent.includes('جواز السفر'));return [target.firstElementChild.getBoundingClientRect().left,target.lastElementChild.getBoundingClientRect().left];});
        assert(b[0]>b[1],'RTL row icon should be right of badge');
      }
      const count=lang==='ar'?'٠':'0';await click(`${L.expired} ${count}`);await wait(L.noResults);
      await click(`+ ${L.add}`);await wait(L.add);await p.waitForSelector('input[type=date]');
      await snap('add');
      await click(L.save);await wait(L.dateErr);
      await click(L.passport,'radio');await click(L.ninety,'radio');
      await p.$eval('input[type=date]', (node,iso)=>{
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(node,iso);
        node.dispatchEvent(new Event('input',{bubbles:true}));node.dispatchEvent(new Event('change',{bubbles:true}));
      },isoOffset(60));
      await click(L.save);await wait(L.hero);
      const docs=await p.evaluate(()=>JSON.parse(localStorage.getItem('wra9i-preview-only')));
      assert.equal(docs.length,2);assert(docs.some(d=>d.remind_days_before===90 && d.type==='passport' && d.title===''));
      assert.deepEqual(errors,[]);console.log(`${file}: four screens, language persistence, layout, filter, date validation and 90-day save passed`);
      await ctx.close();
    }
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
