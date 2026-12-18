// Shared by test/screens/read-screens.js (local, Playwright) and test/screens/walk-test-copy.js (pasted into a
// signed-in browser on the test copy, step 4a-1): the pages walked and what is read from each. Demo data only.
// readPage takes a document so it works on the live page and on a page fetched and parsed in the browser.
const C='client=Demo+Client&brand=Demo+Biscuit&mp=MP-2701-901';
const LEVELS={all:'',client:'client=Demo+Client',brand:'client=Demo+Client&brand=Demo+Biscuit',campaign:C,
 tiktok:C+'&platform=tiktok',instagram:C+'&platform=instagram',
 tt_alpha:C+'&platform=tiktok&creator=tt_alpha+%7C+tiktok',tt_bravo:C+'&platform=tiktok&creator=tt_bravo+%7C+tiktok',
 ig_charlie:C+'&platform=instagram&creator=ig_charlie+%7C+instagram',ig_delta:C+'&platform=instagram&creator=ig_delta+%7C+instagram',
 C001:C+'&platform=tiktok&creator=tt_alpha+%7C+tiktok&piece=KC-2701-902-C001',C005:C+'&platform=instagram&creator=ig_charlie+%7C+instagram&piece=KC-2701-902-C005',
 C021:C+'&platform=instagram&creator=ig_charlie+%7C+instagram&piece=KC-2701-902-C021',C003:C+'&platform=tiktok&creator=tt_bravo+%7C+tiktok&piece=KC-2701-902-C003'};
const RANGES=['','&from=2027-01-13&to=2027-01-14'], LENSES=['overall','organic','paid','blended'];
function pages(){const o=[];for(const [lv,q] of Object.entries(LEVELS)) for(const rg of RANGES) for(const lens of LENSES)
  o.push({key:`${lv}|${rg?'range':'whole'}|${lens}`, path:'/?'+q+rg+(lens==='overall'?'':'&lens='+lens)});return o;}
function readPage(document){
    const split={};document.querySelectorAll('table.split tbody tr').forEach(tr=>{const t=[...tr.children].map(x=>x.innerText.trim());split[t[0]]=t.slice(1)});
    const tiles={};document.querySelectorAll('.kpis > *').forEach(k=>{const h=k.querySelector('h2,.card-h');const name=(h?h.innerText:k.innerText).split('\n')[0].trim();tiles[name]={big:(k.querySelector('.big b')||{}).innerText||null,text:k.innerText.replace(/\n/g,' | ')}});
    const ah=document.querySelector('#t-attn');
    return {split,tiles,attn:ah?ah.parentElement.innerText.replace(/\n/g,' '):null,attnItems:[...document.querySelectorAll('.attn li')].map(l=>l.innerText.split('\n')[0]+' :: '+(l.innerText.split('\n')[1]||'')),
      top:[...document.querySelectorAll('[aria-labelledby=t-creators] tbody tr')].map(r=>r.innerText.replace(/\t/g,' / ')).slice(0,12), title:document.title, h1:(document.querySelector('h1')||{}).innerText};
  }
if(typeof module!=='undefined') module.exports={LEVELS,pages,readPage};
