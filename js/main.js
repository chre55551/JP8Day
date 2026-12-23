/* 畫面邏輯：倒數、每日行程分頁、待辦清單、建議備選。index.html 和 prep.html 共用；資料來自 js/data/，圖示來自 icons.js，大張插圖來自 art.js */
(function(){
  "use strict";
  var KIND={sight:"景點",food:"美食",shop:"購物",move:"交通",rest:"休息"};

  function store(key,val){
    try{
      if(val===undefined){return JSON.parse(localStorage.getItem(key));}
      localStorage.setItem(key,JSON.stringify(val));
    }catch(e){return null;}
  }
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  /* 行程卡片的資訊小標籤：c:[["walk","15 分"],...]，類型 walk/time/yen/train/ok/warn/book/info */
  var CHIP={
    walk:'<circle cx="13" cy="4" r="2" fill="#3E3A39"/><path d="M10 22l2-7 3 3v4M12 15l1-6 3 3h3M13 9l-4 2-1 4" fill="none" stroke="#3E3A39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    time:'<circle cx="12" cy="12" r="9" fill="#FFFCF6" stroke="#3E3A39" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="#3E3A39" stroke-width="2" stroke-linecap="round"/>',
    yen:'<circle cx="12" cy="12" r="9" fill="#F6D27A" stroke="#3E3A39" stroke-width="2"/><path d="M8.5 7l3.5 5 3.5-5M12 12v6M9 13.5h6" fill="none" stroke="#3E3A39" stroke-width="2" stroke-linecap="round"/>',
    train:'<rect x="5" y="3" width="14" height="15" rx="3" fill="#A8D3E6" stroke="#3E3A39" stroke-width="2"/><path d="M5 11h14M8 21l2-3M16 21l-2-3" fill="none" stroke="#3E3A39" stroke-width="2" stroke-linecap="round"/>',
    ok:'<circle cx="12" cy="12" r="9" fill="#B9DAA5" stroke="#3E3A39" stroke-width="2"/><path d="M8 12l3 3 5-6" fill="none" stroke="#3E3A39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    warn:'<path d="M12 3l10 18H2Z" fill="#F6D27A" stroke="#3E3A39" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v5" stroke="#3E3A39" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="18" r="1.2" fill="#3E3A39"/>',
    book:'<rect x="4" y="5" width="16" height="15" rx="2" fill="#F2A497" stroke="#3E3A39" stroke-width="2"/><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4" fill="none" stroke="#3E3A39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    info:'<circle cx="12" cy="12" r="9" fill="#FFFCF6" stroke="#3E3A39" stroke-width="2"/><path d="M12 11v6" stroke="#3E3A39" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="7.5" r="1.2" fill="#3E3A39"/>'
  };
  var THERMO='<path d="M10 4a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0Z" fill="#FFFCF6" stroke="#3E3A39" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="17" r="2" fill="#F2A497" stroke="#3E3A39" stroke-width="1.5"/><path d="M12 15V8" stroke="#3E3A39" stroke-width="2" stroke-linecap="round"/>';
  /* 已預約：打勾的月曆 */
  var BOOK_SVG='<svg viewBox="0 0 24 24" aria-hidden="true">'+CHIP.book+'</svg>';
  /* 待辦類別圖示 */
  var TODO_CAT={ticket:["票券",'<rect x="3" y="7" width="18" height="10" rx="2" fill="#F6D27A" stroke="#3E3A39" stroke-width="2"/><path d="M15 7v10" stroke="#3E3A39" stroke-width="2" stroke-dasharray="2 2"/>'],
    book:["訂位",'<rect x="4" y="5" width="16" height="15" rx="2" fill="#F2A497" stroke="#3E3A39" stroke-width="2"/><path d="M4 10h16M8 3v4M16 3v4" fill="none" stroke="#3E3A39" stroke-width="2" stroke-linecap="round"/>'],
    check:["查資料",'<circle cx="10.5" cy="10.5" r="6" fill="#A8D3E6" stroke="#3E3A39" stroke-width="2"/><path d="M15 15l5 5" stroke="#3E3A39" stroke-width="2.5" stroke-linecap="round"/>'],
    prep:["準備",'<rect x="5" y="4" width="14" height="17" rx="2" fill="#B9DAA5" stroke="#3E3A39" stroke-width="2"/><path d="M9 4h6v3H9zM9 12l2 2 4-4" fill="none" stroke="#3E3A39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>']};
  /* 截止日標籤：過期、7 天內標紅，其他顯示日期 */
  function dueTag(due){
    var d=new Date(due+"T23:59:59+09:00"),days=Math.ceil((d-Date.now())/86400000),md=Number(due.slice(5,7))+"/"+Number(due.slice(8,10));
    var cls=days<0?"due over":days<=7?"due soon":"due";
    return '<span class="'+cls+'">'+(days<0?md+" 已過":days===0?"今天截止":days<=7?"剩 "+days+" 天（"+md+"）":md+" 前")+'</span>';
  }
  function chips(c){
    return '<div class="chips">'+c.map(function(x){return '<span class="chip chip-'+x[0]+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+(CHIP[x[0]]||CHIP.info)+'</svg>'+esc(x[1])+'</span>';}).join("")+'</div>';
  }
  function ttag(name){return '<span class="tt tt-'+name.replace(/\s/g,"")+'">'+esc(name)+'</span>';}

  /* ---------- 倒數 ---------- */
  function initCountdown(){
    var DEPART=Date.parse("2026-12-29T07:00:00+08:00");
    var RETURN=Date.parse("2027-01-05T13:50:00+08:00");
    function pad(n){return (n<10?"0":"")+n;}
    function tick(){
      if(heroHidden)return;
      var now=Date.now(), diff=DEPART-now;
      var note=document.getElementById("count-note");
      if(diff>0){
        var s=Math.floor(diff/1000);
        document.getElementById("cd-d").textContent=Math.floor(s/86400);
        document.getElementById("cd-h").textContent=pad(Math.floor(s%86400/3600));
        document.getElementById("cd-m").textContent=pad(Math.floor(s%3600/60));
        document.getElementById("cd-s").textContent=pad(s%60);
      }else{
        ["cd-d","cd-h","cd-m","cd-s"].forEach(function(id){document.getElementById(id).textContent="0";});
        note.textContent= now<RETURN ? "旅程進行中，玩得開心！" : "旅程結束了，歡迎回家。";
      }
    }
    tick(); setInterval(tick,1000);
  }

  /* 首頁插圖捲出畫面就暫停動畫和倒數，省電、捲動更順 */
  var heroHidden=false;
  function initHeroPause(){
    var arts=document.querySelectorAll(".hero-art");
    if(!arts.length||!("IntersectionObserver" in window))return;
    new IntersectionObserver(function(es){
      heroHidden=!es[0].isIntersecting;
      Array.prototype.forEach.call(arts,function(a){a.classList.toggle("paused",heroHidden);});
    }).observe(document.getElementById("home"));
  }

  /* 深淺色切換：預設跟手機設定，按右上角按鈕就記住選擇 */
  function initTheme(){
    var btn=document.getElementById("theme-btn"),root=document.documentElement;
    var mq=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):null;
    function current(){return root.dataset.theme||(mq&&mq.matches?"dark":"light");}
    function paintBar(){
      Array.prototype.forEach.call(document.querySelectorAll('meta[name="theme-color"]'),function(m){
        if(root.dataset.theme)m.setAttribute("content",root.dataset.theme==="dark"?"#1C1E21":"#FFFCF6");
      });
    }
    paintBar();
    btn.addEventListener("click",function(){
      root.dataset.theme=current()==="dark"?"light":"dark";store("kansai8-theme",root.dataset.theme);paintBar();
    });
  }

  /* ---------- 附近可換：行程卡片可以換成距離近的備選 ---------- */
  var SWAP_KEY="kansai8-swaps";
  var RADIUS=1.5; /* 直線 1.5 公里內（走路約 25 分）才列出來 */
  var swaps=store(SWAP_KEY)||{};
  /* 備選的代號：清單＋名稱，資料順序改了也不會跑掉 */
  var PICKS=[];
  if(typeof FOODS!=="undefined"){
    FOODS.forEach(function(p){PICKS.push({id:"F:"+p.n,food:true,p:p});});
    SPOTS.concat(SHOPS).forEach(function(p){PICKS.push({id:"S:"+p.n,food:false,p:p});});
  }
  function pickById(id){for(var i=0;i<PICKS.length;i++)if(PICKS[i].id===id)return PICKS[i];return null;}
  function ll(q){return q&&typeof LL!=="undefined"?LL[q]:null;}
  function km(a,b){
    var r=Math.PI/180,dl=(b[0]-a[0])*r,dg=(b[1]-a[1])*r;
    var h=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dg/2)*Math.sin(dg/2);
    return 6371*2*Math.asin(Math.sqrt(h));
  }
  /* 直線距離 × 1.3 估實際路程，走路每分鐘 80 公尺 */
  function walkMin(d){return Math.max(1,Math.round(d*1.3*1000/80));}
  function swapKey(day,it){return day.d+"|"+it.n;}
  /* 自己新增、刪除的行程：只記在這台裝置（kansai8-edits），不改 js/data/
     del：被刪掉的原本行程（日期|名稱）；add：每天自己加的行程 */
  var EDIT_KEY="kansai8-edits";
  var edits=store(EDIT_KEY)||{};edits.del=edits.del||{};edits.add=edits.add||{};
  function saveEdits(){store(EDIT_KEY,edits);}
  function hm(t){var m=/^(\d{1,2}):(\d{2})$/.exec(t||"");return m?Number(m[1])*60+Number(m[2]):null;}
  /* 畫面上看到的這一天：拿掉刪除的，自己加的依時間插進去 */
  function viewDay(i){
    var day=DAYS[i],items=[],gone=[];
    day.items.forEach(function(it){(edits.del[swapKey(day,it)]?gone:items).push(it);});
    (edits.add[day.d]||[]).forEach(function(a){
      var m=hm(a.t),pos=items.length;
      if(m!==null){
        for(var k=0;k<items.length;k++){var mk=hm(items[k].t);if(mk!==null&&mk>m){pos=k;break;}}
      }
      /* 沒有比它晚的時間：排在「最後一站」前面 */
      if(pos===items.length&&items.length&&/^最後一站/.test(items[items.length-1].n))pos=items.length-1;
      items.splice(pos,0,a);
    });
    var v={};for(var key in day)v[key]=day[key];
    v.items=items;v.gone=gone;return v;
  }
  /* 這一站的位置；待安排、沒填地點的，用前面最近一站的位置 */
  function anchor(day,j){
    for(var k=j;k>=0;k--){var p=ll(day.items[k].q);if(p)return {ll:p,q:day.items[k].q};if(k===j&&!day.items[j].x)return null;}
    return null;
  }
  function alternatives(day,j){
    var it=day.items[j];
    /* 必去（當天沒開的除外）、已預約不能換；最後一站固定是便利商店＋超市，也不換 */
    if((it.m&&!it.cl)||it.r||/^最後一站/.test(it.n)||(it.k!=="food"&&it.k!=="shop"&&it.k!=="sight"))return null;
    var a=anchor(day,j);if(!a)return null;
    var today={};day.items.forEach(function(x){if(x.q)today[x.q]=1;});
    var out=[];
    PICKS.forEach(function(pk){
      if(pk.food!==(it.k==="food")||today[pk.p.q]||/官方/.test(pk.p.n))return;
      var p=ll(pk.p.q);if(!p)return;
      var d=km(a.ll,p);if(d<=RADIUS)out.push({pk:pk,d:d});
    });
    out.sort(function(x,y){return x.d-y.d;});
    return {from:a,list:out.slice(0,8)};
  }
  /* 這個備選已經排在哪幾站：每日行程（搜尋字相同或名稱有包含）＋別站換成它的；skip 是正在換的這一站，不算 */
  function scheduledAt(pk,skip){
    var core=pk.p.n.replace(/（[^）]*）/g,"").trim(),out=[];
    DAYS.forEach(function(day){
      day.items.forEach(function(it){
        var k=swapKey(day,it);if(k===skip||edits.del[k])return;
        var when=day.d+(/^\d/.test(it.t)?" "+it.t:"");
        var sw=swaps[k];
        if(sw){if(sw===pk.id)out.push(when+"（你換的）");return;}
        if((it.q&&it.q===pk.p.q)||it.n.indexOf(core)>=0)out.push(when);
      });
    });
    /* 名稱、搜尋字都對不上的，用 js/data/ 手填的 s */
    if(!out.length&&pk.p.s)out.push(pk.p.s);
    return out;
  }
  function pickByObj(p){for(var i=0;i<PICKS.length;i++)if(PICKS[i].p===p)return PICKS[i];return null;}
  function dirUrl(from,to){
    return "https://www.google.com/maps/dir/?api=1&amp;travelmode=walking&amp;origin="+encodeURIComponent(from)+"&amp;destination="+encodeURIComponent(to);
  }

  /* ---------- 每日行程 ---------- */
  function initDays(){
    var tabsEl=document.getElementById("tabs"), dayEl=document.getElementById("day");
    DAYS.forEach(function(day,i){
      var b=document.createElement("button");
      b.type="button";b.className="tab";b.id="tab-"+i;b.setAttribute("role","tab");
      b.setAttribute("aria-controls","day");
      b.innerHTML='<span class="d">'+esc(day.d)+'</span><span class="w">Day '+(i+1)+'・'+esc(day.w)+'</span>';
      /* 這天有已預約的店：分頁右上角蓋一個小郵戳 */
      var nb=day.items.filter(function(it){return it.r;}).length;
      if(nb){b.classList.add("has-book");b.insertAdjacentHTML("beforeend",'<span class="tab-book" aria-label="已預約 '+nb+' 個">訂'+nb+'</span>');}
      /* 這天有當天沒開、要替換的站：分頁標「休N」 */
      var nc=day.items.filter(function(it){return it.cl;}).length;
      if(nc)b.insertAdjacentHTML("beforeend",'<span class="tab-closed" aria-label="'+nc+' 站當天沒開">休'+nc+'</span>');
      b.addEventListener("click",function(){select(i,true);});
      tabsEl.appendChild(b);
    });
    tabsEl.addEventListener("keydown",function(e){
      if(e.key!=="ArrowRight"&&e.key!=="ArrowLeft")return;
      var cur=Number(store("kansai8-day"))||0;
      var next=(cur+(e.key==="ArrowRight"?1:-1)+DAYS.length)%DAYS.length;
      select(next,true);document.getElementById("tab-"+next).focus();e.preventDefault();
    });

    var editing=false;
    function renderDay(i){
      var day=viewDay(i);
      var h='<div class="day-head"><div class="day-icon">'+ICONS[day.icon]+'</div><div>'+
        '<div class="num">Day '+(i+1)+'・'+day.d+'（'+day.w+'）</div><h3>'+esc(day.title)+'</h3></div>'+
        /* 今天會去的地區：一站一站排成路線條 */
        '<ol class="where-strip" aria-label="今天的路線">'+day.where.split(/\s*→\s*/).map(function(w){return '<li>'+esc(w)+'</li>';}).join("")+'</ol>'+
        /* 往年氣溫和穿著提示 */
        (day.wx?'<div class="wx"><span class="chip chip-wx"><svg viewBox="0 0 24 24" aria-hidden="true">'+THERMO+'</svg>往年 '+day.wx[0]+'–'+day.wx[1]+'°C</span><span class="wx-tip">'+esc(day.wx[2])+'</span></div>':'')+
        '<div class="route">'+day.route.map(ttag).join('<span class="arrow">→</span>')+'</div>'+
        /* 今天已預約的店：點了跳到那張卡片 */
        (function(){
          var bk=[];day.items.forEach(function(it,j){if(it.r)bk.push('<li><button type="button" class="bk-go" data-j="'+j+'"><b>'+esc(it.r)+'</b>'+esc(it.n.split(/[：（]/)[0])+'</button></li>');});
          return bk.length?'<div class="booked-strip"><span class="bk-h">'+BOOK_SVG+'今天已預約</span><ul>'+bk.join("")+'</ul></div>':'';
        })()+'</div>';
      if(day.notes){
        /* 注意事項預設收起來，第一站不會被擠到螢幕外 */
        h+='<details class="day-notes"><summary>'+NOTE_ICON+'<span>注意事項（'+day.notes.length+'）</span></summary>'+
          day.notes.map(function(n){return '<p class="day-note">'+esc(n)+'</p>';}).join("")+'</details>';
      }
      h+='<ol class="timeline">';
      day.items.forEach(function(it,j){
        /* 怎麼到這一站：放在兩張卡片中間 */
        if(it.tr)h+='<li class="leg" aria-label="交通"><span></span><div class="leg-in">↓ '+it.tr.map(ttag).join("")+(it.tm?'<span class="leg-tm">'+esc(it.tm)+'</span>':'')+'</div></li>';
        var alt=alternatives(day,j), sw=alt&&swaps[swapKey(day,it)]?pickById(swaps[swapKey(day,it)]):null;
        var cls="ev k-"+it.k+(it.m?" must":"")+(it.r&&!sw?" booked":"")+(it.x&&!sw?" tbd":"")+(it.cl&&!sw?" closed":"")+(sw?" swapped":"");
        var show=sw?{n:sw.p.n,o:sw.p.d,q:sw.p.q,h:sw.p.h}:it;
        var go=show.q?'<a class="go-btn" href="https://www.google.com/maps/dir/?api=1&amp;travelmode=transit&amp;destination='+encodeURIComponent(show.q)+'" target="_blank" rel="noopener">導航</a>':'';
        var altBtn=alt&&(alt.list.length||sw)?'<button type="button" class="alt-btn" aria-expanded="false" data-j="'+j+'">附近可換（'+alt.list.length+'）</button>':'';
        /* 代表照片：先找「日期|站名」專屬的（每天不同的插圖，交通站也可以有），再用導航搜尋字 q（沒有就用名稱）對照，換成備選時跟著換；交通、休息沒有專屬圖就不放 */
        var ph=typeof PHOTOS!=="undefined"&&((!sw&&PHOTOS[day.d+"|"+it.n])||(it.k!=="move"&&it.k!=="rest"&&(PHOTOS[show.q]||PHOTOS[show.n])));
        h+='<li class="'+cls+(ph?' has-pic':'')+'" id="ev-'+j+'" style="--i:'+j+'"><span class="tpill'+(it.t?'':' empty')+'">'+esc(it.t)+'</span><div class="card">'+
          (ph?'<img class="ev-pic'+(/\.svg$/.test(ph[0])?' is-art" width="640" height="256"':'" width="640" height="360"')+' src="images/stops/'+esc(/\./.test(ph[0])?ph[0]:ph[0]+'.jpg')+'" alt="" loading="lazy" decoding="async">':'')+
          /* 已預約：卡片右上角蓋郵戳 */
          (it.cl&&!sw?'<span class="closed-stamp" role="img" aria-label="當天沒開"><b>沒開</b><i>要替換</i></span>':'')+
          (it.r&&!sw?'<span class="booked-stamp" role="img" aria-label="已預約 '+esc(it.r)+'"><b>已預約</b><i>'+esc(it.r)+'</i></span>':'')+
          '<div class="row1">'+(it.m?'<span class="must-badge">'+STAR+'必去</span>':'')+'<span class="kind">'+(it.x&&!sw?"待安排":KIND[it.k])+'</span>'+(it.u?'<span class="mine-badge">自己加的</span>':'')+(sw?'<span class="swap-badge">已替換</span>':'')+(it.cl&&!sw?'<span class="closed-badge">當天沒開</span>':it.w&&!sw?'<span class="warn">需確認</span>':'')+'</div>'+
          '<div class="ttl">'+esc(show.n)+'</div>'+
          (it.cl&&!sw?'<p class="closed-note">'+esc(it.cl)+(it.cls?' <a class="closed-src" href="'+esc(it.cls)+'" target="_blank" rel="noopener">資料來源 ↗</a>':'')+'</p>':'')+
          /* 有 b（一句話摘要）的卡片：先顯示摘要和小標籤，完整說明收進「細節」 */
          (show.b!=null?(show.b?'<p class="brief">'+esc(show.b)+'</p>':'')+(show.c?chips(show.c):''):(show.o?'<p class="note clamp">'+esc(show.o)+'</p>':''))+
          (show.h?'<p class="hours">營業：'+esc(show.h)+'</p>':'')+
          (sw?'<p class="orig">原本：'+esc(it.n)+'<button type="button" class="alt-undo" data-j="'+j+'">換回</button></p>':'')+
          (go||altBtn||(show.b!=null&&show.o)?'<div class="tags">'+(show.b!=null&&show.o?'<button type="button" class="det-btn" aria-expanded="false" aria-controls="det-'+j+'">細節</button>':'')+altBtn+go+'</div>':'')+
          (show.b!=null&&show.o?'<p class="note det" id="det-'+j+'" hidden>'+esc(show.o)+(it.cls&&!it.cl&&!sw?' <a class="closed-src" href="'+esc(it.cls)+'" target="_blank" rel="noopener">營業資料來源 ↗</a>':'')+(ph?'<small class="pic-credit">照片：'+(ph[2]?'<a href="'+esc(ph[2])+'" target="_blank" rel="noopener">'+esc(ph[1])+'</a>':esc(ph[1]))+'</small>':'')+'</p>':'')+
          (altBtn?'<div class="alts" id="alts-'+j+'" hidden></div>':'')+
          '<button type="button" class="del-btn" data-j="'+j+'">刪除這站</button></div></li>';
      });
      h+='</ol>';
      /* 編輯：按了才出現刪除鍵、新增表單、已刪除清單 */
      var opts=Object.keys(KIND).map(function(k){return '<option value="'+k+'">'+KIND[k]+'</option>';}).join("");
      h+='<div class="edit-bar"><button type="button" class="edit-toggle" aria-expanded="'+editing+'">'+(editing?"完成編輯":"編輯行程")+'</button>'+
        (day.gone.length&&!editing?'<span class="edit-hint">已刪除 '+day.gone.length+' 站</span>':'')+'</div>';
      if(editing){
        h+='<div class="edit-panel"><form class="add-form"><h4>新增行程</h4>'+
          '<label><span>時間</span><input name="t" type="time"></label>'+
          '<label><span>類型</span><select name="k">'+opts+'</select></label>'+
          '<label><span>名稱</span><input name="n" required maxlength="40" placeholder="例如：吃拉麵"></label>'+
          '<label><span>備註</span><input name="b" maxlength="60" placeholder="可不填"></label>'+
          '<label><span>地點</span><input name="q" maxlength="60" placeholder="導航用，可不填"></label>'+
          '<button type="submit" class="add-btn">加入這天</button></form>'+
          (day.gone.length?'<div class="gone"><h4>已刪除（'+day.gone.length+'）</h4><ul>'+day.gone.map(function(it){
            return '<li><span>'+esc((it.t?it.t+"　":"")+it.n)+'</span><button type="button" class="restore-btn" data-key="'+esc(swapKey(day,it))+'">還原</button></li>';
          }).join("")+'</ul></div>':'')+
          '<p class="edit-note">新增、刪除只記在這台裝置，換手機或電腦不會同步。</p></div>';
      }
      return h;
    }
    function select(i,animate){
      store("kansai8-day",i);
      Array.prototype.forEach.call(tabsEl.children,function(t,k){
        t.setAttribute("aria-selected",k===i?"true":"false");
        t.tabIndex=k===i?0:-1;
        t.classList.remove("bounce");
      });
      var tab=document.getElementById("tab-"+i);
      dayEl.setAttribute("aria-labelledby",tab.id);
      dayEl.innerHTML=renderDay(i);
      markNow();
      addMore();
      /* 日期分頁黏在頂端時換天，捲回新那天的開頭 */
      if(animate&&tabsEl.getBoundingClientRect().top<=stickyTop()+1){
        window.scrollTo({top:dayEl.getBoundingClientRect().top+window.scrollY-stickyTop()-tabsEl.offsetHeight-8});
      }
      if(animate){
        void tab.offsetWidth; tab.classList.add("bounce");
        dayEl.classList.remove("pop"); void dayEl.offsetWidth; dayEl.classList.add("pop");
        var tr=tabsEl.getBoundingClientRect(), r=tab.getBoundingClientRect();
        if(r.left<tr.left||r.right>tr.right){tabsEl.scrollLeft+=r.left-tr.left-12;}
      }
    }
    /* 說明超過 3 行的才加「展開全文」按鈕 */
    function addMore(){
      Array.prototype.forEach.call(dayEl.querySelectorAll(".note.clamp"),function(n){
        if(n.scrollHeight>n.clientHeight+2&&!(n.nextElementSibling&&n.nextElementSibling.classList.contains("more"))){
          n.insertAdjacentHTML("afterend",'<button type="button" class="more" aria-expanded="false">展開全文</button>');
        }
      });
    }
    /* 附近可換的清單：按下去才產生 */
    function renderAlts(day,j){
      var it=day.items[j],alt=alternatives(day,j),key=swapKey(day,it),cur=swaps[key];
      /* 已經排在別站的放到最後 */
      var list=alt.list.map(function(x){return {pk:x.pk,d:x.d,at:scheduledAt(x.pk,key)};});
      list.sort(function(x,y){return (x.at.length?1:0)-(y.at.length?1:0)||x.d-y.d;});
      var rows=list.map(function(x){
        var p=x.pk.p,on=cur===x.pk.id,at=x.at;
        return '<li class="alt'+(on?' on':'')+(at.length&&!on?' taken':'')+'"><div class="alt-top"><span class="alt-n">'+esc(p.n)+'</span>'+
          '<span class="alt-dist">走路約 '+walkMin(x.d)+' 分</span>'+(p.p?'<span class="pick-p">¥'+esc(p.p)+'</span>':'')+
          (at.length?'<span class="pick-s">已排 '+esc(at.join("、"))+'</span>':'')+'</div>'+
          (at.length&&!on?'<p class="alt-taken">'+NOTE_ICON+'<span>行程裡 '+esc(at.join("、"))+' 已經有這站，換了會重複</span></p>':'')+
          '<p class="alt-d">'+esc(p.d)+'</p>'+
          '<p class="hours">營業：'+(p.h?esc(p.h):'還沒查，出發前看 Google Maps')+'</p>'+
          '<div class="alt-btns">'+(on?'<span class="alt-cur">目前選這間</span>':'<button type="button" class="alt-use" data-j="'+j+'" data-id="'+esc(x.pk.id)+'">換成這間</button>')+
          '<a class="lk" href="'+dirUrl(alt.from.q,p.q)+'" target="_blank" rel="noopener">路線</a></div></li>';
      }).join("");
      return (rows?'<ul class="alt-list">'+rows+'</ul>':'<p class="alt-d">附近沒有其他備選。</p>')+
        '<p class="alt-foot">距離是從「'+esc(alt.from.q)+'」算的直線估計，實際走法按「路線」看 Google Maps。換過的只記在這支手機。</p>';
    }
    function curDay(){return viewDay(Number(store("kansai8-day"))||0);}
    function setSwap(j,id){
      var day=curDay(),k=swapKey(day,day.items[j]);
      if(id)swaps[k]=id;else delete swaps[k];
      store(SWAP_KEY,swaps);
      redraw();
    }
    function redraw(){
      var y=window.scrollY;dayEl.innerHTML=renderDay(Number(store("kansai8-day"))||0);markNow();addMore();window.scrollTo(0,y);
    }
    dayEl.addEventListener("submit",function(e){
      var f=e.target.closest(".add-form");if(!f)return;
      e.preventDefault();
      var n=f.n.value.trim();if(!n)return;
      var t=f.t.value?f.t.value.replace(/^0(\d)/,"$1"):"",day=curDay();
      var it={u:"u"+Date.now(),t:t,k:f.k.value,n:n,b:f.b.value.trim()};
      var q=f.q.value.trim();if(q)it.q=q;
      (edits.add[day.d]=edits.add[day.d]||[]).push(it);saveEdits();redraw();
    });
    dayEl.addEventListener("click",function(e){
      var bg=e.target.closest(".bk-go");
      if(bg){var ev=document.getElementById("ev-"+bg.getAttribute("data-j"));if(ev){window.scrollTo({top:ev.getBoundingClientRect().top+window.scrollY-stickyTop()-tabsEl.offsetHeight-16,behavior:"smooth"});ev.classList.remove("flash");void ev.offsetWidth;ev.classList.add("flash");}return;}
      var d=e.target.closest(".det-btn");
      if(d){var p=document.getElementById(d.getAttribute("aria-controls")),open=p.hidden;p.hidden=!open;d.textContent=open?"收起":"細節";d.setAttribute("aria-expanded",open?"true":"false");return;}
      if(e.target.closest(".edit-toggle")){editing=!editing;dayEl.classList.toggle("editing",editing);redraw();return;}
      var del=e.target.closest(".del-btn");
      if(del){
        /* 按兩次才刪，避免誤觸 */
        if(!del.classList.contains("armed")){del.classList.add("armed");del.textContent="再按一次確定刪除";return;}
        var day=curDay(),it=day.items[Number(del.dataset.j)];
        if(it.u)edits.add[day.d]=(edits.add[day.d]||[]).filter(function(a){return a.u!==it.u;});
        else edits.del[swapKey(day,it)]=1;
        saveEdits();redraw();return;
      }
      var rs=e.target.closest(".restore-btn");
      if(rs){delete edits.del[rs.dataset.key];saveEdits();redraw();return;}
      var t=e.target.closest(".alt-btn,.alt-use,.alt-undo");
      if(t){
        var j=Number(t.dataset.j);
        if(t.classList.contains("alt-btn")){
          var box=document.getElementById("alts-"+j),open=box.hidden;
          if(open)box.innerHTML=renderAlts(curDay(),j);
          box.hidden=!open;t.setAttribute("aria-expanded",open?"true":"false");
        }else setSwap(j,t.classList.contains("alt-use")?t.dataset.id:null);
        return;
      }
      var b=e.target.closest(".more");if(!b)return;
      var n=b.previousElementSibling,open=n.classList.toggle("clamp")===false;
      b.textContent=open?"收起":"展開全文";b.setAttribute("aria-expanded",open?"true":"false");
    });
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(addMore);
    function stickyTop(){return parseFloat(getComputedStyle(tabsEl).top)||0;}
    function jst(){return new Date(Date.now()+9*3600*1000);} /* 日本時間 */
    /* 旅途中：今天的行程標出「現在」這一站（時間已經到的最後一站） */
    function markNow(){
      var now=jst(),iso=now.toISOString().slice(0,10),mins=now.getUTCHours()*60+now.getUTCMinutes();
      var cur=Number(store("kansai8-day"))||0;
      Array.prototype.forEach.call(dayEl.querySelectorAll(".ev.now"),function(el){el.classList.remove("now");});
      if(DAYS[cur].iso!==iso)return null;
      var hit=null;
      viewDay(cur).items.forEach(function(it,j){
        var m=/^(\d{1,2}):(\d{2})$/.exec(it.t);
        if(m&&Number(m[1])*60+Number(m[2])<=mins)hit=j;
      });
      if(hit===null)return null;
      var el=dayEl.querySelectorAll(".ev")[hit];el.classList.add("now");return el;
    }
    setInterval(markNow,60000);
    var start=0;
    var todayIso=jst().toISOString().slice(0,10);
    var match=DAYS.findIndex(function(d){return d.iso===todayIso;});
    if(match>=0){start=match;}else{var saved=Number(store("kansai8-day"));if(saved>=0&&saved<DAYS.length)start=saved;}
    select(start,false);
    /* 旅途中直接打開網頁（網址沒有指定區塊）：跳到今天的行程、現在這一站 */
    if(match>=0&&!location.hash){
      var nowEl=markNow();
      requestAnimationFrame(function(){
        if(nowEl)nowEl.scrollIntoView({block:"center"});
        else document.getElementById("days").scrollIntoView();
      });
    }
  }

  /* ---------- 待辦 ---------- */
  function initTodo(){
    var list=document.getElementById("todo-list");
    var done=store("kansai8-todo-v3");
    if(!done){
      /* 舊版用順序記勾選（v1→v2 曾移除第 5 項），換成用 id 記 */
      var V2=["hotel","usj","teamlab","tonemon","ukb-t2","icoca","keihan","recheck","gmaps","life","first-train","nm-lottery","marukyu"];
      var old=store("kansai8-todo-v2");
      if(!old){
        var v1=store("kansai8-todo")||{};old={};
        Object.keys(v1).forEach(function(k){var n=Number(k);if(n<4)old[n]=v1[k];else if(n>4)old[n-1]=v1[k];});
      }
      done={};
      Object.keys(old).forEach(function(k){if(old[k]&&V2[k])done[V2[k]]=true;});
      store("kansai8-todo-v3",done);
    }
    TODOS.forEach(function(td,i){
      var li=document.createElement("li");
      var cat=TODO_CAT[td.cat];
      li.innerHTML='<label class="'+(td.u?"urgent":"")+'" for="todo-'+i+'"><input type="checkbox" id="todo-'+i+'"'+(done[td.id]?" checked":"")+'><span>'+
        (cat||td.due?'<span class="todo-meta">'+(cat?'<span class="todo-cat"><svg viewBox="0 0 24 24" aria-hidden="true">'+cat[1]+'</svg>'+cat[0]+'</span>':'')+(td.due&&!done[td.id]?dueTag(td.due):'')+'</span>':'')+esc(td.t)+(td.when?'<span class="when">'+esc(td.when)+'</span>':'')+'</span></label>';
      function link(l){return '<a class="todo-link" href="'+esc(l.href)+'" target="_blank" rel="noopener">'+esc(l.hl||"連結")+'</a>';}
      /* 一個連結用 href/hl，放在右邊；多個連結用 links:[{href,hl}]，排在下一行 */
      if(td.links){li.innerHTML+='<div class="todo-links">'+td.links.map(link).join("")+'</div>';}
      else if(td.href){li.innerHTML+=link(td);}
      list.appendChild(li);
    });
    function prog(){
      var n=0;TODOS.forEach(function(_,i){if(document.getElementById("todo-"+i).checked)n++;});
      document.getElementById("prog").textContent=n+" / "+TODOS.length;
      document.getElementById("bar").style.width=(n/TODOS.length*100)+"%";
    }
    list.addEventListener("change",function(e){
      if(!e.target.id)return;
      var i=Number(e.target.id.split("-")[1]);done[TODOS[i].id]=e.target.checked;store("kansai8-todo-v3",done);prog();
    });
    prog();
  }

  /* ---------- 建議備選 ---------- */
  function initIdeas(){
    function mapUrl(q){return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(q);}
    function tbUrl(q){return "https://tabelog.com/rstLst/?vs=1&sw="+encodeURIComponent(q);}
    function a(href,label,cls){return '<a class="'+cls+'" href="'+esc(href)+'" target="_blank" rel="noopener">'+esc(label)+'</a>';}
    document.getElementById("plans-list").innerHTML=PLANS.map(function(it){
      return '<article class="idea"><h4>'+esc(it.title)+'</h4><p class="why">'+esc(it.why)+'</p>'+
        /* 「8:30 店名：說明」拆成時間、店名、說明三段；「已排：xx」這種前綴也當標題 */
        '<ol class="plan-steps">'+it.plan.map(function(p){
          var m=p.match(/^(\d{1,2}:\d{2})\s+(.*)$/),t=m?m[1]:"",rest=m?m[2]:p,k=rest.indexOf("：");
          var head=k>0?rest.slice(0,k):rest,tail=k>0?rest.slice(k+1):"";
          return '<li>'+(t?'<span class="ps-t">'+esc(t)+'</span>':'')+'<span class="ps-n">'+esc(head)+'</span>'+(tail?'<span class="ps-d">'+esc(tail)+'</span>':'')+'</li>';
        }).join("")+'</ol>'+
        '<div class="idea-links">'+it.links.map(function(l){return a(l.u||mapUrl(l.q),l.n,"lk");}).join("")+'</div>'+
        (it.note?'<p class="idea-note">'+NOTE_ICON+'<span>'+esc(it.note)+'</span></p>':'')+'</article>';
    }).join("");

    /* 這個備選排在行程的哪幾天（對不上 DAYS 時才用手填的 s） */
    function schedOf(it){var pk=pickByObj(it);return pk?scheduledAt(pk,null):(it.s?[it.s]:[]);}
    function row(it,food){
      var links=[];
      if(it.u)links.push(a(it.u,"介紹","lk"));
      if(it.u2)links.push(a(it.u2,"介紹 2","lk"));
      if(it.tb)links.push(a(tbUrl(it.q),"食べログ","lk"));
      if(it.rv)links.push(a(it.rv,it.rvn||"訂位","lk lk-book"));  /* rv：訂位頁（或證明休假的訂位日曆） */
      links.push(a(mapUrl(it.q),"地圖","lk lk-map"));
      var at=schedOf(it);
      /* 一行說明＋小標籤（營業時間一定排第一個），完整說明收進「細節」 */
      var brief=it.b||it.d, more=it.b&&it.d&&it.d!==it.b;
      var c=it.h==="—"?[]:[["time",it.h||"營業時間待查"]];  /* h 填 "—" 表示不是店家（例如官方網站），不顯示營業時間 */
      if(it.p)c.push(["yen",it.p]);
      if(it.c)c=c.concat(it.c);
      if(more)links.unshift('<button type="button" class="det-btn pick-det" aria-expanded="false">細節</button>');
      return '<li class="pick'+(at.length?" on":"")+'"><div class="pick-top"><span class="pick-n">'+esc(it.n)+'</span>'+
        (at.length?'<span class="pick-s">已排 '+esc(at.join("、"))+'</span>':'')+'</div>'+
        '<p class="pick-d">'+esc(brief)+'</p>'+(c.length?chips(c):'')+
        '<div class="idea-links">'+links.join("")+'</div>'+(more?'<p class="pick-full" hidden>'+esc(it.d)+'</p>':'')+'</li>';
    }
    var AREAS=["大阪","京都","宇治","奈良","神戶"];
    var areaTabs=document.getElementById("area-tabs"), picksEl=document.getElementById("picks");
    function showArea(area){
      store("kansai8-area",area);
      Array.prototype.forEach.call(areaTabs.children,function(b){b.setAttribute("aria-selected",b.dataset.a===area?"true":"false");});
      picksEl.innerHTML=[["景點",SPOTS,false],["美食",FOODS,true],["購物",SHOPS,false]].map(function(g){
        var list=g[1].filter(function(x){return x.a===area;});
        /* 還沒排進行程的放前面，挑行程時先看到；已排的收到下面，中間用一條撕線隔開 */
        var todo=list.filter(function(x){return !schedOf(x).length;}), done=list.filter(function(x){return schedOf(x).length;});
        return '<div class="pick-col"><h4>'+g[0]+'（'+list.length+'）</h4>'+
          (list.length?'<ul class="picks">'+todo.map(function(x){return row(x,g[2]);}).join("")+
            (done.length?'<li class="picks-sep" aria-hidden="true">已排進行程（'+done.length+'）</li>'+done.map(function(x){return row(x,g[2]);}).join(""):'')+
            '</ul>':'<p class="pick-d">這區還沒有'+g[0]+'備選。</p>')+'</div>';
      }).join("");
    }
    AREAS.forEach(function(ar){
      var b=document.createElement("button");b.type="button";b.className="area-tab";b.dataset.a=ar;b.setAttribute("role","tab");
      b.textContent=ar;b.addEventListener("click",function(){showArea(ar);});areaTabs.appendChild(b);
    });
    picksEl.addEventListener("click",function(e){
      var d=e.target.closest(".pick-det");if(!d)return;
      var f=d.closest(".pick").querySelector(".pick-full"),open=f.hidden;f.hidden=!open;
      d.textContent=open?"收起":"細節";d.setAttribute("aria-expanded",open?"true":"false");
    });
    var savedArea=store("kansai8-area");showArea(AREAS.indexOf(savedArea)>=0?savedArea:"大阪");
  }

  /* 購物清單：買到就打勾，用 id 記在這台裝置；g:1 標「伴手禮」，其他標「自己買」 */
  function initGifts(){
    var list=document.getElementById("gift-list"),got=store("kansai8-gifts")||{};
    GIFTS.forEach(function(g,i){
      var li=document.createElement("li");
      /* 有商品照：左邊放縮圖，點了開大圖；右邊放官方商品頁 */
      li.innerHTML=(g.img?'<a class="gift-pic" href="images/shop/'+esc(g.id)+'-l.jpg" target="_blank" rel="noopener"><img src="images/shop/'+esc(g.id)+'.jpg" alt="'+esc(g.n)+' 商品照" width="64" height="64" loading="lazy"></a>':'')+'<label for="gift-'+i+'"><input type="checkbox" id="gift-'+i+'"'+(got[g.id]?" checked":"")+'><span><span class="gtag'+(g.g?' gift':'')+'">'+(g.g?"伴手禮":"自己買")+'</span>'+esc(g.n)+
        (g.d?'<span class="when">'+esc(g.d)+'</span>':'')+(g.buy?'<span class="when">在哪買：'+esc(g.buy)+'</span>':'')+'</span></label>'+
        (g.u?'<a class="todo-link" href="'+esc(g.u)+'" target="_blank" rel="noopener">商品頁</a>':'');
      list.appendChild(li);
    });
    function prog(){
      var n=0;GIFTS.forEach(function(g){if(got[g.id])n++;});
      document.getElementById("gift-prog").textContent=n+" / "+GIFTS.length;
      document.getElementById("gift-bar").style.width=(GIFTS.length?n/GIFTS.length*100:0)+"%";
    }
    list.addEventListener("change",function(e){
      if(!e.target.id)return;
      got[GIFTS[Number(e.target.id.split("-")[1])].id]=e.target.checked;store("kansai8-gifts",got);prog();
    });
    prog();
  }

  /* ---------- 訂位資料：只存在這台裝置的 localStorage，不寫進網站 ---------- */
  function initBooking(){
    var saved=store("kansai8-booking")||{};
    ["bk-pnr","bk-ticket"].forEach(function(id){
      var el=document.getElementById(id);
      el.value=saved[id]||"";
      el.addEventListener("input",function(){saved[id]=el.value.trim();store("kansai8-booking",saved);});
    });
  }

  /* 大張插圖（js/art.js）放回頁面上預留的位置；要在啟動各區塊之前，主圖暫停動畫才找得到圖 */
  if(typeof ART!=="undefined")Array.prototype.forEach.call(document.querySelectorAll("[data-art]"),function(el){
    if(ART[el.dataset.art])el.outerHTML=ART[el.dataset.art];
  });

  /* 兩頁共用這支程式：頁面上有哪個區塊就啟動哪個 */
  [["theme-btn",initTheme],["home",initHeroPause],["cd-d",initCountdown],["booking",initBooking],["tabs",initDays],["todo-list",initTodo],["gift-list",initGifts],["plans-list",initIdeas]].forEach(function(p){
    if(document.getElementById(p[0]))p[1]();
  });

  /* 離線快取（sw.js）；file:// 預覽時不支援，略過 */
  var swReg=null;
  if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")){
    navigator.serviceWorker.register("sw.js").then(function(r){swReg=r;}).catch(function(){});
  }

  /* 點左上角標題：回首頁並強制抓最新版（網址加 ?r= 繞過瀏覽器快取，載入後再拿掉） */
  if(/[?&]r=\d+/.test(location.search))history.replaceState(null,"",location.pathname+location.hash);
  var brand=document.querySelector(".brand");
  if(brand)brand.addEventListener("click",function(e){
    e.preventDefault();
    var go=function(){location.replace("index.html?r="+Date.now()+"#home");};
    if(swReg)swReg.update().then(go,go);else go();
  });
})();
