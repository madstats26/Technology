/* Arduino code runner for the circuit lab.
   A C/C++ interpreter for the parts of Arduino code that school projects use:
   variables (with real Uno sizes: int is 16-bit), arrays, if/else, switch, for/while/do loops,
   functions, #define, String, Serial, the pin functions, timing, and built-in libraries.
   Code runs as a generator so delay() pauses without freezing the page. */
(function(root){
"use strict";
var A = root.ArduinoSim = {};

/* ---------- errors with line numbers ---------- */
function CErr(line, msg){ this.line = line; this.message = msg; }
CErr.prototype.toString = function(){ return "Line " + this.line + ": " + this.message; };
A.CErr = CErr;

/* ---------- types ---------- */
var T = {
  int:{k:"int", bits:16, uns:false, n:"int"}, uint:{k:"int", bits:16, uns:true, n:"unsigned int"},
  long:{k:"int", bits:32, uns:false, n:"long"}, ulong:{k:"int", bits:32, uns:true, n:"unsigned long"},
  byte:{k:"int", bits:8, uns:true, n:"byte"}, char:{k:"int", bits:8, uns:false, ch:true, n:"char"}, schar:{k:"int", bits:8, uns:false, n:"int8_t"},
  bool:{k:"bool", n:"bool"}, float:{k:"float", n:"float"}, str:{k:"str", n:"String"}, cstr:{k:"str", lit:true, n:"text"}, void:{k:"void", n:"void"}, obj:{k:"obj", n:"object"}
};
A.T = T;
var TYPEWORDS = {"void":1,"int":1,"long":1,"short":1,"unsigned":1,"signed":1,"float":1,"double":1,"bool":1,"boolean":1,"byte":1,"char":1,"word":1,"String":1,
  "uint8_t":1,"int8_t":1,"uint16_t":1,"int16_t":1,"uint32_t":1,"int32_t":1,"size_t":1};
var QUALS = {"const":1,"static":1,"volatile":1,"inline":1,"unsigned":1,"signed":1};
function typeOf(words, line){
  var w = words.join(" "), has = function(x){ return words.indexOf(x) >= 0; }, uns = has("unsigned");
  if(has("float") || has("double")) return T.float;
  if(has("bool") || has("boolean")) return T.bool;
  if(has("String")) return T.str;
  if(has("void")) return T.void;
  if(has("char")) return uns ? T.byte : T.char;
  if(has("byte") || has("uint8_t")) return T.byte;
  if(has("int8_t")) return T.schar;
  if(has("uint32_t") || has("size_t")) return T.ulong;
  if(has("int32_t")) return T.long;
  if(has("long")) return uns ? T.ulong : T.long;
  if(has("uint16_t") || has("word")) return T.uint;
  if(has("int16_t") || has("short") || has("int")) return uns ? T.uint : T.int;
  if(uns || has("signed")) return uns ? T.uint : T.int;
  throw new CErr(line, "I don't recognise the type \"" + w + "\".");
}
function wrap(v, t){
  if(!t) return v;
  if(t.k === "int"){
    if(typeof v === "string") v = parseInt(v, 10) || 0;
    v = Math.trunc(+v); if(!isFinite(v)) v = 0;
    var m = Math.pow(2, t.bits); v = ((v % m) + m) % m; if(!t.uns && v >= m / 2) v -= m; return v;
  }
  if(t.k === "bool") return v ? 1 : 0;
  if(t.k === "float") return Math.fround(+v || 0);
  if(t.k === "str") return typeof v === "string" ? v : String(v);
  return v;
}
function litType(tok){
  if(tok.f) return T.float;
  var v = tok.v;
  if(tok.u) return (tok.l || v > 65535) ? T.ulong : T.uint;
  if(tok.l || v > 32767 || v < -32768) return T.long;
  return T.int;
}
function promote(a, b){
  if(a.k === "str" || b.k === "str") return T.str;
  if(a.k === "float" || b.k === "float") return T.float;
  var ab = a.k === "int" ? a.bits : 16, bb = b.k === "int" ? b.bits : 16, bits = Math.max(16, ab, bb);
  var uns = (ab === bits && a.uns) || (bb === bits && b.uns);
  return bits === 32 ? (uns ? T.ulong : T.long) : (uns ? T.uint : T.int);
}
function fmtNum(v, t, digits){
  if(t.k === "float"){ if(!isFinite(v)) return isNaN(v) ? "nan" : (v > 0 ? "inf" : "-inf"); return v.toFixed(digits === undefined ? 2 : digits); }
  if(t.ch) return String.fromCharCode(v & 255);
  return String(v);
}
A.fmt = function(val){ return val.t.k === "str" ? val.v : fmtNum(val.v, val.t); };

/* ---------- tokenizer with #include and #define ---------- */
var OPS = ["<<=",">>=","++","--","+=","-=","*=","/=","%=","&=","|=","^=","==","!=","<=",">=","&&","||","<<",">>","->","::",
  "+","-","*","/","%","=","<",">","!","~","&","|","^","?",":",";",",",".","(",")","[","]","{","}"];
function escCh(c){ return ({n:"\n", t:"\t", r:"\r", "0":"\0", "\\":"\\", "'":"'", '"':'"'})[c] || c; }
function lex(src, startLine, defs, includes, depth){
  var toks = [], i = 0, line = startLine, n = src.length;
  while(i < n){
    var ch = src[i];
    if(ch === "\n"){ line++; i++; continue; }
    if(ch === " " || ch === "\t" || ch === "\r" || ch === "\f" || ch === "\v"){ i++; continue; }
    if(ch === "/" && src[i+1] === "/"){ while(i < n && src[i] !== "\n") i++; continue; }
    if(ch === "/" && src[i+1] === "*"){ var e = src.indexOf("*/", i + 2); if(e < 0) throw new CErr(line, "A comment that starts with /* is never closed with */."); for(var k = i; k < e; k++) if(src[k] === "\n") line++; i = e + 2; continue; }
    if(ch === "#"){
      var end = src.indexOf("\n", i); if(end < 0) end = n;
      var ln = src.slice(i, end).replace(/\/\/.*$/, "").trim(), m; i = end;
      if((m = /^#\s*include\s*[<"]\s*([^>"\s]+)\s*[>"]/.exec(ln))) includes.push({name:m[1], line:line});
      else if((m = /^#\s*define\s+([A-Za-z_]\w*)(\()?\s*(.*)$/.exec(ln))){
        if(m[2]) throw new CErr(line, "#define with brackets, like #define NAME(x), isn't supported here. Write a function instead.");
        defs[m[1]] = lex(m[3], line, defs, includes, (depth || 0) + 1);
      }
      else if(/^#\s*(ifndef|ifdef|endif|pragma|if|else|elif|undef)\b/.test(ln)){}
      else if(/^#\s*include/.test(ln)) throw new CErr(line, "Write #include like this: #include <Servo.h>");
      else throw new CErr(line, "I don't understand \"" + ln + "\".");
      continue;
    }
    var t = null;
    if((ch >= "0" && ch <= "9") || (ch === "." && src[i+1] >= "0" && src[i+1] <= "9")){
      var mm = /^(0[xX][0-9a-fA-F]+|0[bB][01]+|B[01]+(?![\w])|\d*\.?\d+(?:[eE][+-]?\d+)?\.?)([uUlLfF]*)/.exec(src.slice(i, i + 60));
      var txt = mm[1], suf = mm[2].toLowerCase(), hex = /^0[xX]/.test(txt), bin = /^0[bB]/.test(txt);
      var isF = !hex && !bin && /[.eE]/.test(txt);
      var val = hex ? parseInt(txt, 16) : bin ? parseInt(txt.slice(2), 2) : parseFloat(txt);
      t = {t:"num", v:val, f:isF, l:suf.indexOf("l") >= 0, u:suf.indexOf("u") >= 0, line:line}; i += mm[0].length;
      if(/[A-Za-z_]/.test(src[i] || "")) throw new CErr(line, "\"" + txt + src.slice(i).match(/^\w*/)[0] + "\" isn't a valid number or name. Names can't start with a digit.");
    } else if(/[A-Za-z_]/.test(ch)){
      var mi = /^[A-Za-z_]\w*/.exec(src.slice(i, i + 100)); i += mi[0].length;
      if(defs[mi[0]] && (depth || 0) < 20){ defs[mi[0]].forEach(function(d){ var c = {}; for(var key in d) c[key] = d[key]; c.line = line; toks.push(c); }); continue; }
      t = {t:"id", v:mi[0], line:line};
    } else if(ch === '"'){
      var j = i + 1, sv = "";
      while(j < n && src[j] !== '"'){ if(src[j] === "\n") throw new CErr(line, "This text is missing its closing \" mark."); if(src[j] === "\\"){ sv += escCh(src[j+1]); j += 2; } else sv += src[j++]; }
      if(j >= n) throw new CErr(line, "This text is missing its closing \" mark.");
      t = {t:"str", v:sv, line:line}; i = j + 1;
      /* "a" "b" joins */
      var last = toks[toks.length - 1]; if(last && last.t === "str"){ last.v += sv; continue; }
    } else if(ch === "'"){
      var c2 = src[i+1], len = 3; if(c2 === "\\"){ c2 = escCh(src[i+2]); len = 4; }
      if(src[i + len - 1] !== "'") throw new CErr(line, "A single character goes between ' marks, like 'A'. For words, use \" marks.");
      t = {t:"num", v:c2.charCodeAt(0), ch:true, line:line}; i += len;
    } else {
      for(var o = 0; o < OPS.length; o++){ if(src.substr(i, OPS[o].length) === OPS[o]){ t = {t:"op", v:OPS[o], line:line}; i += OPS[o].length; break; } }
      if(!t) throw new CErr(line, "Unexpected character \"" + ch + "\".");
    }
    toks.push(t);
  }
  return toks;
}

/* ---------- parser ---------- */
function Parser(toks, classes){ this.k = toks; this.i = 0; this.classes = classes; }
var P = Parser.prototype;
P.peek = function(o){ return this.k[this.i + (o || 0)] || this.k[this.k.length - 1]; };
P.next = function(){ return this.k[this.i++] || this.k[this.k.length - 1]; };
P.is = function(v, o){ var t = this.peek(o); return (t.t === "op" || t.t === "id") && t.v === v; };
P.eat = function(v){ if(this.is(v)){ return this.next(); } return null; };
P.want = function(v, what){
  var t = this.peek();
  if(this.is(v)) return this.next();
  var prev = this.k[this.i - 1];
  if(v === ";") throw new CErr(prev ? prev.line : t.line, "Missing ; at the end of this line.");
  throw new CErr(t.line, "Expected \"" + v + "\"" + (what ? " " + what : "") + " but found " + desc(t) + ".");
};
function desc(t){ return t.t === "eof" ? "the end of the code" : t.t === "str" ? "text" : "\"" + t.v + "\""; }
P.isType = function(o){ var t = this.peek(o); return t.t === "id" && (TYPEWORDS[t.v] || QUALS[t.v] || this.classes[t.v]); };
P.type = function(){
  var words = [], line = this.peek().line, cls = null;
  while(this.peek().t === "id" && (TYPEWORDS[this.peek().v] || QUALS[this.peek().v] || (this.classes[this.peek().v] && !words.length))){
    var w = this.next().v; if(this.classes[w]){ cls = w; break; }
    if(w === "const" || w === "static" || w === "volatile" || w === "inline") continue;
    words.push(w);
    if(!TYPEWORDS[this.peek().v]) break;
  }
  if(cls) return {k:"obj", cls:cls, n:cls};
  return typeOf(words, line);
};
P.program = function(){
  var out = {globals:[], funcs:{}};
  while(this.peek().t !== "eof"){
    var t = this.peek();
    if(t.t === "id" && (t.v === "class" || t.v === "struct" || t.v === "enum" || t.v === "typedef")) throw new CErr(t.line, "\"" + t.v + "\" isn't supported in the simulator. Use variables, arrays and functions.");
    if(!this.isType()){
      if(t.t === "id" && /^[A-Z]/.test(t.v) && this.peek(1).t === "id") throw new CErr(t.line, "\"" + t.v + "\" isn't a type I know. If it comes from a library, check the #include line at the top. Libraries available: " + A.libNames().join(", ") + ".");
      if(t.t === "id" && this.is("(", 1)) throw new CErr(t.line, "Code like " + t.v + "(...) has to go inside a function, such as setup() or loop().");
      throw new CErr(t.line, "Expected a type such as int, float or void here, but found " + desc(t) + ".");
    }
    var ty = this.type(), name = this.next();
    if(name.t !== "id") throw new CErr(name.line, "Expected a name after the type.");
    if(this.is("(") && ty.k !== "obj"){
      var f = this.func(ty, name);
      if(f.body){ if(out.funcs[f.name] && out.funcs[f.name].body) throw new CErr(name.line, "There are two functions called " + f.name + "()."); out.funcs[f.name] = f; }
      else if(!out.funcs[f.name]) out.funcs[f.name] = f;
    } else {
      this.i--; out.globals.push(this.decl(ty));
    }
  }
  return out;
};
P.func = function(ty, name){
  this.want("(");
  var params = [];
  if(this.is("void") && this.is(")", 1)) this.next();
  while(!this.is(")")){
    if(!this.isType()) throw new CErr(this.peek().line, "Each input to a function needs a type, like int x.");
    var pt = this.type(), ref = !!this.eat("&"), pn = this.next(), arr = false;
    if(pn.t !== "id") throw new CErr(pn.line, "Expected a name for this input.");
    while(this.eat("[")){ while(!this.is("]")) this.next(); this.want("]"); arr = true; }
    params.push({t:pt, name:pn.v, ref:ref, arr:arr});
    if(!this.eat(",")) break;
  }
  this.want(")");
  if(this.eat(";")) return {name:name.v, ret:ty, params:params, body:null, line:name.line};
  if(!this.is("{")) throw new CErr(this.peek().line, "Expected { to start the function " + name.v + "().");
  return {name:name.v, ret:ty, params:params, body:this.block(), line:name.line};
};
/* declaration of one or more variables: int a = 1, b[3] = {1,2,3}; */
P.decl = function(ty){
  var line = this.peek().line, vars = [];
  do {
    var nm = this.next();
    if(nm.t !== "id") throw new CErr(nm.line, "Expected a variable name.");
    if(TYPEWORDS[nm.v]) throw new CErr(nm.line, "\"" + nm.v + "\" is a type, so it can't be used as a name.");
    var v = {name:nm.v, t:ty, dims:[], init:null, ctor:null, line:nm.line};
    while(this.eat("[")){ v.dims.push(this.is("]") ? null : this.expr()); this.want("]"); }
    if(ty.k === "obj" && this.is("(")){ this.next(); v.ctor = this.args(); }
    else if(this.eat("=")){
      if(this.is("{")) v.init = this.initList();
      else if(ty.k === "obj" && this.is(ty.cls)){ this.next(); this.want("("); v.ctor = this.args(); }
      else v.init = this.assign();
    }
    vars.push(v);
  } while(this.eat(","));
  this.want(";");
  return {k:"decl", vars:vars, line:line};
};
P.initList = function(){ this.want("{"); var items = []; while(!this.is("}")){ items.push(this.is("{") ? this.initList() : this.assign()); if(!this.eat(",")) break; } this.want("}"); return {k:"list", items:items}; };
P.args = function(){ var a = []; while(!this.is(")")){ a.push(this.assign()); if(!this.eat(",")) break; } this.want(")", "to close the brackets"); return a; };
P.block = function(){
  var open = this.want("{"), body = [];
  while(!this.is("}")){ if(this.peek().t === "eof") throw new CErr(open.line, "This { is never closed with a matching }."); body.push(this.stmt()); }
  this.next();
  return {k:"block", body:body, line:open.line};
};
P.stmt = function(){
  var t = this.peek(), line = t.line;
  if(this.is("{")) return this.block();
  if(this.eat(";")) return {k:"empty", line:line};
  if(t.t === "id"){
    switch(t.v){
      case "if": this.next(); this.want("(", "after if"); var c = this.expr(); this.want(")", "to close the if condition"); var th = this.stmt(), el = null; if(this.eat("else")) el = this.stmt(); return {k:"if", c:c, th:th, el:el, line:line};
      case "while": this.next(); this.want("(", "after while"); var wc = this.expr(); this.want(")"); return {k:"while", c:wc, body:this.stmt(), line:line};
      case "do": this.next(); var db = this.stmt(); this.want("while", "after the do { } block"); this.want("("); var dc = this.expr(); this.want(")"); this.want(";"); return {k:"do", c:dc, body:db, line:line};
      case "for": this.next(); this.want("(", "after for");
        var init = null; if(!this.is(";")){ if(this.isType()){ init = this.decl(this.type()); } else { init = {k:"expr", e:this.expr(), line:line}; this.want(";"); } } else this.next();
        var fc = this.is(";") ? null : this.expr(); this.want(";", "in the for loop");
        var st = this.is(")") ? null : this.expr(); this.want(")", "to close the for loop");
        return {k:"for", init:init, c:fc, st:st, body:this.stmt(), line:line};
      case "switch": this.next(); this.want("("); var sx = this.expr(); this.want(")"); this.want("{");
        var cases = [], cur = null;
        while(!this.is("}")){
          if(this.eat("case")){ var cv = this.expr(); this.want(":", "after the case value"); cur = {v:cv, body:[]}; cases.push(cur); }
          else if(this.eat("default")){ this.want(":"); cur = {v:null, body:[]}; cases.push(cur); }
          else { if(!cur) throw new CErr(this.peek().line, "Code inside switch must come after a case label."); cur.body.push(this.stmt()); }
        }
        this.next(); return {k:"switch", x:sx, cases:cases, line:line};
      case "return": this.next(); var rv = this.is(";") ? null : this.expr(); this.want(";"); return {k:"return", e:rv, line:line};
      case "break": this.next(); this.want(";"); return {k:"break", line:line};
      case "continue": this.next(); this.want(";"); return {k:"continue", line:line};
      case "else": throw new CErr(line, "This else has no matching if. Check the { } brackets above it.");
      case "goto": throw new CErr(line, "goto isn't supported.");
    }
    if(this.isType() && !(this.classes[t.v] && this.is("(", 1))){ var ty = this.type(); return this.decl(ty); }
  }
  var e = this.expr(); this.want(";");
  return {k:"expr", e:e, line:line};
};
P.expr = function(){ var e = this.assign(); while(this.is(",")){ this.next(); var r = this.assign(); e = {k:"comma", a:e, b:r, line:e.line}; } return e; };
var ASSIGN = {"=":1,"+=":1,"-=":1,"*=":1,"/=":1,"%=":1,"&=":1,"|=":1,"^=":1,"<<=":1,">>=":1};
P.assign = function(){
  var l = this.tern(), t = this.peek();
  if(t.t === "op" && ASSIGN[t.v]){ this.next(); var r = this.assign(); if(!(l.k === "var" || l.k === "idx")) throw new CErr(t.line, "You can only store a value in a variable or array item."); return {k:"assign", op:t.v, l:l, r:r, line:t.line}; }
  return l;
};
P.tern = function(){ var c = this.bin(0); if(this.is("?")){ var line = this.next().line, a = this.assign(); this.want(":", "in the ? : expression"); var b = this.assign(); return {k:"tern", c:c, a:a, b:b, line:line}; } return c; };
var PREC = [["||"],["&&"],["|"],["^"],["&"],["==","!="],["<",">","<=",">="],["<<",">>"],["+","-"],["*","/","%"]];
P.bin = function(lv){
  if(lv >= PREC.length) return this.unary();
  var l = this.bin(lv + 1);
  while(this.peek().t === "op" && PREC[lv].indexOf(this.peek().v) >= 0){ var op = this.next(); var r = this.bin(lv + 1); l = {k:"bin", op:op.v, a:l, b:r, line:op.line}; }
  return l;
};
P.unary = function(){
  var t = this.peek();
  if(t.t === "op"){
    if(t.v === "!" || t.v === "-" || t.v === "+" || t.v === "~"){ this.next(); return {k:"un", op:t.v, a:this.unary(), line:t.line}; }
    if(t.v === "++" || t.v === "--"){ this.next(); var x = this.unary(); return {k:"pre", op:t.v, a:x, line:t.line}; }
    if(t.v === "(" && this.isType(1) && !this.classes[this.peek(1).v]){
      var save = this.i; this.next(); var ty = this.type();
      if(this.eat(")")) return {k:"cast", t:ty, a:this.unary(), line:t.line};
      this.i = save;
    }
    if(t.v === "&" || t.v === "*") throw new CErr(t.line, "Pointers (& and * in front of names) aren't supported here.");
  }
  return this.post();
};
P.post = function(){
  var e = this.primary();
  for(;;){
    var t = this.peek();
    if(t.t !== "op") break;
    if(t.v === "++" || t.v === "--"){ this.next(); e = {k:"postinc", op:t.v, a:e, line:t.line}; }
    else if(t.v === "["){ this.next(); var ix = this.expr(); this.want("]"); e = {k:"idx", a:e, i:ix, line:t.line}; }
    else if(t.v === "." || t.v === "->"){ this.next(); var m = this.next(); if(m.t !== "id") throw new CErr(m.line, "Expected a name after the dot."); if(this.eat("(")) e = {k:"mcall", o:e, m:m.v, args:this.args(), line:m.line}; else e = {k:"prop", o:e, m:m.v, line:m.line}; }
    else if(t.v === "(" && e.k === "var"){ this.next(); e = {k:"call", f:e.name, args:this.args(), line:e.line}; }
    else break;
  }
  return e;
};
P.primary = function(){
  var t = this.next();
  if(t.t === "num") return {k:"num", v:t.v, t:t.ch ? T.char : litType(t), line:t.line};
  if(t.t === "str") return {k:"str", v:t.v, line:t.line};
  if(t.t === "op" && t.v === "("){ var e = this.expr(); this.want(")", "to close the bracket"); return e; }
  if(t.t === "id"){
    if(t.v === "true") return {k:"num", v:1, t:T.bool, line:t.line};
    if(t.v === "false") return {k:"num", v:0, t:T.bool, line:t.line};
    if(TYPEWORDS[t.v] && this.is("(")){ this.next(); var a = this.args(); var ty = typeOf([t.v], t.line); if(ty.k === "str") return {k:"call", f:"String", args:a, line:t.line}; return {k:"cast", t:ty, a:a[0] || {k:"num", v:0, t:T.int}, line:t.line}; }
    if(this.classes[t.v] && this.is("(")){ throw new CErr(t.line, "Create a " + t.v + " as a variable at the top of your code, like: " + t.v + " myThing;"); }
    return {k:"var", name:t.v, line:t.line};
  }
  if(t.t === "eof") throw new CErr(t.line, "The code ended too soon. Is a } or ) missing?");
  throw new CErr(t.line, "I didn't expect " + desc(t) + " here.");
};

/* ---------- built-in constants ---------- */
var CONST = {HIGH:[1,T.int], LOW:[0,T.int], INPUT:[0,T.int], OUTPUT:[1,T.int], INPUT_PULLUP:[2,T.int], LED_BUILTIN:[13,T.int],
  A0:[14,T.int], A1:[15,T.int], A2:[16,T.int], A3:[17,T.int], A4:[18,T.int], A5:[19,T.int],
  PI:[Math.PI,T.float], HALF_PI:[Math.PI/2,T.float], TWO_PI:[Math.PI*2,T.float], DEG_TO_RAD:[Math.PI/180,T.float], RAD_TO_DEG:[180/Math.PI,T.float],
  DEC:[10,T.int], HEX:[16,T.int], OCT:[8,T.int], BIN:[2,T.int],
  NEO_GRB:[82,T.int], NEO_RGB:[6,T.int], NEO_RGBW:[0,T.int], NEO_KHZ800:[0,T.int], NEO_KHZ400:[256,T.int]};

/* ---------- libraries: filled in by the lab (class name -> factory) ---------- */
A.LIBS = {};          /* header file -> {classes:{Name:factory}} */
A.libNames = function(){ return Object.keys(A.LIBS).map(function(h){ return "<" + h + ">"; }); };

/* ---------- compile ---------- */
A.compile = function(src){
  var defs = {}, includes = [];
  var toks = lex(src, 1, defs, includes, 0);
  toks.push({t:"eof", line:(src.match(/\n/g) || []).length + 1});
  var classes = {};
  includes.forEach(function(inc){
    var lib = A.LIBS[inc.name];
    if(lib){ Object.keys(lib.classes).forEach(function(c){ classes[c] = lib.classes[c]; }); return; }
    if(/^(Arduino|Wire|SPI|math|stdlib|avr\/\w+)\.h$/.test(inc.name)) return;
    throw new CErr(inc.line, "The library <" + inc.name + "> isn't in the simulator. Libraries you can use: " + A.libNames().join(", ") + ".");
  });
  var ast = new Parser(toks, classes).program();
  if(!ast.funcs.setup || !ast.funcs.setup.body) throw new CErr(1, "Your code needs a void setup() { } function. It runs once at the start.");
  if(!ast.funcs.loop || !ast.funcs.loop.body) throw new CErr(1, "Your code needs a void loop() { } function. It runs over and over.");
  return {ast:ast, classes:classes};
};

/* ---------- interpreter ---------- */
var BRK = {brk:1}, CONT = {cont:1};
function Ret(v){ this.v = v; }
function Env(parent){ this.vars = Object.create(null); this.parent = parent; }
Env.prototype.find = function(n){ var e = this; while(e){ if(n in e.vars) return e.vars[n]; e = e.parent; } return null; };

A.Runner = function(prog, hw){
  this.prog = prog; this.hw = hw; this.t = 0; this.ops = 0; this.gen = null; this.wait = null; this.error = null; this.done = false;
  this.globals = new Env(null); this.serialOn = false; this.warned = {};
  this.rnd = 12345;
};
var R = A.Runner.prototype;
R.err = function(line, msg){ throw new CErr(line, msg); };
R.start = function(){ this.gen = this.main(); };
R.main = function*(){
  var g = this.globals, self = this;
  for(var i = 0; i < this.prog.ast.globals.length; i++) yield* this.exec(this.prog.ast.globals[i], g);
  yield* this.callUser(this.prog.ast.funcs.setup, [], 0);
  for(;;){ yield* this.callUser(this.prog.ast.funcs.loop, [], 0); yield {tick:1}; }
};
/* run until simulated time reaches t + dt (ms). Returns false when the program has stopped. */
R.advance = function(dt){
  if(!this.gen || this.error || this.done) return false;
  var target = this.t + dt, guard = 0;
  try{
    while(this.t < target){
      if(this.wait !== null){ if(this.wait > target){ this.t = target; break; } this.t = Math.max(this.t, this.wait); this.wait = null; }
      var r = this.gen.next();
      if(r.done){ this.done = true; return false; }
      var y = r.value;
      if(y.wait !== undefined) this.wait = this.t + Math.max(0, y.wait);
      else if(y.tick){ this.t += 0.02; if(++guard > 4000){ this.t = target; break; } }
    }
  } catch(e){
    if(e instanceof CErr){ this.error = e; return false; }
    this.error = new CErr(this.line || 0, "The simulator hit a problem: " + (e && e.message || e)); return false;
  }
  return true;
};
R.tick = function*(){ if(++this.ops % 200 === 0) yield {tick:1}; };
R.callUser = function*(f, args, line){
  var env = new Env(this.globals);
  if(args.length !== f.params.length) this.err(line || f.line, f.name + "() needs " + f.params.length + " input" + (f.params.length === 1 ? "" : "s") + " but was given " + args.length + ".");
  for(var i = 0; i < f.params.length; i++){
    var p = f.params[i], a = args[i];
    if(p.arr || p.ref){ if(!a.ref) this.err(line, "Input " + (i+1) + " of " + f.name + "() must be a variable."); env.vars[p.name] = a.ref; }
    else env.vars[p.name] = {t:p.t, v:this.conv(a, p.t, line)};
  }
  this.depth = (this.depth || 0) + 1;
  if(this.depth > 200) this.err(line, f.name + "() keeps calling itself and never stops.");
  var r;
  try { r = yield* this.exec(f.body, env); } finally { this.depth--; }
  if(r instanceof Ret) return f.ret.k === "void" ? {v:0, t:T.void} : {v:this.conv(r.v, f.ret, line), t:f.ret};
  if(r === BRK || r === CONT) this.err(line, "break or continue was used outside a loop.");
  return {v:0, t:f.ret.k === "void" ? T.void : f.ret};
};
/* convert a value {v,t} to type t */
R.conv = function(val, t, line){
  if(t.k === "obj"){ if(val.t.k !== "obj") this.err(line, "Expected a " + t.cls + " here."); return val.v; }
  if(t.k === "str") return val.t.k === "str" ? val.v : (val.t.ch ? String.fromCharCode(val.v & 255) : fmtNum(val.v, val.t));
  if(val.t.k === "str"){ if(val.t.lit && t.ch) return wrap(val.v.charCodeAt(0) || 0, t); this.err(line, "You can't store text in a " + t.n + " variable. Use String, or .toInt() to turn text into a number."); }
  if(val.t.k === "void") this.err(line, "That function doesn't give back a value.");
  if(val.t.k === "obj") this.err(line, "That's an object, not a number.");
  return wrap(val.v, t);
};
R.truthy = function(val, line){ if(val.t.k === "str") return val.v.length > 0; if(val.t.k === "void") this.err(line, "That function doesn't give back a value to test."); return val.v !== 0 && !Number.isNaN(val.v); };

/* make storage for a declared variable */
R.alloc = function*(d, env){
  if(d.name in env.vars) this.err(d.line, "There's already a variable called " + d.name + " here.");
  if(d.t.k === "void") this.err(d.line, "A variable can't be void.");
  if(d.dims.length){
    var dims = [];
    for(var i = 0; i < d.dims.length; i++){
      if(d.dims[i] === null){ if(i === 0 && d.init && d.init.k === "list"){ dims.push(d.init.items.length); continue; } if(i === 0 && d.init && d.init.k === "str"){ dims.push(d.init.v.length + 1); continue; } this.err(d.line, "Give the size of the array " + d.name + ", or a list of starting values."); }
      var n = yield* this.ev(d.dims[i], env); dims.push(n.v);
      if(n.v <= 0 || n.v > 2000) this.err(d.line, "Array size " + n.v + " is too " + (n.v <= 0 ? "small" : "big") + ".");
    }
    var self = this, mk = function(level){ var a = new Array(dims[level]); for(var j = 0; j < a.length; j++) a[j] = level + 1 < dims.length ? mk(level + 1) : (d.t.k === "str" ? "" : 0); return a; };
    var arr = mk(0);
    if(d.init){
      if(d.init.k === "str" && d.t.ch){ for(var c = 0; c < d.init.v.length && c < arr.length; c++) arr[c] = d.init.v.charCodeAt(c); }
      else if(d.init.k === "list"){
        var fill = function*(dst, list, level){ if(list.items.length > dst.length) self.err(d.line, "Too many starting values for " + d.name + "."); for(var k = 0; k < list.items.length; k++){ var it = list.items[k]; if(it.k === "list"){ if(level + 1 >= dims.length) self.err(d.line, "Too many { } in the starting values."); yield* fill(dst[k], it, level + 1); } else dst[k] = self.conv(yield* self.ev(it, env), d.t, d.line); } };
        yield* fill(arr, d.init, 0);
      } else this.err(d.line, "Start an array with a list in { }, like {1, 2, 3}.");
    }
    env.vars[d.name] = {t:d.t, arr:arr, dims:dims, name:d.name};
    return;
  }
  if(d.t.k === "obj"){
    var make = this.prog.classes[d.t.cls], args = [];
    for(var q = 0; q < (d.ctor || []).length; q++) args.push(yield* this.ev(d.ctor[q], env));
    env.vars[d.name] = {t:d.t, v:make(args.map(function(a){ return a.v; }), this.hw, this, d.line), name:d.name};
    return;
  }
  var v = d.t.k === "str" ? "" : 0;
  if(d.init){ if(d.init.k === "list") this.err(d.line, d.name + " isn't an array, so it can't start with { }."); v = this.conv(yield* this.ev(d.init, env), d.t, d.line); }
  env.vars[d.name] = {t:d.t, v:v, name:d.name};
};

R.exec = function*(s, env){
  this.line = s.line;
  yield* this.tick();
  switch(s.k){
    case "block": var e2 = new Env(env); for(var i = 0; i < s.body.length; i++){ var r = yield* this.exec(s.body[i], e2); if(r) return r; } return null;
    case "decl": for(var d = 0; d < s.vars.length; d++) yield* this.alloc(s.vars[d], env); return null;
    case "expr": yield* this.ev(s.e, env); return null;
    case "empty": return null;
    case "if": if(this.truthy(yield* this.ev(s.c, env), s.line)) return yield* this.exec(s.th, env); if(s.el) return yield* this.exec(s.el, env); return null;
    case "while": for(;;){ if(!this.truthy(yield* this.ev(s.c, env), s.line)) return null; var rw = yield* this.exec(s.body, env); if(rw === BRK) return null; if(rw instanceof Ret) return rw; yield* this.tick(); }
    case "do": for(;;){ var rd = yield* this.exec(s.body, env); if(rd === BRK) return null; if(rd instanceof Ret) return rd; if(!this.truthy(yield* this.ev(s.c, env), s.line)) return null; yield* this.tick(); }
    case "for":
      var fe = new Env(env);
      if(s.init){ if(s.init.k === "decl") yield* this.exec(s.init, fe); else yield* this.ev(s.init.e, fe); }
      for(;;){
        if(s.c && !this.truthy(yield* this.ev(s.c, fe), s.line)) return null;
        var rf = yield* this.exec(s.body, fe); if(rf === BRK) return null; if(rf instanceof Ret) return rf;
        if(s.st) yield* this.ev(s.st, fe);
        yield* this.tick();
      }
    case "switch":
      var x = yield* this.ev(s.x, env), on = false;
      for(var c = 0; c < s.cases.length; c++){
        var cs = s.cases[c];
        if(!on){ if(cs.v === null) continue; var cv = yield* this.ev(cs.v, env); if(cv.v === x.v) on = true; }
        if(on){ for(var b = 0; b < cs.body.length; b++){ var rs = yield* this.exec(cs.body[b], env); if(rs === BRK) return null; if(rs) return rs; } }
      }
      if(!on){ var def = -1; for(c = 0; c < s.cases.length; c++) if(s.cases[c].v === null) def = c;
        if(def >= 0) for(c = def; c < s.cases.length; c++) for(b = 0; b < s.cases[c].body.length; b++){ var r2 = yield* this.exec(s.cases[c].body[b], env); if(r2 === BRK) return null; if(r2) return r2; } }
      return null;
    case "return": return new Ret(s.e ? yield* this.ev(s.e, env) : {v:0, t:T.void});
    case "break": return BRK;
    case "continue": return CONT;
  }
  this.err(s.line, "Unknown statement.");
};

/* look up a variable or a built-in constant */
R.lookup = function(name, line, env){
  var v = env.find(name); if(v) return v;
  if(CONST[name]) return {t:CONST[name][1], v:CONST[name][0], konst:true};
  if(name === "Serial") return {t:T.obj, v:"Serial", konst:true};
  if(this.prog.ast.funcs[name]) this.err(line, name + " is a function, so it needs brackets: " + name + "()");
  this.err(line, "\"" + name + "\" hasn't been created. Declare it first, for example: int " + name + " = 0;");
};
/* an assignable place: returns {get(), set(v), t} */
R.place = function*(e, env){
  if(e.k === "var"){
    var v = this.lookup(e.name, e.line, env);
    if(v.konst) this.err(e.line, e.name + " is a fixed value and can't be changed.");
    if(v.arr) this.err(e.line, e.name + " is an array. Choose one item, like " + e.name + "[0].");
    return {t:v.t, get:function(){ return v.v; }, set:function(x){ v.v = x; }, rec:v};
  }
  if(e.k === "idx"){
    var path = [], cur = e;
    while(cur.k === "idx"){ path.unshift(cur.i); cur = cur.a; }
    if(cur.k !== "var") this.err(e.line, "Only arrays can use [ ].");
    var rec = this.lookup(cur.name, e.line, env);
    if(rec.t.k === "str" && !rec.arr && path.length === 1){
      var si = (yield* this.ev(path[0], env)).v, self0 = this;
      if(si < 0 || si >= rec.v.length) this.err(e.line, "Position " + si + " is outside the text \"" + rec.v + "\".");
      return {t:T.char, get:function(){ return rec.v.charCodeAt(si); }, set:function(x){ rec.v = rec.v.slice(0, si) + String.fromCharCode(x) + rec.v.slice(si + 1); }};
    }
    if(!rec.arr) this.err(e.line, cur.name + " isn't an array.");
    if(path.length !== rec.dims.length) this.err(e.line, cur.name + " needs " + rec.dims.length + " index" + (rec.dims.length > 1 ? "es" : "") + ", like " + cur.name + "[0]" + (rec.dims.length > 1 ? "[0]" : "") + ".");
    var arr = rec.arr;
    for(var k = 0; k < path.length; k++){
      var ix = (yield* this.ev(path[k], env)).v;
      if(ix < 0 || ix >= rec.dims[k] || ix !== Math.floor(ix)) this.err(e.line, "Index " + ix + " is outside the array " + cur.name + " (it has " + rec.dims[k] + " items, numbered 0 to " + (rec.dims[k] - 1) + ").");
      if(k < path.length - 1) arr = arr[ix]; else { var last = ix, holder = arr; return {t:rec.t, get:function(){ return holder[last]; }, set:function(x){ holder[last] = x; }}; }
    }
  }
  this.err(e.line, "You can only change a variable or an array item.");
};
R.bin = function(op, a, b, line){
  if(op === "+" && (a.t.k === "str" || b.t.k === "str")){
    if(a.t.lit && b.t.lit) this.err(line, "Two pieces of text in quotes can't be joined with +. Make one a String first, like String(\"a\") + \"b\".");
    return {v:this.conv(a, T.str, line) + this.conv(b, T.str, line), t:T.str};
  }
  if(a.t.k === "str" || b.t.k === "str"){
    if(op === "==" || op === "!="){ var sa = this.conv(a, T.str, line), sb = this.conv(b, T.str, line); return {v:(sa === sb) === (op === "==") ? 1 : 0, t:T.bool}; }
    if(op === "<" || op === ">" || op === "<=" || op === ">="){ var x1 = this.conv(a, T.str, line), x2 = this.conv(b, T.str, line); return {v:(op === "<" ? x1 < x2 : op === ">" ? x1 > x2 : op === "<=" ? x1 <= x2 : x1 >= x2) ? 1 : 0, t:T.bool}; }
    this.err(line, "\"" + op + "\" doesn't work with text.");
  }
  if(a.t.k === "void" || b.t.k === "void") this.err(line, "A function that gives back nothing (void) can't be used in a calculation.");
  if(a.t.k === "obj" || b.t.k === "obj") this.err(line, "Objects can't be used in calculations.");
  var t = promote(a.t, b.t), x = a.v, y = b.v, fl = t.k === "float";
  switch(op){
    case "+": return {v:wrap(x + y, t), t:t};
    case "-": return {v:wrap(x - y, t), t:t};
    case "*": return {v:fl ? Math.fround(x * y) : wrap(mul(x, y, t), t), t:t};
    case "/": if(!fl && y === 0) this.err(line, "Dividing by zero. A whole number can't be divided by 0."); return {v:fl ? Math.fround(x / y) : wrap(Math.trunc(x / y), t), t:t};
    case "%": if(fl) this.err(line, "% (remainder) only works with whole numbers. For decimals, use fmod()."); if(y === 0) this.err(line, "Remainder after dividing by zero (% 0) isn't possible."); return {v:wrap(x % y, t), t:t};
    case "==": return {v:x === y ? 1 : 0, t:T.bool}; case "!=": return {v:x !== y ? 1 : 0, t:T.bool};
    case "<": return {v:x < y ? 1 : 0, t:T.bool}; case ">": return {v:x > y ? 1 : 0, t:T.bool};
    case "<=": return {v:x <= y ? 1 : 0, t:T.bool}; case ">=": return {v:x >= y ? 1 : 0, t:T.bool};
  }
  if(fl) this.err(line, "\"" + op + "\" only works with whole numbers.");
  switch(op){
    case "&": return {v:wrap(x & y, t), t:t}; case "|": return {v:wrap(x | y, t), t:t}; case "^": return {v:wrap(x ^ y, t), t:t};
    case "<<": return {v:wrap(x * Math.pow(2, y), t), t:t}; case ">>": return {v:wrap(Math.floor(x / Math.pow(2, y)), t), t:t};
  }
  this.err(line, "Unknown operation " + op);
};
function mul(x, y, t){ if(t.bits <= 16) return x * y; var r = Math.imul(x, y); return t.uns ? r >>> 0 : r; }

R.ev = function*(e, env){
  switch(e.k){
    case "num": return {v:e.v, t:e.t};
    case "str": return {v:e.v, t:T.cstr};
    case "var": var rec = this.lookup(e.name, e.line, env); if(rec.arr) return {v:rec.arr, t:rec.t, arr:rec, ref:rec}; return {v:rec.v, t:rec.t, ref:rec};
    case "idx": var pl = yield* this.place(e, env); return {v:pl.get(), t:pl.t};
    case "comma": yield* this.ev(e.a, env); return yield* this.ev(e.b, env);
    case "tern": return this.truthy(yield* this.ev(e.c, env), e.line) ? yield* this.ev(e.a, env) : yield* this.ev(e.b, env);
    case "cast": var cv = yield* this.ev(e.a, env); return {v:this.conv(cv, e.t, e.line), t:e.t};
    case "un":
      var u = yield* this.ev(e.a, env);
      if(e.op === "!") return {v:this.truthy(u, e.line) ? 0 : 1, t:T.bool};
      if(u.t.k === "str") this.err(e.line, "\"" + e.op + "\" doesn't work with text.");
      var ut = u.t.k === "float" ? T.float : promote(u.t, T.int);
      if(e.op === "-") return {v:wrap(-u.v, ut), t:ut};
      if(e.op === "+") return {v:u.v, t:ut};
      if(e.op === "~"){ if(ut.k === "float") this.err(e.line, "~ only works with whole numbers."); return {v:wrap(~u.v, ut), t:ut}; }
      break;
    case "bin":
      if(e.op === "&&"){ var l1 = yield* this.ev(e.a, env); if(!this.truthy(l1, e.line)) return {v:0, t:T.bool}; return {v:this.truthy(yield* this.ev(e.b, env), e.line) ? 1 : 0, t:T.bool}; }
      if(e.op === "||"){ var l2 = yield* this.ev(e.a, env); if(this.truthy(l2, e.line)) return {v:1, t:T.bool}; return {v:this.truthy(yield* this.ev(e.b, env), e.line) ? 1 : 0, t:T.bool}; }
      var a = yield* this.ev(e.a, env), b = yield* this.ev(e.b, env);
      if(e.op === "=="){ var lit = e.b.k === "num" ? e.b : e.a.k === "num" ? e.a : null; }
      return this.bin(e.op, a, b, e.line);
    case "assign":
      var p = yield* this.place(e.l, env), r = yield* this.ev(e.r, env), nv;
      if(e.op === "=") nv = this.conv(r, p.t, e.line);
      else { var cur = {v:p.get(), t:p.t}; nv = this.conv(this.bin(e.op.slice(0, -1), cur, r, e.line), p.t, e.line); }
      p.set(nv); return {v:nv, t:p.t};
    case "pre": case "postinc":
      var q = yield* this.place(e.a, env), old = q.get();
      if(q.t.k === "str") this.err(e.line, "++ and -- don't work with text.");
      var nw = wrap(old + (e.op === "++" ? 1 : -1), q.t); q.set(nw);
      return {v:e.k === "pre" ? nw : old, t:q.t};
    case "call": return yield* this.call(e, env);
    case "mcall": return yield* this.mcall(e, env);
    case "prop": this.err(e.line, "Use brackets to call a method, like " + e.m + "().");
  }
  this.err(e.line, "I can't work this out.");
};

/* ---------- functions ---------- */
function num(v){ return {v:v, t:T.long}; }
function flt(v){ return {v:Math.fround(v), t:T.float}; }
R.argv = function*(e, env){ var out = []; for(var i = 0; i < e.args.length; i++) out.push(yield* this.ev(e.args[i], env)); return out; };
R.need = function(name, args, n, line, n2){ if(args.length < n || args.length > (n2 === undefined ? n : n2)) this.err(line, name + "() needs " + (n2 !== undefined && n2 !== n ? n + " or " + n2 : n) + " input" + (n === 1 && n2 === undefined ? "" : "s") + "."); };
R.pin = function(v, line){
  var p = v.v;
  if(v.t.k !== "int" && v.t.k !== "bool") this.err(line, "A pin must be a whole number, like 13 or A0.");
  if(p < 0 || p > 19) this.err(line, "Pin " + p + " doesn't exist on an Arduino Uno. Use pins 0 to 13 or A0 to A5.");
  return p;
};
R.call = function*(e, env){
  var f = this.prog.ast.funcs[e.f], line = e.line, a, hw = this.hw;
  if(f){ if(!f.body) this.err(line, e.f + "() is declared but never written."); var args = []; for(var i = 0; i < e.args.length; i++) args.push(yield* this.ev(e.args[i], env)); return yield* this.callUser(f, args, line); }
  a = yield* this.argv(e, env);
  switch(e.f){
    case "pinMode": this.need("pinMode", a, 2, line); var pm = this.pin(a[0], line); if(a[1].v !== 0 && a[1].v !== 1 && a[1].v !== 2) this.err(line, "pinMode needs INPUT, OUTPUT or INPUT_PULLUP."); hw.pinMode(pm, a[1].v); return {v:0, t:T.void};
    case "digitalWrite": this.need("digitalWrite", a, 2, line); hw.digitalWrite(this.pin(a[0], line), this.truthy(a[1], line) ? 1 : 0, line); return {v:0, t:T.void};
    case "digitalRead": this.need("digitalRead", a, 1, line); return {v:hw.digitalRead(this.pin(a[0], line)), t:T.int};
    case "analogRead": this.need("analogRead", a, 1, line); var ap = a[0].v; if(ap >= 0 && ap <= 5) ap += 14; if(ap < 14 || ap > 19) this.err(line, "analogRead only works on pins A0 to A5."); return {v:hw.analogRead(ap), t:T.int};
    case "analogWrite": this.need("analogWrite", a, 2, line); var pw = this.pin(a[0], line), val = Math.max(0, Math.min(255, Math.round(a[1].v)));
      if(a[1].v > 255 || a[1].v < 0) this.warn("aw" + line, "Line " + line + ": analogWrite takes a value from 0 to 255. " + a[1].v + " was limited to " + val + ".");
      if([3,5,6,9,10,11].indexOf(pw) < 0){ this.warn("pwm" + pw, "Pin " + pw + " can't dim (no ~ on the board). analogWrite only works on pins 3, 5, 6, 9, 10 and 11, so this pin is just ON or OFF."); hw.digitalWrite(pw, val >= 128 ? 1 : 0, line, true); }
      else hw.analogWrite(pw, val);
      return {v:0, t:T.void};
    case "delay": this.need("delay", a, 1, line); if(a[0].v < 0) this.err(line, "delay can't be negative."); yield {wait:a[0].v}; return {v:0, t:T.void};
    case "delayMicroseconds": this.need("delayMicroseconds", a, 1, line); yield {wait:a[0].v / 1000}; return {v:0, t:T.void};
    case "millis": return {v:wrap(Math.floor(this.t), T.ulong), t:T.ulong};
    case "micros": return {v:wrap(Math.floor(this.t * 1000), T.ulong), t:T.ulong};
    case "tone": this.need("tone", a, 2, line, 3); hw.tone(this.pin(a[0], line), a[1].v, a[2] ? a[2].v : 0); return {v:0, t:T.void};
    case "noTone": this.need("noTone", a, 1, line); hw.noTone(this.pin(a[0], line)); return {v:0, t:T.void};
    case "pulseIn": this.need("pulseIn", a, 2, line, 3); var pr = hw.pulseIn(this.pin(a[0], line), a[1].v, a[2] ? a[2].v : 1000000), us = typeof pr === "object" ? pr.us : pr; yield {wait:Math.max(typeof pr === "object" ? pr.wait : us, 1) / 1000}; return {v:us, t:T.ulong};
    case "map": this.need("map", a, 5, line); if(a[2].v === a[1].v) this.err(line, "map(): the 'from' range can't start and end at the same number."); return {v:wrap(Math.trunc((a[0].v - a[1].v) * (a[4].v - a[3].v) / (a[2].v - a[1].v)) + a[3].v, T.long), t:T.long};
    case "constrain": this.need("constrain", a, 3, line); var ct = promote(promote(a[0].t, a[1].t), a[2].t); return {v:wrap(Math.min(Math.max(a[0].v, a[1].v), a[2].v), ct), t:ct};
    case "min": this.need("min", a, 2, line); var mt = promote(a[0].t, a[1].t); return {v:Math.min(a[0].v, a[1].v), t:mt};
    case "max": this.need("max", a, 2, line); var xt = promote(a[0].t, a[1].t); return {v:Math.max(a[0].v, a[1].v), t:xt};
    case "abs": this.need("abs", a, 1, line); return {v:Math.abs(a[0].v), t:a[0].t.k === "float" ? T.float : promote(a[0].t, T.int)};
    case "sq": this.need("sq", a, 1, line); return a[0].t.k === "float" ? flt(a[0].v * a[0].v) : {v:wrap(a[0].v * a[0].v, promote(a[0].t, T.int)), t:promote(a[0].t, T.int)};
    case "sqrt": this.need("sqrt", a, 1, line); return flt(Math.sqrt(a[0].v));
    case "pow": this.need("pow", a, 2, line); return flt(Math.pow(a[0].v, a[1].v));
    case "sin": return flt(Math.sin(a[0].v)); case "cos": return flt(Math.cos(a[0].v)); case "tan": return flt(Math.tan(a[0].v));
    case "fmod": this.need("fmod", a, 2, line); return flt(a[0].v % a[1].v);
    case "round": return num(Math.round(a[0].v)); case "floor": return flt(Math.floor(a[0].v)); case "ceil": return flt(Math.ceil(a[0].v));
    case "random":
      this.need("random", a, 1, line, 2);
      this.rnd = (this.rnd * 1103515245 + 12345) % 2147483648; var rr = this.rnd / 2147483648;
      var lo = a.length === 2 ? a[0].v : 0, hi = a.length === 2 ? a[1].v : a[0].v;
      if(hi <= lo) return num(lo);
      return num(lo + Math.floor(rr * (hi - lo)));
    case "randomSeed": this.rnd = Math.abs(Math.floor(a[0] ? a[0].v : 1)) % 2147483647 || 1; return {v:0, t:T.void};
    case "String":
      if(!a.length) return {v:"", t:T.str};
      if(a.length === 2 && a[0].t.k === "float") return {v:a[0].v.toFixed(a[1].v), t:T.str};
      if(a.length === 2 && a[0].t.k === "int") return {v:radix(a[0].v, a[1].v, a[0].t), t:T.str};
      return {v:this.conv(a[0], T.str, line), t:T.str};
    case "isDigit": return {v:/[0-9]/.test(String.fromCharCode(a[0].v)) ? 1 : 0, t:T.bool};
    case "bitRead": return {v:(a[0].v >> a[1].v) & 1, t:T.int};
    case "highByte": return {v:(a[0].v >> 8) & 255, t:T.byte}; case "lowByte": return {v:a[0].v & 255, t:T.byte};
    case "Serial": this.err(line, "Use Serial with a dot, like Serial.println(\"hello\");");
  }
  var known = this.prog.classes;
  this.err(line, "There's no function called " + e.f + "(). Check the spelling (capital letters matter)" + (/^[a-z]/.test(e.f) ? "" : "") + ".");
};
function radix(v, base, t){ if(base === 10) return String(v); var u = v < 0 ? (t.bits === 32 ? v >>> 0 : v + Math.pow(2, t.bits)) : v; return u.toString(base).toUpperCase(); }
R.warn = function(key, msg){ if(this.warned[key]) return; this.warned[key] = 1; this.hw.notice(msg); };
R.print = function(a, line){
  if(!a.length) return "";
  var v = a[0];
  if(v.t.k === "obj") this.err(line, "Serial can only print numbers and text.");
  if(v.t.k === "void") this.err(line, "That function gives back nothing, so there's nothing to print.");
  if(a.length === 2){ if(v.t.k === "float") return fmtNum(v.v, v.t, a[1].v); if(v.t.k === "int" || v.t.k === "bool") return radix(v.v, a[1].v, v.t.k === "int" ? v.t : T.int); }
  return v.t.k === "str" ? v.v : fmtNum(v.v, v.t);
};
R.mcall = function*(e, env){
  var line = e.line, ov = yield* this.ev(e.o, env), a = yield* this.argv(e, env), m = e.m;
  if(ov.v === "Serial" && ov.t === T.obj){
    switch(m){
      case "begin": this.serialOn = true; return {v:0, t:T.void};
      case "print": case "println": case "write":
        if(!this.serialOn) this.warn("serial", "Tip: add Serial.begin(9600); in setup() so the Serial Monitor works.");
        var text = m === "write" && a[0] && a[0].t.k !== "str" ? String.fromCharCode(a[0].v & 255) : this.print(a, line);
        this.hw.serial(text + (m === "println" ? "\n" : "")); return {v:text.length, t:T.int};
      case "available": return {v:this.hw.serialAvailable ? this.hw.serialAvailable() : 0, t:T.int};
      case "read": return {v:this.hw.serialRead ? this.hw.serialRead() : -1, t:T.int};
      case "parseInt": return {v:this.hw.serialParseInt ? this.hw.serialParseInt() : 0, t:T.long};
      case "readString": case "readStringUntil": return {v:this.hw.serialReadString ? this.hw.serialReadString() : "", t:T.str};
      case "flush": case "end": return {v:0, t:T.void};
      case "setTimeout": return {v:0, t:T.void};
    }
    this.err(line, "Serial." + m + "() isn't available in the simulator.");
  }
  if(ov.t.k === "str"){
    var s = ov.v, ref = ov.ref;
    switch(m){
      case "length": return {v:s.length, t:T.uint};
      case "toInt": var pi = parseInt(s, 10); return {v:wrap(isNaN(pi) ? 0 : pi, T.long), t:T.long};
      case "toFloat": var pf = parseFloat(s); return flt(isNaN(pf) ? 0 : pf);
      case "charAt": return {v:s.charCodeAt(a[0].v) || 0, t:T.char};
      case "indexOf": return {v:s.indexOf(this.conv(a[0], T.str, line), a[1] ? a[1].v : 0), t:T.int};
      case "substring": return {v:s.substring(a[0].v, a[1] ? a[1].v : undefined), t:T.str};
      case "equals": return {v:s === this.conv(a[0], T.str, line) ? 1 : 0, t:T.bool};
      case "equalsIgnoreCase": return {v:s.toLowerCase() === this.conv(a[0], T.str, line).toLowerCase() ? 1 : 0, t:T.bool};
      case "startsWith": return {v:s.indexOf(this.conv(a[0], T.str, line)) === 0 ? 1 : 0, t:T.bool};
      case "endsWith": var suf = this.conv(a[0], T.str, line); return {v:s.slice(-suf.length) === suf ? 1 : 0, t:T.bool};
      case "toUpperCase": if(ref) ref.v = s.toUpperCase(); return {v:0, t:T.void};
      case "toLowerCase": if(ref) ref.v = s.toLowerCase(); return {v:0, t:T.void};
      case "trim": if(ref) ref.v = s.trim(); return {v:0, t:T.void};
      case "concat": if(ref) ref.v = s + this.conv(a[0], T.str, line); return {v:1, t:T.bool};
      case "replace": if(ref) ref.v = s.split(this.conv(a[0], T.str, line)).join(this.conv(a[1], T.str, line)); return {v:0, t:T.void};
    }
    this.err(line, "Text (String) doesn't have ." + m + "().");
  }
  if(ov.t.k === "obj" && ov.v && ov.v.methods){
    var fn = ov.v.methods[m];
    if(!fn) this.err(line, ov.v.cls + " doesn't have ." + m + "(). It has: " + Object.keys(ov.v.methods).map(function(x){ return "." + x + "()"; }).join(", ") + ".");
    var res = fn(a.map(function(x){ return x.t.k === "str" ? x.v : x.v; }), line, a);
    if(res && res.wait !== undefined){ yield {wait:res.wait}; res = res.value; }
    if(res === undefined || res === null) return {v:0, t:T.void};
    if(typeof res === "object" && "v" in res) return res;
    return {v:res, t:typeof res === "string" ? T.str : T.long};
  }
  this.err(line, "Only objects (like Serial or a Servo) have methods.");
};
})(typeof window !== "undefined" ? window : global);
