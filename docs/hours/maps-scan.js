// 營業時間核對 第 0、1 步：用無頭 Chrome（DevTools Protocol）開 Google Maps，抓每個行程站點的
// 店名、地址、電話、官網、座標、每週營業時間、特別營業時間提示，存成 docs/hours/maps.json。
//   node docs/hours/maps-scan.js            只查還沒查過的
//   node docs/hours/maps-scan.js --redo     全部重查
// 需要 Google Chrome（CHROME 環境變數可指定路徑）。只讀公開頁面，不登入。
const fs=require('fs'),path=require('path'),cp=require('child_process'),os=require('os');
const ROOT=path.join(__dirname,'..','..');
const D=require(path.join(ROOT,'docs','load-data.js'))();
const OUT=path.join(__dirname,'maps.json');
const CHROME=process.env.CHROME||['C:/Program Files/Google/Chrome/Application/chrome.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>fs.existsSync(p));
const redo=process.argv.includes('--redo');
const W=['日','月','火','水','木','金','土'];
// 要查的站：每日行程裡有 q 的美食／購物／景點，最後一站超市、交通除外
const stops=[];
D.DAYS.forEach(d=>d.items.forEach(it=>{
  if(!it.q||it.k==='move'||/^最後一站/.test(it.n))return;
  stops.push({day:d.d,iso:d.iso,wd:W[new Date(d.iso+'T12:00:00+09:00').getUTCDay()],t:it.t,n:it.n,q:it.q,m:!!it.m,r:it.r||'',ll:D.LL[it.q]||null,
    hours:(it.c||[]).filter(c=>c[0]==='time').map(c=>c[1]).join('／')});
}));
const res=fs.existsSync(OUT)&&!redo?JSON.parse(fs.readFileSync(OUT,'utf8')):{};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const EXTRACT=`(()=>{
  const q=s=>document.querySelector(s), lab=e=>e?(e.getAttribute('aria-label')||e.textContent||'').trim():'';
  const rows=[...new Set([...document.querySelectorAll('[aria-label]')].map(e=>e.getAttribute('aria-label')).filter(s=>/^[月火水木金土日]曜日、/.test(s)).map(s=>s.replace(/、営業時間をコピーします$/,'')))];
  const body=document.body.innerText;
  const notes=[...new Set((body.match(/[^\\n]*(営業時間が異なる|祝日|年末年始|お正月|臨時休業|一時休業|閉業|特別営業時間)[^\\n]*/g)||[]).map(s=>s.trim().slice(0,120)))];
  return {name:(q('h1.DUwDvf')||q('h1'))?.innerText.trim()||'',
    cat:lab(q('button[jsaction*="category"]')),
    addr:lab(q('button[data-item-id="address"]')).replace(/^住所:\\s*/,''),
    phone:lab(q('button[data-item-id^="phone"]')).replace(/^電話番号:\\s*/,''),
    web:q('a[data-item-id="authority"]')?.href||'',
    rating:(body.match(/\\n(\\d\\.\\d)\\n/)||[])[1]||'',
    hours:rows, notes, url:location.href,
    feed:!!q('div[role="feed"]'),
    first:[...document.querySelectorAll('a.hfpxzc')].filter(a=>!a.closest('[data-ad]')&&!/広告|スポンサー/.test(a.closest('div[jsaction]')?.innerText||'')).map(a=>({n:a.getAttribute('aria-label'),h:a.href})).slice(0,3)};
})()`;
async function main(){
  const port=9300+Math.floor(Math.random()*500);
  const prof=fs.mkdtempSync(path.join(os.tmpdir(),'jp8-maps-'));
  const ch=cp.spawn(CHROME,['--headless=new','--disable-gpu','--lang=ja','--remote-debugging-port='+port,'--user-data-dir='+prof,'--window-size=1200,2000','about:blank'],{stdio:'ignore'});
  let ver;for(let i=0;i<40&&!ver;i++){await sleep(250);try{ver=await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();}catch(e){}}
  const tabs=await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.onopen=r);
  let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id]){pend[m.id](m);delete pend[m.id];}};
  const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}));});
  const ev=async js=>{const x=(await send('Runtime.evaluate',{expression:js,returnByValue:true})).result||{};if(x.exceptionDetails)throw new Error(x.exceptionDetails.exception?.description||'JS 錯誤');return x.result?.value;};
  const expand=async()=>{for(let i=0;i<12;i++){const n=await ev(`(()=>{const rows=[...document.querySelectorAll('[aria-label]')].filter(e=>/^[月火水木金土日]曜日、/.test(e.getAttribute('aria-label'))).length;if(rows>=7)return rows;const b=document.querySelector('[aria-label="1 週間の営業時間を表示"]')||[...document.querySelectorAll('[aria-expanded="false"]')].find(e=>/営業時間/.test(e.getAttribute('aria-label')||e.innerText||''));if(b)b.click();return rows;})()`);if(n>=7)return;await sleep(700);}};
  const go=async u=>{await send('Page.navigate',{url:u});for(let i=0;i<30;i++){await sleep(500);const ok=await ev(`!!(document.querySelector('h1.DUwDvf')||document.querySelector('div[role="feed"] a.hfpxzc'))`);if(ok){await sleep(1500);return;}}};
  await send('Page.enable');
  for(const s of stops){
    const key=s.day+'|'+s.n;if(res[key]&&!res[key].err)continue;
    try{
      await go('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.q));
      await expand();let r=await ev(EXTRACT);if(!r)throw new Error('擷取失敗');
      if((!r||!r.name||r.feed)&&r&&r.first.length){r.picked=r.first[0].n;await go(r.first[0].h);await expand();r=Object.assign(await ev(EXTRACT),{picked:r.first[0].n,fromList:true});}
      const m=(r.url||'').match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/)||(r.url||'').match(/@(-?[\d.]+),(-?[\d.]+)/);
      r.lat=m?+m[1]:null;r.lng=m?+m[2]:null;
      if(r.lat&&s.ll){const R=6371e3,toR=x=>x*Math.PI/180,dl=toR(r.lat-s.ll[0]),dg=toR(r.lng-s.ll[1]);r.distM=Math.round(2*R*Math.asin(Math.sqrt(Math.sin(dl/2)**2+Math.cos(toR(s.ll[0]))*Math.cos(toR(r.lat))*Math.sin(dg/2)**2)));}
      delete r.first;res[key]=Object.assign({},s,{maps:r,at:new Date().toISOString()});
      console.log((r.name?'OK ':'?? ')+key+' → '+r.name+' | '+(r.hours.find(h=>h.startsWith(s.wd+'曜'))||'無當日時間')+(r.distM!=null?' | 距離 '+r.distM+'m':''));
    }catch(e){res[key]=Object.assign({},s,{err:String(e)});console.log('ERR '+key+' '+e);}
    fs.writeFileSync(OUT,JSON.stringify(res,null,1));
  }
  ws.close();ch.kill();
}
main();
