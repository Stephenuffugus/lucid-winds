// Night seven's arrivals (handoff 8: no new tool; The Landlord; "Everything"). Same line format as n1.js; tick + cross <= 6900.
// The Landlord comes first, at 20 s, and crosses in 200 s: at the house by 220 s unless it is emptied. It walks straight down the
// middle whatever is in its way (landlord.js), so its line's column is always 3. Behind it, one of every visitor of the week, so
// what they lay and carry is the plain's ammunition for it (it feels each form only once).
export const N7 = [
  { tick: 600, type: 'The Landlord', col: 3, cross: 6000 }, // 20 s, at the table by 220 s
  { tick: 900, type: 'Usher', col: 1, cross: 3000 },         // 30 s, by 130 s
  { tick: 1500, type: 'Moth Choir', col: 5, cross: 2700 },   // 50 s, by 140 s
  { tick: 2100, type: 'The Tide', col: 2, cross: 2700 },     // 70 s, columns 1 to 3, by 160 s
  { tick: 2700, type: 'The Weather', col: 4, cross: 2700 },  // 90 s, by 180 s
  { tick: 3300, type: 'Twins', col: 1, cross: 2700 },        // 110 s, columns 1 and 5, by 200 s
  { tick: 3900, type: 'The Creditor', col: 0, cross: 2400 }, // 130 s, by 210 s
  { tick: 4500, type: 'The Appetite', col: 6, cross: 2100 }, // 150 s, by 220 s
];
