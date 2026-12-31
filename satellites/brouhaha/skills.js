/* The skill tree. Shared by every fighter you play. The rules read f.skills[id]; nothing else.
   col and row place a node on the board. need is the node above it. */
export const SKILLS = {
  counter: { name: 'Counter', col: 1, row: 0, cost: 1, line: 'Press left just before a hit lands and your fighter answers in their own way.' },
  slip:    { name: 'Slippery', col: 0, row: 1, cost: 1, need: 'counter', line: 'Hopping back dodges for longer.' },
  soles:   { name: 'Rubber Soles', col: 0, row: 2, cost: 2, need: 'slip', line: 'Swipe at them in the middle of a hop to spring straight back in.' },
  encore:  { name: 'Encore', col: 0, row: 3, cost: 3, need: 'soles', line: 'Hits after a counter no longer lose their punch.' },
  route2:  { name: 'Practiced', col: 1, row: 1, cost: 1, need: 'counter', line: 'Your fighter\'s own combo ends 35% harder.' },
  route3:  { name: 'Second Nature', col: 1, row: 2, cost: 2, need: 'route2', line: 'Your fighter\'s own combo also gives a quarter bar.' },
  juggle:  { name: 'Keep It Up', col: 1, row: 3, cost: 3, need: 'route3', line: 'One more hit on anyone in the air.' },
  wall:    { name: 'Wall Work', col: 1, row: 4, cost: 3, need: 'juggle', line: 'They stick to the boards for longer.' },
  showman: { name: 'Showman', col: 2, row: 1, cost: 1, need: 'counter', line: 'Your bars fill a little faster.' },
  start:   { name: 'Warmed Up', col: 2, row: 2, cost: 2, need: 'showman', line: 'Start every fight with half a bar.' },
  sturdy:  { name: 'Thick Skull', col: 2, row: 3, cost: 2, need: 'start', line: 'Stuns wear off a quarter sooner.' },
  last:    { name: 'Last Laugh', col: 2, row: 4, cost: 3, need: 'sturdy', line: 'Specials hit harder when you are nearly out.' }
};
export const ALL = Object.fromEntries(Object.keys(SKILLS).map(k => [k, 1]));
export const RIVAL = [{}, { counter: 1, route2: 1 }, ALL];
