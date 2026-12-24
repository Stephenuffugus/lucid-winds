// ═══════════════════════════════════════════════════════════════════════════
// THE BOARDS (24 Dec 2026): the board games' half of the game table.
//
// games/_table.js is the room: walnut, lamp, motion, sound. This file lays a real
// board on it for each board game and dresses that game's own squares and pieces.
//
// ⛔ A SKIN, NEVER A RULE. Nothing here reads or changes a score, a save, a move or
// a level. It styles what the game already drew, and tells the table which
// elements are pieces so they can travel. A game that is not listed is untouched.
// Several of these games are copies extracted from index.html (games/_inline/):
// those files are never edited; everything they need is here.
//
// Load order on a page: play/shell.js, games/_table.js, games/_boards.js,
// games/boards/<id>.js (that game's own skin), the game.
// Pictures: assets/table-kit/ (baked; the bake recipes are in LOOK.md).
// ES5 only.
// ═══════════════════════════════════════════════════════════════════════════
(function(global){
'use strict';
var T=global.LW_TABLE, P=global.LW_PLAY||{}; if(!T)return;
var D='assets/table-kit/', H='html.cd-lamp ';
var B={};
// the baked discs, dice and pebbles: which picture of the strip is which
var DISC={light:0,dark:1,lightKing:2,darkKing:3,black:4,ivory:5,goBlack:6,goWhite:7,bgLight:8,bgDark:9};
var PEB={red:0,amber:1,green:2,blue:3,violet:4,white:5,rose:6,teal:7,black:8,orange:9};
function all(ag,q){ return [].slice.call(ag.querySelectorAll(q)); }
function pieces(q,kind,up){
  return function(ag){ var out=[], e=all(ag,q); for(var i=0;i<e.length;i++){ if(e[i].classList.contains('bk-gh'))continue; var r=e[i].getBoundingClientRect(); if(r.width)out.push({t:kind(e[i]),el:e[i],r:r,up:up?up(e[i]):true}); } return out; };
}
// a piece that was taken stays where it stood until the taker lands, then goes
function taken(p,ghost,gone,on){
  var par=p.home; if(!par||!par.isConnected)return;
  var g=p.el.isConnected?p.el.cloneNode(true):p.el; g.classList.add('bk-gh'); g.removeAttribute('id'); g.style.zIndex='0';
  if(g.getAnimations)g.getAnimations().forEach(function(a){ a.cancel(); });
  par.insertBefore(g,par.firstChild);
  g.animate([{opacity:1,scale:'1',translate:'0 0'},{opacity:1,scale:'1',translate:'0 0',offset:0.55},{opacity:0,scale:'.8',translate:'14px 6px'}],{duration:420,easing:'ease-in',fill:'both'}); gone(g,430);
}
// where a square's middle is, so a taken piece can be put back on the square it stood on
function cellAt(sel,r){
  var c=document.querySelectorAll(sel), x=r.left+r.width/2, i, b, best=null, bd=1e9;
  for(i=0;i<c.length;i++){ b=c[i].getBoundingClientRect(); var d=Math.abs(b.left+b.width/2-x)+Math.abs(b.top+b.height/2-(r.top+r.height*0.68)); if(d<bd){ bd=d; best=c[i]; } }
  return bd<20?best:null;
}
function words(room){
  var a=document.getElementById('fg-ag'), f=room.firstElementChild; if(!a||!f)return;
  var d=Math.max(0,Math.min(400,f.getBoundingClientRect().top-room.getBoundingClientRect().top-6)); d=Math.round(d)+'px';
  if(a.style.getPropertyValue('--bk-dn')!==d)a.style.setProperty('--bk-dn',d);
}
// one screen for a game that was built as a long page: the board goes into a room that
// takes every spare pixel, its odd buttons join the button row, its lines of small
// print sit together. The game's own elements are moved, never copied or replaced.
function stage(ag,me){
  if(ag.querySelector('.bk-room'))return; var b=me.stage&&ag.querySelector(me.stage); if(!b)return;
  var top=b; while(top.parentNode!==ag)top=top.parentNode;
  var room=document.createElement('div'); room.className='bk-room'; ag.insertBefore(room,top); room.appendChild(top);
  var row=ag.querySelector('.gcr'), i, e, m=me.move||[];
  if(row)for(i=m.length-1;i>=0;i--){ e=ag.querySelector(m[i]); if(e&&!row.contains(e))row.insertBefore(e,row.firstChild); }
  var notes=null, kids=[].slice.call(ag.children);
  for(i=0;i<kids.length;i++){ e=kids[i]; if(e===room||e===row||/\b(gu-bar|gm|gcr)\b/.test(e.className)||e.id==='_gm'||e.nodeName==='STYLE')continue; if(!e.textContent.trim()&&!e.querySelector('canvas,img,svg')&&!e.id){ e.style.display='none'; continue; }
    if(!notes){ notes=document.createElement('div'); notes.className='bk-notes'; ag.insertBefore(notes,room); } notes.appendChild(e); }
  T.still(); T.relayout();
}
function drop(c,travel){ return travel(c,0,0,{drop:22,d:210}); }

// the part every board shares: one screen, no page scroll, the board as large as the room allows
var BASE=''
  +'html.cd-lamp body{overflow-x:clip}'
  +H+'#fg-ag{padding:4px 6px 8px!important}'
  +H+'.bk-room{container-type:size;display:flex!important;flex-direction:column;align-items:center;justify-content:center;padding:0!important}'
  +'html.cd-lamp.shell-locked-fill #fg-ag>*:not(.bk-room){flex:0 0 auto!important}html.cd-lamp.shell-locked-fill #fg-ag>.bk-room{flex:1 1 0!important;min-height:0;width:100%}'
  +H+'.bk-notes{display:flex;flex-direction:column;align-items:center;text-align:center;gap:1px;font-family:TableSerif,Georgia,serif!important;color:#f3dcb4!important;text-shadow:0 1px 2px rgba(0,0,0,.7)}'+H+'.bk-notes *{font-family:inherit!important;letter-spacing:0!important}'+H+'.bk-notes>*{color:#f3dcb4!important;opacity:1!important}'
  +H+'.gm{font-size:15px!important}'
  +H+'.bk-gh{pointer-events:none}'
  +H+'#fg-ag .gb-new{display:inline-flex!important;align-items:center;justify-content:center;min-height:48px;padding:0 6px!important;border-radius:12px;border:1px solid #b98a3e!important;background:linear-gradient(180deg,#6d4326,#432512)!important;box-shadow:inset 0 1px 0 rgba(255,220,160,.28),0 3px 7px rgba(0,0,0,.45)!important;font:600 14px TableSerif,Georgia,serif!important;color:#ffeccb!important;text-shadow:0 1px 1px rgba(0,0,0,.6)}'
  +H+'#fg-ag .gb-new img{display:none!important}'+H+'#fg-ag .gb-new::after{content:"New game"}'
  // the words stand right above the board, wherever the room put it
  +'@media (orientation:portrait),(min-height:521px){'+H+'#fg-ag>.gu-bar,'+H+'#fg-ag>.gm,'+H+'#fg-ag>.bk-notes{translate:0 var(--bk-dn,0px)}}'
  +H+'#fg-ag .gcr .gb,'+H+'#fg-ag .gcr .gsl{font-size:13px!important;padding-left:4px!important;padding-right:4px!important}'
  +'html.cd-lamp.shell-locked-fill #fg-ag #_gm{font-size:15px!important;font-weight:600}'
  +H+'#fg-ag .gu-bar .gu-left{text-align:inherit}'
  +'html.cd-lamp.shell-locked-fill #fg-ag .gu-bar{font-size:12.5px!important}'
  // a phone on its side: the words stand at the left of the board, so the board gets the height
  +'@media (orientation:landscape) and (max-height:520px){'+H+'#fg-ag{position:relative}'
  +H+'#fg-ag>.gu-bar,'+H+'#fg-ag>.gm{position:absolute!important;left:14px;width:150px;height:auto!important;white-space:normal!important;text-align:left!important;line-height:1.3!important;overflow:visible!important;padding:0!important;z-index:3}'
  +H+'#fg-ag>.gu-bar{top:12px}'+H+'#fg-ag>.gm{top:46px;min-height:0!important}'
  +H+'#fg-ag>.bk-notes{position:absolute!important;left:14px;width:150px;top:92px;align-items:flex-start;text-align:left;z-index:2}'+H+'.bk-notes>*{max-width:160px;flex-wrap:wrap!important;justify-content:flex-start!important;gap:2px 8px!important;text-align:left!important;padding:0!important;margin:0 0 8px!important}}';

// ── start: a skin file calls LW_BOARDS.add(id, def); only the page's own game takes effect ──
global.LW_BOARDS={ all:B, D:D, H:H, T:T, on:function(id){ return !!(B[id||P.id]&&T.pref()==='lamp'); }, man:function(c,t){ return B.chess?B.chess.man(c,t):''; },
  pieces:pieces, taken:taken, cellAt:cellAt, drop:drop, disc:function(n){ return strip('discs',DISC[n],10); }, die:function(n){ return strip('dice',n-1,6); }, pebble:function(n){ return strip('pebbles',PEB[n],10); },
  add:function(id,me){ B[id]=me; if(id===P.id)start(me); } };
// css for one picture out of a baked strip
function strip(f,i,n){ return 'background:url('+D+f+'.webp) '+(i*100/(n-1)).toFixed(3)+'% 0/'+(n*100)+'% 100% no-repeat'; }
function start(me){
  if(T.pref()!=='lamp')return;
  if(me.lock&&!P.lock)P.lock=me.lock;
  var st=document.createElement('style'); st.id='bk-css'; st.textContent=BASE+(me.css||''); document.head.appendChild(st);
  var r=me.reg||{}, o={id:P.id,kind:'board'}; for(var k in r)o[k]=r[k];
  var af=o.after;
  o.after=function(c){
    var ag=document.getElementById('fg-ag'); if(me.stage&&ag)stage(ag,me); var e=me.room?document.querySelector(me.room):(me.stage&&ag&&ag.querySelector('.bk-room'));
    if(e&&!e.classList.contains('bk-room')){ e.classList.add('bk-room'); T.still(); T.relayout(); }
    if(me.dress&&ag)me.dress(ag); if(e)words(e); if(af)af(c);
  };
  T.register(o);
}
})(window);
