/* Build data/search-lc.js: a search index for the Leaving Cert pages.
   Run from the repo root after changing notes, labs or the question bank:  node tools/build-search-lc.js */
var fs = require("fs"), vm = require("vm");
global.window = global;
["data/lc-bank.js","data/lc-options.js","data/lc-core-more.js","data/lc-core-materials.js","data/lc-core-structures.js","data/lc-core-energy.js"].forEach(function(f){ vm.runInThisContext(fs.readFileSync(f, "utf8")); });
function strip(s){ return String(s || "").replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ").trim(); }
var IDX = [], qmap = {};
var AREAS = [LC_CORE_DESIGN, LC_CORE_QUALITY, LC_CORE_MATERIALS, LC_CORE_GRAPHICS, LC_CORE_ICT, LC_CORE_STRUCTURES, LC_CORE_ENERGY];
AREAS.forEach(function(a){
  IDX.push({t: a.n + ". " + a.name, d: "Core notes", u: "senior-core.html#" + a.id, w: 3, k: strip(a.intro)});
  a.topics.forEach(function(t){
    var u = "senior-core.html#" + a.id + "-" + t.id;
    IDX.push({t: t.t, d: "Core notes · " + a.name, u: u, w: 2, k: strip(t.notes.join(" ") + " " + (t.f || []).join(" ")).slice(0, 700)});
    (t.pq || []).forEach(function(r){ qmap[r.join("|")] = qmap[r.join("|")] || u; });
  });
});
["ec", "ict"].forEach(function(k){ var o = LC_OPT[k];
  IDX.push({t: o.name + " (option notes)", d: "Option notes", u: "senior-options.html#" + k, w: 3, k: strip(o.intro)});
  o.topics.forEach(function(t){ IDX.push({t: t.t, d: "Option notes · " + o.name, u: "senior-options.html#" + k + "-" + t.id, w: 2, k: strip(t.notes.join(" ") + " " + (t.f || []).join(" ")).slice(0, 700)}); });
});
/* labs and tools: every tab of every page with a nav.tabs */
["senior-labs.html","senior-circuits-lab.html","senior-mech-lab.html","senior-graphics-lab.html","senior-pm-lab.html","senior-core-lab.html","senior-ec-lab.html","senior-ict-lab.html","senior-circuit-sim.html","senior-project.html","senior-onshape.html","senior-exam-builder.html","senior-planner.html","senior-path.html","news.html"].forEach(function(f){
  if(!fs.existsSync(f)) return; var h = fs.readFileSync(f, "utf8");
  var title = strip((h.match(/<title>([\s\S]*?)<\/title>/) || [0, f])[1]).replace(/ · Leaving Cert Technology$/, "");
  var desc = (h.match(/name="description" content="([^"]*)"/) || [0, ""])[1];
  IDX.push({t: title, d: /lab|simulator/i.test(title) ? "Lab" : "Senior Cycle", u: f, w: 3, k: desc});
  var nav = (h.match(/<nav class="tabs"[^>]*>([\s\S]*?)<\/nav>/) || [0, ""])[1];
  nav.replace(/<a href="#([^"]+)">([\s\S]*?)<\/a>/g, function(_, id, txt){
    var sec = (h.match(new RegExp('<section class="view" id="' + id + '"[\\s\\S]*?</section>')) || [""])[0];
    IDX.push({t: strip(txt), d: title, u: f + "#" + id, w: 1, k: strip(sec).slice(0, 400)});
  });
});
[["Past papers and marking schemes","senior.html#papers"],["Exam breakdown","senior.html#breakdown"],["How often topics appear","senior.html#topics"],["Worked calculations","senior.html#calc"],["Practice: Section A quizzes","senior.html#practice"],["Mock papers","senior.html#mocks"],["Formulas and units","senior-learn.html#formulas"],["Exam skills and command words","senior-learn.html#skills"],["Year plan","senior-learn.html#plan"],["LC formula and units sheet (printable)","resources.html#print-lcformulas"],["LC revision checklist (printable)","resources.html#print-lccheck"],["LC circuit symbols and colour code (printable)","resources.html#print-lcsymbols"],["Exam plan and Section A grid (printable)","resources.html#print-lcgrid"],["WBS, network and fishbone templates (printable)","resources.html#print-lcwbs"]].forEach(function(x){ IDX.push({t: x[0], d: "Leaving Cert", u: x[1], w: 2}); });
/* past questions */
BANK.forEach(function(b){
  var txt = strip(b[5]).replace(/^\d+\.\s*/, "");
  var u = qmap[[b[0], b[1], b[2]].join("|")] || (b[1] === "C" ? "senior-options.html" : "senior.html#papers");
  IDX.push({t: b[0] + " Section " + b[1] + ", Q" + b[2] + ": " + txt.slice(0, 70) + (txt.length > 70 ? "…" : ""), d: "Past question" + (qmap[[b[0], b[1], b[2]].join("|")] ? " · opens the notes with this question" : ""), u: u, k: txt.slice(0, 300)});
});
fs.writeFileSync("data/search-lc.js", "/* Built by tools/build-search-lc.js. Do not edit by hand. */\nvar LC_SEARCH=" + JSON.stringify(IDX) + ";\n");
console.log(IDX.length + " entries");
