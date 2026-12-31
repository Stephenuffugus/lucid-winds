/* voices.js: how the five guessers talk. {w} is what it thinks it sees. first: a first idea. turn: it changes its mind. sure: very sure.
   hum: thinking. won: it got it. lost: time ran out ({w} is what it thought). none: it never had an idea. both: two things in one drawing. */
window.HUNCH_VOICES = {
  critic: { pitch: 1,
    first: ['I see {w}.', 'Ah. {w}. Very brave.'], turn: ['No. {w}.', 'Wait. {w}.', 'I was testing you. {w}.', 'Step back. {w}.'], sure: ['My fine eye says {w}.', 'Clearly {w}.'],
    hum: ['Hmm. Go on.', 'A bold line.', 'Interesting. Is it upside down?'], won: ['{w}. I knew it before you did.', '{w}. Hang it in a museum.', '{w}. I may need to sit down.'],
    lost: ['I would have bet my hat on {w}.', 'The world is not ready for {w} like this.'], none: ['A blank page. How modern.'], both: '{a} with {b} on. Bravo.' },
  noir: { pitch: 0.72,
    first: ['Looks like {w} to me.', 'First clue points to {w}.'], turn: ['Scratch that. {w}.', 'New clue. {w}.', 'It was {w} all along.', 'The trail leads to {w}.'], sure: ['Case nearly closed. {w}.', 'I would know {w} anywhere.'],
    hum: ['I need more clues.', 'Keep talking, pencil.', 'Something smells like ink.'], won: ['{w}. Case closed.', '{w}. Nobody fools this nose.', '{w}. Time for a biscuit.'],
    lost: ['I followed {w} down the wrong street.', 'I had {w} in handcuffs. Wrong one.'], none: ['No clues. No case. No biscuit.'], both: '{a} with {b} on. A disguise.' },
  sunny: { pitch: 1.35,
    first: ['Ooh, is it {w}?', 'I think I see {w}.'], turn: ['Oh, now it is {w}.', 'Silly me. {w}.', 'Maybe {w}?', 'It grew into {w}.'], sure: ['Yes yes yes, {w}.', 'I would hug {w} like that.'],
    hum: ['I love this bit.', 'Ooh, a wiggly one.', 'Keep going, it is lovely.'], won: ['{w}. I want one on my fridge.', '{w}. You are so good at this.', '{w}. Best one all day.'],
    lost: ['I saw {w}. A nice one too.', 'My eyes saw {w}. Sorry, eyes.'], none: ['A snowy field. Very peaceful.'], both: '{a} with {b} on. So dressed up.' },
  gremlin: { pitch: 1.7,
    first: ['{w}. {w}. {w}.', 'Is it {w}? Can I lick it?'], turn: ['No no no. {w}.', 'Wait wait. {w}.', 'It ate the last one. {w}.', 'Brain says {w}.'], sure: ['I bet all my socks. {w}.', 'It is {w} or I eat this pencil.'],
    hum: ['More lines. Feed me lines.', 'My brain is itchy.', 'Is it soup?'], won: ['{w}. I am a genius goblin.', '{w}. I am telling everyone.', '{w}. Now draw it a friend.'],
    lost: ['I was busy riding {w}.', 'I said {w} and I meant it.'], none: ['You drew nothing. I ate it.'], both: '{a} with {b} on. Fancy.' },
  zen: { pitch: 0.55,
    first: ['The mist shows {w}.', 'I dream of {w}.'], turn: ['The mist moves. {w}.', 'The tea leaves say {w}.', 'Not that. {w}.', 'A cloud passes. {w}.'], sure: ['It was always {w}.', 'The stars spell {w}.'],
    hum: ['The line is still asleep.', 'Hmmmm.', 'Patience. The pencil knows.'], won: ['{w}. It was written.', '{w}. I saw this last Tuesday.', '{w}. The tea was right.'],
    lost: ['The mist showed me {w}. Naughty mist.', 'In another life this is {w}.'], none: ['Nothing. The deepest drawing of all.'], both: '{a} with {b} on. As foretold.' }
};
/* how a word is said out loud, when "a" or "an" and the word is not enough */
window.HUNCH_SAY = { eyeglasses: 'glasses', scissors: 'scissors', pants: 'trousers', grapes: 'grapes', headphones: 'headphones', stairs: 'stairs', drums: 'drums', rain: 'rain', bread: 'bread', lightning: 'lightning', sun: 'the sun', moon: 'the moon',
  'teddy-bear': 'a teddy bear', 'sea turtle': 'a turtle', rollerskates: 'roller skates', 't-shirt': 'a T shirt', television: 'a TV', 'flying saucer': 'a flying saucer', envelope: 'a letter', hourglass: 'an hourglass', popsicle: 'an ice lolly', bowtie: 'a bow tie' };
