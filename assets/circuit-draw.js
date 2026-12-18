/* Circuit lab drawings: realistic parts and schematic symbols.
   Every part is drawn at rotation 0 in local coordinates, with one grid square = 40 units. */
(function(){
"use strict";
var Dr = window.CircuitDraw = {}, E = window.CircuitEngine, G = 40;
Dr.G = G;
var RC = ["#111","#7b4a1e","#d0231c","#f07c12","#f4d000","#1f9a3d","#1d5fd1","#8a3fc7","#8c8c8c","#f4f4f4"];
function bands(v){ var m = 0; while(v >= 100 && m < 9){ v /= 10; m++; } v = Math.round(v); return [Math.floor(v/10), v%10, m]; }
Dr.ohms = function(v){ if(v >= 1e6) return +(v/1e6).toPrecision(3) + " MΩ"; if(v >= 1e3) return +(v/1e3).toPrecision(3) + " kΩ"; return +v.toPrecision(3) + " Ω"; };
function lead(x1, y1, x2, y2){ return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="lead"/>'; }
function sl(x1, y1, x2, y2, extra){ return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"'+(extra||"")+'/>'; }
function glow(x, y, r, c, b){ b = Math.min(1.2, b); return '<g class="glow" pointer-events="none"><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+(0.16*b)+'"/><circle cx="'+x+'" cy="'+y+'" r="'+(r*0.62)+'" fill="'+c+'" opacity="'+(0.28*b)+'"/><circle cx="'+x+'" cy="'+y+'" r="'+(r*0.32)+'" fill="#fff" opacity="'+(0.45*b)+'"/></g>'; }
function esc1(t){ return String(t || "").replace(/&/g,"&amp;").replace(/</g,"&lt;"); }
function txt(x, y, s, cls, anchor){ return '<text x="'+x+'" y="'+y+'" class="'+(cls||"lbl")+'" text-anchor="'+(anchor||"middle")+'">'+s+'</text>'; }

/* shared SVG defs (gradients and filters), added once per board */
Dr.defs = function(){ return '<defs>'+
 '<linearGradient id="gUno" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14a3ad"/><stop offset=".55" stop-color="#00838c"/><stop offset="1" stop-color="#006a72"/></linearGradient>'+
 '<linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".5" stop-color="#d8a93a"/><stop offset="1" stop-color="#9c7419"/></linearGradient>'+
 '<linearGradient id="gSteel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfcfd"/><stop offset=".45" stop-color="#c8ced4"/><stop offset="1" stop-color="#8c949c"/></linearGradient>'+
 '<linearGradient id="gBB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfdf9"/><stop offset="1" stop-color="#eeede4"/></linearGradient>'+
 '<filter id="fShadow" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#14283c" flood-opacity=".22"/></filter>'+
 '<linearGradient id="gMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f4f6"/><stop offset=".5" stop-color="#b8bec5"/><stop offset="1" stop-color="#7d858e"/></linearGradient>'+
 '<linearGradient id="gBlack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5058"/><stop offset=".5" stop-color="#25292e"/><stop offset="1" stop-color="#0d0f11"/></linearGradient>'+
 '<linearGradient id="gRes" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e4bd"/><stop offset=".45" stop-color="#e2c28c"/><stop offset="1" stop-color="#b38c52"/></linearGradient>'+
 '<linearGradient id="gCell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d8f5a"/><stop offset=".5" stop-color="#1f5e36"/><stop offset="1" stop-color="#103b20"/></linearGradient>'+
 '<linearGradient id="gPP3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4b66"/><stop offset=".5" stop-color="#1f2c42"/><stop offset="1" stop-color="#121a28"/></linearGradient>'+
 '<linearGradient id="gBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f8fe0"/><stop offset="1" stop-color="#1c4f9c"/></linearGradient>'+
 '<radialGradient id="gGlow"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".25" stop-color="currentColor" stop-opacity=".75"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>'+
 '<radialGradient id="gBulb" cx=".4" cy=".35"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset="1" stop-color="#d7e6f0" stop-opacity=".35"/></radialGradient>'+
 '<pattern id="gDots" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="0" cy="0" r="1.6" class="gdot"/><circle cx="40" cy="0" r="1.6" class="gdot"/><circle cx="0" cy="40" r="1.6" class="gdot"/><circle cx="40" cy="40" r="1.6" class="gdot"/></pattern>'+
 '<marker id="mArr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0L8,4L0,8z" fill="currentColor"/></marker>'+
 '</defs>'; };

/* ================= REAL PARTS ================= */
var REAL = {
 cell:function(p){ return lead(-40,0,-30,0)+lead(30,0,40,0)+
   '<rect x="-30" y="-5" width="6" height="10" rx="2" fill="url(#gMetal)" stroke="#666"/>'+
   '<rect x="-25" y="-13" width="55" height="26" rx="5" fill="url(#gCell)" stroke="#0b2815"/>'+
   '<rect x="18" y="-13" width="12" height="26" rx="3" fill="url(#gMetal)" stroke="#666"/>'+
   txt(-5,4,"1.5V","rtxt")+txt(-19,-17,"+","rsign"); },
 battery:function(p){ var v = p.p.v, s = '';
   s += '<path d="M-80 0 H-62" class="wire-r"/><path d="M62 0 H80" class="wire-b"/>';
   if(v <= 6){ var n = Math.round(v/1.5), h = 44/n;
     s += '<rect x="-62" y="-26" width="124" height="52" rx="5" fill="#1c1f23" stroke="#000"/>';
     for(var i = 0; i < n; i++){ var y = -22 + i*h, flip = i % 2;
       s += '<rect x="-54" y="'+(y+1)+'" width="108" height="'+(h-2)+'" rx="'+(h/2-1)+'" fill="url(#gCell)"/>'+
            '<rect x="'+(flip?-54:40)+'" y="'+(y+1)+'" width="14" height="'+(h-2)+'" rx="3" fill="url(#gMetal)"/>'; }
     s += txt(-70,-14,"+","rsign")+txt(70,-14,"−","rsign");
   } else {
     s += '<rect x="-62" y="-24" width="124" height="48" rx="6" fill="url(#gPP3)" stroke="#0a0f18"/>'+
          '<rect x="-62" y="-24" width="20" height="48" rx="4" fill="#c9cdd2" stroke="#666"/>'+
          txt(6,9,v+"V","rbig")+txt(-52,6,"+","rsign2")+txt(54,-10,"−","rsign");
   }
   return s; },
 switch:function(p){ var on = p.s.closed;
   return lead(-40,0,-22,0)+lead(22,0,40,0)+
   '<rect x="-24" y="-14" width="48" height="28" rx="4" fill="url(#gBlack)" stroke="#000"/>'+
   '<rect x="-14" y="-9" width="28" height="18" rx="3" fill="#2d3238"/>'+
   '<g transform="rotate('+(on?28:-28)+')"><rect x="-4" y="-26" width="8" height="24" rx="3" fill="url(#gMetal)" stroke="#555"/></g>'+
   txt(0,26,on?"ON":"OFF","rtxt "+(on?"ontxt":"offtxt")); },
 ptm:function(p){ var d = p.s.pressed;
   return lead(-40,0,-16,0)+lead(16,0,40,0)+
   '<rect x="-17" y="-17" width="34" height="34" rx="4" fill="url(#gBlack)" stroke="#000"/>'+
   '<circle r="'+(d?10:12)+'" fill="'+(d?"#a3160f":"#e0281d")+'" stroke="#600"/>'+(d?'':'<circle r="12" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-dasharray="8 30"/>')+
   txt(0,30,"PUSH","rtxt"); },
 ptb:function(p){ var d = p.s.pressed;
   return lead(-40,0,-16,0)+lead(16,0,40,0)+
   '<rect x="-17" y="-17" width="34" height="34" rx="4" fill="url(#gBlack)" stroke="#000"/>'+
   '<circle r="'+(d?10:12)+'" fill="'+(d?"#1a3d8f":"#2f63d6")+'" stroke="#0a2050"/>'+
   txt(0,30,"PTB","rtxt"); },
 micro:function(p){ var d = p.s.pressed;
   return lead(-40,0,-22,0)+lead(22,0,40,0)+'<path d="M22 -12 H40 V-40" class="lead" fill="none"/>'+
   '<rect x="-24" y="-16" width="48" height="30" rx="3" fill="url(#gBlack)" stroke="#000"/>'+
   '<path d="M-18 -16 L'+(d?'20 -20':'22 -34')+'" stroke="url(#gMetal)" stroke-width="4" stroke-linecap="round"/>'+
   '<circle cx="'+(d?20:22)+'" cy="'+(d?-20:-34)+'" r="4" fill="#ccc" stroke="#666"/>'+
   '<rect x="-4" y="-21" width="8" height="6" fill="#d33"/>'; },
 dpdt:function(p){ var a = p.s.pos === 0, s = '';
   [[-80,-40],[0,-40],[80,-40],[-80,40],[0,40],[80,40]].forEach(function(q){ s += lead(q[0], q[1], q[0]*0.6, q[1]*0.6); });
   s += '<rect x="-60" y="-28" width="120" height="56" rx="5" fill="url(#gBlack)" stroke="#000"/>'+
        '<rect x="-48" y="-14" width="96" height="28" rx="4" fill="#2b3036"/>'+
        '<rect x="'+(a?-46:2)+'" y="-12" width="44" height="24" rx="4" fill="url(#gMetal)" stroke="#555"/>'+
        txt(-30,-18,"A","rtxt dim")+txt(30,-18,"B","rtxt dim");
   return s; },
 resistor:function(p){ var b = bands(p.p.r);
   return lead(-40,0,-26,0)+lead(26,0,40,0)+
   '<path d="M-26 -6 Q-26 -10 -20 -10 L-12 -10 Q-9 -10 -8 -7 L8 -7 Q9 -10 12 -10 L20 -10 Q26 -10 26 -6 L26 6 Q26 10 20 10 L12 10 Q9 10 8 7 L-8 7 Q-9 10 -12 10 L-20 10 Q-26 10 -26 6Z" fill="url(#gRes)" stroke="#8a6a3a"/>'+
   '<rect x="-20" y="-10" width="5" height="20" fill="'+RC[b[0]]+'"/><rect x="-6" y="-7" width="4" height="14" fill="'+RC[b[1]]+'"/><rect x="2" y="-7" width="4" height="14" fill="'+RC[b[2]]+'"/><rect x="15" y="-10" width="4" height="20" fill="#c9a227"/>'; },
 pot:function(p){ var ang = -135 + 270 * p.s.knob;
   return lead(-40,0,-22,0)+lead(22,0,40,0)+lead(0,22,0,40)+
   '<rect x="-24" y="-24" width="48" height="46" rx="4" fill="url(#gBlue)" stroke="#0e2d5c"/>'+
   '<circle r="17" fill="url(#gBlack)" stroke="#000"/><circle r="12" fill="#3a3f46"/>'+
   '<g transform="rotate('+ang+')"><rect x="-2" y="-16" width="4" height="12" rx="1" fill="#fff"/></g>'; },
 ldr:function(){ return lead(-40,0,-14,0)+lead(14,0,40,0)+
   '<circle r="15" fill="#d9c9a3" stroke="#8a7a50"/><circle r="12" fill="#c76a1e"/>'+
   '<path d="M-8 -6 H8 M-8 -2 H8 M-8 2 H8 M-8 6 H8" stroke="#f4e3c3" stroke-width="1.6"/>'+
   '<path d="M-8 -6 V-2 M8 -2 V2 M-8 2 V6" stroke="#f4e3c3" stroke-width="1.6"/>'; },
 therm:function(){ return lead(-40,0,-10,0)+lead(10,0,40,0)+
   '<ellipse rx="13" ry="11" fill="#1f6fa8" stroke="#0b3554"/><ellipse cx="-3" cy="-4" rx="5" ry="3" fill="rgba(255,255,255,.35)"/>'+txt(0,24,"NTC","rtxt"); },
 led:function(p){ var c = (E.LEDC[p.p.c] || E.LEDC.red).c, r = p.r || {}, b = p.s.blown ? 0 : (r.b || 0), s = '';
   s += lead(-40,0,-10,0)+'<path d="M10 0 H40" class="lead"/>';
   if(b > 0.02) s += glow(0, -4, 14 + 26*Math.min(1,b), c, b);
   s += '<path d="M-12 -2 A12 12 0 1 1 10 -8 L10 6 Z" fill="'+(p.s.blown?"#555":c)+'" fill-opacity="'+(p.s.blown?0.9:(0.45+0.55*Math.min(1,b)))+'" stroke="'+(p.s.blown?"#222":"rgba(0,0,0,.45)")+'"/>'+
        '<rect x="-14" y="-2" width="26" height="6" rx="1" fill="'+(p.s.blown?"#444":c)+'" fill-opacity=".85" stroke="rgba(0,0,0,.35)"/>'+
        '<path d="M-6 -14 Q-2 -18 3 -15" stroke="rgba(255,255,255,.7)" stroke-width="2" fill="none"/>';
   if(p.s.blown) s += '<path d="M-6 -16 L-1 -8 L-5 -2 M3 -18 L1 -10" stroke="#ddd" stroke-width="1.5" fill="none"/><g class="smoke"><circle cx="0" cy="-26" r="6"/><circle cx="6" cy="-34" r="5"/><circle cx="-4" cy="-40" r="4"/></g>';
   s += txt(-24,-6,"+","rsign")+txt(26,-6,"−","rsign");
   return s; },
 meter:function(p){ var r = p.r || {}, A = p.s.mode === "A", val = A ? Math.abs(r.i || 0) : (r.v || 0), shown;
   if(A) shown = val < 1 ? (val*1000).toFixed(val < 0.01 ? 2 : 1) + " mA" : val.toFixed(2) + " A"; else shown = (Math.abs(val) < 0.005 ? 0 : val).toFixed(2) + " V";
   return '<line x1="-40" y1="0" x2="-26" y2="0" stroke="#d0231c" stroke-width="4" stroke-linecap="round"/><line x1="26" y1="0" x2="40" y2="0" stroke="#1b1f24" stroke-width="4" stroke-linecap="round"/>'+
   '<rect x="-27" y="-37" width="54" height="56" rx="7" fill="#f5c400" stroke="#8a6d00" stroke-width="1.5"/>'+
   '<rect x="-22" y="-32" width="44" height="17" rx="2" fill="#0d1a12" stroke="#3a3f46"/>'+
   '<text x="19" y="-19.5" text-anchor="end" style="font:700 10px ui-monospace,Menlo,Consolas,monospace;fill:#7dff9a">'+shown+'</text>'+
   '<circle cx="0" cy="3" r="9" fill="#2a2f35" stroke="#000"/><line x1="0" y1="3" x2="'+(A?6:-6)+'" y2="-3" stroke="#fff" stroke-width="2"/>'+
   '<text x="-17" y="7" text-anchor="middle" style="font:800 9px Archivo,sans-serif;fill:'+(A?"#7a5c00":"#14283c")+'">V</text><text x="17" y="7" text-anchor="middle" style="font:800 9px Archivo,sans-serif;fill:'+(A?"#14283c":"#7a5c00")+'">A</text>'+
   '<circle cx="-17" cy="13" r="2.5" fill="'+(A?"#7a5c00":"#d0231c")+'"/><circle cx="17" cy="13" r="2.5" fill="'+(A?"#d0231c":"#7a5c00")+'"/>'; },
 servo:function(p){ var a = (p.s.angle || 0) - 90, s = '';
   s += '<line x1="'+(-G)+'" y1="'+G+'" x2="'+(-G)+'" y2="'+(0.45*G)+'" stroke="#6b3e1e" stroke-width="4"/><line x1="0" y1="'+G+'" x2="0" y2="'+(0.45*G)+'" stroke="#d0231c" stroke-width="4"/><line x1="'+G+'" y1="'+G+'" x2="'+G+'" y2="'+(0.45*G)+'" stroke="#f07c12" stroke-width="4"/>';
   s += '<rect x="'+(-1.5*G)+'" y="'+(-1.3*G)+'" width="'+(3*G)+'" height="'+(1.8*G)+'" rx="5" fill="#1d5fd1" stroke="#0f3a85"/><rect x="'+(-1.9*G)+'" y="'+(-1.05*G)+'" width="'+(3.8*G)+'" height="10" rx="3" fill="#1d5fd1" stroke="#0f3a85"/>';
   s += '<text x="0" y="'+(0.25*G)+'" text-anchor="middle" class="rtxt light">SERVO</text>';
   s += '<g transform="translate('+(0.6*G)+','+(-0.85*G)+') rotate('+a.toFixed(1)+')"><path d="M-7 0 L-4 -46 Q0 -52 4 -46 L7 0 Z" fill="#f4f4f4" stroke="#999"/><circle r="9" fill="#f4f4f4" stroke="#999"/><circle r="3" fill="#888"/></g>';
   s += '<text x="'+(-0.9*G)+'" y="'+(-0.45*G)+'" text-anchor="middle" class="rtxt light">'+Math.round(p.s.angle || 0)+'°</text>';
   return s; },
 lcd:function(p){ var s = '', on = p.s.back, L = p.s.lines || ["",""];
   s += '<rect x="'+(-4.6*G)+'" y="'+(-2.25*G)+'" width="'+(9.2*G)+'" height="'+(3.7*G)+'" rx="6" fill="#1c6b3a" stroke="#0f4424" stroke-width="2"/>';
   s += '<rect x="'+(-4.1*G)+'" y="'+(-1.85*G)+'" width="'+(8.2*G)+'" height="'+(2.5*G)+'" rx="4" fill="#20232a"/>';
   s += '<rect x="'+(-3.85*G)+'" y="'+(-1.65*G)+'" width="'+(7.7*G)+'" height="'+(2.1*G)+'" rx="2" fill="'+(on ? "#9fd14a" : "#5c7a32")+'"/>';
   for(var r = 0; r < 2; r++){ var line = (L[r] || "").slice(0, 16); for(var c = 0; c < 16; c++){ var x = -3.7*G + c * 0.47*G, y = -1.5*G + r * 0.98*G;
     s += '<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+(0.42*G)+'" height="'+(0.82*G)+'" fill="'+(on ? "#93c43f" : "#557230")+'"/>';
     if(line[c] && line[c] !== " ") s += '<text x="'+(x + 0.21*G).toFixed(1)+'" y="'+(y + 0.66*G).toFixed(1)+'" text-anchor="middle" class="lcdch">'+String(line[c]).replace(/&/g,"&amp;").replace(/</g,"&lt;")+'</text>'; } }
   s += '<rect x="'+(-2.4*G)+'" y="'+(1.45*G)+'" width="'+(3.8*G)+'" height="'+(0.4*G)+'" fill="#15181b"/>';
   ["GND","VCC","SDA","SCL"].forEach(function(n, i){ s += '<text x="'+((-2 + i)*G)+'" y="'+(1.3*G)+'" text-anchor="middle" class="unop">'+n+'</text><line x1="'+((-2 + i)*G)+'" y1="'+(1.85*G)+'" x2="'+((-2 + i)*G)+'" y2="'+(2*G)+'" class="lead"/>'; });
   return s; },
 ultra:function(p){ var s = '';
   s += '<rect x="'+(-2.7*G)+'" y="'+(-1.6*G)+'" width="'+(4.4*G)+'" height="'+(2.1*G)+'" rx="4" fill="#1d5fd1" stroke="#0f3a85"/>';
   [-1.65, 0.65].forEach(function(cx){ s += '<circle cx="'+(cx*G)+'" cy="'+(-0.55*G)+'" r="'+(0.85*G)+'" fill="url(#gMetal)" stroke="#666"/><circle cx="'+(cx*G)+'" cy="'+(-0.55*G)+'" r="'+(0.55*G)+'" fill="#2a2f35"/>'; });
   s += '<text x="'+(-0.5*G)+'" y="'+(-1.25*G)+'" text-anchor="middle" class="rtxt light">HC-SR04</text>';
   ["VCC","Trig","Echo","GND"].forEach(function(n, i){ s += '<line x1="'+((-2 + i)*G)+'" y1="'+(0.5*G)+'" x2="'+((-2 + i)*G)+'" y2="'+G+'" class="lead"/><text x="'+((-2 + i)*G)+'" y="'+(0.35*G)+'" text-anchor="middle" class="unop">'+n+'</text>'; });
   s += '<g class="ultrad"><line x1="'+(-0.5*G)+'" y1="'+(-1.7*G)+'" x2="'+(-0.5*G)+'" y2="'+(-2.8*G)+'" stroke="#0b6e99" stroke-dasharray="4 4" stroke-width="2"/><text x="'+(-0.5*G)+'" y="'+(-2.95*G)+'" text-anchor="middle" class="plabel">'+(p.p.cm || 0)+' cm away</text></g>';
   return s; },
 neo:function(p){ var s = '', px = p.s.px || [];
   s += '<rect x="'+(-4.3*G)+'" y="'+(-1*G)+'" width="'+(8.6*G)+'" height="'+(1.3*G)+'" rx="5" fill="#1b1f24"/>';
   for(var i = 0; i < 8; i++){ var c = px[i] || [0,0,0], x = (-3.75 + i * 1.07)*G, lit = c[0] + c[1] + c[2] > 8, col = "rgb(" + c.map(function(v){ return Math.min(255, Math.round(40 + v * 0.85)); }).join(",") + ")";
     if(lit) s += glow(x, -0.35*G, 22, col, Math.min(1.2, (c[0] + c[1] + c[2]) / 300));
     s += '<rect x="'+(x - 0.38*G)+'" y="'+(-0.73*G)+'" width="'+(0.76*G)+'" height="'+(0.76*G)+'" rx="3" fill="#f4f4f4"/><circle cx="'+x+'" cy="'+(-0.35*G)+'" r="'+(0.26*G)+'" fill="'+(lit ? col : "#d9d9d9")+'"/>'; }
   ["GND","5V","DIN"].forEach(function(n, i){ s += '<line x1="'+((-1 + i)*G)+'" y1="'+(0.3*G)+'" x2="'+((-1 + i)*G)+'" y2="'+G+'" class="lead"/><text x="'+((-1 + i)*G + 4)+'" y="'+(0.75*G)+'" class="pin">'+n+'</text>'; });
   return s; },
 bb:function(p){ return bbDraw(p, false); },
 uno:function(p){
   var x0 = -9.6*G, y0 = -7.9*G, x1 = 9.6*G, y1 = 7.9*G, s = '', pins = p.s.pins || [], on = !!p.s.run;
   var lit = function(k){ var st = pins[k]; return st && st.m === 1 && (st.v || (st.pwm > 0)); };
   /* board */
   s += '<path d="M'+(x0+18)+' '+y0+' H'+(x1-46)+' L'+x1+' '+(y0+46)+' V'+(y1-18)+' Q'+x1+' '+y1+' '+(x1-18)+' '+y1+' H'+(x0+18)+' Q'+x0+' '+y1+' '+x0+' '+(y1-18)+' V'+(y0+18)+' Q'+x0+' '+y0+' '+(x0+18)+' '+y0+' Z" fill="url(#gUno)" stroke="#035a61" stroke-width="3" filter="url(#fShadow)"/>';
   s += '<path d="M'+(x0+28)+' '+(y0+10)+' H'+(x1-50)+' L'+(x1-10)+' '+(y0+50)+' V'+(y1-28)+' Q'+(x1-10)+' '+(y1-10)+' '+(x1-28)+' '+(y1-10)+' H'+(x0+28)+' Q'+(x0+10)+' '+(y1-10)+' '+(x0+10)+' '+(y1-28)+' V'+(y0+28)+' Q'+(x0+10)+' '+(y0+10)+' '+(x0+28)+' '+(y0+10)+' Z" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1.5"/>';
   /* traces */
   s += '<g stroke="rgba(0,60,66,.35)" stroke-width="3" fill="none"><path d="M'+(-6*G)+' '+(-3*G)+' H'+(-2.2*G)+' L'+(-1.2*G)+' '+(-2*G)+' V'+(1.2*G)+'"/><path d="M'+(7.2*G)+' '+(1.2*G)+' V'+(-2.5*G)+' L'+(6*G)+' '+(-3.6*G)+' H'+(2*G)+'"/><path d="M'+(-8*G)+' '+(1.6*G)+' H'+(-4*G)+' L'+(-3*G)+' '+(2.6*G)+'"/></g>';
   /* mounting holes */
   [[8.6,-5.3],[8.6,5.6],[-8.5,6]].forEach(function(h){ s += '<circle cx="'+(h[0]*G)+'" cy="'+(h[1]*G)+'" r="13" fill="#f3f1ea" stroke="#d9d4c3" stroke-width="3"/><circle cx="'+(h[0]*G)+'" cy="'+(h[1]*G)+'" r="7" fill="#e7e2d5"/>'; });
   /* USB-B socket and power jack */
   s += '<rect x="'+(x0-34)+'" y="'+(-5.7*G)+'" width="'+(2.6*G)+'" height="'+(3.2*G)+'" rx="5" fill="url(#gSteel)" stroke="#6b7177" stroke-width="2"/><rect x="'+(x0-24)+'" y="'+(-5.05*G)+'" width="'+(1.5*G)+'" height="'+(1.9*G)+'" rx="3" fill="#3a3f45"/><rect x="'+(x0-18)+'" y="'+(-4.7*G)+'" width="'+(0.9*G)+'" height="'+(1.2*G)+'" rx="2" fill="#d9dde1"/>';
   s += '<rect x="'+(x0-26)+'" y="'+(2.2*G)+'" width="'+(2.6*G)+'" height="'+(2.9*G)+'" rx="6" fill="url(#gBlack)" stroke="#000" stroke-width="1.5"/><circle cx="'+(x0+16)+'" cy="'+(3.65*G)+'" r="20" fill="#111" stroke="#444" stroke-width="2"/><circle cx="'+(x0+16)+'" cy="'+(3.65*G)+'" r="6" fill="url(#gSteel)"/>';
   /* reset button */
   s += '<rect x="'+(-7.3*G)+'" y="'+(-6.1*G)+'" width="34" height="34" rx="4" fill="url(#gSteel)" stroke="#6b7177"/><circle cx="'+(-7.3*G+17)+'" cy="'+(-6.1*G+17)+'" r="10" fill="#d0231c" stroke="#8a1610" stroke-width="2"/><text x="'+(-7.3*G+17)+'" y="'+(-6.1*G+52)+'" text-anchor="middle" class="unol">RESET</text>';
   /* USB chip, crystal, capacitors */
   s += '<rect x="'+(-7.1*G)+'" y="'+(-3.75*G)+'" width="'+(1.3*G)+'" height="'+(1.3*G)+'" rx="3" fill="#1b1f24"/><circle cx="'+(-7.1*G+8)+'" cy="'+(-3.75*G+8)+'" r="3" fill="#3d4349"/>';
   s += '<rect x="'+(-3.4*G)+'" y="'+(2.35*G)+'" width="'+(1.9*G)+'" height="'+(0.8*G)+'" rx="15" fill="url(#gSteel)" stroke="#7d858e"/><text x="'+(-2.45*G)+'" y="'+(2.9*G)+'" text-anchor="middle" class="unoc">16.000</text>';
   [[-4.4,1.5],[-4.4,2.1],[7.6,2.8],[7.6,3.4]].forEach(function(c){ s += '<rect x="'+(c[0]*G)+'" y="'+(c[1]*G)+'" width="20" height="11" rx="2" fill="#c9a66b" stroke="#8a6d3b"/>'; });
   /* ICSP header */
   s += '<rect x="'+(8.05*G)+'" y="'+(-1.25*G)+'" width="'+(1.1*G)+'" height="'+(1.65*G)+'" rx="3" fill="#15181b"/>';
   for(var ic = 0; ic < 6; ic++) s += '<rect x="'+(8.05*G + 9 + (ic % 2) * 18)+'" y="'+(-1.25*G + 9 + Math.floor(ic / 2) * 18)+'" width="9" height="9" fill="url(#gGold)"/>';
   /* ATmega328P chip */
   var cx0 = -0.6*G, cw = 7.8*G, cy0 = 1.35*G, ch = 2*G;
   for(var lg = 0; lg < 14; lg++){ var lx = cx0 + 18 + lg * (cw - 36) / 13; s += '<rect x="'+(lx-4)+'" y="'+(cy0-9)+'" width="8" height="10" fill="url(#gSteel)"/><rect x="'+(lx-4)+'" y="'+(cy0+ch-1)+'" width="8" height="10" fill="url(#gSteel)"/>'; }
   s += '<rect x="'+cx0+'" y="'+cy0+'" width="'+cw+'" height="'+ch+'" rx="4" fill="url(#gBlack)" stroke="#000"/><path d="M'+cx0+' '+(cy0+ch/2-12)+' a12 12 0 0 1 0 24" fill="#0d0f11"/><circle cx="'+(cx0+30)+'" cy="'+(cy0+ch-16)+'" r="5" fill="#2a2f35"/>';
   s += '<text x="'+(cx0+cw/2)+'" y="'+(cy0+ch/2+2)+'" text-anchor="middle" class="unoc">ATMEGA328P</text><text x="'+(cx0+cw/2)+'" y="'+(cy0+ch/2+20)+'" text-anchor="middle" class="unoc dim">microcontroller</text>';
   /* name */
   s += '<text x="'+(-3.1*G)+'" y="'+(0.15*G)+'" text-anchor="middle" class="unot">UNO</text><text x="'+(-0.95*G)+'" y="'+(-0.95*G)+'" class="unor">R3</text>';
   /* LEDs */
   var led = function(x, y, col, onNow, name){ return (onNow ? glow(x + 9, y + 5, 22, col, 1) : '') + '<rect x="'+x+'" y="'+y+'" width="18" height="11" rx="2" fill="'+(onNow ? col : "#5f6b47")+'" stroke="rgba(0,0,0,.35)"/><text x="'+(x + 26)+'" y="'+(y + 10)+'" class="unol">'+name+'</text>'; };
   s += led(-4.6*G, -5.75*G, "#ffcf33", lit(13), "L");
   s += led(-4.6*G, -5.15*G, "#ffcf33", false, "TX");
   s += led(-4.6*G, -4.55*G, "#ffcf33", false, "RX");
   s += led(6.2*G, 4.4*G, "#4dff7c", true, "ON");
   if(on) s += '<g transform="translate('+(2.4*G)+','+(-3.75*G)+')"><rect x="-58" y="-15" width="116" height="26" rx="13" fill="#1d7a4a" stroke="#0f4f2d"/><circle cx="-40" cy="-2" r="5" fill="#7dffa0"/><text x="6" y="3" text-anchor="middle" class="unol">RUNNING</text></g>';
   /* headers */
   s += '<rect x="'+(-8.55*G)+'" y="'+(-7.5*G)+'" width="'+(7.1*G)+'" height="'+G+'" rx="3" fill="#15181b"/><rect x="'+(-0.5*G)+'" y="'+(-7.5*G)+'" width="'+(8*G)+'" height="'+G+'" rx="3" fill="#15181b"/>';
   s += '<rect x="'+(-7.5*G)+'" y="'+(6.5*G)+'" width="'+(5*G)+'" height="'+G+'" rx="3" fill="#15181b"/><rect x="'+(-0.5*G)+'" y="'+(6.5*G)+'" width="'+(6*G)+'" height="'+G+'" rx="3" fill="#15181b"/>';
   var tp = E.DEFS.uno.t, tn = E.DEFS.uno.tn, P2T = E.UNO_PIN2T, t2p = {};
   for(var k = 0; k <= 19; k++) t2p[P2T[k]] = k;
   tp.forEach(function(q, i){
     var x = q[0]*G, y = q[1]*G, raw = tn[i], pk = t2p[i], st = pk !== undefined ? pins[pk] : null;
     var nm = raw.replace(" (~ PWM)", "").replace(" TX", "").replace(" RX", "").replace(/^D(\d+)$/, "$1"), pwm = /PWM/.test(raw);
     var high = st && st.m === 1 && st.v && (st.pwm === null || st.pwm === undefined), pw = st && st.m === 1 && st.pwm > 0 && st.pwm < 255, pu = st && st.m === 2;
     var fill = high ? "#3dff7a" : pw ? "#ffb02e" : "url(#gGold)";
     if(high || pw) s += glow(x, y, 16, high ? "#3dff7a" : "#ffb02e", pw ? st.pwm / 255 : 1);
     s += '<rect x="'+(x-8)+'" y="'+(y-8)+'" width="16" height="16" rx="2" fill="'+fill+'" stroke="'+(pu ? "#5ec0e8" : "#7a5a12")+'" stroke-width="'+(pu ? 3 : 1)+'"/><rect x="'+(x-3)+'" y="'+(y-3)+'" width="6" height="6" fill="rgba(0,0,0,.55)"/>';
     var ly = q[1] < 0 ? y + 34 : y - 24;
     s += '<text x="'+x+'" y="'+ly+'" text-anchor="middle" class="unop'+(pwm ? " pwm" : "")+'">'+(pwm ? "~" : "")+nm+'</text>';
   });
   s += '<text x="'+(3.5*G)+'" y="'+(-7*G+62)+'" text-anchor="middle" class="unos">DIGITAL (PWM ~)</text>';
   s += '<line x1="'+(-0.3*G)+'" y1="'+(-7*G+52)+'" x2="'+(7.3*G)+'" y2="'+(-7*G+52)+'" stroke="rgba(255,255,255,.55)" stroke-width="2"/>';
   s += '<text x="'+(-5*G)+'" y="'+(7*G-52)+'" text-anchor="middle" class="unos">POWER</text><text x="'+(2.5*G)+'" y="'+(7*G-52)+'" text-anchor="middle" class="unos">ANALOG IN</text>';
   s += '<line x1="'+(-7.3*G)+'" y1="'+(7*G-44)+'" x2="'+(-2.7*G)+'" y2="'+(7*G-44)+'" stroke="rgba(255,255,255,.55)" stroke-width="2"/><line x1="'+(-0.3*G)+'" y1="'+(7*G-44)+'" x2="'+(5.3*G)+'" y2="'+(7*G-44)+'" stroke="rgba(255,255,255,.55)" stroke-width="2"/>';
   return s; },
 bulb:function(p){ var r = p.r || {}, b = p.s.blown ? 0 : (r.b || 0), s = lead(-40,0,-12,0)+lead(12,0,40,0);
   if(b > 0.03) s += glow(0, -14, 18 + 30*Math.min(1,b), "#ffd84a", b);
   s += '<rect x="-12" y="0" width="24" height="12" rx="2" fill="url(#gMetal)" stroke="#666"/><path d="M-12 4 H12 M-12 8 H12" stroke="#888"/>'+
        '<circle cy="-14" r="17" fill="url(#gBulb)" stroke="#8aa1b1"/>'+
        (p.s.blown ? '<path d="M-6 -4 L-6 -14 L-2 -18 M6 -4 L6 -12 L3 -15" stroke="#555" fill="none" stroke-width="1.5"/>'
                   : '<path d="M-6 -2 L-6 -14 L-3 -18 L0 -14 L3 -18 L6 -14 L6 -2" stroke="'+(b>0.05?"#fff6c0":"#7a6a50")+'" fill="none" stroke-width="'+(b>0.05?2:1.4)+'"/>');
   return s; },
 buzzer:function(p){ var on = p.r && p.r.on;
   return lead(-40,0,-18,0)+lead(18,0,40,0)+
   '<circle r="19" fill="url(#gBlack)" stroke="#000"/><circle r="4" fill="#000" stroke="#444"/>'+txt(-10,-22,"+","rsign")+
   (on?'<g class="waves" fill="none" stroke="#e0281d" stroke-width="2.5"><path d="M24 -12 Q32 0 24 12"/><path d="M31 -18 Q42 0 31 18"/></g>':''); },
 motor:function(p){ return lead(-40,0,-22,0)+lead(22,0,40,0)+
   '<rect x="-22" y="-20" width="44" height="40" rx="10" fill="url(#gMetal)" stroke="#666"/>'+
   '<g data-rotor="1"><circle r="15" fill="#f5c400" stroke="#8a6d00"/><path d="M0 -15 L4 0 L0 15 L-4 0Z" fill="#14283c"/><path d="M-15 0 L0 4 L15 0 L0 -4Z" fill="#d0231c"/><circle r="3" fill="#333"/></g>'; },
 diode:function(){ return lead(-40,0,-14,0)+lead(14,0,40,0)+
   '<rect x="-14" y="-7" width="28" height="14" rx="3" fill="url(#gBlack)" stroke="#000"/><rect x="7" y="-7" width="4" height="14" fill="#cfd3d8"/>'; },
 npn:function(p){ return lead(-40,0,-10,0)+lead(0,-40,0,-12)+lead(0,12,0,40)+
   '<path d="M-14 -14 H6 A14 14 0 0 1 6 14 H-14 Z" fill="url(#gBlack)" stroke="#000"/>'+txt(-2,4,"NPN","rtxt light"); },
 relay:function(p){ var on = p.s.on, s = '';
   [[-120,-40],[-120,40],[-40,-40],[40,-40],[120,-40],[-40,40],[40,40],[120,40]].forEach(function(q){ s += lead(q[0], q[1], q[0], q[1]*0.7); });
   s += '<rect x="-145" y="-28" width="290" height="56" rx="5" fill="url(#gBlue)" stroke="#0e2d5c"/>'+
        txt(-70,6,"RELAY 9V","rbig light")+
        '<circle cx="110" cy="0" r="7" fill="'+(on?"#ff3b2f":"#4a1512")+'" stroke="#000"/>'+(on?glow(110, 0, 14, "#ff3b2f", 0.8):'');
   return s; },
 track:function(p){ var x = -190 + 380 * p.s.x, L = p.s.x <= 0.005, R = p.s.x >= 0.995, s = '';
   s += '<rect x="-270" y="-92" width="540" height="146" rx="8" fill="#e6dcc6" stroke="#a89a78"/>';
   [-240,-200,-160,-40,40,160,200,240].forEach(function(xx){ s += lead(xx, 40, xx, 80); });
   s += '<rect x="-236" y="-46" width="472" height="12" rx="6" fill="url(#gMetal)" stroke="#777"/>'+
        '<path d="M-230 -40 H230" stroke="#888" stroke-dasharray="3 4" class="screw"/>'+
        '<g data-carr="1" transform="translate('+x+',0)"><rect x="-26" y="-64" width="52" height="40" rx="5" fill="#d0231c" stroke="#6b0d08"/><rect x="-20" y="-58" width="40" height="8" rx="2" fill="rgba(255,255,255,.35)"/></g>';
   function sw(cx, dir, pressed){ return '<rect x="'+(cx-16)+'" y="-74" width="32" height="26" rx="3" fill="url(#gBlack)"/>'+
      '<path d="M'+cx+' -74 L'+(cx + dir*(pressed?4:16))+' '+(pressed?-80:-88)+'" stroke="url(#gMetal)" stroke-width="4" stroke-linecap="round"/>'; }
   s += sw(-246, 1, L) + sw(246, -1, R);
   s += '<path d="M-246 -48 V-10 H-200 V40 M-240 -10 V40 M-252 -48 V0 H-160 V40" stroke="#555" fill="none" stroke-width="1.5"/>';
   s += '<path d="M246 -48 V-10 H200 V40 M240 -10 V40 M252 -48 V0 H160 V40" stroke="#555" fill="none" stroke-width="1.5"/>';
   s += '<rect x="-30" y="-14" width="60" height="40" rx="8" fill="url(#gMetal)" stroke="#666"/><g data-rotor="1" transform="translate(0,6)"><circle r="12" fill="#f5c400" stroke="#8a6d00"/><path d="M0 -12 L3 0 L0 12 L-3 0Z" fill="#14283c"/></g>'+
        '<path d="M-20 26 V40 H-40 M20 26 V40 H40" stroke="#555" fill="none" stroke-width="1.5"/>';
   var lab = ["NC","COM","NO","M","M","NO","COM","NC"];
   [-240,-200,-160,-40,40,160,200,240].forEach(function(xx, i){ s += txt(xx, 52, lab[i], "rtxt tiny"); });
   s += txt(-200,-80,"Left limit","rtxt tiny")+txt(200,-80,"Right limit","rtxt tiny");
   return s; }
};

/* ================= SCHEMATIC SYMBOLS ================= */
var SCH = {
 cell:function(){ return sl(-40,0,-5,0)+sl(5,0,40,0)+sl(-5,-18,-5,18,' class="thick"')+sl(5,-9,5,9,' class="thick heavy"')+txt(-16,-12,"+","stxt"); },
 battery:function(){ return sl(-80,0,-17,0)+sl(17,0,80,0)+sl(-17,-18,-17,18,' class="thick"')+sl(-9,-9,-9,9,' class="thick heavy"')+sl(-5,0,5,0,' stroke-dasharray="2 3"')+sl(9,-18,9,18,' class="thick"')+sl(17,-9,17,9,' class="thick heavy"')+txt(-28,-12,"+","stxt"); },
 switch:function(p){ return sl(-40,0,-18,0)+sl(18,0,40,0)+'<circle cx="-18" r="3"/><circle cx="18" r="3" class="hollowc"/>'+(p.s.closed?sl(-18,0,18,-1):sl(-18,0,16,-16)); },
 ptm:function(p){ var d = p.s.pressed?8:0; return sl(-40,0,-18,0)+sl(18,0,40,0)+'<circle cx="-18" r="3"/><circle cx="18" r="3"/>'+sl(-20,-12+d,20,-12+d)+sl(0,-12+d,0,-26+d)+sl(-7,-26+d,7,-26+d); },
 ptb:function(p){ var d = p.s.pressed?-10:0; return sl(-40,0,-18,0)+sl(18,0,40,0)+'<circle cx="-18" r="3"/><circle cx="18" r="3"/>'+sl(-20,4+d,20,4+d)+sl(0,4+d,0,-20+d)+sl(-7,-20+d,7,-20+d); },
 micro:function(p){ return sl(-40,0,-16,0)+sl(16,0,40,0)+'<path d="M16 -18 H40 V-40" fill="none"/>'+'<circle cx="-16" r="3"/><circle cx="16" r="3" class="hollowc"/><circle cx="16" cy="-18" r="3" class="hollowc"/>'+(p.s.pressed?sl(-16,0,15,-2):sl(-16,0,15,-16))+txt(-2,22,"COM · NO · NC","stxt tiny"); },
 dpdt:function(p){ var a = p.s.pos === 0, s = '';
   [-40,40].forEach(function(y){ s += sl(-80,y,-24,y)+sl(24,y,80,y)+sl(0,y,0,y)+'<circle cx="-24" cy="'+y+'" r="3" class="hollowc"/><circle cx="24" cy="'+y+'" r="3" class="hollowc"/><circle cx="0" cy="'+(y+0)+'" r="3"/>'+
     (a?sl(0,y,-22,y-12):sl(0,y,22,y-12)); });
   s += sl(a?-11:11,-46,a?-11:11,34,' stroke-dasharray="4 4"');
   s += txt(-52,-48,"A","stxt tiny")+txt(52,-48,"B","stxt tiny");
   return s; },
 resistor:function(){ return sl(-40,0,-22,0)+sl(22,0,40,0)+'<rect x="-22" y="-8" width="44" height="16" class="nofill"/>'; },
 pot:function(){ return sl(-40,0,-22,0)+sl(22,0,40,0)+'<rect x="-22" y="-8" width="44" height="16" class="nofill"/>'+'<line x1="0" y1="40" x2="0" y2="11" marker-end="url(#mArr)"/>'; },
 ldr:function(){ return '<circle r="27" class="nofill"/>'+sl(-40,0,-22,0)+sl(22,0,40,0)+'<rect x="-22" y="-8" width="44" height="16" class="nofill"/>'+
   '<line x1="-30" y1="-36" x2="-14" y2="-18" marker-end="url(#mArr)"/><line x1="-18" y1="-40" x2="-2" y2="-22" marker-end="url(#mArr)"/>'; },
 therm:function(){ return sl(-40,0,-22,0)+sl(22,0,40,0)+'<rect x="-22" y="-8" width="44" height="16" class="nofill"/>'+'<path d="M-26 16 L-16 16 L22 -16" class="nofill"/>'+txt(18,-20,"−t°","stxt tiny"); },
 led:function(){ return sl(-40,0,-12,0)+sl(12,0,40,0)+'<path d="M-12 -12 L12 0 L-12 12 Z" class="nofill"/>'+sl(12,-12,12,12)+
   '<line x1="0" y1="-14" x2="12" y2="-28" marker-end="url(#mArr)"/><line x1="10" y1="-10" x2="22" y2="-24" marker-end="url(#mArr)"/>'; },
 diode:function(){ return sl(-40,0,-12,0)+sl(12,0,40,0)+'<path d="M-12 -12 L12 0 L-12 12 Z" class="fillc"/>'+sl(12,-12,12,12); },
 bulb:function(){ return sl(-40,0,-16,0)+sl(16,0,40,0)+'<circle r="16" class="nofill"/>'+sl(-11,-11,11,11)+sl(-11,11,11,-11); },
 buzzer:function(){ return sl(-40,0,-14,0)+sl(14,0,40,0)+'<path d="M-14 8 V0 M14 8 V0" />'+'<path d="M-16 8 H16 M-16 8 A16 16 0 0 1 16 8" class="nofill"/>'+txt(-20,-4,"+","stxt tiny"); },
 motor:function(){ return sl(-40,0,-18,0)+sl(18,0,40,0)+'<circle r="18" class="nofill"/>'+txt(0,6,"M","stxt big"); },
 servo:function(p){ return '<rect x="'+(-1.4*G)+'" y="'+(-1.2*G)+'" width="'+(2.8*G)+'" height="'+(1.6*G)+'" class="nofill"/>'+txt(0,-0.25*G,"SERVO","stxt")+txt(0,0.15*G,Math.round(p.s.angle)+"°","stxt tiny")+sl(-G,0.4*G,-G,G)+sl(0,0.4*G,0,G)+sl(G,0.4*G,G,G); },
 lcd:function(p){ var L = p.s.lines || ["",""]; return '<rect x="'+(-4.4*G)+'" y="'+(-2*G)+'" width="'+(8.8*G)+'" height="'+(3.3*G)+'" class="nofill"/>'+txt(0,-1.2*G,"LCD 16×2 (I2C)","stxt")+txt(0,-0.4*G,esc1(L[0]),"stxt tiny")+txt(0,0.2*G,esc1(L[1]),"stxt tiny")+[0,1,2,3].map(function(i){ return sl((-2+i)*G,1.3*G,(-2+i)*G,2*G); }).join(""); },
 ultra:function(){ return '<rect x="'+(-2.6*G)+'" y="'+(-1.4*G)+'" width="'+(4.2*G)+'" height="'+(1.9*G)+'" class="nofill"/>'+txt(-0.5*G,-0.4*G,"ULTRASONIC","stxt")+[0,1,2,3].map(function(i){ return sl((-2+i)*G,0.5*G,(-2+i)*G,G); }).join(""); },
 neo:function(){ return '<rect x="'+(-4.2*G)+'" y="'+(-1*G)+'" width="'+(8.4*G)+'" height="'+(1.3*G)+'" class="nofill"/>'+txt(0,-0.15*G,"NEOPIXEL × 8","stxt")+[0,1,2].map(function(i){ return sl((-1+i)*G,0.3*G,(-1+i)*G,G); }).join(""); },
 bb:function(p){ return bbDraw(p, true); },
 uno:function(p){ var s = '<rect x="'+(-9*G)+'" y="'+(-6.2*G)+'" width="'+(18*G)+'" height="'+(12.4*G)+'" rx="6" class="nofill"/>'+txt(0,-0.2*G,"Arduino Uno","stxt big")+txt(0,0.6*G,"(microcontroller)","stxt tiny");
   E.DEFS.uno.t.forEach(function(q, i){ var x = q[0]*G, y = q[1]*G, nm = E.DEFS.uno.tn[i].replace(" (~ PWM)", "").replace(" TX", "").replace(" RX", ""); s += sl(x, y, x, y < 0 ? -6.2*G : 6.2*G) + '<text x="'+x+'" y="'+(y < 0 ? -5.6*G : 5.85*G)+'" text-anchor="middle" class="stxt tiny" transform="rotate(-90 '+x+' '+(y < 0 ? -5.6*G : 5.85*G)+')" dy="4" style="text-anchor:'+(y < 0 ? "end" : "start")+'">'+nm+'</text>'; });
   return s; },
 meter:function(p){ return sl(-40,0,-18,0)+sl(18,0,40,0)+'<circle r="18" class="nofill"/>'+txt(0,6,p.s.mode === "A" ? "A" : "V","stxt big")+txt(-28,-8,"+","stxt"); },
 npn:function(){ return '<circle cx="-4" r="24" class="nofill"/>'+sl(-40,0,-14,0)+sl(-14,-13,-14,13,' class="thick"')+sl(-14,-6,0,-18)+sl(0,-18,0,-40)+
   '<line x1="-14" y1="6" x2="-2" y2="16" marker-end="url(#mArr)"/>'+sl(0,18,0,40)+txt(-34,-6,"B","stxt tiny")+txt(9,-30,"C","stxt tiny")+txt(9,34,"E","stxt tiny"); },
 relay:function(p){ var on = p.s.on, s = '';
   s += sl(-120,-40,-120,-16)+sl(-120,16,-120,40)+'<rect x="-132" y="-16" width="24" height="32" class="nofill"/>'+sl(-132,16,-108,-16);
   [-40,40].forEach(function(y){ s += sl(-40,y,-24,y)+sl(24,y,40,y)+sl(40,y,40,y)+sl(80,y,120,y)+
     '<circle cx="-24" cy="'+y+'" r="3" class="hollowc"/><circle cx="24" cy="'+y+'" r="3"/><circle cx="80" cy="'+y+'" r="3" class="hollowc"/>'+
     sl(24,y,40,y)+(on?sl(40,y,78,y-12):sl(40,y,-22,y-12)); });
   s += sl(-108,0,on?59:9,0,' stroke-dasharray="4 4"');
   s += txt(-24,-50,"NC","stxt tiny")+txt(40,-50,"COM","stxt tiny")+txt(80,-50,"NO","stxt tiny");
   return s; }
};
/* in the schematic the track's microswitch layout is drawn to match its pins: left switch pins at -240 (NC), -200 (COM), -160 (NO) */
SCH.track = (function(){ return function(p){ var L = p.s.x <= 0.005, R = p.s.x >= 0.995, s = '';
   s += '<rect x="-270" y="-92" width="540" height="146" rx="6" class="nofill" stroke-dasharray="6 5"/>';
   s += sl(-40,80,-40,20)+sl(40,80,40,20)+sl(-40,20,-18,20)+sl(18,20,40,20)+'<circle cy="20" r="18" class="nofill"/>'+txt(0,26,"M","stxt big");
   function ms(nc, com, no, pressed){ return sl(com,80,com,-6)+sl(nc,80,nc,-36)+sl(no,80,no,-6)+'<circle cx="'+com+'" cy="-6" r="3"/><circle cx="'+nc+'" cy="-36" r="3" class="hollowc"/><circle cx="'+no+'" cy="-6" r="3" class="hollowc"/>'+
       (pressed?sl(com,-6,no+(no>com?-4:4),-9):sl(com,-6,nc+(nc>com?-3:3),-33)); }
   s += ms(-240,-200,-160,L)+ms(240,200,160,R);
   s += txt(-200,-56,"Left limit switch","stxt tiny")+txt(200,-56,"Right limit switch","stxt tiny")+txt(0,-28,"Motor drive","stxt tiny");
   var lab = ["NC","COM","NO","M","M","NO","COM","NC"];
   [-240,-200,-160,-40,40,160,200,240].forEach(function(xx, i){ s += txt(xx+10, 72, lab[i], "stxt tiny", "start"); });
   return s; }; })();

/* breadboard (shared by both views; the schematic one is faint) */
var bbCache = {};
function bbDraw(p, sch){
  var k = sch ? "s" : "r"; if(bbCache[k]) return bbCache[k];
  var s = '', W = 24, x0 = -12 * G, i, r, L = "ABCDEFGHIJ";
  if(sch){
    s += '<rect x="'+(x0-30)+'" y="'+(-8.6*G)+'" width="'+(W*G+20)+'" height="'+(17.2*G)+'" rx="10" class="bbs"/>';
    for(i = 0; i < W; i++){ var x = x0 + i*G; s += '<line x1="'+x+'" y1="'+(-5*G)+'" x2="'+x+'" y2="'+(-1*G)+'" class="bbl"/><line x1="'+x+'" y1="'+G+'" x2="'+x+'" y2="'+(5*G)+'" class="bbl"/>'; }
    [-8,-7,7,8].forEach(function(y){ s += '<line x1="'+x0+'" y1="'+(y*G)+'" x2="'+(x0+(W-1)*G)+'" y2="'+(y*G)+'" class="bbl"/>'; });
  } else {
    s += '<rect x="'+(x0-44)+'" y="'+(-8.8*G)+'" width="'+(W*G+48)+'" height="'+(17.6*G)+'" rx="12" fill="url(#gBB)" stroke="#c4c2b6" stroke-width="2" filter="url(#fShadow)"/>';
    s += '<rect x="'+(x0-44)+'" y="'+(-0.42*G)+'" width="'+(W*G+48)+'" height="'+(0.84*G)+'" fill="#dedcd1"/><line x1="'+(x0-44)+'" y1="'+(-0.42*G)+'" x2="'+(x0+W*G+4)+'" y2="'+(-0.42*G)+'" stroke="#c9c7bb" stroke-width="2"/>';
    s += '<rect x="'+(x0-44)+'" y="'+(-6.35*G)+'" width="'+(W*G+48)+'" height="3" fill="#e2e0d5"/><rect x="'+(x0-44)+'" y="'+(6.3*G)+'" width="'+(W*G+48)+'" height="3" fill="#e2e0d5"/>';
    [[-8.55,"#d63a2f"],[-6.6,"#2f6fd6"],[6.6,"#2f6fd6"],[8.55,"#d63a2f"]].forEach(function(l){ s += '<line x1="'+(x0-6)+'" y1="'+(l[0]*G)+'" x2="'+(x0+(W-1)*G+6)+'" y2="'+(l[0]*G)+'" stroke="'+l[1]+'" stroke-width="3.5" stroke-linecap="round"/>'; });
    [[-8,"+"],[-7,"−"],[7,"−"],[8,"+"]].forEach(function(l){ var c = l[1] === "+" ? "#d63a2f" : "#2f6fd6"; s += '<text x="'+(x0-24)+'" y="'+(l[0]*G+8)+'" text-anchor="middle" class="bbr" fill="'+c+'">'+l[1]+'</text><text x="'+(x0+(W-1)*G+24)+'" y="'+(l[0]*G+8)+'" text-anchor="middle" class="bbr" fill="'+c+'">'+l[1]+'</text>'; });
    var hole = function(x, y){ return '<rect x="'+(x-6.5)+'" y="'+(y-6.5)+'" width="13" height="13" rx="2" fill="#2b2e31"/><rect x="'+(x-6.5)+'" y="'+(y+3.5)+'" width="13" height="3" rx="1" fill="#55595d"/>'; };
    for(i = 0; i < W; i++){
      var X = x0 + i*G;
      [-8,-7,7,8].forEach(function(y){ s += hole(X, y*G); });
      for(r = 0; r < 5; r++){ s += hole(X, (-5+r)*G); s += hole(X, (1+r)*G); }
      var big = i === 0 || (i + 1) % 5 === 0;
      s += '<text x="'+X+'" y="'+(-5.55*G)+'" text-anchor="middle" class="bbn'+(big ? "" : " sm")+'">'+(i+1)+'</text><text x="'+X+'" y="'+(5.9*G)+'" text-anchor="middle" class="bbn'+(big ? "" : " sm")+'">'+(i+1)+'</text>';
    }
    for(r = 0; r < 5; r++){ ["-", "+"].forEach(function(side){ var xx = side === "-" ? x0 - 24 : x0 + (W-1)*G + 24; s += '<text x="'+xx+'" y="'+((-5+r)*G+6)+'" text-anchor="middle" class="bbt">'+L[r].toLowerCase()+'</text><text x="'+xx+'" y="'+((1+r)*G+6)+'" text-anchor="middle" class="bbt">'+L[5+r].toLowerCase()+'</text>'; }); }
  }
  bbCache[k] = s; return s;
}
Dr.part = function(p, view){ var fn = (view === "sch" ? SCH : REAL)[p.t]; return fn ? fn(p) : ""; };

/* label text placed beside a part (global coordinates, never rotated) */
Dr.label = function(p, view){
  var t = null;
  if(p.t === "resistor") t = Dr.ohms(p.p.r);
  else if(p.t === "battery" || p.t === "cell") t = p.p.v + " V";
  else if(p.t === "pot") t = Dr.ohms(p.p.r);
  else if(p.t === "led" && view === "sch") t = (E.LEDC[p.p.c] || E.LEDC.red).n + " LED";
  else if(p.t === "led") t = null;
  if(p.label) t = p.label.indexOf("?") >= 0 ? p.label : p.label + (t ? " · " + t : "");
  if(!t) return "";
  var big = {battery:1, dpdt:1, relay:1, track:1}[p.t], vert = (p.rot & 1) === 1;
  var off = big ? 1.05 : 0.62;
  if(p.t === "track") return "";
  var x = (p.x + (vert ? off + 0.05 : 0)) * G, y = (p.y - (vert ? 0 : off)) * G + (vert ? 4 : 0);
  return '<text x="'+x+'" y="'+y+'" class="plabel" text-anchor="'+(vert?"start":"middle")+'">'+t+'</text>';
};
/* pin names for parts with several terminals */
Dr.pins = function(p){
  if({npn:1, dpdt:1, relay:1, micro:1, pot:1}[p.t] !== 1) return "";
  var d = E.DEFS[p.t], tp = E.termPos(p), s = "";
  tp.forEach(function(q, i){ var nm = d.tn[i]; if(!nm) return; s += '<text x="'+(q[0]*G+5)+'" y="'+(q[1]*G-5)+'" class="pin">'+nm+'</text>'; });
  return s;
};
/* the line(s) that current dots travel along inside a part: [[x1,y1,x2,y2,current], ...] in grid units */
Dr.paths = function(p){
  var tp = E.termPos(p), e = p._e || {}, out = [];
  function add(i, j, cur){ if(Math.abs(cur) > 0.0005) out.push([tp[i][0], tp[i][1], tp[j][0], tp[j][1], cur]); }
  if(tp.length === 2){ var r = p.r || {}; var c = p.t === "cell" || p.t === "battery" ? -(r.i || 0) : (r.i || 0); add(0, 1, c); }
  else if(p.t === "pot"){ if(e.aw) add(0, 2, e.aw.i); if(e.wb) add(2, 1, e.wb.i); }
  else if(p.t === "npn"){ var q = e.main || {}; if(q.ib) add(0, 2, q.ib); if(q.ic) add(1, 2, q.ic); }
  else if(p.t === "micro"){ if(e.no) add(0, 1, e.no.i); if(e.nc) add(0, 2, e.nc.i); }
  else if(p.t === "dpdt"){ if(e.p1a) add(1, 0, e.p1a.i); if(e.p1b) add(1, 2, e.p1b.i); if(e.p2a) add(4, 3, e.p2a.i); if(e.p2b) add(4, 5, e.p2b.i); }
  else if(p.t === "relay"){ if(e.coil) add(0, 1, e.coil.i); if(e.c1nc) add(3, 2, e.c1nc.i); if(e.c1no) add(3, 4, e.c1no.i); if(e.c2nc) add(6, 5, e.c2nc.i); if(e.c2no) add(6, 7, e.c2no.i); }
  else if(p.t === "track"){ if(e.lnc) add(1, 0, e.lnc.i); if(e.lno) add(1, 2, e.lno.i); if(e.motor) add(3, 4, e.motor.i); if(e.rnc) add(6, 7, e.rnc.i); if(e.rno) add(6, 5, e.rno.i); }
  return out;
};
/* hit box half-sizes (grid units) at rotation 0 */
Dr.box = {cell:[1,0.45], battery:[2,0.75], switch:[1,0.5], ptm:[1,0.55], ptb:[1,0.55], micro:[1,1.1], dpdt:[2,1.1], resistor:[1,0.35], pot:[1,1], ldr:[1,0.5],
  therm:[1,0.45], led:[1,0.6], bulb:[1,0.9], buzzer:[1,0.6], motor:[1,0.6], diode:[1,0.35], npn:[1,1], relay:[3.7,1.1], track:[6.8,2.4], meter:[1,0.95], bb:[12.7,8.6], uno:[10.3,8], servo:[1.9,1.3], lcd:[4.6,2.25], ultra:[2.7,1.6], neo:[4.3,1]};
})();
