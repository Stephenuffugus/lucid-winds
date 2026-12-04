/* The rooms, as text. The legend is in ROOMS.md.

   One room is one block: header lines ("key value"), then the Walker's room
   as it looks on screen (six rows, top of the screen first, the bank last),
   a waterline of nine dashes, then the Image's room as it looks on screen
   (six rows, the bank first, since it hangs upside down under the water).
   Lines starting with ";" are notes and are ignored.

   Paste the design team's grids over these; nothing else needs to change. */
(function (root) {
  var list = [
    { id: 'r1', text: [
      'name Together',
      'lag 0',
      'say Two figures, one above the water and one below. Both doors glow. Walk right.',
      '.........',
      '.........',
      '@........',
      '==.......',
      '===......',
      '====...*#',
      '---------',
      '====...*#',
      '===......',
      '==.......',
      '@........',
      '.........',
      '.........'
    ].join('\n') },
    { id: 'r2', text: [
      'name The stone',
      'lag 0',
      'say The Image starts two steps ahead. Water ends its bank on the right. A stone stands behind the Walker.',
      '.........',
      '.........',
      '.........',
      '.........',
      '#........',
      '#@....*..',
      '---------',
      '...@..*~~',
      '.........',
      '.........',
      '.........',
      '.........',
      '.........'
    ].join('\n') },
    { id: 'r3', text: [
      'name Apart',
      'lag 0',
      'say Both start in the same column. The doors are in different columns. A stone stands on the Image\'s bank.',
      '.........',
      '.........',
      '.........',
      '.........',
      '.........',
      '.@..*....',
      '---------',
      '.@*..#...',
      '.....#...',
      '.........',
      '.........',
      '.........',
      '.........'
    ].join('\n') },
    { id: 'r4', text: [
      'name The plate',
      'lag 0',
      'say A plate on the Image\'s bank opens a gate in the Walker\'s ladder. The Walker\'s door is at the top of the ladder.',
      '.........',
      '.....#*#.',
      '......H..',
      '......H..',
      '......A..',
      '.@....H..',
      '---------',
      '.@....a.*',
      '.........',
      '.........',
      '.........',
      '.........',
      '.........'
    ].join('\n') },
    { id: 'r5', text: [
      'name Two behind',
      'lag 2',
      'say The Image now moves two turns late. The arrows beside it show its next two moves.',
      '.........',
      '.........',
      '@........',
      '==.......',
      '===......',
      '====..*##',
      '---------',
      '====..*.#',
      '===......',
      '==.......',
      '@........',
      '.........',
      '.........'
    ].join('\n') },
    { id: 'r6', text: [
      'name Ahead of time',
      'lag 2',
      'say The Walker\'s plate, high on a ledge, opens the Image\'s gate. The Image comes two turns later.',
      '.........',
      '.........',
      '.........',
      '@..a.....',
      '====.....',
      '====...*#',
      '---------',
      '#@..A.*.#',
      '.........',
      '.........',
      '.........',
      '.........',
      '.........'
    ].join('\n') }
  ];
  var api = { list: list };
  if (typeof module === 'object' && module.exports) { module.exports = api; }
  else { root.UnderselfRooms = api; }
}(typeof self !== 'undefined' ? self : this));
