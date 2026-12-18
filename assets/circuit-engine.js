/* Circuit lab engine: parts, circuit solver and time stepping.
   The solver uses nodal analysis. Diodes, LEDs and transistors use simple piecewise models,
   so circuits behave like the real parts at school level (forward voltage, current limits, switching). */
(function(){
"use strict";
var E = window.CircuitEngine = {};
var RW = 0.002;          /* wire resistance (ohms) */
var GMIN = 1e-9;         /* tiny leak to ground so floating parts don't break the maths */
var ROPEN = 1e9, RCLOSED = 0.01;

var LEDC = {red:{vf:1.9,c:"#ff2a1a",n:"Red"}, yellow:{vf:2.0,c:"#ffd21a",n:"Yellow"}, green:{vf:2.1,c:"#1fe05a",n:"Green"}, blue:{vf:3.0,c:"#2a8bff",n:"Blue"}, white:{vf:3.0,c:"#ffffff",n:"White"}};
E.LEDC = LEDC;

/* ---------- part definitions ----------
   t: terminal offsets (grid units) at rotation 0, tn: terminal names, n: display name
   p: default props, s: default state, stamp: adds electrical elements, read: makes readings */
function two(p, t, els, r, role){ els.push({k:"R", a:t[0], b:t[1], r:r, part:p, role:role || "main"}); }
var D = E.DEFS = {
 cell:{n:"Cell", t:[[-1,0],[1,0]], tn:["+","−"], p:{v:1.5}, cat:"Power",
   stamp:function(p,t,els){ els.push({k:"V", a:t[0], b:t[1], v:p.p.v, r:0.3, part:p, role:"main"}); }},
 battery:{n:"Battery", t:[[-2,0],[2,0]], tn:["+","−"], p:{v:9}, cat:"Power",
   stamp:function(p,t,els){ els.push({k:"V", a:t[0], b:t[1], v:p.p.v, r:p.p.v >= 9 ? 1.2 : 0.4, part:p, role:"main"}); }},
 switch:{n:"Switch", t:[[-1,0],[1,0]], tn:["",""], s:{closed:false}, cat:"Switches", use:"toggle",
   stamp:function(p,t,els){ two(p,t,els,p.s.closed ? RCLOSED : ROPEN); }},
 ptm:{n:"Push-to-make", t:[[-1,0],[1,0]], tn:["",""], s:{pressed:false}, cat:"Switches", use:"push",
   stamp:function(p,t,els){ two(p,t,els,p.s.pressed ? RCLOSED : ROPEN); }},
 ptb:{n:"Push-to-break", t:[[-1,0],[1,0]], tn:["",""], s:{pressed:false}, cat:"Switches", use:"push",
   stamp:function(p,t,els){ two(p,t,els,p.s.pressed ? ROPEN : RCLOSED); }},
 micro:{n:"Microswitch", t:[[-1,0],[1,0],[1,-1]], tn:["COM","NO","NC"], s:{pressed:false}, cat:"Switches", use:"toggle",
   stamp:function(p,t,els){ els.push({k:"R",a:t[0],b:t[1],r:p.s.pressed?RCLOSED:ROPEN,part:p,role:"no"}); els.push({k:"R",a:t[0],b:t[2],r:p.s.pressed?ROPEN:RCLOSED,part:p,role:"nc"}); }},
 dpdt:{n:"DPDT switch", t:[[-2,-1],[0,-1],[2,-1],[-2,1],[0,1],[2,1]], tn:["A1","P1","B1","A2","P2","B2"], s:{pos:0}, cat:"Switches", use:"toggle",
   stamp:function(p,t,els){ var a = p.s.pos === 0;
     els.push({k:"R",a:t[1],b:t[0],r:a?RCLOSED:ROPEN,part:p,role:"p1a"}); els.push({k:"R",a:t[1],b:t[2],r:a?ROPEN:RCLOSED,part:p,role:"p1b"});
     els.push({k:"R",a:t[4],b:t[3],r:a?RCLOSED:ROPEN,part:p,role:"p2a"}); els.push({k:"R",a:t[4],b:t[5],r:a?ROPEN:RCLOSED,part:p,role:"p2b"}); }},
 resistor:{n:"Resistor", t:[[-1,0],[1,0]], tn:["",""], p:{r:470}, cat:"Resistors",
   stamp:function(p,t,els){ two(p,t,els,p.p.r); }},
 pot:{n:"Potentiometer", t:[[-1,0],[1,0],[0,1]], tn:["A","B","Wiper"], p:{r:10000}, s:{knob:0.5}, cat:"Resistors",
   stamp:function(p,t,els){ var k = p.s.knob, R = p.p.r;
     els.push({k:"R",a:t[0],b:t[2],r:Math.max(1,k*R),part:p,role:"aw"}); els.push({k:"R",a:t[2],b:t[1],r:Math.max(1,(1-k)*R),part:p,role:"wb"}); }},
 ldr:{n:"LDR", t:[[-1,0],[1,0]], tn:["",""], cat:"Sensors",
   stamp:function(p,t,els,env){ var L = Math.max(0, Math.min(1, env.light)); two(p,t,els,Math.pow(10, (1-L)*6 + L*2)); }},
 therm:{n:"Thermistor", t:[[-1,0],[1,0]], tn:["",""], cat:"Sensors",
   stamp:function(p,t,els,env){ two(p,t,els,10000*Math.exp(3950*(1/(env.temp+273.15) - 1/298.15))); }},
 led:{n:"LED", t:[[-1,0],[1,0]], tn:["+ (anode)","− (cathode)"], p:{c:"red"}, s:{blown:false}, cat:"Outputs",
   stamp:function(p,t,els){ if(p.s.blown) two(p,t,els,ROPEN); else els.push({k:"D",a:t[0],b:t[1],vf:(LEDC[p.p.c]||LEDC.red).vf,ron:12,part:p,role:"main"}); }},
 bulb:{n:"Bulb (6 V)", t:[[-1,0],[1,0]], tn:["",""], s:{blown:false}, cat:"Outputs",
   stamp:function(p,t,els){ two(p,t,els,p.s.blown ? ROPEN : 20); }},
 buzzer:{n:"Buzzer", t:[[-1,0],[1,0]], tn:["+","−"], cat:"Outputs",
   stamp:function(p,t,els){ els.push({k:"D",a:t[0],b:t[1],vf:0.6,ron:300,part:p,role:"main"}); }},
 motor:{n:"Motor", t:[[-1,0],[1,0]], tn:["",""], cat:"Outputs",
   stamp:function(p,t,els){ two(p,t,els,25); }},
 diode:{n:"Diode", t:[[-1,0],[1,0]], tn:["anode","cathode"], cat:"Semiconductors",
   stamp:function(p,t,els){ els.push({k:"D",a:t[0],b:t[1],vf:0.7,ron:0.6,part:p,role:"main"}); }},
 npn:{n:"Transistor (NPN)", t:[[-1,0],[0,-1],[0,1]], tn:["B","C","E"], cat:"Semiconductors",
   stamp:function(p,t,els){ els.push({k:"Q",b:t[0],c:t[1],e:t[2],beta:150,part:p,role:"main"}); }},
 relay:{n:"Relay (DPDT)", t:[[-3,-1],[-3,1],[-1,-1],[1,-1],[3,-1],[-1,1],[1,1],[3,1]], tn:["Coil","Coil","NC1","COM1","NO1","NC2","COM2","NO2"], s:{on:false}, cat:"Switches",
   stamp:function(p,t,els){ var on = p.s.on;
     els.push({k:"R",a:t[0],b:t[1],r:300,part:p,role:"coil"});
     els.push({k:"R",a:t[3],b:t[2],r:on?ROPEN:RCLOSED,part:p,role:"c1nc"}); els.push({k:"R",a:t[3],b:t[4],r:on?RCLOSED:ROPEN,part:p,role:"c1no"});
     els.push({k:"R",a:t[6],b:t[5],r:on?ROPEN:RCLOSED,part:p,role:"c2nc"}); els.push({k:"R",a:t[6],b:t[7],r:on?RCLOSED:ROPEN,part:p,role:"c2no"}); }},
 meter:{n:"Multimeter", t:[[-1,0],[1,0]], tn:["+ (red probe)","COM (black probe)"], s:{mode:"V"}, cat:"Meters", use:"toggle",
   stamp:function(p,t,els){ two(p,t,els,p.s.mode === "A" ? 0.05 : 1e7); }},
 track:{n:"Motor drive with limit switches", t:[[-6,2],[-5,2],[-4,2],[-1,2],[1,2],[4,2],[5,2],[6,2]], tn:["L NC","L COM","L NO","M","M","R NO","R COM","R NC"], s:{x:0.5}, cat:"Outputs", norot:true,
   stamp:function(p,t,els){ var L = p.s.x <= 0.005, R = p.s.x >= 0.995;
     els.push({k:"R",a:t[1],b:t[0],r:L?ROPEN:RCLOSED,part:p,role:"lnc"}); els.push({k:"R",a:t[1],b:t[2],r:L?RCLOSED:ROPEN,part:p,role:"lno"});
     els.push({k:"R",a:t[3],b:t[4],r:25,part:p,role:"motor"});
     els.push({k:"R",a:t[6],b:t[7],r:R?ROPEN:RCLOSED,part:p,role:"rnc"}); els.push({k:"R",a:t[6],b:t[5],r:R?RCLOSED:ROPEN,part:p,role:"rno"}); }}
};

/* breadboard: 24 columns, rows A-E and F-J, and two power rails at the top and bottom */
(function(){
  var COLS = 24, x0 = -12, t = [], tn = [], nets = [], i, r, ROWS = "ABCDEFGHIJ";
  function add(x, y, name){ t.push([x, y]); tn.push(name); return t.length - 1; }
  var rails = [[-8, "+ rail (top)"], [-7, "− rail (top)"], [7, "− rail (bottom)"], [8, "+ rail (bottom)"]];
  rails.forEach(function(rl){ var g = []; for(i = 0; i < COLS; i++) g.push(add(x0 + i, rl[0], rl[1])); nets.push(g); });
  for(i = 0; i < COLS; i++){
    var top = [], bot = [];
    for(r = 0; r < 5; r++) top.push(add(x0 + i, -5 + r, ROWS[r] + (i + 1)));
    for(r = 0; r < 5; r++) bot.push(add(x0 + i, 1 + r, ROWS[5 + r] + (i + 1)));
    nets.push(top, bot);
  }
  D.bb = {n:"Breadboard", t:t, tn:tn, cat:"Boards", norot:true, bb:true, stamp:function(){}, nets:function(){ return nets; }};
})();

/* Arduino Uno: top header D13..D0, bottom header power and A0..A5. Pin numbers: D0-D13 = 0-13, A0-A5 = 14-19 */
(function(){
  var t = [], tn = [];
  function add(x, y, n){ t.push([x, y]); tn.push(n); }
  add(-8, -7, "GND");
  for(var d = 13; d >= 8; d--) add(-7 + (13 - d), -7, "D" + d + ([11,10,9].indexOf(d) >= 0 ? " (~ PWM)" : ""));
  for(d = 7; d >= 0; d--) add(7 - d, -7, "D" + d + ([6,5,3].indexOf(d) >= 0 ? " (~ PWM)" : "") + (d === 1 ? " TX" : d === 0 ? " RX" : ""));
  add(-7, 7, "3.3V"); add(-6, 7, "5V"); add(-5, 7, "GND"); add(-4, 7, "GND"); add(-3, 7, "Vin");
  for(var a = 0; a < 6; a++) add(a, 7, "A" + a);
  var PIN2T = []; for(var p = 0; p <= 13; p++) PIN2T[p] = 14 - p; for(p = 14; p <= 19; p++) PIN2T[p] = p + 6;
  E.UNO_PIN2T = PIN2T;
  D.uno = {n:"Arduino Uno", t:t, tn:tn, cat:"Boards", norot:true, s:{pins:null},
    nets:function(){ return [[0, 17, 18]]; },
    stamp:function(p, tt, els){
      var g = tt[0];
      els.push({k:"V", a:tt[16], b:g, v:5, r:0.05, part:p, role:"v5"});
      els.push({k:"V", a:tt[15], b:g, v:3.3, r:0.5, part:p, role:"v33"});
      var pins = p.s.pins; if(!pins) return;
      for(var k = 0; k < 20; k++){
        var st = pins[k]; if(!st) continue; var node = tt[PIN2T[k]];
        if(st.m === 1){
          var v = st.v ? 5 : 0;
          if(st.pwm !== null && st.pwm !== undefined) v = E.pwmPhase === undefined ? 5 * st.pwm / 255 : (st.pwm >= 255 ? 5 : st.pwm <= 0 ? 0 : 5 * E.pwmPhase);
          els.push({k:"V", a:node, b:g, v:v, r:25, part:p, role:"p" + k});
        } else if(st.m === 2) els.push({k:"V", a:node, b:g, v:5, r:35000, part:p, role:"p" + k});
      }
    }};
})();

/* Arduino add-on parts. Their behaviour comes from the running program (see arduino-libs.js). */
D.servo = {n:"Servo motor", t:[[-1,1],[0,1],[1,1]], tn:["GND (brown)","5V (red)","Signal (orange)"], s:{angle:90}, cat:"Arduino add-ons",
  stamp:function(p,t,els){ els.push({k:"R", a:t[1], b:t[0], r:p._moving ? 25 : 500, part:p, role:"main"}); }};
D.lcd = {n:"LCD screen 16×2 (I2C)", t:[[-2,2],[-1,2],[0,2],[1,2]], tn:["GND","VCC (5V)","SDA (to A4)","SCL (to A5)"], s:{lines:["",""], back:false}, cat:"Arduino add-ons", norot:true,
  stamp:function(p,t,els){ els.push({k:"R", a:t[1], b:t[0], r:p.s.back ? 200 : 2500, part:p, role:"main"}); els.push({k:"V", a:t[2], b:t[0], v:5, r:10000, part:p, role:"pua"}); els.push({k:"V", a:t[3], b:t[0], v:5, r:10000, part:p, role:"pub"}); }};
D.ultra = {n:"Ultrasonic sensor (HC-SR04)", t:[[-2,1],[-1,1],[0,1],[1,1]], tn:["VCC (5V)","Trig","Echo","GND"], p:{cm:50}, cat:"Arduino add-ons", norot:true,
  stamp:function(p,t,els){ els.push({k:"R", a:t[0], b:t[3], r:330, part:p, role:"main"}); }};
D.neo = {n:"NeoPixel strip (8 LEDs)", t:[[-1,1],[0,1],[1,1]], tn:["GND","5V","DIN (data in)"], s:{px:null}, cat:"Arduino add-ons", norot:true,
  stamp:function(p,t,els){ var I = 0.001; (p.s.px || []).forEach(function(c){ I += (c[0] + c[1] + c[2]) / 255 * 0.02; }); els.push({k:"R", a:t[1], b:t[0], r:5 / I, part:p, role:"main"}); }};

/* ---------- geometry ---------- */
E.termPos = function(p){
  var d = D[p.t], rot = (p.rot || 0) & 3;
  return d.t.map(function(o){
    var x = p.f ? -o[0] : o[0], y = o[1], i;
    for(i = 0; i < rot; i++){ var nx = -y; y = x; x = nx; }
    return [p.x + x, p.y + y];
  });
};
var uid = 0;
E.newId = function(pre){ uid++; return (pre || "p") + Date.now().toString(36).slice(-4) + uid; };
E.make = function(type, x, y, rot, props, state){
  var d = D[type], p = {id:E.newId("p"), t:type, x:x, y:y, rot:rot || 0, f:false, p:{}, s:{}};
  var k; for(k in d.p) p.p[k] = d.p[k]; for(k in d.s) p.s[k] = d.s[k];
  for(k in props || {}) if(k === "f") p.f = props.f; else if(k === "lock" || k === "hide" || k === "label") p[k] = props[k]; else p.p[k] = props[k];
  for(k in state || {}) p.s[k] = state[k];
  return p;
};
E.clone = function(c){ return JSON.parse(JSON.stringify({parts:c.parts, wires:c.wires}, function(k, v){ return (k.charAt(0) === "_" || (k === "r" && typeof v === "object")) ? undefined : v; })); };

/* ---------- compile a circuit into elements on numbered nodes ---------- */
function compile(c, env){
  var ids = {}, pts = [], els = [];
  function node(q){ var k = q[0] + "," + q[1]; if(!(k in ids)){ ids[k] = pts.length; pts.push(q); } return ids[k]; }
  c.wires.forEach(function(w){ els.push({k:"R", a:node(w.a), b:node(w.b), r:RW, wire:w}); });
  var joins = [];
  c.parts.forEach(function(p){ var t = E.termPos(p).map(node); p._n = t; D[p.t].stamp(p, t, els, env); if(D[p.t].nets) D[p.t].nets(p).forEach(function(g){ joins.push(g.map(function(i){ return t[i]; })); }); });
  if(joins.length){
    /* join the nodes that are wired together inside a part (breadboard strips, shared pins) */
    var par = pts.map(function(_, i){ return i; });
    var find = function(a){ while(par[a] !== a){ par[a] = par[par[a]]; a = par[a]; } return a; };
    joins.forEach(function(g){ for(var i = 1; i < g.length; i++){ var ra = find(g[0]), rb = find(g[i]); if(ra !== rb) par[rb] = ra; } });
    var map = {}, n = 0, np = [], re = pts.map(function(_, i){ var r = find(i); if(!(r in map)){ map[r] = n++; np.push(pts[r]); } return map[r]; });
    els.forEach(function(e){ if(e.k === "Q"){ e.b = re[e.b]; e.c = re[e.c]; e.e = re[e.e]; } else { e.a = re[e.a]; e.b = re[e.b]; } });
    c.parts.forEach(function(p){ p._n = p._n.map(function(i){ return re[i]; }); });
    Object.keys(ids).forEach(function(k){ ids[k] = re[ids[k]]; });
    return {n:n, pts:np, ids:ids, els:els};
  }
  return {n:pts.length, pts:pts, ids:ids, els:els};
}

/* ---------- dense linear solve with partial pivoting ---------- */
function lsolve(A, b){
  var n = b.length, i, j, k;
  for(k = 0; k < n; k++){
    var piv = k, mx = Math.abs(A[k][k]);
    for(i = k + 1; i < n; i++){ var v = Math.abs(A[i][k]); if(v > mx){ mx = v; piv = i; } }
    if(mx < 1e-30) continue;
    if(piv !== k){ var tr = A[k]; A[k] = A[piv]; A[piv] = tr; var tb = b[k]; b[k] = b[piv]; b[piv] = tb; }
    var akk = A[k][k];
    for(i = k + 1; i < n; i++){
      var f = A[i][k] / akk; if(f === 0) continue;
      var Ai = A[i], Ak = A[k];
      for(j = k; j < n; j++) Ai[j] -= f * Ak[j];
      b[i] -= f * b[k];
    }
  }
  var x = new Array(n);
  for(i = n - 1; i >= 0; i--){ var s = b[i]; for(j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = Math.abs(A[i][i]) < 1e-30 ? 0 : s / A[i][i]; }
  return x;
}

/* ---------- solve the circuit (DC operating point with piecewise devices) ---------- */
E.solve = function(c, env){
  env = env || {light:0.7, temp:20};
  var cc = compile(c, env), N = cc.n, els = cc.els;
  c._cc = cc;
  /* which nodes are joined by wires (a net): used to check what is wired to what */
  var par = []; for(var pi = 0; pi < N; pi++) par[pi] = pi;
  var fnd = function(x){ while(par[x] !== x){ par[x] = par[par[x]]; x = par[x]; } return x; };
  els.forEach(function(e){ if(e.wire){ var ra = fnd(e.a), rb = fnd(e.b); if(ra !== rb) par[rb] = ra; } });
  cc.net = par.map(function(_, i){ return fnd(i); });
  if(!N){ c._v = []; return cc; }
  /* ground: negative terminal of the first battery, otherwise node 0 */
  var gnd = 0;
  for(var q = 0; q < els.length; q++) if(els[q].k === "V"){ gnd = els[q].b; break; }
  var idx = [], m = 0;
  for(var i = 0; i < N; i++) idx[i] = i === gnd ? -1 : m++;
  /* device states */
  els.forEach(function(e){ if(e.k === "D") e.on = e.part && e.part._don && e.part._don[e.role] || false; if(e.k === "Q"){ e.be = false; e.mode = "off"; var pq = e.part._q; if(pq){ e.be = pq.be; e.mode = pq.mode; } } });
  var v = null, it, VSAT = 0.1, RSAT = 2, VBE = 0.65, RBE = 40;
  for(it = 0; it < 80; it++){
    var A = [], b = [];
    for(i = 0; i < m; i++){ A.push(new Float64Array(m)); b.push(0); A[i][i] = GMIN; }
    var G = function(a, bb, g){ var ia = idx[a], ib = idx[bb]; if(ia >= 0) A[ia][ia] += g; if(ib >= 0) A[ib][ib] += g; if(ia >= 0 && ib >= 0){ A[ia][ib] -= g; A[ib][ia] -= g; } };
    var I = function(into, outof, cur){ var ia = idx[into], ib = idx[outof]; if(ia >= 0) b[ia] += cur; if(ib >= 0) b[ib] -= cur; };
    els.forEach(function(e){
      if(e.k === "R") G(e.a, e.b, 1 / e.r);
      else if(e.k === "V"){ G(e.a, e.b, 1 / e.r); I(e.a, e.b, e.v / e.r); }
      else if(e.k === "D"){ if(e.on){ var g = 1 / e.ron; G(e.a, e.b, g); I(e.a, e.b, g * e.vf); } else G(e.a, e.b, GMIN); }
      else if(e.k === "Q"){
        if(e.be){ var gb = 1 / RBE; G(e.b, e.e, gb); I(e.b, e.e, gb * VBE); } else G(e.b, e.e, GMIN);
        if(e.mode === "act"){
          var kq = e.beta / RBE, ic = idx[e.c], ie = idx[e.e], ibb = idx[e.b];
          /* current from C to E = kq*(vB - vE - VBE) */
          if(ic >= 0){ if(ibb >= 0) A[ic][ibb] += kq; if(ie >= 0) A[ic][ie] -= kq; b[ic] += kq * VBE; }
          if(ie >= 0){ if(ibb >= 0) A[ie][ibb] -= kq; A[ie][ie] += kq; b[ie] -= kq * VBE; }
          G(e.c, e.e, GMIN);
        } else if(e.mode === "sat"){ var gs = 1 / RSAT; G(e.c, e.e, gs); I(e.c, e.e, gs * VSAT); }
        else G(e.c, e.e, GMIN);
      }
    });
    var x = lsolve(A, b);
    v = []; for(i = 0; i < N; i++) v[i] = idx[i] < 0 ? 0 : x[idx[i]];
    /* check device states */
    var bad = [];
    els.forEach(function(e){
      if(e.k === "D"){
        var vd = v[e.a] - v[e.b];
        if(e.on){ if((vd - e.vf) / e.ron < -1e-7) bad.push([e, "D", Math.abs(vd - e.vf)]); }
        else if(vd > e.vf + 1e-6) bad.push([e, "D", vd - e.vf]);
      } else if(e.k === "Q"){
        var vbe = v[e.b] - v[e.e], vce = v[e.c] - v[e.e];
        var ib = e.be ? (vbe - VBE) / RBE : 0, want = e.mode;
        if(e.be && ib < -1e-9) bad.push([e, "be", -ib]);
        else if(!e.be && vbe > VBE + 1e-6) bad.push([e, "be", vbe - VBE]);
        else if(e.be){
          if(e.mode === "off") want = "act";
          else if(e.mode === "act" && vce < VSAT - 1e-6) want = "sat";
          else if(e.mode === "sat" && (vce - VSAT) / RSAT > e.beta * ib + 1e-9) want = "act";
          if(want !== e.mode) bad.push([e, "mode", 1, want]);
        } else if(e.mode !== "off") bad.push([e, "mode", 1, "off"]);
      }
    });
    if(!bad.length) break;
    if(it > 25){ bad.sort(function(p1, p2){ return p2[2] - p1[2]; }); bad = [bad[0]]; }
    bad.forEach(function(x2){ var e = x2[0]; if(x2[1] === "D") e.on = !e.on; else if(x2[1] === "be"){ e.be = !e.be; if(!e.be) e.mode = "off"; } else e.mode = x2[3]; });
  }
  c._v = v; c._it = it;
  /* currents */
  els.forEach(function(e){
    if(e.k === "R") e.i = (v[e.a] - v[e.b]) / e.r;
    else if(e.k === "V") e.i = (e.v - (v[e.a] - v[e.b])) / e.r;          /* current out of + into the circuit */
    else if(e.k === "D") e.i = e.on ? (v[e.a] - v[e.b] - e.vf) / e.ron : 0;
    else if(e.k === "Q"){ e.ib = e.be ? Math.max(0, (v[e.b] - v[e.e] - VBE) / RBE) : 0; e.ic = e.mode === "act" ? e.beta * e.ib : e.mode === "sat" ? Math.max(0, (v[e.c] - v[e.e] - VSAT) / RSAT) : 0; }
    if(e.wire) e.wire._i = e.i;
    if(e.part){
      var pp = e.part; pp._e = pp._e || {}; pp._e[e.role] = e;
      if(e.k === "D"){ pp._don = pp._don || {}; pp._don[e.role] = e.on; }
      if(e.k === "Q") pp._q = {be:e.be, mode:e.mode};
    }
  });
  /* readings for each part */
  c.parts.forEach(function(p){ E.read(p, v); });
  return cc;
};
E.read = function(p, v){
  var t = p._n || [], e = p._e || {}, r = p.r = {};
  var V = function(i){ return v[t[i]] || 0; };
  if(t.length === 2){ r.v = V(0) - V(1); r.i = e.main ? e.main.i : 0; }
  switch(p.t){
    case "cell": case "battery": r.i = e.main ? e.main.i : 0; r.v = V(0) - V(1); r.short = r.i > 2.5; break;
    case "led": r.on = !p.s.blown && r.i > 0.0015; r.b = p.s.blown ? 0 : Math.max(0, Math.min(1.25, r.i / 0.015)); break;
    case "bulb": r.p = r.v * r.i; r.b = p.s.blown ? 0 : Math.max(0, Math.min(1.4, Math.abs(r.p) / 1.8)); r.on = r.b > 0.04; break;
    case "buzzer": r.on = r.i > 0.004; break;
    case "motor": r.speed = Math.abs(r.i) > 0.02 ? r.v / 6 : 0; r.on = r.speed !== 0; break;
    case "pot": r.vw = V(2); r.i = e.aw ? e.aw.i : 0; break;
    case "npn": var q = e.main || {}; r.ib = q.ib || 0; r.ic = q.ic || 0; r.mode = q.mode || "off"; r.vbe = V(0) - V(2); r.vce = V(1) - V(2); r.on = r.ic > 0.0005; break;
    case "relay": r.icoil = e.coil ? e.coil.i : 0; break;
    case "uno": r.pinI = {}; r.over = []; Object.keys(e).forEach(function(k){ if(k.charAt(0) === "p" && e[k].k === "V"){ var pi = +k.slice(1), cur = e[k].i; r.pinI[pi] = cur; if(Math.abs(cur) > 0.04) r.over.push(pi); } }); r.i5 = e.v5 ? e.v5.i : 0; r.short5 = r.i5 > 0.5; break;
    case "track": r.im = e.motor ? e.motor.i : 0; r.vm = V(3) - V(4); r.speed = Math.abs(r.im) > 0.02 ? r.vm / 6 : 0; break;
  }
  if(p.t === "ldr" || p.t === "therm" || p.t === "resistor"){ r.R = Math.abs(r.i) > 1e-12 ? r.v / r.i : null; }
};

/* ---------- time step: blow LEDs, move the motor drive, switch relays ---------- */
E.step = function(c, env, dt){
  var changed = false, events = [];
  c.parts.forEach(function(p){
    var r = p.r || {};
    if(p.t === "led" && !p.s.blown){
      if(r.i > 0.05){ p._over = (p._over || 0) + dt; if(p._over > 0.15){ p.s.blown = true; changed = true; events.push(["blown", p]); } } else p._over = 0;
    }
    if(p.t === "bulb" && !p.s.blown){
      if(r.p > 4.5){ p._over = (p._over || 0) + dt; if(p._over > 0.4){ p.s.blown = true; changed = true; events.push(["blown", p]); } } else p._over = 0;
    }
    if(p.t === "relay"){
      var ic = Math.abs(r.icoil || 0);
      if(!p.s.on && ic > 0.02){ p.s.on = true; changed = true; events.push(["click", p]); }
      else if(p.s.on && ic < 0.01){ p.s.on = false; changed = true; events.push(["click", p]); }
    }
    if(p.t === "track"){
      var old = p.s.x, wasL = old <= 0.005, wasR = old >= 0.995;
      p.s.x = Math.max(0, Math.min(1, old + (r.speed || 0) * dt * 0.28));
      if((p.s.x <= 0.005) !== wasL || (p.s.x >= 0.995) !== wasR){ changed = true; events.push(["limit", p]); }
    }
  });
  if(changed) E.solve(c, env);
  return events;
};

/* ---------- run a copy of a circuit for testing goals ---------- */
E.sim = function(c, env, setup, seconds){
  var k = E.clone(c); k.parts.forEach(function(p){ delete p._don; delete p._q; delete p._e; });
  var en = {light:env.light, temp:env.temp};
  if(setup) setup(k, en);
  E.solve(k, en);
  var t = 0, dt = 0.02;
  while(t < (seconds || 0)){ E.step(k, en, dt); t += dt; }
  if(seconds) E.solve(k, en);
  return k;
};
E.of = function(c, type){ return c.parts.filter(function(p){ return p.t === type; }); };

/* ---------- connectivity helpers for checking circuits ---------- */
E.terminalUse = function(c){
  var count = {};
  c.wires.forEach(function(w){ [w.a, w.b].forEach(function(q){ var k = q[0] + "," + q[1]; count[k] = (count[k] || 0) + 1; }); });
  c.parts.forEach(function(p){ E.termPos(p).forEach(function(q){ var k = q[0] + "," + q[1]; count[k] = (count[k] || 0) + 1; }); });
  return count;
};
})();
