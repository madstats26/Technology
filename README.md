# Leaving Cert Technology (Higher Level) revision site

A single-page revision site for students: past papers and marking schemes, exam breakdown,
topic frequency, project and portfolio guidance, and practice quizzes.

## Publish with GitHub Pages
1. Create a repository and upload everything in this folder (the three `.html` files, `papers/`, `q/`).
2. Settings > Pages > Build and deployment > Deploy from a branch > `main` / `(root)` > Save.
3. After a minute the site is at `https://<your-username>.github.io/<repository-name>/`.

## Contents
- `index.html` is the home page where students choose Junior Cycle or Senior Cycle.
- `junior.html` is Junior Cycle Applied Technology (course, learning outcomes checklist, assessment, key terms, quiz).
- `junior-projects.html`, `junior-tinkercad.html` and `junior-onshape.html` are Junior Cycle guides (project checklists and learning log, Tinkercad circuits and Arduino, Onshape CAD).
- `junior-project-jc.html` is the Junior Cycle project section (3rd year, SEC brief): overview, the brief, step checklist, notes and examples. It has its own button in the Junior Cycle menu; `junior-projects.html` covers the 1st and 2nd year projects.
- `junior-electronics.html`, `junior-mechanisms.html`, `junior-design.html`, `junior-materials.html`, `junior-structures.html` and `junior-logic.html` are Junior Cycle topic pages (notes, worked examples, quiz), linked from Course > Topics.
- `senior-learn.html` is the Senior Cycle learning page (year plan, core and option notes, formulas, exam skills).
- `senior.html` is Leaving Cert Technology Higher Level (past papers, breakdown, topics, project, practice).
- No build step is needed.
- `papers/` holds the past papers, marking schemes, the 2027 Leaving Cert coursework brief and the 2027 Junior Cycle Applied Technology coursework briefs.
- `q/` holds the question images used by the practice modes.
- `project/lamp/` holds example photos for the 1st year Bedside lamp project (resized, with photo metadata removed), shown on `junior-project-lamp.html`, a sample student project as a PDF (student name blurred), and the 1st year lamp portfolio template.
- `project/design-process.pptx` is the design process slide deck, linked from Junior Cycle project > Notes and guides and from the Design process topic page.
- `project/jc-portfolio-template.pptx` is the Junior Cycle portfolio template, linked from Junior Cycle project > Examples.
- `project/` holds the 2027 exemplar folio (sections 1 to 3) as a Word file and its Gantt chart image, shown under Project > Exemplar folio.

Exam papers and marking schemes are copyright of the State Examinations Commission
(examinations.ie).

## Adding mock papers and solutions
1. Put the PDF files in the `mocks/` folder.
2. Open `mocks.js` and add one line per mock paper (there are example lines to copy).
3. Leave `solutions:""` until you want to release the solutions; students will see "Coming soon".

## Added December 2026
- **Junior Cycle home by year** (`junior.html`): a tab for each year, with the units in teaching order and the notes, workbook, project and games for each one together. Units, links and the dates behind the "Around now" label are in `data/jc-path.js`. `junior.html#year2` opens a year directly; `junior-keyterms.html?topic=Electronics&year=1` opens the key terms games on one topic.
- **Teacher dashboard redesign** (`teacher.html`): class buttons across the top (class editing is tucked under **⚙ Manage classes**), a new **Overview** tab (who hasn't signed in, who's gone quiet, overdue tasks, exams to mark), sortable and filterable **Progress** with an exam average, and bulk move/remove for students.
- **Exams** (`teacher.html` > Exams, and `exams.html` for students): assign an exam to a class and untick anyone not sitting it. **Online** exams (multiple choice, number, short answer, and written answers you mark) are marked by the database when handed in; the answer key is kept where students can't read it. **Paper** exams: type each mark in. Students see their mark, grade (Junior Cycle descriptor or H1–H8) and, for online exams, the correct answers only after you press **Release results**. Needs `supabase/exams.sql` run once in Supabase.
- **Exam extras**: copy an exam to another class (questions, answers and pictures come with it); add a picture to any question (upload, paste a screenshot, or drag it in); an optional opening and closing time for online exams (students see a countdown and are handed in automatically at the close, with 10 minutes' grace); online exams appear in students' task list; **📊 Markbook and reports** shows every student's result in every exam and prints a summary per student for report writing. Opening and closing times need the updated `supabase/exams.sql` run again (it's safe to re-run).
- **Units of work** (`data/units.js`, shown by `assets/units.js`): every Junior Cycle unit of work as data. Topic and project pages show a **What you'll learn** card (focus, key learning, the six learning steps, assessment, resources, Sparky); pages that cover several years show the student's own year first.
- **Planning tab** (teacher dashboard): each class's year plan (start dates, "Fill in the rest", now teaching and week), learning-outcome coverage by strand, the full unit for teachers with notes per class, tasks and exams labelled by unit, and a private **Documents** area (Supabase Storage, teachers only) for the subject plan and schemes of work. Needs `supabase/planning.sql` run once.
- **Battle QR code**: the battle lobby shows a QR code beside the PIN. Scanning it opens the join page with the PIN filled in; signed-in students join straight away. Uses `assets/qrcode.js` (qrcode-generator by Kazuhiko Arase, MIT licence).
- **CBA helpers** (`junior-cba.html`): two-week plans, a CBA 1 learning log with a system diagram builder, a CBA 2 skills tracker, and Features of Quality self-checks. Content in `data/cba.js`.
- **Sign-in, saved progress, tasks and battles** (`account.html`, `teacher.html`, `battle.html`, `assets/cloud.js`): runs in demo mode until `assets/config.js` is filled in. **See `SETUP-SIGN-IN.md`** to connect the database (`supabase/schema.sql`), and `PRIVACY-NOTICE-DRAFT.md` for the school's data protection lead.
- **Design process lab** (`junior-design-lab.html`): 16 client briefs in `data/design-briefs.js` for key words, specification sorting, best idea, test and improve, plus the stages, research and evaluation games and a printable brief roulette.
- **3D views and drawing lab** (`junior-views-lab.html`): 22 block models with live elevation, end view and plan; which view, find the model, build from views, cube nets and drawing rules.
- **Resources library and printables** (`resources.html`): built from `data/library.js`. **Run `python3 tools/build-library.py` after adding a page or file.** Printables: formula sheet, circuit symbols, logic gates, colour code, key terms (with a self-test version), grid paper, design process poster, specification frame.

- **Workshop safety** (`junior-safety.html`): spot the hazards, kit them out, safety signs, name that tool, a risk assessment builder and a printable safety passport. Content is in `data/safety.js`.
- **Structures lab** (`junior-structures-lab.html`): name the force, bridge builder with a truss solver, struts and ties, bridge types, beam shapes, folding, stability and a tower challenge.
- **Exam practice** (`junior-exam.html`): what came up in the 2022 to 2026 papers, original exam-style questions with marking, calculations, wiring, sketch questions and a timed mock. Questions are in `data/jc-exam.js`. The real SEC papers are linked from the SEC archive, not copied here.
- **School crest** on every page (`assets/crest.png`, `assets/crest-large.png` for printouts).
- `junior.html` now opens on a card home screen: year filter, search, "What's due", My progress and badges. Sections open from links such as `junior.html#terms`.
- `junior-keyterms.html`: key terms games (flip cards, match-up race, fill the gap). Terms live in `data/jc-terms.js`: add a line there and it appears in the list and all three games.
- `junior-circuit-lab.html`: the circuit lab (levels for 1st and 2nd year, plus a sandbox). Code in `assets/circuit-engine.js` (solver), `assets/circuit-draw.js` (parts), `assets/circuit-lab.js` (the lab); levels in `data/circuit-levels.js`.
- `junior-resistors.html`: resistor colour code game.
- `senior-project.html`: the 6th year project hub (countdown, milestones, folio planner, artefact checklist, photo log). Plan and milestone dates in `data/lc-project.js`.
- `data/dates.js`: the key dates shown in "What's due". Edit the dates there.
- `assets/site.css` and `assets/site.js`: shared styles, saved progress, badges and search for the new pages.
- `tools/build-search.py`: rebuilds `data/search-jc.js` (run it after adding or changing a Junior Cycle page).
- Progress, scores and photos are saved on each student's device for now. Sign-in with school Microsoft accounts is planned.

## December 2026: TY and Senior Cycle additions
- `ty.html` + `data/ty.js`: TY Technology, weeks 1–20 (Tinkercad circuits, micro:bit, Onshape, card phone holder, spaghetti tower, paper cantilever, Egg Drop). Ticks and reflections save on the device (`tech-ty`).
- `senior-options.html` + `data/lc-options.js`: full option notes for Electronics and Control and ICT, with quick checks and every past Section C question.
- `senior-path.html`: 5th year Learn path (with a space for 5th year projects: add them to `PROJECTS5` at the top of the page script) and 6th year project-to-exam path. Uses `data/lc-yearplan.js`, which `senior-learn.html` now also uses.
- `senior-ec-lab.html`, `senior-ict-lab.html`, `senior-core-lab.html`: interactive labs.
- `senior-exam-builder.html`: build a paper from `data/lc-bank.js` (moved out of `senior.html`), timer, self-marking, answer trainer, results.
- `senior-planner.html`: revision planner and grade/CAO points calculator.
- `news.html` + `data/news.js`: Tech in the news. Stories with `status:"draft"` only show at `news.html?drafts=1`; change to `"published"` to show students.
- **Revise reorganised** (`senior.html`): the header links are grouped (Practise, Project, Notes, Labs), with new links to Core notes and Option notes. The Project tab now points to the Project hub.
- **Project hub** (`senior-project.html`) holds everything for the project: overview, folio planner, artefact, photo log, plus new **Project ideas**, **Exemplar folio** and **Marking and past briefs** tabs (moved from the Revise page). The duplicate checklist that was on the Revise page has been removed, along with an unfinished "Portfolio layout" placeholder. The hub's folio planner is the one checklist.
- **Core notes** (`senior-core.html`): full notes for all seven core areas, with quick checks and the past questions for each topic. Data: `data/lc-core-*.js`.
- **Labs hub** (`senior-labs.html`): every Leaving Cert lab, grouped by exam section, with the past questions each one trains and the student's progress. Linked from Home, Learn and Revise.
- **New labs** (shared helpers in `assets/lab-kit.js`):
  - `senior-circuits-lab.html` (circuit explorer, resistor networks, colour code with tolerance, LEDs, dividers, Ohm's law)
  - `senior-mech-lab.html` (levers and moments, crane, forces, trusses and reactions, pulleys, cams, naming mechanisms, calculations)
  - `senior-graphics-lab.html` (orthographic trainer, first angle layout, timed sketching from past papers)
  - `senior-pm-lab.html` (WBS builder, critical path builder, network practice, fishbone builder)
- **Circuit simulator** (`senior-circuit-sim.html`): the Junior Cycle circuit lab engine with a Leaving Cert set of levels (`data/circuit-levels-lc.js`): exam circuits, measure-and-calculate levels and Arduino control. `assets/circuit-lab.js` now reads optional `CIRCUIT_GROUPS` and `CIRCUIT_TITLE`, so the junior page is unchanged.
- **Dashboard names for senior activities**: `data/game-names-lc.js` (loaded by `teacher.html` after the generated `data/game-names.js`).
- **Leaving Cert printables** on `resources.html`: formula and units sheet, symbols and colour code, revision checklist, exam plan and Section A grid, and WBS, network and fishbone templates. Link straight to one with `resources.html#print-lcformulas` (or `lcsymbols`, `lccheck`, `lcgrid`, `lcwbs`, `lcnet`, `lcfish`).
- **Mock papers**: `python3 tools/build-mocks.py` builds `mocks/senior-mock-N-paper.pdf` from past SEC questions in the bank. The marking schemes go to `build/` (not published). When you're ready to release them, copy them into `mocks/` and fill in `solutions` in `mocks.js`. Change the question lists at the top of the script to make new mocks.
- **Leaving Cert search** on Learn, Revise, Labs and Core notes: index in `data/search-lc.js`. Rebuild with `node tools/build-search-lc.js` after changing notes, labs or the bank.
- Revise: the tools sit in a collapsible menu (open on desktop, closed on phones). Practice is now quick quizzes, with full papers in the Exam builder.
- Older pages (Home, Learn, Revise, Junior Cycle topic and project pages) now use the same header as the rest of the site.
