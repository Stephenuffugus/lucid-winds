/* The hall: nine doors to the nine picture puzzles. It only READS what each room keeps on this device
 * (lw:<room>:save and lw:<room>:tally) and never writes them, or anything else. */
(function () {
  'use strict';
  /* a working name; the owner names it (NOTES.md lists the other places the name is written) */
  var GAME_TITLE = 'Nine Rooms';
  /* the count a room shows before it has kept one: the size of its first set. `squares`: a room that shows no numeral.
     `keeps`: a room that opens a part played set where it was left; the others start their set again at nought */
  var ROOMS = { span: { n: 20, keeps: true }, yonder: { n: 10 }, crease: { n: 10 }, brim: { n: 12 }, glimpse: { n: 12 }, notch: { n: 12, squares: true },
    hush: { n: 18, keeps: true }, tint: { n: 20 }, gauge: { n: 20 } };

  /* the first door for a hand that has played nothing: the room whose first puzzle is one tap */
  var FIRST = 'brim';

  function read(room, key) {
    try { var v = JSON.parse(window.localStorage.getItem('lw:' + room + ':' + key)); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; }
  }
  /* { done, total, collected, finished, played } for one room, whatever is or is not stored */
  function state(room) {
    var t = read(room, 'tally'), s = read(room, 'save'), a = s.adapt || {};
    var ok = t.v === 1 && t.total > 0 && t.total <= 100;
    var total = ok ? Math.floor(t.total) : ROOMS[room].n;
    var done = ok ? Math.max(0, Math.min(total, Math.floor(t.done) || 0)) : 0;
    /* a room that starts a part played set again shows it as not begun, at the size it will open at */
    if (!ROOMS[room].keeps && done < total) { done = 0; total = ROOMS[room].n; }
    var collected = (Array.isArray(s.collect) ? s.collect.length : 0) + (a.settles > 0 ? a.settles : 0);
    /* a set played through: the tally counted one, or the room's own collection holds something a whole set earned
       (so a set played before the tally existed counts too) */
    return { done: done, total: total, collected: collected, finished: (ok && t.sets > 0) || collected > 0,
      played: (ok && t.ever > 0) || collected > 0 };
  }
  function squares(el, n, on) {
    el.textContent = '';
    for (var i = 0; i < n; i++) { var m = document.createElement('i'); if (i < on) m.className = 'on'; el.appendChild(m); }
  }
  function draw() {
    var finished = 0, doors = document.querySelectorAll('.door'), next = null, begun = null, played = false;
    for (var i = 0; i < doors.length; i++) {
      var door = doors[i], room = door.getAttribute('data-room'), st = state(room);
      var count = door.querySelector('.count'), mark = door.querySelector('.mark');
      if (ROOMS[room].squares) { count.className = 'count squares'; squares(count, st.total, st.done); }
      else count.textContent = st.done + ' of ' + st.total;
      if (mark) mark.setAttribute('class', st.collected > 0 ? 'mark has' : 'mark');
      door.querySelector('.done').hidden = !st.finished;
      door.setAttribute('data-finished', st.finished ? '1' : '0');
      door.setAttribute('aria-label', door.querySelector('.name').textContent + ', ' + st.done + ' of ' + st.total + (st.finished ? ', a set done' : ''));
      if (st.finished) finished++;
      else { if (!next) next = door; if (!begun && st.done > 0 && ROOMS[room].keeps) begun = door; }
      if (st.played) played = true;
    }
    /* the door to open next is lit: a part played room that keeps its place, else the first with no set done. Nothing
       played yet: FIRST, and a hand taps it */
    next = played ? begun || next : document.querySelector('.door[data-room="' + FIRST + '"]');
    for (i = 0; i < doors.length; i++) doors[i].classList.toggle('lit', doors[i] === next);
    var hand = document.getElementById('hand');
    if (!played) next.querySelector('.pic').appendChild(hand);
    if (played) hand.setAttribute('hidden', ''); else hand.removeAttribute('hidden');
    var total = document.getElementById('total');
    squares(total, doors.length, finished);
    var words = document.createElement('span');
    words.textContent = finished + ' of ' + doors.length;
    total.appendChild(words);
    total.setAttribute('aria-label', finished + ' of ' + doors.length + ' rooms with a set done');
  }

  document.title = GAME_TITLE;
  document.getElementById('title').textContent = GAME_TITLE;
  draw();
  /* coming back from a room can show the page as it was left; read again */
  window.addEventListener('pageshow', draw);
  window.addEventListener('storage', draw);
  /* the way back to the arcade, the fleet's own */
  document.getElementById('arcade').addEventListener('click', function (e) {
    var framed = false;
    try { framed = window.parent !== window; } catch (x) { framed = true; }
    if (framed) { e.preventDefault(); try { window.parent.postMessage({ sws: 'close' }, '*'); } catch (x) { /* nothing to close */ } return; }
    if (document.referrer.indexOf('/portal') >= 0 && history.length > 1) { e.preventDefault(); history.back(); }
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js?v=20261208b').catch(function () {});
  window.HALL = { ready: true, state: state };
})();
