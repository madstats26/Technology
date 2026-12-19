/* Shared helpers for the Leaving Cert labs: tab routing, a numeric answer trainer and a multiple-choice trainer.
   Needs assets/site.js first (window.TECH). */
(function(T){
var L=T.lab={};
L.$=function(i){return document.getElementById(i)};
L.rnd=function(x,n){var p=Math.pow(10,n==null?2:n);return Math.round(x*p)/p};
L.ri=function(a,b){return a+Math.floor(Math.random()*(b-a+1))};
/* tabs: nav.tabs a[href=#id] + section.view#id. init: {id: fn} run once when a tab is first opened; every: fn(id) on each show */
L.tabs=function(init,every){var ids=[].map.call(document.querySelectorAll("section.view"),function(s){return s.id}),done={};
 function route(){var id=location.hash.slice(1).split("-")[0];if(ids.indexOf(id)<0)id=ids[0];
  ids.forEach(function(v){L.$(v).classList.toggle("on",v===id)});
  [].forEach.call(document.querySelectorAll("nav.tabs a"),function(a){a.setAttribute("aria-current",a.getAttribute("href")==="#"+id?"page":"false")});
  if(!done[id]){done[id]=1;if(init&&init[id])init[id]()}if(every)every(id)}
 window.addEventListener("hashchange",route);route()};
/* numeric trainer. box = element; gen() -> {q, a (number), u (unit), m (method HTML), tol (fraction, default .02), topic}. rec = game id */
L.trainer=function(box,gen,rec,opt){opt=opt||{};var st={n:0,s:0,k:0,q:null};
 box.innerHTML='<div class="gamebar"><div class="hud"><span>Done <b data-n>0</b></span><span>Right <b data-s>0</b></span><span>Streak <b data-k>0</b></span></div></div>'+
 '<div class="stage" style="text-align:left"><div data-fig></div><p class="qtitle" data-q style="font-size:1.05rem"></p><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><input class="fld" data-a inputmode="decimal" style="max-width:170px" aria-label="Your answer"><b data-u></b><button class="btn cta" data-go>Check</button><button class="btn" data-show>Show me</button></div><div class="method" data-m hidden></div><button class="btn" data-next hidden>Next question →</button></div>'+
 '<p class="tag">'+(opt.note||"Answers within 2% are accepted. In the exam: formula, numbers in, answer with its unit.")+'</p>';
 var g=function(k){return box.querySelector("[data-"+k+"]")};
 function nw(){st.q=gen();g("fig").innerHTML=st.q.fig||"";g("q").innerHTML=(st.q.topic?'<span class="tag">'+st.q.topic+'</span><br>':"")+st.q.q;g("u").innerHTML=st.q.u||"";g("a").value="";g("m").hidden=true;g("next").hidden=true;g("go").disabled=false;if(opt.focus!==false&&box.offsetParent)g("a").focus({preventScroll:true})}
 function sh(ok){g("m").hidden=false;g("m").innerHTML=(ok===true?"<b>✔ Correct.</b> ":ok===false?"<b>✘ Not quite.</b> ":"")+st.q.m;g("next").hidden=false;g("go").disabled=true}
 g("go").onclick=function(){var v=parseFloat(String(g("a").value).replace(",",".").replace(/[^0-9.\-eE]/g,""));if(isNaN(v))return;var tol=st.q.tol==null?.02:st.q.tol;var ok=Math.abs(v-st.q.a)<=Math.abs(st.q.a)*tol+1e-9;st.n++;if(ok){st.s++;st.k++}else st.k=0;g("n").textContent=st.n;g("s").textContent=st.s;g("k").textContent=st.k;sh(ok);T.record(rec,{score:st.k,right:st.s,done:st.n})};
 g("a").addEventListener("keydown",function(e){if(e.key==="Enter"&&!g("go").disabled)g("go").onclick()});
 g("show").onclick=function(){st.k=0;g("k").textContent=0;sh(null)};g("next").onclick=nw;nw();return nw};
/* multiple-choice trainer. gen() -> {q, fig, opts:[...], a (index of right), why}. */
L.mcq=function(box,gen,rec){var st={n:0,s:0,k:0,q:null};
 box.innerHTML='<div class="gamebar"><div class="hud"><span>Done <b data-n>0</b></span><span>Right <b data-s>0</b></span><span>Streak <b data-k>0</b></span></div></div><div class="stage" style="text-align:left"><div data-fig></div><p class="qtitle" data-q style="font-size:1.05rem"></p><div data-o></div><p class="fbk" data-f></p><button class="btn" data-next hidden>Next →</button></div>';
 var g=function(k){return box.querySelector("[data-"+k+"]")};
 function nw(){st.q=gen();g("fig").innerHTML=st.q.fig||"";g("q").innerHTML=st.q.q;g("f").innerHTML="";g("next").hidden=true;
  var o=g("o");o.innerHTML="";o.className=st.q.grid?"mcgrid":"";st.q.opts.forEach(function(t,i){var b=document.createElement("button");b.className="opt";b.innerHTML=t;b.onclick=function(){pick(i)};o.appendChild(b)})}
 function pick(i){var bs=g("o").querySelectorAll(".opt");if(bs[0].disabled)return;var ok=i===st.q.a;[].forEach.call(bs,function(b,j){b.disabled=true;if(j===st.q.a)b.classList.add("right");else if(j===i)b.classList.add("wrong")});
  st.n++;if(ok){st.s++;st.k++}else st.k=0;g("n").textContent=st.n;g("s").textContent=st.s;g("k").textContent=st.k;
  g("f").innerHTML=(ok?"✔ Correct. ":"✘ Not quite. ")+(st.q.why||"");g("next").hidden=false;T.record(rec,{score:st.k,right:st.s,done:st.n})}
 g("next").onclick=nw;nw();return nw};
})(window.TECH);
