/* CBA helpers content (junior-cba.html). Based on the NCCA Guidelines for the Classroom-Based Assessments
   for Junior Cycle Applied Technology (curriculumonline.ie). Plans are set to two weeks (the guidelines allow up to three). */
var CBA1_PLAN=[
 ["Week 1","Lesson 1","Choose your system",["Walk around the school, home or town and list controlled systems you see","Pick one system and say where it is","Brainstorm key words about it","Write 3 to 5 research questions"]],
 ["Week 1","Lesson 2","Primary research",["Watch the system working and take notes","Take photos (ask permission first)","Time it or count how often it works","Ask someone who uses it or looks after it"]],
 ["Week 1","Lesson 3","Secondary research",["Find information from at least three sources: websites, videos, books, manufacturers","Record every source as you go","Compare what the sources say"]],
 ["Week 2","Lesson 4","Function: how it works",["Draw the system diagram: inputs, process, outputs","Say whether it is open loop or closed loop (feedback)","Name the sensors and the output devices","Explain what the system is for and how it does it"]],
 ["Week 2","Lesson 5","Evaluate",["What works well, and what doesn't","Suggest improvements","Give your own opinion of the system","Reflect on how your research went and what you learned"]],
 ["Week 2","Lesson 6","Communicate",["Finish your presentation in your chosen format","Use your own words","Check your work against the Features of Quality","Present or hand up"]]
];
var CBA2_PLAN=[
 ["Week 1","Lesson 1","Gather your evidence",["Find photos, folio pages and teacher feedback from your 1st and 2nd year projects","Choose the elements you will analyse"]],
 ["Week 1","Lesson 2","Rate your skills",["Rate each skill: then (1st year) and now","Note the evidence for each rating"]],
 ["Week 1","Lesson 3","Strengths and improvements",["Pick out your strongest skills, and why","Pick out the skills to improve, and why","Note what has helped you improve so far"]],
 ["Week 2","Lesson 4","Make judgements",["Decide on your top strengths and areas to improve","Plan how they will shape your 3rd year project: specific actions"]],
 ["Week 2","Lesson 5","Communicate",["Choose your format: poster, slides, video, podcast or written report","Build it in your own words, with your evidence"]],
 ["Week 2","Lesson 6","Final check",["Check your work against the Features of Quality","Present or hand up"]]
];
/* Controlled systems idea bank: [name, where, inputs, process, outputs, loop, research question ideas] */
var CBA1_IDEAS=[
 ["Pedestrian crossing","On the street near the school","Push button, timer","Traffic light controller","Red and green lights, beeper, tactile cone","Open loop (timed)","How long do pedestrians get to cross? Who decides the timing?"],
 ["Automatic doors","Supermarket or hospital entrance","Motion (microwave or infrared) sensor, safety sensor","Door controller","Door motor, warning light","Closed loop: the safety sensor stops the door","What stops the door closing on someone?"],
 ["School bell","Around the school","Clock and timetable","Programmable timer","Bells or speakers","Open loop","How is the timetable programmed? What happens on half days?"],
 ["Car park barrier","Hospital or shopping centre car park","Ticket reader, number plate camera, loop sensor in the road","Barrier controller","Barrier motor, lights","Closed loop: the loop sensor keeps the barrier up while a car is under it","How does it know a car has passed through?"],
 ["Street lights","Your road","Light sensor (photocell) or timer","Switching circuit","Lamps","Open loop","When do they switch on? Do they dim at night?"],
 ["Heating thermostat","School classroom or home","Temperature sensor, timer","Thermostat or boiler controller","Boiler, pump, radiators","Closed loop: it keeps checking the temperature","Why does the heating switch on and off by itself?"],
 ["Hand dryer","School toilets","Infrared sensor","Control circuit","Fan motor and heater","Open loop with a timer","How does it know your hands are there?"],
 ["Automatic tap","Public toilets","Infrared sensor","Control circuit","Solenoid valve","Open loop with a time limit","How much water does it save?"],
 ["Security alarm","Shop or home","PIR motion sensors, door contacts, keypad","Alarm control panel","Siren, flashing light, phone alert","Open loop","What happens when the alarm is set? How are false alarms avoided?"],
 ["Traffic lights at a junction","A junction near you","Loop sensors in the road, buttons, timer","Junction controller","Signal lights","Closed loop when sensors change the timing","Do the lights change faster when there's no traffic?"],
 ["Washing machine","Home","Program dial, water level sensor, temperature sensor, door switch","Microcontroller","Motor, heater, pump, valves, door lock","Closed loop for level and temperature","How does it know when it has enough water?"],
 ["Lift","Hospital, shopping centre or apartment block","Call buttons, floor sensors, door sensors, load sensor","Lift controller","Motor, doors, display, alarm","Closed loop","How does it stop exactly at each floor?"],
 ["Escalator","Shopping centre or train station","Motion sensor, emergency stop, speed sensor","Controller","Motor, brake","Closed loop for speed","Why do some escalators slow down when nobody is on them?"],
 ["Milking parlour","A local farm","Animal ID tag reader, milk flow sensors","Parlour computer","Pumps, cluster removal, gates, feed dispenser","Closed loop","How does it know when a cow has finished milking?"],
 ["Greenhouse control","Garden centre or school garden","Temperature and humidity sensors","Controller","Vent motors, sprinklers, fans, heaters","Closed loop","How does it keep the plants at the right temperature?"],
 ["Vending machine","School or station","Coin or card reader, selection buttons, drop sensor","Microcontroller","Spiral motors, display, change dispenser","Closed loop: the drop sensor checks the item fell","What happens if the item gets stuck?"],
 ["Smart doorbell","Home","Button, camera, motion sensor","Doorbell electronics and app","Chime, phone notification, video","Open loop","How does it send a picture to your phone?"],
 ["Robot lawnmower","A garden","Boundary wire sensor, bump sensor, rain sensor","Microcontroller","Wheel motors, blade motor","Closed loop","How does it know where the edge of the lawn is?"]
];
/* CBA 2 skill elements */
var CBA2_SKILLS=["Conducting research","Analysing findings","Presenting my work","Generating ideas","Sketching","CAD (Onshape, Tinkercad)","Electronics and soldering","Bench skills (hand tools)","Machine skills","Final finishing","Planning my time"];
/* Features of Quality, in short form (see the NCCA guidelines for the full wording) */
var FOQ={
 cba1:{areas:["Research and analysis","Function","Evaluation","Communication"],levels:[
  ["Exceptional",["Compared a wide range of sources; very detailed analysis","Investigated the system in great detail; excellent understanding of its function","Critical evaluation; refined thinking and accurate conclusions","Excellent presentation in a very effective format"]],
  ["Above expectations",["Effective research; in-depth analysis","Investigated in detail; very good understanding of its function","High-level evaluation; relevant, accurate conclusions","Presented to a very high standard"]],
  ["In line with expectations",["Suitable research; some analysis","Investigated with some reference to its function","Suitable evaluation; brief conclusions","Well presented in a suitable format"]],
  ["Yet to meet expectations",["Research not effective; little analysis","Little detail; little or no reference to its function","Little or no conclusion","Unsuitable format; message not clear"]]]},
 cba2:{areas:["Self-analysis","Making judgements","Communication"],levels:[
  ["Exceptional",["A broad range of elements; insightful, detailed self-analysis","Critical judgements; very clear how they'll shape future work","Excellent presentation in a very effective format"]],
  ["Above expectations",["A broad range of elements; detailed observations","Detailed judgements; high awareness of future work","Presented to a very high standard"]],
  ["In line with expectations",["A range of elements; valid observations","Clear judgements; some awareness of future work","Well presented in a suitable format"]],
  ["Yet to meet expectations",["Very few elements; limited observation","Unclear judgements; little awareness of future work","Unsuitable format; message not clear"]]]}
};
