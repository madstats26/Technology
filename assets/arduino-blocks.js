/* Arduino blocks for the circuit lab: Blockly blocks that write real Arduino code.
   Pins used by the blocks get their pinMode set automatically, like Tinkercad. */
(function(){
"use strict";
var Lab = window.CircuitLab, B = window.Blockly;
if(!B || !Lab) return;

var DPINS = [], APINS = [], PWM = [["~3","3"],["~5","5"],["~6","6"],["~9","9"],["~10","10"],["~11","11"]];
for(var i = 0; i <= 13; i++) DPINS.push([String(i), String(i)]);
for(i = 0; i <= 5; i++){ DPINS.push(["A" + i, "A" + i]); APINS.push(["A" + i, "A" + i]); }

var C = {out:"#16a34a", inp:"#8b5cf6", ctl:"#f59e0b", ser:"#0ea5e9", lib:"#ef4444", start:"#e8a400", logic:"#3b82f6", math:"#6366f1", vars:"#db2777"};
B.defineBlocksWithJsonArray([
 {type:"ard_setup", message0:"when the Arduino starts %1 %2", args0:[{type:"input_dummy"},{type:"input_statement", name:"DO"}], colour:C.start, tooltip:"These blocks run once, when the Arduino is switched on or reset. (setup)"},
 {type:"ard_loop", message0:"forever %1 %2", args0:[{type:"input_dummy"},{type:"input_statement", name:"DO"}], colour:C.start, tooltip:"These blocks run over and over again, forever. (loop)"},
 {type:"ard_dwrite", message0:"set pin %1 to %2", args0:[{type:"field_dropdown", name:"PIN", options:DPINS}, {type:"field_dropdown", name:"V", options:[["HIGH","HIGH"],["LOW","LOW"]]}], previousStatement:null, nextStatement:null, colour:C.out, tooltip:"HIGH gives 5 V on the pin (on). LOW gives 0 V (off)."},
 {type:"ard_led_builtin", message0:"set built-in LED to %1", args0:[{type:"field_dropdown", name:"V", options:[["on","HIGH"],["off","LOW"]]}], previousStatement:null, nextStatement:null, colour:C.out, tooltip:"The little L light on the board (pin 13)."},
 {type:"ard_awrite", message0:"set pin %1 to level %2", args0:[{type:"field_dropdown", name:"PIN", options:PWM}, {type:"input_value", name:"V", check:"Number"}], inputsInline:true, previousStatement:null, nextStatement:null, colour:C.out, tooltip:"PWM: 0 is off, 255 is fully on. Use it to dim an LED or slow a motor. Only the ~ pins can do this."},
 {type:"ard_tone", message0:"play tone on pin %1 at %2 Hz", args0:[{type:"field_dropdown", name:"PIN", options:DPINS}, {type:"input_value", name:"F", check:"Number"}], inputsInline:true, previousStatement:null, nextStatement:null, colour:C.out, tooltip:"Makes a buzzer or speaker play a note. 440 Hz is the note A."},
 {type:"ard_notone", message0:"stop tone on pin %1", args0:[{type:"field_dropdown", name:"PIN", options:DPINS}], previousStatement:null, nextStatement:null, colour:C.out},
 {type:"ard_dread", message0:"read digital pin %1 %2", args0:[{type:"field_dropdown", name:"PIN", options:DPINS}, {type:"field_dropdown", name:"PU", options:[["",""],["(with pull-up)","PU"]]}], output:"Number", colour:C.inp, tooltip:"Gives 1 (HIGH) if the pin is near 5 V, or 0 (LOW) if it is near 0 V. With pull-up, an unconnected pin reads 1 and a button to GND makes it 0."},
 {type:"ard_aread", message0:"read analog pin %1", args0:[{type:"field_dropdown", name:"PIN", options:APINS}], output:"Number", colour:C.inp, tooltip:"Gives a number from 0 (0 V) to 1023 (5 V). Use it with an LDR, thermistor or potentiometer."},
 {type:"ard_hl", message0:"%1", args0:[{type:"field_dropdown", name:"V", options:[["HIGH","HIGH"],["LOW","LOW"]]}], output:"Number", colour:C.inp},
 {type:"ard_millis", message0:"time since start (ms)", output:"Number", colour:C.inp, tooltip:"millis(): milliseconds since the program started."},
 {type:"ard_wait", message0:"wait %1 %2", args0:[{type:"input_value", name:"T", check:"Number"}, {type:"field_dropdown", name:"U", options:[["seconds","s"],["milliseconds","ms"]]}], inputsInline:true, previousStatement:null, nextStatement:null, colour:C.ctl, tooltip:"Pause before doing the next block."},
 {type:"ard_print", message0:"print to serial monitor %1 %2", args0:[{type:"input_value", name:"V"}, {type:"field_dropdown", name:"NL", options:[["with new line","ln"],["without new line",""]]}], inputsInline:true, previousStatement:null, nextStatement:null, colour:C.ser, tooltip:"Shows a value or text in the Serial Monitor. Great for checking readings."},
 {type:"ard_join", message0:"join %1 %2", args0:[{type:"input_value", name:"A"}, {type:"input_value", name:"B"}], inputsInline:true, output:"String", colour:C.ser},
 {type:"ard_map", message0:"map %1 from %2 – %3 to %4 – %5", args0:[{type:"input_value", name:"V", check:"Number"},{type:"input_value", name:"A", check:"Number"},{type:"input_value", name:"B", check:"Number"},{type:"input_value", name:"C", check:"Number"},{type:"input_value", name:"D", check:"Number"}], inputsInline:true, output:"Number", colour:C.math, tooltip:"Changes a number from one range to another, e.g. 0–1023 into 0–255."},
 {type:"ard_constrain", message0:"keep %1 between %2 and %3", args0:[{type:"input_value", name:"V", check:"Number"},{type:"input_value", name:"A", check:"Number"},{type:"input_value", name:"B", check:"Number"}], inputsInline:true, output:"Number", colour:C.math},
 {type:"ard_random", message0:"random number from %1 to %2", args0:[{type:"input_value", name:"A", check:"Number"},{type:"input_value", name:"B", check:"Number"}], inputsInline:true, output:"Number", colour:C.math}
]);

/* ---------- generator: blocks -> Arduino C ---------- */
var O = {ATOMIC:0, UNARY:2, MUL:3, ADD:4, REL:6, EQ:7, AND:11, OR:12, COND:13, NONE:99};
var gen = new B.CodeGenerator("Arduino");
gen.INDENT = "  ";
gen.scrub_ = function(block, code, thisOnly){ var next = block.nextConnection && block.nextConnection.targetBlock(); return code + (next && !thisOnly ? gen.blockToCode(next) : ""); };
function pinExpr(p){ return p; }
function useOut(p){ gen.st.out[p] = 1; }
function vName(block, f){ return cname(block.getField(f || "VAR").getText()); }
function cname(n){ var s = String(n).replace(/[^A-Za-z0-9_]/g, "_"); if(/^[0-9]/.test(s)) s = "v_" + s; if(RESERVED[s]) s = s + "_"; return s || "v"; }
var RESERVED = {}; ("int long float void if else for while do switch case break return HIGH LOW INPUT OUTPUT setup loop delay byte char bool String true false const unsigned").split(" ").forEach(function(w){ RESERVED[w] = 1; });
function val(b, n, o){ return gen.valueToCode(b, n, o === undefined ? O.NONE : o) || "0"; }
var F = gen.forBlock;
F.ard_setup = function(){ return ""; }; F.ard_loop = function(){ return ""; };
F.ard_dwrite = function(b){ var p = b.getFieldValue("PIN"); useOut(p); return "digitalWrite(" + p + ", " + b.getFieldValue("V") + ");\n"; };
F.ard_led_builtin = function(b){ useOut("13"); return "digitalWrite(13, " + b.getFieldValue("V") + ");\n"; };
F.ard_awrite = function(b){ var p = b.getFieldValue("PIN"); useOut(p); return "analogWrite(" + p + ", " + val(b, "V") + ");\n"; };
F.ard_tone = function(b){ var p = b.getFieldValue("PIN"); useOut(p); return "tone(" + p + ", " + val(b, "F") + ");\n"; };
F.ard_notone = function(b){ return "noTone(" + b.getFieldValue("PIN") + ");\n"; };
F.ard_dread = function(b){ var p = b.getFieldValue("PIN"); gen.st.inp[p] = b.getFieldValue("PU") ? "INPUT_PULLUP" : (gen.st.inp[p] || "INPUT"); return ["digitalRead(" + p + ")", O.ATOMIC]; };
F.ard_aread = function(b){ return ["analogRead(" + b.getFieldValue("PIN") + ")", O.ATOMIC]; };
F.ard_hl = function(b){ return [b.getFieldValue("V"), O.ATOMIC]; };
F.ard_millis = function(){ return ["millis()", O.ATOMIC]; };
F.ard_wait = function(b){ var t = val(b, "T", O.MUL); return b.getFieldValue("U") === "s" ? "delay(" + (/^\d+(\.\d+)?$/.test(t) ? String(Math.round(parseFloat(t) * 1000)) : t + " * 1000") + ");\n" : "delay(" + t + ");\n"; };
F.ard_print = function(b){ gen.st.serial = true; return "Serial.print" + b.getFieldValue("NL") + "(" + (gen.valueToCode(b, "V", O.NONE) || '""') + ");\n"; };
F.ard_join = function(b){ return ["String(" + (gen.valueToCode(b, "A", O.NONE) || '""') + ") + String(" + (gen.valueToCode(b, "B", O.NONE) || '""') + ")", O.ADD]; };
F.ard_map = function(b){ return ["map(" + ["V","A","B","C","D"].map(function(n){ return val(b, n); }).join(", ") + ")", O.ATOMIC]; };
F.ard_constrain = function(b){ return ["constrain(" + val(b, "V") + ", " + val(b, "A") + ", " + val(b, "B") + ")", O.ATOMIC]; };
F.ard_random = function(b){ return ["random(" + val(b, "A") + ", " + val(b, "B") + " + 1)", O.ATOMIC]; };
/* built-in Blockly blocks */
F.controls_if = function(b){
  var n = 0, code = "";
  do { var c = val(b, "IF" + n); code += (n ? " else if (" : "if (") + c + ") {\n" + gen.statementToCode(b, "DO" + n) + "}"; n++; } while(b.getInput("IF" + n));
  if(b.getInput("ELSE")) code += " else {\n" + gen.statementToCode(b, "ELSE") + "}";
  return code + "\n";
};
F.controls_repeat_ext = function(b){ var t = val(b, "TIMES"), v = gen.loopVar(); return "for (int " + v + " = 0; " + v + " < " + t + "; " + v + "++) {\n" + gen.statementToCode(b, "DO") + "}\n"; };
F.controls_whileUntil = function(b){ var c = val(b, "BOOL"); if(b.getFieldValue("MODE") === "UNTIL") c = "!(" + c + ")"; return "while (" + c + ") {\n" + gen.statementToCode(b, "DO") + "}\n"; };
F.controls_for = function(b){ var v = vName(b), a = val(b, "FROM"), z = val(b, "TO"), s = val(b, "BY"); var up = !/^-/.test(s); return "for (" + v + " = " + a + "; " + v + (up ? " <= " : " >= ") + z + "; " + v + " += " + s + ") {\n" + gen.statementToCode(b, "DO") + "}\n"; };
F.controls_flow_statements = function(b){ return b.getFieldValue("FLOW") === "BREAK" ? "break;\n" : "continue;\n"; };
F.logic_compare = function(b){ var ops = {EQ:"==", NEQ:"!=", LT:"<", LTE:"<=", GT:">", GTE:">="}, o = ops[b.getFieldValue("OP")], ord = o === "==" || o === "!=" ? O.EQ : O.REL; return [val(b, "A", ord) + " " + o + " " + val(b, "B", ord), ord]; };
F.logic_operation = function(b){ var and = b.getFieldValue("OP") === "AND", ord = and ? O.AND : O.OR; return [val(b, "A", ord) + (and ? " && " : " || ") + val(b, "B", ord), ord]; };
F.logic_negate = function(b){ return ["!" + val(b, "BOOL", O.UNARY), O.UNARY]; };
F.logic_boolean = function(b){ return [b.getFieldValue("BOOL") === "TRUE" ? "true" : "false", O.ATOMIC]; };
F.math_number = function(b){ var n = Number(b.getFieldValue("NUM")); return [String(n), n < 0 ? O.UNARY : O.ATOMIC]; };
F.math_arithmetic = function(b){ var t = {ADD:[" + ",O.ADD], MINUS:[" - ",O.ADD], MULTIPLY:[" * ",O.MUL], DIVIDE:[" / ",O.MUL]}[b.getFieldValue("OP")];
  if(!t) return ["pow(" + val(b, "A") + ", " + val(b, "B") + ")", O.ATOMIC]; return [val(b, "A", t[1]) + t[0] + val(b, "B", t[1] - 0.5), t[1]]; };
F.math_modulo = function(b){ return [val(b, "DIVIDEND", O.MUL) + " % " + val(b, "DIVISOR", O.MUL - 0.5), O.MUL]; };
F.math_random_int = function(b){ return ["random(" + val(b, "FROM") + ", " + val(b, "TO") + " + 1)", O.ATOMIC]; };
F.text = function(b){ return ['"' + String(b.getFieldValue("TEXT")).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"', O.ATOMIC]; };
F.variables_get = function(b){ return [vName(b), O.ATOMIC]; };
F.variables_set = function(b){ return vName(b) + " = " + val(b, "VALUE") + ";\n"; };
F.math_change = function(b){ return vName(b) + " += " + val(b, "DELTA") + ";\n"; };
gen.loopVar = function(){ gen.st.loops = (gen.st.loops || 0) + 1; return gen.st.loops === 1 ? "i" : "i" + gen.st.loops; };
/* extra generators added by libraries (stage: servo, LCD, ...) */
Lab.blockGen = gen; Lab.blockOrder = O;

function stmtsOf(ws, type){ var hats = ws.getTopBlocks(true).filter(function(b){ return b.type === type && b.isEnabled(); }); return hats.map(function(h){ return gen.statementToCode(h, "DO"); }).join(""); }
function generate(ws){
  gen.init(ws); gen.st = {out:{}, inp:{}, serial:false, loops:0, inc:{}, glob:{}, setup:[], funcs:{}};
  var setupBody = stmtsOf(ws, "ard_setup"), loopBody = stmtsOf(ws, "ard_loop");
  var vars = ws.getAllVariables().map(function(v){ return cname(v.name); });
  var st = gen.st, out = "";
  Object.keys(st.inc).forEach(function(h){ out += "#include <" + h + ">\n"; });
  if(Object.keys(st.inc).length) out += "\n";
  Object.keys(st.glob).forEach(function(k){ out += st.glob[k] + "\n"; });
  vars.forEach(function(v){ out += "long " + v + " = 0;\n"; });
  if(vars.length || Object.keys(st.glob).length) out += "\n";
  Object.keys(st.funcs).forEach(function(k){ out += st.funcs[k] + "\n"; });
  var pre = [];
  if(st.serial) pre.push("Serial.begin(9600);");
  Object.keys(st.out).sort(sortPins).forEach(function(p){ pre.push("pinMode(" + p + ", OUTPUT);"); });
  Object.keys(st.inp).sort(sortPins).forEach(function(p){ if(!st.out[p] && (st.inp[p] === "INPUT_PULLUP" || !/^A/.test(p))) pre.push("pinMode(" + p + ", " + st.inp[p] + ");"); });
  st.setup.forEach(function(l){ pre.push(l); });
  out += "void setup() {\n" + pre.map(function(l){ return "  " + l + "\n"; }).join("") + setupBody + "}\n\nvoid loop() {\n" + loopBody + "}\n";
  return out;
}
function sortPins(a, b){ var na = /^A/.test(a) ? 14 + +a.slice(1) : +a, nb = /^A/.test(b) ? 14 + +b.slice(1) : +b; return na - nb; }

/* ---------- toolbox and workspace ---------- */
function sh(n){ return {shadow:{type:"math_number", fields:{NUM:n}}}; }
var TOOLBOX = {kind:"categoryToolbox", contents:[
  {kind:"category", name:"💡 Output", colour:C.out, contents:[
    {kind:"block", type:"ard_dwrite"}, {kind:"block", type:"ard_led_builtin"},
    {kind:"block", type:"ard_awrite", inputs:{V:sh(128)}},
    {kind:"block", type:"ard_tone", inputs:{F:sh(440)}}, {kind:"block", type:"ard_notone"}]},
  {kind:"category", name:"🎛️ Input", colour:C.inp, contents:[
    {kind:"block", type:"ard_dread"}, {kind:"block", type:"ard_aread"}, {kind:"block", type:"ard_hl"}, {kind:"block", type:"ard_millis"}]},
  {kind:"category", name:"🔁 Control", colour:C.ctl, contents:[
    {kind:"block", type:"ard_setup"}, {kind:"block", type:"ard_loop"},
    {kind:"block", type:"ard_wait", inputs:{T:sh(1)}},
    {kind:"block", type:"controls_if"}, {kind:"block", type:"controls_if", extraState:{hasElse:true}},
    {kind:"block", type:"controls_repeat_ext", inputs:{TIMES:sh(5)}},
    {kind:"block", type:"controls_whileUntil"},
    {kind:"block", type:"controls_for", inputs:{FROM:sh(1), TO:sh(10), BY:sh(1)}},
    {kind:"block", type:"controls_flow_statements"}]},
  {kind:"category", name:"⚖️ Logic", colour:C.logic, contents:[
    {kind:"block", type:"logic_compare"}, {kind:"block", type:"logic_operation"}, {kind:"block", type:"logic_negate"}, {kind:"block", type:"logic_boolean"}]},
  {kind:"category", name:"➗ Maths", colour:C.math, contents:[
    {kind:"block", type:"math_number"}, {kind:"block", type:"math_arithmetic", inputs:{A:sh(1), B:sh(1)}}, {kind:"block", type:"math_modulo", inputs:{DIVIDEND:sh(10), DIVISOR:sh(3)}},
    {kind:"block", type:"ard_map", inputs:{V:sh(0), A:sh(0), B:sh(1023), C:sh(0), D:sh(255)}},
    {kind:"block", type:"ard_constrain", inputs:{V:sh(0), A:sh(0), B:sh(255)}},
    {kind:"block", type:"ard_random", inputs:{A:sh(1), B:sh(6)}}]},
  {kind:"category", name:"💬 Serial", colour:C.ser, contents:[
    {kind:"block", type:"ard_print", inputs:{V:{shadow:{type:"text", fields:{TEXT:"Hello"}}}}}, {kind:"block", type:"text"},
    {kind:"block", type:"ard_join", inputs:{A:{shadow:{type:"text", fields:{TEXT:"Reading: "}}}}}]},
  {kind:"category", name:"📦 Variables", colour:C.vars, custom:"VARIABLE"}
]};
Lab.blockToolbox = TOOLBOX;
var BLINK = {blocks:{languageVersion:0, blocks:[
  {type:"ard_setup", x:20, y:20},
  {type:"ard_loop", x:20, y:110, inputs:{DO:{block:{type:"ard_dwrite", fields:{PIN:"13", V:"HIGH"}, next:{block:{type:"ard_wait", inputs:{T:sh(1)}, next:{block:{type:"ard_dwrite", fields:{PIN:"13", V:"LOW"}, next:{block:{type:"ard_wait", inputs:{T:sh(1)}}}}}}}}}}}
]}};

var ws = null;
function inject(){
  if(ws) return ws;
  var theme = B.Theme.defineTheme("techlab", {base:B.Themes.Classic, startHats:true,
    blockStyles:{logic_blocks:{colourPrimary:C.logic}, loop_blocks:{colourPrimary:C.ctl}, math_blocks:{colourPrimary:C.math}, text_blocks:{colourPrimary:C.ser}, variable_blocks:{colourPrimary:C.vars}, procedure_blocks:{colourPrimary:"#14b8a6"}},
    componentStyles:{workspaceBackgroundColour:"#f6f8fb", toolboxBackgroundColour:"#14283c", toolboxForegroundColour:"#ffffff", flyoutBackgroundColour:"#e8eef4", flyoutForegroundColour:"#14283c", flyoutOpacity:0.98, scrollbarColour:"#a9b6c3", scrollbarOpacity:0.7, insertionMarkerColour:"#0b6e99", insertionMarkerOpacity:0.4, cursorColour:"#0b6e99"},
    fontStyle:{family:'"Public Sans", system-ui, sans-serif', weight:"700", size:12.5}});
  ws = B.inject("lblocks", {toolbox:TOOLBOX, media:"assets/vendor/blockly/media/", trashcan:true, sounds:false, zoom:{controls:true, wheel:true, startScale:0.9, maxScale:2, minScale:0.4, scaleSpeed:1.15}, move:{scrollbars:true, drag:true, wheel:false}, grid:{spacing:28, length:3, colour:"#dbe3ea", snap:true}, renderer:"zelos", theme:theme});
  ws.addChangeListener(function(e){ if(e.isUiEvent) return; Lab.blocks.dirtyText = false; clearTimeout(ws._t); ws._t = setTimeout(function(){ Lab.code.save(); }, 400); });
  return ws;
}
Lab.blocks = {
  dirtyText:false,
  code:function(){ return generate(inject()); },
  save:function(){ return ws ? B.serialization.workspaces.save(ws) : null; },
  load:function(json, mode){
    inject(); B.Events.disable();
    try { ws.clear(); B.serialization.workspaces.load(json || (S().level && S().level.blocks) || BLINK, ws); } catch(e){ ws.clear(); B.serialization.workspaces.load(BLINK, ws); }
    B.Events.enable();
    Lab.setMode(mode === "text" ? "text" : "blocks");
    if(mode === "text"){ /* keep their typed code */ } else document.getElementById("ltext").value = generate(ws);
  },
  resize:function(){ if(ws){ B.svgResize(ws); } },
  ws:function(){ return inject(); }
};
function S(){ return Lab.S; }
document.getElementById("ltext").addEventListener("input", function(){ Lab.blocks.dirtyText = true; });
window.addEventListener("resize", function(){ Lab.blocks.resize(); });
})();
