/* Arduino libraries for the circuit lab: Servo, LiquidCrystal_I2C, Adafruit_NeoPixel, NewPing,
   plus pulseIn for the ultrasonic sensor, and the blocks for them.
   A part only responds when it is wired to the Arduino the way a real one must be. */
(function(){
"use strict";
var Lab = window.CircuitLab, A = window.ArduinoSim, E = window.CircuitEngine, T = window.TECH;
if(!Lab || !A) return;
var P2T = E.UNO_PIN2T;
function S(){ return Lab.S; }
function uno(){ return E.of(S().c, "uno")[0] || null; }
function V(node){ var v = S().c._v || []; return v[node] || 0; }
function net(n){ var cc = S().c._cc; return cc && cc.net && n >= 0 ? cc.net[n] : n; }
function pinNode(k){ var u = uno(); return u && u._n ? net(u._n[P2T[k]]) : -1; }
function nodeOf(p, i){ return p._n ? net(p._n[i]) : -2; }
function powered(p, vcc, gnd){ return p._n && V(p._n[vcc]) - V(p._n[gnd]) > 4; }
function anyPinOn(node){ for(var k = 0; k <= 19; k++) if(pinNode(k) === node) return k; return -1; }

/* objects created by the running program */
var L = {servos:{}, lcds:[], strips:[], started:0};
function reset(){ L.servos = {}; L.lcds = []; L.strips = []; L.started = 0; }
Lab.onRun = function(){ reset(); var u = uno(); if(u) u._lib = L; };
Lab.onStop = function(){ reset(); S().c.parts.forEach(function(p){ if(p.t === "lcd"){ p.s.lines = ["",""]; } if(p.t === "neo") p.s.px = null; }); S().dirty = true; S().needSolve = true; };

function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
A.LIBS["Servo.h"] = {classes:{Servo:function(args, hw, run){
  var o = {cls:"Servo", pin:null, angle:90};
  o.methods = {
    attach:function(a){ o.pin = a[0]; hw.pinMode(o.pin, 1); var st = Lab.pinState(o.pin); if(st){ st.pwm = 19; st.v = 1; } S().needSolve = true; L.servos[o.pin] = o.angle; return 1; },
    write:function(a, line){ var v = a[0]; o.angle = v > 180 ? clamp(Math.round((v - 544) * 180 / (2400 - 544)), 0, 180) : clamp(Math.round(v), 0, 180); if(o.pin === null) run.warn("servo" + line, "Line " + line + ": the servo isn't attached yet. Add myServo.attach(9); in setup()."); else L.servos[o.pin] = o.angle; },
    writeMicroseconds:function(a){ o.angle = clamp(Math.round((a[0] - 544) * 180 / (2400 - 544)), 0, 180); if(o.pin !== null) L.servos[o.pin] = o.angle; },
    read:function(){ return {v:o.angle, t:A.T.int}; },
    attached:function(){ return {v:o.pin !== null ? 1 : 0, t:A.T.bool}; },
    detach:function(){ if(o.pin !== null) delete L.servos[o.pin]; o.pin = null; }
  };
  return o;
}}};

A.LIBS["LiquidCrystal_I2C.h"] = {classes:{LiquidCrystal_I2C:function(args){
  var cols = args[1] || 16, rows = args[2] || 2;
  var o = {cls:"LiquidCrystal_I2C", cols:cols, rows:rows, buf:[], x:0, y:0, back:false, on:true, init:false};
  function blank(){ o.buf = []; for(var r = 0; r < rows; r++) o.buf.push(new Array(cols + 1).join(" ")); o.x = 0; o.y = 0; }
  blank();
  function put(text){ for(var i = 0; i < text.length; i++){ if(o.y >= rows) break; if(o.x < cols){ var line = o.buf[o.y]; o.buf[o.y] = line.slice(0, o.x) + text[i] + line.slice(o.x + 1); } o.x++; } }
  o.methods = {
    init:function(){ o.init = true; blank(); }, begin:function(){ o.init = true; blank(); },
    backlight:function(){ o.back = true; }, noBacklight:function(){ o.back = false; },
    clear:function(){ blank(); }, home:function(){ o.x = 0; o.y = 0; },
    setCursor:function(a){ o.x = Math.max(0, a[0]); o.y = Math.max(0, a[1]); },
    print:function(a, line, ta){ var t = !ta.length ? "" : ta.length === 2 && ta[0].t.k === "float" ? ta[0].v.toFixed(ta[1].v) : A.fmt(ta[0]); put(t); return t.length; },
    write:function(a){ put(String.fromCharCode(a[0] & 255)); },
    display:function(){ o.on = true; }, noDisplay:function(){ o.on = false; },
    cursor:function(){}, noCursor:function(){}, blink:function(){}, noBlink:function(){},
    scrollDisplayLeft:function(){ o.buf = o.buf.map(function(l){ return l.slice(1) + " "; }); },
    scrollDisplayRight:function(){ o.buf = o.buf.map(function(l){ return " " + l.slice(0, -1); }); }
  };
  if(!o.init){ /* nothing shows until init() */ }
  L.lcds.push(o);
  return o;
}}};

A.LIBS["Adafruit_NeoPixel.h"] = {classes:{Adafruit_NeoPixel:function(args){
  var n = args[0] || 8, o = {cls:"Adafruit_NeoPixel", n:n, pin:args[1], px:[], shown:[], bright:255, begun:false};
  for(var i = 0; i < n; i++){ o.px.push([0,0,0]); o.shown.push([0,0,0]); }
  function rgb(a){ if(a.length >= 3) return [a[0] & 255, a[1] & 255, a[2] & 255]; var c = a[0] >>> 0; return [(c >> 16) & 255, (c >> 8) & 255, c & 255]; }
  o.methods = {
    begin:function(){ o.begun = true; if(o.pin !== undefined) Lab.HW.pinMode(o.pin, 1); },
    show:function(){ var k = o.bright / 255; o.shown = o.px.map(function(c){ return [Math.round(c[0] * k), Math.round(c[1] * k), Math.round(c[2] * k)]; }); },
    clear:function(){ o.px = o.px.map(function(){ return [0,0,0]; }); },
    setPixelColor:function(a, line){ var i = a[0]; if(i < 0 || i >= o.n) return; o.px[i] = rgb(a.slice(1)); },
    fill:function(a){ var c = rgb([a[0] || 0]), first = a[1] || 0, cnt = a[2] || o.n; for(var i = first; i < Math.min(o.n, first + cnt); i++) o.px[i] = c.slice(); },
    Color:function(a){ return {v:((a[0] & 255) * 65536 + (a[1] & 255) * 256 + (a[2] & 255)), t:A.T.ulong}; },
    setBrightness:function(a){ o.bright = clamp(a[0], 0, 255); },
    numPixels:function(){ return {v:o.n, t:A.T.int}; },
    getPixelColor:function(a){ var c = o.px[a[0]] || [0,0,0]; return {v:c[0] * 65536 + c[1] * 256 + c[2], t:A.T.ulong}; },
    setPin:function(a){ o.pin = a[0]; }
  };
  L.strips.push(o);
  return o;
}}};

/* ultrasonic echo timing */
function echoUs(k){
  var u = uno(); if(!u) return null;
  var found = null;
  S().c.parts.forEach(function(p){ if(p.t === "ultra" && p._n && nodeOf(p, 2) === pinNode(k)) found = p; });
  if(!found) return {err:"nothing"};
  if(!powered(found, 0, 3)) return {err:"power"};
  if(anyPinOn(nodeOf(found, 1)) < 0) return {err:"trig"};
  var cm = found.p.cm; if(cm < 2 || cm > 400) return {err:"range"};
  return {us:Math.round(cm * 58.3)};
}
Lab.pulseIn = function(k, level, timeout){
  var r = echoUs(k), run = S().ard;
  if(r && r.us) return {us:r.us, wait:r.us};
  if(run && r){ run.warn("pulse" + k, r.err === "nothing" ? "pulseIn on pin " + k + " got no pulse. Is the sensor's Echo pin wired to pin " + k + "?" : r.err === "power" ? "The ultrasonic sensor has no power. Wire VCC to 5V and GND to GND." : r.err === "trig" ? "The sensor's Trig pin isn't wired to the Arduino." : "The object is out of range (2 to 400 cm)."); }
  return {us:0, wait:Math.min(timeout || 1000000, 1000000)};
};
A.LIBS["NewPing.h"] = {classes:{NewPing:function(args){
  var trig = args[0], echo = args[1], max = args[2] || 500, o = {cls:"NewPing"};
  function ping(){ Lab.HW.pinMode(trig, 1); var r = Lab.pulseIn(echo, 1, max * 58); return r; }
  o.methods = {
    ping_cm:function(){ var r = ping(); var cm = r.us ? Math.round(r.us / 57) : 0; return {value:{v:cm > max ? 0 : cm, t:A.T.ulong}, wait:Math.max(r.wait, 1) / 1000}; },
    ping_in:function(){ var r = ping(); return {value:{v:r.us ? Math.round(r.us / 146) : 0, t:A.T.ulong}, wait:Math.max(r.wait, 1) / 1000}; },
    ping:function(){ var r = ping(); return {value:{v:r.us, t:A.T.ulong}, wait:Math.max(r.wait, 1) / 1000}; },
    convert_cm:function(a){ return {v:Math.round(a[0] / 57), t:A.T.ulong}; }
  };
  return o;
}}};

/* every frame: move servos, update screens and LED strips */
Lab.onFrame = function(dt){
  var st = S(), c = st.c, u = uno(), run = st.ard, changed = false;
  if(run) L.started += dt;
  c.parts.forEach(function(p){
    if(!p._n) return;
    if(p.t === "servo"){
      var target, k = anyPinOn(nodeOf(p, 2));
      if(run && k >= 0 && L.servos[k] !== undefined && powered(p, 1, 0)) target = L.servos[k];
      var was = !!p._moving;
      if(target !== undefined && Math.abs(target - p.s.angle) > 0.3){ var step = 400 * dt; p.s.angle += clamp(target - p.s.angle, -step, step); p._moving = true; changed = true; }
      else { if(target !== undefined && p.s.angle !== target){ p.s.angle = target; changed = true; } p._moving = false; }
      if(was !== p._moving) st.needSolve = true;
      if(run && L.started > 1.5 && Object.keys(L.servos).length && (k < 0 || L.servos[k] === undefined)) run.warn("servowire", "Your code is driving a servo, but this servo's orange signal wire isn't on that pin.");
      if(run && L.started > 1.5 && target === undefined && k >= 0 && L.servos[k] !== undefined && !powered(p, 1, 0)) run.warn("servopow", "The servo has no power. Wire red to 5V and brown to GND.");
    }
    if(p.t === "lcd"){
      var pw = powered(p, 1, 0), wired = u && nodeOf(p, 2) === pinNode(18) && nodeOf(p, 3) === pinNode(19), o = run && L.lcds.filter(function(x){ return x.init; })[0];
      var lines = pw && wired && o && o.on ? o.buf.slice(0, 2) : ["",""], back = pw && (!o || !wired || o.back);
      if(JSON.stringify(lines) !== JSON.stringify(p.s.lines) || back !== p.s.back){ p.s.lines = lines; if(back !== p.s.back) st.needSolve = true; p.s.back = back; changed = true; }
      if(run && o && L.started > 1.5 && !(pw && wired)) run.warn("lcdwire", !pw ? "The LCD has no power. Wire VCC to 5V and GND to GND." : "The LCD isn't showing your text. Wire SDA to A4 and SCL to A5.");
    }
    if(p.t === "neo"){
      var s2 = run && L.strips.filter(function(x){ return x.begun && pinNode(x.pin) === nodeOf(p, 2); })[0], px = s2 && powered(p, 1, 0) ? s2.shown.slice(0, 8) : null;
      if(JSON.stringify(px) !== JSON.stringify(p.s.px)){ p.s.px = px; changed = true; st.needSolve = true; }
      if(run && L.strips.length && L.started > 1.5 && !s2) run.warn("neowire", "The NeoPixel strip isn't lighting. Its DIN must go to pin " + L.strips[0].pin + ", 5V to 5V and GND to GND. Did you call strip.begin() and strip.show()?");
    }
  });
  if(changed) st.dirty = true;
};

/* ---------- blocks for the libraries ---------- */
var B = window.Blockly, gen = Lab.blockGen, O = Lab.blockOrder;
if(!B || !gen) return;
var DP = []; for(var i = 2; i <= 13; i++) DP.push([String(i), String(i)]);
var PWM = [["~9","9"],["~10","10"],["~3","3"],["~5","5"],["~6","6"],["~11","11"]];
var COL = "#ef4444";
B.defineBlocksWithJsonArray([
  {type:"ard_servo", message0:"set servo on pin %1 to %2 degrees", args0:[{type:"field_dropdown", name:"PIN", options:PWM.concat(DP.filter(function(d){ return ["3","5","6","9","10","11"].indexOf(d[1]) < 0; }))}, {type:"input_value", name:"A", check:"Number"}], inputsInline:true, previousStatement:null, nextStatement:null, colour:COL, tooltip:"Turns the servo to an angle from 0 to 180 degrees. (Servo library)"},
  {type:"ard_lcd_print", message0:"LCD: print %1 at column %2 row %3", args0:[{type:"input_value", name:"V"}, {type:"input_value", name:"C", check:"Number"}, {type:"input_value", name:"R", check:"Number"}], inputsInline:true, previousStatement:null, nextStatement:null, colour:COL, tooltip:"Shows text or a number on the LCD. Columns go 0 to 15, rows 0 and 1. (LiquidCrystal_I2C library)"},
  {type:"ard_lcd_clear", message0:"LCD: clear the screen", previousStatement:null, nextStatement:null, colour:COL},
  {type:"ard_distance", message0:"distance in cm (trig pin %1, echo pin %2)", args0:[{type:"field_dropdown", name:"T", options:DP.slice(5).concat(DP.slice(0,5))}, {type:"field_dropdown", name:"E", options:DP.slice(4).concat(DP.slice(0,4))}], output:"Number", colour:COL, tooltip:"Reads the ultrasonic sensor (HC-SR04). Gives the distance to the object in centimetres."},
  {type:"ard_neo_set", message0:"strip on pin %1: set LED %2 to red %3 green %4 blue %5", args0:[{type:"field_dropdown", name:"PIN", options:DP.slice(4).concat(DP.slice(0,4))}, {type:"input_value", name:"I", check:"Number"}, {type:"input_value", name:"R", check:"Number"}, {type:"input_value", name:"G", check:"Number"}, {type:"input_value", name:"B", check:"Number"}], inputsInline:true, previousStatement:null, nextStatement:null, colour:COL, tooltip:"LEDs are numbered 0 to 7. Colours go from 0 to 255. Use 'show' to light them up. (Adafruit_NeoPixel library)"},
  {type:"ard_neo_show", message0:"strip on pin %1: %2", args0:[{type:"field_dropdown", name:"PIN", options:DP.slice(4).concat(DP.slice(0,4))}, {type:"field_dropdown", name:"DO", options:[["show","show"],["clear all","clear"]]}], previousStatement:null, nextStatement:null, colour:COL}
]);
function once(list, line){ if(list.indexOf(line) < 0) list.push(line); }
var F = gen.forBlock;
function v(b, n){ return gen.valueToCode(b, n, O.NONE) || "0"; }
F.ard_servo = function(b){ var p = b.getFieldValue("PIN"), st = gen.st; st.inc["Servo.h"] = 1; st.glob["servo" + p] = "Servo servo" + p + ";"; once(st.setup, "servo" + p + ".attach(" + p + ");"); return "servo" + p + ".write(" + v(b, "A") + ");\n"; };
function lcdUse(){ var st = gen.st; st.inc["Wire.h"] = 1; st.inc["LiquidCrystal_I2C.h"] = 1; st.glob.lcd = "LiquidCrystal_I2C lcd(0x27, 16, 2);"; once(st.setup, "lcd.init();"); once(st.setup, "lcd.backlight();"); }
F.ard_lcd_print = function(b){ lcdUse(); return "lcd.setCursor(" + v(b, "C") + ", " + v(b, "R") + ");\nlcd.print(" + (gen.valueToCode(b, "V", O.NONE) || '""') + ");\n"; };
F.ard_lcd_clear = function(){ lcdUse(); return "lcd.clear();\n"; };
F.ard_distance = function(b){ var t = b.getFieldValue("T"), e = b.getFieldValue("E"), st = gen.st; st.out[t] = 1; st.inp[e] = "INPUT";
  st.funcs.dist = "long readDistanceCm(int trigPin, int echoPin) {\n  digitalWrite(trigPin, LOW);\n  delayMicroseconds(2);\n  digitalWrite(trigPin, HIGH);\n  delayMicroseconds(10);\n  digitalWrite(trigPin, LOW);\n  long duration = pulseIn(echoPin, HIGH);\n  return duration * 0.034 / 2;\n}\n";
  return ["readDistanceCm(" + t + ", " + e + ")", O.ATOMIC]; };
function neoUse(p){ var st = gen.st; st.inc["Adafruit_NeoPixel.h"] = 1; st.glob["strip" + p] = "Adafruit_NeoPixel strip" + p + "(8, " + p + ", NEO_GRB + NEO_KHZ800);"; once(st.setup, "strip" + p + ".begin();"); return "strip" + p; }
F.ard_neo_set = function(b){ var n = neoUse(b.getFieldValue("PIN")); return n + ".setPixelColor(" + v(b, "I") + ", " + n + ".Color(" + v(b, "R") + ", " + v(b, "G") + ", " + v(b, "B") + "));\n"; };
F.ard_neo_show = function(b){ var n = neoUse(b.getFieldValue("PIN")); return n + "." + b.getFieldValue("DO") + "();\n"; };
function sh(n){ return {shadow:{type:"math_number", fields:{NUM:n}}}; }
Lab.blockToolbox.contents.splice(6, 0, {kind:"category", name:"🧩 Add-ons", colour:COL, contents:[
  {kind:"block", type:"ard_servo", inputs:{A:sh(90)}},
  {kind:"block", type:"ard_lcd_print", inputs:{V:{shadow:{type:"text", fields:{TEXT:"Hello!"}}}, C:sh(0), R:sh(0)}},
  {kind:"block", type:"ard_lcd_clear"},
  {kind:"block", type:"ard_distance"},
  {kind:"block", type:"ard_neo_set", inputs:{I:sh(0), R:sh(255), G:sh(0), B:sh(0)}},
  {kind:"block", type:"ard_neo_show"}]});
})();
