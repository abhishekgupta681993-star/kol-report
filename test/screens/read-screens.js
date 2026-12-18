/* eslint-disable @typescript-eslint/no-require-imports -- a plain Node script run by npm run test:screens */
// 2j-4: reads every level x range x lens of the dashboard (invented test campaign, Demo data) into screens.json.
// Run against a local dev server with AUTH_TEST_MODE=1 and invented addresses only:
//   BASE_URL=http://localhost:3110 node test/screens/read-screens.js && python3 test/screens/check-screens.py screens.json
const { chromium } = require('playwright');
const fs=require('fs');
const {pages,readPage}=require('./walk-core.js');
const B=process.env.BASE_URL||'http://localhost:3110';
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:1000}});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto(B+'/sign-in');const tf=p.locator('form',{hasText:'Test sign-in'});await tf.locator('input[name=email]').fill('admin.one@demo-company.test');await tf.locator('input[name=hd]').fill('demo-company.test');
await Promise.all([p.waitForURL(u=>!String(u).includes('sign-in')),tf.locator('text=Test sign-in').click()]);
const out={};
for(const {key,path} of pages()){
  await p.goto(B+path);await p.waitForLoadState('networkidle');
  out[key]=await p.evaluate(`(${readPage.toString()})(document)`);
}
fs.writeFileSync(process.env.OUT||'screens.json',JSON.stringify(out,null,1));console.log('pages',Object.keys(out).length,'errors',errs.length,errs.slice(0,2));await b.close()})();
