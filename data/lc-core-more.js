/* Leaving Cert Technology core areas 1, 2, 4 and 5 (full notes). Same shape as data/lc-core-energy.js. */
var LC_CORE_DESIGN = {
 id:"design", n:1, name:"A process of design",
 intro:"Examined in Section A (ergonomics, anthropometrics, design challenges, testing against a specification, the impact of technology) and it is the backbone of your 100-mark design folio. Learn the stages and the words; then use them in the project.",
 topics:[
 {id:"stages", t:"The design process, step by step", notes:[
  "<b>1. Brief</b>: the problem or need, often with a theme. Underline the key words and say what each one means for your design.",
  "<b>2. Analysis and research</b>: who the user is, what they need, where the product will be used. <b>Primary research</b> is information you gather yourself (surveys, interviews, observing users, testing existing products, measuring). <b>Secondary research</b> uses existing sources (books, websites, reports, statistics). Always say what you learned and how it affects the design.",
  "<b>3. Specification</b>: a list of <b>measurable</b> requirements the solution must meet: function, size, materials, cost, safety, user needs, environment, aesthetics. Good: \"must fit in a 300 × 200 mm space\". Weak: \"must be small\".",
  "<b>4. Generate ideas</b>: brainstorming, mind maps, mood boards, SCAMPER, sketching many options, borrowing from nature (biomimicry). Annotate each idea: how it works, materials, pros and cons.",
  "<b>5. Select and develop</b>: compare ideas against the specification (an evaluation matrix works well) and justify the choice. Develop it: form, materials, mechanism, electronics, sizes, joining methods.",
  "<b>6. Model and test</b>: card, foam or CAD models, 3D prints, breadboard circuits, simulations (Tinkercad, Onshape motion). Test, record results, then improve. That's <b>iteration</b>.",
  "<b>7. Plan and make</b>: working drawings, parts list, order of work, schedule (Gantt chart), risk assessment.",
  "<b>8. Evaluate</b>: test the finished product against each point of the specification, get user feedback, and say honestly what you'd improve."],
  c:[["What is the main difference between a brief and a specification?", "A brief states the problem; a specification lists measurable requirements the solution must meet", ["A brief is written after making", "A specification is a sketch", "They mean the same thing"], "The specification is the measuring stick for the evaluation."],
     ["Which is primary research?", "Interviewing the people who will use the product", ["Reading a website", "Looking up statistics in a report", "Watching a manufacturer's advert"], "Primary research is information you gather yourself."],
     ["Which is the best specification point?", "The product must weigh less than 2 kg", ["The product must be light", "The product must look nice", "The product must be good"], "It's measurable, so it can be tested."],
     ["What is iteration?", "Improving a design through repeated cycles of testing and change", ["Making many copies of a product", "Drawing the final design", "Ordering materials"], "Examiners look for evidence of it in the folio."]]},

 {id:"human", t:"Ergonomics, anthropometrics and inclusive design", notes:[
  "<b>Ergonomics</b>: designing products, equipment and spaces to suit the people who use them, for comfort, safety, efficiency and well-being. It considers posture, movement, reach, grip, effort, vision and the mental demands of the task.",
  "<b>Anthropometrics</b>: measurements of the human body (height, reach, hand size, sitting height). Designers use tables of data, usually designing to fit from the <b>5th to the 95th percentile</b> of users so that 90% of people are covered. Adjustable products (office chairs, gaming chairs, desks, car seats) cover more users.",
  "<b>Benefits of ergonomic design</b>: comfort over long periods, less strain and injury (back, wrists, neck), better performance and productivity, and safer use. An ergonomic keyboard keeps the wrists straight; a good chair supports the lower back.",
  "<b>Inclusive (universal) design</b>: products that work for as many people as possible, including older people, children, left-handed people and people with disabilities: large buttons, high contrast, easy grips, step-free access, sound and light signals.",
  "<b>Other design factors</b> to discuss: function, aesthetics (form, colour, texture, proportion), safety, cost, materials, durability, maintenance, sustainability, and the environment the product works in (water, heat, outdoors)."],
  w:[["2025 Section A Q10: explain anthropometric data and give one advantage of ergonomically designed products.", "Anthropometric data: <b>measurements of the size and shape of the human body</b> used in design. Advantage: <b>improved comfort and health</b> over long periods, with less strain on the back, neck and wrists."],
     ["2026 Section A Q2: outline two challenges in designing an underwater treadmill.", "Any two: <b>waterproofing</b> the motor and electronics; <b>corrosion</b> resistance of the materials; the <b>risk of electrocution</b>; water resistance on moving parts; keeping it clean and hygienic."]],
  pq:[[2025,"A",10],[2023,"A",7],[2026,"A",2]],
  c:[["What does anthropometrics study?", "The measurements of the human body", ["How products are recycled", "How people feel about colour", "The strength of materials"], "Used to size products to people."],
     ["Why do designers often use the 5th to 95th percentile?", "To fit about 90% of users", ["To fit only the average person", "To make products cheaper", "Because it's the law"], "The extremes are covered by adjustment where possible."],
     ["Which product feature is mainly ergonomic?", "A shaped handle that fits the grip", ["A bright colour scheme", "A recycled plastic casing", "A low price"], "Ergonomics is about fitting the product to the user."],
     ["Inclusive design aims to…", "make products usable by as many people as possible", ["make products for experts only", "reduce the number of users", "use as many materials as possible"], "Think about older people, children and people with disabilities."]]},

 {id:"modelling", t:"Generating ideas, modelling and prototyping", notes:[
  "<b>Idea techniques</b>: brainstorm and mind map (lots of ideas fast), mood board (style, colour, mood), <b>SCAMPER</b> (substitute, combine, adapt, modify, put to another use, eliminate, reverse), morphological charts (mix options for each part), biomimicry (copy nature).",
  "<b>Annotated sketches</b> explain an idea: what it does, how it works, materials, sizes, and the good and bad points. Use 3D sketches with crating, then add tone.",
  "<b>Models</b> test ideas cheaply before making: <b>block or card models</b> for size and form, <b>foam models</b> for handling and ergonomics, <b>CAD models</b> for accurate parts and fit, <b>motion studies</b> and simulations for mechanisms, <b>breadboard and Tinkercad circuits</b> for electronics, <b>3D prints and laser-cut parts</b> for working prototypes.",
  "<b>Prototype</b>: an early working version used to test function, fit and user reaction. Record what you tested, what happened and what you changed.",
  "<b>Technology in product development</b>: internet research and video calls with users; CAD with rendering and simulation; rapid prototyping (3D printing, laser cutting); CAM and CNC for accurate manufacture; global supply chains and online marketing."],
  w:[["2019 Section A Q1: give one example of technology's impact on research, prototyping and manufacture of a mass-market drone.", "Research: <b>internet research</b> of existing products, video calls with users. Prototyping: <b>CAD modelling and 3D printing</b> or laser cutting of models. Manufacture: <b>CAM/CNC</b> and automated assembly for accurate, fast production."]],
  pq:[[2019,"A",1],[2018,"A",1],[2022,"A",1]],
  c:[["What is a prototype?", "An early working version used to test the design", ["The final product sold in shops", "A written specification", "The design brief"], "Testing it shows what to improve."],
     ["Which model is best to test how a handle feels in the hand?", "A foam model", ["A rendered CAD image", "A Gantt chart", "A circuit diagram"], "You can shape foam quickly and hold it."],
     ["In SCAMPER, what does the C stand for?", "Combine", ["Cut", "Cost", "Colour"], "Substitute, Combine, Adapt, Modify, Put to another use, Eliminate, Reverse."],
     ["What should annotations on a design sketch explain?", "How it works, materials and why choices were made", ["The date only", "The student's name", "Nothing: sketches speak for themselves"], "Annotation turns a drawing into evidence of thinking."]]},

 {id:"evaluate", t:"Testing and evaluating against the specification", notes:[
  "<b>Testing</b> checks whether the product meets each specification point. Plan a test for each one: what you'll do, how you'll measure it, and what counts as a pass.",
  "<b>Types of test</b>: <b>function</b> (does it work: every speed of a food mixer), <b>performance</b> (how well: battery life, lifting load), <b>user testing</b> (real users try it and give feedback), <b>safety</b> (sharp edges, stability, electrical safety), <b>durability</b> (repeated use, drop tests, accelerated life tests), and checking measurements against the drawings.",
  "<b>Evaluation</b> judges the final design honestly: what met the specification (with evidence such as photos, measurements and results), what didn't, why, and specific improvements. Include social and environmental impact and cost.",
  "<b>Exam tip</b>: for \"describe how a product might be tested\", name the product, the test, how it's measured and what result would show it passes."],
  w:[["2019 Section A Q12: describe how a product might be tested against a design specification.", "Example: food mixer. Specification: it must mix at three speeds safely. Test: assemble a sample and run each speed with a set load of mixture, timing it and checking the speed is correct, the motor doesn't overheat, and the safety interlock stops it when the bowl is removed. It passes if every speed works and the interlock cuts power every time."]],
  pq:[[2019,"A",12]],
  c:[["What should the final evaluation be measured against?", "The specification", ["The teacher's opinion only", "The cost of materials only", "Other students' projects"], "Each specification point is tested."],
     ["A product is dropped from 1 m fifty times. This tests its…", "durability", ["aesthetics", "ergonomics", "cost"], "Repeated or harsh use tests how long it lasts."],
     ["Which is the best evidence in an evaluation?", "Photos and measurements from real tests", ["\"It works well\"", "A list of tools used", "The design brief again"], "Evidence makes an evaluation convincing."],
     ["Why involve real users in testing?", "They show how the product works for the people it's designed for", ["It makes the project longer", "It replaces the specification", "It saves on materials"], "User feedback often reveals problems the designer missed."]]}
 ]};

var LC_CORE_QUALITY = {
 id:"quality", n:2, name:"Project and quality management",
 intro:"Usually one or two Section A questions a year: draw a work breakdown structure or a Gantt chart, read a network diagram, complete a fishbone diagram or name the stages of a product life cycle. It's also the planning section of your folio.",
 topics:[
 {id:"wbs", t:"Planning: work breakdown structures", notes:[
  "A <b>work breakdown structure (WBS)</b> splits a project into smaller, manageable tasks, drawn as a tree: the product at the top, the main stages below it, then the tasks for each stage.",
  "Typical main stages: <b>1. Research and design</b>, <b>2. Select or order materials</b>, <b>3. Make the product</b> (broken into the parts: cut, shape, join, finish), <b>4. Assemble</b>, <b>5. Test and evaluate</b>.",
  "Number the tasks (3, 3.1, 3.1.1) so each one can be put on a Gantt chart and given an owner and a time.",
  "<b>Exam tip</b>: look at the product in the picture and name its real parts and processes. A menu holder: mark out, cut, finish edges, bend. A bench: cut composite parts, make the moulds, pour the concrete legs, drill holes, bolt together."],
  w:[["2020 Section A Q7: compile a WBS for an acrylic table menu holder.", "Menu holder → <b>mark out</b> the sheet → <b>cut</b> the sheet → <b>finish the edges</b> (file, wet-and-dry, polish) → <b>bend</b> the sheet on a strip heater."],
     ["2025 Section A Q11: compile a WBS for a park bench with concrete legs and a composite seat.", "Bench → 1. Research and design → 2. Select materials → 3. Make: 3.1 cut composite parts to size, drill bolt holes; 3.2 make moulds and pour the concrete legs; 3.3 assemble the legs and seat with bolts."]],
  lab:"senior-pm-lab.html#wbs",
  pq:[[2019,"A",5],[2020,"A",7],[2021,"A",5],[2025,"A",11]],
  c:[["What does a work breakdown structure show?", "A project split into smaller tasks", ["The cost of each material", "How long each task takes, as bars", "The causes of a quality problem"], "It is usually drawn as a tree."],
     ["Why number tasks such as 3.1 and 3.1.1?", "To show which stage each task belongs to and track it", ["To rank them by cost", "Because the exam requires it", "To show the critical path"], "It makes the structure clear."],
     ["Which would be a sub-task of \"Make the product\"?", "Cut the acrylic sheet", ["Write the brief", "Survey users", "Evaluate the product"], "Making is broken into the processes."],
     ["What usually comes first in a WBS?", "Research and design", ["Assembly", "Testing", "Finishing"], "You plan before you make."]]},

 {id:"gantt", t:"Scheduling: Gantt charts and network diagrams", notes:[
  "A <b>Gantt chart</b> lists tasks down the side and time (days, weeks or months) across the top. Each task is a bar showing when it starts, how long it takes and which tasks overlap. Mark milestones and update it with actual progress.",
  "A <b>network (critical path) diagram</b> shows the order of tasks and which depend on others. Each node records the <b>EST</b> (earliest start time), <b>EFT</b> (earliest finish time), <b>LST</b> (latest start time) and <b>LFT</b> (latest finish time).",
  "The <b>critical path</b> is the longest chain of dependent tasks through the network. It sets the <b>shortest possible time</b> for the whole project. Tasks on it have no spare time, so any delay delays the project.",
  "<b>Float (slack)</b> = LST − EST: how long a task off the critical path can be delayed without delaying the project.",
  "<b>Risks to a schedule</b>: material delays, machine breakdowns, illness, tasks taking longer than expected. Build in contingency time."],
  f:["Float = LST − EST (or LFT − EFT)"],
  w:[["2022 Section A Q7: compile a Gantt chart for building a bridge.", "Tasks in order, with bars across the months: <b>foundations</b> (months 1–2) → <b>pillars</b> (2–3) → <b>pre-cast beams</b> made off-site (overlapping, 2–3) → <b>install beams</b> (4) → <b>install railings</b> (5) → <b>safety inspection</b> (6). Show overlaps where tasks can run at the same time."],
     ["2024 Section A Q6: explain EST and LFT, and how the critical path is found.", "EST = earliest start time; LFT = latest finish time. The critical path is the <b>longest sequence of dependent tasks</b> (those with zero float); it decides the overall duration of the project."]],
  lab:"senior-pm-lab.html#cpa",
  pq:[[2022,"A",7],[2024,"A",6]],
  c:[["What does the critical path set?", "The shortest possible time for the whole project", ["The cheapest order of tasks", "The tasks with the most float", "The first task only"], "It's the longest chain of dependent tasks."],
     ["A task has EST 4 and LST 7. What is its float?", "3", ["11", "4", "0"], "Float = LST − EST = 7 − 4."],
     ["On a Gantt chart, what does a bar's length show?", "How long the task takes", ["Its cost", "Who does it", "How important it is"], "Its position shows when it starts."],
     ["Tasks on the critical path have…", "zero float", ["lots of float", "no dependencies", "the lowest cost"], "Any delay delays the project."]]},

 {id:"quality", t:"Quality: control, assurance and tools", notes:[
  "<b>Quality</b> means a product is fit for purpose and meets its specification every time. Attributes: performance, reliability, durability, safety, appearance, ease of use, value.",
  "<b>Quality control (QC)</b>: inspecting and testing products or samples to find faults (after or during making). <b>Quality assurance (QA)</b>: systems that prevent faults happening (procedures, training, standards). <b>Total quality management (TQM)</b>: everyone in the company is responsible for quality, all the time, aiming for continuous improvement. <b>ISO 9001</b> is a quality management standard.",
  "<b>Cause and effect (fishbone) diagram</b>: the problem goes at the head; the bones are categories of cause, such as <b>people, methods, machines, materials, environment, measurement</b>. Under each, list specific causes. Used to find the root cause.",
  "<b>Other quality tools</b>: <b>Pareto chart</b> (bar chart of fault types, largest first: about 80% of problems come from 20% of causes, so fix those first), check sheets, histograms, scatter diagrams and control charts.",
  "<b>Cost of quality</b>: spending on prevention and inspection is usually far cheaper than the cost of failure (scrap, rework, returns, repairs, lost customers and reputation).",
  "<b>Reliability</b> is the probability that a product works for a stated time under stated conditions. It's estimated by testing, including accelerated life tests."],
  f:["Process yield (%) = good units ÷ total units × 100"],
  w:[["2026 Section A Q11: a fishbone diagram analyses poor-quality soldering. Give one cause for each category.", "People: <b>unskilled or inexperienced</b> operators. Method: wrong technique, such as too little heat or no flux. Materials/tools: poor solder, a dirty or worn soldering tip. Environment: <b>poor lighting</b>, limited space or draughts."],
     ["2023 Section A Q8: complete a fishbone diagram for a drone that won't lift off.", "Problem: drone will not lift. Causes, for example: Machine: <b>damaged propellers</b> or a weak motor. Environment: <b>strong wind</b>. Materials: <b>too heavy</b>. User: lack of expertise with the controls."]],
  lab:"senior-pm-lab.html#fish",
  pq:[[2026,"A",11],[2023,"A",8]],
  c:[["What is the difference between QC and QA?", "QC finds faults by inspection; QA prevents faults with good systems", ["They are the same", "QA is only for food", "QC is done only by customers"], "Prevention is better than cure."],
     ["What goes at the head of a fishbone diagram?", "The problem (the effect)", ["The solution", "The cost", "The product's name only"], "The bones list possible causes."],
     ["What is a Pareto chart used for?", "Finding the few causes behind most of the problems", ["Scheduling tasks", "Drawing a product", "Calculating cost"], "Fix the biggest bars first."],
     ["200 units are made and 4 are rejected. What is the yield?", "98%", ["2%", "96%", "50%"], "196 ÷ 200 × 100 = 98%."]]},

 {id:"lifecycle", t:"Product life cycle and the impact of technology", notes:[
  "<b>Product life cycle</b> (sales against time): <b>introduction</b> (launch: sales are low, advertising costs are high) → <b>growth</b> (sales rise quickly) → <b>maturity</b> (sales level off, competition increases) → <b>decline</b> (sales fall as newer products appear). Companies extend the life with updates, new versions, new markets or price changes.",
  "<b>Impact of technology on work and production</b>: <b>assembly lines</b> (faster, cheaper, standardised products; repetitive jobs), <b>CAD/CAM and CNC</b> (accuracy, complex shapes, fewer skilled operators needed, fast changes), <b>robots and automation</b> (24-hour working, safety in dangerous jobs, but job losses), <b>3D printing</b> (rapid prototypes, customised parts), <b>internet and communication</b> (global teams, online sales, remote working).",
  "<b>Challenges in advanced design</b> (aircraft, vehicles): weight against strength of materials, energy efficiency, emissions, cost, safety testing and regulation."],
  w:[["2019 Section A Q7: name phases B, C and D of a product life cycle after the introduction (A).", "B: <b>growth</b>. C: <b>maturity</b>. D: <b>decline</b>."],
     ["2018 Section A Q1: outline one impact of assembly line production and of computer-aided manufacture.", "Assembly lines: <b>faster</b> production of <b>standardised</b> products at lower cost. CAM: <b>improved accuracy</b> and complex shapes produced quickly, with less manual skill needed."]],
  pq:[[2019,"A",7],[2018,"A",1],[2022,"A",1]],
  c:[["In which life-cycle stage do sales level off?", "Maturity", ["Introduction", "Growth", "Decline"], "Competition increases and the market is saturated."],
     ["Give one disadvantage of automation in a factory.", "Fewer jobs for people", ["Lower accuracy", "Slower production", "It can't work at night"], "But it can improve safety and output."],
     ["What usually happens to sales during introduction?", "They are low while marketing costs are high", ["They are at their highest", "They fall quickly", "They stop completely"], "People are only starting to hear about the product."],
     ["Which is a benefit of CAM?", "Accurate parts made quickly and repeatably", ["No electricity needed", "No design work needed", "Every part is unique by hand"], "CNC machines follow the CAD data exactly."]]}
 ]};

var LC_CORE_GRAPHICS = {
 id:"graphics", n:4, name:"Communications and graphic media",
 intro:"Every year there are graphics questions in Section A: sketch an assembled view from an exploded view (or the reverse), sketch two orthographic views, and use two graphic techniques to enhance a drawing. These are 6-mark gifts if you practise. Use the Sketch It In 3D! booklet.",
 topics:[
 {id:"ortho", t:"Orthographic projection", notes:[
  "<b>Orthographic projection</b> shows a 3D object as separate flat 2D views: the <b>front elevation</b> (looking from the front), the <b>end elevation</b> (from the side) and the <b>plan</b> (from above).",
  "<b>First angle projection</b> (used in Ireland): the <b>plan goes below</b> the front elevation. The end view is drawn on the <b>opposite side</b> from where you look: the view from the left goes on the right. Third angle (used in the USA) puts the plan above.",
  "<b>Line types</b>: thick continuous lines for visible outlines; thin dashed lines for hidden detail; thin chain (long dash, dot) lines for centre lines; thin lines for dimensions and projection lines.",
  "<b>Keep views lined up</b>: project the heights across between the elevations and the widths down to the plan, with light construction lines. Same scale in every view.",
  "<b>Dimensioning</b>: in millimetres, numbers above the dimension line, arrows touching the extension lines, no dimension repeated, overall sizes outside smaller ones. Add a title block with the scale and projection symbol.",
  "<b>Exam tip</b>: \"two principal views\" usually means the front elevation and the plan (or end view). Pick the front that shows the most detail, keep them aligned, and keep them in proportion."],
  lab:"senior-graphics-lab.html#ortho",
  pq:[[2018,"A",13],[2023,"A",15],[2024,"A",15],[2026,"A",15]],
  c:[["In first angle projection, where is the plan drawn?", "Below the front elevation", ["Above the front elevation", "To the left of the end view", "Inside the front elevation"], "Third angle puts it above."],
     ["What does a thin dashed line show?", "Hidden detail", ["A centre line", "A visible edge", "A cutting plane"], "Centre lines are chain lines."],
     ["What units are used for dimensions on technical drawings?", "Millimetres", ["Centimetres", "Metres", "Inches"], "Always millimetres, without writing mm after every number."],
     ["Why are construction lines drawn lightly?", "So the views line up, without spoiling the finished drawing", ["To save pencil", "Because they're hidden detail", "To show the dimensions"], "They project sizes between views."]]},

 {id:"pictorial", t:"Pictorial and exploded views", notes:[
  "<b>Isometric</b>: vertical edges stay vertical; horizontal edges are drawn at <b>30°</b>. All three faces are shown equally and sizes are measured along the axes. Circles become ellipses.",
  "<b>Oblique</b>: the front face is drawn true shape; depth lines go back at <b>45°</b>, usually at half length (cabinet oblique) so it doesn't look stretched. Good for objects with circles on the front.",
  "<b>Perspective</b>: lines meet at <b>vanishing points</b> on the horizon line, as the eye sees. One-point for interiors and straight-on views; two-point for objects seen from a corner. The most realistic.",
  "<b>Exploded views</b> show the parts separated along the lines they assemble on, in the right order, with thin centre lines showing how they fit. Used in instructions and to explain a design. You may be asked to sketch the <b>assembled</b> view from an exploded one.",
  "<b>Crating</b>: sketch a light box first, then cut away and add the curves. Get proportions right before adding detail."],
  pq:[[2020,"A",13],[2021,"A",13],[2022,"A",8],[2024,"A",8],[2025,"A",15]],
  c:[["In isometric drawing, horizontal edges are drawn at…", "30°", ["45°", "60°", "90°"], "Vertical edges stay vertical."],
     ["Which drawing shows the front face in its true shape?", "Oblique", ["Isometric", "Two-point perspective", "Exploded"], "Depth goes back at 45°."],
     ["What do the lines in a perspective drawing meet at?", "Vanishing points", ["The centre line", "The title block", "30° axes"], "On the horizon line."],
     ["What does an exploded view show?", "The parts separated along the lines they assemble", ["The product cut in half", "Only the outside shape", "The circuit"], "Used for assembly instructions."]]},

 {id:"enhance", t:"Graphic techniques to enhance a drawing", notes:[
  "<b>Line weight</b>: a thick outline and thinner inner detail lines make an object stand out.",
  "<b>Shading and tone</b>: choose a light direction; the face towards the light is lightest, the far face darkest. Gradual tone shows curves (cylinders and spheres).",
  "<b>Material rendering</b>: show what it's made of. <b>Wood</b>: grain lines and knots in brown tones. <b>Metal</b>: hard, sharp highlights and streaks with strong contrast. <b>Clear plastic or glass</b>: highlight lines and see-through edges. <b>Matt plastic</b>: smooth, even colour with soft highlights.",
  "<b>Colour</b> (marker or pencil), <b>highlights</b> (leave white or use a white pencil on edges facing the light), <b>shadows</b> (a cast shadow on the ground), <b>texture</b>, a <b>background or ground line</b>, and <b>annotations</b>.",
  "<b>Exam tip</b>: when asked for two techniques, make sure each is <b>clearly visible and different</b> (such as tone and a cast shadow), and name each one beside the drawing."],
  lab:"senior-graphics-lab.html#sketch",
  pq:[[2018,"A",15],[2019,"A",15],[2020,"A",15],[2021,"A",15],[2022,"A",15],[2023,"A",9],[2025,"A",8],[2026,"A",8]],
  c:[["Which technique makes an object stand out from the page quickly?", "A thick outline with thinner inner lines", ["Using a ruler for every line", "Leaving out the ground line", "Writing the title larger"], "Line weight separates the object from its background."],
     ["How is a metal surface usually rendered?", "Sharp highlights and streaks with strong contrast", ["Wavy grain lines", "Soft, even, matt colour", "Dots only"], "Metal reflects light sharply."],
     ["Which face of a shaded box should be lightest?", "The face towards the light source", ["The face away from the light", "The bottom face", "All faces equally"], "Pick a light direction and stick to it."],
     ["Which pair counts as two different techniques?", "Tone shading and a cast shadow", ["Two shades of red", "Two thick lines", "Shading the top and the side the same way"], "Each technique must be clearly different."]]},

 {id:"cad", t:"Sketching, CAD and presenting your work", notes:[
  "<b>Freehand sketching</b>: quick, needs no equipment, ideal for exploring ideas. Use light construction lines and crating, then firm up the final lines, add tone and annotate.",
  "<b>CAD</b> (Onshape, Tinkercad, Fusion): accurate parts, easy to change (variables), assemblies to check fit and motion, automatic working drawings, photorealistic renders, files straight to <b>CAM</b> (3D printers, laser cutters, CNC). Drawbacks: time to learn and needs a computer.",
  "<b>Charts and graphs</b> present data clearly: bar charts to compare, line graphs for change over time, pie charts for parts of a whole. Always add a title, labels and units.",
  "<b>Presenting the folio</b>: clear headings that follow the marking scheme, a consistent layout, annotated images, sketches and photos with dates, and a mix of hand sketches and CAD. Every page should show a decision and the reason for it.",
  "<b>Symbols and standards</b>: circuit symbols, flowchart symbols and the first-angle projection symbol must be drawn correctly."],
  c:[["Give one advantage of CAD over hand drawing.", "Designs are easy to change and can be sent straight to CAM machines", ["It needs no computer", "It is always faster to learn", "It can't make mistakes"], "Accuracy and easy editing are the main advantages."],
     ["Which chart best shows change over time?", "A line graph", ["A pie chart", "A mood board", "An exploded view"], "Time goes along the x-axis."],
     ["What should every folio page show?", "A decision and the reason for it", ["As many photos as possible", "Only CAD renders", "The cost of the project"], "Examiners look for justified decisions."],
     ["Why use crating when sketching?", "To get proportions right before adding detail", ["To show hidden detail", "To make the drawing darker", "To show the material"], "A light box guides the final shape."]]}
 ]};

var LC_CORE_ICT = {
 id:"ict", n:5, name:"Information and communications technology",
 intro:"Usually two Section A questions a year: cybersecurity (phishing, ransomware, 2FA, patches), storage and connectors, wireless technology, and new technology such as AI, AR and VR, drones and GPS. Your ICT option goes deeper: see the ICT option notes and the ICT lab.",
 topics:[
 {id:"systems", t:"Computer systems, storage and connectors", notes:[
  "<b>Hardware</b>: CPU (processor), RAM (fast, temporary working memory, lost when the power goes off), ROM (permanent, holds start-up instructions), storage, input devices (keyboard, mouse, touch screen, camera, microphone, sensors) and output devices (screen, printer, speakers, 3D printer).",
  "<b>Storage</b>: <b>HDD</b> (hard disk drive: magnetic spinning platters; cheaper per GB, larger capacities, slower, has moving parts that can fail) and <b>SSD</b> (solid-state drive: flash memory, no moving parts; much faster, quieter, tougher and uses less power, but costs more per GB). Also USB flash drives, SD cards and cloud storage.",
  "<b>Units</b>: bit (0 or 1) → byte (8 bits) → kilobyte → megabyte → gigabyte → terabyte (each 1024 times bigger in binary).",
  "<b>Connectors</b>: <b>USB-C</b> is reversible (fits either way), transfers data faster, carries more power for fast charging, and is one standard for many devices. HDMI carries video and audio. <b>UHD (4K)</b> means Ultra High Definition: about 3840 × 2160 pixels.",
  "<b>Software</b>: the operating system manages the hardware and files; applications do jobs. Use the right one: a <b>spreadsheet</b> is excellent for storing and calculating numerical data and making charts (costing, test results) but poor for editing images; CAD for design; word processing and presentation software for the folio."],
  w:[["2022 Section A Q9(ii): compare SSD and HDD in terms of price, speed and storage.", "Price: <b>SSDs cost more</b> per GB (though prices are falling). Speed: <b>SSDs are much faster</b> (hundreds of MB/s against roughly 80–160 MB/s for HDDs). Storage: <b>HDDs</b> are available in larger capacities for the price."],
     ["2019 Section A Q2: give two advantages of USB-C.", "It is <b>reversible</b> (plugs in either way up); <b>faster data transfer</b>; it carries <b>more power</b> for charging; one connector for many devices."]],
  lab:"senior-ict-lab.html",
  pq:[[2022,"A",9],[2019,"A",2],[2024,"A",3],[2020,"A",6]],
  c:[["What happens to the contents of RAM when the computer is switched off?", "They are lost", ["They are saved permanently", "They move to ROM", "They are emailed to the cloud"], "RAM is volatile memory."],
     ["Give one advantage of an SSD over an HDD.", "Much faster, with no moving parts", ["Always cheaper per GB", "Always larger", "Uses magnetic platters"], "No moving parts also means it's tougher."],
     ["How many bits are in a byte?", "8", ["2", "10", "1024"], "1 byte = 8 bits."],
     ["Which task is a spreadsheet least suited to?", "Editing a photograph", ["Calculating project costs", "Storing test results", "Drawing a chart of data"], "Use image-editing software for photos."]]},

 {id:"wireless", t:"Networks, wireless technology and location", notes:[
  "<b>Networks</b>: a <b>LAN</b> covers one building (a school); a <b>WAN</b> covers a large area (the internet). Devices connect by cable (Ethernet, fibre) or wirelessly (Wi-Fi). Routers send data between networks.",
  "<b>Bluetooth</b>: short-range (about 10 m), low-power radio for connecting nearby devices: headphones, speakers, smartwatches, game controllers and file sharing. <b>Pairing</b>: turn Bluetooth on in both devices, make one discoverable, select it on the other, and confirm a matching code or PIN; the devices then remember each other.",
  "<b>Wi-Fi</b>: wireless access to a network and the internet over a longer range with higher speeds. <b>Mobile (cellular) data</b> (4G, 5G) connects through phone masts almost anywhere.",
  "<b>GPS / satellite navigation</b>: a receiver uses signals from several satellites to work out its position, speed and time. A GPS luggage tag finds its position by satellite and then sends it over the mobile network.",
  "<b>QR codes</b>: square barcodes that a phone camera scans to open a link or information quickly (product information, contact details for lost luggage, energy labels).",
  "<b>IoT (Internet of Things)</b>: everyday objects with sensors and network connections that send data and can be controlled remotely: smart street lights, smart homes, environmental sensors, wearables."],
  w:[["2021 Section A Q7: outline the process of pairing electronic devices.", "Turn on Bluetooth on both devices; put one in <b>discoverable (pairing) mode</b>; the other <b>searches</b> and finds it; select it and <b>confirm the passkey or code</b>. Once paired, they reconnect automatically."],
     ["2024 Section A Q10: explain satellite navigation systems, cellular data connectivity and QR code.", "Satnav: uses <b>signals from satellites</b> to find real-time position. Cellular data: sends information over the <b>mobile phone network</b>. QR code: a 2D barcode <b>scanned by a camera</b> to open stored information or a link."]],
  lab:"senior-ict-lab.html",
  pq:[[2021,"A",7],[2022,"A",11],[2024,"A",10],[2023,"A",1]],
  c:[["Which technology connects wireless headphones to a phone?", "Bluetooth", ["GPS", "Ethernet", "HDMI"], "Short range and low power."],
     ["What does GPS use to find a position?", "Signals from several satellites", ["Wi-Fi passwords", "QR codes", "Bluetooth pairing"], "At least four satellites give an accurate fix."],
     ["A school's network within one building is a…", "LAN", ["WAN", "GPS", "IoT"], "Local area network."],
     ["What is the Internet of Things?", "Everyday objects with sensors connected to the internet", ["A social media site", "A type of cable", "A search engine"], "For example, smart street lights."]]},

 {id:"security", t:"Cybersecurity", notes:[
  "<b>Malware</b> is malicious software: <b>viruses</b> (attach to files and spread), <b>worms</b> (spread across networks by themselves), <b>trojans</b> (pretend to be useful), <b>spyware</b> (secretly records what you do), <b>ransomware</b> (encrypts your files or locks you out, then demands payment).",
  "<b>Social engineering</b> tricks people rather than computers into giving away information or access: <b>phishing</b> (fake emails or messages that seem to come from a trusted company, to steal passwords or bank details), <b>vishing</b> (by phone call), <b>smishing</b> (by text), and socially engineered malware (tricking someone into installing it).",
  "<b>Other attacks</b>: <b>DDoS</b> (flooding a website with traffic so it crashes), hacking, data theft and identity theft.",
  "<b>Safeguards</b>: keep software <b>patched</b> (install updates that fix security holes), antivirus that is on and updated, a firewall, regular <b>backups</b> (more than one place, one offline), encryption, <b>strong passwords</b> (long, at least 12–16 characters, unique to each site, a mix of characters or a passphrase, and a password manager), <b>two-factor authentication</b> (a password plus a second proof: a code by text or authenticator app, a push notification or a fingerprint), and caution with links and attachments.",
  "<b>Why patch?</b> Updates close the vulnerabilities attackers know about. Unpatched software is one of the most common ways in."],
  w:[["2025 Section A Q6: briefly describe phishing and a ransomware attack.", "Phishing: <b>fraudulent emails or messages</b> pretending to be from a reputable company, to get people to reveal personal information such as passwords or card numbers. Ransomware: malware that <b>encrypts the victim's files</b> or locks them out and demands a <b>ransom payment</b> to restore access."],
     ["2026 Section A Q6: outline two-factor authentication, and two features of a strong password.", "2FA: logging in needs <b>two different proofs</b> of identity, such as a password plus a code from an authenticator app or text. Strong password: <b>long</b> (at least 16 characters) and <b>unique</b> to each account, mixing letters, numbers and symbols."]],
  lab:"senior-ict-lab.html",
  pq:[[2025,"A",6],[2026,"A",6],[2021,"A",3],[2019,"A",3],[2018,"A",8]],
  c:[["What is phishing?", "Fake messages that try to trick people into revealing information", ["A type of firewall", "Backing up files", "A fast internet connection"], "They often look like they come from a bank or a delivery company."],
     ["What does a software patch do?", "Fixes known security holes and bugs", ["Deletes viruses already on the computer", "Speeds up the internet", "Encrypts all files"], "Install updates promptly."],
     ["Which is the best protection against losing files to ransomware?", "Regular backups kept separately", ["A longer screen-saver time", "Turning off the firewall", "Using the same password everywhere"], "You can restore the files without paying."],
     ["Which is an example of a second factor in 2FA?", "A code from an authenticator app", ["Your username", "A second password on the same page", "Your email address"], "Something you have or something you are."]]},

 {id:"society", t:"New technology and society", notes:[
  "<b>Artificial intelligence (AI)</b>: computer systems that do tasks needing human-like intelligence, such as understanding speech (voice assistants like Alexa), recognising images, translating and making predictions. Concerns: privacy, bias, jobs, accuracy and over-reliance.",
  "<b>AR and VR</b>: <b>augmented reality</b> adds digital images and information on top of the real world (you still see your surroundings: AR headsets, phone apps, heads-up displays). <b>Virtual reality</b> replaces the real world with a fully computer-generated one (gaming, training simulators, virtual tours).",
  "<b>Biometrics</b>: identifying people by their body: fingerprints, face recognition, iris, voice. Uses: phone unlocking, passport gates, building access, police identification, retail. Concerns: privacy, consent, data security and accuracy.",
  "<b>Drones</b>: data capture for mapping, surveying, agriculture, search and rescue, inspecting buildings and wind turbines, filming and deliveries. Issues: privacy, safety near airports, noise and regulation.",
  "<b>Online safety</b>: <b>cyberbullying</b> (bullying or harassment using electronic means: messages, posts, images), online harmful content, and Ireland's online safety regulator (Coimisiún na Meán). <b>GDPR</b>: personal data must be collected legally, kept secure and used only for its stated purpose.",
  "<b>Websites</b>: a <b>cookie</b> is a small file a website stores on your device to remember preferences and track visits; a <b>landing page</b> is the page a visitor first arrives on (from an ad or a search). Analytics measure visits, time on site and bounce rate."],
  w:[["2024 Section A Q1: distinguish between augmented reality and virtual reality.", "AR <b>overlays digital information on the real world</b>, which the user can still see and interact with. VR <b>replaces the real world</b> with a fully computer-generated environment."],
     ["2020 Section A Q12: explain cookie and landing page.", "Cookie: <b>data a website stores on the user's computer</b> to remember preferences and track browsing. Landing page: <b>the page a visitor first arrives on</b>, for example from an advert or search result."]],
  pq:[[2024,"A",1],[2021,"A",7],[2018,"A",3],[2022,"A",13],[2020,"A",8],[2020,"A",12]],
  c:[["Which describes virtual reality?", "A fully computer-generated environment that replaces the real world", ["Digital images added to your view of the real world", "A type of fingerprint scanner", "A 3D printer"], "AR adds to the real world; VR replaces it."],
     ["Which is a biometric?", "Face recognition", ["A password", "A PIN code", "A QR code"], "Biometrics use features of the body."],
     ["What is a cookie in web browsing?", "A small file a website stores to remember preferences", ["A type of virus", "A computer's processor", "A wireless standard"], "Cookies can also track your browsing."],
     ["Which is a valid concern about AI?", "Privacy and bias in its decisions", ["It needs no electricity", "It can't process speech", "It is always correct"], "AI can make mistakes and reflect biased data."]]}
 ]};
