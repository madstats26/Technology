/* Circuit lab: the interactive board, tools, panels, levels and sandbox. */
(function(){
"use strict";
var E = window.CircuitEngine, Dr = window.CircuitDraw, T = window.TECH, G = Dr.G;
var Lab = window.CircuitLab = {};
var $ = function(id){ return document.getElementById(id); };
var esc = T.esc;

/* ---------- state ---------- */
var S = {
  c:{parts:[], wires:[]}, env:{light:0.7, temp:20}, board:[22,13],
  view:T.ld("tech-lab-view", "real"), tool:"move", sel:null, selW:null,
  flow:T.ld("tech-lab-flow", true), electron:false, sound:false,
  level:null, mode:"levels", hist:[], fut:[], probe:[], pending:null, drag:null,
  zoom:1, pan:[0,0], wpath:null, cur:null, hover:null, goals:[], sticky:{}, answered:{}, b2s:{}, solved:false, dirty:true, paths:[], phase:{}, ang:{}
};
var LEVELS = window.CIRCUIT_LEVELS || [];
var WCOL = ["#1d5fd1","#1f9a3d","#e8a400","#8a3fc7","#e05a8a","#0aa1a1"], wci = 0, WALL = ["#d0231c","#1b1f24","#1d5fd1","#1f9a3d","#e8a400","#8a3fc7","#e05a8a","#f4f4f4"];
var PALETTE_ALL = ["uno","bb","servo","lcd","ultra","neo","battery","cell","switch","ptm","ptb","micro","dpdt","relay","resistor","pot","ldr","therm","led","bulb","buzzer","motor","diode","npn","meter","track"];
var TIPS = {
  battery:"Gives the push (voltage) that drives current round the circuit. The + end is the long plate on the symbol.",
  cell:"One 1.5 V cell. Two or more cells together make a battery.",
  switch:"Tap it to turn it on or off. A switch opens or closes the circuit.",
  ptm:"Push-to-make: the circuit is only complete while you hold it down. Press and hold.",
  ptb:"Push-to-break: the circuit is complete until you press it. Press and hold to break it.",
  micro:"A microswitch: COM connects to NC (normally closed) until the lever is pressed, then COM connects to NO (normally open). Tap to press.",
  dpdt:"Double pole, double throw: two switches that move together. Each middle pin (P) connects to its A pin or its B pin. Tap to flip.",
  relay:"An electromagnet switch. Current in the coil pulls the contacts across: each COM moves from NC to NO.",
  uno:"An Arduino Uno microcontroller. Wire parts to its pins, then write code in the Code panel and press Run. Output pins give 5 V (HIGH) or 0 V (LOW) and can safely supply about 20 mA. GND is 0 V. The 5V pin can power your breadboard.",
  bb:"A breadboard joins parts without soldering. Each column of five holes (a to e, or f to j) is joined inside. The long + and − rails along the top and bottom are joined all the way along. Push a part's legs into holes in different columns.",
  resistor:"Limits the current. Bigger resistance means less current. Choose its value below.",
  pot:"A variable resistor. Drag the knob slider to change the resistance between A and the wiper.",
  ldr:"Light-dependent resistor: high resistance in the dark, low resistance in bright light. Use the light slider.",
  therm:"Thermistor (NTC): its resistance falls as it gets hotter. Use the temperature slider.",
  led:"Lights when current flows from + (long leg) to −. It needs a resistor or it can blow. Safe current: about 5 to 25 mA.",
  bulb:"A 6 V filament bulb. More current means a brighter bulb.",
  buzzer:"Sounds when current flows from + to −. It only works one way round.",
  motor:"Turns electrical energy into movement. Reverse the current and it spins the other way.",
  diode:"Lets current flow one way only: from the anode to the cathode (the end with the band).",
  npn:"A transistor is an electronic switch. A small current into the base (B) lets a bigger current flow from C to E.",
  servo:"A servo motor turns to an angle from 0° to 180° and holds it. Brown to GND, red to 5V, orange (signal) to an Arduino pin. Use the Servo library.",
  lcd:"A 16 by 2 LCD screen with an I2C backpack. Wire GND, VCC to 5V, SDA to A4 and SCL to A5. Use the LiquidCrystal_I2C library to print text.",
  ultra:"Measures distance with sound, like a bat. VCC to 5V, GND to GND, Trig and Echo to two Arduino pins. Use the slider to move the object. Time the echo with pulseIn().",
  neo:"A strip of 8 colour LEDs you can set to any colour. GND, 5V, and DIN to an Arduino pin. Use the Adafruit_NeoPixel library.",
  meter:"A multimeter you wire in, like a real one. Voltmeter (V): connect it across a part, in parallel. Ammeter (A): connect it in series, so the current flows through it. Tap it to switch between V and A.",
  track:"A motor moves the red carriage along a rail. Limit switches at each end are pressed when the carriage reaches them."
};
var NAMES = {}; Object.keys(E.DEFS).forEach(function(k){ NAMES[k] = E.DEFS[k].n; });

/* ---------- history ---------- */
function snap(c){ return JSON.stringify({parts:c.parts.map(function(p){ return {id:p.id,t:p.t,x:p.x,y:p.y,rot:p.rot,f:p.f,p:p.p,s:p.t === "uno" ? {pins:null} : p.s,lock:p.lock,hide:p.hide,label:p.label}; }), wires:c.wires.map(function(w){ return {id:w.id,a:w.a,b:w.b,c:w.c,lock:w.lock}; })}); }
function load(json){ var o = typeof json === "string" ? JSON.parse(json) : JSON.parse(JSON.stringify(json)); return {parts:o.parts || [], wires:o.wires || []}; }
function commit(){ S.hist.push(snap(S.c)); if(S.hist.length > 60) S.hist.shift(); S.fut = []; }
function keepPins(fn){ var u = uno(), pins = u && u.s.pins, run = u && u.s.run; fn(); var n = uno(); if(n && pins){ n.s.pins = pins; n.s.run = run; } }
function undo(){ if(!S.hist.length) return; keepPins(function(){ S.fut.push(snap(S.c)); S.c = load(S.hist.pop()); }); S.sel = null; changed(); }
function redo(){ if(!S.fut.length) return; keepPins(function(){ S.hist.push(snap(S.c)); S.c = load(S.fut.pop()); }); S.sel = null; changed(); }

/* ---------- geometry helpers ---------- */
function key(q){ return q[0] + "," + q[1]; }
function same(a, b){ return a[0] === b[0] && a[1] === b[1]; }
function onSeg(q, w){ /* is q strictly inside wire w (straight segment)? */
  var a = w.a, b = w.b, cross = (b[0]-a[0])*(q[1]-a[1]) - (b[1]-a[1])*(q[0]-a[0]);
  if(Math.abs(cross) > 1e-9) return false;
  var dot = (q[0]-a[0])*(b[0]-a[0]) + (q[1]-a[1])*(b[1]-a[1]), len = (b[0]-a[0])*(b[0]-a[0]) + (b[1]-a[1])*(b[1]-a[1]);
  return dot > 0 && dot < len;
}
function connPoints(c){ var s = {}; c.parts.forEach(function(p){ E.termPos(p).forEach(function(q){ s[key(q)] = q; }); }); c.wires.forEach(function(w){ s[key(w.a)] = w.a; s[key(w.b)] = w.b; }); return s; }
function termAt(c, q){ for(var i = 0; i < c.parts.length; i++){ var tp = E.termPos(c.parts[i]); for(var j = 0; j < tp.length; j++) if(same(tp[j], q)) return {p:c.parts[i], i:j}; } return null; }
function splitAt(c, q){ /* split any wire that passes through point q */
  c.wires.slice().forEach(function(w){ if(onSeg(q, w)){ var nw = {id:E.newId("w"), a:q.slice(), b:w.b, c:w.c, lock:w.lock}; w.b = q.slice(); c.wires.push(nw); } });
}
function wireColour(a, b){
  var ta = termAt(S.c, a) || termAt(S.c, b);
  if(ta && (ta.p.t === "battery" || ta.p.t === "cell")) return ta.i === 0 ? "#d0231c" : "#1b1f24";
  return WCOL[(wci++) % WCOL.length];
}
var forceCol = null;
function addWire(a, b, viaCorner, direct){
  if(same(a, b)) return false;
  var pts = [a];
  if(!direct && a[0] !== b[0] && a[1] !== b[1]) pts.push(viaCorner || [b[0], a[1]]);
  pts.push(b);
  var col = forceCol || wireColour(a, b), cp = connPoints(S.c), made = 0;
  for(var i = 0; i < pts.length - 1; i++){
    var s = pts[i], e = pts[i+1];
    /* split the new segment at existing connection points that lie on it */
    var cuts = [s];
    var holes = {}; S.c.parts.forEach(function(p){ if(E.DEFS[p.t].bb) E.termPos(p).forEach(function(q){ holes[key(q)] = 1; }); });
    S.c.parts.forEach(function(p){ if(!E.DEFS[p.t].bb) E.termPos(p).forEach(function(q){ delete holes[key(q)]; }); });
    S.c.wires.forEach(function(w){ delete holes[key(w.a)]; delete holes[key(w.b)]; });
    Object.keys(cp).forEach(function(k){ var q = cp[k]; if(!holes[k] && onSeg(q, {a:s, b:e})) cuts.push(q); });
    cuts.sort(function(p1, p2){ return Math.hypot(p1[0]-s[0], p1[1]-s[1]) - Math.hypot(p2[0]-s[0], p2[1]-s[1]); });
    cuts.push(e);
    for(var j = 0; j < cuts.length - 1; j++){
      var x = cuts[j], y = cuts[j+1];
      if(same(x, y)) continue;
      if(S.c.wires.some(function(w){ return (same(w.a, x) && same(w.b, y)) || (same(w.a, y) && same(w.b, x)); })) continue;
      splitAt(S.c, x); splitAt(S.c, y);
      S.c.wires.push({id:E.newId("w"), a:x.slice(), b:y.slice(), c:col}); made++;
    }
  }
  return made > 0;
}
function allTerms(){ var o = []; S.c.parts.forEach(function(p){ E.termPos(p).forEach(function(q){ o.push(q); }); }); return o; }
function crosses(a, b, terms){ return terms.some(function(q){ return onSeg(q, {a:a, b:b}); }); }
function corner(a, b){
  if(a[0] === b[0] || a[1] === b[1]) return null;
  var c1 = [b[0], a[1]], c2 = [a[0], b[1]], t = allTerms();
  if(!crosses(a, c1, t) && !crosses(c1, b, t)) return c1;
  if(!crosses(a, c2, t) && !crosses(c2, b, t)) return c2;
  return c1;
}
function routePath(pts){
  var out = [pts[0].slice()];
  for(var i = 1; i < pts.length; i++){ var a = out[out.length - 1], b = pts[i]; if(same(a, b)) continue; var c = corner(a, b); if(c) out.push(c); out.push(b.slice()); }
  return out;
}
function onAnyWire(q){ return S.c.wires.some(function(w){ return onSeg(q, w); }); }
function addPathWire(pts){
  var full = routePath(pts); if(full.length < 2) return false;
  var col = wireColour(full[0], full[full.length - 1]), made = 0;
  splitAt(S.c, full[0]); splitAt(S.c, full[full.length - 1]);
  for(var i = 0; i < full.length - 1; i++){
    var x = full[i], y = full[i+1]; if(same(x, y)) continue;
    if(S.c.wires.some(function(w){ return (same(w.a, x) && same(w.b, y)) || (same(w.a, y) && same(w.b, x)); })) continue;
    S.c.wires.push({id:E.newId("w"), a:x.slice(), b:y.slice(), c:col}); made++;
  }
  return made > 0;
}
function finishPath(end){
  var pts = S.wpath; S.wpath = null; if(end) pts = pts.concat([end]);
  if(pts && pts.length >= 2){ commit(); if(addPathWire(pts)) changed(); else S.hist.pop(); }
  S.dirty = true; updatePanels();
}
/* the run of wire segments joined only by plain bends (no parts, no branches) */
function wireRun(w){
  var use = E.terminalUse(S.c), run = [w], seen = {}; seen[w.id] = 1;
  var stack = [w.a, w.b];
  while(stack.length){
    var q = stack.pop(), k = key(q); if(use[k] !== 2 || termAt(S.c, q)) continue;
    S.c.wires.forEach(function(x){ if(!seen[x.id] && (same(x.a, q) || same(x.b, q))){ seen[x.id] = 1; run.push(x); stack.push(same(x.a, q) ? x.b : x.a); } });
  }
  return run;
}
function cleanWires(c){
  /* remove zero-length wires and duplicates */
  var seen = {};
  c.wires = c.wires.filter(function(w){ if(same(w.a, w.b)) return false; var k = [key(w.a), key(w.b)].sort().join("|"); if(seen[k]) return false; seen[k] = 1; return true; });
}

/* ---------- building circuits from level data ---------- */
Lab.build = function(spec){
  var c = {parts:[], wires:[]};
  (spec.parts || []).forEach(function(a){ var p = E.make(a[0], a[1], a[2], a[3] || 0, a[4] || {}, a[5] || {}); if(a[6]) p.id = a[6]; c.parts.push(p); });
  var save = S.c; S.c = c;
  (spec.wires || []).forEach(function(line){ if(line.d){ addWire(line.d[0], line.d[1], null, true); return; } forceCol = wireColour(line[0], line[line.length - 1]); for(var i = 0; i < line.length - 1; i++) addWire(line[i], line[i+1], null); forceCol = null; });
  if(spec.lockWires) c.wires.forEach(function(w){ w.lock = true; });
  S.c = save;
  return c;
};

/* ---------- solving and rendering ---------- */
function solve(){ solveAll(); S.solved = true; S.needSolve = false; buildPaths(); }
/* PWM pins switch on and off very fast. Solve with them on and off, then average what the parts see. */
function solveAll(){
  var uno = E.of(S.c, "uno")[0], duty = null;
  if(uno && uno.s.pins) uno.s.pins.forEach(function(st){ if(st && st.m === 1 && st.pwm !== null && st.pwm !== undefined && st.pwm > 0 && st.pwm < 255) duty = (duty === null ? 0 : duty) + st.pwm / 255; });
  if(duty === null){ E.pwmPhase = undefined; E.solve(S.c, S.env); return; }
  var n = uno.s.pins.filter(function(st){ return st && st.m === 1 && st.pwm > 0 && st.pwm < 255; }).length; duty /= n;
  E.pwmPhase = 1; E.solve(S.c, S.env);
  var hi = S.c.parts.map(function(p){ return JSON.parse(JSON.stringify(p.r || {})); }), hw = S.c.wires.map(function(w){ return w._i || 0; });
  E.pwmPhase = 0; E.solve(S.c, S.env); E.pwmPhase = undefined;
  S.c.parts.forEach(function(p, i){ var h = hi[i], r = p.r || {}; ["i","v","b","p","speed","ic","ib","im"].forEach(function(k){ if(typeof h[k] === "number") r[k] = h[k] * duty + (r[k] || 0) * (1 - duty); });
    if(p.t === "led") r.on = !p.s.blown && r.i > 0.0015; if(p.t === "buzzer") r.on = !!h.on; if(p.t === "motor") r.on = r.speed !== 0; if(p.t === "bulb") r.on = r.b > 0.04; });
  S.c.wires.forEach(function(w, i){ w._i = hw[i] * duty + (w._i || 0) * (1 - duty); });
}
function changed(noHistory){ cleanWires(S.c); solve(); S.dirty = true; updatePanels(); checkGoals(); saveSandbox(); }
function buildPaths(){
  var out = [];
  S.c.wires.forEach(function(w){ if(Math.abs(w._i || 0) > 0.0005) out.push({id:w.id, a:w.a, b:w.b, i:w._i}); });
  S.c.parts.forEach(function(p){ Dr.paths(p).forEach(function(q, k){ out.push({id:p.id + "-" + k, a:[q[0], q[1]], b:[q[2], q[3]], i:q[4]}); }); });
  S.paths = out;
}
function vb(){
  var w = S.board[0], h = S.board[1], W = (w + 1) * G / S.zoom, H = (h + 1) * G / S.zoom;
  var cx = (w * G) / 2 + S.pan[0], cy = (h * G) / 2 + S.pan[1];
  return [cx - W/2, cy - H/2, W, H];
}
function renderBoard(svg, view){
  var c = S.c, v = vb(), use = E.terminalUse(c), h = '';
  svg.setAttribute("viewBox", v.join(" "));
  h += Dr.defs();
  h += '<rect x="'+(-G/2)+'" y="'+(-G/2)+'" width="'+((S.board[0]+1)*G)+'" height="'+((S.board[1]+1)*G)+'" class="board '+view+'"/>';
  h += '<rect x="'+(-G/2)+'" y="'+(-G/2)+'" width="'+((S.board[0]+1)*G)+'" height="'+((S.board[1]+1)*G)+'" fill="url(#gDots)" pointer-events="none"/>';
  /* breadboards go under the wires */
  c.parts.forEach(function(p){ if(!E.DEFS[p.t].bb) return; var b = Dr.box[p.t];
    h += '<g data-part="'+p.id+'" transform="translate('+(p.x*G)+','+(p.y*G)+')" class="pt pt-bb'+(S.sel===p.id?" psel":"")+(p.lock?" plock":"")+'"><rect class="hit" x="'+(-b[0]*G)+'" y="'+(-b[1]*G)+'" width="'+(2*b[0]*G)+'" height="'+(2*b[1]*G)+'" rx="6"/>'+Dr.part(p, view)+(S.sel===p.id?'<rect class="selbox" x="'+(-b[0]*G-4)+'" y="'+(-b[1]*G-4)+'" width="'+(2*b[0]*G+8)+'" height="'+(2*b[1]*G+8)+'" rx="8"/>':'')+'</g>'; });
  /* wires */
  h += '<g class="wires">';
  c.wires.forEach(function(w){
    var x1 = w.a[0]*G, y1 = w.a[1]*G, x2 = w.b[0]*G, y2 = w.b[1]*G, sel = S.selW === w.id;
    if(view === "real") h += '<g data-wire="'+w.id+'"><line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="wo'+(sel?" wsel":"")+'"/><line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="wi" stroke="'+(w.c||"#1d5fd1")+'"/><line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="whit"/></g>';
    else h += '<g data-wire="'+w.id+'"><line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="sw'+(sel?" wsel":"")+'"/><line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="whit"/></g>';
  });
  h += '</g><g class="parts">';
  c.parts.forEach(function(p){ if(E.DEFS[p.t].bb) return;
    var b = Dr.box[p.t] || [1, 0.5], hidden = view === "sch" && p.hide && !S.b2s[p.id];
    var tr = 'translate('+(p.x*G)+','+(p.y*G)+') rotate('+((p.rot||0)*90)+')'+(p.f?' scale(-1,1)':'');
    h += '<g data-part="'+p.id+'" transform="'+tr+'" class="pt pt-'+p.t+(S.sel===p.id?" psel":"")+(p.lock?" plock":"")+'">';
    h += '<rect class="hit" x="'+(-b[0]*G)+'" y="'+(-b[1]*G)+'" width="'+(2*b[0]*G)+'" height="'+(2*b[1]*G)+'" rx="6"/>';
    if(hidden){
      h += sym2leads(p) + '<rect x="-24" y="-20" width="48" height="40" rx="6" class="qbox"/><text y="9" class="qmark" text-anchor="middle">?</text>';
    } else if(view === "sch" && p.hide && S.b2s[p.id]){
      var fake = E.make(S.b2s[p.id], 0, 0, 0, {}, p.s); h += Dr.part(fake, "sch");
    } else h += Dr.part(p, view);
    if(S.sel === p.id) h += '<rect class="selbox" x="'+(-b[0]*G-4)+'" y="'+(-b[1]*G-4)+'" width="'+(2*b[0]*G+8)+'" height="'+(2*b[1]*G+8)+'" rx="8"/>';
    h += '</g>';
  });
  h += '</g><g class="labels">';
  c.parts.forEach(function(p){ if(!(view === "sch" && p.hide)){ h += Dr.label(p, view); if(view === "real" || S.sel === p.id) h += Dr.pins(p); } });
  h += '</g><g class="terms">';
  /* junction dots (schematic) and loose ends (both views) */
  var opt = {}; c.parts.forEach(function(p){ if(E.DEFS[p.t].t.length > 2) E.termPos(p).forEach(function(q){ opt[key(q)] = 1; }); });
  Object.keys(use).forEach(function(k){
    var q = k.split(",").map(Number), n = use[k];
    if(n === 1 && opt[k]) return;
    if(n === 1) h += '<circle cx="'+(q[0]*G)+'" cy="'+(q[1]*G)+'" r="6" class="loose"><title>Not connected</title></circle>';
    else if(n >= 3 && view === "sch") h += '<circle cx="'+(q[0]*G)+'" cy="'+(q[1]*G)+'" r="4.5" class="jdot"/>';
    else if(view === "real") h += '<circle cx="'+(q[0]*G)+'" cy="'+(q[1]*G)+'" r="3.5" class="cdot"/>';
  });
  h += '</g><g class="dots"></g><g class="ui"></g>';
  svg.innerHTML = h;
}
function sym2leads(p){ var d = E.DEFS[p.t]; return d.t.map(function(o){ return '<line x1="'+(o[0]*G)+'" y1="'+(o[1]*G)+'" x2="'+(o[0]*G*0.55)+'" y2="'+(o[1]*G*0.55)+'" class="slead"/>'; }).join(""); }
function render(){
  var sv = views();
  sv.forEach(function(v){ renderBoard(v[0], v[1]); });
  drawUI(); S.dirty = false;
}
function views(){ var out = []; if(S.view !== "sch") out.push([$("svReal"), "real"]); if(S.view !== "real") out.push([$("svSch"), "sch"]); return out; }
function drawUI(){
  views().forEach(function(v){
    var g = v[0].querySelector(".ui"); if(!g) return; var h = '';
    var wp = null;
    if(S.wpath) wp = S.wpath.concat(S.cur ? [S.cur] : []);
    else if(S.drag && S.drag.kind === "wire" && S.drag.cur && S.drag.moved) wp = [S.drag.start, S.drag.cur];
    if(wp){
      var full = routePath(wp);
      h += '<polyline points="'+full.map(function(q){ return q[0]*G + "," + q[1]*G; }).join(" ")+'" class="preview"/>';
      (S.wpath || []).forEach(function(q, i){ h += '<circle cx="'+(q[0]*G)+'" cy="'+(q[1]*G)+'" r="'+(i ? 5 : 9)+'" class="pend"/>'; });
      var e = wp[wp.length - 1]; h += '<circle cx="'+(e[0]*G)+'" cy="'+(e[1]*G)+'" r="7" class="pend"/>';
    }
    if(S.hover && !(S.drag && S.drag.kind === "part")){
      var hq = S.hover.q; h += '<rect x="'+(hq[0]*G-9)+'" y="'+(hq[1]*G-9)+'" width="18" height="18" rx="3" class="hov"/>';
      if(S.hover.t){ var tw = S.hover.t.length * 6.6 + 14; h += '<g transform="translate('+(hq[0]*G+12)+','+(hq[1]*G-30)+')" class="htip"><rect width="'+tw+'" height="20" rx="4"/><text x="7" y="14">'+esc(S.hover.t)+'</text></g>'; }
    }
    S.probe.forEach(function(q, i){ h += '<g transform="translate('+(q[0]*G)+','+(q[1]*G)+')"><circle r="9" class="probe '+(i?"pblack":"pred")+'"/><text y="-13" text-anchor="middle" class="ptxt">'+(i?"COM":"V")+'</text></g>'; });
    g.innerHTML = h;
  });
}

/* ---------- animation: current dots, motors, carriage ---------- */
var last = 0, acc = 0, audio = null, osc = null;
function frame(t){
  var dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
  if(S.ard) runArduino(dt);
  if(Lab.onFrame) Lab.onFrame(dt);
  if(S.needSolve){ solve(); S.dirty = true; checkGoalsSoon(); }
  if(S.solved && S.c.parts.length){
    var ev = E.step(S.c, S.env, dt);
    if(ev.length){ buildPaths(); S.dirty = true; ev.forEach(onEvent); acc = 1; }
  }
  if(S.dirty) render();
  animate(dt);
  acc += dt; if(acc > 0.25){ acc = 0; updateReadings(); }
  if(S.ard && S.level){ S.gacc = (S.gacc || 0) + dt; if(S.gacc > 0.1){ S.gacc = 0; checkGoals(); } }
  requestAnimationFrame(frame);
}
function onEvent(e){
  var p = e[1];
  if(e[0] === "blown"){ T.toast("💥 " + (p.t === "led" ? "The LED blew! Too much current flowed. An LED needs a resistor to limit the current." : "The bulb blew! The voltage was too high for it.")); if(p.t === "led") T.award("led-blown"); updatePanels(); }
  if(e[0] === "limit" || e[0] === "click"){ checkGoalsSoon(); }
}
function animate(dt){
  var sv = views();
  /* motors and carriage */
  S.c.parts.forEach(function(p){
    if(p.t === "motor" || p.t === "track"){
      var sp = p.t === "motor" ? ((p.r && p.r.speed) || 0) : ((p.r && p.r.speed) || 0);
      S.ang[p.id] = ((S.ang[p.id] || 0) + sp * dt * 900) % 360;
      sv.forEach(function(v){ var g = v[0].querySelector('[data-part="'+p.id+'"] [data-rotor]'); if(g) g.setAttribute("transform", (p.t === "track" ? "translate(0,6) " : "") + "rotate(" + S.ang[p.id].toFixed(1) + ")"); });
    }
    if(p.t === "track") sv.forEach(function(v){ var g = v[0].querySelector('[data-part="'+p.id+'"] [data-carr]'); if(g) g.setAttribute("transform", "translate(" + (-190 + 380 * p.s.x).toFixed(1) + ",0)"); });
  });
  /* buzzer sound */
  var buzz = S.sound && S.c.parts.some(function(p){ return p.t === "buzzer" && p.r && p.r.on; });
  sound(buzz);
  /* current dots */
  sv.forEach(function(v){
    var g = v[0].querySelector(".dots"); if(!g) return;
    if(!S.flow){ if(g.childNodes.length) g.innerHTML = ""; return; }
    var need = [], dir = S.electron ? -1 : 1;
    S.paths.forEach(function(pth){
      var I = pth.i, sp = Math.min(170, 55 * Math.log10(1 + Math.abs(I) / 0.0005)) * (I > 0 ? 1 : -1) * dir;
      S.phase[pth.id] = ((S.phase[pth.id] || 0) + sp * dt);
      var x1 = pth.a[0]*G, y1 = pth.a[1]*G, x2 = pth.b[0]*G, y2 = pth.b[1]*G, L = Math.hypot(x2-x1, y2-y1); if(L < 1) return;
      var gap = 20, off = ((S.phase[pth.id] % gap) + gap) % gap;
      for(var d = off; d < L; d += gap) need.push([x1 + (x2-x1)*d/L, y1 + (y2-y1)*d/L]);
    });
    var kids = g.childNodes;
    while(kids.length < need.length){ var c = document.createElementNS("http://www.w3.org/2000/svg", "circle"); c.setAttribute("r", "3.6"); c.setAttribute("class", "edot" + (S.electron ? " electron" : "")); g.appendChild(c); }
    while(kids.length > need.length) g.removeChild(g.lastChild);
    for(var i = 0; i < need.length; i++){ kids[i].setAttribute("cx", need[i][0].toFixed(1)); kids[i].setAttribute("cy", need[i][1].toFixed(1)); kids[i].setAttribute("class", "edot" + (S.electron ? " electron" : "")); }
  });
}
function sound(on){
  try{
    if(on && !osc){ audio = audio || new (window.AudioContext || window.webkitAudioContext)(); osc = audio.createOscillator(); var g = audio.createGain(); g.gain.value = 0.035; osc.type = "square"; osc.frequency.value = 2300; osc.connect(g); g.connect(audio.destination); osc.start(); }
    else if(!on && osc){ osc.stop(); osc = null; }
  }catch(e){}
}

/* ---------- Arduino: hardware bridge, run/stop, code panel ---------- */
var AS = window.ArduinoSim, P2T = E.UNO_PIN2T;
function uno(){ return E.of(S.c, "uno")[0] || null; }
function pinState(k){ var u = uno(); if(!u) return null; if(!u.s.pins){ u.s.pins = []; for(var i = 0; i < 20; i++) u.s.pins.push({m:0, v:0, pwm:null}); } return u.s.pins[k]; }
function pinVolts(k){ var u = uno(); if(!u) return 0; if(S.needSolve) solve(); var v = S.c._v || [], n = u._n || []; return (v[n[P2T[k]]] || 0) - (v[n[0]] || 0); }
function setPin(k, st){ var cur = pinState(k); if(!cur) return; var ch = cur.m !== st.m || cur.v !== st.v || cur.pwm !== st.pwm; cur.m = st.m; cur.v = st.v; cur.pwm = st.pwm; if(st.tone !== undefined) cur.tone = st.tone; if(ch){ S.needSolve = true; S.dirty = true; } }
var HW = {
  pinMode:function(k, m){ var c = pinState(k); if(!c) return; setPin(k, {m:m === 1 ? 1 : m === 2 ? 2 : 0, v:m === 1 ? 0 : 0, pwm:null}); },
  digitalWrite:function(k, v, line, quiet){
    var c = pinState(k); if(!c) return;
    if(c.m !== 1){
      if(!quiet && S.ard) S.ard.warn("pm" + k, "Pin " + k + " hasn't been set as an OUTPUT, so digitalWrite only switches its weak pull-up on or off (a dim LED is the clue). Add pinMode(" + k + ", OUTPUT); to setup().");
      setPin(k, {m:v ? 2 : 0, v:0, pwm:null}); return;
    }
    setPin(k, {m:1, v:v, pwm:null, tone:0});
  },
  digitalRead:function(k){ var c = pinState(k); if(!c) return 0; if(c.m === 1 && c.pwm === null) return c.v; return pinVolts(k) > 2.5 ? 1 : 0; },
  analogRead:function(k){ var v = pinVolts(k); return Math.max(0, Math.min(1023, Math.round(v / 5 * 1023))); },
  analogWrite:function(k, val){ var c = pinState(k); if(!c) return; if(c.m !== 1 && S.ard) S.ard.warn("pmw" + k, "Tip: set pin " + k + " as an OUTPUT with pinMode before using analogWrite."); setPin(k, {m:1, v:val > 0 ? 1 : 0, pwm:val === 0 || val === 255 ? null : val, tone:0}); if(val === 255) pinState(k).v = 1; },
  tone:function(k, f, dur){ setPin(k, {m:1, v:1, pwm:128, tone:f}); pinState(k).toneEnd = dur ? S.ard.t + dur : 0; },
  noTone:function(k){ setPin(k, {m:1, v:0, pwm:null, tone:0}); },
  pulseIn:function(k, level, timeout){ var f = Lab.pulseIn; return f ? f(k, level, timeout) : 0; },
  serial:function(t){ serialOut(t); },
  notice:function(t){ serialOut("⚠ " + t + "\n", "note"); },
  now:function(){ return S.ard ? S.ard.t : 0; }
};
Lab.HW = HW; Lab.pinVolts = pinVolts; Lab.pinState = pinState;
var serialBuf = [], serialDirty = false;
function serialOut(text, cls){
  cls = cls || ""; var parts = text.split("\n");
  parts.forEach(function(part, i){
    var last = serialBuf[serialBuf.length - 1];
    if(!last){ last = {t:"", c:cls}; serialBuf.push(last); }
    if(part){ if(last.c !== cls){ if(last.t === ""){ last.c = cls; } else { last = {t:"", c:cls}; serialBuf.push(last); } } last.t += part; }
    if(i < parts.length - 1) serialBuf.push({t:"", c:""});
  });
  if(serialBuf.length > 400) serialBuf.splice(0, serialBuf.length - 400);
  serialDirty = true;
}
function renderSerial(){
  if(!serialDirty) return; serialDirty = false; var el = $("lserial"); if(!el) return;
  var atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 8;
  var lines = serialBuf.length && serialBuf[serialBuf.length - 1].t === "" ? serialBuf.slice(0, -1) : serialBuf;
  el.innerHTML = lines.map(function(l){ return '<div' + (l.c ? ' class="' + l.c + '"' : '') + '>' + (esc(l.t) || "&nbsp;") + '</div>'; }).join("");
  if(atEnd) el.scrollTop = el.scrollHeight;
}
function runArduino(dt){
  var u = uno();
  if(!u){ stopArduino("The Arduino was removed, so the program stopped."); return; }
  var ok = S.ard.advance(dt * 1000);
  /* tones with a set length */
  (u.s.pins || []).forEach(function(st, k){ if(st && st.toneEnd && S.ard.t >= st.toneEnd){ st.toneEnd = 0; HW.noTone(k); } });
  if(!ok){
    if(S.ard.error){ showCodeError(S.ard.error); serialOut("✖ " + S.ard.error.toString() + "\n", "err"); }
    stopArduino(null, true);
  }
  /* pin overload warnings */
  if(u.r && u.r.over && u.r.over.length) u.r.over.forEach(function(k){ S.ard && S.ard.warn("over" + k, "Pin " + k + " is giving " + Math.round(Math.abs(u.r.pinI[k]) * 1000) + " mA. An Arduino pin can safely supply about 20 mA (40 mA at most). Add a resistor, or use a transistor for bigger loads."); });
  if(u.r && u.r.short5 && S.ard) S.ard.warn("short5", "The 5V pin is shorted to GND! On a real board this could damage the USB port or the Arduino.");
  renderSerial();
}
function runCode(){
  var u = uno();
  if(!u){ T.toast("Add an Arduino Uno from the parts box first."); return; }
  var src = Lab.code.get(); hideCodeError();
  var prog;
  try { prog = AS.compile(src); } catch(e){ if(e instanceof AS.CErr){ showCodeError(e); T.toast("Fix the error in your code first."); return; } throw e; }
  stopArduino(null, true, true);
  serialBuf = []; serialDirty = true;
  u.s.pins = null; pinState(0); u.s.run = true;
  S.ard = new AS.Runner(prog, HW); S.ard.start(); S.ardEvents = {};
  S.needSolve = true; S.dirty = true; syncRun(); checkGoalsSoon();
  if(Lab.onRun) Lab.onRun();
}
function stopArduino(msg, keepErr, silent){
  var u = uno();
  if(u){ u.s.pins = null; u.s.run = false; }
  var was = !!S.ard; S.ard = null; S.needSolve = true; S.dirty = true; syncRun(); if(Lab.onStop) Lab.onStop();
  if(msg) T.toast(msg);
  if(was && !silent) renderSerial();
}
function syncRun(){
  var r = $("lrun"), st = $("lstop"), lab = $("lstat"); if(!r) return;
  r.textContent = S.ard ? "↻ Restart" : "▶ Run"; st.disabled = !S.ard;
  if(lab) lab.textContent = S.ard ? "Running" : "Stopped"; if(lab) lab.className = "rstat " + (S.ard ? "on" : "");
}
Lab.runCode = runCode; Lab.stopArduino = stopArduino;
Lab.serialText = function(){ return serialBuf.map(function(l){ return l.t; }).join("\n"); };

/* ---- code editor (text) ---- */
var STARTER = "// Blink: flash the LED on pin 13\n\nvoid setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);  // LED on\n  delay(1000);             // wait 1 second\n  digitalWrite(13, LOW);   // LED off\n  delay(1000);\n}\n";
Lab.code = {
  key:function(){ return S.level ? "tech-lab-code-" + S.level.id : "tech-lab-code"; },
  get:function(){ return Lab.code.mode() === "blocks" && Lab.blocks ? Lab.blocks.code() : $("ltext").value; },
  mode:function(){ return $("lcode").getAttribute("data-mode") || "text"; },
  load:function(){ var saved = T.ld(Lab.code.key(), null); $("ltext").value = saved && saved.text !== undefined ? saved.text : (S.level && S.level.code) || STARTER; gutter(); if(Lab.blocks) Lab.blocks.load(saved && saved.blocks, saved ? saved.mode : (S.level && S.level.codeMode) || "blocks"); else setMode(saved && saved.mode === "text" ? "text" : "text"); },
  save:function(){ T.sv(Lab.code.key(), {text:$("ltext").value, blocks:Lab.blocks ? Lab.blocks.save() : null, mode:Lab.code.mode()}); }
};
function setMode(m){
  $("lcode").setAttribute("data-mode", m);
  [].forEach.call(document.querySelectorAll("#lcmode [data-m]"), function(b){ b.setAttribute("aria-pressed", b.dataset.m === m); });
  $("lblocks").hidden = m !== "blocks"; $("ltextwrap").hidden = m !== "text"; if(m === "text") gutter();
  if(m === "blocks" && Lab.blocks) Lab.blocks.resize();
}
Lab.setMode = setMode;
/* syntax colours for the text editor */
var KW = /^(if|else|for|while|do|switch|case|default|break|continue|return|const|static|volatile|true|false|unsigned|signed)$/, TY = /^(void|int|long|short|float|double|bool|boolean|byte|char|word|String|uint8_t|int8_t|uint16_t|int16_t|uint32_t|int32_t|size_t|Servo|LiquidCrystal_I2C|Adafruit_NeoPixel|NewPing)$/,
  FN = /^(setup|loop|pinMode|digitalWrite|digitalRead|analogRead|analogWrite|delay|delayMicroseconds|millis|micros|tone|noTone|pulseIn|map|constrain|min|max|abs|sqrt|pow|random|randomSeed|Serial)$/, CN = /^(HIGH|LOW|INPUT|OUTPUT|INPUT_PULLUP|LED_BUILTIN|A[0-5]|PI|DEC|HEX|BIN|OCT|NEO_GRB|NEO_RGB|NEO_KHZ800)$/;
function hlCode(src){
  var out = "", re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(^[ \t]*#[^\n]*)|(\b\d+\.?\d*(?:[eE][+-]?\d+)?[uUlLfF]*\b|\b0[xX][0-9a-fA-F]+\b)|([A-Za-z_]\w*)/gm, last = 0, m;
  while((m = re.exec(src))){
    out += esc(src.slice(last, m.index)); last = re.lastIndex; var t = esc(m[0]), c = "";
    if(m[1]) c = "hm"; else if(m[2]) c = "hs"; else if(m[3]) c = "hp"; else if(m[4]) c = "hn";
    else if(m[5]) c = KW.test(m[5]) ? "hk" : TY.test(m[5]) ? "ht" : FN.test(m[5]) ? "hf" : CN.test(m[5]) ? "hc" : "";
    out += c ? '<span class="' + c + '">' + t + '</span>' : t;
  }
  return out + esc(src.slice(last)) + "\n";
}
function hlSync(){ var ta = $("ltext"), pre = $("lhl"); if(!pre) return; pre.innerHTML = hlCode(ta.value); pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; }
function gutter(){ hlSync(); var n = $("ltext").value.split("\n").length, h = ""; for(var i = 1; i <= n; i++) h += '<div' + (codeErrLine === i ? ' class="eline"' : '') + '>' + i + '</div>'; $("lgut").innerHTML = h; $("lgut").scrollTop = $("ltext").scrollTop; }
var codeErrLine = 0;
function showCodeError(e){
  codeErrLine = e.line; var box = $("lerr"); box.hidden = false;
  box.innerHTML = '<b>⚠ Line ' + e.line + ':</b> ' + esc(e.message) + (Lab.code.mode() === "blocks" ? ' <button class="btn small" id="lerrtext">Show the code</button>' : '');
  if($("lerrtext")) $("lerrtext").onclick = function(){ $("ltext").value = Lab.code.get(); setMode("text"); gutter(); };
  gutter();
  if(Lab.code.mode() === "text"){ var ta = $("ltext"), lines = ta.value.split("\n"), pos = 0; for(var i = 0; i < e.line - 1 && i < lines.length; i++) pos += lines[i].length + 1; ta.focus(); ta.setSelectionRange(pos, pos + (lines[e.line - 1] || "").length); ta.scrollTop = Math.max(0, (e.line - 4) * 20); }
}
function hideCodeError(){ codeErrLine = 0; $("lerr").hidden = true; gutter(); }
function openCode(on){
  document.body.classList.toggle("codeopen", on); $("lcodebtn").setAttribute("aria-pressed", on); $("lcode").hidden = !on;
  T.sv("tech-lab-codeopen", on); S.dirty = true;
  if(on){ setMode(Lab.code.mode()); if(Lab.blocks) setTimeout(Lab.blocks.resize, 30); }
}
Lab.openCode = openCode;
function initCode(){
  var ta = $("ltext");
  ta.addEventListener("input", function(){ hideCodeError(); gutter(); clearTimeout(ta._s); ta._s = setTimeout(Lab.code.save, 400); });
  ta.addEventListener("scroll", function(){ $("lgut").scrollTop = ta.scrollTop; var pre = $("lhl"); pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; });
  ta.addEventListener("keydown", function(e){
    if(e.key === "Tab"){ e.preventDefault(); var a = ta.selectionStart; ta.setRangeText("  ", a, ta.selectionEnd, "end"); gutter(); }
    else if(e.key === "Enter"){ var p = ta.selectionStart, lineStart = ta.value.lastIndexOf("\n", p - 1) + 1, ind = ta.value.slice(lineStart, p).match(/^\s*/)[0]; if(/\{\s*$/.test(ta.value.slice(lineStart, p))) ind += "  "; e.preventDefault(); ta.setRangeText("\n" + ind, p, ta.selectionEnd, "end"); gutter(); }
    else if((e.ctrlKey || e.metaKey) && e.key === "Enter"){ e.preventDefault(); runCode(); }
  });
  $("lrun").onclick = runCode; $("lstop").onclick = function(){ stopArduino(); };
  $("lcodebtn").onclick = function(){ openCode(!document.body.classList.contains("codeopen")); };
  $("lsclear").onclick = function(){ serialBuf = []; serialDirty = true; renderSerial(); };
  [].forEach.call(document.querySelectorAll("#lcmode [data-m]"), function(b){ b.onclick = function(){
    var m = b.dataset.m; if(m === Lab.code.mode()) return;
    if(m === "text" && Lab.blocks){ $("ltext").value = Lab.blocks.code(); Lab.blocks.dirtyText = false; gutter(); }
    if(m === "blocks" && Lab.blocks && Lab.blocks.dirtyText && !confirm("Switch to blocks? Changes you typed in the text code will be replaced by the blocks.")) return;
    setMode(m); Lab.code.save();
  }; });
  syncRun();
}
Lab.initCode = initCode;

/* ---------- pointer handling ---------- */
function toGrid(svg, ev){
  var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
  var m = svg.getScreenCTM().inverse(), q = pt.matrixTransform(m);
  return [q.x / G, q.y / G];
}
function partById(id){ for(var i = 0; i < S.c.parts.length; i++) if(S.c.parts[i].id === id) return S.c.parts[i]; return null; }
function wireById(id){ for(var i = 0; i < S.c.wires.length; i++) if(S.c.wires[i].id === id) return S.c.wires[i]; return null; }
function attach(svg){
  svg.addEventListener("pointerdown", function(ev){ down(svg, ev); });
  svg.addEventListener("pointermove", function(ev){ move(svg, ev); });
  svg.addEventListener("pointerup", function(ev){ up(svg, ev); });
  svg.addEventListener("pointercancel", function(ev){ up(svg, ev, true); });
  svg.addEventListener("wheel", function(ev){ ev.preventDefault(); var f = Math.exp(-ev.deltaY * (ev.ctrlKey ? 0.01 : 0.0015)); zoomAt(svg, ev, f); }, {passive:false});
  svg.addEventListener("pointerleave", function(){ if(S.hover){ S.hover = null; drawUI(); } });
  svg.addEventListener("contextmenu", function(ev){ ev.preventDefault(); if(S.wpath){ S.wpath = null; drawUI(); updatePanels(); } });
  svg.addEventListener("dblclick", function(ev){ if(S.wpath && S.wpath.length >= 2) finishPath(); });
}
function down(svg, ev){
  if(ev.button === 1){ svg.setPointerCapture(ev.pointerId); S.drag = {kind:"pan", sx:ev.clientX, sy:ev.clientY, px:S.pan[0], py:S.pan[1], svg:svg}; ev.preventDefault(); return; }
  if(ev.button > 0) return;
  var g = toGrid(svg, ev), q = [Math.round(g[0]), Math.round(g[1])], near = Math.hypot(g[0]-q[0], g[1]-q[1]) < 0.45;
  var tPart = ev.target.closest && ev.target.closest("[data-part]"), tWire = ev.target.closest && ev.target.closest("[data-wire]");
  var p = tPart ? partById(tPart.getAttribute("data-part")) : null, w = tWire ? wireById(tWire.getAttribute("data-wire")) : null;
  var cp = connPoints(S.c), isConn = near && cp[key(q)], isTerm = near && termAt(S.c, q);
  svg.setPointerCapture(ev.pointerId);
  if(p && svg.id === "svSch" && S.level && S.level.kind === "b2s" && p.hide && !S.b2s[p.id]){ S.sel = p.id; chooser(p); S.dirty = true; return; }
  if(S.tool === "del"){
    if(p && !p.lock){ commit(); S.c.parts = S.c.parts.filter(function(x){ return x !== p; }); if(S.sel === p.id) S.sel = null; changed(); }
    else if(w && !w.lock){ commit(); S.c.wires = S.c.wires.filter(function(x){ return x !== w; }); changed(); }
    else if(p && p.lock) T.toast("That part is fixed in this level.");
    return;
  }
  if(S.tool === "meter"){
    if(p && !near){ S.sel = p.id; S.probe = []; updatePanels(); S.dirty = true; return; }
    S.probe.push(q); if(S.probe.length > 2) S.probe = [q]; S.dirty = true; updatePanels(); return;
  }
  if(S.wpath){
    var last = S.wpath[S.wpath.length - 1];
    if(same(q, last)){ if(S.wpath.length >= 2) finishPath(); return; }
    if(isConn || isTerm || onAnyWire(q)){ finishPath(q); return; }
    S.wpath.push(q); S.dirty = true; updatePanels(); return;
  }
  if(S.tool === "wire" || ((isConn || isTerm) && S.tool === "move")){
    if(isConn && !isTerm && S.tool === "move"){ S.drag = {kind:"pointmaybe", start:q, cur:q, moved:false, snap:snap(S.c)}; return; }
    S.drag = {kind:"wire", start:q, cur:q, moved:false}; S.dirty = true; return;
  }
  if(p){
    S.drag = {kind:"part", p:p, start:g, ox:p.x, oy:p.y, moved:false, snap:snap(S.c)};
    var use = E.DEFS[p.t].use;
    if(use === "push"){ p.s.pressed = true; changed(); }
    return;
  }
  if(w){ S.selW = w.id; S.sel = null; updatePanels(); S.dirty = true; return; }
  S.sel = null; S.selW = null; updatePanels(); S.dirty = true;
  S.drag = {kind:"pan", sx:ev.clientX, sy:ev.clientY, px:S.pan[0], py:S.pan[1], svg:svg};
}
function move(svg, ev){
  var d = S.drag, g = toGrid(svg, ev), q = [Math.round(g[0]), Math.round(g[1])];
  if(!d || d.kind === "wire"){
    var near = Math.hypot(g[0]-q[0], g[1]-q[1]) < 0.45, hv = null;
    if(near){ var ta = termAt(S.c, q); if(ta){ var nm = E.DEFS[ta.p.t].tn[ta.i]; hv = {q:q, t:NAMES[ta.p.t] + (nm ? ": " + nm : "")}; } else if(connPoints(S.c)[key(q)]) hv = {q:q, t:"Wire joint"}; else if(S.wpath || S.tool === "wire") hv = {q:q, t:""}; }
    var changedHover = JSON.stringify(hv) !== JSON.stringify(S.hover), changedCur = !S.cur || !same(q, S.cur);
    S.hover = hv; S.cur = q;
    if(!d){ if(changedHover || (S.wpath && changedCur)) drawUI(); return; }
  }
  if(d.kind === "pointmaybe"){ if(same(q, d.cur)) return; d.kind = "point"; }
  if(d.kind === "wire"){ if(!same(q, d.cur)){ d.cur = q; d.moved = true; S.dirty = true; } }
  else if(d.kind === "point"){
    if(!same(q, d.cur)){ var from = d.cur; S.c.wires.forEach(function(w){ if(!w.lock){ if(same(w.a, from)) w.a = q.slice(); if(same(w.b, from)) w.b = q.slice(); } }); d.cur = q; d.moved = true; solve(); S.dirty = true; }
  }
  else if(d.kind === "part"){
    var dx = g[0] - d.start[0], dy = g[1] - d.start[1];
    if(!d.moved && Math.hypot(dx, dy) < 0.35) return;
    if(d.p.lock){ return; }
    if(!d.moved){ d.moved = true; if(E.DEFS[d.p.t].use === "push"){ d.p.s.pressed = false; } d.oldT = E.termPos(d.p);
      if(E.DEFS[d.p.t].bb){ var holes = {}; E.termPos(d.p).forEach(function(q){ holes[key(q)] = 1; }); d.riders = S.c.parts.filter(function(o){ return o !== d.p && !E.DEFS[o.t].bb && E.termPos(o).every(function(q){ return holes[key(q)]; }); }); } }
    var nx = Math.round(d.ox + dx), ny = Math.round(d.oy + dy);
    if(nx !== d.p.x || ny !== d.p.y){
      var before = E.termPos(d.p), ddx = nx - d.p.x, ddy = ny - d.p.y; d.p.x = nx; d.p.y = ny; var after = E.termPos(d.p);
      (d.riders || []).forEach(function(o){ o.x += ddx; o.y += ddy; });
      /* wires attached to the part's terminals stretch with it */
      moveEnds(before, after);
      solve(); S.dirty = true;
    }
  }
  else if(d.kind === "pan"){
    var r = d.svg.getBoundingClientRect(), v = vb(), k = v[2] / r.width;
    S.pan = [d.px - (ev.clientX - d.sx) * k, d.py - (ev.clientY - d.sy) * k]; S.dirty = true;
  }
}
function up(svg, ev, cancel){
  var d = S.drag; S.drag = null; if(!d) return;
  if(d.kind === "wire"){
    if(!cancel && d.moved && !same(d.start, d.cur)){ commit(); if(addPathWire([d.start, d.cur])) changed(); else S.hist.pop(); }
    else if(!d.moved && !cancel){ S.wpath = [d.start]; updatePanels(); }
    S.dirty = true;
  } else if(d.kind === "pointmaybe"){
    if(!cancel){ S.wpath = [d.start]; updatePanels(); } S.dirty = true;
  } else if(d.kind === "point"){
    if(d.moved){ S.hist.push(d.snap); S.fut = []; changed(); }
  } else if(d.kind === "part"){
    var p = d.p, use = E.DEFS[p.t].use;
    if(d.moved){ S.hist.push(d.snap); S.fut = []; changed(); }
    else {
      if(use === "push"){ p.s.pressed = false; changed(); }
      else if(use === "toggle" && S.sel === p.id || use === "toggle" && S.tool === "move"){
        if(p.t === "switch") p.s.closed = !p.s.closed; else if(p.t === "dpdt") p.s.pos = 1 - p.s.pos; else if(p.t === "micro") p.s.pressed = !p.s.pressed; else if(p.t === "meter") p.s.mode = p.s.mode === "A" ? "V" : "A";
        changed();
      }
      S.sel = p.id; S.selW = null; updatePanels(); S.dirty = true;
    }
  }
}
function zoomBy(f){ S.zoom = Math.max(0.5, Math.min(4, S.zoom * f)); S.dirty = true; }
function zoomAt(svg, ev, f){
  var r = svg.getBoundingClientRect(), v = vb(), fx = (ev.clientX - r.left) / r.width, fy = (ev.clientY - r.top) / r.height;
  var x = v[0] + fx * v[2], y = v[1] + fy * v[3], z = Math.max(0.5, Math.min(4, S.zoom * f)); if(z === S.zoom) return;
  S.zoom = z; var w = S.board[0], h = S.board[1], W = (w + 1) * G / z, H = (h + 1) * G / z;
  S.pan = [x - fx * W + W/2 - w * G / 2, y - fy * H + H/2 - h * G / 2]; S.dirty = true;
}
/* zoom so the circuit fills the board */
function fitContent(){
  if(!S.c.parts.length){ S.zoom = 1.5; S.pan = [0, 0]; S.dirty = true; return; }
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  S.c.parts.forEach(function(p){ var b = Dr.box[p.t] || [1, 0.5], vert = (p.rot & 1) === 1, bx = vert ? b[1] : b[0], by = vert ? b[0] : b[1]; x0 = Math.min(x0, p.x - bx); x1 = Math.max(x1, p.x + bx); y0 = Math.min(y0, p.y - by); y1 = Math.max(y1, p.y + by); });
  S.c.wires.forEach(function(w){ [w.a, w.b].forEach(function(q){ x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); });
  var w = S.board[0], h = S.board[1], cw = (x1 - x0 + 3), ch = (y1 - y0 + 3);
  S.zoom = Math.max(1, Math.min(2.4, Math.min((w + 1) / cw, (h + 1) / ch) * 0.92));
  S.pan = [((x0 + x1) / 2) * G - w * G / 2, ((y0 + y1) / 2) * G - h * G / 2]; S.dirty = true;
}
function duplicateSel(){
  var p = partById(S.sel); if(!p || p.lock) return;
  var n = addPart(p.t, JSON.parse(JSON.stringify(p.p)), [p.x + 1, p.y + 2]); if(!n) return;
  n.rot = p.rot; n.f = p.f; if(p.t === "resistor" || p.t === "pot" || p.t === "battery") n.s = JSON.parse(JSON.stringify(p.s)); changed();
}

/* ---------- adding, rotating, deleting parts ---------- */
function freeSpot(t){
  var v = vb(), cx = Math.round((v[0] + v[2]/2) / G), cy = Math.round((v[1] + v[3]/2) / G), used = connPoints(S.c);
  for(var r = 0; r < 12; r++) for(var dy = -r; dy <= r; dy++) for(var dx = -r; dx <= r; dx++){
    var p = E.make(t, cx + dx, cy + dy), ok = true;
    E.termPos(p).forEach(function(q){ if(used[key(q)]) ok = false; });
    if(ok && !S.c.parts.some(function(o){ return Math.abs(o.x - p.x) < (Dr.box[o.t][0] + Dr.box[t][0]) && Math.abs(o.y - p.y) < (Dr.box[o.t][1] + Dr.box[t][1]) + 0.2; })) return [p.x, p.y];
  }
  return [cx, cy];
}
function addPart(t, props, pos){
  var lim = S.level && S.level.palette && S.level.palette[t];
  if(S.level && S.level.palette){
    if(lim === undefined){ return; }
    var have = S.c.parts.filter(function(p){ return p.t === t && !p.lock; }).length;
    if(typeof lim === "number" && have >= lim){ T.toast("You can only use " + lim + " " + NAMES[t].toLowerCase() + (lim > 1 ? "s" : "") + " in this level."); return; }
  }
  commit();
  var at = pos || freeSpot(t), pr = props || (S.level && S.level.defaults && S.level.defaults[t]) || {};
  var p = E.make(t, at[0], at[1], 0, pr);
  S.c.parts.push(p); S.sel = p.id; S.selW = null; S.tool = "move"; syncTools(); changed();
  return p;
}
function rotateSel(){ var p = partById(S.sel); if(!p || p.lock || E.DEFS[p.t].norot) return; commit(); var before = E.termPos(p); p.rot = ((p.rot || 0) + 1) & 3; restretch(p, before); changed(); }
function flipSel(){ var p = partById(S.sel); if(!p || p.lock) return; commit(); var before = E.termPos(p); p.f = !p.f; restretch(p, before); changed(); }
function restretch(p, before){ moveEnds(before, E.termPos(p)); }
/* move wire ends that sat on old terminal positions to the new ones (each end moves once) */
function moveEnds(before, after){ var m = {}; before.forEach(function(b, i){ m[key(b)] = after[i]; }); S.c.wires.forEach(function(w){ var na = m[key(w.a)], nb = m[key(w.b)]; if(na) w.a = na.slice(); if(nb) w.b = nb.slice(); }); }
function deleteSel(){
  if(S.sel){ var p = partById(S.sel); if(!p) return; if(p.lock){ T.toast("That part is fixed in this level."); return; } commit(); S.c.parts = S.c.parts.filter(function(x){ return x !== p; }); S.sel = null; changed(); }
  else if(S.selW){ var w = wireById(S.selW); if(!w || w.lock) return; commit(); S.c.wires = S.c.wires.filter(function(x){ return x !== w; }); S.selW = null; changed(); }
}
function replaceBlown(){ var n = 0; S.c.parts.forEach(function(p){ if(p.s.blown){ p.s.blown = false; p._over = 0; n++; } }); if(n){ changed(); T.toast("Fitted " + n + " new part" + (n > 1 ? "s" : "") + "."); } }

/* ---------- panels ---------- */
function fmtV(v){ return (Math.abs(v) < 0.005 ? 0 : v).toFixed(2) + " V"; }
function fmtI(i){ var a = Math.abs(i); if(a < 0.00005) return "0 mA"; if(a < 1) return (i * 1000).toFixed(a < 0.01 ? 2 : 1) + " mA"; return i.toFixed(2) + " A"; }
function readingHtml(p){
  var r = p.r || {}, s = '';
  function row(k, v){ s += '<tr><td>'+k+'</td><td><b>'+v+'</b></td></tr>'; }
  switch(p.t){
    case "battery": case "cell": row("Voltage", fmtV(r.v || 0)); row("Current supplied", fmtI(r.i || 0)); if(r.short) s += '<tr><td colspan="2" class="warn">⚠ Short circuit! Far too much current. The battery is getting hot.</td></tr>'; break;
    case "led": row("Current", fmtI(r.i || 0)); row("Voltage across", fmtV(r.v || 0)); row("State", p.s.blown ? "💥 blown" : r.on ? (r.i > 0.03 ? "⚠ too bright, too much current" : "lit") : (r.v < 0 ? "off: it is the wrong way round" : "off")); break;
    case "bulb": row("Current", fmtI(r.i || 0)); row("Voltage across", fmtV(r.v || 0)); row("Power", ((r.p || 0)).toFixed(2) + " W"); break;
    case "motor": row("Current", fmtI(r.i || 0)); row("Voltage", fmtV(r.v || 0)); row("Turning", !r.speed ? "no" : r.speed > 0 ? "clockwise" : "anticlockwise"); break;
    case "buzzer": row("Current", fmtI(r.i || 0)); row("Sounding", r.on ? "yes 🔊" : (r.v < 0 ? "no: wrong way round" : "no")); break;
    case "resistor": case "ldr": case "therm": if(p.label && p.label.indexOf("?") >= 0){ row("Resistance", "hidden: work it out!"); break; } row("Resistance", Dr.ohms(p.t === "resistor" ? p.p.r : (r.R || resistanceOf(p)))); row("Voltage across", fmtV(Math.abs(r.v || 0))); row("Current", fmtI(Math.abs(r.i || 0))); break;
    case "pot": row("Value", Dr.ohms(p.p.r)); row("A to wiper", Dr.ohms(p.p.r * p.s.knob)); row("Wiper voltage", fmtV(r.vw || 0)); break;
    case "diode": row("Current", fmtI(r.i || 0)); row("Conducting", r.i > 0.0001 ? "yes" : "no"); break;
    case "npn": row("Base current", fmtI(r.ib || 0)); row("Collector current", fmtI(r.ic || 0)); row("B to E", fmtV(r.vbe || 0)); row("State", r.mode === "sat" ? "fully on" : r.mode === "act" ? "partly on" : "off"); break;
    case "relay": row("Coil current", fmtI(r.icoil || 0)); row("Contacts", p.s.on ? "COM → NO (on)" : "COM → NC (off)"); break;
    case "switch": row("Switch", p.s.closed ? "on (closed)" : "off (open)"); break;
    case "ptm": case "ptb": row("Button", p.s.pressed ? "pressed" : "not pressed"); break;
    case "micro": row("Lever", p.s.pressed ? "pressed: COM → NO" : "released: COM → NC"); break;
    case "dpdt": row("Position", p.s.pos === 0 ? "A" : "B"); break;
    case "meter": var isA = p.s.mode === "A";
      row("Mode", isA ? "Ammeter: measures current" : "Voltmeter: measures voltage");
      row("Reading", isA ? fmtI(Math.abs(r.i || 0)) : fmtV(r.v || 0));
      if(isA && Math.abs(r.i || 0) > 1) s += '<tr><td colspan="2" class="warn">⚠ An ammeter has almost no resistance. Here it is acting like a short circuit. Connect it in series, in the path of the current.</td></tr>';
      if(!isA && Math.abs(r.v || 0) > 0.05 && S.c.parts.some(function(o){ return o !== p && o.r && (o.t === "led" || o.t === "bulb" || o.t === "buzzer" || o.t === "motor") && Math.abs(o.r.i || 0) < 0.0002 && Math.abs(o.r.v || 0) < 0.05; }) && Math.abs(r.i || 0) < 1e-5) s += '<tr><td colspan="2" class="tip">If nothing works with the voltmeter in place, it may be in series. A voltmeter goes across a part.</td></tr>';
      break;
    case "uno":
      row("Program", S.ard ? "running" : "stopped");
      var pins = p.s.pins || [], used = [];
      pins.forEach(function(st, k){ if(st && (st.m === 1 || st.m === 2)) used.push(k); });
      used.forEach(function(k){ var st = pins[k], nm = k >= 14 ? "A" + (k - 14) : "D" + k; row(nm, st.m === 2 ? "input with pull-up" : st.tone ? "tone " + st.tone + " Hz" : st.pwm !== null && st.pwm !== undefined ? "PWM " + st.pwm + " (" + Math.round(st.pwm / 2.55) + "%)" : st.v ? "HIGH (5 V)" : "LOW (0 V)"); });
      if(r.over && r.over.length) s += '<tr><td colspan="2" class="warn">⚠ Pin ' + r.over.join(", ") + ' is overloaded. Keep each pin under 20 mA.</td></tr>';
      if(r.short5) s += '<tr><td colspan="2" class="warn">⚠ 5V is shorted to GND.</td></tr>';
      s += '<tr><td colspan="2"><button class="btn small" data-a="code">&lt;/&gt; Open the code</button></td></tr>';
      break;
    case "track": row("Carriage", Math.round(p.s.x * 100) + "% along"); row("Motor current", fmtI(r.im || 0)); row("Left limit", p.s.x <= 0.005 ? "pressed" : "released"); row("Right limit", p.s.x >= 0.995 ? "pressed" : "released"); break;
  }
  return '<table class="rd">' + s + '</table>';
}
function resistanceOf(p){ if(p.t === "ldr") return Math.pow(10, (1 - S.env.light) * 6 + S.env.light * 2); if(p.t === "therm") return 10000 * Math.exp(3950 * (1/(S.env.temp + 273.15) - 1/298.15)); return 0; }
function propsHtml(p){
  var s = '<div class="ph"><b>' + esc(NAMES[p.t]) + '</b>' + (p.lock ? ' <span class="tag">fixed</span>' : '') + '</div>';
  s += '<p class="tip">' + TIPS[p.t] + '</p>';
  var btn = [];
  if(!p.lock && !E.DEFS[p.t].norot) btn.push('<button class="btn small" data-a="rot">↻ Rotate</button>');
  if(!p.lock && !E.DEFS[p.t].norot) btn.push('<button class="btn small" data-a="flip">⇋ Flip</button>');
  if(!p.lock) btn.push('<button class="btn small" data-a="del">🗑 Delete</button>');
  if(btn.length) s += '<div class="brow">' + btn.join("") + '</div>';
  if(!p.lock || p.t === "pot"){
    if(p.t === "resistor" && !p.lock) s += '<label class="fld">Value <select data-k="r">' + T.E12ALL.map(function(v){ return '<option value="'+v+'"'+(v === p.p.r ? " selected" : "")+'>'+Dr.ohms(v)+'</option>'; }).join("") + '</select></label>';
    if(p.t === "battery" && !p.lock) s += '<label class="fld">Voltage <select data-k="v">' + [3,4.5,6,9,12].map(function(v){ return '<option value="'+v+'"'+(v === p.p.v ? " selected" : "")+'>'+v+' V</option>'; }).join("") + '</select></label>';
    if(p.t === "led" && !p.lock) s += '<label class="fld">Colour <select data-k="c">' + Object.keys(E.LEDC).map(function(k){ return '<option value="'+k+'"'+(k === p.p.c ? " selected" : "")+'>'+E.LEDC[k].n+'</option>'; }).join("") + '</select></label>';
    if(p.t === "meter") s += '<label class="fld">Measure <select data-ks="mode"><option value="V"'+(p.s.mode !== "A" ? " selected" : "")+'>Voltage (V)</option><option value="A"'+(p.s.mode === "A" ? " selected" : "")+'>Current (A)</option></select></label>';
    if(p.t === "pot" && !p.lock) s += '<label class="fld">Value <select data-k="r">' + [1000,10000,100000].map(function(v){ return '<option value="'+v+'"'+(v === p.p.r ? " selected" : "")+'>'+Dr.ohms(v)+'</option>'; }).join("") + '</select></label>';
  }
  if(p.t === "pot") s += '<label class="fld">Knob <input type="range" min="0" max="100" value="'+Math.round(p.s.knob*100)+'" data-knob="'+p.id+'"></label>';
  if(p.t === "track") s += '<div class="brow"><button class="btn small" data-a="mid">Put carriage in the middle</button></div>';
  s += '<div id="reading">' + readingHtml(p) + '</div>';
  return s;
}
function updatePanels(){
  var box = $("lprops"), p = partById(S.sel);
  if(S.tool === "meter") box.innerHTML = meterHtml();
  else if(p) box.innerHTML = propsHtml(p);
  else if(S.selW){ var w = wireById(S.selW); box.innerHTML = '<div class="ph"><b>Wire</b></div><p class="tip">Current: <b>' + fmtI(Math.abs((w && w._i) || 0)) + '</b></p>' + (w && !w.lock ? '<div class="swatch">' + WALL.map(function(c){ return '<button data-wc="'+c+'" style="background:'+c+'" aria-label="Wire colour"'+(w.c === c ? ' aria-pressed="true"' : '')+'></button>'; }).join("") + '</div><div class="brow"><button class="btn small" data-a="del">🗑 Delete wire</button></div>' : ''); }
  else if(S.wpath) box.innerHTML = '<div class="ph"><b>〰 Drawing a wire</b></div><p class="tip">Click empty dots to add bends. Click a part\'s end, a joint or another wire to finish.</p><p class="tip">Double-click (or press Enter) to stop here. Right-click or Esc cancels.</p>';
  else box.innerHTML = '<p class="tip">' + (S.tool === "wire" ? "Click a part's end to start a wire, click to add bends, then click another end to finish. Or drag from end to end." :
    "Tap a part to see its readings and settings. Tap a switch to flip it; press and hold a push button. Drag a part to move it. Click a part's end to start a wire. Hover over an end to see its name.") + '</p>';
  [].forEach.call(box.querySelectorAll("[data-a]"), function(b){ b.onclick = function(){ var a = b.dataset.a; if(a === "rot") rotateSel(); if(a === "flip") flipSel(); if(a === "del") deleteSel(); if(a === "mid"){ var pp = partById(S.sel); pp.s.x = 0.5; changed(); } if(a === "code") openCode(true); updatePanels(); }; });
  [].forEach.call(box.querySelectorAll("select[data-k]"), function(sel){ sel.onchange = function(){ var pp = partById(S.sel); commit(); pp.p[sel.dataset.k] = isNaN(+sel.value) ? sel.value : +sel.value; changed(); updatePanels(); }; });
  [].forEach.call(box.querySelectorAll("select[data-ks]"), function(sel){ sel.onchange = function(){ var pp = partById(S.sel); commit(); pp.s[sel.dataset.ks] = sel.value; changed(); updatePanels(); }; });
  [].forEach.call(box.querySelectorAll("[data-wc]"), function(b){ b.onclick = function(){ var w = wireById(S.selW); if(!w) return; commit(); wireRun(w).forEach(function(x){ if(!x.lock) x.c = b.dataset.wc; }); changed(); updatePanels(); }; });
  [].forEach.call(box.querySelectorAll("[data-knob]"), function(r){ r.oninput = function(){ var pp = partById(r.dataset.knob); pp.s.knob = r.value / 100; solve(); S.dirty = true; updateReadings(); checkGoalsSoon(); saveSandbox(); }; });
  envPanel();
  var blown = S.c.parts.some(function(q){ return q.s.blown; });
  $("lrepl").hidden = !blown;
}
function updateReadings(){
  var p = partById(S.sel), r = $("reading");
  if(S.tool === "meter"){ var m = $("lprops"); if(m && m.querySelector(".meter")) m.innerHTML = meterHtml(); return; }
  if(p && r) r.innerHTML = readingHtml(p);
}
function meterHtml(){
  var s = '<div class="ph"><b>🔎 Meter</b></div>';
  var p = partById(S.sel);
  if(S.probe.length === 2){
    var v = S.c._v || [], ids = (S.c._cc || {}).ids || {}, a = ids[key(S.probe[0])], b = ids[key(S.probe[1])];
    var vv = (a === undefined || b === undefined) ? null : (v[a] || 0) - (v[b] || 0);
    s += '<div class="meter"><div class="mread">' + (vv === null ? "--" : (Math.abs(vv) < 0.005 ? 0 : vv).toFixed(2) + " V") + '</div><p class="tip">Voltage between the red (V) and black (COM) probes.' + (vv === null ? ' Put both probes on connection points.' : '') + '</p></div>';
  } else if(p){
    s += '<div class="meter"><div class="mread">' + fmtI(Math.abs((p.r && (p.r.i !== undefined ? p.r.i : p.r.ic)) || 0)) + '</div><p class="tip">Current through the ' + esc(NAMES[p.t].toLowerCase()) + '. Voltage across it: <b>' + fmtV(Math.abs((p.r && p.r.v) || 0)) + '</b></p></div>';
  } else s += '<div class="meter"><div class="mread">--</div><p class="tip">Tap two connection points to measure the voltage between them (red probe first). Or tap a part to measure the current through it.</p></div>';
  s += '<div class="brow"><button class="btn small" id="clrp">Clear probes</button></div>';
  setTimeout(function(){ var b = $("clrp"); if(b) b.onclick = function(){ S.probe = []; S.sel = null; S.dirty = true; updatePanels(); }; }, 0);
  return s;
}
function envPanel(){
  var hasL = S.c.parts.some(function(p){ return p.t === "ldr"; }), hasT = S.c.parts.some(function(p){ return p.t === "therm"; }), s = '';
  if(hasL) s += '<label class="env"><span>🌙</span><input type="range" id="elight" min="0" max="100" value="'+Math.round(S.env.light*100)+'" aria-label="Light level"><span>☀️</span><b id="elv">Light '+Math.round(S.env.light*100)+'%</b></label><div class="brow"><button class="btn small" id="ecover">✋ Cover the LDR</button><button class="btn small" id="etorch">🔦 Shine a torch</button></div>';
  var us = S.c.parts.filter(function(p){ return p.t === "ultra"; });
  if(us.length) s += '<label class="env"><span>📏</span><input type="range" id="edist" min="2" max="300" value="'+us[0].p.cm+'" aria-label="Distance to the object"><b id="edv">'+us[0].p.cm+' cm away</b></label>';
  if(hasT) s += '<label class="env"><span>🧊</span><input type="range" id="etemp" min="0" max="100" value="'+Math.round(S.env.temp)+'" aria-label="Temperature"><span>🔥</span><b id="etv">'+Math.round(S.env.temp)+' °C</b></label>';
  $("lenv").innerHTML = s; $("lenv").hidden = !s;
  if(hasL){ $("elight").oninput = function(){ S.env.light = this.value / 100; $("elv").textContent = "Light " + this.value + "%"; solve(); S.dirty = true; updateReadings(); checkGoalsSoon(); };
    $("ecover").onclick = function(){ S.env.light = 0.05; envPanel(); solve(); S.dirty = true; updateReadings(); checkGoalsSoon(); };
    $("etorch").onclick = function(){ S.env.light = 0.95; envPanel(); solve(); S.dirty = true; updateReadings(); checkGoalsSoon(); }; }
  if(us.length) $("edist").oninput = function(){ var v = +this.value; us.forEach(function(p){ p.p.cm = v; }); $("edv").textContent = v + " cm away"; S.dirty = true; checkGoalsSoon(); };
  if(hasT) $("etemp").oninput = function(){ S.env.temp = +this.value; $("etv").textContent = this.value + " °C"; solve(); S.dirty = true; updateReadings(); checkGoalsSoon(); };
}
var PQ = "";
function paletteHtml(){
  var list = S.level ? Object.keys(S.level.palette || {}) : PALETTE_ALL;
  if(PQ){ var qq = PQ.toLowerCase(); list = list.filter(function(t){ return (NAMES[t] + " " + t + " " + (E.DEFS[t].cat || "")).toLowerCase().indexOf(qq) >= 0; }); if(!list.length) return '<p class="tip">No parts match.</p>'; }
  if(!list.length) return '<p class="tip">' + (S.level && S.level.kind === "fault" ? "No extra parts in this level. Fix the circuit with the wire, delete, rotate and flip tools." : "No parts to add in this level. Explore the circuit on the board.") + '</p>';
  var lastCat = null, grouped = !S.level && !PQ;
  if(grouped){ var order = ["Boards","Arduino add-ons","Power","Switches","Resistors","Sensors","Outputs","Semiconductors","Meters"]; list = list.slice().sort(function(a, b){ return order.indexOf(E.DEFS[a].cat) - order.indexOf(E.DEFS[b].cat) || PALETTE_ALL.indexOf(a) - PALETTE_ALL.indexOf(b); }); }
  return list.map(function(t){
    var head = ""; if(grouped && E.DEFS[t].cat !== lastCat){ lastCat = E.DEFS[t].cat; head = '<div class="pcat">' + esc(lastCat) + '</div>'; }
    var lim = S.level && S.level.palette ? S.level.palette[t] : null;
    var fake = E.make(t, 0, 0, 0, (S.level && S.level.defaults && S.level.defaults[t]) || {}), b = Dr.box[t] || [1, 0.5], w = Math.max(2, b[0]*2 + 0.4) * G, h = Math.max(1.4, b[1]*2 + 0.4) * G;
    return head + '<button class="pbtn" data-t="'+t+'" title="Add a '+esc(NAMES[t].toLowerCase())+'"><svg class="'+(S.view === "sch" ? "schv" : "realv")+'" viewBox="'+(-w/2)+' '+(-h/2)+' '+w+' '+h+'" aria-hidden="true"><g class="pt">'+Dr.part(fake, S.view === "sch" ? "sch" : "real")+'</g></svg><span>'+esc(NAMES[t])+(typeof lim === "number" ? ' <i>×'+lim+'</i>' : '')+'</span></button>';
  }).join("");
}
function renderPalette(){
  var sb = $("lpsearch"); if(sb) sb.hidden = !!(S.level && Object.keys(S.level.palette || {}).length < 7);
  $("lpal").innerHTML = '<svg width="0" height="0" style="position:absolute">'+Dr.defs()+'</svg>' + paletteHtml();
  [].forEach.call($("lpal").querySelectorAll(".pbtn"), function(b){
    b.onclick = function(){ if(!b._ptr) addPart(b.dataset.t); b._ptr = false; };
    b.addEventListener("pointerdown", function(ev){ if(ev.button > 0 || ev.pointerType === "touch") return; b._ptr = true; palDrag = {t:b.dataset.t, sx:ev.clientX, sy:ev.clientY, btn:b, ghost:null}; });
  });
}
/* drag a part from the parts box onto the board */
var palDrag = null;
function boardUnder(x, y){ var el = document.elementFromPoint(x, y), sv = el && el.closest && el.closest("svg"); return sv && (sv.id === "svReal" || sv.id === "svSch") ? sv : null; }
document.addEventListener("pointermove", function(ev){
  var d = palDrag; if(!d) return;
  if(!d.ghost && Math.hypot(ev.clientX - d.sx, ev.clientY - d.sy) > 6){ d.ghost = document.createElement("div"); d.ghost.className = "pghost"; d.ghost.innerHTML = d.btn.querySelector("svg").outerHTML; document.body.appendChild(d.ghost); }
  if(d.ghost){ d.ghost.style.left = ev.clientX + "px"; d.ghost.style.top = ev.clientY + "px"; d.ghost.classList.toggle("over", !!boardUnder(ev.clientX, ev.clientY)); }
});
document.addEventListener("pointercancel", function(){ if(palDrag){ if(palDrag.ghost) palDrag.ghost.remove(); palDrag.btn._ptr = false; palDrag = null; } });
document.addEventListener("pointerup", function(ev){
  var d = palDrag; if(!d) return; palDrag = null;
  if(d.ghost){ d.ghost.remove(); var sv = boardUnder(ev.clientX, ev.clientY); if(sv){ var g = toGrid(sv, ev); addPart(d.t, null, [Math.round(g[0]), Math.round(g[1])]); } }
  else addPart(d.t);
});
function syncTools(){
  [].forEach.call(document.querySelectorAll("#ltools [data-tool]"), function(b){ b.setAttribute("aria-pressed", b.dataset.tool === S.tool); });
  [].forEach.call(document.querySelectorAll("#lviews [data-view]"), function(b){ b.setAttribute("aria-pressed", b.dataset.view === S.view); });
  $("lflow").setAttribute("aria-pressed", S.flow); $("lelec").setAttribute("aria-pressed", S.electron); $("lsound").setAttribute("aria-pressed", S.sound);
  $("lelec").disabled = !S.flow;
  $("lboards").className = "boards v-" + S.view;
  $("wrapReal").hidden = S.view === "sch"; $("wrapSch").hidden = S.view === "real";
  $("lboards").setAttribute("data-tool", S.tool);
  if(S.tool !== "meter") S.probe = [];
  S.wpath = null; S.dirty = true;
}

/* ---------- goals ---------- */
var H = {
  sim:function(setup, secs){ return E.sim(S.c, S.env, setup, secs); },
  of:E.of,
  lit:function(c){ return E.of(c, "led").some(function(p){ return p.r && p.r.on; }); },
  allLit:function(c, t){ var a = E.of(c, t || "led"); return a.length > 0 && a.every(function(p){ return p.r && p.r.on; }); },
  safe:function(c){ return E.of(c, "led").every(function(p){ return !p.s.blown && (!p.r || p.r.i <= 0.03); }); },
  set:function(c, t, k, v){ E.of(c, t).forEach(function(p){ p.s[k] = v; }); },
  buzz:function(c){ return E.of(c, "buzzer").some(function(p){ return p.r && p.r.on; }); },
  motor:function(c){ var m = E.of(c, "motor")[0]; return m && m.r ? m.r.speed : 0; },
  has:function(t, n){ return E.of(S.c, t).length >= (n || 1); },
  env:function(){ return S.env; }
};
Lab.H = H;
var goalTimer = null;
function checkGoalsSoon(){ clearTimeout(goalTimer); goalTimer = setTimeout(checkGoals, 120); }
function checkGoals(){
  var L = S.level; if(!L) return;
  var res = (L.goals || []).map(function(g, i){
    var ok = false; try{ ok = !!g.f(S.c, H); }catch(e){ ok = false; }
    if(g.sticky){ if(ok) S.sticky[i] = true; ok = !!S.sticky[i]; }
    return ok;
  });
  S.goals = res;
  var gl = $("lgoals");
  if(gl) gl.innerHTML = (L.goals || []).map(function(g, i){ return '<li class="'+(res[i]?"ok":"")+'"><span>'+(res[i]?"✓":"○")+'</span>'+g.t+'</li>'; }).join("");
  var g2 = $("lgoals2"); if(g2) g2.innerHTML = (L.goals || []).map(function(g, i){ return '<li class="'+(res[i]?"ok":"")+'"><span>'+(res[i]?"✓":"○")+'</span>'+g.t+'</li>'; }).join("");
  var b2sOk = true;
  if(L.kind === "b2s"){ b2sOk = S.c.parts.filter(function(p){ return p.hide; }).every(function(p){ return S.b2s[p.id] === p.t; }); }
  var qOk = (L.questions || []).every(function(q, i){ return S.answered[i] === true; });
  var goalsOk = res.every(Boolean);
  var done = goalsOk && b2sOk && qOk;
  var qs = $("lqs"); if(qs) qs.hidden = !(L.questions && L.questions.length && (goalsOk || L.kind === "explore"));
  if(done && !S.levelDone) levelComplete();
}
function levelComplete(){
  S.levelDone = true;
  var L = S.level, pr = T.ld("tech-circuit", {done:{}});
  var first = !pr.done[L.id]; pr.done[L.id] = T.today(); T.sv("tech-circuit", pr);
  var n = Object.keys(pr.done).length;
  T.record("circuit", {score:n, unit:" levels"});
  T.award("circuit-first");
  var y1 = LEVELS.filter(function(l){ return l.year === 1; }), y2 = LEVELS.filter(function(l){ return l.year === 2; }), faults = LEVELS.filter(function(l){ return l.kind === "fault"; });
  if(y1.every(function(l){ return pr.done[l.id]; })) T.award("circuit-y1");
  if(y2.every(function(l){ return pr.done[l.id]; })) T.award("circuit-y2");
  if(faults.every(function(l){ return pr.done[l.id]; })) T.award("fault-finder");
  var idx = LEVELS.indexOf(L), next = LEVELS[idx + 1];
  $("ldone").hidden = false;
  $("ldone").innerHTML = '<div class="donebox"><div class="star">⭐</div><div><b>Level complete!</b>'+(L.well ? '<p>'+L.well+'</p>' : '')+'</div>' +
    '<div class="brow">' + (next ? '<a class="btn cta" href="#level=' + next.id + '">Next: ' + esc(next.title) + ' →</a>' : '<a class="btn cta" href="#sandbox">Try the sandbox →</a>') + '<a class="btn" href="#levels">All levels</a></div></div>';
}

/* ---------- build to schematic: choose a symbol for each "?" ---------- */
function chooser(p){
  var opts = (S.level.choices || ["switch","ptm","resistor","led","buzzer","bulb","motor","diode","ldr","cell"]);
  var h = '<div class="chooser"><p><b>Which symbol goes here?</b> Look at the real part in the wiring diagram.</p><div class="chgrid">' + opts.map(function(t){
    var f = E.make(t, 0, 0), b = Dr.box[t] || [1, 0.5];
    return '<button class="chbtn" data-t="'+t+'"><svg class="schv" viewBox="-50 -40 100 80" aria-hidden="true"><g class="pt">'+Dr.part(f, "sch")+'</g></svg><span>'+esc(NAMES[t])+'</span></button>'; }).join("") + '</div><button class="btn small" id="chx">Cancel</button></div>';
  $("lprops").innerHTML = h;
  [].forEach.call($("lprops").querySelectorAll(".chbtn"), function(b){ b.onclick = function(){
    S.b2s[p.id] = b.dataset.t;
    if(b.dataset.t !== p.t){ T.toast("Not quite: that symbol doesn't match the part. Try again."); delete S.b2s[p.id]; b.classList.add("shake"); return; }
    T.toast("✓ Correct: " + NAMES[p.t]); S.dirty = true; S.sel = null; updatePanels(); checkGoals(); }; });
  $("chx").onclick = function(){ S.sel = null; updatePanels(); };
}

/* ---------- questions ---------- */
function questionsHtml(L){
  return (L.questions || []).map(function(q, i){
    var s = '<div class="q" data-q="'+i+'"><p><b>'+(i+1)+'.</b> '+q.q+'</p>';
    if(q.num !== undefined) s += '<div class="brow"><input type="number" step="any" class="numin" aria-label="Your answer"> <span>'+(q.unit||"")+'</span><button class="btn small" data-chk="'+i+'">Check</button></div>';
    else s += q.o.map(function(o, j){ return '<button class="opt" data-o="'+j+'">'+o+'</button>'; }).join("");
    return s + '<div class="qfb"></div></div>';
  }).join("");
}
function wireQuestions(L){
  [].forEach.call(document.querySelectorAll("#lqs .q"), function(div){
    var i = +div.dataset.q, q = L.questions[i], fb = div.querySelector(".qfb");
    function mark(ok, msg){ S.answered[i] = ok; fb.innerHTML = '<p class="'+(ok?"good":"badc")+'">'+(ok?"✓ ":"✗ ")+msg+'</p>'; checkGoals(); }
    if(q.num !== undefined){
      div.querySelector("[data-chk]").onclick = function(){
        var v = parseFloat(div.querySelector(".numin").value), want = typeof q.num === "function" ? q.num(S.c, H) : q.num, tol = q.tol || 0.05;
        if(isNaN(v)) return;
        var ok = Math.abs(v - want) <= Math.abs(want) * tol + 1e-9;
        mark(ok, ok ? (q.ok || "Correct.") : (q.no || "Not quite. Check your reading and try again."));
      };
    } else [].forEach.call(div.querySelectorAll(".opt"), function(b){ b.onclick = function(){
      var j = +b.dataset.o, ok = j === q.a;
      [].forEach.call(div.querySelectorAll(".opt"), function(x){ x.classList.remove("right", "wrong"); });
      b.classList.add(ok ? "right" : "wrong");
      mark(ok, ok ? (q.e || "Correct.") : "Not quite. Try it in the circuit and look again.");
    }; });
  });
}

/* ---------- screens ---------- */
function showLevels(){
  if(S.ard) stopArduino(null, false, true);
  S.mode = "levels"; S.level = null; sound(false);
  $("lscreen").hidden = false; $("lwork").hidden = true;
  var pr = T.ld("tech-circuit", {done:{}});
  var grp = (window.CIRCUIT_GROUPS || [[1, "1st year"], [2, "2nd year"], [3, "Arduino coding"], [4, "Practice: sensing circuits"], [5, "Practice: Arduino projects"]]).filter(function(g){ return LEVELS.some(function(l){ return l.year === g[0]; }); });
  var KIND = {build:"Build it", s2b:"Schematic → build", b2s:"Build → schematic", fault:"Spot the fault", explore:"Explore", code:"Build and code"};
  $("lscreen").innerHTML = grp.map(function(g){
    var ls = LEVELS.filter(function(l){ return l.year === g[0]; }), d = ls.filter(function(l){ return pr.done[l.id]; }).length;
    return '<div class="group"><h2>' + g[1] + '</h2><span class="tag">' + d + ' of ' + ls.length + ' done</span></div><div class="cards">' + ls.map(function(l, i){
      return '<a class="card lvl'+(pr.done[l.id]?" done":"")+'" href="#level='+l.id+'"><span class="lk">'+KIND[l.kind]+'</span><h3>'+(i+1)+'. '+esc(l.title)+'</h3><p>'+esc(l.blurb||"")+'</p><span class="yrs">'+(pr.done[l.id]?"✓ Done":"Not done yet")+'</span></a>'; }).join("") + '</div>';
  }).join("") + '<div class="group"><h2>Sandbox</h2><span class="tag">Build anything with every part</span></div><div class="cards"><a class="card" href="#sandbox"><span class="icon">🧪</span><h3>Free build</h3><p>Every part, including the Arduino, breadboard and add-ons, with Blocks and Text coding. Your circuit and code are saved on this device.</p></a></div>';
  document.title = window.CIRCUIT_TITLE || "Circuit lab: Junior Cycle";
  $("crumbx").textContent = "";
}
function startLevel(id){
  if(S.ard) stopArduino(null, false, true);
  var L = LEVELS.filter(function(l){ return l.id === id; })[0]; if(!L){ location.hash = "#levels"; return; }
  if(L.init) L.init();
  S.mode = "level"; S.level = L; S.board = L.board || [20, 12]; S.zoom = 1; S.pan = [0, 0];
  S.c = Lab.build(L.start || {}); S.c.parts.forEach(function(p){ if(L.lockAll) p.lock = true; });
  S.env = {light:L.light !== undefined ? L.light : 0.7, temp:L.temp !== undefined ? L.temp : 20};
  S.hist = []; S.fut = []; S.sel = null; S.selW = null; S.sticky = {}; S.answered = {}; S.b2s = {}; S.levelDone = false; S.probe = [];
  if(L.view) S.view = L.view;
  S.tool = L.tool || "move";
  workScreen();
  var KIND = {build:"Build it", s2b:"Schematic → build", b2s:"Build → schematic", fault:"Spot the fault", explore:"Explore", code:"Build and code"};
  $("linfo").innerHTML = '<div class="lhead"><span class="lk">'+KIND[L.kind]+' · '+(window.CIRCUIT_GROUPS ? ((window.CIRCUIT_GROUPS.filter(function(g){ return g[0] === L.year; })[0] || [0, ""])[1]) : (L.year === 1 ? "1st year" : L.year === 2 ? "2nd year" : L.year === 4 ? "Practice" : L.year === 5 ? "Arduino practice" : "Arduino"))+'</span><h2>'+esc(L.title)+'</h2></div><div class="lintro">'+L.intro+'</div>' +
    (L.goals && L.goals.length ? '<h3>Goals</h3><ul class="goals" id="lgoals"></ul>' : '') +
    (L.target ? '<div class="target"><h3>Target schematic</h3>'+(L.targetHidden ? '<button class="btn small" id="tshow">Show me the schematic</button><div id="tbox" hidden></div>' : '<div id="tbox"></div>')+'</div>' : '') +
    (L.questions ? '<div id="lqs" hidden><h3>Questions</h3>'+questionsHtml(L)+'</div>' : '') +
    (L.hint ? '<details class="hint"><summary>💡 Hint</summary><p>'+L.hint+'</p></details>' : '') +
    '<div id="ldone" hidden></div><div class="brow" style="margin-top:10px"><button class="btn small" id="lreset">↺ Start this level again</button></div>';
  if(L.target){ var tc = Lab.build(L.target); E.solve(tc, S.env); var tb = $("tbox"), w = L.target.board || S.board;
    tb.innerHTML = '<svg class="tsvg schv" viewBox="'+(-G/2)+' '+(-G/2)+' '+((w[0]+1)*G)+' '+((w[1]+1)*G)+'"></svg>';
    var save = {c:S.c, sel:S.sel, b2s:S.b2s, zoom:S.zoom, pan:S.pan, board:S.board}; S.c = tc; S.sel = null; S.b2s = {}; S.zoom = 1; S.pan = [0,0]; S.board = w;
    renderBoard(tb.querySelector("svg"), "sch"); tb.querySelector(".dots").remove();
    S.c = save.c; S.sel = save.sel; S.b2s = save.b2s; S.zoom = save.zoom; S.pan = save.pan; S.board = save.board;
    if($("tshow")) $("tshow").onclick = function(){ $("tbox").hidden = false; this.remove(); };
  }
  $("ltask").hidden = !L.arduino; if(L.arduino){ $("ltask").innerHTML = '<summary>📋 ' + esc(L.title) + '</summary><div class="in"><div class="lintro">' + L.intro + '</div><ul class="goals" id="lgoals2"></ul>' + (L.hint ? '<details class="hint"><summary>💡 Hint</summary><p>' + L.hint + '</p></details>' : '') + '</div>'; $("ltask").open = true; }
  if(L.questions) wireQuestions(L);
  $("lreset").onclick = function(){ startLevel(L.id); };
  document.title = L.title + ": Circuit lab";
  $("crumbx").innerHTML = '<span class="gt">&rsaquo;</span>' + esc(L.title);
  renderPalette(); syncTools(); changed(); updatePanels(); fitContent(); Lab.code.load(); codeVisibility();
}
function codeVisibility(){ var show = !S.level || !!S.level.arduino; $("lcodebtn").hidden = !show; if(!show) openCode(false); else if(S.level && S.level.arduino) openCode(true); else openCode(!!T.ld("tech-lab-codeopen", false)); }
function startSandbox(){
  if(S.ard) stopArduino(null, false, true);
  if($("ltask")) $("ltask").hidden = true;
  S.mode = "sandbox"; S.level = null; S.board = [40, 24]; S.zoom = 1; S.pan = [0, 0];
  var saved = T.ld("tech-lab-sandbox", null);
  S.c = saved ? load(saved) : {parts:[], wires:[]};
  S.env = {light:0.7, temp:20}; S.hist = []; S.fut = []; S.sel = null; S.selW = null; S.tool = "move"; S.probe = [];
  workScreen();
  var ex = (window.CIRCUIT_EXAMPLES || []);
  $("linfo").innerHTML = '<div class="lhead"><span class="lk">Sandbox</span><h2>Free build</h2></div><p class="lintro">Add any part from the parts box, wire it up and experiment. For an Arduino project, add an <b>Arduino Uno</b> and a <b>breadboard</b>, then open <b>&lt;/&gt; Code</b>. Your circuit and code are saved on this device.</p>' +
    (ex.length ? '<label class="fld">Load an example <select id="lex"><option value="">Choose…</option>' + ex.map(function(e, i){ return '<option value="'+i+'">'+esc(e.name)+'</option>'; }).join("") + '</select></label>' : '') +
    '<div class="brow"><button class="btn small" id="lclear">🗑 Clear the board</button></div><div id="lres"></div>';
  if($("lex")) $("lex").onchange = function(){ var e = ex[+this.value]; if(!e) return; commit(); S.c = Lab.build(e.c); S.board = e.board || S.board; changed(); fitContent(); this.value = ""; };
  $("lclear").onclick = function(){ if(!S.c.parts.length) return; commit(); S.c = {parts:[], wires:[]}; S.sel = null; changed(); T.toast("Board cleared. Undo brings it back."); };
  document.title = "Sandbox: Circuit lab";
  $("crumbx").innerHTML = '<span class="gt">&rsaquo;</span>Sandbox';
  /* resistor sent from the colour code game */
  var sent = T.ld("tech-lab-resistor", null);
  if(sent && Date.now() - sent.at < 15 * 60 * 1000){
    $("lres").innerHTML = '<div class="note">You sent a <b>' + Dr.ohms(sent.v) + '</b> resistor from the colour code game. <button class="btn small" id="lresadd">Add it</button></div>';
    $("lresadd").onclick = function(){ addPart("resistor", {r:sent.v}); T.sv("tech-lab-resistor", null); $("lres").innerHTML = ""; };
  }
  renderPalette(); syncTools(); changed(); updatePanels(); fitContent(); Lab.code.load(); codeVisibility();
}
var saveT = null;
function saveSandbox(){ if(S.mode !== "sandbox") return; clearTimeout(saveT); saveT = setTimeout(function(){ T.sv("tech-lab-sandbox", JSON.parse(snap(S.c))); }, 400); }
function workScreen(){ $("lscreen").hidden = true; $("lwork").hidden = false; $("ldone") && ($("ldone").hidden = true); window.scrollTo(0, 0); }
function route(){
  var h = location.hash.slice(1);
  if(h.indexOf("level=") === 0) startLevel(h.slice(6));
  else if(h === "sandbox") startSandbox();
  else showLevels();
}

/* ---------- init ---------- */
Lab.init = function(){
  attach($("svReal")); attach($("svSch"));
  [].forEach.call(document.querySelectorAll("#ltools [data-tool]"), function(b){ b.onclick = function(){ S.tool = b.dataset.tool; S.sel = S.tool === "meter" ? null : S.sel; syncTools(); updatePanels(); }; });
  [].forEach.call(document.querySelectorAll("#lviews [data-view]"), function(b){ b.onclick = function(){ S.view = b.dataset.view; T.sv("tech-lab-view", S.view); syncTools(); renderPalette(); }; });
  $("lflow").onclick = function(){ S.flow = !S.flow; T.sv("tech-lab-flow", S.flow); syncTools(); };
  $("lelec").onclick = function(){ S.electron = !S.electron; syncTools(); T.toast(S.electron ? "Showing electron flow: electrons move from − to +." : "Showing conventional current: from + to −."); };
  $("lsound").onclick = function(){ S.sound = !S.sound; syncTools(); };
  $("lundo").onclick = undo; $("lredo").onclick = redo;
  $("lzin").onclick = function(){ zoomBy(1.25); }; $("lzout").onclick = function(){ zoomBy(0.8); }; $("lzfit").onclick = fitContent;
  $("lfocus").onclick = function(){ var on = !document.body.classList.contains("labfocus"); document.body.classList.toggle("labfocus", on); T.sv("tech-lab-focus", on); this.setAttribute("aria-pressed", on); S.dirty = true; if(on) $("lboards").scrollIntoView({block:"nearest"}); };
  if(T.ld("tech-lab-focus", false)){ document.body.classList.add("labfocus"); $("lfocus").setAttribute("aria-pressed", true); }
  $("lpsearch").oninput = function(){ PQ = this.value.trim(); renderPalette(); };
  $("lrepl").onclick = replaceBlown;
  document.addEventListener("keydown", function(e){
    if(e.target.tagName === "INPUT" || e.target.tagName === "SELECT" || $("lwork").hidden) return;
    if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z"){ e.preventDefault(); if(e.shiftKey) redo(); else undo(); }
    else if(e.key === "r" || e.key === "R") rotateSel();
    else if(e.key === "Delete" || e.key === "Backspace"){ if(S.sel || S.selW){ e.preventDefault(); deleteSel(); } }
    else if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d"){ e.preventDefault(); duplicateSel(); }
    else if(e.key === "Enter" && S.wpath){ e.preventDefault(); if(S.wpath.length >= 2) finishPath(); else { S.wpath = null; S.dirty = true; updatePanels(); } }
    else if(e.key === "Escape"){ S.wpath = null; S.sel = null; S.selW = null; S.dirty = true; updatePanels(); }
    else if(e.key === "w") { S.tool = "wire"; syncTools(); updatePanels(); }
    else if(e.key === "m") { S.tool = "move"; syncTools(); updatePanels(); }
  });
  initCode();
  window.addEventListener("hashchange", route);
  route();
  requestAnimationFrame(frame);
};
Lab.S = S;
Lab.load = function(spec){ S.c = Lab.build(spec); changed(); };
Lab.check = function(){ checkGoals(); return S.goals; };
Lab.changed = changed;
})();
