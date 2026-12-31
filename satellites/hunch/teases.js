/* teases.js: what the guessers say while they know the word and will not tell yet. No page in here, so the lines can be tested alone.
   not: it keeps the secret. push: it wants more of a true part of the word ({p}). near: a wrong one, and it says that it is wrong ({n}).
   It never says the word, never says that it does not know, and never laughs at the drawing. */
window.HUNCH_TEASES = {
  critic: {
    not: ['Oh, I have it. Do go on.', 'I know. I am enjoying this.', 'My lips are sealed. For now.', 'I could say it. I shall not.', 'Got it. Finish your masterpiece.', 'I know, and I look very smug.', 'One does not rush a curtain call.'],
    push: ['More {p}. The public wants {p}.', 'Be generous with the {p}.', 'I came here for the {p}.', 'Bravo. Now, the {p}.', 'Act two needs more {p}.', 'Dare I ask for {p}?', 'Finish the {p}. I will wait.'],
    near: ['It is not {n}. I only like saying it.', 'I nearly wrote {n}. Silly pen.', 'Not {n}. My other eye thought so.', 'A lesser critic would say {n}.', 'Not {n}. Please, I have taste.', 'My cousin would say {n}. He is wrong.'] },
  noir: {
    not: ['I know who did it. Keep drawing.', 'Case solved. I like the suspense.', 'I have the name. I am not talking.', 'It is written in my little book.', 'I know. Act natural.', 'The answer is in my hat.', 'I cracked it. Pass the biscuits.'],
    push: ['Show me the {p}. For the file.', 'I still want to see the {p}.', 'Nobody leaves without the {p}.', 'One loose end. The {p}.', 'Follow the {p}.', 'The witness mentioned {p}.', 'Dust the {p} for prints.'],
    near: ['It is not {n}. I checked twice.', 'I let {n} go home. Wrong one.', '{n}? Wrong door.', 'Somebody wants me to say {n}. No.', 'Not {n}. The biscuits told me.', '{n} has an alibi.'] },
  sunny: {
    not: ['I know it, I know it. Not telling.', 'Eee, I have got it. Keep going.', 'I am holding it in. It tickles.', 'I know. It is so good. Go on.', 'My secret. Well, our secret.', 'I will tell you in a tiny bit.', 'I know. I want to see the end.'],
    push: ['Ooh, more {p} please.', 'Can I have more {p}? Please?', 'I love the {p}. More.', 'Do the {p}. Do the {p}.', 'Do not forget the {p}.', 'More {p} would make my day.', 'A little more on the {p}.'],
    near: ['It is not {n}, but hello {n}.', 'Not {n}. I waved at it anyway.', 'I almost said {n}. Giggle.', 'I could say {n}, but that is a fib.', 'Not {n}. Next time, maybe.', 'I like {n} too. Not today.'] },
  gremlin: {
    not: ['I know. I know. I will burst.', 'It is in my mouth. I will not spit.', 'Got it. Hid it in my sock.', 'I know and you cannot make me.', 'Secret. Secret. Secret.', 'I know. Bribe me with cheese.', 'I bit my tongue. It is still in.'],
    push: ['More {p}. More. More.', 'Gimme the {p}.', 'I want to chew the {p}.', 'Feed me {p}.', 'The {p}. Twice as big.', 'Who hid the {p}?', 'I will trade a sock for {p}.'],
    near: ['Not {n}. I ate that one.', '{n}. Ha. No. Tricked you.', 'I say {n} to be naughty.', 'It is not {n}. I sniffed it.', '{n}. Wrong on purpose.', 'My sock says {n}. Wrong, sock.'] },
  zen: {
    not: ['I know. The river does not hurry.', 'I have known since breakfast.', 'It is known. It is not yet said.', 'The bell waits. So do I.', 'I hold the answer like a warm cup.', 'I know. Hush. Listen to the pencil.', 'The secret sits. It is comfy.'],
    push: ['Breathe in. Draw the {p}.', 'The page longs for {p}.', 'First the {p}, then tea.', 'Be one with the {p}.', 'Slowly now. The {p}.', 'The wise one adds {p}.', 'The path leads to the {p}.'],
    near: ['It is not {n}. The tea says so.', 'The mist offers {n}. I bow, and no.', 'Not {n}. Let it float by.', 'In a dream it was {n}. I woke up.', 'Many would say {n}. Many are wrong.', 'Not {n}. I am at peace with that.'] }
};
/* a true part of every word on the cards, said so that both "more" and "the" can stand before it */
window.HUNCH_PARTS = {
  ladder: 'rungs', rainbow: 'stripes', 't-shirt': 'sleeves', banana: 'peel', pants: 'pockets', hourglass: 'sand', stairs: 'steps', crown: 'jewels', bicycle: 'spokes', door: 'hinges',
  star: 'points', sock: 'toes', hand: 'fingers', broom: 'bristles', apple: 'pips', bus: 'windows', eye: 'lashes', headphones: 'padding', snowflake: 'spikes', camera: 'buttons',
  diamond: 'sparkle', mountain: 'snow', envelope: 'stamps', guitar: 'strings', sailboat: 'waves', 'swing set': 'chains', cloud: 'fluff', hamburger: 'lettuce', bowtie: 'folds', tree: 'branches',
  skateboard: 'wheels', carrot: 'leaves', 'ice cream': 'drips', snowman: 'buttons', cookie: 'crumbs', octopus: 'arms', umbrella: 'spokes', pear: 'pips', rain: 'drops', 'hot air balloon': 'ropes',
  toothbrush: 'bristles', ear: 'wiggly bits', rollerskates: 'laces', tent: 'pegs', eyeglasses: 'lenses', penguin: 'flippers', butterfly: 'wings', 'teddy-bear': 'stuffing', strawberry: 'seeds', cup: 'steam',
  crocodile: 'teeth', book: 'pages', nose: 'nostrils', swan: 'feathers', grapes: 'stalks', 'traffic light': 'lamps', angel: 'feathers', flower: 'petals', television: 'buttons', lion: 'mane',
  lollipop: 'swirls', car: 'wheels', candle: 'wax', lightning: 'zigzags', 'smiley face': 'grin', 'hot dog': 'mustard', shark: 'teeth', mermaid: 'scales', backpack: 'straps', snake: 'wiggles',
  camel: 'humps', snail: 'swirls', giraffe: 'neck', popsicle: 'drips', table: 'legs', fish: 'scales', cactus: 'prickles', tooth: 'roots', house: 'windows', rabbit: 'ears',
  pencil: 'sharp bits', windmill: 'sails', train: 'wheels', sheep: 'wool', mushroom: 'spots', horse: 'mane', leaf: 'veins', donut: 'sprinkles', fork: 'prongs', sun: 'rays',
  lighthouse: 'stripes', panda: 'patches', zebra: 'stripes', pineapple: 'leaves', submarine: 'portholes', church: 'windows', helicopter: 'blades', bed: 'pillows', castle: 'towers', cat: 'whiskers',
  parachute: 'strings', 'soccer ball': 'patches', hedgehog: 'spines', basketball: 'lines', chair: 'legs', hammer: 'handle', sandwich: 'filling', teapot: 'spout', 'birthday cake': 'candles', 'flying saucer': 'lights',
  squirrel: 'tail', crab: 'claws', elephant: 'trunk', truck: 'wheels', hat: 'brim', pizza: 'cheese', spoon: 'shine', flamingo: 'legs', key: 'notches', spider: 'legs'
};
/* picks a line this guesser has not said in the last ten rounds. used: a plain object the page keeps for the sitting. round: a count that only goes up.
   turn: which tease of this round (1, 2, 3). near: a word said out loud, or ''. rnd: a number from 0 to 1. Gives '' when there is nothing new: then it keeps quiet. */
window.hunchTease = function (who, used, round, turn, word, near, rnd) {
  var T = window.HUNCH_TEASES[who] || window.HUNCH_TEASES.critic, part = window.HUNCH_PARTS[word], order = turn === 1 && round % 3 ? ['not', 'push', 'near'] : turn === 1 || turn === 2 ? ['push', 'near', 'not'] : ['near', 'not', 'push'];
  for (var i = 0; i < 3; i++) {
    var kind = order[i]; if ((kind === 'near' && !near) || (kind === 'push' && !part)) continue;
    var free = T[kind].filter(function (l) { return !(used[l] > round - 10) && (' ' + l.toLowerCase().replace(/[^a-z]+/g, ' ')).indexOf(' ' + word) < 0; }); if (!free.length) continue;
    var line = free[Math.min(free.length - 1, Math.floor(rnd * free.length))]; used[line] = round;
    return line.replace(/\{p\}/g, part || '').replace(/\{n\}/g, near || '').replace(/(^|[.?] )([a-z])/g, function (_, a, b) { return a + b.toUpperCase(); });
  }
  return '';
};
