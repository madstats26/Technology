/* Shared helpers for the Technology site: saved progress, badges, toasts, year choice, search.
   Progress is saved on this device. A later update adds sign-in so it follows students between devices. */
(function(){
"use strict";
var T = window.TECH = {};
/* ---------- sync support: note when saved data changes, and load sign-in (assets/cloud.js) ---------- */
var SRC = (document.currentScript && document.currentScript.src) || "";
T.BASE = SRC ? SRC.replace(/assets\/site\.js.*$/, "") : "";
T.SYNC_RE = /^(tech-|jc-|lc)/; T.SYNC_SKIP = /^tech-(cloud|demo)/;
try{
  var rawSet = Storage.prototype.setItem;
  Storage.prototype.setItem = function(k, v){
    rawSet.call(this, k, v);
    try{
      if(this === window.localStorage && !T._applying && T.SYNC_RE.test(k) && !T.SYNC_SKIP.test(k)){
        var st = JSON.parse(window.localStorage.getItem("tech-cloud-stamps") || "{}"); st[k] = Date.now();
        rawSet.call(this, "tech-cloud-stamps", JSON.stringify(st));
        if(T.cloud && T.cloud.dirty) T.cloud.dirty();
      }
    }catch(e){}
  };
}catch(e){}
(function(){
  /* version stamp: pages load site.js?v=…, and the same stamp is added to the sign-in scripts so a new version is never served from an old cached copy */
  var V = ((document.currentScript && document.currentScript.src || "").match(/[?&]v=([^&#]+)/) || [])[1] || "";
  function add(src, then){ var s = document.createElement("script"); s.src = T.BASE + src + (V ? "?v=" + V : ""); s.onload = then || null; s.onerror = then || null; (document.head || document.documentElement).appendChild(s); }
  if(!/[?&]nocloud/.test(location.search)) add("assets/config.js", function(){ add("assets/cloud.js"); });
})();
T.$ = function(id){ return document.getElementById(id); };
T.ld = function(k, d){ try{ var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } };
T.sv = function(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
T.esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
T.shuffle = function(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
T.pick = function(a){ return a[Math.floor(Math.random() * a.length)]; };
T.today = function(){ var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

/* ---------- page backgrounds ----------
   Change DEFAULT_BG to set the background for everyone. Preview any one with ?bg=name in the address
   (it's remembered on that device; ?bg=default goes back). Names: grid, blueprint, iso, circuit, gears, doodles, crest, pegboard, icons, future, collage */
T.DEFAULT_BG = "collage";
(function(){
  function svg(s, w, h){ return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + s + '</svg>') + '")'; }
  function gear(cx, cy, r, n){ var d = "", k = n * 2; for(var i = 0; i <= k * 2; i++){ var a = i / (k * 2) * Math.PI * 2, rr = (Math.floor(i / 2) % 2) ? r * 0.82 : r; d += (i ? "L" : "M") + (cx + Math.cos(a) * rr).toFixed(1) + " " + (cy + Math.sin(a) * rr).toFixed(1); } return '<path d="' + d + 'Z"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.3).toFixed(1) + '"/>'; }
  function circuit(c){ return svg('<g fill="none" stroke="' + c + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M0 40H60L80 60H140L160 40H200M40 0V20L60 40M40 200V170L20 150H0M200 150H160L140 130V90M120 0V20L140 40M120 200V180L100 160H60L40 140V100M0 100H20M200 100H180"/><rect x="88" y="78" width="44" height="28" rx="3"/><path d="M96 78V70M106 78V70M116 78V70M126 78V70M96 106V114M106 106V114M116 106V114M126 106V114"/></g><g fill="' + c + '"><circle cx="60" cy="40" r="4"/><circle cx="140" cy="60" r="4"/><circle cx="20" cy="100" r="4"/><circle cx="180" cy="100" r="4"/><circle cx="40" cy="100" r="4"/><circle cx="140" cy="90" r="4"/><circle cx="60" cy="160" r="4"/></g>', 200, 200); }
  function gears(c){ return svg('<g fill="none" stroke="' + c + '" stroke-width="2" stroke-linejoin="round">' + gear(70, 70, 46, 12) + gear(140, 118, 28, 8) + gear(220, 220, 58, 14) + gear(60, 230, 22, 7) + '</g>', 300, 300); }
  function doodles(c){ return svg('<g fill="none" stroke="' + c + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M40 70a22 22 0 1 1 28 0v12h-28z M44 90h20 M46 97h16 M54 30v-8 M28 40l-6-6 M80 40l6-6"/>' +
    '<g transform="translate(200 60)">' + gear(0, 0, 26, 9) + '</g>' +
    '<path d="M110 150l90-30 6 18-90 30z M128 145l3 8 M146 139l3 8 M164 133l3 8 M182 127l3 8"/>' +
    '<path d="M270 160h20 M280 150v20 M300 160h20 M310 150v20 M262 190l14-14 M318 190l-14-14"/>' +
    '<path d="M60 220l14 22 14-22 M74 242v26 M60 220h28"/>' +
    '<path d="M180 230h40l10 16h-60z M188 230v-18h24v18 M196 212v-10h8v10"/>' +
    '<path d="M290 250c0-16 30-16 30 0s-30 16-30 0z M305 234v-14 M305 266v14"/>' +
    '<path d="M20 300l30 30 M50 300l-30 30"/><circle cx="140" cy="300" r="14"/><path d="M128 300h24 M140 288v24"/>' +
    '</g>', 340, 340); }
  var DOTS = function(c){ return svg('<g fill="' + c + '"><circle cx="0" cy="0" r="1.6"/><circle cx="24" cy="0" r="1.6"/><circle cx="12" cy="20.78" r="1.6"/><circle cx="0" cy="41.57" r="1.6"/><circle cx="24" cy="41.57" r="1.6"/></g>', 24, 41.57); };
  function icons(c){ return svg('<g fill="none" stroke="' + c + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M38 62a16 16 0 1 1 24 0v8h-24z M42 76h16 M44 82h12 M50 22v-6 M28 30l-5-5 M72 30l5-5"/>' +
    gear(150, 45, 18, 8) +
    '<ellipse cx="260" cy="50" rx="26" ry="9"/><ellipse cx="260" cy="50" rx="26" ry="9" transform="rotate(60 260 50)"/><ellipse cx="260" cy="50" rx="26" ry="9" transform="rotate(120 260 50)"/>' +
    '<path d="M357 28v20l-15 28h46l-15-28v-20 M351 28h28 M346 64h38"/>' +
    '<path d="M18 188V136l52 52z M30 176v-18l18 18z"/>' +
    '<path d="M125 142l17-10 17 10v20l-17 10-17-10z M125 142l17 10 17-10 M142 152v20"/>' +
    '<path d="M215 175l48-34 8 11-48 34z M227 167l-4-6 M237 160l-4-6 M247 153l-4-6 M257 146l-4-6"/>' +
    '<path d="M330 175a12 12 0 0 1 2-24a16 16 0 0 1 30-4a12 12 0 0 1 12 28z"/>' +
    '<circle cx="60" cy="262" r="19"/><ellipse cx="60" cy="262" rx="8" ry="19"/><path d="M41 262h38 M44 252h32 M44 272h32"/>' +
    '<circle cx="156" cy="256" r="12"/><path d="M165 265l12 12"/>' +
    '<path d="M226 260h12l4-8 8 16 8-16 8 16 8-16 4 8h12"/>' +
    '<path d="M342 282v-16 M354 282v-28 M366 282v-10 M378 282v-34 M336 282h48"/>' +
    '<path d="M22 370l46-20-14 40-8-14z M46 376l22-26"/>' +
    '<path d="M118 365h18 M136 352v26 M144 358v14 M144 365h18"/>' +
    '<rect x="236" y="350" width="30" height="30" rx="3"/><path d="M243 350v-7 M251 350v-7 M259 350v-7 M243 380v7 M251 380v7 M259 380v7 M236 358h-7 M236 372h-7 M266 358h7 M266 372h7"/>' +
    '<path d="M335 352q12-6 25 0v28q-13-6-25 0z M360 352q13-6 25 0v28q-13-6-25 0z"/>' +
    '<path d="M100 100l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z M200 100l10 10 M210 100l-10 10 M305 108l5 5 10-11"/>' +
    '<path d="M96 212a6 6 0 1 1 8 6v5 M100 230v1"/>' +
    '<path d="M300 205h30 M310 197l-10 8 10 8"/>' +
    '<path d="M95 315q8-10 16 0t16 0" stroke-dasharray="3 5"/><path d="M200 318l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>' +
    '<path d="M295 318a20 20 0 0 1 30 0" stroke-dasharray="4 4"/>' +
    '</g>', 420, 420); }
  function network(c, g){ var n = [[20,30],[90,60],[160,20],[230,80],[300,40],[60,140],[140,130],[210,170],[290,150],[30,230],[110,210],[180,250],[260,240],[330,280],[70,310],[150,330],[240,320]], e = [[0,1],[1,2],[2,3],[3,4],[1,5],[1,6],[3,6],[3,7],[4,8],[5,6],[6,7],[7,8],[5,9],[6,10],[9,10],[10,11],[7,11],[11,12],[8,12],[12,13],[9,14],[10,14],[14,15],[11,15],[15,16],[12,16],[16,13]], s = "";
    e.forEach(function(p){ s += "M" + n[p[0]][0] + " " + n[p[0]][1] + "L" + n[p[1]][0] + " " + n[p[1]][1]; });
    var dots = "", core = ""; n.forEach(function(p, i){ var r = i % 3 ? 3 : 5; dots += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (r * 2.4) + '"/>'; core += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '"/>'; });
    var stars = ""; [[45,95],[125,75],[200,120],[270,105],[20,180],[245,200],[95,265],[205,290],[320,215],[130,180],[340,100],[15,345]].forEach(function(p){ stars += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1"/>'; });
    return svg('<defs><filter id="b" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="3"/></filter></defs><path d="' + s + '" stroke="' + c + '" stroke-width="1" fill="none" opacity=".55"/><g fill="' + g + '" filter="url(#b)" opacity=".55">' + dots + '</g><g fill="' + c + '">' + core + '</g><g fill="#ffffff" opacity=".5">' + stars + '</g>', 350, 350); }
  function digital(c, o){ var w = [["M20 1000C220 760 140 560 330 420S520 160 480 0", "#7fd8ff"], ["M80 1000C300 820 180 600 380 470S560 220 520 0", "#ffb36b"], ["M0 900C260 740 220 520 420 380S600 140 560 0", "#8ff0c0"]], d = "";
    w.forEach(function(p){ d += '<path d="' + p[0] + '" stroke="' + p[1] + '" stroke-width="3" fill="none" opacity="' + o + '"/>'; });
    var n = [[300,90],[380,150],[450,70],[260,230],[360,290],[460,240],[230,420],[330,450],[440,410],[290,600],[400,620],[470,540],[250,780],[370,800],[460,720],[320,930],[440,900]], e = [[0,1],[1,2],[0,3],[1,4],[2,5],[3,4],[4,5],[3,6],[4,7],[5,8],[6,7],[7,8],[6,9],[7,10],[8,11],[9,10],[10,11],[9,12],[10,13],[11,14],[12,13],[13,14],[12,15],[13,16],[14,16],[15,16],[4,8],[7,11]], s = "", k = "";
    e.forEach(function(p){ s += "M" + n[p[0]][0] + " " + n[p[0]][1] + "L" + n[p[1]][0] + " " + n[p[1]][1]; });
    n.forEach(function(p, i){ k += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i % 2 ? 6 : 9) + '"/>'; });
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="500" height="1000" viewBox="0 0 500 1000"><defs><linearGradient id="f" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset=".55" stop-color="#fff"/></linearGradient><mask id="m"><rect width="500" height="1000" fill="url(#f)"/></mask><filter id="b" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="5"/></filter></defs><g mask="url(#m)">' + d + '<path d="' + s + '" stroke="' + c + '" stroke-width="1.5" fill="none" opacity="' + o + '"/><g fill="' + c + '" opacity="' + o + '" filter="url(#b)">' + k + '</g><g fill="' + c + '" opacity="' + o + '">' + k.replace(/r="9"/g, 'r="4"').replace(/r="6"/g, 'r="3"') + '</g></g></svg>') + '")'; }
  var DARKV = function(bg, card, line, acc, mute){ return "color-scheme:dark;--bg:" + bg + ";--card:" + card + ";--ink:#eef4ff;--mute:" + mute + ";--line:" + line + ";--acc:" + acc + ";--ok:#6ee0a0;--bad:#ff9a90;--warn:#ffc266"; };
  var ICONS = "background-color:#0b3a82;background-image:" + icons("rgba(170,205,255,.24)") + ",radial-gradient(ellipse at 50% 25%,#1658b4 0%,#0b3a82 50%,#062559 100%);background-size:420px 420px,100% 100%";
  var FUTURE = "background-color:#040b1c;background-image:radial-gradient(circle at 50% 110px,transparent 0 160px,rgba(110,210,255,.35) 161px 163px,transparent 165px),radial-gradient(circle at 50% 110px,transparent 0 240px,rgba(110,210,255,.16) 241px 242px,transparent 244px),radial-gradient(circle at 50% 110px,transparent 0 330px,rgba(110,210,255,.08) 331px 332px,transparent 334px),radial-gradient(circle at 50% 110px,rgba(60,170,255,.38),transparent 360px)," + network("#5fd4ff", "#3aa8ff") + ",radial-gradient(ellipse 120% 55% at 50% 118%,rgba(40,120,255,.45),transparent 70%);background-size:100% 100%,100% 100%,100% 100%,100% 100%,350px 350px,100% 100%";
  var BG = {
    grid: null,
    blueprint: { l: "background-color:#dbe7f2;background-image:linear-gradient(rgba(255,255,255,.95) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.95) 2px,transparent 2px),linear-gradient(rgba(255,255,255,.6) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.6) 1px,transparent 1px);background-size:120px 120px,120px 120px,24px 24px,24px 24px",
                 d: "background-color:#0e2f4d;background-image:linear-gradient(rgba(255,255,255,.14) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.14) 2px,transparent 2px),linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px);background-size:120px 120px,120px 120px,24px 24px,24px 24px" },
    iso:      { l: "background-color:#f3f5f7;background-image:" + DOTS("#9fb0c0") + ";background-size:24px 41.57px", d: "background-color:#0f1a25;background-image:" + DOTS("#33495e") + ";background-size:24px 41.57px" },
    circuit:  { l: "background-color:#eaf3ef;background-image:" + circuit("#bfd9cc") + ";background-size:200px 200px", d: "background-color:#0d1f19;background-image:" + circuit("#1e3d31") + ";background-size:200px 200px" },
    gears:    { l: "background-color:#f6f2ea;background-image:" + gears("#e2d6c1") + ";background-size:300px 300px", d: "background-color:#1a1712;background-image:" + gears("#3a3226") + ";background-size:300px 300px" },
    doodles:  { l: "background-color:#f1f5fa;background-image:" + doodles("#cfdbe8") + ";background-size:340px 340px", d: "background-color:#0f1a25;background-image:" + doodles("#24384b") + ";background-size:340px 340px" },
    crest:    { l: "background-color:#f4f6f8;background-image:radial-gradient(circle at 0% 0%,rgba(31,95,174,.22),transparent 42%),radial-gradient(circle at 100% 0%,rgba(245,196,0,.28),transparent 42%),radial-gradient(circle at 0% 100%,rgba(31,154,61,.2),transparent 45%),radial-gradient(circle at 100% 100%,rgba(208,35,28,.16),transparent 45%),linear-gradient(rgba(20,40,60,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(20,40,60,.05) 1px,transparent 1px);background-size:100% 100%,100% 100%,100% 100%,100% 100%,28px 28px,28px 28px",
                d: "background-color:#0f1a25;background-image:radial-gradient(circle at 0% 0%,rgba(31,95,174,.35),transparent 42%),radial-gradient(circle at 100% 0%,rgba(245,196,0,.18),transparent 42%),radial-gradient(circle at 0% 100%,rgba(31,154,61,.25),transparent 45%),radial-gradient(circle at 100% 100%,rgba(208,35,28,.2),transparent 45%);background-size:100% 100%" },
    icons:    { l: ICONS, d: ICONS, w: "rgba(11,58,130,.2)", wd: "rgba(11,58,130,.2)", v: DARKV("#0a2f6e", "#0e2a57", "#2d5494", "#8fd0ff", "#b0c6e6") },
    future:   { l: FUTURE, d: FUTURE, w: "rgba(4,11,28,.45)", wd: "rgba(4,11,28,.45)", v: DARKV("#071430", "#0b1a36", "#23406b", "#5fd4ff", "#9fb9d8") },
    collage:  { l: "background-color:#efe4cc;background-image:" + digital("#3b8fd0", ".75") + ",linear-gradient(100deg,transparent 0%,transparent 38%,rgba(196,216,236,.75) 72%,rgba(160,192,226,.9) 100%)," + doodles("rgba(115,85,45,.17)") + ",radial-gradient(ellipse 45% 35% at 12% 88%,rgba(40,95,165,.30),transparent 70%),radial-gradient(ellipse 30% 25% at 30% 75%,rgba(40,95,165,.16),transparent 70%),radial-gradient(ellipse 80% 70% at 30% 30%,#f7efdc,transparent 75%);background-size:auto 100%,100% 100%,340px 340px,100% 100%,100% 100%,100% 100%;background-repeat:no-repeat,no-repeat,repeat,no-repeat,no-repeat,no-repeat;background-position:right top,0 0,0 0,0 0,0 0,0 0",
                v: "--bg:#f4ecda;--card:#fffdf7;--line:#d9caa9", w: "rgba(244,236,218,.5)", wd: "rgba(16,27,42,.45)",
                d: "background-color:#101b2a;background-image:" + digital("#5fd4ff", ".8") + ",linear-gradient(100deg,transparent 0%,transparent 40%,rgba(10,40,80,.6) 100%)," + doodles("rgba(220,190,140,.10)") + ",radial-gradient(ellipse 45% 35% at 12% 88%,rgba(60,120,200,.25),transparent 70%);background-size:auto 100%,100% 100%,340px 340px,100% 100%;background-repeat:no-repeat,no-repeat,repeat,no-repeat;background-position:right top,0 0,0 0,0 0",
                vd: "--bg:#0f1a25;--card:#172635;--line:#2c4154" },
    pegboard: { l: "background-color:#ece2d1;background-image:radial-gradient(circle at 14px 14px,rgba(90,60,30,.2) 2.2px,rgba(90,60,30,.07) 3.2px,transparent 3.6px);background-size:28px 28px", d: "background-color:#241d15;background-image:radial-gradient(circle at 14px 14px,rgba(0,0,0,.6) 3px,transparent 4px);background-size:28px 28px" }
  };
  T.BGS = Object.keys(BG);
  function washed(css, c){ return css.replace("background-image:", "background-image:linear-gradient(" + c + "," + c + "),").replace("background-size:", "background-size:100% 100%,").replace("background-repeat:", "background-repeat:no-repeat,").replace("background-position:", "background-position:0 0,"); }
  function imp(css){ return css.replace(/;/g, " !important;") + " !important"; }
  T.setBg = function(name){
    var el = document.getElementById("tech-bg-style"), b = BG[name];
    if(!b){ if(el) el.remove(); return; }
    if(!el){ el = document.createElement("style"); el.id = "tech-bg-style"; (document.head || document.documentElement).appendChild(el); }
    el.textContent = "html body{" + b.l.replace(/;/g, " !important;") + " !important;background-attachment:fixed !important}" +
      "@media (prefers-color-scheme:dark){:root:not([data-theme=light]) body{" + b.d.replace(/;/g, " !important;") + " !important}}" +
      ":root[data-theme=dark] body{" + b.d.replace(/;/g, " !important;") + " !important}" +
      (b.v ? ":root{" + b.v.replace(/;/g, " !important;") + " !important}" : "") +
      (b.w ? "@media (max-width:700px){html body{" + imp(washed(b.l, b.w)) + "}}@media (max-width:700px) and (prefers-color-scheme:dark){:root:not([data-theme=light]) body{" + imp(washed(b.d, b.wd)) + "}}" : "") +
      (b.vd ? "@media (prefers-color-scheme:dark){:root:not([data-theme=light]){" + b.vd.replace(/;/g, " !important;") + " !important}}:root[data-theme=dark]{" + b.vd.replace(/;/g, " !important;") + " !important}" : "");
  };
  var m = /[?&]bg=([a-z]+)/.exec(location.search), pick = null;
  try{
    if(m){ if(m[1] === "default"){ localStorage.removeItem("tech-bg"); } else if(BG.hasOwnProperty(m[1])){ localStorage.setItem("tech-bg", m[1]); } }
    pick = localStorage.getItem("tech-bg");
  }catch(e){}
  T.setBg(pick && BG.hasOwnProperty(pick) ? pick : T.DEFAULT_BG);
})();

/* ---------- toasts ---------- */
T.toast = function(msg, cls, ms){
  var box = T.$("toasts");
  if(!box){ box = document.createElement("div"); box.id = "toasts"; box.setAttribute("aria-live", "polite"); document.body.appendChild(box); }
  var t = document.createElement("div"); t.className = "toast " + (cls || ""); t.innerHTML = msg; box.appendChild(t);
  setTimeout(function(){ t.style.transition = "opacity .4s"; t.style.opacity = "0"; setTimeout(function(){ t.remove(); }, 450); }, ms || 3200);
};

/* ---------- year choice (1, 2, 3, 5, 6 or "ty") ---------- */
T.year = function(v){ if(v !== undefined){ T.sv("tech-year", v); return v; } return T.ld("tech-year", null); };

/* ---------- progress and badges ---------- */
var PKEY = "tech-progress";
function P(){ var p = T.ld(PKEY, null) || {}; p.games = p.games || {}; p.badges = p.badges || {}; p.days = p.days || []; return p; }
T.progress = P;
T.BADGES = {
  "terms-first":    {e:"🃏", n:"First flip",        d:"Finished a round of key terms flip cards"},
  "terms-master":   {e:"📚", n:"Word wizard",       d:"Marked 40 key terms as 'Got it'"},
  "match-fast":     {e:"⚡", n:"Lightning match",   d:"Matched 6 pairs in under 30 seconds"},
  "gap-streak":     {e:"🎯", n:"Sharp shooter",     d:"10 in a row in Fill the gap"},
  "circuit-first":  {e:"💡", n:"First light",       d:"Finished your first circuit lab level"},
  "circuit-y1":     {e:"🔌", n:"Circuit builder",   d:"Finished every 1st year circuit level"},
  "circuit-y2":     {e:"⚙️", n:"Control engineer",  d:"Finished every 2nd year circuit level"},
  "led-blown":      {e:"💥", n:"Oops!",             d:"Blew an LED (now you know why it needs a resistor)"},
  "fault-finder":   {e:"🔍", n:"Fault finder",      d:"Fixed every 'Spot the fault' circuit"},
  "res-20":         {e:"🌈", n:"Colour coder",      d:"Scored 20 in a resistor colour code round"},
  "res-streak":     {e:"🔥", n:"On fire",           d:"15 resistors in a row without a mistake"},
  "res-nochart":    {e:"🧠", n:"No peeking",        d:"Scored 10 with the colour chart hidden"},
  "logic-tables":   {e:"🔀", n:"Truth teller",      d:"Completed the truth table for every gate"},
  "logic-detective":{e:"🕵️", n:"Gate detective",    d:"Identified 10 mystery gates"},
  "logic-solver":   {e:"🧩", n:"Problem solver",    d:"Solved every real-life logic puzzle"},
  "motion-sort":    {e:"🔄", n:"Motion master",     d:"Sorted 8 out of 8 motions correctly"},
  "lever-balance":  {e:"⚖️", n:"Perfect balance",   d:"Balanced 5 levers"},
  "gear-master":    {e:"🔩", n:"Gear master",       d:"20 mechanism calculations right"},
  "cam-spotter":    {e:"🥚", n:"Cam spotter",       d:"Matched every cam to its graph"},
  "mat-sort":       {e:"🪵", n:"Material sorter",   d:"15 materials sorted in a row"},
  "mat-detective":  {e:"🧪", n:"Material detective",d:"Identified 5 mystery materials"},
  "prop-pro":       {e:"💎", n:"Property pro",      d:"10 out of 10 in Which property?"},
  "trumps":         {e:"🏅", n:"Top trumps champ",  d:"Beat the computer at materials top trumps"},
  "force-namer":    {e:"💪", n:"Force field",       d:"10 out of 10 in Name the force"},
  "bridge-eng":     {e:"🌉", n:"Bridge engineer",   d:"Built a bridge that carried the truck"},
  "tower":          {e:"🗼", n:"Sky high",          d:"Built a tower that survived the wind and shake test"},
  "hazard-hunter":  {e:"⚠️", n:"Hazard hunter",     d:"Found every hazard in a workshop scene"},
  "safety-passport":{e:"🦺", n:"Safety passport",   d:"Finished every workshop safety section"},
  "design-detective":{e:"🔎", n:"Design detective",  d:"Chose the best design idea for 10 different briefs"},
  "views-builder":  {e:"🧊", n:"View builder",      d:"Built 5 models from their three views"},
  "net-folder":     {e:"📦", n:"Net folder",        d:"10 cube nets right in a row"},
  "exam-mock":      {e:"📝", n:"Mock done",         d:"Finished a timed Applied Technology mock exam"},
  "exam-calc":      {e:"🧮", n:"Number cruncher",   d:"10 exam calculations right in a row"},
  "exam-wire":      {e:"🔌", n:"Wired up",          d:"Wired every exam-style circuit correctly"},
  "exam-ace":       {e:"🎓", n:"Exam ace",          d:"Full marks on a practice question"},
  "streak-3":       {e:"📅", n:"Three in a row",    d:"Practised on 3 days in a row"},
  "streak-7":       {e:"🏆", n:"Week warrior",      d:"Practised on 7 days in a row"}
};
T.award = function(id){
  var p = P(); if(p.badges[id] || !T.BADGES[id]) return false;
  p.badges[id] = T.today(); T.sv(PKEY, p);
  var b = T.BADGES[id]; T.toast('<span style="font-size:1.3em">' + b.e + '</span> Badge earned: <b>' + T.esc(b.n) + '</b>', "badge", 4200);
  return true;
};
T.streak = function(p){
  p = p || P(); var days = p.days.slice().sort(); if(!days.length) return 0;
  var n = 0, d = new Date(); d.setHours(12, 0, 0, 0);
  var fmt = function(x){ return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
  if(days.indexOf(fmt(d)) < 0){ d.setDate(d.getDate() - 1); }
  while(days.indexOf(fmt(d)) >= 0){ n++; d.setDate(d.getDate() - 1); }
  return n;
};
/* record one play of a game. data: {score, best:"high"|"low", time, extra...} */
T.record = function(game, data){
  var p = P(), g = p.games[game] || {plays:0}; data = data || {};
  g.plays++; g.last = T.today();
  if(typeof data.score === "number"){
    var hi = data.best !== "low";
    if(g.best === undefined || (hi ? data.score > g.best : data.score < g.best)){ g.best = data.score; g.newBest = true; } else g.newBest = false;
  }
  for(var k in data){ if(k !== "score" && k !== "best") g[k] = data[k]; }
  p.games[game] = g;
  var t = T.today(); if(p.days.indexOf(t) < 0){ p.days.push(t); if(p.days.length > 400) p.days = p.days.slice(-400); }
  T.sv(PKEY, p);
  var s = T.streak(p); if(s >= 3) T.award("streak-3"); if(s >= 7) T.award("streak-7");
  return g;
};
T.game = function(game){ return P().games[game] || {plays:0}; };

/* ---------- section links (#id) for pages with tabs ---------- */
T.hashTab = function(ids, show){
  function go(){ var h = location.hash.slice(1); if(ids.indexOf(h) >= 0) show(h); }
  window.addEventListener("hashchange", go); go();
};

/* ---------- search box ---------- */
T.search = function(input, results, index){
  var on = -1, list = [];
  function norm(s){ return s.toLowerCase().replace(/[^a-z0-9 ]+/g, " "); }
  function run(){
    var q = norm(input.value).trim();
    if(q.length < 2){ results.hidden = true; return; }
    var words = q.split(/\s+/);
    list = index.map(function(it){
      var t = norm(it.t), d = norm(it.d || ""), k = norm(it.k || ""), s = 0;
      for(var i = 0; i < words.length; i++){
        var w = words[i];
        if(t.indexOf(w) === 0) s += 6; else if(t.indexOf(" " + w) >= 0) s += 4; else if(t.indexOf(w) >= 0) s += 3;
        else if(k.indexOf(w) >= 0) s += 2; else if(d.indexOf(w) >= 0) s += 1; else return null;
      }
      return {it:it, s:s + (it.w || 0)};
    }).filter(Boolean).sort(function(a, b){ return b.s - a.s; }).slice(0, 9);
    on = -1;
    results.innerHTML = list.length ? list.map(function(r, i){
      return '<a href="' + r.it.u + '" data-i="' + i + '"><b>' + T.esc(r.it.t) + '</b>' + (r.it.d ? '<small>' + T.esc(r.it.d) + '</small>' : '') + '</a>';
    }).join("") : '<div class="none">Nothing found. Try another word.</div>';
    results.hidden = false;
  }
  input.addEventListener("input", run);
  input.addEventListener("focus", run);
  input.addEventListener("keydown", function(e){
    var a = results.querySelectorAll("a"); if(!a.length) return;
    if(e.key === "ArrowDown"){ on = Math.min(a.length - 1, on + 1); e.preventDefault(); }
    else if(e.key === "ArrowUp"){ on = Math.max(0, on - 1); e.preventDefault(); }
    else if(e.key === "Enter"){ (a[on] || a[0]).click(); return; }
    else if(e.key === "Escape"){ results.hidden = true; return; } else return;
    [].forEach.call(a, function(x, i){ x.classList.toggle("on", i === on); });
  });
  document.addEventListener("click", function(e){ if(!results.contains(e.target) && e.target !== input) results.hidden = true; });
  results.addEventListener("click", function(){ results.hidden = true; input.blur(); });
};

/* ---------- key dates ---------- */
T.upcoming = function(dates, who, n){
  var now = new Date(); now.setHours(0, 0, 0, 0);
  var tasks = (T.ld("tech-cloud-tasks", []) || []).filter(function(t){ return t.date && !t.done; });
  return (dates || []).concat(tasks).filter(function(d){
    var dt = new Date(d.date + "T12:00:00");
    return dt >= now && (!who || !d.who || d.who.indexOf(who) >= 0 || d.who.indexOf("all") >= 0);
  }).sort(function(a, b){ return a.date < b.date ? -1 : 1; }).slice(0, n || 4).map(function(d){
    var dt = new Date(d.date + "T12:00:00"); d.days = Math.round((dt - now) / 864e5); return d;
  });
};
T.renderDue = function(el, list){
  if(!list.length){ el.innerHTML = '<p class="tag" style="margin:0">Nothing due in the next while. Check Compass and your teacher for anything new.</p>'; return; }
  var M = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  el.innerHTML = list.map(function(d){
    var dt = new Date(d.date + "T12:00:00");
    var left = d.days === 0 ? "today" : d.days === 1 ? "tomorrow" : "in " + d.days + " days";
    return '<div class="d' + (d.days <= 14 ? " soon" : "") + '"><div class="when">' + dt.getDate() + '<small>' + M[dt.getMonth()] + '</small></div><div><b>' + T.esc(d.title) + '</b><div class="tag">' + left + (d.note ? " · " + T.esc(d.note) : "") + '</div></div></div>';
  }).join("");
};
})();
/* resistor colour code helpers (shared by the resistor game and the circuit lab) */
(function(T){
T.RCOL=[["black","#111"],["brown","#7b4a1e"],["red","#d0231c"],["orange","#f07c12"],["yellow","#f4d000"],["green","#1f9a3d"],["blue","#1d5fd1"],["violet","#8a3fc7"],["grey","#8c8c8c"],["white","#f4f4f4"]];
T.E12=[10,12,15,18,22,27,33,39,47,56,68,82];
/* value in ohms -> [d1,d2,multiplierExponent] */
T.resBands=function(v){var m=0;while(v>=100&&m<9){v/=10;m++}v=Math.round(v);if(v<10){v*=10;m--}return [Math.floor(v/10),v%10,m]};
T.resValue=function(b){return (b[0]*10+b[1])*Math.pow(10,b[2])};
T.ohms=function(v){if(v>=1e6)return +(v/1e6).toPrecision(3)+" MΩ";if(v>=1e3)return +(v/1e3).toPrecision(3)+" kΩ";return +v.toPrecision(3)+" Ω"};
T.E12ALL=(function(){var a=[];for(var m=0;m<=4;m++)T.E12.forEach(function(x){a.push(x*Math.pow(10,m))});a.push(1e6);return a})();
})(window.TECH);
/* a realistic resistor drawing as SVG markup. bands = [d1,d2,mult]; extra = optional attributes for band <rect>s */
(function(T){
T.resistorSVG=function(b,opt){opt=opt||{};var c=function(i){return T.RCOL[i]?T.RCOL[i][1]:"#ddd"};var gid="rg"+Math.random().toString(36).slice(2,7);
 var band=function(x,col,i){return '<rect class="rb" data-band="'+i+'" x="'+x+'" y="'+(i===0||i===3?24:32)+'" width="14" height="'+(i===0||i===3?72:56)+'" fill="'+col+'" stroke="rgba(0,0,0,.25)"/>'};
 return '<svg viewBox="0 0 360 120" role="img" aria-label="'+(opt.label||"Resistor")+'" class="'+(opt.cls||"")+'">'+
 '<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dfb6"/><stop offset=".45" stop-color="#e2c28c"/><stop offset="1" stop-color="#b9935a"/></linearGradient>'+
 '<linearGradient id="'+gid+'l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eee"/><stop offset="1" stop-color="#888"/></linearGradient></defs>'+
 '<rect x="0" y="56" width="360" height="8" rx="4" fill="url(#'+gid+'l)"/>'+
 '<path d="M70 32 Q70 24 84 24 L112 24 Q120 24 124 32 L236 32 Q240 24 248 24 L276 24 Q290 24 290 32 L290 88 Q290 96 276 96 L248 96 Q240 96 236 88 L124 88 Q120 96 112 96 L84 96 Q70 96 70 88 Z" fill="url(#'+gid+')" stroke="#8a6a3a" stroke-width="1.5"/>'+
 '<path d="M80 30 Q120 26 280 30" stroke="rgba(255,255,255,.5)" stroke-width="3" fill="none"/>'+
 band(92,c(b[0]),0)+band(140,c(b[1]),1)+band(172,c(b[2]),2)+band(250,"#c9a227",3)+
 '</svg>'};
})(window.TECH);
