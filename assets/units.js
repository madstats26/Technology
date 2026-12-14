/* "What you'll learn" cards: shows the unit of work for a topic page.
   Put <div data-units="unit-id,unit-id"></div> on a page and load data/units.js then this file.
   When a page has units from more than one year, the student's year (signed in, or chosen on the home page) is shown first. */
(function(){
"use strict";
if(!window.UNITS)return;
var T=window.TECH||{},esc=T.esc||function(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var css='.ucard{border:2px solid var(--ink);border-radius:10px;background:var(--card);margin:0 0 18px;overflow:hidden}'+
 '.ucard>summary{list-style:none;cursor:pointer;padding:12px 14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}.ucard>summary::-webkit-details-marker{display:none}'+
 '.ucard>summary .ut{font:800 1.05rem Archivo,sans-serif;flex:1;min-width:200px}.ucard>summary .ut small{display:block;font:600 .8rem "Public Sans",sans-serif;color:var(--mute);margin-top:2px}'+
 '.ucard>summary .uo{font:700 .85rem Archivo,sans-serif;border:2px solid var(--ink);border-radius:4px;padding:5px 10px;background:var(--hi);color:#14283c;white-space:nowrap}'+
 '.ucard[open]>summary .uo::after{content:" ▲"}.ucard:not([open])>summary .uo::after{content:" ▼"}'+
 '.ucard .ub{padding:0 14px 14px}.ucard h4{font:800 .8rem Archivo,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:var(--mute);margin:14px 0 6px}'+
 '.ucard .ufocus{margin:0;font-size:1rem}.ucard .uk{display:flex;flex-wrap:wrap;gap:6px}.ucard .uk span{background:var(--bg);border:1px solid var(--line);border-radius:6px;padding:4px 9px;font-size:.9rem}'+
 '.ucard .us{display:grid;gap:8px;grid-template-columns:repeat(3,1fr)}@media(max-width:760px){.ucard .us{grid-template-columns:1fr 1fr}}@media(max-width:480px){.ucard .us{grid-template-columns:1fr}}'+
 '.ucard .us div{border:1px solid var(--line);border-radius:8px;padding:8px 10px;background:var(--bg);font-size:.9rem}.ucard .us b{display:block;font:800 .95rem Archivo,sans-serif;margin-bottom:2px}.ucard .us i{font-style:normal;display:inline-block;width:22px;height:22px;border-radius:50%;background:var(--ink);color:var(--bg);text-align:center;line-height:22px;font:800 .8rem/22px Archivo,sans-serif;margin-right:6px}'+
 '.ucard .ua{display:grid;gap:8px;grid-template-columns:repeat(3,1fr)}@media(max-width:640px){.ucard .ua{grid-template-columns:1fr}}.ucard .ua div{border-left:4px solid var(--acc);padding:4px 10px;font-size:.9rem}.ucard .ua b{display:block}'+
 '.ucard .usp{margin:14px 0 0;border:2px dashed var(--acc);border-radius:10px;padding:8px 12px;background:rgba(11,110,153,.06);font-size:.95rem}'+
 '.ucard .ulo{font-size:.82rem;color:var(--mute);margin:10px 0 0}.ucard .uyr{display:flex;gap:6px;flex-wrap:wrap;padding:0 14px 10px}'+
 '.ucard .uyr button{font:700 .85rem Archivo,sans-serif;border:2px solid var(--ink);background:var(--card);color:var(--ink);border-radius:999px;padding:5px 12px;cursor:pointer}.ucard .uyr button[aria-pressed="true"]{background:var(--ink);color:var(--bg)}';
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
function yr(y){return y+(["","st","nd","rd"][y]||"th")+" year"}
function weeks(u){return u.weeks?(u.weeks[0]===u.weeks[1]?u.weeks[0]:u.weeks[0]+"–"+u.weeks[1])+" weeks":""}
function myYear(){try{var m=T.cloud&&T.cloud.me&&T.cloud.me();if(m&&m.year)return String(m.year)}catch(e){}try{var y=T.year&&T.year();return y?String(y):null}catch(e){return null}}
function body(u){return '<div class="ub">'+
 '<h4>What this unit is about</h4><p class="ufocus">'+esc(u.focus)+'</p>'+
 '<h4>By the end, you will be able to</h4><div class="uk">'+u.key.map(function(k){return '<span>'+esc(k)+'</span>'}).join("")+'</div>'+
 '<h4>The six learning steps</h4><div class="us">'+u.steps.map(function(s,i){return '<div><b><i>'+(i+1)+'</i>'+esc(s[0])+'</b>'+esc(s[1])+'</div>'}).join("")+'</div>'+
 '<h4>How your learning will be checked</h4><div class="ua">'+u.assess.map(function(a){return '<div><b>'+esc(a[0])+'</b>'+esc(a[1])+'</div>'}).join("")+'</div>'+
 '<h4>What you’ll use</h4><div class="uk">'+u.resources.map(function(r){return '<span>'+esc(r)+'</span>'}).join("")+'</div>'+
 '<p class="usp"><b>⚡ Sparky says:</b> “'+esc(u.sparky)+'”</p>'+
 '<p class="ulo">Learning outcomes: '+u.los.map(function(l){return esc(l[0])+' '+esc(l[1])}).join(" · ")+'</p></div>'}
function render(el){var ids=String(el.getAttribute("data-units")||"").split(",").map(function(s){return s.trim()}).filter(Boolean);
 var L=ids.map(function(id){return window.UNITS.filter(function(u){return u.id===id})[0]}).filter(Boolean);if(!L.length)return;
 var y=myYear(),pick=L.filter(function(u){return String(u.year)===y})[0]||L[0],key="tech-cloud-uopen-"+location.pathname.split("/").pop();
 function draw(u){var open=false;try{open=localStorage.getItem(key)==="1"}catch(e){}
  el.innerHTML='<details class="ucard"'+(open?' open':'')+'><summary><span class="ut">📘 '+esc(u.title)+'<small>Unit of work · '+esc(yr(u.year))+' · '+esc(u.term)+(weeks(u)?' term · '+esc(weeks(u)):'')+' · '+esc(u.strands)+'</small></span><span class="uo">What you’ll learn</span></summary>'+
   (L.length>1?'<div class="uyr" role="group" aria-label="Year">'+L.map(function(x){return '<button type="button" data-u="'+esc(x.id)+'" aria-pressed="'+(x===u)+'">'+esc(yr(x.year))+': '+esc(x.title)+'</button>'}).join("")+'</div>':'')+body(u)+'</details>';
  var d=el.querySelector("details");d.addEventListener("toggle",function(){try{localStorage.setItem(key,d.open?"1":"0")}catch(e){}});
  [].forEach.call(el.querySelectorAll("[data-u]"),function(b){b.onclick=function(){draw(window.UNITS.filter(function(x){return x.id===b.getAttribute("data-u")})[0]);el.querySelector("details").open=true}})}
 draw(pick)}
function go(){[].forEach.call(document.querySelectorAll("[data-units]"),render)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
})();
