/* eslint-disable @typescript-eslint/no-require-imports -- a plain Node script run by npm run test:screens */
// 2j-4: reads every level x range x lens of the dashboard (invented test campaign, Demo data) into screens.json.
// Run against a local dev server with AUTH_TEST_MODE=1 and invented addresses only:
//   BASE_URL=http://localhost:3110 node test/screens/read-screens.js && python3 test/screens/check-screens.py screens.json
const { chromium } = require('playwright');
const fs=require('fs');
const B=process.env.BASE_URL||'http://localhost:3110', C='client=Demo+Client&brand=Demo+Biscuit&mp=MP-2701-901';
const levels={all:'',client:'client=Demo+Client',brand:'client=Demo+Client&brand=Demo+Biscuit',campaign:C,
 tiktok:C+'&platform=tiktok',instagram:C+'&platform=instagram',
 tt_alpha:C+'&platform=tiktok&creator=tt_alpha+%7C+tiktok',tt_bravo:C+'&platform=tiktok&creator=tt_bravo+%7C+tiktok',
 ig_charlie:C+'&platform=instagram&creator=ig_charlie+%7C+instagram',ig_delta:C+'&platform=instagram&creator=ig_delta+%7C+instagram',
 C001:C+'&platform=tiktok&creator=tt_alpha+%7C+tiktok&piece=KC-2701-902-C001',C005:C+'&platform=instagram&creator=ig_charlie+%7C+instagram&piece=KC-2701-902-C005',
 C021:C+'&platform=instagram&creator=ig_charlie+%7C+instagram&piece=KC-2701-902-C021',C003:C+'&platform=tiktok&creator=tt_bravo+%7C+tiktok&piece=KC-2701-902-C003'};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:1000}});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto(B+'/sign-in');const tf=p.locator('form',{hasText:'Test sign-in'});await tf.locator('input[name=email]').fill('admin.one@demo-company.test');await tf.locator('input[name=hd]').fill('demo-company.test');
await Promise.all([p.waitForURL(u=>!String(u).includes('sign-in')),tf.locator('text=Test sign-in').click()]);
const out={};
for(const [lv,q] of Object.entries(levels)) for(const rg of ['','&from=2027-01-13&to=2027-01-14']) for(const lens of ['overall','organic','paid','blended']){
  const url=B+'/?'+q+rg+(lens==='overall'?'':'&lens='+lens);
  await p.goto(url);await p.waitForLoadState('networkidle');
  const r=await p.evaluate(()=>{
    const split={};document.querySelectorAll('table.split tbody tr').forEach(tr=>{const t=[...tr.children].map(x=>x.innerText.trim());split[t[0]]=t.slice(1)});
    const tiles={};document.querySelectorAll('.kpis > *').forEach(k=>{const h=k.querySelector('h2,.card-h');const name=(h?h.innerText:k.innerText).split('\n')[0].trim();tiles[name]={big:(k.querySelector('.big b')||{}).innerText||null,text:k.innerText.replace(/\n/g,' | ')}});
    const ah=document.querySelector('#t-attn');
    return {split,tiles,attn:ah?ah.parentElement.innerText.replace(/\n/g,' '):null,attnItems:[...document.querySelectorAll('.attn li')].map(l=>l.innerText.split('\n')[0]+' :: '+(l.innerText.split('\n')[1]||'')),
      top:[...document.querySelectorAll('[aria-labelledby=t-creators] tbody tr')].map(r=>r.innerText.replace(/\t/g,' / ')).slice(0,12), title:document.title, h1:(document.querySelector('h1')||{}).innerText};
  });
  out[`${lv}|${rg?'range':'whole'}|${lens}`]=r;
}
fs.writeFileSync(process.env.OUT||'screens.json',JSON.stringify(out,null,1));console.log('pages',Object.keys(out).length,'errors',errs.length,errs.slice(0,2));await b.close()})();
