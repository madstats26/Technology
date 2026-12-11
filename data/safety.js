/* Workshop safety content for junior-safety.html. Edit the text here; the page reads it. */

/* Kit them out: items and tasks. req = must wear, no = must NOT wear. */
var KIT_ITEMS=[
 ["goggles","Safety goggles","🥽"],["apron","Apron","🦺"],["hair","Tie long hair back","🎀"],
 ["leather","Heat-resistant gloves","🧤"],["nitrile","Disposable gloves","🧤"],["mask","Dust mask","😷"],["ears","Ear defenders","🎧"]
];
var KIT_TASKS=[
 {n:"Drilling acrylic on the pillar drill",req:["goggles","apron","hair"],no:["leather","nitrile"],tip:"Clamp the work and remove the chuck key. No gloves: they can be caught by the spinning chuck and drag your hand in."},
 {n:"Soldering a circuit",req:["goggles","apron","hair"],no:[],tip:"Use the fume extractor, keep the iron in its stand, and wash your hands afterwards."},
 {n:"Sanding wood on the disc sander",req:["goggles","apron","hair","mask"],no:["leather","nitrile"],tip:"Wood dust is harmful to breathe in. No gloves at a rotating machine."},
 {n:"Cutting a curve on the scroll saw",req:["goggles","apron","hair"],no:["leather","nitrile"],tip:"Use the hold-down foot and keep your fingers to the side of the blade."},
 {n:"Cutting acrylic on the laser cutter",req:[],no:[],tip:"The closed lid and the extraction protect you here. Your job: stay with it the whole time it cuts, and only cut approved materials."},
 {n:"Brushing varnish onto your project",req:["apron","nitrile"],no:[],tip:"Keep the room well ventilated. Disposable gloves keep the varnish off your skin."},
 {n:"Brazing at the brazing hearth",req:["goggles","apron","hair","leather"],no:["nitrile"],tip:"Move hot metal with tongs. Only heat-resistant gloves: disposable gloves would melt onto your hands."},
 {n:"Gluing acrylic with solvent cement",req:["goggles","apron","nitrile"],no:[],tip:"Open a window or use extraction and keep the lid on the cement between joints."},
 {n:"A long session on the noisy belt sander",req:["goggles","apron","hair","mask","ears"],no:["leather","nitrile"],tip:"Loud noise for a long time can damage your hearing. Ear defenders, a dust mask, and no gloves."}
];

/* Safety signs: [type, pictogram, meaning] */
var SIGN_TYPES={
 prohibition:{n:"Prohibition",d:"Red circle with a line through it. You must NOT do this."},
 mandatory:{n:"Mandatory",d:"Blue circle. You MUST do this."},
 warning:{n:"Warning",d:"Yellow triangle. Danger: be careful."},
 safe:{n:"Safe condition",d:"Green square. Shows where safety equipment and escape routes are."},
 fire:{n:"Fire equipment",d:"Red square. Shows where fire-fighting equipment is."}
};
var SIGNS=[
 ["mandatory","goggles","Wear eye protection"],["mandatory","ears","Wear ear protection"],["mandatory","gloves","Wear protective gloves"],
 ["mandatory","apron","Wear protective clothing (apron)"],["mandatory","mask","Wear a dust mask"],["mandatory","plug","Unplug before maintenance"],
 ["prohibition","drink","No eating or drinking"],["prohibition","phone","No mobile phones"],["prohibition","flame","No naked flames"],
 ["prohibition","hand","Do not touch"],["prohibition","person","No entry for unauthorised people"],
 ["warning","bolt","Danger: electricity"],["warning","hot","Hot surface"],["warning","laser","Laser beam"],
 ["warning","flam","Flammable material"],["warning","excl","General danger"],["warning","gears","Rotating parts: risk of entanglement"],
 ["safe","firstaid","First aid"],["safe","eyewash","Eye wash station"],["safe","exit","Emergency exit"],["safe","assembly","Assembly point"],
 ["fire","extinguisher","Fire extinguisher"],["fire","alarm","Fire alarm call point"],["fire","blanket","Fire blanket"]
];

/* Tools: [key, name, what it is used for, a job it is right for] */
var TOOLS=[
 ["tenon","Tenon saw","Straight cuts in wood, such as cutting joints","Cut straight across a piece of pine"],
 ["coping","Coping saw","Cutting curves in wood and plastic","Cut a curved shape out of 6 mm plywood"],
 ["hack","Hacksaw","Cutting metal and plastic bar or tube","Cut a length of aluminium tube"],
 ["junior","Junior hacksaw","Small cuts in metal and plastic","Cut a short piece off a thin metal rod"],
 ["square","Try square","Marking lines at 90° to an edge and checking right angles","Mark a line square across a piece of wood"],
 ["rule","Steel rule","Measuring and marking lengths in millimetres","Measure 150 mm along a sheet of acrylic"],
 ["gauge","Marking gauge","Marking a line parallel to the edge of a piece of wood","Mark a line 10 mm in from the edge, all along a board"],
 ["scriber","Scriber","Scratching marking-out lines onto metal and plastic","Mark a cutting line on a sheet of aluminium"],
 ["punch","Centre punch","Making a small dent so the drill bit starts in the right place","Stop the drill bit wandering when drilling steel"],
 ["ballpein","Ball pein hammer","Striking punches and shaping metal","Tap a centre punch to mark a hole"],
 ["claw","Claw hammer","Driving in and pulling out nails","Pull a bent nail out of a board"],
 ["gclamp","G-clamp","Holding work to the bench, or holding glued parts together","Hold two glued pieces of wood together while the glue sets"],
 ["file","Flat file","Smoothing and shaping the edges of metal and plastic","Smooth the rough sawn edge of an acrylic part"],
 ["chisel","Bevel-edged chisel","Removing waste wood and cutting joints","Remove the waste wood from a housing joint"],
 ["bradawl","Bradawl","Making a small starter hole in wood for a screw","Make a pilot hole in wood before driving a screw"],
 ["screwdriver","Screwdriver","Driving screws in and out","Fix a hinge to a box with screws"],
 ["pliers","Combination pliers","Gripping, holding and bending","Bend a piece of wire into a hook"],
 ["strippers","Wire strippers","Removing the plastic insulation from the end of a wire","Strip 5 mm of insulation off the end of a wire"],
 ["cutters","Side cutters","Cutting wire and trimming component legs","Trim the extra legs off a resistor after soldering"],
 ["iron","Soldering iron","Melting solder to join components to a circuit board","Join an LED to a circuit board"],
 ["gluegun","Hot glue gun","Quickly sticking card, wood, fabric and some plastics","Quickly stick a card model together"],
 ["knife","Craft knife","Cutting card, paper and thin plastic against a safety rule","Cut a straight line through mounting card"],
 ["mallet","Mallet","Striking a wood chisel","Hit the chisel when cutting out a joint"],
 ["snips","Tin snips","Cutting thin sheet metal","Cut a shape out of thin sheet metal"],
 ["drill","Twist drill bit","Drilling round holes in wood, metal and plastic","Drill a 5 mm hole in acrylic"],
 ["countersink","Countersink bit","Shaping the top of a hole so a screw head sits flush","Make a screw head sit level with the surface"],
 ["benchhook","Bench hook","Holding wood steady on the bench while sawing","Hold a piece of wood steady while you saw it"],
 ["calipers","Digital callipers","Measuring thickness and diameters accurately","Measure the diameter of a dowel to 0.1 mm"],
 ["helping","Helping hands","Holding a circuit board steady while you solder","Hold the circuit board still while soldering"]
];

/* Risk assessment builder. Each hazard: [hazard, best control, weak or wrong control, wrong control] */
var RISK=[
 {id:"drill",n:"Using the pillar drill",hz:[
  ["The work spinning round with the drill bit","Clamp the work in a machine vice or to the table","Hold the work tightly with your hand","Drill faster so it finishes sooner"],
  ["Hair, ties or sleeves caught in the chuck","Tie hair back, tuck in your tie, roll up your sleeves","Stand further back while drilling","Wear gloves"],
  ["Swarf or chips flying into your eyes","Wear safety goggles and keep the guard down","Blow the swarf away","Close your eyes while drilling"],
  ["The chuck key flying out","Remove the chuck key before switching on","Switch on slowly","Hold the chuck key while drilling"],
  ["Cuts from sharp swarf","Clear swarf with a brush when the drill has stopped","Wipe it away with your hand","Leave it on the table"]]},
 {id:"solder",n:"Soldering",hz:[
  ["Burns from the hot iron (about 350 °C)","Always put the iron back in its stand","Lay it on the bench between joints","Hold the iron near the tip for control"],
  ["Breathing in solder fumes","Use the fume extractor and lead-free solder","Lean in close to see the joint","Hold your breath"],
  ["Electric shock from a damaged cable","Check the cable and plug first; report any damage","Wrap tape around the damaged part yourself","Use it carefully anyway"],
  ["Hot solder splashing into your eyes","Wear safety goggles","Flick spare solder off the tip","Work as quickly as possible"]]},
 {id:"scroll",n:"Using the scroll saw",hz:[
  ["Fingers cut by the blade","Keep fingers to the side of the blade; use the hold-down foot","Guide the work with your fingertips right at the blade","Hold small pieces in your hand"],
  ["The blade snapping","Feed the work gently and don't force it","Push harder to cut faster","Twist the work to cut tight curves quickly"],
  ["Dust getting in your eyes","Wear safety goggles","Blow the dust away","Squint while cutting"],
  ["The work lifting and bouncing with the blade","Hold the work flat and set the hold-down foot just above it","Lift the work to see the line","Raise the foot as high as it goes"]]},
 {id:"glue",n:"Using the hot glue gun",hz:[
  ["Burns from hot glue or the nozzle","Hold the parts, not the glue; work on a heat-proof mat","Press the glue flat with your finger","Wipe the nozzle clean with your hand"],
  ["Fire if left switched on","Unplug it when you finish; never leave it on unattended","Leave it on for the next class","Turn it upside down when not in use"],
  ["The gun falling over","Always stand it on its stand","Lie it on its side","Balance it on the edge of the bench"],
  ["Tripping over the cable","Keep the cable tidy along the bench","Run the cable across the walkway","Stretch it to reach a far socket"]]},
 {id:"sander",n:"Using the disc sander",hz:[
  ["Fingers caught against the disc","Keep fingers well back; use a jig for small pieces","Hold small pieces with your fingertips","Press hard against the disc"],
  ["The work being thrown up by the disc","Only sand on the side moving down onto the table","Use the side moving up","Sand anywhere on the disc"],
  ["Breathing in wood dust","Turn on the dust extraction and wear a dust mask","Blow the dust away","Open the door"],
  ["Hair or clothes caught","Tie hair back, roll up sleeves, no gloves","Wear gloves","Stand side-on"],
  ["Fire from sparks","Never sand metal on the wood sander","Sand metal slowly","Sand metal and wood at the same time"]]},
 {id:"laser",n:"Using the laser cutter",hz:[
  ["Fire inside the machine","Stay with it the whole time it cuts; know how to stop it","Leave it to finish while you get the next sheet","Open the lid to blow out flames"],
  ["Harmful fumes","Extraction on; only cut approved materials, never PVC","Cut PVC on a low power setting","Leave the room while it cuts"],
  ["The laser beam damaging your eyes","Keep the lid closed; never bypass the lid switch","Wear sunglasses","Open the lid a little to watch"],
  ["Burns from hot cut parts","Wait a moment before lifting cut parts out","Grab the parts straight away","Lift the parts out while it is still cutting"]]},
 {id:"strip",n:"Bending acrylic on the strip heater",hz:[
  ["Burns from the hot element","Hold the acrylic by its ends, away from the element","Press the acrylic onto the element","Check it is hot by touching it"],
  ["Burns from hot plastic after bending","Use a bending jig and let it cool before handling","Bend it over your knee","Cool it in your hands"],
  ["Fumes if the plastic overheats","Don't overheat it; watch for bubbles and take it off","Heat it until it bubbles","Leave it on the heater and walk away"],
  ["Fire","Switch it off after use; never leave it unattended","Leave it on for the next person","Cover it with paper"]]},
 {id:"knife",n:"Cutting card with a craft knife",hz:[
  ["Cutting your fingers","Use a safety rule and keep fingers behind it","Hold the card flat with your fingers near the line","Cut freehand"],
  ["The blade slipping","Use a sharp blade on a cutting mat; make several light cuts","Press hard to cut in one go","Use a blunt blade so it's safer"],
  ["Cutting towards your body","Always cut away from your body","Cut towards you for more control","Hold the card against your chest"],
  ["Leaving the blade out","Slide the blade in when you're not cutting","Leave it out so it's ready","Put it in your pocket"]]}
];

/* Safety passport: [question, [options], index of correct option, why] */
var PASS=[
 {id:"general",n:"Workshop rules",e:"🏫",q:[
  ["Before you use any machine, you must…",["Have been shown how, and have the teacher's permission","Watch a friend use it first","Check nobody else wants it","Read the label on it"],0,"Never use a machine you haven't been trained on, or without permission."],
  ["Where should your school bag go?",["Hung up or stored out of the walkways","Beside your stool","On the bench","Just inside the door"],0,"Bags on the floor are a trip hazard."],
  ["If you cut yourself or see an accident, you should…",["Tell the teacher straight away","Wait until the end of class","Get a plaster from your bag","Keep working"],0,"Always report injuries and accidents immediately."],
  ["What is the emergency stop button for?",["Switching off the machines quickly in an emergency","Turning on the lights","Calling the office","Pausing one machine for a break"],0,"Know where the emergency stop buttons are before you start."],
  ["Which of these is NOT allowed in the workshop?",["Eating, drinking or running","Wearing an apron","Asking for help","Tidying your bench"],0,"Food, drink and running cause accidents."]]},
 {id:"hand",n:"Hand tools",e:"🔨",q:[
  ["When you use a craft knife you should cut…",["Away from your body, using a safety rule","Towards you for more control","Freehand, holding the card","In one hard cut"],0,"Cut away from yourself, against a safety rule, on a cutting mat."],
  ["How should you carry a sharp tool such as a chisel?",["Pointing down, by your side","Pointing up","In your pocket","Pointing forwards"],0,"Point sharp edges down so you can't stab anyone if you trip."],
  ["When chiselling, where should both your hands be?",["Behind the cutting edge","In front of the blade, holding the wood","One on the work, one on the blade","Anywhere comfortable"],0,"Clamp the work so both hands can stay behind the edge."],
  ["Before using a hammer, check that…",["The head is tight on the handle","It is the heaviest one","The handle is painted","Nobody is watching"],0,"A loose head can fly off."],
  ["Before sawing, the work should be…",["Held firmly in a vice or on a bench hook","Held on your knee","Held by a friend","Balanced on the edge of the bench"],0,"Secure work keeps both your hands safe."]]},
 {id:"drill",n:"Pillar drill",e:"🛠️",q:[
  ["What must you do before switching on the pillar drill?",["Remove the chuck key","Put on gloves","Lift the guard","Lower the table to the bottom"],0,"A chuck key left in can fly out when the drill starts."],
  ["How should small work be held when drilling?",["In a machine vice, or clamped to the table","In your hand","By a friend","With pliers"],0,"If the bit grabs, unclamped work spins round."],
  ["Why should you never wear gloves at the pillar drill?",["They can be caught by the spinning chuck and drag your hand in","They make your hands too warm","They get dirty","They are uncomfortable"],0,"Nothing loose near rotating parts: gloves, hair, ties or sleeves."],
  ["How should you clear swarf from the drill table?",["With a brush, when the drill has stopped","With your hand while it's running","By blowing it","With a rag while drilling"],0,"Swarf is razor sharp."],
  ["Which PPE do you need at the pillar drill?",["Goggles, an apron, and long hair tied back","Gloves and a dust mask","Ear defenders only","Nothing"],0,"Eyes protected, nothing loose."]]},
 {id:"scroll",n:"Scroll saw",e:"🪚",q:[
  ["Where should your fingers be when using the scroll saw?",["To the side of the blade, never in line with it","Right behind the blade","Just in front of the blade","Under the table"],0,"If you slip, your fingers must not move towards the blade."],
  ["What does the hold-down foot do?",["Stops the work lifting and bouncing with the blade","Switches the saw off","Tightens the blade","Blows the dust away"],0,"Set it just above the work."],
  ["If the blade jams or snaps you should…",["Switch off and tell the teacher","Pull the work out quickly","Push harder","Fix it while it's running"],0,"Always switch off first."],
  ["How do you cut a tight curve?",["Feed the work slowly and turn it gently","Twist the work hard","Push it fast","Bend the blade"],0,"Forcing it snaps the blade."],
  ["Before taking your work off the table, you should…",["Switch off and wait for the blade to stop","Slide it out while it's running","Lift the foot while it's running","Turn the speed up"],0,"Never reach near a moving blade."]]},
 {id:"sander",n:"Disc sander",e:"💿",q:[
  ["Which side of the disc should you sand on?",["The side moving down towards the table","The side moving up","The centre","Either side"],0,"The downward side presses the work onto the table. The other side throws it up."],
  ["Why do you need a dust mask and the extraction?",["Fine wood dust is harmful to breathe in","To keep the sander cool","To stop the noise","To stop sparks"],0,"Dust can damage your lungs."],
  ["Why should you never sand metal on the wood sander?",["Sparks could set fire to the wood dust","It makes the disc too smooth","Metal is too soft","It's too quiet"],0,"Hot sparks and dust are a fire risk."],
  ["How should you sand a very small piece?",["Hold it in a jig or ask the teacher, keeping fingers clear","Hold it with your fingertips","Press it hard against the disc","Drop it onto the disc"],0,"Small pieces bring fingers close to the disc."],
  ["Gloves at the disc sander are…",["Not allowed: they can be caught and drag your hand in","Required","Optional","Only needed for metal"],0,"No gloves at any rotating machine."]]},
 {id:"solder",n:"Soldering",e:"🔌",q:[
  ["Roughly how hot is the tip of a soldering iron?",["About 350 °C","About 50 °C","About 100 °C","About 1000 °C"],0,"Hot enough to give a serious burn instantly."],
  ["When you're not using the iron it must be…",["In its stand","On the bench","On the circuit board","Hanging by its cable"],0,"Every time, even for a few seconds."],
  ["How do you avoid breathing in the fumes?",["Use the fume extractor and don't lean over the joint","Blow the smoke away","Hold your breath","Work in the corridor"],0,"Flux fumes irritate your lungs."],
  ["If you burn yourself, you should first…",["Cool it under cold running water for 20 minutes and tell the teacher","Put butter on it","Cover it with tape","Carry on and tell the teacher later"],0,"Cool running water for 20 minutes is the first aid for a burn."],
  ["After soldering you should…",["Wash your hands","Lick your fingers","Eat your lunch","Touch the tip to check it has cooled"],0,"Solder and flux residue shouldn't go near your mouth."]]},
 {id:"glue",n:"Hot glue gun",e:"🔫",q:[
  ["Where should the glue gun be when you're not using it?",["Standing on its stand on a heat-proof mat","Lying on its side","On your lap","Hanging off the bench"],0,"On its side it drips hot glue."],
  ["Why can hot glue burn you?",["The glue and the nozzle are very hot","The glue is acidic","It has electricity in it","It's sticky"],0,"Hot glue sticks to skin while it's hot."],
  ["How should you press two glued parts together?",["Hold the parts, not the glue, and keep fingers away from it","Press the glue flat with a finger","Lick your finger first","Blow on the glue first"],0,"Keep fingers off hot glue."],
  ["When you've finished, you should…",["Unplug it and let it cool on its stand","Leave it on for the next class","Put it in your bag","Pull it out by the cable"],0,"Never leave it switched on."],
  ["If hot glue gets on your skin, you should…",["Cool it under cold water and tell the teacher","Peel it off straight away","Rub it off","Ignore it"],0,"Cool first; peeling hot glue can tear the skin."]]},
 {id:"laser",n:"Laser cutter",e:"🔆",q:[
  ["While the laser cutter is cutting, you should…",["Stay with it and watch it the whole time","Leave it and come back","Open the lid to check","Go and get your next sheet"],0,"Material can catch fire. Never leave it."],
  ["Which material must NEVER be cut on the laser cutter?",["PVC","Acrylic","Plywood","Card"],0,"PVC gives off chlorine gas, which is toxic and damages the machine."],
  ["Why must the extraction be on?",["To remove harmful fumes and smoke","To cool the laser","To hold the sheet down","To make it quieter"],0,"Cutting produces smoke and fumes."],
  ["If a flame appears and keeps burning, you should…",["Stop the job, keep the lid closed, and tell the teacher","Open the lid and blow it out","Pour water in","Let it finish"],0,"Opening the lid feeds the fire with air."],
  ["The lid has a safety switch. You should…",["Never try to bypass it","Tape it down to save time","Open the lid mid-cut","Ignore it"],0,"It stops the beam when the lid opens."]]},
 {id:"strip",n:"Strip heater",e:"🌡️",q:[
  ["Which part of the strip heater is dangerous?",["The heating element: it's very hot","The switch","The plastic","The bench"],0,"Keep hands away from the element."],
  ["How should you hold the acrylic while heating it?",["By its ends, away from the hot line","Right on the bend line","With wet hands","With disposable gloves"],0,"The bend line gets very hot."],
  ["If the plastic starts to bubble, it…",["Is overheating: take it off the heat","Is ready to bend","Needs more heat","Is fine"],0,"Bubbling means burning and fumes."],
  ["To bend the acrylic to an accurate angle, use…",["A bending jig or former","Your knee","The edge of the heater","A hammer"],0,"A jig gives an accurate bend and keeps your hands off hot plastic."],
  ["When you finish with the strip heater…",["Switch it off and let it cool","Leave it on for the next person","Cool it with water","Move it while it's hot"],0,"Never leave it on unattended."]]}
];
