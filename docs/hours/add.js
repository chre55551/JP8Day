// 把人工查到的一筆結果加進 docs/hours/manual.json：node docs/hours/add.js '<json>'
// json: {key:"日期|行程名稱", verdict:"open|likely|closed|conflict|unknown", summary, evidence:[{src,url,quote}], extra}
const fs=require('fs'),path=require('path');const f=path.join(__dirname,'manual.json');
const m=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):{};
const x=JSON.parse(process.argv[2]);const k=x.key;delete x.key;x.checked=new Date().toISOString().slice(0,10);
if(m[k]&&m[k].evidence&&x.evidence&&!x.replace)x.evidence=m[k].evidence.concat(x.evidence);delete x.replace;
m[k]=Object.assign({},m[k],x);fs.writeFileSync(f,JSON.stringify(m,null,1));console.log('記下',k,x.verdict);
