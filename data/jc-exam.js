/* Junior Cycle Applied Technology exam practice (junior-exam.html).
   All questions here are original practice questions written in the style of the SEC papers.
   "like" points to the past paper question that tests the same skill. The real papers and
   marking schemes are on the SEC website: https://www.examinations.ie/exammaterialarchive/ */

var EXAM_YEARS=[2022,2023,2024,2025,2026];

/* What comes up: topic, years it appeared, tip. My own analysis of the 2022 to 2026 papers. */
var EXAM_TOPICS=[
 ["Draw the wires to complete a circuit",[2022,2023,2024,2025,2026],"Battery, switch and motor, a DPDT reversing circuit, or LEDs and solar cells in parallel. Practise in Wire it up."],
 ["Development (flat pattern) of a bent part",[2022,2023,2024,2025,2026],"Marks go for the outline, every bend line, and holes or slots in the right place."],
 ["Worm and wheel",[2022,2023,2024,2025,2026],"Name it, give reasons (big speed reduction, high torque, 90°, self-locking), and work out the speed."],
 ["Mechanism calculations",[2022,2023,2024,2025,2026],"Gear speeds, VR, rack and lead screw distances, time to move. Show every step: there's a mark for a reasonable attempt."],
 ["Bending acrylic on the strip heater",[2022,2023,2024,2025,2026],"Name the machine (strip heater or line bender) and give the steps in order."],
 ["Describe how to make a part, with sketches",[2022,2023,2024,2025,2026],"Mark out, cut, drill, finish. Name the actual tools and machines."],
 ["Views and sketching: elevation, plan, 3D, shading",[2022,2023,2024,2025,2026],"Look in the direction of the arrow. Keep it in proportion."],
 ["Safety precautions for a machine or tool",[2022,2023,2024,2025,2026],"Be specific to that machine. 'Be careful' gets nothing."],
 ["Letters stand for (LED, PCB, MDF, LDR, RC, PTM)",[2022,2023,2024,2025,2026],"Easy marks every year. Learn them all."],
 ["3D printing and other CAM",[2022,2023,2024,2025,2026],"Additive manufacturing, why it suits complex parts, and which plastic."],
 ["Technology and society: robots, inventions, assistive technology",[2022,2023,2024,2025,2026],"Give a clear point and explain it. Names like Henry Ford come up."],
 ["Woods: hardwoods, softwoods, deciduous or evergreen, and why",[2022,2023,2024,2025,2026],"Name a real hardwood (oak, beech, ash) and give a property, not just 'it's strong'."],
 ["Logic gates: name the gates and complete a truth table",[2022,2024,2025,2026],"Read the logic levels carefully. A NOT gate usually goes with a limit switch or a sensor."],
 ["Lock nut (nyloc nut)",[2023,2024,2025,2026],"It stops the nut working loose, even when parts move."],
 ["Thermoplastics: explain the term, name one",[2023,2024,2025,2026],"Softens when heated and can be reshaped again and again."],
 ["Rack and pinion",[2022,2024,2025,2026],"Rotary motion to linear motion. Distance = teeth × pitch."],
 ["Structures: forces, triangles, shell structures",[2022,2023,2025,2026],"Beam = bending, column = compression, cable = tension."],
 ["Electronic components: names, symbols, positions on a PCB",[2022,2024,2025,2026],"Battery snap, switch, motor, LED, resistor, variable resistor, thermistor."],
 ["Energy conversions and solar cells",[2022,2024,2025,2026],"From what, to what: light to electrical, electrical to kinetic, chemical to light."],
 ["Manufactured boards",[2023,2024,2025,2026],"MDF and plywood. Chipboard got no marks for a toy panel in 2023."],
 ["Preparing wood for a finish",[2023,2025,2026],"Sand along the grain, then remove the dust."],
 ["Torque",[2023,2024,2025],"Torque is a turning force."],
 ["Types of motion",[2022,2025,2026],"Rotary, linear, oscillating, reciprocating."],
 ["Sensors: thermistor and LDR",[2022,2025,2026],"Thermistor senses temperature, LDR senses light."],
 ["Vacuum forming",[2022,2024,2025],"HIPS sheet, a former with tapered sides, and the order of the steps."],
 ["Centre of gravity and stability",[2024,2025],"A low centre of gravity and a wide base stop things tipping."],
 ["Resistor colour code",[2026],"New in 2026. Band 1, band 2, then the number of zeros."]
];

/* Grade descriptors used in Junior Cycle */
var JC_GRADES=[[90,"Distinction"],[75,"Higher Merit"],[55,"Merit"],[40,"Achieved"],[20,"Partially Achieved"],[0,"Not Graded"]];

/* Question bank.
   Part types:
   tick  {rows:[[label, correct column index]], cols:[...]}  1 mark per row
   mcq   {o:[options], a:index, m}
   num   {a:number, unit, tol, m, work}
   acr   {a:[words]}  1 mark per word
   order {steps:[in the correct order]}  first step is given, 1 mark per other step
   gates {g:{A:"AND",...}}  1 mark per gate
   truth {gate:"AND"|"OR", given:row index}  1 mark per row filled
   self  {m, pts:[points], rule}  student marks against the scheme
   Optional: fig (a drawing key for the page), like ("2024 Q2"), why (short note shown after) */
var EXAM_QS=[
{id:"solar",t:"Solar plant waterer",topics:["Energy","Materials","Mechanisms and calculations"],like:"2024 Q2, 2026 Q1",
 ctx:"A student designs a solar-powered plant waterer. A solar cell charges a battery. When two probes detect that the soil is dry, a small 12 V pump moves water from a tank to the plant.",
 parts:[
 {type:"tick",q:"Show if each statement is true or false.",cols:["True","False"],rows:[["A solar cell converts light energy into electrical energy",0],["Brass is a ferrous metal",1],["Acrylic is a thermoplastic",0],["A thermosetting plastic can be reshaped many times by heating",1]]},
 {type:"self",q:"Name a suitable metal for the probes and give a reason for your choice.",m:2,pts:["Metal: stainless steel, brass or copper (1 mark)","Reason: it does not rust, or it conducts electricity (1 mark)"],rule:"1 mark for the metal, 1 mark for the reason."},
 {type:"num",q:"The pump moves 6 litres of water per minute. How many litres will it pump in 15 minutes?",a:90,unit:"litres",m:2,work:"6 litres × 15 minutes = 90 litres"},
 {type:"num",q:"The pump runs on 12 V and uses 6 W of power. Calculate the current. (Power = Voltage × Current)",a:0.5,unit:"A",m:2,work:"Current = Power ÷ Voltage = 6 ÷ 12 = 0.5 A"},
 {type:"mcq",q:"Name an energy conversion taking place in the pump's motor.",o:["Electrical to kinetic","Kinetic to electrical","Light to electrical","Chemical to light"],a:0,m:2},
 {type:"self",q:"The water tank is made from a thermoplastic. Explain the term thermoplastic.",m:2,pts:["Softens when it is heated and can be shaped (1 mark)","Can be reheated and reshaped many times (1 mark)"],rule:"Two points, 1 mark each."},
 {type:"self",q:"Give one advantage of using solar power for this product.",m:2,pts:["Renewable or free energy","No mains supply needed in a garden","No pollution while it runs","Lower running cost"],rule:"Any one point, clearly explained: 2 marks."}]},

{id:"blind",t:"Automatic window blind",topics:["Mechanisms and calculations","Electronics and control"],like:"2022 Q2(e), 2023 Q2(c), 2024 Q1(c)",fig:"blind",
 ctx:"A motor drives a worm and wheel. A pinion on the wheel's shaft moves a rack, which slides the blind open and closed. A limit switch at each end stops the motor.",
 parts:[
 {type:"mcq",q:"Through what angle does a worm and wheel transmit motion?",o:["90°","45°","180°","0° (straight through)"],a:0,m:1},
 {type:"num",q:"The motor turns at 2400 RPM and the worm wheel has 40 teeth. Calculate the speed of the worm wheel.",a:60,unit:"RPM",m:2,work:"One turn of a single-start worm moves the wheel one tooth: 2400 ÷ 40 = 60 RPM"},
 {type:"self",q:"Give two reasons for choosing a worm and wheel for the blind.",m:2,pts:["Large speed reduction","High torque (turning force)","Self-locking: the blind can't slip back","Turns the motion through 90°","Compact"],rule:"Any two, 1 mark each."},
 {type:"num",q:"The pinion has 12 teeth and the teeth on the rack are 4 mm apart. How far does the rack move for one turn of the pinion?",a:48,unit:"mm",m:2,work:"12 teeth × 4 mm = 48 mm"},
 {type:"num",q:"The pinion turns at 15 RPM. Calculate the speed of the rack in millimetres per second.",a:12,unit:"mm/s",m:2,work:"48 mm × 15 = 720 mm per minute. 720 ÷ 60 = 12 mm/s"},
 {type:"self",q:"Explain why limit switches are needed.",m:2,pts:["To stop the motor when the blind is fully open or fully closed","So the mechanism doesn't jam, overrun or strain the motor"],rule:"A clear explanation: 2 marks."},
 {type:"mcq",q:"What type of motion does the rack have?",o:["Linear","Rotary","Oscillating","Reciprocating"],a:0,m:1}]},

{id:"night",t:"Night light for a child's bedroom",topics:["Electronics and control","Energy"],like:"2025 Q2(d), 2026 Q1(d)",
 ctx:"A night light switches on two LEDs automatically when the room gets dark. It is powered by a battery and uses an LDR to sense the light.",
 parts:[
 {type:"acr",q:"What do the letters LDR stand for?",a:["Light","Dependent","Resistor"]},
 {type:"mcq",q:"What happens to the resistance of an LDR when it gets dark?",o:["It increases","It decreases","It stays the same","It drops to zero"],a:0,m:1},
 {type:"mcq",q:"Which leg of an LED is the anode (positive)?",o:["The longer leg","The shorter leg","The leg beside the flat edge"],a:0,m:1},
 {type:"self",q:"Explain why a resistor is connected in series with each LED.",m:2,pts:["To limit (reduce) the current","So the LED doesn't blow or burn out"],rule:"A clear explanation: 2 marks."},
 {type:"num",q:"A resistor has the bands red, violet, brown. What is its value in ohms?",fig:"res:270",a:270,unit:"Ω",m:2,work:"Red = 2, violet = 7, brown = 1 zero: 27 then one 0 = 270 Ω"},
 {type:"mcq",q:"Which colours are on a 4,700 Ω (4.7 kΩ) resistor?",o:["Yellow, violet, red","Yellow, violet, orange","Violet, yellow, red","Yellow, green, red"],a:0,m:2,why:"4 = yellow, 7 = violet, then 2 zeros = red."},
 {type:"mcq",q:"The two LEDs are connected in parallel. If one LED blows, what happens to the other?",o:["It stays lit","It goes out too","It gets much dimmer","The battery is short-circuited"],a:0,m:1},
 {type:"mcq",q:"Name the energy conversion when the battery lights the LEDs.",o:["Chemical to light","Light to electrical","Electrical to chemical","Kinetic to light"],a:0,m:2},
 {type:"self",q:"Name two other devices that use a light sensor.",m:2,pts:["Street light","Outdoor security light","Solar garden light","Phone screen auto-brightness","Camera"],rule:"Any two, 1 mark each."}]},

{id:"vent",t:"Automatic greenhouse vent",topics:["Logic gates","Electronics and control"],like:"2022 Q2(b), 2024 Q4(b), 2026 Q2(d)",fig:"logic3",
 ctx:"A motor opens a greenhouse vent. The motor should run when the master switch is ON (1) and the temperature sensor detects HOT (1). It must stop when the vent presses the 'fully open' microswitch (pressed = 1).",
 parts:[
 {type:"gates",q:"Name the logic gates A, B and C needed to make this system work.",g:{A:"AND",B:"NOT",C:"AND"},why:"A: master AND hot. B: NOT microswitch (gives 1 until it's pressed). C: A AND B runs the motor."},
 {type:"truth",q:"Complete the truth table for an AND gate.",gate:"AND",given:1},
 {type:"mcq",q:"Which component senses temperature?",o:["Thermistor","LDR","Potentiometer","Diode"],a:0,m:1},
 {type:"tick",q:"Tick whether each component is an input or an output.",cols:["Input","Output"],rows:[["Thermistor",0],["Motor",1],["Microswitch",0],["Buzzer",1]]},
 {type:"self",q:"Name two appliances in the home that have temperature control.",m:2,pts:["Fridge or freezer","Oven","Central heating thermostat","Electric kettle","Iron","Washing machine"],rule:"Any two, 1 mark each."},
 {type:"self",q:"Give one reason why ventilation is needed in a greenhouse.",m:2,pts:["To control the temperature (stop it overheating)","To control humidity","To prevent mould and disease","To circulate fresh air"],rule:"Any one, explained: 2 marks."}]},

{id:"stand",t:"Acrylic phone stand",topics:["Processes and making","Materials"],like:"2023 Q2(d), 2024 Q2(a), 2025 Q1(f), 2026 Q4(c)",
 ctx:"A phone stand is cut from a strip of 3 mm acrylic and bent in two places.",
 parts:[
 {type:"mcq",q:"Name the machine used to bend the acrylic.",o:["Strip heater (line bender)","Vacuum former","Pillar drill","Disc sander"],a:0,m:1},
 {type:"order",q:"Put the steps for making one bend in the correct order.",steps:["Mark the bend line on the acrylic","Heat along the bend line on the strip heater, turning it over regularly","When it is soft, bend it over a former (jig) to the right angle","Hold it on the former until it cools and sets"]},
 {type:"order",q:"Put the steps for finishing the edges in the correct order.",steps:["File the edges flat and smooth (draw filing)","Rub the edges with wet and dry paper","Polish the edges with a cloth and acrylic polish"]},
 {type:"mcq",q:"The stand has a complex outline drawn in CAD. Which machine is best to cut it out?",o:["Laser cutter","Tenon saw","Hacksaw","Pillar drill"],a:0,m:1},
 {type:"self",q:"Why should the protective film be left on the acrylic while marking out and cutting?",m:2,pts:["It stops the surface getting scratched","You can mark out on the film"],rule:"A clear reason: 2 marks."},
 {type:"self",q:"Name a CAD program you could use to design the stand.",m:1,pts:["Onshape","Tinkercad","2D Design","Fusion 360","SketchUp","Inkscape"],rule:"Any valid program: 1 mark."},
 {type:"self",q:"Name a suitable plastic for the stand and give a reason for your choice.",m:2,pts:["Acrylic (PMMA), HIPS or polycarbonate (1 mark)","Reason: easy to bend with heat, easy to cut and drill, attractive finish (1 mark)"],rule:"1 mark for the plastic, 1 for the reason. 'It's transparent' doesn't count if the question already says so."}]},

{id:"truck",t:"Wooden toy truck",topics:["Materials","Processes and making","Mechanisms and calculations"],like:"2023 Q1, 2024 Q1(g), 2025 Q1(b), 2026 Q2(b)",
 ctx:"A toy truck has a hardwood body, an MDF base and two gearbox motors with a 100:1 gearbox. It is finished with clear varnish.",
 parts:[
 {type:"tick",q:"Show which trees are deciduous and which are evergreen.",cols:["Deciduous","Evergreen"],rows:[["Oak",0],["Scots pine",1],["Ash",0],["Spruce",1]]},
 {type:"self",q:"Name a suitable hardwood for the body and give a reason for your choice.",m:2,pts:["Hardwood: oak, beech, ash, sapele or walnut (1 mark)","Reason: strong, hard-wearing, attractive grain, takes a good finish (1 mark)"],rule:"1 mark for the wood, 1 for the reason."},
 {type:"acr",q:"What do the letters MDF stand for?",a:["Medium","Density","Fibreboard"]},
 {type:"self",q:"Describe two steps to prepare the wood before varnishing.",m:2,pts:["Sand along the grain, going from coarse to fine glass paper","Remove the dust with a brush or a tack cloth"],rule:"Two steps, 1 mark each. Steel wool or a file on wood gets nothing."},
 {type:"mcq",q:"Why are the screw holes countersunk?",o:["So the screw head sits level with the surface","So the screw is easier to remove","So the wood doesn't split","So less glue is needed"],a:0,m:2},
 {type:"self",q:"Explain what a gear ratio of 100:1 means.",m:2,pts:["The motor turns 100 times for one turn of the output shaft","The wheels turn 100 times slower than the motor, with more torque"],rule:"A clear explanation: 2 marks."},
 {type:"mcq",q:"Why would a DC motor without a gearbox not suit the truck?",o:["It turns too fast and has too little torque","It turns too slowly","It only turns one way","It uses too little current"],a:0,m:2}]},

{id:"bridge",t:"Model footbridge",topics:["Structures"],like:"2022 Q2(d), 2023 Q2(a), 2026 Q3(c)",
 ctx:"A student builds a model suspension footbridge with a timber deck, two pillars, steel cables and triangulated side frames.",
 parts:[
 {type:"tick",q:"Name the main force acting in each part.",cols:["Tension","Compression","Bending","Torsion"],rows:[["The deck (beam)",2],["A pillar",1],["A suspension cable",0],["A screwdriver shaft as it turns a screw",3]]},
 {type:"self",q:"Why are the side frames made from triangles?",m:2,pts:["A triangle can't change shape, so the frame is rigid","It gives strength with less material (good strength-to-weight)"],rule:"A clear reason: 2 marks."},
 {type:"self",q:"Holes are drilled through the web of the deck beam. Give a reason for this.",m:2,pts:["Reduces the weight and material","Keeps most of the strength (better strength-to-weight ratio)"],rule:"A clear reason: 2 marks."},
 {type:"self",q:"Name two examples of shell structures.",m:2,pts:["Egg","Helmet","Car body","Drinks can","Plastic bottle","Dome"],rule:"Any two, 1 mark each."},
 {type:"mcq",q:"A model of the bridge keeps tipping over. What does this tell you about its centre of gravity?",o:["It is too high","It is too low","It is in the middle of the base","It is outside the model"],a:0,m:1},
 {type:"self",q:"Suggest two ways to make the model more stable.",m:2,pts:["Lower the centre of gravity, for example add weight at the base","Make the base wider"],rule:"Two ways, 1 mark each."},
 {type:"mcq",q:"What is a strut?",o:["A member in compression","A member in tension","A cable","A beam that bends"],a:0,m:1}]},

{id:"gears",t:"Gear trains and pulleys",topics:["Mechanisms and calculations"],like:"2023 Q3(c), 2025 Q1(c), 2026 Q3(a), 2026 Q4(b)",fig:"compound",
 ctx:"A compound gear train drives a slow turntable. A 12-tooth driver meshes with a 36-tooth gear. A 10-tooth gear on the same shaft meshes with a 40-tooth final gear.",
 parts:[
 {type:"num",q:"Calculate the velocity ratio (VR) of the gear train. VR = (driven ÷ driver) × (driven ÷ driver)",a:12,unit:"",m:2,work:"(36 ÷ 12) × (40 ÷ 10) = 3 × 4 = 12"},
 {type:"num",q:"The motor turns at 1200 RPM. Calculate the speed of the final gear.",a:100,unit:"RPM",m:2,work:"1200 ÷ 12 = 100 RPM"},
 {type:"mcq",q:"Compared with the motor, the final gear turns…",o:["slower, with more torque","faster, with more torque","slower, with less torque","at the same speed"],a:0,m:1},
 {type:"num",q:"A driver gear with 8 teeth turns at 15 RPM. To close a gripper, 10 teeth must pass. How many seconds does it take?",a:5,unit:"s",m:2,work:"8 teeth × 15 RPM = 120 teeth per minute = 2 teeth per second. 10 ÷ 2 = 5 s"},
 {type:"num",q:"A 25 mm driver pulley turns at 30 RPM and drives a 75 mm pulley. Calculate the speed of the driven pulley.",a:10,unit:"RPM",m:2,work:"30 × (25 ÷ 75) = 10 RPM"},
 {type:"self",q:"Give one advantage of a belt drive over a chain and sprocket.",m:2,pts:["Quieter","No lubrication needed","Cheaper and lighter","It slips if something jams (safer)"],rule:"Any one, 2 marks."},
 {type:"mcq",q:"What is torque?",o:["A turning force","A pulling force","A pushing force","A twisting of a beam"],a:0,m:1}]},

{id:"drawbridge",t:"Model drawbridge",topics:["Mechanisms and calculations","Electronics and control","Logic gates"],like:"2023 Q2(c), 2026 Q2(b), 2026 Q2(d)",
 ctx:"A lead screw raises a model drawbridge. Two PTM switches (one at each end) can sound a warning buzzer, and a lever microswitch stops the motor when the bridge is fully up.",
 parts:[
 {type:"num",q:"Each turn of the lead screw moves the nut 5 mm. The screw turns at 36 RPM. Calculate the speed of the nut in mm per second.",a:3,unit:"mm/s",m:2,work:"5 mm × 36 = 180 mm per minute. 180 ÷ 60 = 3 mm/s"},
 {type:"num",q:"Each turn takes 1.5 seconds. How long will it take to move the nut 60 mm?",a:18,unit:"s",m:2,work:"60 ÷ 5 = 12 turns. 12 × 1.5 = 18 s"},
 {type:"acr",q:"What do the letters PTM stand for?",a:["Push","To","Make"]},
 {type:"mcq",q:"The buzzer must sound if EITHER PTM switch is pressed. Which logic gate does this?",o:["OR","AND","NOT","NAND"],a:0,m:1},
 {type:"truth",q:"Complete the truth table for an OR gate.",gate:"OR",given:0},
 {type:"mcq",q:"The microswitch has three terminals: COM, NO and NC. To STOP the motor when the lever is pressed, connect the motor circuit to…",o:["COM and NC","COM and NO","NO and NC"],a:0,m:1,why:"NC (normally closed) is connected until the lever is pressed, then it opens and the motor stops."},
 {type:"self",q:"Bearings are fitted at each end of the lead screw. What is the function of a bearing?",m:1,pts:["Reduces friction so the screw turns freely and smoothly"],rule:"1 mark."}]},

{id:"robots",t:"Robots, inventions and society",topics:["Technology and society"],like:"2022 Q2(h), 2023 Q3(a), 2025 Q3, 2026 Q2(a)",
 ctx:"Technology has changed how things are made and how we live.",
 parts:[
 {type:"mcq",q:"Who popularised mass production using a moving assembly line?",o:["Henry Ford","Thomas Edison","James Watt","Elisha Otis"],a:0,m:1},
 {type:"mcq",q:"Which development first let inventors power machines without horses?",o:["The steam engine","The electric motor","The solar cell","The petrol engine"],a:0,m:2},
 {type:"self",q:"Give one benefit of mass production for the consumer and one for the producer.",m:4,pts:["Consumer: lower prices, consistent quality, wider choice (2 marks)","Producer: more products made, lower cost per item, higher profit (2 marks)"],rule:"2 marks for each."},
 {type:"self",q:"Give two reasons why robots suit dangerous jobs such as bomb disposal or a nuclear clean-up.",m:4,pts:["No risk to human life","They aren't affected by radiation, heat or fumes","They can work for long hours without breaks","They can reach small or awkward spaces"],rule:"Two reasons, 2 marks each."},
 {type:"self",q:"Explain the term autonomous vehicle and give one example.",m:4,pts:["A vehicle that drives itself, without a human driver (2 marks)","Example: self-driving car, Mars rover, warehouse robot, robot tractor (2 marks)"],rule:"2 marks each. A robot vacuum or lawnmower got no marks in 2023."},
 {type:"self",q:"Describe one technology that makes life easier for a person with reduced mobility.",m:2,pts:["Stair lift","Electric wheelchair","Voice-controlled appliances or smart speaker","Bed or bathroom hoist","Robotic exoskeleton"],rule:"Name it and say what it does: 2 marks. A plain wheelchair with no explanation got nothing in 2023."},
 {type:"self",q:"What is biomimicry? Give an example.",m:2,pts:["Copying designs from nature","Example: Velcro (burrs), the bullet train's nose (kingfisher beak), robot insects"],rule:"1 mark for the meaning, 1 for the example."}]},

{id:"cam",t:"Vacuum forming and 3D printing",topics:["Processes and making","Materials"],like:"2022 Q2(c), 2024 Q4(c), 2026 Q1(b)",
 ctx:"A buggy's body is vacuum formed and its wheel rims are 3D printed.",
 parts:[
 {type:"order",q:"Put the vacuum forming steps in the correct order.",steps:["Switch on the heater to warm up","Place the former on the platen and clamp the plastic sheet in place","Heat the plastic until it is soft and floppy","Raise the platen and switch on the vacuum pump","Let it cool, release the vacuum and remove the moulding"]},
 {type:"mcq",q:"Which plastic is most often used for vacuum forming in school?",o:["HIPS (high impact polystyrene)","Nylon","Melamine","Epoxy resin"],a:0,m:1},
 {type:"self",q:"Why do the sides of a vacuum-forming former slope slightly (taper)?",m:2,pts:["So the moulding can be pulled off the former easily"],rule:"A clear reason: 2 marks."},
 {type:"self",q:"3D printing is a form of additive manufacturing. Explain this term.",m:2,pts:["The part is built up by adding material layer by layer","Little material is wasted"],rule:"A clear explanation: 2 marks."},
 {type:"self",q:"Give two reasons for 3D printing the wheel rims.",m:2,pts:["Complex shapes are possible","Exact copies can be made","Designed in CAD (e.g. Onshape) and easy to change","Custom parts at low cost"],rule:"Any two, 1 mark each."},
 {type:"mcq",q:"Which of these is a subtractive process (it removes material)?",o:["Laser cutting","3D printing","Vacuum forming","Injection moulding"],a:0,m:1},
 {type:"self",q:"Name a suitable plastic for 3D printing.",m:1,pts:["PLA","ABS","PETG"],rule:"1 mark."}]},

{id:"workshop",t:"Workshop processes and safety",topics:["Safety","Processes and making","Materials"],like:"2023 Q3(c), 2024 Q1(g), 2025 Q1(d), 2026 Q3(c), 2026 Q4(b)",
 ctx:"An aluminium bracket is cut, drilled, threaded and finished. The wooden parts are spray lacquered.",
 parts:[
 {type:"self",q:"List two precautions to take when using the pillar drill.",m:4,pts:["Clamp the work in a machine vice","Wear safety goggles","Tie back long hair; no loose clothing or gloves","Remove the chuck key before switching on","Keep the guard down"],rule:"Two precautions specific to the drill, 2 marks each."},
 {type:"mcq",q:"Which hand tool should be used to cut an aluminium bar?",o:["Hacksaw","Tenon saw","Coping saw","Craft knife"],a:0,m:2},
 {type:"mcq",q:"Which tool cuts a thread inside a hole so it can take a machine screw?",o:["A tap","A die","A countersink bit","A reamer"],a:0,m:1},
 {type:"order",q:"Put the steps for threading a hole in the correct order.",steps:["Mark out and centre punch the hole","Clamp the work and drill a tapping-size hole (smaller than the screw)","Fit the tap in a tap wrench and start it square","Turn it forward, and back a little every turn to break off the swarf"]},
 {type:"order",q:"Put the steps for rounding and finishing the ends of the bracket in order.",steps:["Mark out the curve","File the corners to shape","Smooth with emery cloth","Polish (buff) to a smooth, safe finish"]},
 {type:"mcq",q:"Why should spray lacquer be used in a spray booth?",o:["The fumes are extracted and the spray is contained","It makes the lacquer dry slower","It is warmer in there","It uses less lacquer"],a:0,m:2},
 {type:"tick",q:"Tick whether each metal is ferrous or non-ferrous.",cols:["Ferrous","Non-ferrous"],rows:[["Mild steel",0],["Aluminium",1],["Copper",1],["Cast iron",0]]}]},

{id:"views",t:"Drawing and views",topics:["Graphics and drawing"],like:"2026 Q1(b)(iv), 2022 Q3(c), 2023 Q1(c)",
 ctx:"Questions on orthographic views, developments and sketching. Practise the drawings themselves in the Sketch questions tab.",
 parts:[
 {type:"tick",q:"Name each orthographic view.",cols:["Elevation","End view","Plan"],rows:[["The view from the front",0],["The view from the side",1],["The view from above",2]]},
 {type:"mcq",q:"On a development (flat pattern), how are bend lines usually shown?",o:["As a chain or dashed line","As a thick solid line","As a wavy line","They are left out"],a:0,m:1},
 {type:"mcq",q:"A development shows…",o:["The part flat, before it is bent or folded","The part from above","The part in 3D","The part's hidden details"],a:0,m:1},
 {type:"mcq",q:"When shading a 3D sketch, the surface facing the light should be…",o:["The lightest","The darkest","The same tone as the others","Left as an outline"],a:0,m:1},
 {type:"self",q:"Describe how to mark a line square across a piece of wood.",m:2,pts:["Hold the stock of a try square tight against the face edge","Draw along the blade with a sharp pencil or marking knife"],rule:"1 mark for each step."}]}
];
