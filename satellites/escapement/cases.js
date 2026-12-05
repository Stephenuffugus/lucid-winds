/* ESCAPEMENT: the five cases (rescue, 30 Nov). Written by hand; test/play.mjs proves every clock can be mended
 * and writes down how many wheels the shortest mend takes. Spec strings are read in train.js (parseSpec).
 * want = [hand turns, motor turns], or per beat of the pendulum (E), or strikes per turn of the minute hand (P).
 * motor = which way the motor turns (1 clockwise); dir = the hand must turn clockwise (the tower clock case). */
var ESC_CASES = [
 { key: 'kitchen', name: 'The kitchen clock', idea: 'A wheel changes the speed.',
   sentence: 'A small wheel turning a big one turns it slower. Every clock in the world starts from that.',
   clocks: [
  { spec: '10>?', bench: [40, 20], want: [1, 2], motor: -1, line: 'Fit the wheel that makes the hand keep time.' },
  { spec: '10>?', bench: [20, 10, 30], want: [1, 3], motor: -1, line: 'The hand must go slower still.' },
  { spec: '12>?', bench: [48, 24, 36], want: [1, 2], motor: -1, line: 'Twice the teeth turn half as fast.' },
  { spec: '?>40', bench: [20, 8, 10], want: [1, 4], motor: -1, line: 'Now the small wheel is missing.' },
  { spec: '?>?', bench: [16, 8, 32, 24], want: [1, 3], motor: -1, line: 'Both places are empty.' }
 ] },
 { key: 'mantel', name: 'The mantel clock', idea: 'Two wheels on one axle turn together.',
   sentence: 'Behind every clock face the hour hand turns twelve times slower than the minute hand. Two wheels on one axle do it in two steps.',
   clocks: [
  { spec: '10>20=10>?', bench: [30, 20, 40], want: [1, 4], motor: 1, line: 'Two wheels on one axle turn together.' },
  { spec: '10>30=?>40', bench: [10, 8, 20], want: [1, 6], motor: 1, line: 'The second step is missing its small wheel.' },
  { spec: '8>?=10>30', bench: [32, 16, 24], want: [1, 9], motor: 1, line: 'Now the first step.' },
  { spec: '10>?=10>?', bench: [60, 30, 40, 20], want: [1, 12], motor: 1, line: 'Two steps that make twelve.' },
  { spec: '?>?=10>?', bench: [12, 36, 40, 8, 30], want: [1, 12], motor: 1, line: 'The hour hand: once for twelve of the minute hand.' }
 ] },
 { key: 'tower', name: 'The tower clock', idea: 'Each pair of wheels turns the other way.',
   sentence: 'Wheels that mesh turn opposite ways, so a clockmaker adds a wheel between when the hand must turn the other way. It changes the direction and leaves the speed alone.',
   clocks: [
  { spec: '10>(?)>20', bench: [15, 25], want: [1, 2], motor: 1, dir: true, line: 'The hand runs backwards. Put a wheel between.' },
  { spec: '10>(?)>?', bench: [12, 30, 20], want: [1, 3], motor: 1, dir: true, line: 'Speed and direction, both.' },
  { spec: '?>(?)>36', bench: [9, 20, 18, 12], want: [1, 2], motor: 1, dir: true, line: 'The wheel between can be any size.' },
  { spec: '?>(?)>?', bench: [15, 10, 40, 20], want: [1, 4], motor: 1, dir: true, line: 'Three places, one tower clock.' }
 ] },
 { key: 'regulator', name: 'The tall clock', idea: 'The pendulum sets the beat.',
   sentence: 'The pendulum swings at a steady beat. Each swing there and back lets its wheel move one tooth. With 30 teeth and a pendulum that takes a second each way, the hand goes round once a minute.',
   clocks: [
  { spec: 'E?', bench: ['e15', 'e30', 'e60'], want: [1, 60], beat: 1, kind: 'esc', line: 'Each swing lets one tooth go. Which keeps time?' },
  { spec: 'E?', bench: ['e30', 'e45', 'e60'], want: [1, 120], beat: 0.5, kind: 'esc', line: 'A shorter pendulum swings faster.' },
  { spec: 'E15:8>?', bench: [24, 8, 16], want: [1, 60], beat: 1, kind: 'esc', line: 'A wheel with few teeth goes round fast. Slow it down.' },
  { spec: 'E?:10>?', bench: ['e15', 20, 'e30', 15, 30], want: [1, 90], beat: 2 / 3, kind: 'esc', line: 'Pick the pendulum\'s wheel, then one pair.' }
 ] },
 { key: 'striker', name: 'The striking clock', idea: 'Pins lift the hammer.',
   sentence: 'A wheel of pins lifts the hammer and lets it fall on the bell. Real striking clocks also count: one blow at one o’clock, twelve at noon.',
   clocks: [
  { spec: 'P?', bench: ['p2', 'p6', 'p4'], want: [4, 1], kind: 'strike', line: 'Ring the bell at every quarter.' },
  { spec: '10>?:P4', bench: [30, 40, 20], want: [1, 1], kind: 'strike', line: 'Ring it once, on the hour.' },
  { spec: '?>?:P6', bench: [20, 10, 30, 15], want: [2, 1], kind: 'strike', line: 'On the hour and the half hour.' },
  { spec: '?>?:P?', bench: [16, 8, 'p3', 24, 'p2', 32], want: [1, 1], kind: 'strike', line: 'Once an hour, from the pins up.' }
 ] }
];
if (typeof module !== 'undefined') module.exports = { ESC_CASES: ESC_CASES };
