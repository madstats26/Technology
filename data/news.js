/* Tech in the news. One entry per story, newest first.
   status: "published" shows on the board; "draft" only shows at news.html?drafts=1 for Mr Madden to check.
   To publish a draft, change its status to "published". Write stories in our own words and always link the source. */
var NEWS = [
 {id:"2026-12-celtic", date:"2026-12-05", status:"published", title:"The Celtic Interconnector's Irish converter station is switched on",
  tags:["Energy","Electricity","Structures"],
  text:"The Celtic Interconnector will link the electricity grids of Ireland and France with a high-voltage direct current (HVDC) cable of about 575 km, running from east Cork to Brittany, and will be able to move 700 MW either way. In December 2026 the converter station on the Irish side was energised for the first time. Offshore, 84 km of cable has been buried in Irish waters and 97 km in French waters, with more burial and protection work planned for early 2027.",
  why:"This exact project was Section B, Question 3 on the 2026 paper: HVDC, conductors and insulators, power loss in cables, and AC versus DC. A converter station changes AC from the grid into DC for the long undersea cable, because DC loses less energy over long distances, then back to AC at the far end.",
  q:"Why is DC used for the undersea cable when our homes use AC? Give two reasons.",
  link:["Core notes: energy and electricity","senior-learn.html#core"],
  src:[["pv magazine, 5 Dec 2026","https://www.pv-magazine.com/2026/12/05/french-irish-interconnector-reaches-milestone-as-converter-station-goes-online/"],["EirGrid: Celtic Interconnector","https://www.eirgrid.ie/celticinterconnector"]]},
 {id:"2026-12-nbp", date:"2026-12-01", status:"published", title:"Rural fibre broadband: 200,000 homes, farms and businesses now connected",
  tags:["ICT","Networks"],
  text:"National Broadband Ireland, the company building the State's National Broadband Plan, says about 200,000 rural premises are now connected to its fibre network. The network has now passed around 546,000 premises (they can order fibre if they want it), more than the 537,000 in the original 2019 contract, and the main build is due to finish around the end of 2026.",
  why:"Fibre optic broadband is a regular ICT question: light pulses in glass give very high bandwidth with low signal loss over long distances, and no electrical interference. 'Passed' and 'connected' are different: passed means the fibre runs outside, connected means the premises has signed up and is using it.",
  q:"Give two advantages of fibre optic cable over copper for rural broadband, and one reason a farm might still not connect.",
  link:["ICT option notes: networks","senior-options.html#ict-net"],
  src:[["Agriland, 1 Dec 2026","https://www.agriland.ie/farming-news/200000-irish-homes-and-farms-now-connected-to-high-speed-broadband/"],["gov.ie: National Broadband Plan","https://www.gov.ie/en/department-of-culture-communications-and-sport/publications/rollout-of-the-national-broadband-plan/"]]}
];
