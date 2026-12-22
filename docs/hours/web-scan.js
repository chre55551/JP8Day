// 營業時間核對 第 2 步：讀各家官網（Google Maps 上的網站欄），連同首頁上「お知らせ／ニュース」類連結的頁面，
// 挑出提到年末年始、元旦、休業、營業時間的句子，存成 docs/hours/web.json。
//   node docs/hours/web-scan.js
// 需要先跑 maps-scan.js。IG、FB、食べログ、hairbook 這類網址跳過（要用瀏覽器看）。
const fs = require("fs"), path = require("path");
const maps = JSON.parse(fs.readFileSync(path.join(__dirname, "maps.json"), "utf8"));
const OUT = path.join(__dirname, "web.json");
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const SKIP = /instagram\.com|facebook\.com|tabelog\.com|hairbook\.jp|x\.com|twitter\.com|google\./;
const NEWS = /お知らせ|ニュース|news|info|topics|トピックス|新着|営業|カレンダー|calendar|年末年始|notice|blog/i;
const KEY = /(年末年始|お正月|正月|元日|元旦|新年|1月\s*[1-5]\s*日|１月[１-５]日|1\/[1-5][^0-9]|12月\s*(29|30|31)\s*日|12\/(29|30|31)|大晦日|休業|休館|臨時休|営業時間|営業日)/;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function get(u) {
  try {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 15000);
    const r = await fetch(u, { headers: { "User-Agent": UA, "Accept-Language": "ja" }, signal: ac.signal, redirect: "follow" });
    clearTimeout(t);
    const buf = Buffer.from(await r.arrayBuffer());
    let html = buf.toString("utf8");
    const cs = (r.headers.get("content-type") || "").match(/charset=([\w-]+)/i) || html.match(/<meta[^>]+charset=["']?([\w-]+)/i);
    if (cs && /shift|sjis|euc/i.test(cs[1])) html = new TextDecoder(cs[1].toLowerCase().replace("sjis", "shift_jis")).decode(buf);
    return { status: r.status, url: r.url, html };
  } catch (e) { return { status: 0, url: u, html: "", err: String(e.name || e) }; }
}
function text(html) {
  return html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<br\s*\/?>|<\/(p|div|li|tr|h\d|dd|dt)>/gi, "\n")
    .replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/[ \t\u3000]+/g, " ");
}
function hits(html) {
  return [...new Set(text(html).split(/\n+/).map(s => s.trim()).filter(s => s.length > 4 && s.length < 400 && KEY.test(s)))].slice(0, 25);
}
function links(html, base) {
  const out = [];
  for (const m of html.matchAll(/<a\s[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const label = m[2].replace(/<[^>]+>/g, "").trim();
    try {
      const u = new URL(m[1], base);
      if (u.hostname !== new URL(base).hostname || !/^https?:/.test(u.protocol)) continue;
      if (NEWS.test(label) || NEWS.test(u.pathname) || KEY.test(label)) out.push({ u: u.href, label: label.slice(0, 60), pri: KEY.test(label) ? 0 : 1 });
    } catch (e) {}
  }
  const seen = new Set();
  return out.sort((a, b) => a.pri - b.pri).filter(x => !seen.has(x.u) && seen.add(x.u)).slice(0, 6);
}

(async () => {
  const res = {};
  for (const [key, s] of Object.entries(maps)) {
    const web = s.maps && s.maps.web;
    if (!web || SKIP.test(web)) { res[key] = { web: web || "", skipped: true }; continue; }
    const home = await get(web);
    const r = { web, status: home.status, err: home.err, pages: [] };
    if (home.html) {
      r.pages.push({ u: home.url, label: "首頁", hits: hits(home.html) });
      for (const l of links(home.html, home.url)) {
        await sleep(800);
        const p = await get(l.u);
        if (p.html) r.pages.push({ u: p.url, label: l.label, hits: hits(p.html) });
      }
    }
    res[key] = r;
    const n = r.pages.reduce((a, p) => a + p.hits.filter(h => /年末年始|正月|元日|元旦|1月\s*[1-5]\s*日|12月\s*(29|30|31)|大晦日/.test(h)).length, 0);
    console.log((home.status === 200 ? "OK " : "ERR " + home.status + " ") + key + " → " + r.pages.length + " 頁，年末年始相關 " + n + " 句");
    fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
    await sleep(500);
  }
})();
