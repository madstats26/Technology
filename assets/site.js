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
  function add(src, then){ var s = document.createElement("script"); s.src = T.BASE + src; s.onload = then || null; s.onerror = then || null; (document.head || document.documentElement).appendChild(s); }
  if(!/[?&]nocloud/.test(location.search)) add("assets/config.js", function(){ add("assets/cloud.js"); });
})();
T.$ = function(id){ return document.getElementById(id); };
T.ld = function(k, d){ try{ var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } };
T.sv = function(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
T.esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
T.shuffle = function(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
T.pick = function(a){ return a[Math.floor(Math.random() * a.length)]; };
T.today = function(){ var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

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
