/* Circuit lab levels and sandbox examples.
   parts: [type, x, y, rotation (0-3), props, state]   wires: lists of grid points joined by wires ({d:[a,b]} = a straight diagonal wire)
   kind: build, s2b (schematic to build), b2s (build to schematic), fault (spot the fault), explore */
(function(){
var H = function(){ return window.CircuitLab.H; };
function ledsOn(c){ return c.parts.filter(function(p){ return p.t === "led" && p.r && p.r.on; }); }
function safeLit(c){ var on = ledsOn(c); return on.length > 0 && on.every(function(p){ return p.r.i >= 0.005 && p.r.i <= 0.025; }) && !c.parts.some(function(p){ return p.t === "led" && p.s.blown; }); }
function sim(setup, secs){ return H().sim(setup, secs); }
function setAll(t, k, v){ return function(c){ c.parts.forEach(function(p){ if(p.t === t) p.s[k] = v; }); }; }
function lightIs(L){ return function(c, env){ env.light = L; }; }
function tempIs(t){ return function(c, env){ env.temp = t; }; }
function has(c, t){ return c.parts.some(function(p){ return p.t === t; }); }
function motorSpeed(c){ var m = c.parts.filter(function(p){ return p.t === "motor"; })[0]; return m && m.r ? m.r.speed : 0; }
function track(c){ return c.parts.filter(function(p){ return p.t === "track"; })[0]; }
function relay(c){ return c.parts.filter(function(p){ return p.t === "relay"; })[0]; }

/* ---------- shared circuits ---------- */
var SWITCHED_LED = {parts:[["battery",3,6,1,{v:9}],["switch",6,3,0,{},{closed:false}],["resistor",10,3,0,{r:470}],["led",13,6,1,{c:"red"}]],
  wires:[[[3,4],[3,3],[5,3]],[[7,3],[9,3]],[[11,3],[13,3],[13,5]],[[13,7],[13,9],[3,9],[3,8]]], board:[16,11]};
var NIGHT = {parts:[["battery",2,6,1,{v:9}],["pot",6,3,1,{r:100000},{knob:0.5}],["ldr",6,8,1],["resistor",9,6,0,{r:1000}],["npn",12,6,0],["led",12,4,1,{c:"yellow"}],["resistor",12,2,1,{r:470}]],
  wires:[[[2,4],[2,1],[6,1],[12,1]],[[6,1],[6,2]],[[5,3],[5,4],[6,4]],[[6,4],[6,6],[6,7]],[[6,6],[8,6]],[[10,6],[11,6]],[[2,8],[2,10],[6,10],[12,10]],[[6,9],[6,10]],[[12,7],[12,10]]], board:[15,11]};
var NIGHT_BACK = {parts:[["battery",2,6,1,{v:9,lock:true}],["ldr",6,3,1],["pot",6,8,1,{r:100000},{knob:0.5}],["resistor",9,6,0,{r:1000}],["npn",12,6,0],["led",12,4,1,{c:"yellow"}],["resistor",12,2,1,{r:470}]],
  wires:[[[2,4],[2,1],[6,1],[12,1]],[[6,1],[6,2]],[[6,4],[6,6],[6,7]],[[5,8],[5,9],[6,9]],[[6,6],[8,6]],[[10,6],[11,6]],[[2,8],[2,10],[6,10],[12,10]],[[6,9],[6,10]],[[12,7],[12,10]]], board:[15,11]};
var HEAT = {parts:[["battery",2,6,1,{v:9}],["therm",6,3,1],["pot",6,8,1,{r:1000},{knob:0.5}],["resistor",9,6,0,{r:1000}],["npn",12,6,0],["buzzer",12,3,1]],
  wires:[[[2,4],[2,1],[6,1],[12,1]],[[6,1],[6,2]],[[12,1],[12,2]],[[12,4],[12,5]],[[6,4],[6,6],[6,7]],[[5,8],[5,9],[6,9]],[[6,6],[8,6]],[[10,6],[11,6]],[[2,8],[2,10],[6,10],[12,10]],[[6,9],[6,10]],[[12,7],[12,10]]], board:[15,11]};
var REVERSE = {parts:[["battery",2,5,1,{v:6}],["dpdt",8,5,0],["motor",15,5,1]],
  wires:[[[2,3],[2,2],[6,2],[6,4]],[[6,2],[11,2],[11,6],[10,6]],[[2,7],[2,8],[6,8],[6,6]],[[10,4],[10,3],[12,3],[12,8],[6,8]],[[8,4],[8,1],[15,1],[15,4]],[[8,6],[8,9],[15,9],[15,6]]], board:[18,11]};
var LIMITS = {parts:[["battery",1,11,1,{v:6}],["dpdt",6,11,0],["track",15,6,0,{},{x:0.5}],["diode",11,11,0],["diode",19,12,0]],
  wires:[[[1,9],[4,9],[4,10]],[[1,13],[4,13],[4,12]],{d:[[4,10],[8,12]]},{d:[[4,12],[8,10]]},[[6,10],[6,9],[10,9],[10,8]],[[9,8],[9,10],[14,10],[14,8]],[[10,11],[10,9]],[[12,11],[12,10]],
    [[16,8],[16,10],[20,10],[20,8]],[[21,8],[22,8],[22,14],[6,14],[6,12]],[[18,12],[18,14]],[[20,12],[20,10]]], board:[23,15]};
var LATCH = {parts:[["battery",2,7,1,{v:9}],["ptb",5,2,0],["ptm",7,4,1],["relay",12,6,0],["buzzer",15,9,1],["resistor",19,7,0,{r:470}],["led",20,9,1,{c:"red"}]],
  wires:[[[2,5],[2,2],[4,2]],[[6,2],[7,2],[13,2]],[[7,2],[7,3]],[[7,5],[9,5]],[[15,5],[15,4],[9,4],[9,5]],[[13,2],[13,5]],[[13,5],[13,7]],[[9,7],[9,12]],
    [[2,9],[2,12],[9,12],[15,12],[20,12]],[[15,7],[15,8]],[[15,10],[15,12]],[[15,7],[18,7]],[[20,7],[20,8]],[[20,10],[20,12]]], board:[22,13]};

var LV = [
/* ===================== 1st YEAR ===================== */
{id:"y1-led", year:1, kind:"build", title:"Light an LED safely", blurb:"Wire an LED to a battery without blowing it.", board:[16,11],
 intro:"<p>The battery and LED are on the board. Add a <b>resistor</b> from the parts box and wire up the circuit so the LED lights.</p><p>The resistor in the parts box is only <b>47 Ω</b>. Try it and see what happens! Then choose a better value (tap the resistor to change it).</p><p class='tag'>Drag from the end of a part to draw a wire. The red rings show ends that are not connected yet.</p>",
 start:{parts:[["battery",3,6,1,{v:9}],["led",12,6,1,{c:"red"}]]}, palette:{resistor:1}, defaults:{resistor:{r:47}},
 goals:[{t:"The LED lights up", f:function(c,h){ return h.lit(c); }},
        {t:"The LED current is safe: between 5 mA and 25 mA", f:function(c){ return safeLit(c); }}],
 hint:"An LED needs about 2 V and 15 mA. The resistor must drop the rest: 9 V − 2 V = 7 V. R = V ÷ I = 7 ÷ 0.015 ≈ 470 Ω. Any value from 330 Ω to 1 kΩ works. If the LED blows, tap <b>Replace blown parts</b>.",
 well:"The resistor limits the current, so the LED is bright but safe."},

{id:"y1-switch", year:1, kind:"s2b", title:"Add a switch", blurb:"Build a circuit from its schematic.", board:[16,11],
 intro:"<p>Build the circuit shown in the <b>target schematic</b>. Use the parts box. Then tap the switch to test it.</p>",
 target:SWITCHED_LED, palette:{battery:1, switch:1, resistor:1, led:1}, defaults:{resistor:{r:470}},
 goals:[{t:"The LED lights when the switch is on", f:function(c){ return has(c,"switch") && safeLit(sim(setAll("switch","closed",true))); }},
        {t:"The LED is off when the switch is off", f:function(c,h){ return has(c,"switch") && safeLit(sim(setAll("switch","closed",true))) && !h.lit(sim(setAll("switch","closed",false))); }}],
 hint:"Everything is in one loop (series): battery + → switch → resistor → LED + → LED − → back to battery −. Remember the LED's + (long leg) must face the battery's +.",
 well:"A switch opens and closes the loop. No complete loop, no current."},

{id:"y1-read", year:1, kind:"b2s", title:"Name that symbol", blurb:"Match real parts to their circuit symbols.", board:[17,12], view:"both", lockAll:true,
 intro:"<p>Here is a real circuit. Its schematic has some <b>?</b> boxes. Tap each <b>?</b> and choose the right symbol.</p><p>Try the switch and the push button too!</p>",
 start:{parts:[["battery",2,6,1,{v:9}],["switch",6,2,0,{hide:true},{closed:true}],["resistor",10,2,0,{r:470,hide:true}],["led",14,4,1,{c:"green",hide:true}],["ptm",6,6,0,{hide:true}],["buzzer",10,6,0,{hide:true}]],
   wires:[[[2,4],[2,2],[3,2],[5,2]],[[7,2],[9,2]],[[11,2],[14,2],[14,3]],[[14,5],[14,10],[12,10],[2,10],[2,8]],[[3,2],[3,6],[5,6]],[[7,6],[9,6]],[[11,6],[12,6],[12,10]]]},
 choices:["switch","ptm","ptb","resistor","led","bulb","buzzer","motor","diode","ldr"],
 goals:[], well:"You can read a circuit diagram. Every symbol stands for a real part."},

{id:"y1-bulbs", year:1, kind:"build", title:"Series or parallel?", blurb:"Light two bulbs two different ways.", board:[16,11],
 intro:"<p>Use the 6 V battery and two bulbs.</p><p>1. Wire both bulbs in <b>series</b> (one after the other, in one loop).<br>2. Then rewire them in <b>parallel</b> (each bulb on its own path back to the battery).</p><p>Watch how bright they are each time. Tap a bulb to see its current and voltage.</p>",
 start:{parts:[["battery",3,6,1,{v:6}]]}, palette:{bulb:2},
 goals:[{t:"Both bulbs lit in series", sticky:true, f:function(c){ var b = c.parts.filter(function(p){ return p.t==="bulb"; }); return b.length===2 && b.every(function(p){ return p.r && p.r.on; }) && Math.abs(b[0].r.i - b[1].r.i) < 0.002 && Math.abs(b[0].r.v) < 4.2; }},
        {t:"Both bulbs lit in parallel", sticky:true, f:function(c){ var b = c.parts.filter(function(p){ return p.t==="bulb"; }); return b.length===2 && b.every(function(p){ return p.r && p.r.on && Math.abs(p.r.v) > 4.8; }); }}],
 questions:[{q:"Which way were the bulbs brighter?", o:["In series","In parallel","The same both ways"], a:1, e:"In parallel each bulb gets the full 6 V, so more current flows through each one. In series the two bulbs share the 6 V."},
            {q:"In series, what happens if one bulb blows?", o:["The other bulb goes out too","The other bulb gets brighter","Nothing changes"], a:0, e:"Series has only one path. A break anywhere stops the current everywhere."}],
 hint:"Series: battery + → bulb 1 → bulb 2 → battery −. Parallel: join one end of both bulbs to battery +, and the other end of both bulbs to battery −.",
 well:"Parallel circuits are used in houses so every light gets the full voltage and one blown bulb doesn't switch off the rest."},

{id:"y1-bell", year:1, kind:"build", title:"Make a doorbell", blurb:"A buzzer that only sounds while you press.", board:[16,11],
 intro:"<p>Make a doorbell: the buzzer should sound only <b>while the button is held down</b>.</p><p>Press and hold the push button to test it. Turn on 🔊 sound if you like.</p><p class='tag'>Extra: add an LED and resistor that light while the bell rings.</p>",
 start:{parts:[["battery",3,6,1,{v:9}]]}, palette:{ptm:1, buzzer:1, led:1, resistor:1}, defaults:{resistor:{r:470}},
 goals:[{t:"The buzzer sounds while the button is pressed", f:function(c,h){ return has(c,"ptm") && h.buzz(sim(setAll("ptm","pressed",true))); }},
        {t:"It is silent when the button is not pressed", f:function(c,h){ return has(c,"ptm") && h.buzz(sim(setAll("ptm","pressed",true))) && !h.buzz(sim(setAll("ptm","pressed",false))); }}],
 hint:"Put the push-to-make switch and the buzzer in series with the battery. The buzzer's + must face the battery's +.",
 well:"A push-to-make switch only completes the circuit while it is pressed: perfect for a doorbell."},

{id:"y1-fault-led", year:1, kind:"fault", title:"Fault: the LED won't light", blurb:"Find out why nothing lights up.", board:[16,11],
 intro:"<p>The switch is on, but the LED will not light. Find the fault and fix it.</p><p class='tag'>Tip: tap the LED to see its readings.</p>",
 start:{parts:[["battery",3,6,1,{v:9,lock:true}],["switch",6,3,0,{},{closed:true}],["resistor",10,3,0,{r:470}],["led",13,6,1,{c:"red",f:true}]], wires:SWITCHED_LED.wires}, palette:{},
 goals:[{t:"The LED lights when the switch is on", f:function(c){ return safeLit(sim(setAll("switch","closed",true))); }},
        {t:"The LED is off when the switch is off", f:function(c,h){ return safeLit(sim(setAll("switch","closed",true))) && !h.lit(sim(setAll("switch","closed",false))); }}],
 hint:"The LED is the wrong way round. Tap it and press <b>Flip</b>.", well:"LEDs only work one way round: + (anode) towards the battery's +."},

{id:"y1-fault-blow", year:1, kind:"fault", title:"Fault: the LED keeps blowing", blurb:"Why does it blow every time?", board:[16,11],
 intro:"<p>This LED blew the moment the circuit was switched on. Work out why, fix the circuit, then press <b>Replace blown parts</b> to fit a new LED.</p>",
 start:{parts:[["battery",3,6,1,{v:9,lock:true}],["switch",6,3,0,{},{closed:true}],["led",13,6,1,{c:"blue"},{blown:true}]], wires:[[[3,4],[3,3],[5,3]],[[7,3],[13,3],[13,5]],[[13,7],[13,9],[3,9],[3,8]]]},
 palette:{resistor:1}, defaults:{resistor:{r:470}},
 goals:[{t:"The LED lights", f:function(c,h){ return h.lit(c); }},{t:"The current is safe (5 to 25 mA)", f:function(c){ return safeLit(c); }}],
 hint:"There is no resistor! Delete a wire (🗑 tool), add a resistor in its place and wire it in series with the LED.", well:"Without a resistor, an LED lets through far too much current and burns out."},

{id:"y1-fault-gap", year:1, kind:"fault", title:"Fault: nothing works", blurb:"Find the breaks in the circuit.", board:[16,11],
 intro:"<p>This circuit has <b>two</b> faults. Nothing happens when the switch is on. Fix it.</p><p class='tag'>Look carefully at every connection.</p>",
 start:{parts:[["battery",3,6,1,{v:9,lock:true}],["switch",6,3,0,{},{closed:true}],["resistor",10,3,0,{r:470}],["led",13,6,1,{c:"green"}]],
   wires:[[[3,4],[3,3],[5,3]],[[7,3],[9,3]],[[11,3],[12,3]],[[13,3],[13,5]],[[13,7],[13,9],[3,9]]]}, palette:{},
 goals:[{t:"The LED lights when the switch is on", f:function(c){ return safeLit(sim(setAll("switch","closed",true))); }},
        {t:"No loose ends: every connection is joined", f:function(c){ var u = window.CircuitEngine.terminalUse(c); return Object.keys(u).every(function(k){ return u[k] >= 2; }); }}],
 hint:"The red rings show loose ends. Use the wire tool to join (12,3) to (13,3), and the end of the bottom wire to the battery's − terminal.",
 well:"A complete circuit needs every connection joined. A tiny gap stops all the current."},

{id:"y1-diode", year:1, kind:"build", title:"One-way protection", blurb:"Use a diode to protect a circuit.", board:[16,11],
 intro:"<p>A diode only lets current flow <b>one way</b>. Some gadgets use one so they don't get damaged if the batteries go in backwards.</p><p>Add the diode so the motor turns, but <b>won't</b> turn if the battery is put in backwards. Test it: tap the battery and press <b>Flip</b>.</p>",
 start:{parts:[["battery",3,6,1,{v:9}],["motor",12,6,1]]}, palette:{diode:1},
 goals:[{t:"The motor turns", f:function(c){ return has(c,"diode") && Math.abs(motorSpeed(c)) > 0; }},
        {t:"It won't turn with the battery backwards", f:function(c){ return has(c,"diode") && Math.abs(motorSpeed(c)) > 0 && motorSpeed(sim(function(k){ k.parts.forEach(function(p){ if(p.t==="battery") p.f = !p.f; }); })) === 0; }}],
 hint:"Put the diode in series with the motor. Current flows from the anode to the cathode (the end with the band), so the band should face the battery's − side. If the motor stops, flip the diode.",
 well:"The diode blocks current the wrong way, protecting the circuit."},

{id:"y1-night", year:1, kind:"explore", title:"How does a night light work?", blurb:"Explore a real sensing circuit.", board:[15,11], lockAll:true, light:0.85,
 intro:"<p>This is a night light. Use the <b>light slider</b> (or <b>Cover the LDR</b>) and watch what happens. Tap the parts to see their readings. Then answer the questions.</p>",
 start:NIGHT,
 goals:[{t:"Make it dark enough for the LED to come on", sticky:true, f:function(c,h){ return h.lit(c) && h.env().light < 0.55; }}],
 questions:[{q:"When it gets dark, what does the LED do?", o:["It turns on","It turns off","Nothing changes"], a:0, e:"That's what a night light does: it comes on in the dark."},
            {q:"Which part senses the light?", o:["The LDR","The transistor","The potentiometer","The LED"], a:0, e:"LDR stands for light-dependent resistor."},
            {q:"When it gets dark, the LDR's resistance…", o:["goes up","goes down","stays the same"], a:0, e:"Tap the LDR in bright and dark light and compare its resistance."},
            {q:"What is the potentiometer for?", o:["Setting how dark it must be before the LED comes on","Making the LED brighter","Stopping the battery going flat"], a:0, e:"Turn its knob and the switching point changes. You'll build one in 2nd year."}],
 well:"Sensor → process → output: the LDR senses, the transistor switches, the LED lights."},

/* ===================== 2nd YEAR ===================== */
{id:"y2-ohm", year:2, kind:"explore", title:"Ohm's law with a meter", blurb:"Measure, then calculate a mystery resistor.", board:[14,10], lockAll:true, tool:"meter",
 init:function(){ var r = [680,1000,1500,2200,3300,4700][Math.floor(Math.random()*6)]; this.start.parts[1][4].r = r; },
 intro:"<p>The resistor's value is hidden. Use the <b>🔎 meter</b> to measure, then use Ohm's law to work it out.</p><p class='tag'>Voltage: tap the top end of the resistor (red probe), then the bottom end (black probe). Current: tap the resistor itself.</p>",
 start:{parts:[["battery",3,5,1,{v:9}],["resistor",10,5,1,{r:1000,label:"R = ?"}]], wires:[[[3,3],[3,2],[10,2],[10,4]],[[10,6],[10,8],[3,8],[3,7]]]},
 goals:[],
 questions:[{q:"What voltage did you measure across the resistor?", num:function(c){ var p = c.parts.filter(function(x){ return x.t==="resistor"; })[0]; return Math.abs(p.r.v); }, unit:"V", tol:0.04, ok:"Correct."},
            {q:"What current flows through it?", num:function(c){ var p = c.parts.filter(function(x){ return x.t==="resistor"; })[0]; return Math.abs(p.r.i) * 1000; }, unit:"mA", tol:0.06, ok:"Correct."},
            {q:"Use R = V ÷ I to work out the resistance. (Change mA to A first: divide by 1000.)", num:function(c){ return c.parts.filter(function(x){ return x.t==="resistor"; })[0].p.r; }, unit:"Ω", tol:0.07, ok:"Correct! Now switch to Real parts and check it against the colour bands."}],
 well:"V = I × R lets you work out any one of the three if you know the other two."},

{id:"y2-dark", year:2, kind:"s2b", title:"Build a night light", blurb:"LDR, potentiometer and transistor.", board:[15,11],
 intro:"<p>Build the night light from the target schematic. It should come on when it's <b>dark</b> and go off when it's <b>bright</b>.</p><p>Use the <b>light slider</b> to test it, and turn the potentiometer to adjust when it switches.</p>",
 target:NIGHT, palette:{battery:1, pot:1, ldr:1, resistor:2, npn:1, led:1}, defaults:{pot:{r:100000}, resistor:{r:1000}, led:{c:"yellow"}},
 goals:[{t:"The LED comes on when it's dark", f:function(c,h){ return has(c,"ldr") && h.lit(sim(lightIs(0.1))); }},
        {t:"The LED goes off when it's bright", f:function(c,h){ return has(c,"ldr") && h.lit(sim(lightIs(0.1))) && !h.lit(sim(lightIs(0.92))); }},
        {t:"The LED current is safe", f:function(c){ return safeLit(sim(lightIs(0.1))); }}],
 hint:"The potentiometer and LDR make a voltage divider: pot on top (to +), LDR on the bottom (to −). The middle goes through a 1 kΩ resistor to the transistor's base. The LED and a 470 Ω resistor go between + and the collector. The emitter goes to −.",
 well:"In the dark the LDR's resistance rises, the base voltage rises, and the transistor switches the LED on."},

{id:"y2-heat", year:2, kind:"s2b", title:"Design a heat alarm", blurb:"A buzzer that sounds when it gets hot.", board:[15,11], targetHidden:true,
 intro:"<p>Design a heat alarm: the buzzer should sound when it gets <b>hot</b> (70 °C) and stay silent at room temperature (20 °C).</p><p>It works like the night light, but with a thermistor. Think: where should the thermistor go? Try it yourself first. The schematic is there if you need it.</p>",
 target:HEAT, palette:{battery:1, therm:1, pot:1, resistor:1, npn:1, buzzer:1}, defaults:{pot:{r:1000}, resistor:{r:1000}},
 goals:[{t:"The buzzer sounds at 70 °C", f:function(c,h){ return has(c,"therm") && h.buzz(sim(tempIs(70))); }},
        {t:"It is silent at 20 °C", f:function(c,h){ return has(c,"therm") && h.buzz(sim(tempIs(70))) && !h.buzz(sim(tempIs(20))); }}],
 hint:"A thermistor's resistance falls as it heats up. Put it on the <b>top</b> of the divider (to +) and the potentiometer on the bottom, so the base voltage rises when it gets hot.",
 well:"Swapping the sensor's position in the divider swaps when the output comes on."},

{id:"y2-fault-dark", year:2, kind:"fault", title:"Fault: the night light is backwards", blurb:"It comes on in the light. Fix it.", board:[15,11], light:0.85,
 intro:"<p>This 'night light' comes on when it's bright and goes off in the dark. Fix it so it works properly.</p>",
 start:NIGHT_BACK, palette:{},
 goals:[{t:"The LED comes on when it's dark", f:function(c,h){ return h.lit(sim(lightIs(0.1))); }},
        {t:"The LED goes off when it's bright", f:function(c,h){ return h.lit(sim(lightIs(0.1))) && !h.lit(sim(lightIs(0.92))); }}],
 hint:"The LDR and the potentiometer are in each other's places. Swap them: the potentiometer goes on top (to +) and the LDR on the bottom (to −).",
 well:"The order of the parts in a voltage divider decides whether the output comes on in the light or the dark."},

{id:"y2-motor", year:2, kind:"s2b", title:"Forwards and backwards", blurb:"Reverse a motor with a DPDT switch.", board:[18,11],
 intro:"<p>Build the motor reversing circuit from the target schematic. Tap the DPDT switch to flip between A and B: the motor should change direction.</p><p class='tag'>The two crossed wires are the clever bit. They swap + and − over.</p>",
 target:REVERSE, palette:{battery:1, dpdt:1, motor:1}, defaults:{battery:{v:6}},
 goals:[{t:"The motor turns with the switch at A", f:function(c){ return has(c,"dpdt") && motorSpeed(sim(setAll("dpdt","pos",0))) !== 0; }},
        {t:"It turns the other way at B", f:function(c){ var a = motorSpeed(sim(setAll("dpdt","pos",0))), b = motorSpeed(sim(setAll("dpdt","pos",1))); return has(c,"dpdt") && a !== 0 && b !== 0 && (a > 0) !== (b > 0); }}],
 hint:"Join the battery to A1 and A2. Cross-connect A1 to B2 and A2 to B1. The motor goes between P1 and P2 (the middle pins).",
 well:"Reversing the current through a DC motor reverses its direction."},

{id:"y2-limit", year:2, kind:"explore", title:"Stop at the ends", blurb:"Limit switches and diodes on a motor drive.", board:[23,15], lockAll:true,
 intro:"<p>This motor drive moves a carriage along a rail. A <b>limit switch</b> at each end stops the motor when the carriage gets there. Flip the DPDT switch to drive it back and forth, and watch the current flow.</p>",
 start:LIMITS,
 goals:[{t:"Drive the carriage to the right end", sticky:true, f:function(c){ var t = track(c); return t && t.s.x >= 0.995; }},
        {t:"Drive it back to the left end", sticky:true, f:function(c){ var t = track(c); return t && t.s.x <= 0.005; }}],
 questions:[{q:"What happens when the carriage reaches an end?", o:["It stops","It bounces back","It keeps pushing and the motor stalls"], a:0, e:"The carriage presses the limit switch. Its NC contact opens and breaks the circuit to the motor."},
            {q:"After it stops, what happens when you flip the DPDT switch?", o:["It moves back the other way","Nothing, it stays stopped","The diode blows"], a:0, e:"The diode across the pressed limit switch lets current flow the other way, so the motor can reverse away from the end."},
            {q:"What is the job of each diode?", o:["To let the motor reverse away from a pressed limit switch","To make the motor faster","To stop the battery going flat"], a:0},
            {q:"Where could you use a circuit like this?", o:["A sliding gate or a garage door","A torch","A doorbell"], a:0}],
 well:"Limit switches are used wherever a motor must stop at a set position."},

{id:"y2-latch", year:2, kind:"explore", title:"A latching alarm", blurb:"A relay that holds itself on.", board:[22,13], lockAll:true,
 init:function(){ LV._latchOn = false; },
 intro:"<p>This is a burglar alarm built with a <b>relay</b>. Press and release the push-to-make button (the 'door sensor'). Then try the push-to-break button. Watch the relay's contacts and the current.</p>",
 start:LATCH,
 goals:[{t:"Set the alarm off", sticky:true, f:function(c){ var r = relay(c); return r && r.s.on; }},
        {t:"Reset it", sticky:true, f:function(c){ var r = relay(c); if(r && r.s.on) LV._latchOn = true; return LV._latchOn && r && !r.s.on; }}],
 questions:[{q:"You press and let go of the push-to-make button. What happens?", o:["The alarm stays on","The alarm stops as soon as you let go","Nothing happens"], a:0, e:"It latches: it stays on after the button is released."},
            {q:"Why does it stay on?", o:["The relay's own contact keeps the coil switched on","The battery is stuck","The buzzer holds it on"], a:0, e:"Contact COM1 → NO1 takes over from the button and keeps current flowing to the coil."},
            {q:"How do you turn it off?", o:["Press the push-to-break button","Press the push-to-make button again","Wait for it to stop"], a:0, e:"Breaking the circuit drops the relay out, and it stays off until the next press."},
            {q:"Why is this useful for a burglar alarm?", o:["It keeps ringing even after the door is closed again","It saves battery","It is quieter"], a:0}],
 well:"A relay lets a small current switch a bigger one, and it can be wired to latch on."}
];
/* ===================== ARDUINO CODING (year 3 group) ===================== */
var LabS = function(){ return window.CircuitLab.S; };
var ST = {};
function resetST(){ ST = {flips:0, seen:{}, seq:[]}; }
function running(){ return !!LabS().ard; }
function U(c){ return c.parts.filter(function(p){ return p.t === "uno"; })[0]; }
function pinOut(c, k){ var u = U(c), st = u && u.s.pins && u.s.pins[k]; return st && st.m === 1 ? (st.pwm !== null && st.pwm !== undefined ? st.pwm / 255 : st.v) : -1; }
function lit(c, col){ return c.parts.filter(function(p){ return p.t === "led" && p.r && p.r.on && (!col || p.p.c === col); }); }
function ardSafe(c){ var u = U(c); return !c.parts.some(function(p){ return p.t === "led" && (p.s.blown || (p.r && p.r.i > 0.025)); }) && !(u && u.r && u.r.over && u.r.over.length); }
function ptm(c){ var b = c.parts.filter(function(p){ return p.t === "ptm"; })[0]; return b ? !!b.s.pressed : null; }
function buzz(c){ return c.parts.some(function(p){ return p.t === "buzzer" && p.r && p.r.on; }); }
function serialNumber(){ return /(^|\D)\d{1,4}(\D|$)/.test(window.CircuitLab.serialText ? window.CircuitLab.serialText() : ""); }
function part(c, t){ return c.parts.filter(function(p){ return p.t === t; })[0]; }
var ACC = "#lock";
/* Arduino + breadboard with GND wired to the top − rail and 5V to the bottom + rail */
function base(extra, wires){ return {parts:[["uno",11,12,0,{lock:true}],["bb",34,12,0,{lock:true}]].concat(extra || []),
  wires:[[[3,5],[3,2],[21,2]],{d:[[21,2],[22,5]]},[[5,19],[5,22],[21,22]],{d:[[21,22],[22,20]]}].concat(wires || [])}; }
var EMPTY = {blocks:{languageVersion:0, blocks:[{type:"ard_setup", x:20, y:20},{type:"ard_loop", x:20, y:140}]}};
var TEMPLATE = "void setup() {\n  // runs once\n\n}\n\nvoid loop() {\n  // runs over and over\n\n}\n";
var BOARD = [46, 24];
function trafficLED(cx, col){ return [["led", cx, 9, 0, {c:col}], ["resistor", cx + 1, 6, 1, {r:220}]]; }

LV.push(
{id:"ard-blink", year:3, kind:"code", arduino:true, title:"Blink an LED", blurb:"Your first Arduino program.", board:BOARD,
 intro:"<p>Put an <b>LED</b> and a <b>220 Ω resistor</b> into the breadboard and wire the LED to <b>pin 8</b>. Then write code to make it flash on and off.</p><p>The Arduino's GND is already wired to the blue <b>−</b> rail at the top of the breadboard.</p>",
 start:base(), palette:{led:1, resistor:1}, defaults:{led:{c:"red"}, resistor:{r:220}}, blocks:EMPTY, code:TEMPLATE, init:resetST,
 goals:[{t:"An LED on pin 8 lights up", sticky:true, f:function(c){ return running() && pinOut(c, 8) === 1 && lit(c).length > 0; }},
        {t:"It flashes on and off at least 3 times", sticky:true, f:function(c){ if(!running()) return false; var on = pinOut(c, 8) === 1 && lit(c).length > 0, off = pinOut(c, 8) === 0 && !lit(c).length; if(on || off){ if(ST.last !== undefined && ST.last !== on) ST.flips++; ST.last = on; } return ST.flips >= 6; }},
        {t:"The current is safe for the LED and the pin (under 25 mA)", sticky:true, f:function(c){ return running() && lit(c).length > 0 && ardSafe(c); }}],
 hint:"LED: long leg (+) in the same column as a wire from pin 8. Short leg (−) in a column joined to the − rail by the resistor. Code: set pin 8 HIGH, wait 1 second, set pin 8 LOW, wait 1 second, all inside <b>forever</b>.",
 well:"You've programmed an output. Every Arduino project starts with this!"},

{id:"ard-traffic", year:3, kind:"code", arduino:true, title:"Traffic lights", blurb:"Red, green, amber: in the right order.", board:BOARD,
 intro:"<p>The red, amber and green LEDs are already in the breadboard with their resistors. Wire each LED's <b>+ column</b> to an Arduino pin (try 4, 3 and 2).</p><p>Write code for an Irish traffic light: <b>red</b> → <b>green</b> → <b>amber</b> → back to <b>red</b>, with only one light on at a time.</p>",
 start:base([].concat(trafficLED(27, "red"), trafficLED(31, "yellow"), trafficLED(35, "green"))), palette:{}, blocks:EMPTY, code:TEMPLATE, init:resetST,
 goals:[{t:"Red, amber and green each light up", sticky:true, f:function(c){ if(!running()) return false; ["red","yellow","green"].forEach(function(k){ if(lit(c, k).length) ST.seen[k] = 1; }); return ST.seen.red && ST.seen.yellow && ST.seen.green; }},
        {t:"One light at a time, in order: red, green, amber, red", sticky:true, f:function(c){ if(!running()) return false; var on = lit(c); if(on.length === 1){ var k = on[0].p.c; if(ST.seq[ST.seq.length - 1] !== k) ST.seq.push(k); } if(on.length > 1) ST.seq.push("x"); var q = ST.seq.join(","); return /red,green,yellow,red/.test(q); }},
        {t:"Every LED current is safe", sticky:true, f:function(c){ return running() && lit(c).length > 0 && ardSafe(c); }}],
 hint:"Use three <b>set pin</b> blocks for each step: one pin HIGH and the other two LOW. Then <b>wait</b>. Red 3 s, green 3 s, amber 1 s is a good start.",
 well:"Sequencing outputs with timing is how real traffic controllers work."},

{id:"ard-button", year:3, kind:"code", arduino:true, title:"Push-button LED", blurb:"Read an input, control an output.", board:BOARD,
 intro:"<p>The LED is already in the breadboard. Wire its <b>+ column</b> to <b>pin 8</b>. Add a <b>push-to-make button</b>: one side to <b>pin 2</b>, the other side to the <b>− rail</b> (GND).</p><p>Write code so the LED is <b>on while the button is held</b> and off when you let go. Use <b>read digital pin 2 (with pull-up)</b>: it reads <b>LOW</b> when the button is pressed.</p>",
 start:base(trafficLED(36, "green")), palette:{ptm:1}, blocks:EMPTY, code:TEMPLATE, init:resetST,
 goals:[{t:"The LED lights while you hold the button", sticky:true, f:function(c){ var on = running() && ptm(c) === true && lit(c).length > 0; if(on) ST.onPressed = 1; return on; }},
        {t:"The LED goes off when you let go", sticky:true, f:function(c){ return running() && ST.onPressed && ptm(c) === false && !lit(c).length; }}],
 hint:"<b>if</b> read digital pin 2 (with pull-up) <b>=</b> LOW, set pin 8 HIGH, <b>else</b> set pin 8 LOW. Press and hold the red button on the board to test it.",
 well:"With a pull-up, the pin rests at HIGH and the button pulls it LOW. No extra resistor needed!"},

{id:"ard-night", year:3, kind:"code", arduino:true, title:"Automatic night light", blurb:"An LDR, analogRead and an if.", board:BOARD,
 intro:"<p>Build a <b>voltage divider</b>: an <b>LDR</b> from the <b>+ rail</b> (5 V) to a column, and a <b>10 kΩ resistor</b> from that column to the <b>− rail</b>. Wire the column to <b>A0</b>. The LED is already in the breadboard: wire its + column to <b>pin 9</b>.</p><p>Print the A0 reading to the Serial Monitor, then turn the LED on when it gets dark.</p>",
 start:base(trafficLED(38, "yellow")), palette:{ldr:1, resistor:1}, defaults:{resistor:{r:10000}}, blocks:EMPTY, code:TEMPLATE, init:resetST, light:0.8,
 goals:[{t:"The light reading is printed to the Serial Monitor", sticky:true, f:function(){ return running() && serialNumber(); }},
        {t:"The LED comes on when it's dark (cover the LDR)", sticky:true, f:function(c){ var ok = running() && LabS().env.light <= 0.25 && lit(c).length > 0; if(ok) ST.darkOn = 1; return ok; }},
        {t:"The LED goes off when it's bright (shine the torch)", sticky:true, f:function(c){ return running() && ST.darkOn && LabS().env.light >= 0.6 && !lit(c).length; }}],
 hint:"Look at the Serial Monitor while you move the light slider to find a good switching value. In the dark the LDR's resistance is high, so A0 reads <b>low</b>. Something like: <b>if read analog pin A0 &lt; 300</b> then LED on, else off.",
 well:"Read a sensor, compare it with a threshold, switch an output: that's a control system."},

{id:"ard-parking", year:3, kind:"code", arduino:true, title:"Parking sensor", blurb:"Ultrasonic distance and a warning buzzer.", board:BOARD,
 intro:"<p>Add the <b>ultrasonic sensor</b> and a <b>buzzer</b>. Sensor: VCC to the + rail, GND to the − rail, <b>Trig to pin 7</b>, <b>Echo to pin 6</b>. Buzzer: + to <b>pin 10</b>, − to the − rail.</p><p>Measure the distance, print it, and sound the buzzer when the object is <b>closer than 20 cm</b>. Move the object with the distance slider.</p>",
 start:base(), palette:{ultra:1, buzzer:1}, blocks:EMPTY, code:TEMPLATE, init:resetST,
 goals:[{t:"The distance is printed to the Serial Monitor", sticky:true, f:function(){ return running() && serialNumber(); }},
        {t:"The buzzer sounds when the object is closer than 20 cm", sticky:true, f:function(c){ var u = part(c, "ultra"), ok = running() && u && u.p.cm < 20 && buzz(c); if(ok) ST.near = 1; return ok; }},
        {t:"It's silent when the object is more than 50 cm away", sticky:true, f:function(c){ var u = part(c, "ultra"); return running() && ST.near && u && u.p.cm > 50 && !buzz(c); }}],
 hint:"Use the <b>distance in cm</b> block (Add-ons) with trig 7 and echo 6. Store it in a variable, print it, then <b>if</b> distance &lt; 20 set pin 10 HIGH, else LOW. Add a short <b>wait</b> (0.1 s) at the end.",
 well:"Cars use exactly this: a sound pulse, an echo, and a calculation."},

{id:"ard-barrier", year:3, kind:"code", arduino:true, title:"Car park barrier", blurb:"A button, a servo and an LCD.", board:BOARD,
 intro:"<p>Make a barrier that opens when a button is pressed.</p><ul><li><b>Servo</b>: brown to −, red to +, orange to <b>pin 9</b>.</li><li><b>Push-to-make button</b>: <b>pin 2</b> and the − rail.</li><li><b>LCD</b>: GND to −, VCC to +, <b>SDA to A4</b>, <b>SCL to A5</b>.</li></ul><p>Start with the barrier down (0°). When the button is pressed: show <b>OPEN</b> on the LCD, raise the barrier to 90°, wait 3 seconds, then lower it again.</p>",
 start:base(), palette:{servo:1, ptm:1, lcd:1}, blocks:EMPTY, code:TEMPLATE, init:resetST,
 goals:[{t:"The barrier starts down (0°)", sticky:true, f:function(c){ var s = part(c, "servo"); var ok = running() && s && s.s.angle <= 5; if(ok) ST.closed = 1; return ok; }},
        {t:"Pressing the button raises it to 90°", sticky:true, f:function(c){ var s = part(c, "servo"); if(running() && ptm(c)) ST.pressed = 1; var ok = running() && ST.closed && ST.pressed && s && s.s.angle >= 85; if(ok) ST.opened = 1; return ok; }},
        {t:"The LCD shows OPEN while the barrier is up", sticky:true, f:function(c){ var s = part(c, "servo"), l = part(c, "lcd"); return running() && s && s.s.angle >= 85 && l && /open/i.test((l.s.lines || []).join(" ")); }},
        {t:"It closes again by itself", sticky:true, f:function(c){ var s = part(c, "servo"); return running() && ST.opened && s && s.s.angle <= 5; }}],
 hint:"In <b>when the Arduino starts</b>: set servo to 0. In <b>forever</b>: <b>if</b> read digital pin 2 (with pull-up) = LOW then: LCD print \"OPEN\", set servo to 90, wait 3 s, set servo to 0, LCD clear.",
 well:"Input, process, output, with three different devices working together."}
);
/* ===================== PRACTICE: SENSING CIRCUITS (group 4) ===================== */
/* the night-light layout with any sensor on top or bottom of the voltage divider, driving an LED or a buzzer */
function divider(top, bottom, load){
  var parts = [["battery",2,6,1,{v:9}], top, bottom, ["resistor",9,6,0,{r:1000}], ["npn",12,6,0]];
  var wires = [[[2,4],[2,1],[6,1],[12,1]],[[6,1],[6,2]],[[6,4],[6,6],[6,7]],[[6,6],[8,6]],[[10,6],[11,6]],[[2,8],[2,10],[6,10],[12,10]],[[6,9],[6,10]],[[12,7],[12,10]]];
  if(top[0] === "pot") wires.push([[5,3],[5,4],[6,4]]);
  if(bottom[0] === "pot") wires.push([[5,8],[5,9],[6,9]]);
  if(load === "buzzer"){ parts.push(["buzzer",12,3,1]); wires.push([[12,1],[12,2]],[[12,4],[12,5]]); }
  else { parts.push(["led",12,4,1,{c:load}], ["resistor",12,2,1,{r:470}]); }
  return {parts:parts, wires:wires, board:[15,11]};
}
/* sensor divider + transistor switching a relay; the relay switches a bulb or motor from the battery */
function relayDriver(top, bottom, output){
  var parts = [["battery",2,6,1,{v:9}], top, bottom, ["resistor",9,6,0,{r:1000}], ["npn",12,6,0], ["relay",15,4,0], ["diode",11,4,3], output === "motor" ? ["motor",18,8,1] : ["bulb",18,8,1]];
  var wires = [[[2,4],[2,1],[6,1],[12,1],[16,1]],[[6,1],[6,2]],[[6,4],[6,6],[6,7]],[[6,6],[8,6]],[[10,6],[11,6]],[[2,8],[2,11],[6,11],[12,11],[18,11]],[[6,9],[6,11]],[[12,7],[12,11]],
    [[12,3],[12,1]],[[11,3],[12,3]],[[11,5],[12,5]],[[16,3],[16,1]],[[18,3],[19,3],[19,7],[18,7]],[[18,9],[18,11]]];
  if(top[0] === "pot") wires.push([[5,3],[5,4],[6,4]]);
  if(bottom[0] === "pot") wires.push([[5,8],[5,9],[6,9]]);
  return {parts:parts, wires:wires, board:[20,12]};
}
var FROST = divider(["resistor",6,3,1,{r:220000}], ["therm",6,8,1], "blue");
var DRAWER = divider(["ldr",6,3,1], ["pot",6,8,1,{r:10000},{knob:0.5}], "buzzer");
var OVERHEAT = divider(["therm",6,3,1], ["pot",6,8,1,{r:1000},{knob:0.5}], "red");
var STREET = relayDriver(["pot",6,3,1,{r:100000},{knob:0.5}], ["ldr",6,8,1], "bulb");
var FAN = relayDriver(["therm",6,3,1], ["pot",6,8,1,{r:1000},{knob:0.5}], "motor");
function bulbOn(c){ return c.parts.some(function(p){ return p.t === "bulb" && p.r && p.r.on; }); }
function diodeAcrossCoil(c){ var d = c.parts.filter(function(p){ return p.t === "diode"; })[0], r = relay(c); if(!d || !r || !d._n || !r._n) return false; var cc = c._cc && c._cc.net ? c._cc.net : null; var n = function(x){ return cc ? cc[x] : x; }; var dn = [n(d._n[0]), n(d._n[1])], rn = [n(r._n[0]), n(r._n[1])]; return dn[1] === rn[0] && dn[0] === rn[1]; }

LV.push(
{id:"p-frost", year:4, kind:"s2b", title:"Frost warning light", blurb:"A blue light that warns when it's freezing.", board:[15,11],
 intro:"<p>Gardeners and road gritters use frost warnings to know when ice is coming. Build this one from the schematic: the blue LED must light when it's <b>freezing</b> (0 °C) and be off at room temperature (20 °C).</p><p>Use the <b>temperature slider</b> to test it.</p>",
 target:FROST, palette:{battery:1, resistor:3, therm:1, npn:1, led:1}, defaults:{resistor:{r:220000}, led:{c:"blue"}}, temp:20,
 goals:[{t:"The LED lights at 0 °C", f:function(c,h){ return has(c,"therm") && h.lit(sim(tempIs(0))); }},
        {t:"It is off at 20 °C", f:function(c,h){ return has(c,"therm") && h.lit(sim(tempIs(0))) && !h.lit(sim(tempIs(20))); }}],
 questions:[{q:"When the thermistor gets colder, its resistance…", o:["goes up","goes down","stays the same"], a:0, e:"It's an NTC thermistor: colder means more resistance."},
            {q:"Why is the thermistor at the bottom of the divider here, but at the top in the heat alarm?", o:["So the base voltage rises when it gets cold, not hot","Because it only fits there","To use less current"], a:0}],
 hint:"The 220 kΩ resistor goes on top (to +) and the thermistor on the bottom (to −). The middle feeds the base through a 1 kΩ resistor. The LED and its 470 Ω resistor go between + and the collector. Tap each resistor to set its value.",
 well:"Moving the sensor to the bottom of the divider makes the output come on when its resistance goes up."},

{id:"p-drawer", year:4, kind:"s2b", title:"Drawer alarm", blurb:"It sounds when light gets in.", board:[15,11], light:0.1,
 intro:"<p>A light-activated alarm for a drawer or a jewellery box: inside it's dark and quiet, but when someone opens it and light gets in, the buzzer sounds.</p><p>Build it from the schematic, then test with the light slider. Adjust the potentiometer if it switches at the wrong point.</p>",
 target:DRAWER, palette:{battery:1, ldr:1, pot:1, resistor:1, npn:1, buzzer:1}, defaults:{pot:{r:10000}, resistor:{r:1000}},
 goals:[{t:"Silent in the dark (drawer shut)", f:function(c,h){ return has(c,"ldr") && !h.buzz(sim(lightIs(0.08))); }},
        {t:"The buzzer sounds in the light (drawer open)", f:function(c,h){ return has(c,"ldr") && !h.buzz(sim(lightIs(0.08))) && h.buzz(sim(lightIs(0.9))); }}],
 hint:"It's the night light upside down: the LDR goes on <b>top</b> (to +) and the potentiometer on the bottom. In bright light the LDR's resistance drops, so the base voltage rises.",
 well:"Swap the LDR and potentiometer and a dark-activated circuit becomes a light-activated one."},

{id:"p-overheat", year:4, kind:"s2b", title:"Overheat warning light", blurb:"A red LED for a hot motor or kettle.", board:[15,11], targetHidden:true,
 intro:"<p>Design a warning light that comes on when something gets <b>too hot</b> (60 °C) and is off at 20 °C. Use a thermistor, a potentiometer, a transistor and a red LED.</p><p>Try to work it out from the heat alarm and night light. The schematic is there if you get stuck.</p>",
 target:OVERHEAT, palette:{battery:1, therm:1, pot:1, resistor:2, npn:1, led:1}, defaults:{pot:{r:1000}, resistor:{r:1000}, led:{c:"red"}},
 goals:[{t:"The LED comes on at 60 °C", f:function(c,h){ return has(c,"therm") && h.lit(sim(tempIs(60))); }},
        {t:"It is off at 20 °C", f:function(c,h){ return has(c,"therm") && h.lit(sim(tempIs(60))) && !h.lit(sim(tempIs(20))); }},
        {t:"The LED current is safe", f:function(c){ return safeLit(sim(tempIs(60))); }}],
 hint:"Thermistor on top, potentiometer on the bottom. Base resistor 1 kΩ. The LED needs its own 470 Ω resistor between + and the collector. If it comes on too early or too late, turn the potentiometer.",
 well:"You designed a sensing circuit from what you knew. That's real systems design."},

{id:"p-street", year:4, kind:"s2b", title:"Automatic street lamp", blurb:"A transistor switches a relay, the relay switches the lamp.", board:[20,12],
 intro:"<p>A transistor can't switch a big lamp on its own, so it switches a <b>relay</b>, and the relay's contacts switch the lamp. Build it from the schematic.</p><p>The <b>diode</b> across the relay coil protects the transistor from the voltage spike when the coil switches off. Real circuits always have one!</p>",
 target:STREET, palette:{battery:1, pot:1, ldr:1, resistor:1, npn:1, relay:1, diode:1, bulb:1}, defaults:{pot:{r:100000}, resistor:{r:1000}}, light:0.8,
 goals:[{t:"The lamp comes on in the dark", f:function(c){ return has(c,"relay") && bulbOn(sim(lightIs(0.08), 0.2)); }},
        {t:"The lamp is off in daylight", f:function(c){ return has(c,"relay") && bulbOn(sim(lightIs(0.08), 0.2)) && !bulbOn(sim(lightIs(0.9), 0.2)); }},
        {t:"A protection diode is across the relay coil (band towards +)", f:function(c){ return diodeAcrossCoil(c); }}],
 hint:"The divider and transistor are the same as the night light. The relay coil goes between + and the collector, with the diode across it (the band end to +). Then wire + to COM1, and NO1 through the bulb to −.",
 well:"Low-current sensing controls high-current switching: that's how real street lights work."},

{id:"p-fan", year:4, kind:"s2b", title:"Automatic cooling fan", blurb:"A fan that switches on when it gets hot.", board:[20,12], targetHidden:true,
 intro:"<p>Use what you learned from the street lamp to make a <b>cooling fan</b>: the motor should run when it's hot (50 °C) and stop at 20 °C. Use a thermistor, a transistor, a relay (with its protection diode) and a motor.</p>",
 target:FAN, palette:{battery:1, therm:1, pot:1, resistor:1, npn:1, relay:1, diode:1, motor:1}, defaults:{pot:{r:1000}, resistor:{r:1000}},
 goals:[{t:"The fan runs at 50 °C", f:function(c,h){ return has(c,"relay") && H().motor(sim(tempIs(50), 0.2)) !== 0; }},
        {t:"It stops at 20 °C", f:function(c,h){ return has(c,"relay") && H().motor(sim(tempIs(50), 0.2)) !== 0 && H().motor(sim(tempIs(20), 0.2)) === 0; }},
        {t:"The relay coil has its protection diode", f:function(c){ return diodeAcrossCoil(c); }}],
 hint:"It's the street lamp with the thermistor on top of the divider (it's a heat sensor now) and the potentiometer on the bottom. Swap the bulb for the motor.",
 well:"Sensor → transistor → relay → motor: a complete control system."}
);

/* ===================== PRACTICE: ARDUINO PROJECTS (group 5) ===================== */
function pot(c){ return part(c, "pot"); }
function ledI(c){ var l = c.parts.filter(function(p){ return p.t === "led"; })[0]; return l && l.r ? l.r.i : 0; }
LV.push(
{id:"pa-dimmer", year:5, kind:"code", arduino:true, title:"Dimmer switch", blurb:"A potentiometer controls LED brightness.", board:BOARD,
 intro:"<p>Put a <b>potentiometer</b> in the breadboard: one outside leg to the <b>+ rail</b> (bottom), the other to the <b>− rail</b> (top), and the middle (wiper) to <b>A0</b>. The LED is ready: wire its + column to <b>pin 9</b> (a ~ PWM pin).</p><p>Read A0 (0 to 1023), turn it into a brightness (0 to 255) with <b>map</b>, and set pin 9 to that level. Turn the knob to test it.</p>",
 start:base(trafficLED(38, "green")), palette:{pot:1}, defaults:{pot:{r:10000}}, blocks:EMPTY, code:TEMPLATE, init:resetST,
 goals:[{t:"The LED is bright with the knob at one end", sticky:true, f:function(c){ var p = pot(c); if(!running() || !p) return false; var end = p.s.knob > 0.9 ? "hi" : p.s.knob < 0.1 ? "lo" : null; ST.br = ST.br || {}; ST.off = ST.off || {}; if(end && ledI(c) > 0.008) ST.br[end] = 1; if(end && ledI(c) < 0.0015) ST.off[end] = 1; return !!(ST.br.lo || ST.br.hi); }},
        {t:"It dims to off with the knob at the other end", sticky:true, f:function(c){ var b = ST.br || {}, o = ST.off || {}; return running() && ((b.lo && o.hi) || (b.hi && o.lo)); }},
        {t:"Somewhere in the middle it is half bright", sticky:true, f:function(c){ var p = pot(c); return running() && p && p.s.knob > 0.35 && p.s.knob < 0.65 && ledI(c) > 0.002 && ledI(c) < 0.008; }}],
 hint:"Blocks: <b>set pin ~9 to level</b> ( <b>map</b> (read analog pin A0) from 0–1023 to 0–255 ). Put it in <b>forever</b>. Tap the potentiometer to get its knob slider.",
 well:"analogWrite (PWM) switches the pin on and off very fast. The longer it's on, the brighter the LED."},

{id:"pa-thermo", year:5, kind:"code", arduino:true, title:"Digital thermometer", blurb:"Read a thermistor and warn when it's hot.", board:BOARD,
 intro:"<p>Make a voltage divider: a <b>10 kΩ resistor</b> from the <b>+ rail</b> to a column, and a <b>thermistor</b> from that column to the <b>− rail</b>. Wire the column to <b>A0</b>. Wire the red LED's + column to <b>pin 8</b>.</p><p>Print the A0 reading to the Serial Monitor. Then turn the LED on when it's hot. Watch how the reading changes as you move the temperature slider: <b>hotter = lower reading</b>.</p>",
 start:base(trafficLED(38, "red")), palette:{therm:1, resistor:1}, defaults:{resistor:{r:10000}}, blocks:EMPTY, code:TEMPLATE, init:resetST, temp:20,
 goals:[{t:"The reading is printed to the Serial Monitor", sticky:true, f:function(){ return running() && serialNumber(); }},
        {t:"The warning LED comes on at 50 °C", sticky:true, f:function(c){ var ok = running() && LabS().env.temp >= 50 && lit(c).length > 0; if(ok) ST.hot = 1; return ok; }},
        {t:"It goes off again at 20 °C", sticky:true, f:function(c){ return running() && ST.hot && LabS().env.temp <= 22 && !lit(c).length; }}],
 hint:"At 20 °C the reading is about 570. At 50 °C it's about 270. So: <b>if read analog pin A0 &lt; 350</b> then set pin 8 HIGH, else LOW. Add a <b>wait 0.2 s</b> so the Serial Monitor isn't flooded.",
 well:"This is how a digital thermometer works: a sensor, an analog reading, and a calculation."},

{id:"pa-servo", year:5, kind:"code", arduino:true, title:"Servo dial", blurb:"Turn a knob, and the servo follows.", board:BOARD,
 intro:"<p>Wire a <b>potentiometer</b> to <b>A0</b> (outside legs to the + and − rails, middle to A0). Add a <b>servo</b>: brown to −, red to +, orange to <b>pin 9</b>.</p><p>Make the servo point to the same position as the knob: map 0–1023 to 0–180 degrees.</p>",
 start:base(), palette:{pot:1, servo:1}, defaults:{pot:{r:10000}}, blocks:EMPTY, code:TEMPLATE, init:resetST,
 goals:[{t:"Knob all the way down: the servo goes to 0°", sticky:true, f:function(c){ var p = pot(c), s = part(c, "servo"); return running() && p && s && (p.s.knob < 0.05 || p.s.knob > 0.95) && (s.s.angle < 8 || s.s.angle > 172) && (ST.end = ST.end || (s.s.angle < 8 ? "lo" : "hi")); }},
        {t:"Knob all the way up: the servo goes to 180°", sticky:true, f:function(c){ var p = pot(c), s = part(c, "servo"); return running() && ST.end && p && s && ((ST.end === "lo" && s.s.angle > 172) || (ST.end === "hi" && s.s.angle < 8)); }},
        {t:"Knob in the middle: about 90°", sticky:true, f:function(c){ var p = pot(c), s = part(c, "servo"); return running() && p && s && Math.abs(p.s.knob - 0.5) < 0.1 && Math.abs(s.s.angle - 90) < 20; }}],
 hint:"Add-ons: <b>set servo on pin ~9 to</b> ( <b>map</b> (read analog pin A0) from 0–1023 to 0–180 ). Add a short wait (0.05 s).",
 well:"A sensor controlling an actuator in proportion: that's how a remote-control steering servo works."},

{id:"pa-lightbar", year:5, kind:"code", arduino:true, title:"Light meter bar graph", blurb:"More light, more LEDs.", board:BOARD,
 intro:"<p>Make the LDR voltage divider: <b>LDR</b> from the + rail to a column, <b>10 kΩ resistor</b> from that column to the − rail, and the column to <b>A0</b>. Add a <b>NeoPixel strip</b>: GND to −, 5V to +, DIN to <b>pin 6</b>.</p><p>Light up more LEDs as it gets brighter, like a bar graph: count from 0 to 7 and light each LED if the reading is high enough.</p>",
 start:base(), palette:{ldr:1, resistor:1, neo:1}, defaults:{resistor:{r:10000}}, blocks:EMPTY, code:TEMPLATE, init:resetST, light:0.5,
 goals:[{t:"Bright light: 6 or more LEDs are on", sticky:true, f:function(c){ var n = part(c, "neo"), k = n && n.s.px ? n.s.px.filter(function(x){ return x[0] + x[1] + x[2] > 20; }).length : 0; return running() && LabS().env.light >= 0.85 && k >= 6; }},
        {t:"Dark: 2 or fewer LEDs are on", sticky:true, f:function(c){ var n = part(c, "neo"), k = n && n.s.px ? n.s.px.filter(function(x){ return x[0] + x[1] + x[2] > 20; }).length : 0; return running() && LabS().env.light <= 0.15 && n && n.s.px && k <= 2; }}],
 hint:"Read A0 and <b>map</b> it from 0–1023 to 0–8: that's how many LEDs to light. Then <b>count with i from 0 to 7</b>: if i &lt; that number, set LED i to a colour, otherwise set it to 0, 0, 0. After the loop, <b>show</b>.",
 well:"Turning a number into a picture: that's how volume meters and battery indicators work."}
);
window.CIRCUIT_LEVELS = LV;
window.CIRCUIT_EXAMPLES = [
 {name:"Arduino: blink an LED on a breadboard", c:{parts:[["uno",11,12],["bb",34,12],["led",28,9,0,{c:"red"}],["resistor",29,6,1,{r:220}]],
   wires:[[[3,5],[3,2],[21,2]],{d:[[21,2],[22,5]]},{d:[[10,5],[27,8]]}]}, board:[46,24]},
 {name:"Switched LED", c:SWITCHED_LED},
 {name:"Night light (LDR and transistor)", c:NIGHT},
 {name:"Heat alarm (thermistor)", c:HEAT},
 {name:"Motor reversing (DPDT)", c:REVERSE},
 {name:"Motor drive with limit switches", c:LIMITS, board:[23,15]},
 {name:"Latching alarm (relay)", c:LATCH, board:[22,13]},
 {name:"Frost warning light (thermistor)", c:FROST},
 {name:"Drawer alarm (light-activated)", c:DRAWER},
 {name:"Overheat warning light", c:OVERHEAT},
 {name:"Automatic street lamp (relay + bulb)", c:STREET, board:[20,12]},
 {name:"Automatic cooling fan (relay + motor)", c:FAN, board:[20,12]}
];
})();
