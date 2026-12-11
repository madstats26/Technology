/* Materials lab data. Ratings are 1 (low) to 5 (high), pitched at Junior Cycle level for comparing materials.
   d = density (5 = heaviest), c = cost (5 = dearest), s = sustainability (5 = best), cr = corrosion/rot resistance,
   th = thermal conductivity, el = electrical conductivity, mag = magnetic, fl = floats in water */
var MAT_GROUPS = {hw:"Hardwood", sw:"Softwood", mb:"Manufactured board", fe:"Ferrous metal", nf:"Non-ferrous metal", tp:"Thermoplastic", ts:"Thermosetting plastic"};
var MATS = [
 {n:"Oak", g:"hw", st:4, h:4, t:4, d:3, cr:4, th:1, el:1, c:4, s:4, fl:1, sw:"repeating-linear-gradient(100deg,#b07a3c 0 6px,#a06a2e 6px 9px,#c28a48 9px 16px)", u:"Quality furniture, flooring, boat building"},
 {n:"Beech", g:"hw", st:4, h:4, t:4, d:3, cr:2, th:1, el:1, c:3, s:4, fl:1, sw:"repeating-linear-gradient(95deg,#e0b98a 0 5px,#d4aa78 5px 7px,#e8c497 7px 13px)", u:"Toys, kitchen utensils, chair frames"},
 {n:"Ash", g:"hw", st:4, h:3, t:5, d:3, cr:2, th:1, el:1, c:3, s:4, fl:1, sw:"repeating-linear-gradient(98deg,#e9d3ab 0 5px,#d7bc8f 5px 8px,#efdcb8 8px 15px)", u:"Hurleys, tool handles, sports equipment"},
 {n:"Pine", g:"sw", st:2, h:2, t:3, d:2, cr:2, th:1, el:1, c:1, s:4, fl:1, sw:"repeating-linear-gradient(92deg,#f0d49a 0 7px,#d9b26a 7px 9px,#f3dca8 9px 18px)", u:"Building timber, cheap furniture, shelving"},
 {n:"Spruce", g:"sw", st:2, h:2, t:2, d:2, cr:2, th:1, el:1, c:1, s:4, fl:1, sw:"repeating-linear-gradient(92deg,#f4e4c1 0 8px,#e3cd9c 8px 10px,#f7ead0 10px 18px)", u:"Roof trusses, musical instrument soundboards"},
 {n:"Cedar", g:"sw", st:2, h:2, t:2, d:1, cr:5, th:1, el:1, c:3, s:4, fl:1, sw:"repeating-linear-gradient(95deg,#b85d36 0 6px,#a04f2c 6px 8px,#c96b42 8px 15px)", u:"Garden sheds, outdoor cladding and furniture"},
 {n:"Plywood", g:"mb", st:3, h:2, t:4, d:2, cr:2, th:1, el:1, c:2, s:3, fl:1, sw:"repeating-linear-gradient(180deg,#e2c08a 0 6px,#b98d52 6px 7px)", u:"Boat building, furniture, shelving, laser cutting"},
 {n:"MDF", g:"mb", st:2, h:2, t:1, d:3, cr:1, th:1, el:1, c:1, s:2, fl:1, sw:"linear-gradient(#a9845a,#9a7650)", u:"Flat-pack furniture, laser-cut parts, painted panels"},
 {n:"Chipboard", g:"mb", st:1, h:2, t:1, d:3, cr:1, th:1, el:1, c:1, s:3, fl:1, sw:"radial-gradient(circle at 20% 30%,#caa56d 2px,transparent 3px),radial-gradient(circle at 70% 60%,#a77d47 2px,transparent 3px),#bf9862", u:"Kitchen units and worktops (with a laminate on top), flooring"},
 {n:"Mild steel", g:"fe", st:5, h:4, t:5, d:5, cr:1, th:4, el:4, c:2, s:3, mag:1, sw:"linear-gradient(160deg,#9ea5ad,#6f777f 50%,#a8afb6)", u:"Car bodies, nails, brackets, building frames"},
 {n:"Stainless steel", g:"fe", st:5, h:5, t:5, d:5, cr:5, th:3, el:3, c:4, s:3, sw:"linear-gradient(160deg,#eef1f4,#b9c0c7 50%,#f6f8fa)", u:"Cutlery, sinks, kettles, medical tools"},
 {n:"Cast iron", g:"fe", st:4, h:4, t:1, d:5, cr:2, th:4, el:4, c:2, s:3, mag:1, sw:"linear-gradient(160deg,#4d5358,#2c3135 60%,#555c61)", u:"Frying pans, engine blocks, vices, manhole covers"},
 {n:"Aluminium", g:"nf", st:3, h:2, t:4, d:1, cr:4, th:5, el:5, c:3, s:4, sw:"linear-gradient(160deg,#e3e7eb,#c2c9cf 50%,#eef1f3)", u:"Drinks cans, window frames, bike frames"},
 {n:"Copper", g:"nf", st:3, h:2, t:4, d:5, cr:4, th:5, el:5, c:4, s:4, sw:"linear-gradient(160deg,#e59a6a,#b8632f 50%,#efab7f)", u:"Electrical wire, water pipes, saucepan bases"},
 {n:"Brass", g:"nf", st:3, h:3, t:3, d:5, cr:4, th:4, el:4, c:4, s:4, sw:"linear-gradient(160deg,#f1d77a,#c9a227 50%,#f5e08f)", u:"Door handles, musical instruments, plumbing fittings"},
 {n:"Acrylic", g:"tp", st:3, h:3, t:1, d:2, cr:5, th:1, el:1, c:2, s:2, tr:1, sw:"linear-gradient(135deg,rgba(160,210,255,.55),rgba(220,240,255,.9))", u:"Signs, shop displays, laser-cut projects, lamp shades"},
 {n:"HIPS", g:"tp", st:2, h:2, t:4, d:2, cr:5, th:1, el:1, c:1, s:2, sw:"linear-gradient(#fbfbfb,#ececec)", u:"Vacuum-formed packaging and trays, toys"},
 {n:"Polypropylene", g:"tp", st:2, h:2, t:5, d:1, cr:5, th:1, el:1, c:1, s:2, fl:1, sw:"linear-gradient(#5ec0e8,#3aa3d0)", u:"Lunch boxes, chairs, living hinges"},
 {n:"PVC", g:"tp", st:3, h:3, t:3, d:2, cr:5, th:1, el:1, c:1, s:1, sw:"linear-gradient(#9aa3ab,#7f8890)", u:"Drain pipes, window frames, cable insulation"},
 {n:"Melamine", g:"ts", st:3, h:5, t:1, d:3, cr:5, th:1, el:1, c:2, s:1, sw:"linear-gradient(#f7f4ee,#e9e3d6)", u:"Kitchen worktop surfaces, plates and bowls"},
 {n:"Epoxy resin", g:"ts", st:4, h:4, t:2, d:2, cr:5, th:1, el:1, c:4, s:1, sw:"linear-gradient(135deg,rgba(240,210,120,.7),rgba(250,235,180,.9))", u:"Strong two-part glue, coatings, fibreglass boat hulls"},
 {n:"Urea formaldehyde", g:"ts", st:3, h:4, t:1, d:3, cr:5, th:1, el:1, c:2, s:1, sw:"linear-gradient(#ffffff,#f0f0f0)", u:"Electrical plugs, sockets and switches"}
];
/* properties with definitions (the key terms file has most of them; extras here) */
var PROP_EXTRA = {
 "Insulator":"A material that does not let heat or electricity pass through it easily, such as plastic or wood.",
 "Recyclability":"How easily a material can be broken down and made into something new. Metals and many thermoplastics recycle well.",
 "Cost":"How much a material costs to buy and process. Hardwoods and copper cost more than pine and mild steel.",
 "Aesthetics":"How a material looks and feels: its colour, grain, shine and texture."
};
var PROP_LIST = ["Hardness","Toughness","Brittleness","Strength","Tensile strength","Compressive strength","Elasticity","Plasticity","Ductility","Malleability","Stiffness","Density","Durability","Corrosion resistance","Fusibility","Thermal conductivity","Electrical conductivity","Insulator","Recyclability","Sustainability","Cost","Aesthetics"];
var PROP_EXAMPLE = {"Hardness":"Steel is hard: a nail can't scratch it. Pine is soft and dents easily.","Toughness":"Ash is tough, so hurleys don't shatter when they hit each other.","Brittleness":"Acrylic and glass are brittle: they snap or shatter instead of bending.","Strength":"Steel cables hold up bridges.","Tensile strength":"A climbing rope must not snap when pulled.","Compressive strength":"Concrete and cast iron hold heavy loads pressing down on them.","Elasticity":"A rubber band or a spring goes back to its shape.","Plasticity":"Plasticine stays in its new shape after you squash it.","Ductility":"Copper is drawn out into thin electrical wire.","Malleability":"Copper and aluminium can be hammered into bowls without cracking.","Stiffness":"A steel ruler hardly bends; a plastic one bends easily.","Density":"A steel block is much heavier than the same size of pine.","Durability":"Cedar lasts for years outdoors without rotting.","Corrosion resistance":"Stainless steel cutlery doesn't rust in the dishwasher.","Fusibility":"Solder melts easily so it can join electronic parts.","Thermal conductivity":"A copper saucepan base spreads the heat quickly.","Electrical conductivity":"Copper wire carries current to your devices.","Insulator":"The plastic on a cable stops you getting a shock.","Recyclability":"An aluminium can can be recycled again and again.","Sustainability":"Wood from managed forests (FSC) is replanted.","Cost":"Pine is cheap; oak costs much more.","Aesthetics":"Oak's grain looks attractive on furniture."};
/* scenarios for "pick the material": options (material names), the right one, reasons (first is the right one) */
var MAT_JOBS = [
 {j:"A kettle handle", o:["Urea formaldehyde","Acrylic","Copper","Pine"], a:"Urea formaldehyde", r:["It won't soften when hot and doesn't conduct heat to your hand","It is see-through, so you can check the water","It is a good conductor of heat"]},
 {j:"An outdoor bird box", o:["Cedar","MDF","Chipboard","Mild steel"], a:"Cedar", r:["It resists rot outdoors without needing much treatment","It is the cheapest material","It is magnetic"]},
 {j:"A laser-cut shade for an LED lamp", o:["Acrylic","Oak","Cast iron","Copper"], a:"Acrylic", r:["It cuts cleanly on the laser cutter and lets light through","It is very tough and won't crack","It conducts electricity"]},
 {j:"Wire inside a phone charger cable", o:["Copper","PVC","Melamine","Beech"], a:"Copper", r:["It is an excellent electrical conductor and is ductile, so it can be drawn into wire","It is cheap and floats","It is a good insulator"]},
 {j:"A hurley", o:["Ash","Acrylic","Chipboard","Cast iron"], a:"Ash", r:["It is tough and flexible, so it absorbs hard knocks without breaking","It is the hardest material there is","It is transparent"]},
 {j:"The base of a saucepan", o:["Copper","Acrylic","Oak","PVC"], a:"Copper", r:["It is an excellent conductor of heat, so it spreads the heat evenly","It is a good insulator","It is light and floats"]},
 {j:"A kitchen worktop surface", o:["Melamine","Pine","HIPS","Copper"], a:"Melamine", r:["It is hard, scratch resistant and wipes clean","It is soft and easy to dent","It conducts electricity"]},
 {j:"A drinks can", o:["Aluminium","Cast iron","Oak","Melamine"], a:"Aluminium", r:["It is light, doesn't rust and is easy to recycle","It is very heavy and strong","It can't be recycled"]},
 {j:"A garden gate hinge", o:["Mild steel","Acrylic","MDF","HIPS"], a:"Mild steel", r:["It is strong, tough and cheap. Paint or galvanise it to stop rust","It never rusts","It is the lightest material"]},
 {j:"A lunch box with a clip-on lid", o:["Polypropylene","Acrylic","Cast iron","MDF"], a:"Polypropylene", r:["It is tough, food safe and flexible enough for a hinge that won't snap","It is brittle so it snaps shut","It is magnetic"]},
 {j:"A drain pipe", o:["PVC","Pine","Mild steel","Chipboard"], a:"PVC", r:["It is rigid, waterproof and doesn't rot or rust","It soaks up water","It is the strongest material"]},
 {j:"A set of cutlery", o:["Stainless steel","Mild steel","Pine","HIPS"], a:"Stainless steel", r:["It is strong, hard and doesn't rust in water","It is cheap and rusts","It melts easily"]},
 {j:"A vacuum-formed packaging tray", o:["HIPS","Melamine","Oak","Brass"], a:"HIPS", r:["It softens when heated and is cheap","It never softens","It is a good electrical conductor"]},
 {j:"A cheap, painted flat-pack bookshelf", o:["MDF","Oak","Copper","Acrylic"], a:"MDF", r:["It is cheap, flat and smooth, and paints well","It is the strongest wood for outdoors","It is see-through"]},
 {j:"A front door handle", o:["Brass","Chipboard","HIPS","Pine"], a:"Brass", r:["It looks good, wears well and resists corrosion","It is the cheapest material","It is soft and dents easily"]},
 {j:"The body of a workshop vice", o:["Cast iron","Acrylic","Polypropylene","Spruce"], a:"Cast iron", r:["It is strong in compression, heavy and absorbs vibration","It is light and flexible","It is transparent"]},
 {j:"Building blocks for a toddler", o:["Beech","Acrylic","Cast iron","MDF"], a:"Beech", r:["It is hard, smooth and doesn't splinter, so it is safe","It is brittle","It is magnetic"]},
 {j:"Glue to stick metal to wood", o:["Epoxy resin","Polypropylene","Copper","Pine"], a:"Epoxy resin", r:["It sets hard and bonds very strongly to many materials","It softens every time it gets warm","It conducts electricity"]}
];
