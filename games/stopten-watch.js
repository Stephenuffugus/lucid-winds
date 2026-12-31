// ═══ Stop at Ten: the timekeeper's watch ═══
// One large brass stopwatch on green baize. The watch is the button: the crown
// goes in under the thumb, the hand has weight, the answer is read on the dial.
// The open lid carries the nine ways to play. Pictures are baked by
// tools/stopten/watch.py and packed by tools/stopten/pack.py; every number in
// U, S and SEG below is that scene's own.
// games/stopten.js (the older look) stays as it is for the main app.
(function(){
'use strict';
var P='assets/games/stopten/',V='b';
var INK='#2A1A12',RED='#B3261A',GRN='#1F6A43',DIM='#6B5238',GOLD='#9A6410';
var MODES=['classic','blind','beat','ladder','heartbeat','countdown','twostop','chaos','daily'];
var NAMES=['Classic','Blind','Beat','Ladder','Heartbeat','Countdown','Two stop','Chaos','Daily'];
var DESC={classic:['Stop the hand','at exactly ten'],blind:['The dial is shut','count to ten in your head'],beat:['One knock a second','stop on the tenth'],
  ladder:['The mark moves','five, seven, then ten'],heartbeat:['A pulse in your hand','stop on the tenth'],countdown:['Ten seconds, running back','stop at zero'],
  twostop:['Stop at five','then again at ten'],chaos:['It will try to fool you','trust your own count'],daily:['One round a day','three tries']};
// the two scenes: the way up (U) and the way across (S); w,h the picture, wx wy the watch, lx ly the lid
var U={n:'up',w:640,h:1100,wx:320,wy:378,lx:320,ly:744,x0:124,x1:516,y0:90,y1:930,ang:0};
var S={n:'side',w:1100,h:560,wx:689,wy:280,lx:323,ly:280,x0:137,x1:980,y0:88,y1:472,ang:90};
var CX=210,CY=300,CW=512,CH=506;      // the moving canvas: the watch's centre inside it, and its size

if(!document.getElementById('STwstyle')){
  var st=document.createElement('style');st.id='STwstyle';
  st.textContent=[
  '@font-face{font-family:StWatch;src:url(assets/table-kit/table-serif.woff2) format("woff2");font-weight:400 900;font-display:block}',
  'html,body{background:#071410!important}',
  '.stw,.stw *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}',
  '.stw{position:fixed;inset:0;z-index:1;overflow:hidden;background:#071410;font-family:StWatch,serif;color:'+INK+';touch-action:none;-webkit-user-select:none;user-select:none}',
  '.stw-stage{position:absolute;left:0;top:0;transform-origin:0 0;opacity:0;transition:opacity .35s}.stw-stage.in{opacity:1}',
  '.stw-stage img.bg{position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none}',
  '.stw canvas{position:absolute;pointer-events:none}',
  '.stw-press{position:absolute;left:-900px;top:-900px;width:3000px;height:3000px;border:0;padding:0;margin:0;background:none;touch-action:none;outline:none}',
  '.stw-press:focus-visible~.stw-ring{opacity:1}',
  '.stw-ring{position:absolute;width:320px;height:320px;border-radius:50%;pointer-events:none;opacity:0;box-shadow:inset 0 0 26px 6px rgba(255,214,120,.85)}',
  '.stw.idle .stw-ring{animation:stwring 2.4s ease-in-out infinite}',
  '@keyframes stwring{0%,55%,100%{opacity:0}75%{opacity:.8}}',
  '.stw-m{position:absolute;border:0;padding:0;margin:0;background:none;border-radius:10px;touch-action:manipulation;outline:none}',
  '.stw-m i{position:absolute;inset:-2px;opacity:0;background-repeat:no-repeat;transition:opacity .12s}',
  '.stw-m.on i{opacity:1}.stw-m:active:not(.on){box-shadow:inset 0 0 0 40px rgba(40,18,4,.28)}',
  '.stw-m:focus-visible{box-shadow:0 0 0 3px #ffe2a0}',
  '.stw-t{position:absolute;text-align:center;white-space:nowrap;transform:translate(-50%,-50%);pointer-events:none;line-height:1;font-weight:700;text-shadow:0 1px 0 rgba(255,255,255,.55)}',
  '.stw-share{position:absolute;width:128px;height:50px;transform:translate(-50%,-50%);border:0;padding:0;background:url('+P+'plate-'+V+'.webp) center/100% 100% no-repeat;font:800 18px/50px StWatch,serif;letter-spacing:.06em;color:#25120A;text-shadow:0 1px 0 rgba(255,232,170,.6)}',
  '.stw-share:active{filter:brightness(.85)}',
  '.stw-dark{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .5s;background:radial-gradient(circle at var(--wx) var(--wy),rgba(3,8,6,.05) 0,rgba(3,8,6,.45) 45%,rgba(3,8,6,.72) 100%)}',
  '.stw.dark .stw-dark{opacity:1}',
  '.stw-rays{position:absolute;width:1300px;height:1300px;margin:-650px 0 0 -650px;pointer-events:none;opacity:0;mix-blend-mode:screen;background:radial-gradient(circle,rgba(255,214,120,.9) 0 14%,rgba(255,190,80,.42) 24%,rgba(255,170,60,0) 62%),repeating-conic-gradient(rgba(255,206,110,.5) 0 5deg,rgba(255,206,110,0) 9deg 18deg);-webkit-mask:radial-gradient(circle,#000 12%,transparent 60%);mask:radial-gradient(circle,#000 12%,transparent 60%)}',
  '.stw-rays.go{animation:stwrays 2.6s ease-out 1}',
  '@keyframes stwrays{0%{opacity:0;transform:scale(.4) rotate(0)}8%{opacity:.95;transform:scale(.95) rotate(3deg)}45%{opacity:.6}100%{opacity:0;transform:scale(1.15) rotate(26deg)}}',
  '.stw-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}',
  // the head of the page: enamel studs lying on the cloth
  'body.stwon .shell-hdr{position:fixed!important;inset:0!important;width:auto!important;height:auto!important;z-index:5;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important;pointer-events:none;display:block!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}',
  'body.stwon .shell-hdr::before,body.stwon .shell-hdr::after{display:none!important}',
  'body.stwon .shell-title{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}',
  'body.stwon .shell-footer{display:none!important}',
  'body.stwon .shell-hdr .shell-back,body.stwon #shell-howto,body.stwon #shell-feedback,body.stwon #shell-music-btn{position:absolute!important;width:50px!important;height:50px!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:50%!important;font-size:0!important;color:transparent!important;box-shadow:none!important;pointer-events:auto;background:url('+P+'stud-'+V+'.webp) center/100% 100% no-repeat!important;display:block!important;filter:none!important;opacity:1!important;transform:none!important}',
  'body.stwon #shell-music-btn>*,body.stwon .shell-back>*{display:none!important}',
  'body.stwon .shell-hdr .shell-back::after,body.stwon #shell-howto::after,body.stwon #shell-feedback::after,body.stwon #shell-music-btn::after{content:""!important;display:block!important;position:absolute!important;inset:0!important;background:center/26px 26px no-repeat;border:0!important;opacity:1!important}',
  'body.stwon .shell-back::after{background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 26 26\' fill=\'none\' stroke=\'%232A1A12\' stroke-width=\'3\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M21 13H6M12 6.5 5.5 13l6.500 6.500\'/%3E%3C/svg%3E")!important}',
  'body.stwon #shell-howto::after{background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 26 26\' fill=\'none\' stroke=\'%232A1A12\' stroke-width=\'3\' stroke-linecap=\'round\'%3E%3Cpath d=\'M8.500 9.500C8.500 6 10.500 4.500 13 4.500s4.700 1.600 4.700 4.300c0 3.200-4.600 3.500-4.600 7\'/%3E%3Ccircle cx=\'13.100\' cy=\'21.200\' r=\'.6\'/%3E%3C/svg%3E")!important}',
  'body.stwon #shell-feedback::after{background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 26 26\' fill=\'none\' stroke=\'%232A1A12\' stroke-width=\'2.400\' stroke-linejoin=\'round\' stroke-linecap=\'round\'%3E%3Cpath d=\'M4 5h18v12.500H12.500L7.500 22v-4.500H4z\'/%3E%3Cpath d=\'M8.500 9.500h9M8.500 13h5.500\' stroke-width=\'1.800\'/%3E%3C/svg%3E")!important}',
  'body.stwon #shell-music-btn::after{background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 26 26\' fill=\'none\' stroke=\'%232A1A12\' stroke-width=\'2.400\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M9.500 19V6.500L20 4.500V17\'/%3E%3Cellipse cx=\'7\' cy=\'19.300\' rx=\'2.700\' ry=\'2.200\' fill=\'%232A1A12\'/%3E%3Cellipse cx=\'17.500\' cy=\'17.300\' rx=\'2.700\' ry=\'2.200\' fill=\'%232A1A12\'/%3E%3C/svg%3E")!important}',
  'body.stwon #shell-music-btn.playing{box-shadow:0 0 0 3px #ffd978,0 0 14px 4px rgba(255,217,120,.6)!important}',
  'body.stwon .shell-back{left:8px;top:calc(8px + env(safe-area-inset-top,0px))}body.stwon #shell-music-btn{left:66px!important;right:auto!important;top:calc(8px + env(safe-area-inset-top,0px))!important;bottom:auto!important}',
  'body.stwon #shell-howto{left:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px))}body.stwon #shell-feedback{right:8px;left:auto!important;bottom:calc(8px + env(safe-area-inset-bottom,0px))}',
  'body.stwon .shell-wallet{position:absolute!important;right:auto;left:8px;top:calc(66px + env(safe-area-inset-top,0px));display:flex!important;flex-direction:column-reverse;align-items:flex-start;gap:5px;margin:0!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;pointer-events:none;font:700 14px/1.15 StWatch,serif!important;color:#F7E7BE!important;text-shadow:0 1px 3px #000;text-align:left;max-width:96px}',
  '#shell-toast.shell-toast{background:none!important;border:0!important;box-shadow:none!important;font:800 20px/1 StWatch,serif!important;color:#FFE08A!important;text-shadow:0 2px 0 #3A1D06,0 0 8px #000,0 0 3px #000!important;pointer-events:none}',
  'body.stwon .shell-wallet *{color:#F7E7BE!important;font-family:StWatch,serif!important}',
  'body.stwon #shell-signin{pointer-events:auto;width:84px;height:48px;padding:0!important;margin:0!important;border:0!important;border-radius:8px;background:url('+P+'plate-'+V+'.webp) center/100% 100% no-repeat!important;font-size:0!important;box-shadow:none!important;min-width:0!important}',
  'body.stwon #shell-signin::after{content:"Sign in";font:800 15px/48px StWatch,serif;color:#25120A;text-shadow:0 1px 0 rgba(255,232,170,.6)}',
  'body.stwon.stwside #shell-music-btn{left:auto!important;right:66px!important;top:auto!important;bottom:calc(8px + env(safe-area-inset-bottom,0px))!important}',
  'body.stwon.stwside .shell-wallet{left:auto;right:8px;top:auto;bottom:calc(66px + env(safe-area-inset-bottom,0px));flex-direction:column;align-items:flex-end;text-align:right}',
  'body.stwon.stwrun .shell-hdr>*{opacity:.35!important;pointer-events:none!important}',
  // the top right corner stays empty: the arcade's own Feedback pill hangs there
  // the rules, a printed card laid over the watch
  '.stw-card{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(3,9,6,.66);font-family:StWatch,serif;color:'+INK+'}',
  '.stw-card>div{width:100%;max-width:400px;max-height:100%;display:flex;flex-direction:column;background:linear-gradient(200deg,#FBF2DA,#EBDBB4);border-radius:14px;padding:16px 8px 12px 18px;box-shadow:0 0 0 1.500px #5b3a12,0 0 0 6px #C08F3F,0 0 0 7.500px #4d2f0d,-14px 20px 34px 8px rgba(0,0,0,.6)}',
  '.stw-card .sc{-webkit-mask:linear-gradient(#000 calc(100% - 26px),transparent);mask:linear-gradient(#000 calc(100% - 26px),transparent);padding-bottom:22px;overflow-y:auto;overscroll-behavior:contain;padding-right:10px;-webkit-overflow-scrolling:touch}',
  '.stw-card h2{font-size:26px;line-height:1.1;margin:0 0 8px;font-weight:800;color:'+RED+'}.stw-card p{margin:0 0 9px;font-size:15.500px;line-height:1.38;font-weight:500}.stw-card dl{margin:0 0 8px;display:grid;grid-template-columns:auto 1fr;gap:5px 12px;font-size:14.500px;line-height:1.32}.stw-card dt{font-weight:800;white-space:nowrap}.stw-card dd{margin:0;font-weight:500}',
  '.stw-card .b{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;padding:10px 10px 0 0}.stw-card button{border:0;padding:0;background:url('+P+'plate-'+V+'.webp) center/100% 100% no-repeat;font:800 16px/50px StWatch,serif;color:#25120A;height:50px;min-width:104px;text-shadow:0 1px 0 rgba(255,232,170,.6);flex:0 1 auto;padding:0 14px}',
  '.stw-card button:active{filter:brightness(.85)}.stw-card .go{min-width:170px;font-size:19px}.stw-card .note{min-height:20px;font-size:14px;text-align:center;font-weight:700;padding-top:8px}',
  '@media (orientation:landscape){.stw-card>div{max-width:830px}.stw-card .sc>dl{grid-template-columns:auto 1fr auto 1fr}}',
  '@media (prefers-reduced-motion:reduce){.stw-rays.go{animation-duration:1.200s}}'
  ].join('');
  document.head.appendChild(st);
}

window._gameFns=window._gameFns||{};
window._gameFns.stopten=function ST(a){
  var G=window._G,_e=G.e,_playWin=G.playWin,_sr=G.sr;
  var MAX=3,AUTO=25;
  // the shell's leaves and beeps stay out: the watch has its own bell
  var myTable=null;
  if(!window.LW_TABLE){myTable=window.LW_TABLE={sfx:function(){return true;},win:function(){return true;}};}
  try{localStorage.setItem('sws_dir_stopten','1');}catch(e){}
  var calm=false;try{calm=matchMedia('(prefers-reduced-motion:reduce)').matches;}catch(e){}
  function T(){return performance.now();}

  // ── the round, as it always was ──
  var mode='classic';try{var _m=localStorage.getItem('lw_st_mode');if(MODES.indexOf(_m)>=0)mode=_m;}catch(e){}
  var t0=0,elapsed=0,running=false,tries=[],best=Infinity,over=false,gen=0,target=10,phase=0,d1=0,fake=null,res=null;
  var stats={w:0,l:0,streak:0,best:0};
  try{var _s=localStorage.getItem('lw_st_stats');if(_s){var _p=JSON.parse(_s);for(var _k in _p)stats[_k]=_p[_k];}}catch(e){}
  function saveStats(){try{localStorage.setItem('lw_st_stats',JSON.stringify(stats));}catch(e){}}
  function tier(d){
    if(d<0.005)return{lbl:'PERFECT',col:GOLD,face:2,sb:3};
    if(d<=0.015)return{lbl:'SO CLOSE',col:GRN,face:1,sb:2};
    if(d<=0.035)return{lbl:'NICE',col:GRN,face:1,sb:1};
    if(d<=0.1)return{lbl:'CLOSE',col:INK,face:0,sb:0};
    return{lbl:'MISS',col:RED,face:-1,sb:0};
  }
  function rank(b){return b<0.005?'GROVE LEGEND':b<=0.015?'KEEN EYE':b<=0.05?'STEADY HAND':b<=0.2?'GOOD TRY':'KEEP PRACTICING';}
  function aim(){if(mode==='ladder')return[5,7,10][tries.length%3];if(mode==='twostop')return phase?10:5;return 10;}
  function day(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
  function dailyDone(){try{var r=localStorage.getItem('lw_st_daily');if(r){var p=JSON.parse(r);if(p.day===day())return p;}}catch(e){}return null;}
  function hidden(){return mode==='blind'||mode==='heartbeat';}
  function f2(n){return n.toFixed(2);}

  // ── the room ──
  a.innerHTML='';document.body.classList.add('stwon');
  var root=el('div','stw',a),stage=el('div','stw-stage',root);root.id='STpan';
  var bg=el('img','bg',stage);bg.alt='';
  var dark=el('div','stw-dark',stage),rays=el('div','stw-rays',stage);
  var press=el('button','stw-press',stage);press.type='button';press.id='STpress';
  var ring=el('div','stw-ring',stage);
  var cv=el('canvas','',stage),c=cv.getContext('2d');
  var lid=el('div','',stage);lid.style.cssText='position:absolute;width:0;height:0';
  var btn=[],i;
  for(i=0;i<9;i++)(function(i){
    var r=(i/3)|0,k=i%3,w=r===1?100:91,b=el('button','stw-m',lid);
    b.type='button';b.setAttribute('aria-label',NAMES[i]);b.setAttribute('data-mode',MODES[i]);
    var x=(k-1)*(w+8),y=(r-1)*62;b.style.cssText='left:'+(x-w/2)+'px;top:'+(y-27)+'px;width:'+w+'px;height:54px';
    var on=el('i','',b);on.style.backgroundImage='url('+P+'plates-'+V+'.webp)';on.style.backgroundSize='344px 184px';on.style.backgroundPosition=(-(172+x-w/2-2))+'px '+(-(92+y-27-2))+'px';
    b.addEventListener('pointerdown',function(e){if(running){e.preventDefault();hit(e);}});
    b.addEventListener('click',function(){if(!running&&T()-(tStop||-9e9)>250)window._STM(MODES[i]);});
    btn.push(b);
  })(i);
  function tx(y,size,w){var d=el('div','stw-t',lid);d.style.left='0';d.style.top=y+'px';d.style.fontSize=size+'px';if(w)d.style.fontWeight=w;return d;}
  var tHead=tx(-143,12.5),tName=tx(-119,25,800),tDes1=tx(113,14.5),tDes2=tx(130,14.5),tStat=tx(149,12.5);
  var tTry=[],tOff=[];for(i=0;i<3;i++){tTry.push(tx(-123,19,800));tOff.push(tx(-107,12));tTry[i].style.left=tOff[i].style.left=(i-1)*68+'px';}
  var share=el('button','stw-share',lid);share.type='button';share.textContent='SHARE';share.style.top='128px';share.onclick=function(){SFX.plate();window._STshare();};
  var live=el('div','stw-sr',root);live.id='_gm';live.setAttribute('aria-live','polite');
  var fx=el('canvas','',root),fc=fx.getContext('2d');fx.style.cssText='left:0;top:0;display:none';
  function el(t,k,p){var e=document.createElement(t);if(k)e.className=k;p.appendChild(e);return e;}

  var IMG={},left=0;
  ['crown','crownsh','hand','handsh','hub','marker','shutter','loupe','loupesh'].forEach(function(n){var m=new Image();left++;m.onload=m.onerror=function(){left--;show();wake(200);};m.src=P+n+'-'+V+'.webp';IMG[n]=m;});
  // the watch is laid down whole, never in pieces
  function show(){if(left<=0&&bg.complete&&bg.naturalWidth)stage.classList.add('in');}
  bg.onload=show;setTimeout(function(){stage.classList.add('in');},4000);
  function spr(n,x,y,w,h){var m=IMG[n];if(m&&m.complete&&m.naturalWidth)c.drawImage(m,x,y,w,h);}

  var L=null,sc=1,W=0,H=0,dpr=1;
  function layout(){
    W=window.innerWidth;H=window.innerHeight;var side=W>H,N=side?S:U;
    if(L!==N){L=N;bg.src=P+N.n+'-'+V+'.webp';document.body.classList.toggle('stwside',side);}
    dpr=Math.min(3,window.devicePixelRatio||1);
    sc=side?Math.min((W-8)/(L.x1-L.x0),(H-4)/(L.y1-L.y0)):Math.min((W-8)/(L.x1-L.x0),(H-12)/(L.y1-L.y0));
    var ox=W/2-(L.x0+L.x1)/2*sc,oy=H/2-(L.y0+L.y1)/2*sc;
    stage.style.width=L.w+'px';stage.style.height=L.h+'px';stage._t='translate('+ox.toFixed(2)+'px,'+oy.toFixed(2)+'px) scale('+sc.toFixed(4)+')';stage.style.transform=stage._t;stage._o=[ox,oy];
    root.style.setProperty('--wx',L.wx+'px');root.style.setProperty('--wy',L.wy+'px');
    lid.style.left=L.lx+'px';lid.style.top=L.ly+'px';
    ring.style.left=L.wx-160+'px';ring.style.top=L.wy-160+'px';rays.style.left=L.wx+'px';rays.style.top=L.wy+'px';
    // the thumb may land anywhere on the watch or the cloth; when the hand runs, anywhere at all
    cv.style.left=L.wx-CX+'px';cv.style.top=L.wy-CY+'px';cv.style.width=CW+'px';cv.style.height=CH+'px';
    var k=sc*dpr;cv.width=Math.round(CW*k);cv.height=Math.round(CH*k);cv._k=k;
    fx.width=Math.round(W*dpr);fx.height=Math.round(H*dpr);fx.style.width=W+'px';fx.style.height=H+'px';
    wake(100);
  }

  // ── sound: brass, steel and one small bell ──
  var ac=null,out=null,nb=null,beats=[],soundsOff=false;
  function au(){
    if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=.55;var cp=ac.createDynamicsCompressor();out.connect(cp);cp.connect(ac.destination);
      nb=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);var d=nb.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;}catch(e){ac=null;}}
    if(ac&&ac.state==='suspended')try{ac.resume();}catch(e){}
    return ac;
  }
  function tone(f,v,d,at,type,to){if(!ac)return null;var t=at||ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.02);return o;}
  function hiss(f,q,v,d,at,to){if(!ac)return;var t=at||ac.currentTime,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;b.type='bandpass';b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random()*.2);s.stop(t+d+.02);}
  function bell(f,v,d,at){[1,2.01,2.98,4.2].forEach(function(m,i){tone(f*m,v/(1+i*1.6),d/(1+i*.8),at);});}
  var SFX={
    tick:function(b){if(!au())return;hiss(b?3600:4700,5,b?.30:.17,.018);tone(b?1900:2600,b?.05:.025,.03);},
    crown:function(){if(!au())return;var t=ac.currentTime;hiss(2400,2,.6,.02,t);tone(320,.32,.05,t,'triangle',150);hiss(5200,6,.3,.02,t+.028);},
    up:function(){if(!au())return;hiss(3400,4,.2,.02);tone(520,.06,.03);},
    clack:function(){if(!au())return;var t=ac.currentTime;hiss(1500,1.2,.95,.035,t);tone(190,.6,.09,t,'triangle',80);tone(2350,.14,.16,t);tone(3710,.07,.12,t);hiss(4200,5,.32,.02,t+.05);hiss(3600,5,.16,.02,t+.10);},
    fly:function(){if(!au())return;var t=ac.currentTime;for(var i=0;i<7;i++)hiss(2600+i*420,6,.16,.012,t+i*.016);},
    plate:function(){if(!au())return;var t=ac.currentTime;hiss(1900,2,.4,.02,t);tone(430,.12,.05,t,'triangle',260);},
    shut:function(){if(!au())return;var t=ac.currentTime;hiss(900,1.4,.32,.17,t,2600);hiss(1700,2,.5,.025,t+.16);tone(210,.2,.07,t+.16,'triangle',120);},
    glass:function(){if(!au())return;var t=ac.currentTime;tone(1480,.05,.22,t);hiss(2800,3,.18,.03,t);},
    mark:function(){if(!au())return;var t=ac.currentTime;for(var i=0;i<5;i++)hiss(3000,7,.13,.012,t+i*.045);},
    beat:function(at,tenth){return[tone(tenth?660:440,.42,.16,at),tone(tenth?1320:880,.10,.08,at)];},
    go:function(){if(!au())return;var t=ac.currentTime;[523.25,659.25,783.99].forEach(function(f,i){bell(f,.10,.22,t+.05+i*.09);});},
    near:function(){if(!au())return;var t=ac.currentTime+.18;bell(1046.5,.13,.7,t);bell(1318.5,.10,.7,t+.11);},
    nice:function(){if(!au())return;bell(880,.12,.6,ac.currentTime+.18);},
    miss:function(){if(!au())return;var t=ac.currentTime+.16;tone(233,.16,.22,t,'triangle',196);},
    perfect:function(){if(!au())return;var t=ac.currentTime+.12;for(var i=0;i<10;i++)bell(1046.5*Math.pow(2,[0,2,4,7,9,12,14,16,19,24][i]/12),.10+i*.006,.5+i*.05,t+i*.07);bell(1046.5,.22,2.4,t+.78);bell(1568,.15,2.2,t+.80);bell(523.25,.18,2.6,t+.78);}
  };
  function buzz(n){try{if(navigator.vibrate)navigator.vibrate(n);}catch(e){}}

  // the beats are laid down on the sound card's own clock, so they cannot drift
  function layBeats(){if(!au())return;var lag=ac.outputLatency||ac.baseLatency||0;if(!(lag<.25))lag=0;var z=ac.currentTime-(T()-t0)/1000-lag;for(var k=1;k<=AUTO;k++)beats=beats.concat(SFX.beat(Math.max(z+k,ac.currentTime+.01),k===10));}
  var pulse=0,chaos=0;
  function pulses(k){pulse=setTimeout(function(){if(!running)return;buzz(k===10?150:40);beatAt=T();pulses(k+1);},Math.max(0,t0+k*1000-T()));}
  function chaosGo(){chaos=setTimeout(function(){
    if(!running)return;fake=Math.max(0,elapsed+(Math.random()-.5)*4);
    if(Math.random()<.4&&au())tone(220+Math.random()*440,.2,.09);
    setTimeout(function(){fake=null;},60+Math.random()*60);chaosGo();},350+Math.random()*350);}
  function quiet(){clearTimeout(pulse);clearTimeout(chaos);pulse=chaos=0;fake=null;beats.forEach(function(o){try{if(o)o.stop();}catch(e){}});beats=[];}

  // ── what moves ──
  var down=false,crown=0,crownV=0,ang=0,off=0,offV=0,shut=hidden()?1:0,shutTo=shut,mk=0,mkTo=0,lens=0,lensTo=0,tStop=0,tGo=0,tPerfect=-9e9,lastTick=0,beatAt=-9e9,jolt=0,face=0,bits=[],until=0,raf=0,prev=0,blink=0,eye=[0,0],msg='',msgSub='',msgCol=INK;
  mk=mkTo=aim()*36%360;
  // the touch's own time is the time of the press, however late the page gets to hear of it.
  // A new event made this instant tells how long ago that was, on the events' own clock, so a browser
  // whose events run on another clock is read right as well. No time on the event: the page's clock.
  var seen=null,seen0=null;
  function now(e){var t=T(),s=e&&e.timeStamp,d=-1,u;try{if(s>0)d=new Event('x').timeStamp-s;}catch(x){}
    u=d>=0&&d<5000?t-d:t;if(d>=0&&Math.abs(u-s)<1)u=s;seen={own:d>=0?s:null,page:t,used:u};return u;}
  function wake(ms){until=Math.max(until,T()+ms);if(!raf)raf=requestAnimationFrame(frame);}
  function hit(e){
    down=true;au();
    if(running){stop(false,now(e));pressed();return;}
    if(T()-tStop<(res&&res.p?1100:480)){SFX.crown();wake(300);return;}   // a second knock of the same thumb is not a new round
    var was=running,at=now(e);start(at);if(!was&&running)seen0=seen;
  }
  // the readout of the last stop: by the touch's own time, by the page's clock, and what the game went by
  function pressed(){if(!ftel||!seen0||!seen)return;var a=seen0,b=seen,s=function(x){return x.toFixed(4);};
    ftel.lastChild.textContent=(a.own!=null&&b.own!=null?'Touch '+s((b.own-a.own)/1000):'Touch gives no time')+', page '+s((b.page-a.page)/1000)+' s\nused '+s((b.used-a.used)/1000)+' s, heard '+(b.page-b.used).toFixed(1)+' ms late';}
  function letgo(){if(!down)return;down=false;if(!running||T()-tGo>60)SFX.up();wake(400);}
  press.addEventListener('pointerdown',function(e){if(e.button)return;e.preventDefault();hit(e);});
  press.addEventListener('keydown',function(e){if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();hit(e);}});
  press.addEventListener('keyup',letgo);
  press.addEventListener('click',function(e){if(e.detail===0&&e.isTrusted&&!down){hit(e);letgo();}});
  window.addEventListener('pointerup',letgo);window.addEventListener('pointercancel',letgo);
  root.addEventListener('contextmenu',function(e){e.preventDefault();});

  function fresh(){gen++;tries=[];best=Infinity;elapsed=0;over=false;phase=0;d1=0;res=null;lensTo=0;face=0;}
  function start(at){
    if(running)return;
    if(mode==='daily'){var dd=dailyDone();if(dd){SFX.crown();say('Daily already played. Come back tomorrow.');msg='BACK TOMORROW';msgSub='';msgCol=RED;wake(400);return;}}
    if(over)fresh();
    var from=res?ang:0;
    target=aim();t0=at||T();tGo=t0;elapsed=0;running=true;res=null;lensTo=0;lastTick=0;face=0;d1=0;
    off=((from%360)+540)%360-180;offV=0;     // the hand flies back while the time already runs
    if(Math.abs(off)>8)SFX.fly();
    SFX.crown();if(mode!=='beat')SFX.go();buzz(12);
    if(mode==='beat')layBeats();
    else if(mode==='heartbeat'){if(navigator.vibrate)pulses(1);else{say('No pulse on this device, so it knocks instead');layBeats();}}
    else if(mode==='chaos')chaosGo();
    if(hidden()&&shut<.9){shutTo=1;SFX.shut();}
    msg=mode==='beat'?'ON THE TENTH':mode==='countdown'?'STOP AT 0':'STOP AT '+target;msgSub='';msgCol=RED;
    root.classList.remove('idle');root.classList.toggle('dark',hidden());document.body.classList.add('stwrun');lid.style.zIndex=0;
    press.setAttribute('aria-label','Stop');lidText();turnMark();wake(100);
  }
  function stop(auto,at){
    if(!running)return;
    elapsed=((at||T())-t0)/1000;
    SFX.clack();jolt=1;buzz(28);
    if(mode==='twostop'&&!phase&&!auto){
      d1=Math.abs(elapsed-5);phase=1;target=10;msg=f2(elapsed)+', NOW 10';say('First stop '+f2(elapsed)+'. Now catch ten');turnMark();wake(300);return;
    }
    running=false;quiet();tStop=T();
    var d2=Math.abs(elapsed-target),d=mode==='twostop'&&phase?d1+d2:d2,tw=mode==='twostop'&&phase;phase=0;
    var t=tier(d);
    tries.push({t:elapsed,d:d,tier:t,target:target,late:elapsed>=target,first:tw?d1:0});if(d<best)best=d;
    res={d:d,near:d2,late:elapsed>=target,tier:t,auto:auto,p:t.sb===3,target:target};
    // pay: the same drops as ever
    for(var i=0;i<t.sb;i++)_e('progress');
    if(t.lbl==='PERFECT'){_e('game_win');_playWin();_sr('stopten',{w:true,s:Math.round(d*1000),mode:mode,lo:1});}
    else if(t.sb>0)_e('milestone');
    if(t.sb>0){stats.w++;stats.streak++;if(!stats.best||d<stats.best)stats.best=d;}
    else{stats.l++;if(t.lbl!=='CLOSE')stats.streak=0;}
    saveStats();
    // the hand has weight: it runs on a little and springs back to the truth
    ang=truth();off=0;offV=(mode==='countdown'?-1:1)*230;
    face=auto?-1:t.face;msg=auto?'TIME OUT':t.lbl;msgCol=auto?RED:t.col;msgSub=f2(d)+(tw?' off in all':d<.005?' off':res.late?' late':' early');
    if(shutTo){shutTo=0;SFX.shut();}
    setTimeout(function(){if(res&&!running&&res.near<=.15){lensTo=1;SFX.glass();wake(600);}},260);
    if(res.p){tPerfect=T();SFX.perfect();if(!calm)burst();rays.classList.remove('go');void rays.offsetWidth;rays.classList.add('go');buzz([30,60,30,60,90]);}
    else{if(t.sb&&!calm)chips(t.sb*16);if(t.lbl==='SO CLOSE')SFX.near();else if(t.lbl==='NICE')SFX.nice();else if(t.lbl==='MISS'||auto)SFX.miss();}
    say(msg+', '+f2(elapsed)+' seconds, '+msgSub);
    if(tries.length>=MAX){
      over=true;
      if(isFinite(best)&&best>=0.005)_sr('stopten',{w:false,s:Math.round(best*1000),mode:mode,lo:1});
      if(mode==='daily'&&isFinite(best)){try{localStorage.setItem('lw_st_daily',JSON.stringify({day:day(),best:best,attempts:tries.length,tier:tier(best).lbl}));}catch(e){}}
      var g=gen;setTimeout(function(){if(g!==gen||running||!root.isConnected)return;msg=rank(best);msgCol=best<=.05?GRN:INK;msgSub='best '+f2(best);lidText();SFX.plate();wake(200);},res.p?2600:1500);
    }
    document.body.classList.remove('stwrun');root.classList.remove('dark');lid.style.zIndex='';
    press.setAttribute('aria-label',over&&mode!=='daily'?'Play three more':'Start');
    lidText();wake(3200);
  }
  function say(s){live.textContent=s;}
  function idleText(){var dd=mode==='daily'&&dailyDone();if(dd){msg='DONE TODAY';msgSub='best '+f2(dd.best);msgCol=GRN;}else{msg='PRESS TO START';msgSub='';msgCol=RED;}root.classList.toggle('idle',!dd);}
  function turnMark(){var to=aim()*36%360,d=((to-mk)%360+540)%360-180;if(Math.abs(d)>1){mkTo=mk+d;SFX.mark();wake(700);}}
  function lidText(){
    var k,n=tries.length,dd=mode==='daily'&&dailyDone(),D=DESC[mode];
    tName.style.display=n||running?'none':'';tName.textContent='Stop at Ten';
    // the try on the dial: the one that runs, or the one whose result still shows
    tHead.textContent=over&&!running?'YOUR THREE':n||running?'TRY '+(running?n+1:n)+' OF 3':'THREE TRIES';
    for(k=0;k<3;k++){var r=tries[k],show=n||running;tTry[k].style.display=tOff[k].style.display=show?'':'none';
      tTry[k].textContent=r?f2(mode==='countdown'?Math.abs(10-r.t):r.t):'\u2013';tTry[k].style.color=r?r.tier.col:'#7E6541';tOff[k].textContent=r?(r.d<.005?'perfect':f2(r.d)+(r.first?' off':r.late?' late':' early')):'';tOff[k].style.color=r?INK:DIM;}
    share.style.display=dd&&!running?'':'none';tDes1.style.display=tDes2.style.display=tStat.style.display=dd&&!running?'none':'';
    tDes1.textContent=D[0];tDes2.textContent=D[1];
    tStat.textContent=stats.best?'best '+f2(stats.best)+' off':'no best yet';
    for(k=0;k<9;k++){btn[k].classList.toggle('on',MODES[k]===mode);btn[k].setAttribute('aria-pressed',MODES[k]===mode?'true':'false');}
  }

  // ── drawing ──
  function truth(){var t=running||res?elapsed:0;return mode==='countdown'&&(running||res)?(10-t)*36:t*36;}
  function burst(){bits=[];var o=stage._o,x=o[0]+L.wx*sc,y=o[1]+L.wy*sc;for(var i=0;i<90;i++){var q=Math.random()*6.283,v=160+Math.random()*560;bits.push({x:x+Math.cos(q)*120*sc,y:y+Math.sin(q)*120*sc,vx:Math.cos(q)*v,vy:Math.sin(q)*v-120,r:1.5+Math.random()*4.5,s:Math.random()*6,a:0,l:1.1+Math.random()*1.3});}}
  function chips(k){var o=stage._o,q=R(truth()),x=o[0]+(L.wx+Math.cos(q)*138)*sc,y=o[1]+(L.wy+Math.sin(q)*138)*sc;for(var i=0;i<k;i++){var g=Math.random()*6.283,v=60+Math.random()*260;bits.push({x:x,y:y,vx:Math.cos(g)*v,vy:Math.sin(g)*v-90,r:1.2+Math.random()*2.6,s:Math.random()*6,a:0,l:.5+Math.random()*.7});}}
  function frame(t){
    raf=0;var n=T(),dt=Math.min(.05,(n-(prev||n))/1000);prev=n;
    if(ft)ft.tick(n);
    if(!root.isConnected)return;
    var i,s,u;
    if(running){
      elapsed=(n-t0)/1000;
      if(elapsed>=AUTO){stop(true);}
      else if(!hidden()&&mode!=='beat'){var k=Math.floor(elapsed*5);if(k>lastTick){lastTick=k;SFX.tick(k%5===0);if(k%5===0)buzz(5);}}
      if(mode==='beat'){var bk=Math.floor(elapsed);if(bk>lastTick){lastTick=bk;beatAt=n;}}
      wake(100);
    }
    // springs
    for(i=0;i<4;i++){s=dt/4;
      u=(down?1:0)-crown;crownV+=(u*2600-crownV*58)*s;crown+=crownV*s;
      if(running){off*=Math.exp(-s*26);}else{offV+=(-off*1500-offV*24)*s;off+=offV*s;}
      shut+=(shutTo-shut)*(1-Math.exp(-s*13));lens+=(lensTo-lens)*(1-Math.exp(-s*(lensTo?11:22)));
      mk+=(mkTo-mk)*(1-Math.exp(-s*9));jolt*=Math.exp(-s*15);}
    if(Math.abs(offV)+Math.abs(off)*9+Math.abs(crownV)*9>.4||Math.abs(shut-shutTo)+Math.abs(lens-lensTo)+Math.abs(mk-mkTo)/60+jolt>.004)wake(60);
    if(running){var e=elapsed*10,fl=Math.floor(e),fr=e-fl;ang=truth()+(mode==='countdown'?1:-1)*(fr-Math.min(1,fr*1.7))*-1.1;}   // a small lurch at every tooth, never more than a hair
    if(fake!=null&&running)ang=fake*36;
    if(jolt>.01&&!calm)stage.style.transform='translate('+(-3*jolt*Math.cos(n/9)).toFixed(2)+'px,'+(4*jolt*Math.cos(n/11)).toFixed(2)+'px) '+stage._t;else if(stage.style.transform!==stage._t)stage.style.transform=stage._t;
    paint(n);sparks(dt,n);
    if(!raf&&n<until)raf=requestAnimationFrame(frame);
  }
  function txt(s,x,y,size,col,w){c.font=(w||800)+' '+size+'px StWatch,serif';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y);}
  function R(d){return(d-90)*Math.PI/180;}
  function paint(n){
    var k=cv._k,i;c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,CW,CH);c.translate(CX,CY);
    var gl=Math.max(0,1-(n-tPerfect)/2600),pf=gl>0;
    // crown
    c.save();c.rotate(L.ang*Math.PI/180);var cp=crown*8;spr('crownsh',-52-(L.ang?-6:8),-292+(L.ang?8:8)+cp,104,74);spr('crown',-45,-285+cp,90,60);c.restore();
    // the mark on the bezel
    c.save();c.rotate(mk*Math.PI/180);spr('marker',-20,-189,40,40);c.restore();
    // how far off, as a piece of the ring
    // the enamel itself is laid under it first, so the colour soaks in and the figures stay printed on top
    if(res&&bg.complete&&bg.naturalWidth){var dz=bg.naturalWidth/L.w;c.save();c.beginPath();c.arc(0,0,149,0,7);c.clip();c.drawImage(bg,(L.wx-150)*dz,(L.wy-150)*dz,300*dz,300*dz,-150,-150,300,300);c.restore();}
    if(res){var g=Math.min(1,(n-tStop)/380),A=mode==='countdown'?0:res.target*36,B=truth(),q=(B-A);if(Math.abs(q)>359)q=q>0?359:-359;q*=g*(2-g);
      c.save();c.globalCompositeOperation='multiply';if(res.p){var pg=c.createRadialGradient(0,30,20,0,0,149),pa=(.5+.45*gl)*g;pg.addColorStop(0,'rgba(255,240,196,'+(pa*.5).toFixed(3)+')');pg.addColorStop(.55,'rgba(255,222,140,'+pa.toFixed(3)+')');pg.addColorStop(1,'rgba(244,172,52,'+pa.toFixed(3)+')');c.fillStyle=pg;}else c.fillStyle=res.tier.sb?'rgba(128,196,126,.85)':'rgba(236,112,88,.8)';c.beginPath();
      if(res.p)c.arc(0,0,149,0,7);else{c.arc(0,0,149,R(A),R(A+q),q<0);c.arc(0,0,92,R(A+q),R(A),q>=0);}c.fill();c.restore();}
    // earlier tries stay as pins on the ring
    for(i=0;i<tries.length-(res?1:0);i++){var a2=R(mode==='countdown'?(10-tries[i].t)*36:tries[i].t*36);c.fillStyle=INK;c.beginPath();c.arc(Math.cos(a2)*137,Math.sin(a2)*137,3.6,0,7);c.fill();c.fillStyle='#fff6df';c.beginPath();c.arc(Math.cos(a2)*137+.9,Math.sin(a2)*137-.9,1.2,0,7);c.fill();}
    // the figures ring out one after another on a perfect ten
    if(pf){c.save();for(i=1;i<=10;i++){var z=(n-tPerfect-120-i*70)/760;if(z>0&&z<1){var x=Math.cos(R(i*36))*108,y=Math.sin(R(i*36))*108,zz=1-(1-z)*(1-z);c.lineWidth=1+4*(1-z);c.strokeStyle='rgba(255,250,226,'+(1-z).toFixed(3)+')';c.beginPath();c.arc(x,y,13+zz*19,0,7);c.stroke();c.lineWidth=1.4;c.strokeStyle='rgba(168,92,10,'+(.8*(1-z)).toFixed(3)+')';c.beginPath();c.arc(x,y,16+zz*22,0,7);c.stroke();}}c.restore();}
    if(n-beatAt<260&&running){c.strokeStyle='rgba(179,38,26,'+(.7*(1-(n-beatAt)/260)).toFixed(3)+')';c.lineWidth=5;c.beginPath();c.arc(0,0,88+(n-beatAt)/14,0,7);c.stroke();}
    var five=res&&res.target===5&&lens>.3,ms=msg.length>13?12.5:msg.length>10?14.5:res&&msg.length<9?21:17,pop=res?1+.35*Math.max(0,1-(n-tStop)/220):1;
    if(n-tPerfect<2250){}else if(five)txt(msg+', '+msgSub,0,-72,14,msgCol);else{c.save();c.translate(0,78);c.scale(pop,pop);txt(msg,0,0,ms,msgCol);c.restore();if(msgSub)txt(msgSub,0,94,12.5,INK,700);}
    // the hand
    c.save();var ha=(ang+off)*Math.PI/180;
    c.save();c.translate(-5,6);c.rotate(ha);spr('handsh',-25,-150,50,230);c.restore();c.rotate(ha);spr('hand',-25,-150,50,230);c.restore();spr('hub',-15,-15,30,30);
    // the bar with its two panes is a bridge: the hand's weight swings under it, and never over the sprout
    if(bg.complete&&bg.naturalWidth){var bz=bg.naturalWidth/L.w;c.save();rr(-76.5,12.5,153,53,9);c.clip();c.drawImage(bg,(L.wx-78)*bz,(L.wy+12)*bz,156*bz,55*bz,-78,12,156,55);c.restore();}
    sprout(n);
    var dg=res?(mode==='countdown'?f2(res.near):f2(elapsed)):running?(mode==='countdown'?f2(Math.max(0,10-elapsed)):f2(fake!=null?fake:elapsed)):mode==='countdown'?'10.00':'0.00';
    if(mode==='daily'&&!running&&!res){var dd=dailyDone();if(dd)dg=f2(dd.best);}
    var wd=[],tot=0;for(i=0;i<dg.length;i++){wd[i]=dg[i]==='.'?9:18;tot+=wd[i];}var px=-25-tot/2,hot=res&&res.tier.sb;
    for(i=0;i<dg.length;i++){txt(dg[i],px+wd[i]/2,40.5,29.5,hot&&!res.p?res.tier.col:INK);px+=wd[i];}
    // the shutter, two halves that slide under the bezel
    if(shut>.004){c.save();c.beginPath();c.arc(0,0,153,0,7);c.clip();var so=(1-shut)*158;for(i=-1;i<=1;i+=2){c.save();c.beginPath();c.rect(i<0?-160-so:so,-160,160,320);c.clip();spr('shutter',-156+i*so,-156,312,312);c.restore();if(so>1){var sg=c.createLinearGradient(i*so,0,i*(so-16),0);sg.addColorStop(0,'rgba(20,8,0,.5)');sg.addColorStop(1,'rgba(20,8,0,0)');c.fillStyle=sg;c.fillRect(i<0?-so:so-16,-156,16,312);}}
      if(shut>.9){var sa=(shut-.9)*10;c.globalAlpha=sa;plaque(msg,running?RED:msgCol);}
      c.restore();}
    glass(pf?gl:0);
    if(lens>.01)drawLens(n);
  }
  function plaque(s,col){var w=150,h=40;c.fillStyle='#4a2c0c';rr(-w/2-3,62-h/2-3,w+6,h+6,11);c.fill();c.fillStyle='#F4E9CD';rr(-w/2,62-h/2,w,h,8);c.fill();c.strokeStyle='#8a5a22';c.lineWidth=1;rr(-w/2+3.5,62-h/2+3.5,w-7,h-7,6);c.stroke();txt(s,0,63,s.length>13?14:16.5,col);}
  function rr(x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
  function glass(g){
    c.save();c.beginPath();c.arc(0,0,154,0,7);c.clip();
    var s=c.createLinearGradient(120,-120,20,10);s.addColorStop(0,'rgba(255,240,205,.30)');s.addColorStop(.55,'rgba(255,240,205,.05)');s.addColorStop(1,'rgba(255,240,205,0)');
    c.fillStyle=s;c.beginPath();c.moveTo(40,-160);c.quadraticCurveTo(70,-40,165,20);c.lineTo(165,-160);c.closePath();c.fill();
    if(g){c.globalCompositeOperation='lighter';c.fillStyle='rgba(255,190,70,'+(.30*Math.max(0,g*1.6-.6)).toFixed(3)+')';c.fillRect(-160,-160,320,320);}
    c.restore();
  }
  function sprout(n){
    var hop=face===2?Math.abs(Math.sin((n-tStop)/130))*Math.max(0,1-(n-tStop)/2200)*7:0,y=-hop*.3,sh=hidden()&&running,ex=0,ey=0;
    if(running||res){ex=Math.sin(ang*Math.PI/180)*2.1;ey=-Math.cos(ang*Math.PI/180)*1.7;}
    eye[0]+=(ex-eye[0])*.25;eye[1]+=(ey-eye[1])*.25;
    c.save();c.translate(49,46);c.scale(.88,.88);c.strokeStyle=c.fillStyle=INK;c.lineWidth=2;c.lineCap='round';var bl=blink>n;
    for(var i=-1;i<=1;i+=2){c.beginPath();
      if(sh||bl){c.moveTo(i*6.5-2.6,y);c.lineTo(i*6.5+2.6,y);c.stroke();}
      else if(face>0){c.arc(i*6.5,y+1.6,2.9,3.4,6.02);c.stroke();}
      else{c.arc(i*6.5+eye[0],y+eye[1],face<0?1.9:2.5,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(i*6.5+eye[0]+.8,y+eye[1]-.8,.8,0,7);c.fill();c.fillStyle=INK;}}
    c.lineWidth=1.8;c.beginPath();
    if(face<0)c.arc(0,y+10,3.2,3.5,5.9);else if(face>0){c.arc(0,y+4.5,face===2?4.6:3.8,.2,2.94);if(face===2){c.closePath();c.fillStyle='#8E2A20';c.fill();}}else if(running){c.moveTo(-2,y+7);c.lineTo(2,y+7);}else c.arc(0,y+4.6,3,.35,2.8);
    c.stroke();c.restore();
  }
  // the loupe: the same ring ten times larger, so a hundredth can be seen
  function drawLens(n){
    var A=(res?res.target:10)*36%360,ra=A===252?143:A?128:L.ang?122:134,z=.86,e=lens,r=60,q=R(A),fl=A>90&&A<270,x=Math.cos(q)*ra+(1-e)*(fl?-60:170),y=Math.sin(q)*ra+(1-e)*(fl?90:-70);
    c.save();c.translate(x,y);c.rotate((1-e)*.5);c.globalAlpha=Math.min(1,e*3);
    c.save();if(A===180)c.scale(1,-1);else if(fl)c.scale(-1,-1);c.scale(z,z);c.translate(25,-25);spr('loupesh',-120-14,-120+(fl?-16:16),240,240);c.restore();
    c.save();c.beginPath();c.arc(0,0,r+1,0,7);c.clip();
    var bgG=c.createRadialGradient(14,-18,6,0,0,r+4);bgG.addColorStop(0,'#FFF8E4');bgG.addColorStop(.75,'#F3E5C2');bgG.addColorStop(1,'#CDB684');c.fillStyle=bgG;c.fillRect(-70,-70,140,140);
    if(res){c.save();c.rotate(A*Math.PI/180);var u=res.near<=.052?10:3.6,sg=(mode==='countdown'?-1:1),dx=(sg*(elapsed-res.target)*100+off/3.6*10*(u/10))*u,j,X=Math.max(-54,Math.min(54,dx));
      if(res.p){var lg=c.createRadialGradient(0,4,4,0,0,60);lg.addColorStop(0,'rgba(255,206,84,.95)');lg.addColorStop(.6,'rgba(250,190,70,.7)');lg.addColorStop(1,'rgba(226,146,30,.45)');}c.fillStyle=res.p?lg:res.tier.sb?'rgba(96,170,104,.55)':'rgba(222,84,62,.42)';if(res.p)c.fillRect(-64,-64,128,128);else c.fillRect(Math.min(0,X),-32,Math.abs(X),64);
      c.fillStyle=INK;c.fillRect(-70,-35.500,140,2.200);
      for(j=-18;j<=18;j++){var tn=j%10===0,hf=j%5===0;if(!j)continue;c.fillRect(j*u-(hf?1:.6),-34,hf?2:1.200,tn?24:hf?17:11);}
      c.fillStyle=RED;c.fillRect(-2,-34,4,30);var at=(mode==='countdown'?-1:1)*(elapsed-res.target)*100*u,no=String(mode==='countdown'?0:res.target);
      // the ten stands open as on the dial, a single figure steps to the free side of the hand
      c.save();c.translate(no.length>1||Math.abs(at)>26?0:at>0?-18:18,17);c.rotate(-A*Math.PI/180);if(no.length>1){txt('1',-14,0,31,RED);txt('0',16,0,31,RED);}else txt(no,0,0,31,RED);c.restore();
      // the hand's tip, large
      c.save();c.translate(dx,0);c.fillStyle='rgba(60,20,10,.28)';c.beginPath();c.moveTo(-6,-22);c.lineTo(-14,70);c.lineTo(3,70);c.closePath();c.fill();
      var hg=c.createLinearGradient(-6,0,6,0);hg.addColorStop(0,'#7E140D');hg.addColorStop(.55,'#D4392A');hg.addColorStop(1,'#A31E14');c.fillStyle=hg;c.globalAlpha*=.93;c.beginPath();c.moveTo(0,-30);c.lineTo(5.500,70);c.lineTo(-5.500,70);c.closePath();c.fill();c.restore();c.restore();}
    var gs=c.createLinearGradient(40,-50,-10,10);gs.addColorStop(0,'rgba(255,255,255,.55)');gs.addColorStop(.5,'rgba(255,255,255,.06)');gs.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gs;c.beginPath();c.ellipse(22,-26,44,26,.7,0,7);c.fill();
    c.restore();
    c.save();if(A===180)c.scale(1,-1);else if(fl)c.scale(-1,-1);c.scale(z,z);c.translate(25,-25);spr('loupe',-120,-120,240,240);c.restore();
    c.restore();
  }
  function sparks(dt,n){
    var big=(n-tPerfect)/1000;
    if(!bits.length&&!(big<2.5)){if(fx.style.display!=='none')fx.style.display='none';return;}
    fx.style.display='';fc.setTransform(dpr,0,0,dpr,0,0);fc.clearRect(0,0,W,H);
    var i,b,o=stage._o;fc.globalCompositeOperation='lighter';
    for(i=bits.length-1;i>=0;i--){b=bits[i];b.a+=dt;if(b.a>b.l){bits.splice(i,1);continue;}b.vx*=1-dt*1.9;b.vy=b.vy*(1-dt*1.9)+260*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.s+=dt*9;var v=1-b.a/b.l,w=b.r*Math.abs(Math.cos(b.s));fc.fillStyle='rgba(255,'+(170+60*v|0)+',90,'+(.95*v).toFixed(3)+')';fc.save();fc.translate(b.x,b.y);fc.rotate(b.s*.4);fc.beginPath();fc.ellipse(0,0,w+.5,b.r,0,0,7);fc.fill();fc.restore();}
    fc.globalCompositeOperation='source-over';
    if(big<2.5){var s=big<.16?2.3-1.3*big/.16:big>2.1?1-(big-2.1)*2.3:1+.04*Math.sin(big*7),al=big>2.1?1-(big-2.1)/.4:1;
      fc.save();fc.globalAlpha=Math.max(0,al);fc.translate(o[0]+L.wx*sc,o[1]+(L.wy+118)*sc);fc.scale(s*sc,s*sc);fc.rotate(-.05);fc.font='900 62px StWatch,serif';fc.textAlign='center';fc.textBaseline='middle';fc.lineJoin='round';
      fc.lineWidth=15;fc.strokeStyle='#3A1D06';fc.strokeText('PERFECT',-2,4);fc.strokeText('PERFECT',0,0);var g=fc.createLinearGradient(0,-26,0,24);g.addColorStop(0,'#FFF3C4');g.addColorStop(.5,'#FFD063');g.addColorStop(1,'#E08E1E');fc.fillStyle=g;fc.fillText('PERFECT',0,0);fc.restore();}
    wake(60);
  }
  var blinker=setInterval(function(){if(!running&&root.isConnected&&!document.hidden){blink=T()+130;wake(200);}},4300);

  // ── the doors the page has always had ──
  window._STS=function(){if(!running){au();start(T());setTimeout(letgo,90);}};
  window._STX=function(){if(running)stop(false,T());};
  window._STN=function(){running=false;quiet();fresh();document.body.classList.remove('stwrun');root.classList.remove('dark');lid.style.zIndex='';ang=0;off=0;target=aim();shutTo=hidden()?1:0;idleText();lidText();turnMark();wake(400);};
  window._STM=function(m){
    if(running||MODES.indexOf(m)<0)return;
    if(m===mode&&!tries.length)return;
    mode=m;try{localStorage.setItem('lw_st_mode',m);}catch(e){}
    SFX.plate();buzz(8);var was=shutTo;window._STN();if(shutTo!==was)SFX.shut();say(DESC[m].join(', '));
  };
  window._STshare=function(){
    var d=dailyDone();if(!d)return;
    var s='STOP AT TEN · Daily '+day()+'\n'+d.tier+' · ±'+d.best.toFixed(2)+'s\n\nCan you beat my time?\nhttps://lucidwinds.com/?game=stopten';
    if(navigator.share)navigator.share({text:s,url:'https://lucidwinds.com/?game=stopten'}).catch(function(){copy(s);});else copy(s);
  };
  function copy(s){function ok(){share.textContent='COPIED';say('Copied');setTimeout(function(){share.textContent='SHARE';},1600);}
    function old(){var t=document.createElement('textarea');t.value=s;t.style.cssText='position:fixed;left:-9999px';document.body.appendChild(t);t.select();try{document.execCommand('copy');ok();}catch(e){}t.remove();}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(ok,old);else old();}
  var ov=null;
  window._STR=function(){
    if(ov){shutCard();return;}
    if(running)return;
    ov=document.createElement('div');ov.className='stw-card';ov.id='STrulesOV';var p=stats.w+stats.l;
    ov.innerHTML='<div role="dialog" aria-label="How to play"><div class="sc"><h2>Stop at Ten</h2><p>Press the watch and the hand runs. Press again as close to the red mark as you can. You get three tries, and the glass shows how near each one was.</p>'
      +'<dl><dt>Classic</dt><dd>Watch the hand, stop at ten.</dd><dt>Blind</dt><dd>The dial is shut. Count in your head.</dd><dt>Beat</dt><dd>One knock a second. Stop on the tenth, the high one.</dd><dt>Ladder</dt><dd>The mark goes from five to seven to ten.</dd><dt>Heartbeat</dt><dd>The dial is shut and the phone pulses each second. Stop on the long one.</dd><dt>Countdown</dt><dd>The hand runs back. Stop at zero.</dd><dt>Two stop</dt><dd>Press at five and again at ten. Both misses are added up.</dd><dt>Chaos</dt><dd>The watch jumps and lies. Keep your own count.</dd><dt>Daily</dt><dd>One round a day, and a result to share.</dd></dl>'
      +'<p><b>Perfect</b> is under 0.005 of a second off and gives 3 sunbeams. <b>So close</b>, 0.015, gives 2. <b>Nice</b>, 0.035, gives 1.</p>'
      +'<p><b>Yours so far:</b> '+(p?p+' played, '+Math.round(stats.w/p*100)+' in a hundred hit, best '+(stats.best?f2(stats.best):'none yet')+', run of '+stats.streak:'nothing played yet')+'.</p>'
      +'<div class="b"><button type="button" class="r">Hear the sounds</button><button type="button" class="f">Frame time</button></div><div class="note"></div></div><div class="b"><button type="button" class="go">Back to it</button></div></div>';
    document.body.appendChild(ov);var note=ov.querySelector('.note');
    ov.querySelector('.go').onclick=function(){SFX.plate();shutCard();};ov.addEventListener('click',function(e){if(e.target===ov)shutCard();});
    ov.querySelector('.r').onclick=function(){au();if(reelT){reelStop();note.textContent='';return;}reel(note,0);};
    ov.querySelector('.f').onclick=function(){au();ftOn(!ftel);note.textContent=ftel?'Frame time and press time show at the foot of the screen':'Frame time is off';};
  };
  function shutCard(){reelStop();if(ov)ov.remove();ov=null;wake(200);}
  // every sound once, each with its name
  var REEL=[['The crown goes in',SFX.crown],['The crown comes up',SFX.up],['Start',SFX.go],['Tick',function(){SFX.tick(false);}],['Tick on the second',function(){SFX.tick(true);}],['Stop',SFX.clack],['The hand flies back',SFX.fly],['The shutter',SFX.shut],['The loupe',SFX.glass],['The mark turns',SFX.mark],['A plate in the lid',SFX.plate],['Knock',function(){SFX.beat(ac.currentTime,false);}],['The tenth knock',function(){SFX.beat(ac.currentTime,true);}],['Nice',SFX.nice],['So close',SFX.near],['Miss',SFX.miss],['A perfect ten',SFX.perfect]],reelT=0;
  function reel(note,i){if(i>=REEL.length){reelT=0;note.textContent='That was all of them';return;}note.textContent=(i+1)+' of '+REEL.length+', '+REEL[i][0];REEL[i][1]();reelT=setTimeout(function(){reel(note,i+1);},1300);}
  function reelStop(){clearTimeout(reelT);reelT=0;}
  var ft=null,ftel=null;
  function ftOn(v){if(!v){if(ftel)ftel.remove();ftel=null;ft=null;return;}
    ftel=el('div','',root);ftel.style.cssText='position:absolute;left:50%;bottom:4px;transform:translateX(-50%);font:700 12px/1.2 StWatch,serif;color:#F7E7BE;text-shadow:0 1px 2px #000;pointer-events:none;white-space:pre';
    ftel.style.textAlign='center';var f1=el('div','',ftel);el('div','',ftel).textContent='Stop the watch to see the time of the press';var n=0,sum=0,max=0,at=0,last=0;ft={tick:function(t){if(last&&t-last<400){var d=t-last;n++;sum+=d;if(d>max)max=d;}last=t;if(t-at>1000&&n){f1.textContent=(sum/n).toFixed(1)+' ms a frame, worst '+max.toFixed(0);at=t;n=0;sum=0;max=0;}wake(500);}};wake(500);}
  if(/[?&]ft=1/.test(location.search))ftOn(true);
  function howto(e){var t=e.target&&e.target.closest&&e.target.closest('#shell-howto');if(t){e.preventDefault();e.stopImmediatePropagation();window._STR();}}
  document.addEventListener('click',howto,true);

  // a small door for the picture tools: jump the running clock (never used by the game itself)
  window._STtest={to:function(s){if(running)t0=T()-s*1000;},state:function(){return{mode:mode,running:running,elapsed:elapsed,tries:tries.length,over:over,left:left,shut:shut,lens:lens};}};

  // the shell hangs its music button inside the wallet: give it its own corner
  function seat(){var b=document.getElementById('shell-music-btn'),h=document.querySelector('.shell-hdr');if(b&&h&&b.parentNode!==h&&root.isConnected)h.appendChild(b);}
  seat();setTimeout(seat,400);setTimeout(seat,2500);

  window.addEventListener('resize',layout);window.addEventListener('lw-lock-resize',layout);
  function gone(){running=false;quiet();if(raf)cancelAnimationFrame(raf);raf=0;clearInterval(blinker);clearInterval(watch);reelStop();if(ov)ov.remove();ov=null;
    window.removeEventListener('resize',layout);window.removeEventListener('lw-lock-resize',layout);window.removeEventListener('pointerup',letgo);window.removeEventListener('pointercancel',letgo);document.removeEventListener('click',howto,true);
    document.body.classList.remove('stwon','stwside','stwrun');if(myTable&&window.LW_TABLE===myTable)window.LW_TABLE=null;try{if(ac&&ac.state!=='closed')ac.close();}catch(e){}ac=null;}
  var watch=setInterval(function(){if(!root.isConnected)gone();},1000);
  if(window._lwRegisterGameCleanup)window._lwRegisterGameCleanup(gone);

  G.st&&G.st();
  layout();idleText();lidText();press.setAttribute('aria-label','Start');wake(600);
  try{document.fonts.load('800 20px StWatch').then(function(){wake(200);});}catch(e){}
};
})();
