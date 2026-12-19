/* The Junior Cycle home page, unit by unit, in the order the units are taught.
   from / to: "MM-DD" dates (from the year plan) that decide which unit gets the "Around now" label and opens first.
   If a class is ahead or behind, change the dates here.
   rows: [heading, [cards]]. Each card is {t:title, d:description, u:link, e:icon} and can have img:"cover.jpg" and pdf:1. */
(function(){
var B1={t:"Book 1: Energy and Electronics",d:"Your class workbook, 40 pages",u:"workbooks/1st-year-energy-electronics-workbook.pdf",img:"workbooks/1st-year-energy-electronics-workbook-cover.jpg",pdf:1},
 B2={t:"Book 2: Systems and Control",d:"Your class workbook, 48 pages",u:"workbooks/2nd-year-systems-control-workbook.pdf",img:"workbooks/2nd-year-systems-control-workbook-cover.jpg",pdf:1},
 BM=function(d){return {t:"Mechanisms workbook",d:d,u:"workbooks/mechanisms-workbook.pdf",img:"workbooks/mechanisms-workbook-cover.jpg",pdf:1}},
 words=function(topic,y){return {t:topic+" key terms",d:"Flip cards, match-up race and fill the gap",u:"junior-keyterms.html?topic="+topic+"&year="+y,e:"🃏"}},
 circuit={t:"Circuit lab",d:"Build circuits, watch the current flow, fix faults",u:"junior-circuit-lab.html",e:"💡"},
 resist={t:"Resistor colour code",d:"Read and make resistors against the clock",u:"junior-resistors.html",e:"🌈"},
 mech=function(d,h){return {t:"Mechanisms lab",d:d,u:"junior-mechanisms-lab.html"+(h||""),e:"⚙️"}},
 safety={t:"Workshop safety",d:"Spot the hazards, safety signs, tools and your safety passport",u:"junior-safety.html",e:"🦺"},
 views={t:"3D views and drawing lab",d:"Elevation, end view and plan, cube nets, drawing rules",u:"junior-views-lab.html",e:"🧊"},
 dlab={t:"Design process lab",d:"Sixteen real clients: key words, specifications, best idea, test and improve",u:"junior-design-lab.html",e:"🧭"},
 logic={t:"Logic gates lab",d:"Gate explorer, mystery gates, real-life puzzles and a sandbox",u:"junior-logic-lab.html",e:"🔀"},
 nElec=function(d){return {t:"Electronics notes",d:d,u:"junior-electronics.html",e:"🔋"}},
 nMech=function(d){return {t:"Mechanisms notes",d:d,u:"junior-mechanisms.html",e:"⚙️"}},
 nDes={t:"Design process notes",d:"The seven steps, from brief to evaluation",u:"junior-design.html",e:"✏️"},
 nLog={t:"Logic gates notes",d:"AND, OR, NOT, truth tables and control",u:"junior-logic.html",e:"🔀"},
 assess={t:"How you are assessed",d:"The project, the exam and the CBAs",u:"#assess",e:"⚖️"},
 planner=function(d){return {t:"CBA planner",d:d,u:"#jproj",e:"📋"}};

window.JC_PATH={
"1":[
 {id:"electronics",t:"Electronics",e:"🔋",when:"Autumn",weeks:"6 to 8 weeks",from:"08-20",to:"11-01",d:"How current flows, what each component does, and testing circuits on screen before you build them.",rows:[
  ["Learn",[nElec("Components, Ohm's law, series and parallel")]],
  ["Workbook and making",[B1,{t:"Tinkercad circuits",d:"Build and test circuits on screen first",u:"junior-tinkercad.html#tcirc",e:"🧩"},{t:"Onshape first steps",d:"Getting started, then your first sketch",u:"junior-onshape.html",e:"📐"}]],
  ["Play",[circuit,resist,words("Electronics",1)]]]},
 {id:"design",t:"The design process",e:"✏️",when:"Winter",weeks:"3 weeks",from:"11-02",to:"11-22",d:"The seven steps every designer follows, tried out on quick mini-tasks.",rows:[
  ["Learn",[nDes]],
  ["Play",[dlab,views,words("Design",1)]]]},
 {id:"lamp",t:"Project: bedside lamp",e:"🛠️",when:"Winter to spring",weeks:"8 weeks",from:"11-23",to:"01-20",d:"Design and make a lamp from recycled materials, with CAD and a working LED circuit.",rows:[
  ["Your project",[{t:"Bedside lamp",d:"The brief, the steps and examples of finished lamps",u:"junior-project-lamp.html",e:"🛠️"},{t:"Learning log",d:"What to record every lesson",u:"junior-projects.html#plog",e:"📓"}]],
  ["Help while you make it",[{t:"Onshape guide",d:"Sketches and features, with a lamp base example",u:"junior-onshape.html#ofeat",e:"📐"},nElec("Wiring your LED and choosing the resistor"),nDes]],
  ["Play",[safety,{t:"Safety signs",d:"Know your signs before you use the workshop",u:"junior-safety.html#signs",e:"⚠️"}]]]},
 {id:"materials",t:"Materials",e:"🪵",when:"Spring",weeks:"3 to 4 weeks",from:"01-21",to:"02-28",d:"Wood, metals, plastics and smart materials, and how to choose the right one.",rows:[
  ["Learn",[{t:"Materials notes",d:"Woods, metals, plastics and their properties",u:"junior-materials.html",e:"🪵"}]],
  ["Play",[{t:"Materials lab",d:"Sort it, mystery tests, pick the material, top trumps",u:"junior-materials-lab.html",e:"🔬"},words("Materials",1)]]]},
 {id:"structures",t:"Structures and bridges",e:"🌉",when:"Summer",weeks:"6 to 7 weeks",from:"03-01",to:"04-11",d:"How structures carry loads, then build a model bridge and test it.",rows:[
  ["Learn",[{t:"Structures notes",d:"Forces, triangulation, stability and bridges",u:"junior-structures.html",e:"🌉"}]],
  ["Your project",[{t:"Build a bridge",d:"The brief, the steps and examples",u:"junior-project-bridge.html",e:"🛠️"}]],
  ["Play",[{t:"Structures lab",d:"Name the forces, build and load-test bridges and towers",u:"junior-structures-lab.html",e:"🏗️"},words("Structures",1)]]]},
 {id:"mechanisms",t:"Mechanisms",e:"⚙️",when:"Summer",weeks:"4 to 5 weeks",from:"04-12",to:"06-05",d:"How levers, linkages, gears and cams change movement.",rows:[
  ["Learn",[nMech("Motion, levers, gears, pulleys and cams")]],
  ["Workbook and making",[BM("Use the 1st year part")]],
  ["Play",[mech("Motion, levers, gear trains, cams and pulleys"),words("Mechanisms",1)]]]}
],
"2":[
 {id:"mechanisms",t:"Mechanisms: ratios and motion",e:"⚙️",when:"Autumn",weeks:"6 to 8 weeks",from:"08-20",to:"11-01",d:"Work out gear and pulley ratios, and design mechanisms that control speed and force.",rows:[
  ["Learn",[nMech("Gears, ratios, pulleys and worked examples")]],
  ["Workbook and making",[BM("Use the 2nd year part")]],
  ["Play",[mech("Gear trains, challenges and more","#gears"),{t:"Calculation practice",d:"Gear and pulley sums, one at a time",u:"junior-mechanisms-lab.html#calc",e:"🧮"},words("Mechanisms",2)]]]},
 {id:"cams",t:"Project: cams",e:"🛠️",when:"Winter",weeks:"3 to 4 weeks",from:"11-02",to:"11-29",d:"Design and make a cam-driven model that moves.",rows:[
  ["Your project",[{t:"Cams project",d:"The brief, the steps and examples",u:"junior-project-cams.html",e:"🛠️"},{t:"Mechanisms project",d:"The brief, the steps and examples",u:"junior-project-mech.html",e:"🔩"},{t:"Learning log",d:"What to record every lesson",u:"junior-projects.html#plog",e:"📓"}]],
  ["Help while you make it",[BM("Look back at cams and followers"),{t:"Onshape guide",d:"Model your parts before you cut them",u:"junior-onshape.html",e:"📐"}]],
  ["Play",[{t:"Cams and followers",d:"See how each cam shape moves its follower",u:"junior-mechanisms-lab.html#cams",e:"🥚"},{t:"Ornament maker",d:"Combine a motor, a gearbox and a cam to get ideas",u:"junior-mechanisms-lab.html#maker",e:"🎄"},safety]]]},
 {id:"electronics",t:"Electronics 2",e:"🔋",when:"Winter",weeks:"4 to 5 weeks",from:"11-30",to:"01-03",d:"Sensors, transistors, relays and a first look at microcontrollers.",rows:[
  ["Learn",[nElec("Ohm's law, components and worked examples")]],
  ["Workbook and making",[B2,{t:"Tinkercad circuits",d:"Try a sensor circuit on screen first",u:"junior-tinkercad.html#tcirc",e:"🧩"},{t:"Arduino code",d:"Blink an LED, read a button, make a night light",u:"junior-tinkercad.html#tard",e:"⌨️"}]],
  ["Play",[circuit,resist,words("Electronics",2)]]]},
 {id:"logic",t:"Logic gates and control",e:"🔀",when:"Spring",weeks:"2 to 3 weeks",from:"01-04",to:"01-17",d:"AND, OR and NOT gates, truth tables and flowcharts.",rows:[
  ["Learn",[nLog]],
  ["Workbook and making",[B2]],
  ["Play",[logic,words("Control",2)]]]},
 {id:"cba1",t:"CBA 1: controlled systems",e:"📋",when:"Spring",weeks:"3 weeks",from:"01-18",to:"02-07",d:"Investigate a controlled system in your local area.",rows:[
  ["Your CBA",[{t:"CBA 1 helper",d:"Two-week plan, ideas and a self-check",u:"junior-cba.html#cba1",e:"🧪"},{t:"CBA 1 learning log",d:"Research, system diagram, function and evaluation",u:"junior-cba.html#log1",e:"📓"},planner("Tick each step of CBA 1 as you finish it"),assess]]]},
 {id:"onshape",t:"Onshape",e:"📐",when:"Spring",weeks:"4 to 5 weeks",from:"02-08",to:"03-14",d:"Assemblies, working drawings and exploded views.",rows:[
  ["Learn",[{t:"Assemblies",d:"Put parts together and make an exploded view",u:"junior-onshape.html#oasm",e:"🧱"},{t:"Drawings",d:"Views, dimensions and the drawing checklist",u:"junior-onshape.html#odr",e:"📐"},{t:"Sketches and features",d:"A refresher on the basics",u:"junior-onshape.html#osk",e:"✏️"}]],
  ["Play",[views]]]}
],
"3":[
 {id:"refresher",t:"Refresher and CBA 2",e:"🔁",when:"Autumn",weeks:"4 weeks",from:"08-20",to:"09-27",d:"Go back over electronics, mechanisms and control, then evaluate your own work so far.",rows:[
  ["Look back over",[nElec("Components, Ohm's law and circuits"),nMech("Gears, ratios, pulleys and cams"),nLog,B1,B2,BM("Use the 3rd year revision part")]],
  ["CBA 2",[{t:"CBA 2 helper",d:"Two-week plan, evidence checklist and skills tracker",u:"junior-cba.html#cba2",e:"🧪"},{t:"CBA 2 self-analysis",d:"Write up what went well and what to improve",u:"junior-cba.html#log2",e:"📓"},planner("Tick each step of CBA 2 as you finish it")]],
  ["Play",[circuit,mech("Gear trains, cams, pulleys and calculations"),logic]]]},
 {id:"design",t:"Project: design",e:"✏️",when:"Autumn",weeks:"5 weeks",from:"09-28",to:"10-31",d:"The brief is out. Analyse it, research it and work up your best idea.",rows:[
  ["Your project",[{t:"The brief",d:"This year's SEC brief, marks and rules",u:"junior-project-jc.html#jbrief",e:"🏁"},{t:"Project steps",d:"A checklist from start to finish",u:"junior-project-jc.html#jsteps",e:"✅"},{t:"Examples",d:"Example folios and resources",u:"junior-project-jc.html#jex",e:"🖼️"}]],
  ["Help while you design",[nDes,{t:"Materials notes",d:"Choose a material and give your reasons",u:"junior-materials.html",e:"🪵"},{t:"Onshape guide",d:"Model your idea before you make it",u:"junior-onshape.html",e:"📐"}]],
  ["Play",[dlab,views]]]},
 {id:"build",t:"Project: build and test",e:"🛠️",when:"Winter and spring",weeks:"Until the end of April",from:"11-01",to:"04-30",d:"Make it, test it, improve it, and keep your folio up to date as you go. Mocks are in February.",rows:[
  ["Your project",[{t:"Project steps",d:"Check what is done and what is next",u:"junior-project-jc.html#jsteps",e:"✅"},{t:"Notes and guides",d:"Help with each part of the folio and the artefact",u:"junior-project-jc.html#jguides",e:"📝"},{t:"Onshape drawings",d:"Assemblies, drawings and exploded views",u:"junior-onshape.html#odr",e:"📐"}]],
  ["Get ready for the mocks",[{t:"Mock papers",d:"Practice papers and solutions",u:"#mocks",e:"⏱️"},{t:"Exam practice",d:"Exam-style questions with marking",u:"junior-exam.html#practice",e:"🎓"}]],
  ["Play",[safety,{t:"Materials lab",d:"Pick the material, mystery tests, top trumps",u:"junior-materials-lab.html",e:"🔬"},{t:"Ornament maker",d:"Try out a motor, a gearbox and a cam together",u:"junior-mechanisms-lab.html#maker",e:"⚙️"}]]]},
 {id:"exam",t:"Exam revision",e:"🎓",when:"Summer",weeks:"May and June",from:"05-01",to:"06-30",d:"Get ready for the 90-minute written exam, worth 30%.",rows:[
  ["Practise",[{t:"Past papers",d:"Do a full paper, then mark it with the scheme",u:"#papers",e:"📄"},{t:"Learning outcomes",d:"Tick off what you can do; revise the rest",u:"#outcomes",e:"✅"},{t:"What comes up",d:"Topics from the 2022 to 2026 papers",u:"junior-exam.html#exam",e:"📊"},{t:"Exam practice",d:"Exam-style questions, wiring and sketches",u:"junior-exam.html#practice",e:"🎓"},{t:"Timed mock",d:"A full mock exam against the clock",u:"junior-exam.html#mock",e:"⏱️"},{t:"Past papers",d:"State exam papers and marking schemes",u:"#papers",e:"📄"},{t:"Mock papers",d:"Practice papers and solutions",u:"#mocks",e:"📝"},{t:"Practice quiz",d:"Questions on every strand, with explanations",u:"#practice",e:"❓"}]],
  ["Play",[{t:"All key terms",d:"Every word you need for the exam",u:"junior-keyterms.html?topic=all&year=3",e:"🃏"},{t:"Structures lab",d:"Forces, bridges, beams and stability",u:"junior-structures-lab.html",e:"🏗️"},logic]]]}
]};

/* Shown under every year */
window.JC_ANYTIME=[
 {t:"Class battle",d:"Join the live class quiz with the PIN on the board",u:"battle.html",e:"⚔️"},
 {t:"Practice quiz",d:"Questions on every strand",u:"#practice",e:"❓"},
 {t:"Key terms",d:"Every word, with definitions",u:"#terms",e:"📖"},
 {t:"Notes",d:"Short notes on the three strands",u:"#jnotes",e:"📝"},
 {t:"Topic pages",d:"Notes, worked examples and a quiz for each topic",u:"#ctopics",e:"🗂️"},
 {t:"Past papers",d:"Exam papers and marking schemes",u:"#papers",e:"📄"},
 {t:"CBA planners",d:"Plan CBA 1 and CBA 2 step by step",u:"#jproj",e:"🧾"},
 {t:"Year plan",d:"What your class covers and when",u:"#jplan",e:"🗓️"},
 {t:"Learning outcomes",d:"Tick the ones you can do",u:"#outcomes",e:"✅"},
 {t:"Workbooks",d:"All three class workbooks (PDF)",u:"#workbooks",e:"📒"},
 {t:"Resources and printables",d:"Formula sheet, symbols, grid paper",u:"resources.html",e:"📚"},
 {t:"My account and tasks",d:"Sign in to save your progress",u:"account.html",e:"👤"},
 {t:"How you are assessed",d:"The project, the exam and the CBAs",u:"#assess",e:"⚖️"},
 {t:"The course",d:"The three strands and four skills",u:"#course",e:"🧭"}];
window.JC_GAMES=[{t:"Key terms games",u:"junior-keyterms.html?topic=all",e:"🃏"},circuit,resist,views,dlab,safety,
 {t:"Structures lab",d:"Forces, bridges, beams and stability",u:"junior-structures-lab.html",e:"🏗️"},
 {t:"Materials lab",d:"Properties, mystery tests, top trumps",u:"junior-materials-lab.html",e:"🔬"},mech("Motion, levers, gears, cams, pulleys and calculations"),logic];
})();
