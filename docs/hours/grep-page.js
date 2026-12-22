// 抓一個網頁，印出含關鍵字那幾行的前後文：node docs/hours/grep-page.js <網址> <關鍵字(正規表示式)> [前後幾行=4]
const [u,k,n='4']=process.argv.slice(2);
(async()=>{const r=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36','Accept-Language':'ja'}});
const html=await r.text();const lines=html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi,' ').replace(/<br\s*\/?>|<\/(p|div|li|tr|td|th|h\d|dd|dt)>/gi,'\n').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/[ \t\u3000]+/g,' ').split(/\n+/).map(s=>s.trim()).filter(Boolean);
const re=new RegExp(k);const show=new Set();lines.forEach((l,i)=>{if(re.test(l))for(let j=Math.max(0,i-+n);j<=Math.min(lines.length-1,i+ +n);j++)show.add(j);});
let last=-2;[...show].sort((a,b)=>a-b).forEach(i=>{if(i!==last+1)console.log('---');console.log(lines[i].slice(0,200));last=i;});console.log('(HTTP',r.status,')');})();
