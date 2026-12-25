// SIX TABLES (25 Dec 2026). Klondike's ladder is a walk through six rooms: Pine, Oak, Cherry,
// Walnut, Ebony, Brass. Each has its own wood, cloth, card back and two small things left lying
// on it, and ten proved deals (games/_roads.js). This file holds the rooms and the screen where
// a table and a deal are chosen; the rules of the ladder stay with the game that uses it.
//   LW_ROOMS.sit(i)      dress the table as room i
//   LW_ROOMS.open(o)     the choosing screen (an overlay with the id LWPS, like every sheet here)
//   LW_ROOMS.idea(tag)   what sets a deal apart, and what to do about it
(function(){
'use strict';
var K='assets/table-kit/';
var ROOMS=[
  {id:'pine',aim:'Empty a column early. The last two are hard',  name:'Pine',  cloth:'#2d6b48',deep:'#17402a',back:'pine',  wood:'wood-pine',  a:'pine-a',  b:'pine-b',  edge:'#6b4420',lamp:[0.95,-0.1],paper:'#fdf8ea'},
  {id:'oak',aim:'Spare the deck. The last two are hard',   name:'Oak',   cloth:'#2f5479',deep:'#1a3350',back:'oak',   wood:'wood-oak',   a:'oak-a',   b:'oak-b',   edge:'#54371c',lamp:[-0.05,0.92],paper:'#fff3d9'},
  {id:'cherry',aim:'One suit home first. The last two are hard',name:'Cherry',cloth:'#5c4268',deep:'#38253f',back:'cherry',wood:'wood-cherry',a:'cherry-a',b:'cherry-b',edge:'#4c1f14',lamp:[0.1,-0.2],paper:'#fffaf4'},
  {id:'walnut',aim:'Clear the columns, or hold cards back',name:'Walnut',cloth:'#7a2f2d',deep:'#4a1817',back:'walnut',wood:'table',      a:'walnut-a',b:'walnut-b',edge:'#3a2113',lamp:[-0.1,-0.1],paper:'#fdf3df'},
  {id:'ebony',aim:'Mixed goals first, then hold cards back', name:'Ebony', cloth:'#1f5c5a',deep:'#0f3534',back:'ebony', wood:'wood-ebony', a:'ebony-a', b:'ebony-b', edge:'#17110e',lamp:[1.05,0.0],paper:'#f4f7f2'},
  {id:'brass',aim:'Every goal, on the hardest deals', name:'Brass', cloth:'#2f4482',deep:'#1a2752',back:'brass', wood:'wood-brass', a:'brass-a', b:'brass-b', edge:'#4e3510',lamp:[0.3,-0.15],paper:'#fbf1d6'}
];
// tag number (games/tools/klondike-roads.js): its name, and the plan it asks for
var IDEAS=[
  ['Opens fast','Cards come free early. Keep two columns moving'],
  ['Aces deep','The aces lie deep. Dig before you build'],
  ['Twos deep','The aces come early, the twos lie deep'],
  ['Kings buried','Kings lie deep. Do not empty a column too soon'],
  ['Rich deck','The deck holds the low cards. Turn it early'],
  ['Thin deck','The deck holds little. Win it on the table'],
  ['Long column','One long column holds the key. Open it first'],
  ['Slow start','Few first moves. Choose each one with care'],
  ['Even deal','No trap in it. Turn the longest columns first']
];
var HARD=['Easy','Fair','Hard','Very hard'];
function idea(t){ return IDEAS[t]||IDEAS[8]; }
function url(n){ return 'url('+K+n+'.webp)'; }
var now=-1;
function sit(i){
  var r=ROOMS[i]; if(!r)return; now=i;
  if(window.LW_TABLE&&LW_TABLE.room)LW_TABLE.room({cloth:r.cloth,deep:r.deep,wood:r.wood,back:r.back,a:r.a,b:r.b,edge:r.edge,scene:r.id,lamp:r.lamp,paper:r.paper});
}

var LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#e2b45c" stroke-width="2.6"/><rect x="4.5" y="10.5" width="15" height="11" rx="2.4" fill="#e2b45c"/><path d="M12 14.4v3.4" stroke="#432512" stroke-width="2.4" stroke-linecap="round"/></svg>';
function css(){
  if(document.getElementById('lw-rooms-css'))return;
  var s=document.createElement('style'); s.id='lw-rooms-css';
  s.textContent=[
  '@font-face{font-family:TableSerif;src:url(assets/table-kit/table-serif.woff2) format("woff2");font-weight:400 700;font-display:swap}',
  'html.cd-lamp #LWPS.rm,html #LWPS.rm{position:fixed;inset:0;z-index:100000;display:flex;flex-direction:column;overflow:hidden auto;background:#1a1024 var(--rmu) 50% 100%/cover no-repeat;font-family:TableSerif,Georgia,serif;color:#ffeccb;-webkit-user-select:none;user-select:none;animation:rmIn .24s cubic-bezier(.2,.9,.3,1)}',
  '@media (orientation:landscape){html.cd-lamp #LWPS.rm,html #LWPS.rm{background-image:var(--rml)}}','@keyframes rmIn{from{opacity:0;transform:translateY(18px)}}',
  '#LWPS.rm::before{content:"";position:fixed;inset:0;background:linear-gradient(180deg,rgba(20,9,34,.66),rgba(20,9,34,.44) 30%,rgba(20,9,34,.7));pointer-events:none}',
  '.rm-in{justify-content:space-between;position:relative;flex:1 0 auto;box-sizing:border-box;width:100%;max-width:560px;margin:auto;padding:calc(12px + env(safe-area-inset-top,0px)) 14px calc(14px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:12px}',
  '.rm-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.rm-x{appearance:none;border:0;flex:0 0 auto;width:48px;height:48px;border-radius:50%;padding:0;background:radial-gradient(circle at 36% 26%,#5b4382,#2f1f4a 58%,#1e1233);box-shadow:0 0 0 2.500px #ffeccb,0 5px 9px rgba(16,6,28,.5);display:flex;align-items:center;justify-content:center}.rm-x svg{width:22px;height:22px;stroke:#ffeccb;stroke-width:3;stroke-linecap:round;fill:none}',
  '.rm-top h2{margin:0;white-space:nowrap;font:600 1.34rem/1.1 TableSerif,Georgia,serif;color:#ffeccb;text-shadow:0 2px 2px rgba(20,8,2,.75),0 0 14px rgba(20,8,2,.5);letter-spacing:.01em}',
  '.rm-seg{display:flex;border-radius:27px;padding:3px;background:rgba(24,12,40,.72);box-shadow:inset 0 2px 5px rgba(0,0,0,.6),0 1px 0 rgba(255,226,170,.28)}',
  '.rm-seg button{appearance:none;border:0;white-space:nowrap;min-width:68px;min-height:48px;border-radius:24px;background:none;color:#e9cf9f;font:600 .95rem/1 TableSerif,Georgia,serif;padding:0 12px}',
  '.rm-seg button.on{background:linear-gradient(180deg,#f3d58c,#c8943f 60%,#a97428);color:#3a1f0b;box-shadow:0 2px 4px rgba(0,0,0,.5),inset 0 1px 0 #fff0c4}',
  '.rm-ts{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}',
  '.rm-t{appearance:none;border:0;background:none;padding:0;min-height:78px;color:#f6dfb5;font:600 .84rem/1.1 TableSerif,Georgia,serif;display:flex;flex-direction:column;align-items:center;gap:6px;text-shadow:0 1px 2px rgba(20,8,2,.9);transition:transform .16s}',
  '.rm-t>i{position:relative;display:block;width:100%;max-width:74px;aspect-ratio:4/5;border-radius:12px;background:#1a1024 50% 50%/cover;box-shadow:0 0 0 2px #ffeccb,0 6px 0 rgba(16,6,28,.5),0 9px 12px rgba(16,6,28,.45)}',
  '.rm-t svg{position:absolute;right:-4px;bottom:-4px;width:24px;height:24px;filter:drop-shadow(0 1px 2px #1a0a02)}',
  '.rm-t.no>i{filter:brightness(.62) saturate(.7)}.rm-t.no{color:#d5bb8d}',
  '.rm-t.on>i{transform:translateY(-3px);box-shadow:0 0 0 4px #ffc94a,0 8px 0 rgba(16,6,28,.5),0 13px 16px rgba(16,6,28,.5)}.rm-t.on{color:#ffd66b}',
  '.rm-cl{position:relative;border-radius:20px;padding:14px 12px 12px;background:rgba(24,12,40,.60);box-shadow:inset 0 0 0 1.500px rgba(255,236,203,.34),0 10px 20px rgba(16,6,28,.35)}.rm-aims{margin:-4px 2px 10px;font:600 .92rem/1.25 TableSerif,Georgia,serif;color:#ffd98a}',
  '.rm-hero{display:flex;align-items:center;gap:16px;text-align:left}.rm-hero>i{position:relative;flex:0 0 auto;width:92px;aspect-ratio:240/336;border-radius:9px;background:50%/100% 100%;box-shadow:0 2px 2px rgba(20,8,2,.4),5px 9px 14px rgba(20,8,2,.42);transform:rotate(-4deg);display:flex;align-items:center;justify-content:center}.rm-hero>i>b{font:700 1.3rem/1 TableSerif,Georgia,serif;color:#3a1f0b;background:linear-gradient(180deg,#fff6de,#ecd6a6);border-radius:16px;padding:8px 10px 7px;box-shadow:0 0 0 2px #a97428,0 2px 4px rgba(0,0,0,.45)}.rm-hero>div{flex:1;min-width:0}.rm-hero h3{margin:0;display:flex;align-items:center;justify-content:space-between;gap:8px;font:600 1.24rem/1.15 TableSerif,Georgia,serif;color:#3a1f0b}.rm-hero p{margin:4px 0 9px;font:600 .9rem/1.25 TableSerif,Georgia,serif;color:#6b4420}.rm-hd{flex:0 0 auto;font:600 .8rem/1 TableSerif,Georgia,serif;color:#fff6de;border-radius:12px;padding:6px 10px 5px}.rm-h0{background:#3f7d44}.rm-h1{background:#2f6a94}.rm-h2{background:#a2562a}.rm-h3{background:#8b2f3c}',
  '.rm-say{position:relative;display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:0 2px 10px;font:600 1.12rem/1.2 TableSerif,Georgia,serif;text-shadow:0 1px 2px rgba(0,0,0,.6)}',
  '.rm-say small{font:600 .84rem/1.2 TableSerif,Georgia,serif;color:#f3dcae;text-align:right}',
  '.rm-ds{position:relative;padding-top:6px;display:grid;grid-template-columns:repeat(5,1fr);gap:10px 8px}',
  '.rm-d{appearance:none;border:0;background:none;padding:0;color:#ffeccb;display:flex;flex-direction:column;align-items:center;gap:8px;transition:transform .14s}',
  '.rm-d>i{position:relative;display:flex;align-items:center;justify-content:center;width:100%;max-width:78px;aspect-ratio:240/336;border-radius:7px;background:#f6ead0 50%/100% 100%;box-shadow:0 1px 1px rgba(8,4,1,.5),3px 6px 9px rgba(8,4,1,.5);transition:transform .16s,box-shadow .16s}',
  '.rm-d b{font:600 1.02rem/1 TableSerif,Georgia,serif;color:#3a1f0b;background:linear-gradient(180deg,#fff6de,#ecd6a6);border-radius:12px;padding:5px 7px 4px;box-shadow:0 0 0 1.5px #a97428,0 2px 3px rgba(0,0,0,.5);text-shadow:none}',
  '.rm-d.won>i{background-color:#fbf4e2;background-size:1300% 400%}.rm-d.won b{position:absolute;z-index:1;left:50%;bottom:-1px;transform:translateX(-50%);padding:4px 7px 3px;font-size:.92rem}',
  '.rm-p{display:flex;justify-content:center;gap:5px;height:11px}',
  '.rm-p u{width:11px;height:11px;box-sizing:border-box;border-radius:50%;border:1.500px solid rgba(255,236,203,.5);background:rgba(20,9,34,.5)}',
  '.rm-p u.on{border:0;background:radial-gradient(circle at 34% 28%,#fff3c8,#f7c14a 48%,#a86c18);box-shadow:0 1px 2px rgba(0,0,0,.5)}',
  '.rm-d.on{transform:translateY(-2px)}.rm-d.on>i{transform:translateY(-4px) rotate(-1.5deg);box-shadow:0 0 0 3px #f0cf83,5px 12px 14px rgba(8,4,1,.55)}.rm-d.on b{background:linear-gradient(180deg,#ffe9a8,#f7c14a)}',
  '',
  '.rm-d.no>i{filter:brightness(.6) saturate(.6)}.rm-d em{font:600 .72rem/1 TableSerif,Georgia,serif;margin-top:-3px;color:#ffeccb;white-space:nowrap}.rm-d em.e0{color:#b9e39a}.rm-d em.e1{color:#9fd3f5}.rm-d em.e2{color:#ffc07a}.rm-d em.e3{color:#ff9f96}.rm-say small.lk{color:#ffd66b}.rm-k small{display:block;margin-top:3px;font:600 .76rem/1 TableSerif,Georgia,serif;color:#ffd66b}',
  '.rm-pl{position:relative;border-radius:16px;padding:14px 16px 13px;color:#3a1f0b;background:linear-gradient(178deg,#fffaf0,#f3e3c1);box-shadow:0 0 0 2.500px #fff3d8,0 5px 0 1px rgba(16,6,28,.45),0 12px 18px rgba(16,6,28,.4);text-align:center}',
  '.rm-pl>b{display:block;font:600 1.12rem/1.22 TableSerif,Georgia,serif}.rm-pl>span{display:block;margin-top:4px;font:600 .88rem/1.25 TableSerif,Georgia,serif;color:#6b4420}',
  '.rm-go{appearance:none;border:0;min-height:58px;border-radius:30px;margin:0;font:600 1.3rem/1 TableSerif,Georgia,serif;color:#3a1f0b;background:linear-gradient(180deg,#ffe08a,#f7b733);box-shadow:0 0 0 2.500px #fff3d8,0 6px 0 1px #8a4f14,0 12px 16px rgba(16,6,28,.45);text-shadow:0 1px 0 rgba(255,240,196,.7)}',
  '.rm-go:active,.rm-k:active{transform:translateY(2px);filter:brightness(.94)}.rm-go[disabled]{filter:grayscale(.65) brightness(.72)}',
  '.rm-ks{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:4px}',
  '.rm-k{appearance:none;border:0;min-height:48px;border-radius:24px;padding:4px 6px;color:#ffeccb;font:600 .88rem/1.12 TableSerif,Georgia,serif;background:rgba(36,20,58,.78);box-shadow:inset 0 0 0 1.500px rgba(255,236,203,.55)}',
  '',
  '.rm-k .rm-w{display:flex;justify-content:center;gap:3px;margin-top:4px}.rm-w u{width:7px;height:7px;box-sizing:border-box;border-radius:50%;border:1px solid rgba(255,236,203,.55)}.rm-w u.on{background:radial-gradient(circle at 34% 28%,#fff3c8,#e2b45c 45%,#93631f)}',
  '.rm-aim{display:flex;flex-direction:column;gap:5px}.rm-aim em{font:600 .9rem/1.15 TableSerif,Georgia,serif;color:#4a2a12;display:flex;align-items:center;gap:8px}.rm-aim u{flex:0 0 auto;width:14px;height:14px;box-sizing:border-box;border-radius:50%;border:2px solid #b98a4a}.rm-aim u.on{border:0;background:radial-gradient(circle at 34% 28%,#fff3c8,#f0b53c 45%,#93631f);box-shadow:0 1px 2px rgba(58,31,11,.6)}',
  '.rm-sh{display:block;margin:12px 0 2px}.rm-sh>span{display:grid;grid-template-columns:repeat(10,1fr);gap:4px}.rm-sh i{position:relative;aspect-ratio:240/336;border-radius:3px;background:#fbf4e2 50%/100% 100%;box-shadow:1px 2px 3px rgba(8,4,1,.45);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}.rm-sh i.new{box-shadow:0 0 0 2px #e2b45c,1px 4px 7px rgba(8,4,1,.5);transform:translateY(-3px)}',
  '.rm-sh u{width:6px;height:6px;border-radius:50%;background:rgba(80,46,16,.2)}.rm-sh u.on{background:radial-gradient(circle at 34% 28%,#fff3c8,#d49f3f 50%,#8a5b1b)}.rm-sh em{display:block;margin-top:7px;font:600 .88rem/1.25 TableSerif,Georgia,serif}',
  '.rm-nx{display:flex;align-items:center;justify-content:center;gap:14px;text-align:left}.rm-nx i{position:relative;flex:0 0 auto;width:46px;height:64px;border-radius:5px;background:50%/100% 100%;box-shadow:2px 3px 6px rgba(20,8,2,.6);transform:rotate(-5deg);display:flex;align-items:center;justify-content:center}.rm-nx b{font:600 .74rem/1 TableSerif,Georgia,serif;color:#3a1f0b;background:#fbeccb;border-radius:8px;padding:4px 5px 3px;box-shadow:0 0 0 1px #a97428}.rm-nx small{display:block;margin-top:4px;font:600 .88rem/1.1 TableSerif,Georgia,serif;opacity:.82}',
  // sideways: tables on the left, the ten deals in the middle, what to do on the right
  '.rm-sh>span{padding-bottom:12px}.rm-sh i.won u{position:relative}.rm-sh i.won{display:block}.rm-sh i.won u{position:absolute;top:calc(100% + 4px);left:50%;width:7px;height:7px;margin-left:-3.5px;background:rgba(255,236,203,.25)}.rm-sh i.won u:nth-child(1){margin-left:-13px}.rm-sh i.won u:nth-child(3){margin-left:6px}.rm-sh i.won u.on{background:radial-gradient(circle at 34% 28%,#fff3c8,#f7c14a 48%,#a86c18)}.rm-t>i{transition:box-shadow .16s}.rm-t.on{transform:none}',
  '@media (orientation:portrait){.rm-top{gap:10px}.rm-top h2{flex:1;font-size:1.22rem}.rm-seg button{min-width:62px;padding:0 9px;font-size:.92rem}.rm-k{min-height:52px;font-size:.9rem;padding:4px 10px}.rm-ks{gap:8px}}',
  '@media (orientation:landscape) and (max-height:520px){',
  '.rm-in{max-width:none;display:grid;grid-template-columns:158px minmax(0,1fr) 262px;grid-template-rows:auto 1fr;gap:8px 14px;padding:12px max(14px,env(safe-area-inset-right,0px)) 16px max(14px,env(safe-area-inset-left,0px));min-height:100%}',
  '.rm-top{display:contents}.rm-x{grid-column:1;grid-row:1;align-self:center}.rm-top h2{grid-column:1;grid-row:1;align-self:center;margin-left:58px;font-size:1.1rem;white-space:normal}.rm-seg{grid-column:3;grid-row:1;justify-content:stretch}.rm-seg button{flex:1;min-width:0}',
  '.rm-ts{grid-column:1;grid-row:2;grid-template-columns:repeat(2,1fr);gap:8px 14px;align-content:space-evenly}.rm-t{gap:4px;min-height:0}.rm-t>i{width:62px}',
  '.rm-cl{grid-column:2;grid-row:1/3;margin:0;padding:12px 14px 10px;display:flex;flex-direction:column}.rm-say{margin-bottom:7px}.rm-ds{flex:1;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px 10px;padding-top:4px;align-content:space-evenly}.rm-aims{margin:-3px 2px 4px;font-size:.84rem}.rm-d{gap:7px}.rm-d>i{max-width:none;width:auto;height:min(94px,23vh)}',
  '.rm-sd{grid-column:3;grid-row:2;display:flex;flex-direction:column;justify-content:space-between;gap:8px}.rm-pl,.rm-go,.rm-ks{margin:0}.rm-pl{padding:10px 12px}.rm-hero{gap:12px}.rm-hero>i{width:64px}.rm-hero>i>b{font-size:1rem;padding:5px 7px 4px}.rm-hero h3{font-size:1.06rem}.rm-hero p{margin:3px 0 6px;font-size:.8rem}.rm-aim{gap:4px}.rm-aim em{font-size:.8rem}.rm-go{min-height:50px;font-size:1.15rem}.rm-ks{gap:8px}.rm-k{min-height:48px;font-size:.8rem;padding:3px 4px}',
  '}',
  '@media (orientation:portrait),(min-height:521px){.rm-sd{display:flex;flex-direction:column;gap:12px}}',
  '@media (orientation:portrait) and (max-height:760px){.rm-in{gap:9px;padding-top:8px}.rm-d>i{max-width:62px}.rm-t>i{max-width:52px}.rm-t{min-height:66px}}',
  '@media (prefers-reduced-motion:reduce){#LWPS.rm{animation:none}}'
  ].join('\n');
  document.head.appendChild(s);
}

// o: {draw,seat,deal,tables(draw),road(draw)->{o,p},facts(draw,no)->{tag,line},next(draw,seat)->no,
//     need, day(draw)->{done,run,week,say}, go(draw,seat,no), any(draw), daily(draw), same(), end()}
function open(o){
  css();
  var old=document.getElementById('LWPS'); if(old&&old.parentNode)old.parentNode.removeChild(old);
  var ov=document.createElement('div'); ov.id='LWPS'; ov.className='rm'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-label','Choose a deal');
  var draw=o.draw, seat=o.seat, no=0, born=Date.now(), sc=0;
  function close(){ if(ov.parentNode)ov.parentNode.removeChild(ov); }
  function wins(r,l){ var n=0,i; for(i=0;i<l.length;i++)if(r.p[l[i]]&1)n++; return n; }
  function bits(b){ var h='',i; for(i=0;i<3;i++)h+='<u'+(b&(1<<i)?' class="on"':'')+'></u>'; return '<span class="rm-p">'+h+'</span>'; }
  function draw_(){
    var r=o.road(draw), t=o.tables(draw), R=ROOMS[seat], l=t[seat], open_=seat<r.o, w=wins(r,l), i, h, f, q, pins=0, d=o.day(draw);
    if(!no||l.indexOf(no)<0)no=open_?o.next(draw,seat):l[0];
    for(i=0;i<l.length;i++){ f=r.p[l[i]]||0; pins+=(f&1)+(f>>1&1)+(f>>2&1); }
    ov.style.setProperty('--rmu',url('scene-'+R.id+'-up')); ov.style.setProperty('--rml',url('scene-'+R.id+'-land'));
    h='<div class="rm-in"><div class="rm-top"><button type="button" class="rm-x" id="LWPS-end" aria-label="Back to the table"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><h2>Choose a deal</h2><div class="rm-seg"><button type="button" id="LWPS-seg-1" class="'+(draw===3?'':'on')+'">Draw 1</button><button type="button" id="LWPS-seg-3" class="'+(draw===3?'on':'')+'">Draw 3</button></div></div><div class="rm-ts">';
    for(i=0;i<6;i++)h+='<button type="button" class="rm-t'+(i===seat?' on':'')+(i<r.o?'':' no')+'" data-t="'+i+'" aria-label="'+ROOMS[i].name+' table'+(i<r.o?'':', not open yet')+'"><i style="background-image:'+url('thumb-'+ROOMS[i].id)+'">'+(i<r.o?'':LOCK)+'</i>'+ROOMS[i].name+'</button>';
    h+='</div><div class="rm-cl'+(open_?'':' no')+'"><div class="rm-say">'+R.name+' table<small>'+(open_?(w?w+' of 10 won, '+pins+' of 30 medals':'Ten deals, all can be won'):'Try the first deal now')+'</small></div><div class="rm-aims">'+(open_?R.aim:seat===r.o?'Win '+(o.need-wins(r,t[seat-1]))+' more at the '+ROOMS[seat-1].name+' table to open the rest':'Win '+o.need+' at the '+ROOMS[seat-1].name+' table to open the rest')+'</div><div class="rm-ds">';
    for(i=0;i<l.length;i++){ f=r.p[l[i]]||0; h+='<button type="button" class="rm-d'+(l[i]===no?' on':'')+(f&1?' won':'')+(open_||!i?'':' no')+'" data-n="'+l[i]+'"'+(open_||!i?'':' disabled')+'><i style="'+(f&1?'background-image:'+url('deck-s')+';background-position:'+[100,91.667,83.333][l[i]%3]+'% '+[0,33.333,66.667,100][(l[i]+i)%4]+'%':'background-image:'+url('back-'+R.back))+'"><b>'+l[i]+'</b></i>'+bits(f)+'<em class="e'+(q=o.facts(draw,l[i]).hard)+'">'+HARD[q]+'</em></button>'; }
    h+='</div></div><div class="rm-sd"><div class="rm-pl">';
    f=o.facts(draw,no); h+='<div class="rm-hero"><i style="background-image:'+url('back-'+R.back)+'"><b>'+no+'</b></i><div><h3>Deal '+no+'<span class="rm-hd rm-h'+f.hard+'">'+HARD[f.hard]+'</span></h3><p>'+idea(f.tag)[1]+(f.best?'. Your best is '+f.best:'')+'</p><span class="rm-aim">'+f.pins.map(function(x,k){ return '<em><u'+(f.bits>>k&1?' class="on"':'')+'></u>'+x+'</em>'; }).join('')+'</span></div></div>';
    h+='</div><button type="button" class="rm-go" id="LWPS-can">'+(open_?'Deal the cards':'Try this deal')+'</button><div class="rm-ks">'
      +'<button type="button" class="rm-k" id="LWPS-day">Daily deal<small>'+(d.done?'Done today':(q=d.week.filter(function(x){return x;}).length)?q+' of 7 days':'New today')+'</small></button>'
      +'<button type="button" class="rm-k" id="LWPS-same">Start over</button>'
      +'<button type="button" class="rm-k" id="LWPS-any">Any shuffle</button></div></div></div>';
    sc=ov.scrollTop; ov.innerHTML=h; ov.scrollTop=sc; wire();
  }
  function on(id,fn){ var e=ov.querySelector('#'+id); if(e)e.onclick=function(){ if(Date.now()-born<220)return; fn(); }; }
  function tap(){ if(window._play)window._play('tap'); }
  function wire(){
    on('LWPS-seg-1',function(){ if(draw!==1){draw=1;no=0;fit();tap();draw_();} });
    on('LWPS-seg-3',function(){ if(draw!==3){draw=3;no=0;fit();tap();draw_();} });
    on('LWPS-can',function(){ if(!no)return; close(); o.go(draw,seat,no); });
    on('LWPS-day',function(){ close(); o.daily(draw); }); on('LWPS-any',function(){ close(); o.any(draw); });
    on('LWPS-same',function(){ close(); o.same(); }); on('LWPS-end',function(){ close(); if(o.end)o.end(); });
    [].forEach.call(ov.querySelectorAll('.rm-t'),function(b){ b.onclick=function(){ var i=+b.getAttribute('data-t'); if(i===seat)return; seat=i; no=0; tap(); draw_(); }; });
    [].forEach.call(ov.querySelectorAll('.rm-d'),function(b){ b.onclick=function(){ var n=+b.getAttribute('data-n'); if(n===no){ close(); o.go(draw,seat,no); return; } no=n; tap(); draw_(); }; });
  }
  function fit(){ var r=o.road(draw); if(seat>=r.o)seat=r.o-1; }
  draw_(); document.body.appendChild(ov); return ov;
}
// the win card: the table's ten deals as small cards, the one just won lying brightest
function shelf(l,p,no,say,at){
  css(); var h='', i, b, k;
  for(i=0;i<l.length;i++){ b=p[l[i]]||0; h+='<i class="'+(b&1?'won':'')+(l[i]===no?' new':'')+'" style="'+(b&1?'background-image:'+url('deck-s')+';background-size:1300% 400%;background-position:'+[100,91.667,83.333][l[i]%3]+'% '+[0,33.333,66.667,100][(l[i]+i)%4]+'%':'background-image:'+url('back-'+ROOMS[at].back))+'">'; if(b&1)for(k=0;k<3;k++)h+='<u'+(b>>k&1?' class="on"':'')+'></u>'; h+='</i>'; }
  return '<span class="rm-sh"><span>'+h+'</span>'+(say?'<em>'+say+'</em>':'')+'</span>';
}
// a button that shows the deal it leads to
function card(t,no,say,small){ css(); return '<span class="rm-nx"><i style="background-image:'+url('back-'+ROOMS[t].back)+'"><b>'+no+'</b></i><span>'+say+'<small>'+small+'</small></span></span>'; }
window.LW_ROOMS={list:ROOMS,shelf:shelf,card:card,sit:sit,open:open,idea:idea,css:css,now:function(){return now;},url:url};
})();
