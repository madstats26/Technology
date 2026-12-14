/* TY Technology 2026-27: 20 weeks, one 60-minute lesson a week. From Mr Madden's scheme of work. */
var TY_WEEKS = [
 {w:1, tab:"circuits", t:"Tinkercad: first circuits", d:"Get into Tinkercad Circuits, meet the components and simulate a battery, switch and lamp.", e:"Name the components. Explain an open and a closed circuit."},
 {w:2, tab:"circuits", t:"LEDs, resistors, series and parallel", d:"Build LED circuits with the right resistor. Compare series and parallel circuits.", e:"LED polarity and why it needs a resistor. Save screenshots."},
 {w:3, tab:"circuits", t:"Circuit challenge and fault finding", d:"Design a switched light. Find and fix deliberate wiring faults.", e:"Test step by step. Explain one fault and how you fixed it."},
 {w:4, tab:"microbit", t:"Meet the micro:bit", d:"What a microcontroller is. Program your name, an icon and a flashing display.", e:"Input, process, output. Use a sequence and a loop."},
 {w:5, tab:"microbit", t:"Buttons, conditions and variables", d:"Use the buttons, an if, and a variable to make a counter or simple game.", e:"An interactive program that you have tested."},
 {w:6, tab:"microbit", t:"Coding challenge", d:"Make a digital dice or a quiz buzzer. Demonstrate it and debug it.", e:"A working simulation and a short explanation."},
 {w:7, tab:"onshape", t:"Onshape: sketch and extrude", d:"Move around the views, sketch shapes, add dimensions and extrude a simple part.", e:"A dimensioned 3D model, saved."},
 {w:8, tab:"onshape", t:"Keyring or nameplate", d:"Add a hole, fillets and your own personal features.", e:"Edit dimensions and use the basic features."},
 {w:9, tab:"onshape", t:"Independent CAD: phone stand", d:"Model a simple phone stand on your own, get a peer review and improve it.", e:"Model and screenshots. Explain one design decision."},
 {w:10, tab:"phone", t:"Phone holder: the brief", d:"Hold a phone upright using one A4 sheet of card. Sketch three ideas.", e:"Stability, viewing angle and access to the phone."},
 {w:11, tab:"phone", t:"Paper prototypes", d:"Test folds, tabs and slots in paper. Pick an idea and refine it.", e:"Compare ideas and note your improvements."},
 {w:12, tab:"phone", t:"Make it in card", d:"Mark out, cut and fold the final holder. Tabs and slots only, nothing added.", e:"Accurate measuring and making."},
 {w:13, tab:"phone", t:"Test and present", d:"Test with a dummy phone first, refine, then present your holder.", e:"Stability and usability tests and a short evaluation."},
 {w:14, tab:"challenges", t:"Spaghetti tower", d:"Build the tallest freestanding tower from 20 strands of spaghetti and 1 m of tape.", e:"Bracing and stability. Measure the height."},
 {w:15, tab:"challenges", t:"Paper cantilever", d:"Build the longest overhang off a desk from two A4 sheets and 50 cm of tape.", e:"Folds, stiffness and balance. Measure the overhang."},
 {w:16, tab:"egg", t:"Egg Drop: plan and poster", d:"Teams, three ideas, choose one and make the A3 poster. No sign-off, no kit.", e:"Poster signed off by Mr Madden."},
 {w:17, tab:"egg", t:"Egg Drop: make", d:"Collect your kit and build. Egg holder first, then the protection. Dummy-egg test from 1 m.", e:"Device mostly built and dummy-tested."},
 {w:18, tab:"egg", t:"Egg Drop: refine", d:"Find the weak point, fix it, re-test from 1 m and trim the mass.", e:"One change at a time, tested each time."},
 {w:19, tab:"egg", t:"Egg Drop: test day", d:"Weigh-in, load the raw egg, then climb the levels: 1 m, 2 m, 3 m+.", e:"Results recorded for every level."},
 {w:20, tab:"egg", t:"Egg Drop: evaluate", d:"Compare your prediction with your result and answer the evaluation questions.", e:"An honest team evaluation."}
];

/* fault finder: symptom, options, answer index, why */
var TY_FAULTS = [
 ["The LED never lights, but swapping in a new LED the other way round works.", ["The battery is flat", "The LED was in backwards", "The resistor is too small"], 1, "An LED only lets current through one way. The longer leg (anode, +) goes towards the positive side."],
 ["The LED flashes very bright for a moment, then goes dark for good.", ["There was no resistor, so it burned out", "The switch is open", "The wire is too long"], 0, "Without a resistor the current is far too big and the LED is destroyed. Always add a current-limiting resistor."],
 ["Nothing works, and both ends of one wire are plugged into the same row of the breadboard.", ["The LED is backwards", "That wire connects nothing, so there is a gap in the circuit", "The battery is too strong"], 1, "Holes in the same breadboard row are already joined. A wire must bridge two different rows to complete the circuit."],
 ["The lamp stays on even when the switch is pressed off.", ["The switch is wired across the lamp in parallel, not in series", "The lamp is too big", "The resistor is missing"], 0, "To control a lamp the switch must be in series with it, so opening the switch breaks the only path."],
 ["The battery gets hot and nothing lights.", ["The LED is too dim", "A wire goes straight from + to −, a short circuit", "The switch is closed"], 1, "A short circuit gives the current an easy path that skips the components. Remove the wire before anything is damaged."],
 ["Two lamps are in series. One is unscrewed and the other goes off too.", ["That is normal for series: there is only one path", "The other lamp is broken too", "The battery is flat"], 0, "In series the current has one path. Break it anywhere and everything stops. In parallel the other lamp would stay on."],
 ["An LED is very dim with a 10 kΩ resistor on a 9 V battery.", ["The resistor value is too big, so the current is too small", "The LED is backwards", "The battery is too strong"], 0, "I = V ÷ R. With 10 kΩ the current is under 1 mA. Something around 470 Ω gives a sensible 15 mA."],
 ["The buzzer only works while you hold the wire in place.", ["A loose or broken connection", "The buzzer is backwards", "Too much resistance"], 0, "An intermittent fault is nearly always a loose connection. Check each joint in turn, from the battery round."]
];

/* micro:bit input / process / output sort */
var TY_IPO = [
 ["Button A is pressed", 0], ["The micro:bit is shaken", 0], ["Light level is measured", 0], ["Temperature is read", 0], ["The micro:bit is tilted", 0],
 ["Add 1 to the score", 1], ["Pick a random number from 1 to 6", 1], ["If the score is 10, then…", 1], ["Repeat forever", 1], ["Compare the temperature with 20 °C", 1],
 ["Show a heart on the LEDs", 2], ["Play a tone", 2], ["Scroll your name", 2], ["Show the number 6", 2], ["Turn on a motor", 2]
];

/* Egg Drop scoring (out of 100) from the challenge slides */
var EGG_LEVELS = [["Level 1", "1 m", 10], ["Level 2", "2 m", 25], ["Level 3", "3 m or higher", 40]];
