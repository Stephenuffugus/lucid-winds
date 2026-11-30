/* ESCAPEMENT levels. WRITTEN BY tools/gen-levels.mjs, do not edit by hand: change the specs and run it again.
 * t = [hand turns, crank turns], n = stages, opt = fewest teeth of any answer (the solver checked every one). */
var ESC_CHAPTERS = [
 {
  "name": "The hour hand",
  "intro": "A clock needs a short hand that goes round once while the long hand goes round 12 times.",
  "mech": "motion",
  "ratio": [
   1,
   12
  ],
  "sentence": "This is the motion work behind every clock face: the hour hand goes round once while the minute hand goes round 12 times."
 },
 {
  "name": "The seconds",
  "intro": "A seconds hand must go round 60 times while the minute hand goes round once.",
  "mech": "seconds",
  "ratio": [
   1,
   60
  ],
  "sentence": "This is a seconds train: the seconds hand goes round 60 times while the minute hand goes round once."
 },
 {
  "name": "The day dial",
  "intro": "Some clocks show the sun and the moon on a dial that goes round once a day.",
  "mech": "day",
  "ratio": [
   1,
   24
  ],
  "sentence": "This is a 24 hour dial: the minute hand goes round 24 times while the sun and moon go round once, one whole day."
 },
 {
  "name": "The moon",
  "intro": "A moon wheel needs a number that does not split up: 59.",
  "mech": "moon",
  "ratio": [
   1,
   59
  ],
  "sentence": "This is a moon phase: the disc with two moons goes round once in 59 days, so the moon in the window grows and shrinks every 29 and a half days.",
  "note": "The real moon takes 29 days, 12 hours and 44 minutes, so this dial slips one day behind in about two and a half years. Real watches push the 59 wheel on by one tooth a day with a single finger."
 },
 {
  "name": "The music box",
  "intro": "A music box drum turns slowly. A little fan must spin fast to keep the tune even.",
  "mech": "music",
  "ratio": [
   120,
   1
  ],
  "sentence": "This is a music box governor: the little fan spins 120 times for each turn of the drum and pushes on the air, so the tune never rushes."
 }
];
var ESC_LEVELS = [
 {"ch":0,"t":[1,2],"n":1,"tray":[8,16,12,20],"b":"Fill the two slots so the hand turns once while the crank turns twice.","goal":"2 crank turns, 1 hand turn.","opt":24,"sols":1,"traps":4,"compound":false,"score":7,"end":false},
 {"ch":0,"t":[1,3],"n":1,"tray":[15,30,10,60],"b":"Small gear turns big gear: it slows down. Make it 3 times slower.","goal":"3 crank turns, 1 hand turn.","opt":40,"sols":1,"traps":2,"compound":false,"score":6,"end":false},
 {"ch":0,"t":[1,4],"n":1,"tray":[10,40,20,72,40],"b":"Make the hand turn once for every 4 turns of the crank.","goal":"4 crank turns, 1 hand turn.","opt":50,"sols":1,"traps":1,"compound":false,"score":5,"end":false},
 {"ch":0,"t":[3,1],"n":1,"tray":[7,32,7,42,14],"b":"Now the other way. Big gear turns small gear: it speeds up.","goal":"1 crank turn, 3 hand turns.","opt":56,"sols":1,"traps":3,"compound":false,"score":7.5,"end":false},
 {"ch":0,"t":[2,3],"n":1,"tray":[28,9,56,28,42],"b":"Make the hand turn 2 times while the crank turns 3 times.","goal":"3 crank turns, 2 hand turns.","opt":70,"sols":1,"traps":1,"compound":false,"score":5,"end":false},
 {"ch":0,"t":[1,6],"n":2,"tray":[32,7,7,16,21,21],"b":"Two pairs. The second pair slows it down again: 2 times 3 is 6.","goal":"6 crank turns, 1 hand turn.","opt":76,"sols":1,"traps":4,"compound":true,"score":8,"end":false},
 {"ch":0,"t":[1,8],"n":2,"tray":[18,30,15,72,64,28],"b":"Make the hand turn once for every 8 turns of the crank.","goal":"8 crank turns, 1 hand turn.","opt":135,"sols":1,"traps":11,"compound":true,"score":9,"end":false},
 {"ch":0,"t":[1,12],"n":2,"tray":[24,18,6,24,6,30],"b":"Twelve is 3 times 4, or 2 times 6. Before you fit the first pair, find a second pair on the bench that can finish the job.","goal":"12 crank turns, 1 hand turn.","opt":54,"sols":1,"traps":7,"compound":true,"score":8.5,"end":false},
 {"ch":0,"t":[1,18],"n":2,"tray":[36,7,8,24,40,8,10],"b":"Eighteen is 2 times 9, or 3 times 6. Plan both pairs first.","goal":"18 crank turns, 1 hand turn.","opt":94,"sols":1,"traps":14,"compound":true,"score":9,"end":false},
 {"ch":0,"t":[1,12],"n":2,"tray":[12,36,10,40,8,30,16],"b":"The hour hand. One turn for every 12 turns of the minute hand.","goal":"12 crank turns, 1 hand turn.","opt":98,"sols":1,"traps":17,"compound":true,"score":9.5,"end":true},
 {"ch":1,"t":[1,5],"n":1,"tray":[60,50,40,12,9],"b":"Make the hand turn once for every 5 turns of the crank.","goal":"5 crank turns, 1 hand turn.","opt":72,"sols":1,"traps":3,"compound":false,"score":7.5,"end":false},
 {"ch":1,"t":[1,10],"n":2,"tray":[40,56,8,8,50,25],"b":"Make the hand turn once for every 10 turns of the crank.","goal":"10 crank turns, 1 hand turn.","opt":123,"sols":1,"traps":8,"compound":true,"score":8.5,"end":false},
 {"ch":1,"t":[2,5],"n":1,"tray":[48,60,12,12,21,24],"b":"Make the hand turn 2 times while the crank turns 5 times.","goal":"5 crank turns, 2 hand turns.","opt":84,"sols":1,"traps":6,"compound":false,"score":8,"end":false},
 {"ch":1,"t":[1,15],"n":2,"tray":[15,9,32,54,6,15],"b":"Make the hand turn once for every 15 turns of the crank.","goal":"15 crank turns, 1 hand turn.","opt":84,"sols":1,"traps":8,"compound":true,"score":8.5,"end":false},
 {"ch":1,"t":[1,20],"n":2,"tray":[27,60,40,15,15,8,45],"b":"Make the hand turn once for every 20 turns of the crank.","goal":"20 crank turns, 1 hand turn.","opt":123,"sols":1,"traps":14,"compound":true,"score":9,"end":false},
 {"ch":1,"t":[1,30],"n":2,"tray":[20,45,6,9,32,8,36],"b":"Make the hand turn once for every 30 turns of the crank.","goal":"30 crank turns, 1 hand turn.","opt":91,"sols":2,"traps":14,"compound":true,"score":7.5,"end":false},
 {"ch":1,"t":[1,40],"n":3,"tray":[12,24,60,15,8,48,20,12],"b":"Three pairs now. Each one slows it down again.","goal":"40 crank turns, 1 hand turn.","opt":163,"sols":1,"traps":15,"compound":true,"score":10.5,"end":false},
 {"ch":1,"t":[1,60],"n":2,"tray":[8,60,8,64,10,48,12],"b":"Sixty to one. No single pair can do it alone.","goal":"60 crank turns, 1 hand turn.","opt":140,"sols":1,"traps":16,"compound":true,"score":9.5,"end":true},
 {"ch":2,"t":[2,1],"n":1,"tray":[56,15,30,16,8],"b":"Make the hand spin 2 times for one turn of the crank.","goal":"1 crank turn, 2 hand turns.","opt":24,"sols":2,"traps":4,"compound":false,"score":5.5,"end":false},
 {"ch":2,"t":[1,9],"n":2,"tray":[6,18,42,36,14,36],"b":"Make the hand turn once for every 9 turns of the crank.","goal":"9 crank turns, 1 hand turn.","opt":80,"sols":1,"traps":10,"compound":true,"score":9,"end":false},
 {"ch":2,"t":[3,2],"n":1,"tray":[35,6,45,18,24,36],"b":"Make the hand turn 3 times while the crank turns 2 times.","goal":"1 crank turns, 3 hand turns.","opt":60,"sols":1,"traps":5,"compound":false,"score":8,"end":false},
 {"ch":2,"t":[1,16],"n":2,"tray":[16,24,64,32,8,32,8],"b":"Make the hand turn once for every 16 turns of the crank.","goal":"16 crank turns, 1 hand turn.","opt":80,"sols":3,"traps":8,"compound":true,"score":7.5,"end":false},
 {"ch":2,"t":[1,18],"n":2,"tray":[9,9,12,72,48,36,16],"b":"Make the hand turn once for every 18 turns of the crank.","goal":"18 crank turns, 1 hand turn.","opt":133,"sols":2,"traps":11,"compound":true,"score":7,"end":false},
 {"ch":2,"t":[4,3],"n":2,"tray":[54,21,15,45,27,30,9],"b":"One pair slows, one pair speeds up. Find 4 hand turns for 3 crank turns.","goal":"1 crank turns, 4 hand turns.","opt":156,"sols":1,"traps":1,"compound":true,"score":7.5,"end":false},
 {"ch":2,"t":[1,36],"n":3,"tray":[6,20,32,30,56,60,42,54],"b":"Make the hand turn once for every 36 turns of the crank.","goal":"36 crank turns, 1 hand turn.","opt":238,"sols":1,"traps":19,"compound":true,"score":11,"end":false},
 {"ch":2,"t":[1,24],"n":3,"tray":[8,32,10,30,12,24,9,36],"b":"The day dial. 24 turns of the minute hand for one turn of the sun and moon.","goal":"24 crank turns, 1 hand turn.","opt":116,"sols":2,"traps":14,"compound":true,"score":9,"end":true},
 {"ch":3,"t":[1,7],"n":1,"tray":[9,63,60,10,7],"b":"Seven does not split up. Look for a wheel that 7 goes into.","goal":"7 crank turns, 1 hand turn.","opt":72,"sols":1,"traps":3,"compound":false,"score":8.5,"end":false},
 {"ch":3,"t":[2,7],"n":1,"tray":[36,60,6,21,12,10],"b":"Make the hand turn 2 times while the crank turns 7 times.","goal":"7 crank turns, 2 hand turns.","opt":27,"sols":1,"traps":4,"compound":false,"score":9,"end":false},
 {"ch":3,"t":[1,14],"n":2,"tray":[28,7,14,48,56,8],"b":"Make the hand turn once for every 14 turns of the crank.","goal":"14 crank turns, 1 hand turn.","opt":85,"sols":2,"traps":8,"compound":true,"score":8.5,"end":false},
 {"ch":3,"t":[3,7],"n":2,"tray":[20,30,36,8,24,18,35],"b":"Make the hand turn 3 times while the crank turns 7 times.","goal":"7 crank turns, 3 hand turns.","opt":97,"sols":2,"traps":9,"compound":true,"score":8.5,"end":false},
 {"ch":3,"t":[1,21],"n":2,"tray":[12,14,7,42,18,6,42],"b":"Make the hand turn once for every 21 turns of the crank.","goal":"21 crank turns, 1 hand turn.","opt":103,"sols":2,"traps":12,"compound":true,"score":8.5,"end":false},
 {"ch":3,"t":[1,29],"n":2,"tray":[6,58,8,24,10,29,12],"b":"Twenty nine. A 58 wheel is two 29s.","goal":"29 crank turns, 1 hand turn.","opt":96,"sols":1,"traps":17,"compound":true,"score":10.5,"end":false},
 {"ch":3,"t":[1,35],"n":2,"tray":[12,60,12,6,72,24,35],"b":"Make the hand turn once for every 35 turns of the crank.","goal":"35 crank turns, 1 hand turn.","opt":125,"sols":1,"traps":14,"compound":true,"score":10,"end":false},
 {"ch":3,"t":[1,59],"n":2,"tray":[6,59,10,60,8,12,48],"b":"The moon wheel has 59 teeth. One turn every 59 days.","goal":"59 crank turns, 1 hand turn.","opt":121,"sols":2,"traps":14,"compound":true,"score":8.5,"end":true},
 {"ch":4,"t":[5,1],"n":1,"tray":[45,10,9,9,32],"b":"A music box runs fast. Big wheels drive small ones now.","goal":"1 crank turn, 5 hand turns.","opt":54,"sols":1,"traps":4,"compound":false,"score":7,"end":false},
 {"ch":4,"t":[6,1],"n":1,"tray":[50,9,50,54,27,10],"b":"Make the hand spin 6 times for one turn of the crank.","goal":"1 crank turn, 6 hand turns.","opt":63,"sols":1,"traps":5,"compound":false,"score":8,"end":false},
 {"ch":4,"t":[12,1],"n":2,"tray":[9,36,72,24,8,40],"b":"Make the hand spin 12 times for one turn of the crank.","goal":"1 crank turn, 12 hand turns.","opt":77,"sols":2,"traps":8,"compound":true,"score":7.5,"end":false},
 {"ch":4,"t":[15,2],"n":2,"tray":[50,14,14,18,45,42,10],"b":"Make the hand turn 15 times while the crank turns 2 times.","goal":"1 crank turns, 15 hand turns.","opt":119,"sols":1,"traps":14,"compound":true,"score":9,"end":false},
 {"ch":4,"t":[20,1],"n":2,"tray":[32,72,60,12,27,24,8],"b":"Make the hand spin 20 times for one turn of the crank.","goal":"1 crank turn, 20 hand turns.","opt":112,"sols":2,"traps":14,"compound":true,"score":7.5,"end":false},
 {"ch":4,"t":[32,1],"n":2,"tray":[45,64,12,35,9,8,10],"b":"Make the hand spin 32 times for one turn of the crank.","goal":"1 crank turn, 32 hand turns.","opt":128,"sols":1,"traps":17,"compound":true,"score":9.5,"end":false},
 {"ch":4,"t":[40,1],"n":3,"tray":[40,8,9,30,15,9,40,54],"b":"Make the hand spin 40 times for one turn of the crank.","goal":"1 crank turn, 40 hand turns.","opt":181,"sols":1,"traps":14,"compound":true,"score":10.5,"end":false},
 {"ch":4,"t":[120,1],"n":3,"tray":[60,8,48,6,16,8,64,12],"b":"The fan must spin 120 times for one turn of the drum.","goal":"1 crank turn, 120 hand turns.","opt":146,"sols":3,"traps":6,"compound":true,"score":9,"end":true}
];
if (typeof module !== 'undefined') module.exports = { ESC_CHAPTERS: ESC_CHAPTERS, ESC_LEVELS: ESC_LEVELS };
