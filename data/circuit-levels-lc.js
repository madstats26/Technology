/* Leaving Cert circuit simulator levels. Loaded after data/circuit-levels.js: reuses its circuits and levels,
   adds Leaving Cert exam links, and adds "measure and calculate" levels. Replaces window.CIRCUIT_LEVELS for this page. */
(function(){
var JC = window.CIRCUIT_LEVELS || [], byId = {};
JC.forEach(function(l){ byId[l.id] = l; });
function clone(o){ return JSON.parse(JSON.stringify(o)); }
function part(c, t, n){ return c.parts.filter(function(p){ return p.t === t; })[n || 0]; }
function resByValue(c, r){ return c.parts.filter(function(p){ return p.t === "resistor" && p.p && +p.p.r === r; })[0]; }
function from(id, year, link, extra){ var L = byId[id]; if(!L) return null; var o = {}; for(var k in L) o[k] = L[k];
  o.id = "lc-" + id; o.year = year; o.intro = '<p class="tag"><b>Leaving Cert link:</b> ' + link + '</p>' + (L.intro || "") + (extra || ""); return o; }
var NIGHT = byId["y2-dark"] && byId["y2-dark"].target, STREET = byId["p-street"] && byId["p-street"].target, FAN = byId["p-fan"] && byId["p-fan"].target;

var LV = [];
/* ---- 6: exam circuits to build ---- */
[["p-street", "2019 Section B Q2(b)(ii) asked for exactly this: a circuit that detects falling light and switches a mains motor. Learn it: divider → transistor → relay with a flyback diode → separate load circuit."],
 ["p-fan", "A temperature-controlled relay driver. In Section C, explain why the thermistor goes at the top of the divider, and why the relay isolates the motor."],
 ["p-overheat", "The thermistor alarm: a potential divider into a transistor switch. You may be asked to calculate V<sub>out</sub>, or to say what the variable resistor does (it sets the switching point)."],
 ["p-frost", "A cold-activated warning: the same divider, with the thermistor at the bottom. Swapping the sensor's position swaps when it switches."],
 ["p-drawer", "A light-activated alarm: the LDR at the top of the divider."],
 ["y2-motor", "Reversing a DC motor with a DPDT switch (or relay). A standard part of Electronics and Control questions on motors."],
 ["y2-limit", "Limit switches and diodes on a motor drive: a classic for a sliding gate or barrier, and useful in your own project."],
 ["y2-latch", "A self-latching relay. Explain how the relay's own contact keeps the coil powered after the push-to-make is released."]
].forEach(function(x){ var o = from(x[0], 6, x[1]); if(o) LV.push(o); });

/* ---- 7: measure and calculate ---- */
if(NIGHT) LV.push({id:"lc-measure-transistor", year:7, kind:"explore", title:"Transistor switch: the numbers", blurb:"Measure, then calculate the base current and gain.", board:[15,11], lockAll:true, tool:"meter", light:0.1, start:clone(NIGHT),
 intro:'<p class="tag"><b>Leaving Cert link:</b> h<sub>FE</sub> = I<sub>C</sub> ÷ I<sub>B</sub> and base-current calculations come up in Section C (Electronics and Control), as in 2024 A4 (Darlington pair).</p><p>This is the night light, in the dark. Use the <b>🔎 meter</b> to take the readings, then calculate.</p><p class="tag">Voltage: tap one end of a part (red probe), then the other end (black probe). Current: tap the part itself.</p>',
 questions:[
  {q:"Measure the voltage across the 1 kΩ base resistor.", num:function(c){ var r = resByValue(c, 1000); return r && r.r ? Math.abs(r.r.v) : 0; }, unit:"V", tol:0.06, ok:"Correct."},
  {q:"Use Ohm's law to calculate the base current, in µA. (I = V ÷ R)", num:function(c){ var q = part(c, "npn"); return q && q.r ? q.r.ib * 1e6 : 0; }, unit:"µA", tol:0.08, ok:"Correct. A tiny base current…"},
  {q:"Measure the current through the LED (the collector current), in mA.", num:function(c){ var l = part(c, "led"); return l && l.r ? Math.abs(l.r.i) * 1000 : 0; }, unit:"mA", tol:0.06, ok:"…controls a much bigger collector current."},
  {q:"Calculate I<sub>C</sub> ÷ I<sub>B</sub>.", num:function(c){ var q = part(c, "npn"); return q && q.r && q.r.ib ? q.r.ic / q.r.ib : 0; }, unit:"", tol:0.1, ok:"Correct. The transistor is switched fully on (saturated), so this is less than its maximum gain h<sub>FE</sub>: the LED and its resistor limit the current."},
  {q:"The transistor switches on when V<sub>BE</sub> reaches about…", o:["0.7 V","1.4 V","5 V","9 V"], a:0, e:"0.7 V for a silicon transistor. A Darlington pair needs about 1.4 V (two base-emitter junctions)."}],
 well:"A small base current switches a large collector current: that's why a transistor can drive an LED, a buzzer or a relay from a sensor."});

if(NIGHT) LV.push({id:"lc-measure-divider", year:7, kind:"explore", title:"Potential divider: find the LDR", blurb:"Use V = IR to work out a sensor's resistance.", board:[15,11], lockAll:true, tool:"meter", light:0.4, start:clone(NIGHT),
 intro:'<p class="tag"><b>Leaving Cert link:</b> V<sub>out</sub> = V<sub>in</sub> × R2 ÷ (R1 + R2), as in 2020 A5 and 2026 A3.</p><p>Set the light slider wherever you like, then measure the LDR and work out its resistance. Change the light and do it again: watch the resistance change.</p>',
 questions:[
  {q:"Measure the voltage across the LDR.", num:function(c){ var l = part(c, "ldr"); return l && l.r ? Math.abs(l.r.v) : 0; }, unit:"V", tol:0.06, ok:"Correct."},
  {q:"Measure the current through the LDR, in mA.", num:function(c){ var l = part(c, "ldr"); return l && l.r ? Math.abs(l.r.i) * 1000 : 0; }, unit:"mA", tol:0.08, ok:"Correct."},
  {q:"Calculate the LDR's resistance, in kΩ. (R = V ÷ I)", num:function(c){ var l = part(c, "ldr"); return l && l.r && l.r.R ? Math.abs(l.r.R) / 1000 : 0; }, unit:"kΩ", tol:0.1, ok:"Correct."},
  {q:"As it gets darker, the LDR's resistance…", o:["rises, so its share of the voltage rises","falls, so its share of the voltage rises","stays the same"], a:0, e:"Darker → higher resistance → bigger share of the 9 V across the bottom of the divider → the transistor switches on."}],
 well:"Every sensing circuit is a potential divider: the sensor changes resistance, so the voltage at the middle changes."});

if(STREET) LV.push({id:"lc-measure-relay", year:7, kind:"explore", title:"Relay driver: coil and load", blurb:"Measure the coil current and the lamp power.", board:[20,12], lockAll:true, tool:"meter", light:0.08, start:clone(STREET),
 intro:'<p class="tag"><b>Leaving Cert link:</b> the relay isolates a low-current control circuit from a high-current load. The flyback diode protects the transistor. Both are explained in Section C answers.</p><p>It is dark, so the lamp is on. Measure, then answer.</p>',
 questions:[
  {q:"Measure the current through the relay coil (tap the relay), in mA.", num:function(c){ var r = part(c, "relay"); return r && r.r ? Math.abs(r.r.icoil) * 1000 : 0; }, unit:"mA", tol:0.08, ok:"Correct: a small current in the coil…"},
  {q:"Measure the voltage across the lamp and the current through it, then calculate the lamp's power, in W.", num:function(c){ var b = part(c, "bulb"); return b && b.r ? Math.abs(b.r.p) : 0; }, unit:"W", tol:0.1, ok:"…switches a much bigger load through separate contacts."},
  {q:"Why is a diode fitted across the relay coil?", o:["To absorb the voltage spike (back EMF) when the coil switches off, protecting the transistor","To make the relay switch faster","To stop the lamp flickering","To reduce the battery voltage"], a:0, e:"Switching off a coil creates a large reverse voltage. The diode gives it a safe path."},
  {q:"Why use a relay instead of letting the transistor drive the lamp directly?", o:["The relay contacts can switch a larger current or a separate (even mains) circuit, isolated from the electronics","Relays are cheaper than transistors","A transistor can't switch anything on"], a:0, e:"Isolation and current handling are the two key points."}],
 well:"Sensing → switching → isolation → load: the shape of nearly every control circuit in Section C."});

/* ---- 8: Arduino control ---- */
[["pa-thermo", "Programmable control: read an analogue sensor (A/D conversion), compare it with a set value, switch an output."],
 ["pa-dimmer", "Analogue input → PWM output. Useful for motor speed control in your project."],
 ["pa-servo", "Servo control: a set angle from a sensor or knob. Good for project mechanisms."],
 ["ard-parking", "An ultrasonic distance sensor and a warning output: a closed-loop sensing system."],
 ["ard-barrier", "A button, a servo and an LCD: a complete control system you could adapt for your project."],
 ["pa-lightbar", "Reading an analogue input and showing it on several outputs."]
].forEach(function(x){ var o = from(x[0], 8, x[1]); if(o) LV.push(o); });

window.CIRCUIT_LEVELS = LV;
window.CIRCUIT_GROUPS = [[6, "Exam circuits: build them"], [7, "Measure and calculate"], [8, "Arduino: programmable control"]];
window.CIRCUIT_TITLE = "Circuit simulator: Leaving Cert";
})();
