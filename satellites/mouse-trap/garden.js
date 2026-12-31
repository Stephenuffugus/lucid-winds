/* garden.js: the page of Mouse Trap. The rules (rules.js) change at once on a tap; everything seen here runs after them. ES5. */
(function(){
"use strict";
var BUILD='v1.0', R=window.MT_RULES, MM=window.MT_MOUSE, N=R.N, EMPTY=0, HEDGE=1, INF=9999;
function $(id){ return document.getElementById(id); }
var LS={ get:function(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set:function(k,v){ try{ localStorage.setItem(k,v); }catch(e){} } };
var TESTMODE=/[?&]mttest=1/.test(location.search), EMBED=/[?&]embed=1/.test(location.search), CALM=false;
try{ CALM=matchMedia('(prefers-reduced-motion:reduce)').matches; }catch(e){}
var SET={ sound:true, haptic:true, tele:true };
(function(){ try{ var s=JSON.parse(LS.get('mt_set')||'{}'), ks=['sound','haptic','tele'], i; for(i=0;i<ks.length;i++)if(typeof s[ks[i]]==='boolean')SET[ks[i]]=s[ks[i]]; }catch(e){} })();
function saveSet(){ LS.set('mt_set',JSON.stringify(SET)); }
window._sbCapEarn=function(n,tag){ var granted=0;
  try{ var k='sw_sb_mousetrap', s={}; try{ s=JSON.parse(localStorage.getItem(k)||'{}'); }catch(e){}
    var d=Math.floor(Date.now()/864e5); if(s.d!==d)s={d:d,n:0}; n=Math.min(n,Math.max(0,30-(s.n||0))); if(n<=0)return 0;
    s.n=(s.n||0)+n; localStorage.setItem(k,JSON.stringify(s)); granted=n; }catch(e){}
  if(granted>0&&window.Sunbeam&&Sunbeam.earn)Sunbeam.earn(granted,tag).catch(function(){}); return granted; };
var PROG={ wins:0, plays:0, bestEasy:0, bestMed:0, bestHard:0, streak:0, lastDaily:'', dailyDone:'', dailyWin:false };
(function(){ try{ var s=JSON.parse(LS.get('mousetrap_save')||'{}'), k; for(k in s)if(s.hasOwnProperty(k))PROG[k]=s[k]; }catch(e){} })();
function save(){ LS.set('mousetrap_save',JSON.stringify(PROG)); }
function dateSeed(){ var d=new Date(); return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate(); }
function todayStr(){ return ''+dateSeed(); }
function haptic(ms){ if(SET.haptic&&navigator.vibrate){ try{ navigator.vibrate(ms); }catch(e){} } }
function clamp(v,a,b){ return v<a?a:v>b?b:v; } function mix(a,b,t){ return a+(b-a)*t; } function sst(a,b,x){ x=clamp((x-a)/(b-a),0,1); return x*x*(3-2*x); }
function wrap(a){ while(a>Math.PI)a-=6.283185; while(a<-Math.PI)a+=6.283185; return a; }

/* ================= sound: all of it made here ================= */
var AC=null, OUT=null, NOISE=null;
function ac(){ if(!SET.sound)return null; try{ if(!AC){ AC=new (window.AudioContext||window.webkitAudioContext)(); OUT=AC.createDynamicsCompressor(); OUT.threshold.value=-14; OUT.ratio.value=5; var g=AC.createGain(); g.gain.value=.8; OUT.connect(g); g.connect(AC.destination);
    NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate); var d=NOISE.getChannelData(0),i; for(i=0;i<d.length;i++)d[i]=Math.random()*2-1; } if(AC.state==='suspended')AC.resume(); return AC; }catch(e){ return null; } }
function tone(at,f0,f1,dur,vol,type,atk){ var c=ac(); if(!c)return; var t=c.currentTime+at,o=c.createOscillator(),g=c.createGain(); o.type=type||'sine'; o.frequency.setValueAtTime(f0,t); if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(vol,t+(atk||.006)); g.gain.exponentialRampToValueAtTime(.0001,t+dur); o.connect(g); g.connect(OUT); o.start(t); o.stop(t+dur+.03); }
function hiss(at,dur,f,q,vol,type,f1,atk){ var c=ac(); if(!c)return; var t=c.currentTime+at,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(); s.buffer=NOISE; s.loop=true; b.type=type||'bandpass'; b.frequency.setValueAtTime(f,t); if(f1)b.frequency.exponentialRampToValueAtTime(f1,t+dur); b.Q.value=q; g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(vol,t+(atk||.008)); g.gain.exponentialRampToValueAtTime(.0001,t+dur); s.connect(b); b.connect(g); g.connect(OUT); s.start(t,Math.random()*.8); s.stop(t+dur+.03); }
var PENT=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.51];
var SFX={
  stone:function(){ tone(0,210,120,.07,.22,'triangle'); hiss(0,.05,1900,2,.16); },
  grow:function(){ tone(0,150,90,.10,.24,'triangle'); hiss(.02,.10,900,1.2,.20,'bandpass',2600); var i; for(i=0;i<7;i++)hiss(.06+i*.034+Math.random()*.012,.05,2600+Math.random()*2600,3,.13+.05*Math.random()); for(i=0;i<3;i++)tone(.34+i*.05+Math.random()*.02,1500+Math.random()*900,2300,.05,.035,'sine'); },
  rustle:function(){ var i; for(i=0;i<5;i++)hiss(i*.045,.06,2400+Math.random()*2400,2.5,.10); },
  hop:function(){ tone(0,330,190,.06,.11,'sine'); hiss(0,.03,1400,2,.07); },
  dash:function(){ var i; for(i=0;i<4;i++){ hiss(i*.05,.03,1700,2.5,.08); } },
  sniff:function(){ hiss(0,.06,3400,5,.07,'bandpass',4200); hiss(.10,.06,3400,5,.08,'bandpass',4400); },
  ears:function(){ hiss(0,.05,1200,4,.05); tone(.02,900,1250,.05,.022); },
  squeak:function(){ tone(0,1650,2350,.07,.055,'triangle'); tone(.09,2100,1750,.06,.045,'triangle'); },
  shrug:function(){ tone(0,1500,1150,.12,.05,'triangle'); tone(.14,1150,1420,.10,.045,'triangle'); },
  bite:function(){ hiss(0,.05,1500,1.5,.18,'bandpass',700); hiss(.06,.05,1100,1.5,.10); },
  bloom:function(k){ k=k||0; tone(0,PENT[k%8],PENT[k%8]*1.003,.55,.060,'sine'); tone(0,PENT[k%8]*2,PENT[k%8]*2,.22,.020,'sine'); hiss(0,.08,3000,1.5,.045); },
  win:function(){ var a=[0,2,4,5],i; for(i=0;i<4;i++){ tone(i*.11,PENT[a[i]],PENT[a[i]],.9,.085,'sine'); tone(i*.11,PENT[a[i]]/2,PENT[a[i]]/2,.7,.05,'triangle'); } },
  leap:function(){ hiss(0,.26,600,1,.16,'bandpass',1900); tone(0,420,820,.20,.055,'sine'); },
  grass:function(){ hiss(0,.42,3200,.8,.15,'bandpass',1700,.05); hiss(.16,.4,4200,.8,.08,'bandpass',2100,.06); },
  lose:function(){ tone(0,440,392,.32,.070,'triangle'); tone(.24,330,294,.55,.075,'triangle'); },
  shown:function(){ tone(0,783.99,783.99,.9,.075,'sine'); tone(.14,1174.66,1174.66,1.1,.060,'sine'); tone(.14,392,392,.8,.04,'triangle'); },
  rewind:function(){ hiss(0,.36,2600,1.5,.09,'bandpass',800,.05); },
  bird:function(){ var b=1900+Math.random()*900,i,n=2+Math.floor(Math.random()*3); for(i=0;i<n;i++)tone(i*.13,b*(1+.12*(i%2)),b*(1.15-.1*(i%2)),.09,.013,'sine',.02); },
  ui:function(){ tone(0,260,170,.06,.16,'triangle'); hiss(0,.035,2200,2.5,.10); }
};
var SNAMES={ stone:'Stone lifts', grow:'Hedge grows', rustle:'Leaves shake', hop:'Mouse hops', dash:'Mouse runs', sniff:'Sniff', ears:'Ears turn', squeak:'Squeak', shrug:'Shrug', bite:'Bite', bloom:'Blossom', win:'Trapped', leap:'Leap', grass:'Into the grass', lose:'Got away', shown:'The stone', rewind:'Going back', bird:'Bird', ui:'Button' };
var lastS={};
function sfx(k,a){ if(!SET.sound||mute)return; var n=Date.now(); if(lastS[k]&&n-lastS[k]<35)return; lastS[k]=n; try{ SFX[k](a); }catch(e){} }
function closeAC(){ try{ if(AC){ AC.close(); AC=null; } }catch(e){} }
var mute=false;

/* ================= pictures ================= */
var IM={}, need=0, got=0;
function img(n){ var i=new Image(); need++; i.onload=i.onerror=function(){ got++; key=''; }; i.src='art/'+n+'.webp?v=2'; IM[n]=i; return i; }
'h_h0_0 h_h0_1 h_h1_0 h_h1_1 h_h2_0 h_h2_1 h_g0 h_g1 h_g2 h_g3 h_g4 h_b0 h_b1 h_b2 h_b2s h_b2v tuft_0 tuft_1 tuft_2 tuft_3 tuft_4 tuft_5'.split(' ').forEach(img);
function good(i){ return i&&i.complete&&i.naturalWidth>0; }

/* ================= where things are ================= */
var cv=$('game'), cx=cv.getContext('2d'), W=0,H=0,D=1,U=32,side=false,CX=0,CY=0, cam={x:0,y:0,z:1}, camT={x:0,y:0,z:1}, u=32;
var CZ=Math.cos(MM.EL), SE=Math.sin(MM.EL), KS=1/SE, SUN=MM.SUN, ROW=.9, MS=1.52;
var HV=[[0,.6],[.5,.3],[.5,-.3],[0,-.6],[-.5,-.3],[-.5,.3]];
function gx_(r,c){ return c-5+((r&1)?.5:0)-.25; } function gy_(r){ return -(r-5)*ROW; }
function PX(x){ return CX+(x-cam.x)*u; } function PY(y,z){ return CY-(y+(z||0)*CZ-cam.y)*u; }
var shA=document.createElement('canvas'), shB=document.createElement('canvas'), sa=shA.getContext('2d'), sb=shB.getContext('2d'), key='';
var TAB={x:0,y:9.8,w:9.6,h:4.56};
function vp(){ var v=window.visualViewport; return [Math.round((v&&v.width)||document.documentElement.clientWidth||412),Math.round((v&&v.height)||document.documentElement.clientHeight||915)]; }
function layout(){ var v=vp(); W=v[0]; H=v[1]; D=Math.min(window.devicePixelRatio||1,2.6); if(W*H*D*D>3.6e6)D=Math.sqrt(3.6e6/(W*H)); cv.width=Math.round(W*D); cv.height=Math.round(H*D); shA.width=shB.width=Math.ceil(W/1.6); shA.height=shB.height=Math.ceil(H/1.6); key='';
  side=W>H*1.08;
  if(side){ U=Math.min(H/12.6,W/27); CX=W/2; CY=H*.5; TAB={x:-10.25,y:2.75,w:7.1,h:4.75}; if(!IM.side)img0('side'); }
  else { U=Math.min(W/12.6,H/25); CX=W/2; CY=H*(H/U>27?.51:.515); TAB={x:0,y:9.8,w:9.6,h:4.56}; if(!IM.up)img0('up'); }
  var st=$('stage'), ub=side?Math.min(U,(W/2-6.15*U-10)/7.5):Math.min(U,(W-20)/7.9); st.style.width=W+'px'; st.style.height=H+'px'; st.style.setProperty('--u',Math.max(ub,29.7).toFixed(2)+'px');
  var cs=document.querySelectorAll('.col'),i,s; for(i=0;i<cs.length;i++){ s=cs[i].style; if(side){ s.left=(CX+6.15*U)+'px'; s.right='0'; s.top='0'; s.bottom='0'; } else { s.left='0'; s.right='0'; s.top=(CY+5.95*U)+'px'; s.bottom='0'; } }
  var pc=document.querySelector('#s-play .col'); if(!side){ pc.style.justifyContent='flex-end'; pc.style.paddingBottom='18px'; } else { pc.style.justifyContent='center'; pc.style.paddingBottom='0'; }
  $('p-row').style.flexDirection=side?'column':'row'; $('p-row').style.gap=side?'12px':'26px'; W0=W; H0=H; meadow(); }
var W0=0,H0=0;
function img0(k){ var i=new Image(); i.onload=function(){ if(blur[k])blur[k]=null; }; i.src='art/place-'+k+'.webp?v=2'; IM[k]=i; }
var blur={};
/* ---- the live grass round the wall ---- */
var TU=[];
function meadow(){ var rng=R.mulberry32(side?5:9),i,x,y,o,s,t; TU=[]; function free(x,y){ if(side){ if(x>5.9&&x<16&&Math.abs(y+2-(x-7)*-.1)<1.0)return false; if(Math.hypot(x+10.2,y+5.2)<2.7)return false; if(Math.abs(x+10.25)<4.3&&y>-.9&&y<6)return false; } else { if(Math.abs(x+3.25)<1.05&&y<-6.3)return false; if(Math.hypot(x-3.35,y+8.6)<2.85)return false; if(Math.abs(x)<5.6&&y>6.0)return false; } return true; }
  for(i=0;i<(side?150:120);i++){ t=rng(); s=rng(); if(t<.30){ x=mix(-6.6,6.6,s); y=-5.75-rng()*(side?.75:1.5); } else if(t<.45){ x=mix(-6.6,6.6,s); y=5.75+rng()*.5; } else if(side&&t>.72){ x=(rng()<.5?-1:1)*mix(7,16,rng()); y=mix(-6.3,6,s); } else if(!side&&t>.72){ x=mix(-6.6,6.6,s); y=mix(-13.5,-7,rng()); } else { x=(rng()<.5?-1:1)*(6.35+rng()*(side?1.3:.35)); y=mix(-6,6,s); }
    if(!free(x,y))continue; TU.push({x:x,y:y,k:Math.floor(rng()*6),s:.72+rng()*.5,p:rng()*6.28,f:rng()<.5?-1:1,b:0}); }
  TU.sort(function(a,b){ return b.y-a.y; }); }

/* ================= hedges on show ================= */
var HG=[],i0; for(i0=0;i0<N*N;i0++)HG.push({on:false,t:9,v:(i0*7+(i0>>3))%3,s:.965+((i0*37)%11)/11*.075,ro:9,bl:-1,flip:(i0*13)%2});
function setH(i,on,delay){ var h=HG[i]; if(h.on===on)return; h.on=on; h.t=-(delay||0); h.bl=-1; h.drop=false; }
var parts=[];
function puff(kind,x,y,z,n,sp,up){ var i,a; for(i=0;i<n;i++){ a=Math.random()*6.283; parts.push({k:kind,x:x,y:y,z:z,vx:Math.cos(a)*sp*(.4+Math.random()*.8),vy:Math.sin(a)*sp*(.4+Math.random()*.8)*.8,vz:(up||1)*(.5+Math.random()),a:Math.random()*6,w:(Math.random()-.5)*9,t:0,l:.55+Math.random()*.6,s:.6+Math.random()*.7}); } if(parts.length>260)parts.splice(0,parts.length-260); }
function stepParts(dt){ var i,p; for(i=parts.length-1;i>=0;i--){ p=parts[i]; p.t+=dt; var li=p.k==='petal'; p.vz-=(li?1.3:5.2)*dt; if(li){ p.vx+=(-.45-p.vx)*dt*1.5; p.vy*=1-dt; } p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt; p.a+=p.w*dt; if(p.z<.02){ p.z=.02; p.vz=0; p.vx*=.6; p.vy*=.6; p.w=0; } if(p.t>p.l*(li?2.6:1))parts.splice(i,1); } }

/* ================= the mouse on show ================= */
var MO=new MM.Mouse(230), A={x:gx_(5,5),y:0,lift:0,dir:Math.PI*.9,vis:1,sink:0,clip:0}, P=MM.pose({face:2.7}), T=MM.pose({face:2.7}), Q=[], act=null, CLK=0, blinkT=1.6, fl=0, listen=0, listenDir=0, finger=null, steps=[], mood={ways:6,near:9,to:null,phase:'title'}, wander=1;
function dirTo(x,y){ return Math.atan2(x-A.x,(y-A.y)*KS); }
function bodyFace(d){ var s=Math.sin(d)>=0?1:-1; return s*(Math.abs(d)*.45+Math.PI*.42); }
function push(o){ Q.push(o); }
function clearQ(){ Q=[]; act=null; }
function lookAt(o,d,amt){ var h=clamp(wrap(d-o.face),-1.15,1.15); o.hy=h*(amt==null?1:amt); o.gx=clamp(wrap(d-o.face)*1.1,-1,1); o.gz=Math.abs(wrap(d))<1.2?.35:-.05; return o; }
function rest(){ /* what it does while it waits: ears, tail and feet say how it feels */
  var d=mood.to?dirTo(gx_(mood.to.r,mood.to.c),gy_(mood.to.r)):Math.PI, o={}, t=CLK, k;
  if(finger&&mood.phase==='title'){ d=dirTo(finger.x,finger.y); o.face=bodyFace(d); lookAt(o,d); o.earL=o.earR=.55; o.pitch=.02; o.hp=.18; o.tail=.55; return o; }
  if(mood.phase==='away'){ o.face=Math.PI; o.wave=1; o.earL=o.earR=.45; o.tail=1; o.tw=1.1; o.arm=0; o.hr=.14*Math.sin(t*3); o.pitch=0; return o; }
  if(mood.phase==='eat'){ o.face=Math.PI-.35; o.eat=1; o.lid=.42+.18*Math.sin(t*13); o.hp=-.06+.035*Math.sin(t*26); o.tail=.25; o.tw=.12; o.pitch=0; o.earL=.2; o.earR=.2; return o; }
  o.face=bodyFace(d); k=Math.sin(t*.9)+Math.sin(t*2.23+1);
  if(mood.phase==='title'){ o.face=Math.PI*.86; o.hy=.35*Math.sin(t*.7); o.gx=.5*Math.sin(t*.7); o.tail=.2; o.tw=.10; o.earL=.15*Math.sin(t*1.7); o.earR=.15*Math.sin(t*1.3+1); return o; }
  if(listen>0){ d=listenDir; }
  lookAt(o,d);
  if(mood.near<=1){ o.pitch=.42; o.hp=.12; o.arm=.55; o.tail=.9; o.tw=.35; o.sit=.35; o.earL=o.earR=.35; o.lid=0; o.stride=.0; }
  else if(mood.ways<=2){ var q=(t*1.15)%3; if(q>1.7&&q<2.5&&listen<=0)lookAt(o,d+(q<2.1?1.5:-1.4)); o.earB=.45; o.tail=-1; o.pitch=.24; o.hp=.10; o.arm=0; o.earL=.25; o.earR=.25; o.sit=.8; }
  else { o.pitch=.04; o.hp=.05; o.tail=mood.ways<=3?-.15:.35; o.tw=.13; o.earL=.12*k; o.earR=-.10*k; if(k>1.55)o.hr=.12; }
  if(listen>0){ var e=wrap(listenDir-o.face); o.earR=e>0?1:-.35; o.earL=e>0?-.35:1; o.hp=.16; }
  return o; }
var DUR={hear:.21,think:.17,balk:.44,hop:.17,run:.20,leap:.46,hide:.95,peek:.45,sit:.32,shrug:.72,spin:.55,home:.13,settle:.12};
function begin(a){ a.t=0; a.d=a.dur||DUR[a.k]||.2; a.x0=A.x; a.y0=A.y; if(a.k==='hear'){ listen=.55; listenDir=dirTo(gx_(a.r,a.c),gy_(a.r)); sfx('ears'); }
  if(a.k==='hop'||a.k==='home'){ sfx('hop'); steps.push({x:A.x,y:A.y,d:dirTo(a.x,a.y),t:0}); if(steps.length>7)steps.shift(); } if(a.k==='run')sfx('dash'); if(a.k==='leap')sfx('leap'); if(a.k==='shrug'){ sfx('shrug'); bloomAll(); } if(a.k==='sit')sfx('squeak'); if(a.k==='balk')a.s=false; if(a.fn)a.fn(); }
function tickMouse(dt){ var o,a,k,d,sp,m; CLK+=dt; if(listen>0)listen-=dt;
  sp=1+Math.max(0,Q.length-2)*.45; if(mood.phase==='title'||rp)sp=1;
  if(!act&&Q.length){ act=Q.shift(); begin(act); }
  o=rest(); A.lift=0; var sq=1;
  if(act){ a=act; a.t+=dt*sp; k=clamp(a.t/a.d,0,1); m=k*k*(3-2*k);
    if(a.k==='hear'||a.k==='wait'){ /* ears first, eyes next, then the rest: the rates below do it */ }
    else if(a.k==='think'){ if(a.to){ d=dirTo(gx_(a.to.r,a.to.c),gy_(a.to.r)); listen=0; o.face=bodyFace(d); lookAt(o,d); o.pitch=-.06; o.hp=.20; o.earL=o.earR=.55; sq=1+.05*Math.sin(k*3.14); } }
    else if(a.k==='balk'){ d=dirTo(gx_(a.r,a.c),gy_(a.r)); o=lookAt({face:d,pitch:.62,sit:.2,earB:k<.35?.1:.8,tail:k<.35?.6:-1,arm:0},d); m=k<.32?sst(0,.32,k):1-sst(.68,1,k); A.x=mix(a.hx,gx_(a.r,a.c),m*.40); A.y=mix(a.hy,gy_(a.r),m*.40); o.stride=k<.3?.8:0; o.gait=a.t*34; o.hp=.12+.10*Math.sin(a.t*60)*(k>.3&&k<.7?1:0); if(k>.32&&!a.s){ a.s=true; sfx('sniff'); HG[R.idx(a.r,a.c)].ro=0; } if(k>.32&&k<.42)sq=.86; }
    else if(a.k==='hop'||a.k==='run'||a.k==='home'){ d=Math.atan2(a.x-a.x0,(a.y-a.y0)*KS); var run=a.k==='run'; A.x=mix(a.x0,a.x,run?k:mix(k,m,.6)); A.y=mix(a.y0,a.y,run?k:mix(k,m,.6)); o=lookAt({face:d},d); o.stride=run?1:.55; o.gait=run?a.t*40:mix(-.6,2.3,k); o.sit=0; o.pitch=run?1.02:.70; o.hp=run?-.62:-.30; o.arm=run?1:0; o.tail=run?.55:(a.shy?-1:.25); o.earB=run?1:(a.shy?.6:.35); A.lift=run?Math.abs(Math.sin(a.t*20))*.07:Math.sin(k*3.1416)*(a.shy?.10:.27); if(!run)sq=k<.14?.86:k>.86?.84:1.10; }
    else if(a.k==='spin'){ o.face=P.face+dt*9; o.stride=.8; o.gait=a.t*30; o.sit=.2; o.pitch=.4; o.tail=.6; }
    else if(a.k==='sit'){ o=lookAt({face:Math.PI*.96,pitch:-.02,tail:.1,sit:1,earB:.35,earL:.3,earR:.3},Math.PI); }
    else if(a.k==='shrug'){ m=Math.sin(clamp(k*1.15,0,1)*3.1416); o={face:Math.PI,shrug:Math.min(1,m*1.6),hr:.30*m,tail:.75,earB:.1,earL:.7*m,earR:.7*m,gx:0,gz:.3,pitch:-.05,sit:1}; sq=1+.07*m; }
    else if(a.k==='leap'){ d=Math.atan2(a.x-a.x0,(a.y-a.y0)*KS); A.x=mix(a.x0,a.x,k); A.y=mix(a.y0,a.y,k); A.lift=Math.sin(k*3.1416)*1.05; o=lookAt({face:d,sit:0,pitch:mix(.55,1.25,k),hp:-.4,stride:.9,gait:1.0,arm:1,tail:.7,earB:.9},d); sq=k<.10?.8:1.14; A.sink=k>.8?(k-.8)*2.2:0; A.clip=k>.72?1:0; }
    else if(a.k==='hide'){ A.sink=Math.min(1.7,.44+a.t*6); A.clip=1; if(!a.s&&a.t>.02){ a.s=true; sfx('grass'); shake(A.x,A.y,1.5); puff('leaf',A.x,A.y,.4,7,1.1,1.5); } o.face=Math.PI; if(a.t>.3)A.vis=0; if(k>.75&&!a.s2){ a.s2=true; shake(A.x,A.y,.8); sfx('rustle'); } }
    else if(a.k==='peek'){ A.vis=1; A.clip=1; A.sink=mix(1.5,.30,1-Math.pow(1-k,3)); o={face:Math.PI,earL:.5,earR:.5,tail:1,tw:.9,wave:k,pitch:0,gx:0,gz:.2}; sq=1+.06*Math.sin(k*3.14); if(!a.s){ a.s=true; sfx('squeak'); shake(A.x,A.y,1); } }
    if(a.t>=a.d){ if(a.k==='hop'||a.k==='run'||a.k==='home'){ A.x=a.x; A.y=a.y; land=.12; } if(a.k==='balk'){ A.x=a.hx; A.y=a.hy; } if(a.done)a.done(); act=null; }
  } else if(mood.phase==='title'){ wander-=dt; if(finger)wander=.5; else if(wander<=0){ roam(); wander=.5+Math.random()*1.7; } }
  if(land>0){ land-=dt; sq=Math.min(sq,.88); }
  blinkT-=dt; if(blinkT<0)blinkT=1.5+Math.random()*3; if(blinkT<.13&&!o.lid)o.lid=1;
  /* follow the wish, each part at its own pace: ears, eyes, head, body, tail */
  var p; for(p in MM_K){ var want=(o[p]==null?MM_D[p]:o[p]), rate=MM_K[p]*(act&&(act.k==='hop'||act.k==='run')?1.8:1); if(p==='face'){ P.face+=wrap(want-P.face)*(1-Math.exp(-dt*rate)); } else if(p==='gait'){ P.gait=want; } else P[p]+=(want-P[p])*(1-Math.exp(-dt*rate)); }
  P.sq+=(sq-P.sq)*(1-Math.exp(-dt*30)); P.t=CLK; if(P.berry<1&&mood.phase!=='eat')P.berry=1; P.z=A.lift>.05?.08:0;
  if(mood.phase==='eat'){ eatT+=dt; var bt=Math.floor(eatT/.42); if(bt!==eatN){ eatN=bt; if(bt<5||bt%7===0)sfx('bite'); if(bt<9&&bt>0)puff('crumb',A.x,A.y-.25,.55,2,.5,.6); } P.berry=clamp(1-eatT*.13,.42,1); } }
var land=0, eatT=0, eatN=0, MM_D=MM.pose({}), MM_K={face:11,pitch:12,roll:9,hy:13,hp:12,hr:9,earL:24,earR:24,earB:16,lid:38,gx:20,gz:20,arm:15,eat:9,shrug:20,gait:1,stride:16,tail:8,tw:7,wave:12,sit:11}; MM_D.hy=0; MM_D.sit=1; MM_D.pitch=.06;
function shake(x,y,a){ var i,d; for(i=0;i<TU.length;i++){ d=Math.hypot(TU[i].x-x,TU[i].y-y); if(d<1.6)TU[i].b=Math.max(TU[i].b,a*(1-d/1.9)); } }
function hopTo(r,c,o){ o=o||{}; var x=gx_(r,c),y=gy_(r),bx=o.fx==null?lastX():o.fx,by=o.fy==null?lastY():o.fy,sh=o.shy; if(o.run){ push({k:'run',x:x,y:y,dur:o.dur||.24,done:o.done}); return; } if(sh){ push({k:'hop',x:mix(bx,x,.34),y:mix(by,y,.34),dur:.11,shy:1}); push({k:'hop',x:mix(bx,x,.67),y:mix(by,y,.67),dur:.11,shy:1}); push({k:'hop',x:x,y:y,dur:.12,shy:1,done:o.done}); return; }
  push({k:'hop',x:mix(bx,x,.5),y:mix(by,y,.5),dur:.17}); push({k:'hop',x:x,y:y,dur:.18,done:o.done}); }
function lastX(){ var i; for(i=Q.length-1;i>=0;i--)if(Q[i].x!=null)return Q[i].x; return act&&act.x!=null?act.x:(act&&act.hx!=null?act.hx:A.x); }
function lastY(){ var i; for(i=Q.length-1;i>=0;i--)if(Q[i].y!=null)return Q[i].y; return act&&act.y!=null?act.y:(act&&act.hy!=null?act.hy:A.y); }
var tr={r:5,c:5};
function roam(){ var nb,k,n=1+Math.floor(Math.random()*3); while(n--){ nb=R.neighbors(tr.r,tr.c).filter(function(p){ return p[0]>1&&p[0]<9&&p[1]>1&&p[1]<9; }); k=nb[Math.floor(Math.random()*nb.length)]; if(!k)k=[5,5]; tr={r:k[0],c:k[1]}; hopTo(k[0],k[1],{run:n>0&&Math.random()<.4}); } }
function bloomAll(){ var i,h,d; for(i=0;i<N*N;i++){ h=HG[i]; if(!h.on)continue; d=Math.hypot(gx_(Math.floor(i/N),i%N)-A.x,gy_(Math.floor(i/N))-A.y); h.bl=0; h.bd=Math.max(0,(d-.9)*.16); h.bs=0; h.bn=Math.floor(d*1.4); } }

/* ================= the game: rules answer at once, the show follows ================= */
var G=null, curScreen='s-title', rp=null, press=-1, pressK=0, goT=0, hint=!LS.get('ff_hint_mouse-trap'), glow=null;
function idx(r,c){ return r*N+c; } function rc(i){ return {r:Math.floor(i/N),c:i%N}; }
function neighbors(r,c){ return R.neighbors(r,c).map(function(p){ return {r:p[0],c:p[1]}; }); }
function show(id){ var s=document.querySelectorAll('.screen'),i; for(i=0;i<s.length;i++)s[i].classList.remove('on'); var el=$(id); if(el)el.classList.add('on'); curScreen=id; if(id==='s-title')toTitle(); }
function toTitle(){ var i; rp=null; glow=null; camT={x:0,y:0,z:1}; for(i=0;i<N*N;i++)setH(i,false,Math.random()*.2); clearQ(); steps=[]; mood={ways:6,near:9,to:null,phase:'title'}; A.vis=1; A.sink=0; A.clip=0; tr={r:5,c:5}; if(Math.hypot(A.x-gx_(5,5),A.y)>.3)goHome(); if(G)G.phase=G.phase==='play'?'left':G.phase; }
function goHome(){ var x=gx_(5,5),y=0,d=Math.hypot(A.x-x,A.y-y),n=clamp(Math.round(d/1.3),1,5),i,bx=A.x,by=A.y; A.clip=0; A.sink=0; A.vis=1; for(i=1;i<=n;i++)push({k:'home',x:mix(bx,x,i/n),y:mix(by,y,i/n),dur:.12}); }
function computeDist(){ return R.dist(G.grid).map(function(d){ return d===Infinity?INF:d; }); }
function startGame(mode,seedOverride){ var seed=seedOverride!=null?seedOverride:(mode==='daily'?dateSeed():Math.floor(Math.random()*1e9)), i, n=0;
  G={mode:mode,seed:seed,grid:R.garden(mode,seed),mr:5,mc:5,moves:0,phase:'play',settled:false,t:0,trapAnim:0,lastPlant:null,dist:null,nextTarget:null,mouseDist:0,stars:0,sunAmt:0,frozen:false,log:[]};
  rp=null; glow=null; camT={x:0,y:0,z:1}; clearQ(); steps=[]; parts=[]; wander=1; press=-1;
  for(i=0;i<N*N;i++){ var on=G.grid[i]===HEDGE; if(on&&!HG[i].on)setH(i,true,.05+(n++%9)*.035+Math.random()*.05); else if(!on)setH(i,false,0); else { HG[i].bl=-1; } if(on)HG[i].drop=true; }
  telegraph(); mood.phase='play'; if(Math.hypot(A.x-gx_(5,5),A.y)>.05)goHome(); else { A.vis=1; A.sink=0; A.clip=0; }
  setMood(); if(n&&!mute)sfx('rustle'); PROG.plays=(PROG.plays||0)+1; save(); show('s-play'); key=''; }
function setMood(){ if(!G)return; mood={ways:R.cut(G.grid,idx(G.mr,G.mc)).n,near:G.mouseDist,to:G.nextTarget,phase:G.phase==='play'?'play':mood.phase}; }
function telegraph(){ if(!G)return; var d=R.dist(G.grid),m=idx(G.mr,G.mc),s=R.step(G.grid,m,d); G.dist=d; G.mouseDist=d[m]===Infinity?INF:d[m]; G.nextTarget=s<0?null:rc(s); }
function plantAt(r,c){ if(!G||G.phase!=='play')return false; if(!(r>=0&&r<N&&c>=0&&c<N))return false; if(r===G.mr&&c===G.mc)return false; var i=idx(r,c); if(G.grid[i]===HEDGE)return false;
  G.log.push({b:G.grid.slice(),m:idx(G.mr,G.mc),k:i}); var was=G.nextTarget;
  G.grid[i]=HEDGE; G.moves++; G.lastPlant={r:r,c:c}; setH(i,true,0); sfx('grow'); haptic(8);
  if(hint){ hint=false; LS.set('ff_hint_mouse-trap','1'); }
  if(Q.length>12){ clearQ(); A.x=gx_(G.mr,G.mc); A.y=gy_(G.mr); }
  push({k:'hear',r:r,c:c});
  if(was&&was.r===r&&was.c===c&&!G.frozen)push({k:'balk',r:r,c:c,hx:gx_(G.mr,G.mc),hy:gy_(G.mr)});
  if(G.frozen){ if(R.dist(G.grid)[idx(G.mr,G.mc)]===Infinity)winTrap(); else { telegraph(); setMood(); } return true; }
  mouseTurn(); return true; }
function mouseTurn(){ if(!G||G.phase!=='play')return; var m=idx(G.mr,G.mc),d=R.dist(G.grid),s=R.step(G.grid,m,d),t,near,ways; if(s<0){ winTrap(); return; }
  t=rc(s); near=d[m]; ways=mood.ways; G.mr=t.r; G.mc=t.c; var esc=R.isBorder(t.r,t.c), dd=R.dist(G.grid), nx=R.step(G.grid,s,dd), mo={ways:R.cut(G.grid,s).n,near:dd[s],to:nx<0?null:rc(nx),phase:'play'};
  push({k:'think',to:t}); hopTo(t.r,t.c,{run:near<=2,shy:near>2&&mo.ways<=2,done:function(){ mood=esc?mood:mo; }}); mood.to=t;
  if(esc){ loseEscape(); return; } telegraph(); mood.ways=mo.ways; }
function stepMouse(){ mouseTurn(); }
function reachStats(){ var seen={},q=[idx(G.mr,G.mc)],h=0,e=0,n=0,k,u,l; seen[q[0]]=1; while(h<q.length){ u=q[h++]; n++; if(R.BORD[u])e++; l=R.NB[u]; for(k=0;k<l.length;k++)if(!seen[l[k]]&&G.grid[l[k]]!==HEDGE){ seen[l[k]]=1; q.push(l[k]); } } return {exits:e,total:n,cells:q}; }
function winTrap(){ if(G.phase!=='play')return; G.phase='win'; G.trapAnim=1; G.nextTarget=null; G.mouseDist=INF; var room=reachStats().cells, i, g=G;
  mood={ways:0,near:9,to:null,phase:'won'};
  if(room.length<2)push({k:'spin'}); else { var here=room[0], seen={}, tour=[]; seen[here]=1; /* once round its little room, by steps it can take */
    (function walk(u,dep){ var k,l=R.NB[u],v; for(k=0;k<l.length&&tour.length<7;k++){ v=l[k]; if(seen[v]||g.grid[v]===HEDGE)continue; seen[v]=1; tour.push(v); if(dep<5)walk(v,dep+1); if(tour.length<7)tour.push(u); } })(here,0);
    for(i=0;i<tour.length;i++){ var c=rc(tour[i]); push({k:'hop',x:gx_(c.r,c.c),y:gy_(c.r),dur:.17}); } }
  push({k:'sit'}); push({k:'shrug',done:function(){ mood.phase='eat'; eatT=0; eatN=0; sfx('win'); }}); endRun(true); }
function loseEscape(){ if(G.phase!=='play')return; G.phase='lose'; G.nextTarget=null; var r=G.mr,c=G.mc,x=gx_(r,c),y=gy_(r),dx=0,dy=0,g=G; if(c===0)dx=-1; else if(c===N-1)dx=1; if(r===0)dy=1; else if(r===N-1)dy=-1; if(dx&&dy)dy*=.6; var ox=x+dx*1.75,oy=y+dy*(dy>0?1.62:1.75); if(!side)ox=clamp(ox,-5.75,5.75);
  push({k:'leap',x:ox,y:oy,fn:function(){ if(!CALM)camT={x:ox*.62,y:oy*.62-(side?0:.6),z:1.34}; }}); push({k:'hide'}); push({k:'peek',done:function(){ mood.phase='away'; }}); push({k:'wait',dur:1.25,done:function(){ if(G===g&&curScreen==='s-go'&&g.lesson)startReplay(); else if(G===g)g.wantReplay=true; }});
  endRun(false); lessonFor(g); }
/* after a lost round: the latest of the last six gardens in which a hedge would still have held it, tried out to the end in the game's own rules */
function lessonFor(g){ if(mute)return; var L=g.log,j=L.length-1,lo=Math.max(0,L.length-6); g.lesson=null; function one(){ if(G!==g||j<lo){ if(G===g){ g.lesson=g.lesson||{none:true}; if(g.wantReplay)startReplay(); } return; } var p=R.plan(L[j].b,L[j].m); if(p&&p.length){ g.lesson={j:j,k:p[0],line:p}; if(g.wantReplay&&G===g&&curScreen==='s-go')startReplay(); return; } j--; setTimeout(one,30); } setTimeout(one,700); }
function setBoard(b,quick){ var i; for(i=0;i<N*N;i++)setH(i,b[i]===HEDGE,quick?0:Math.random()*.1); }
function startReplay(){ if(!G||!G.log.length||rp)return; var L=G.log,from=Math.max(0,L.length-6); clearQ(); camT={x:0,y:0,z:1}; parts=[]; steps=[]; rp={i:from-1,t:-.55,from:from,g:G,end:false}; mood.phase='replay'; A.vis=1; A.sink=0; A.clip=0; var c=rc(L[from].m); setBoard(L[from].b); sfx('rewind'); push({k:'run',x:gx_(c.r,c.c),y:gy_(c.r),dur:.42}); mood.to=null; }
function tickReplay(dt){ if(!rp||rp.end)return; var L=rp.g.log,n=L.length-rp.from,st=Math.min(.56,3.3/n); rp.t+=dt; var i=rp.from+Math.floor(rp.t/st); if(rp.t<0)return;
  if(i>rp.i){ rp.i=i; if(i<L.length){ var e=L[i],to=i+1<L.length?L[i+1].m:idx(rp.g.mr,rp.g.mc),c=rc(to); setH(e.k,true,0); sfx('grow'); if(to!==e.m)push({k:'hop',x:gx_(c.r,c.c),y:gy_(c.r),dur:Math.min(.24,st*.5)}); }
    else { rp.end=true; var l=rp.g.lesson; clearQ(); if(l&&!l.none){ var s=L[l.j],m=rc(s.m); setBoard(s.b,true); push({k:'run',x:gx_(m.r,m.c),y:gy_(m.r),dur:.3}); glow={k:l.k,t:0}; mood={ways:3,near:3,to:rc(l.k),phase:'shown'}; sfx('shown'); } else mood.phase='replay'; } } }
function computeStars(moves){ var par=G.mode==='hard'?12:G.mode==='easy'?7:G.mode==='zen'?6:10; if(moves<=par)return 3; if(moves<=par+5)return 2; return 1; }
function endRun(win){ if(G.settled)return; G.settled=true; if(!win)setTimeout(function(){ sfx('lose'); },700); haptic(win?[8,26,8]:24); var moves=G.moves,best=0; G.stars=win?computeStars(moves):0;
  if(win){ PROG.wins=(PROG.wins||0)+1; var bk=G.mode==='easy'?'bestEasy':G.mode==='hard'?'bestHard':G.mode==='medium'?'bestMed':''; if(bk&&(!PROG[bk]||moves<PROG[bk])){ G.newBest=PROG[bk]>0; PROG[bk]=moves; } }
  var amt=0; if(win){ var quick=Math.max(0,computeStars(moves)-1)*2;
    if(G.mode==='daily'){ if(PROG.dailyDone!==todayStr()){ var yd=''+(dateSeed()-1); PROG.streak=(PROG.lastDaily===yd)?(PROG.streak||0)+1:1; PROG.lastDaily=todayStr(); PROG.dailyDone=todayStr(); PROG.dailyWin=true; amt=Math.min(12,8+quick); } }
    else if(G.mode==='zen')amt=Math.min(12,3+quick); else if(G.mode==='hard')amt=Math.min(12,8+quick); else if(G.mode==='easy')amt=Math.min(12,5+quick); else amt=Math.min(12,6+quick); }
  var granted=0; if(amt>0){ try{ if(window._sbCapEarn)granted=window._sbCapEarn(amt,'mousetrap:'+G.mode)||0; }catch(e){} } G.sunAmt=granted; save();
  if(win&&!CALM)camT={x:gx_(G.mr,G.mc)*.8,y:gy_(G.mr)*.8+(side?.3:-.2),z:1.4};
  var g=G; setTimeout(function(){ if(G===g&&curScreen==='s-play')showResults(); },win?1000:900); }
function bestOf(m){ return m==='hard'?PROG.bestHard:m==='easy'?PROG.bestEasy:m==='medium'?PROG.bestMed:0; }
var FLOWER='<svg class="st" viewBox="0 0 24 24"><g fill="C1" stroke="C2" stroke-width=".9"><ellipse cx="12" cy="5.8" rx="3.7" ry="4.6"/><ellipse cx="12" cy="5.8" rx="3.7" ry="4.6" transform="rotate(72 12 12)"/><ellipse cx="12" cy="5.8" rx="3.7" ry="4.6" transform="rotate(144 12 12)"/><ellipse cx="12" cy="5.8" rx="3.7" ry="4.6" transform="rotate(216 12 12)"/><ellipse cx="12" cy="5.8" rx="3.7" ry="4.6" transform="rotate(288 12 12)"/></g><circle cx="12" cy="12" r="3" fill="C3"/></svg>';
function showResults(){ var w=G.phase==='win',s='',i,b=bestOf(G.mode),t; if(w)for(i=0;i<3;i++)s+=FLOWER.replace('C1',i<G.stars?'#fffaf0':'#d3c4a3').replace('C2',i<G.stars?'#c9a97c':'#b8a783').replace('C3',i<G.stars?'#e9ad35':'#b8a783');
  $('go-main').innerHTML=w?s:'It got away'; t=G.moves+(G.moves===1?' hedge':' hedges'); if(w&&G.sunAmt>0)t+=' \u00b7 '+G.sunAmt+' sunbeams'; else if(G.mode==='daily')t+=' \u00b7 day '+(PROG.streak||0)+' in a row'; else if(b>0)t+=' \u00b7 fewest '+b; $('go-sub').textContent=t; $('go-new').style.display=G.mode==='daily'?'none':''; show('s-go');
  var e=document.querySelectorAll('#s-go .col>*'); for(i=0;i<e.length;i++){ e[i].classList.remove('in'); void e[i].offsetWidth; e[i].style.animationDelay=(i*.06)+'s'; e[i].classList.add('in'); } }

/* ================= drawing ================= */
var tcv=document.createElement('canvas'), tkey='';
function tabletText(){ var a,b='',c=''; if(rp){ if(!rp.end){ a='The last six'; b='moves'; if(rp.g.log.length<6){ a='Once more'; b=''; } } else if(glow){ a='Here'; b='a hedge would'; c='have held it'; } else { a='Almost'; } }
  else if(curScreen==='s-play'&&G&&G.phase==='play'){ if(hint&&!G.moves){ a='Tap a stone'; b='to grow a hedge'; } else { a=String(G.moves); b=G.moves===1?'hedge':'hedges'; var q=bestOf(G.mode); c=({easy:'Easy',medium:'',hard:'Hard',zen:'Zen',daily:'Daily Patch',empty:''})[G.mode]; if(q>0)c+=(c?' \u00b7 ':'')+'fewest '+q; } }
  else if(curScreen==='s-go'||(G&&G.phase!=='play'&&curScreen==='s-play')){ a=G.phase==='win'?'Trapped':'Got away'; b=G.phase==='win'?'snug and sound':''; }
  else { a='Mouse Trap'; b=PROG.wins>0?(PROG.wins+(PROG.wins===1?' win':' wins')):'one hedge at a time'; } return [a,b,c]; }
function carve(x,t,px,py,s,w){ x.font=w+' '+s+'px Cut,Georgia,serif'; x.fillStyle='rgba(255,252,240,.90)'; x.fillText(t,px+s*.022,py+s*.030); x.fillStyle='rgba(58,44,24,.80)'; x.fillText(t,px-s*.010,py-s*.018); x.fillStyle='#8b7757'; x.fillText(t,px,py); }
function fitS(x,t,s,w,max){ x.font=w+' '+s+'px Cut,Georgia,serif'; var m=x.measureText(t).width; return m>max?s*max/m:s; }
function drawTablet(){ var L=tabletText(), pu=Math.round(Math.min(90,U*D)), w=Math.round((TAB.w-1.5)*pu), h=Math.round((TAB.h-1.2)*pu), k=L.join('|')+pu+side+(fontOK?1:0); if(k!==tkey){ tkey=k; tcv.width=w; tcv.height=h; var x=tcv.getContext('2d'); x.textAlign='center'; x.textBaseline='middle'; var n=(L[1]?1:0)+(L[2]?1:0), big=/^\d+$/.test(L[0]), s=fitS(x,L[0],pu*(big?1.75:n===2?1.25:1.5),700,w*.98), s2=fitS(x,L[1]||' ',pu*(n===2?.66:.72),600,w*.94), s3=fitS(x,L[2]||' ',pu*(big?.52:.66),600,w*.94), tot=s*.92+(L[1]?s2*1.22:0)+(L[2]?s3*1.30:0), y=h/2-tot/2+s*.48; carve(x,L[0],w/2,y,s,700); y+=s*.46; if(L[1]){ y+=s2*.64; carve(x,L[1],w/2,y,s2,600); y+=s2*.58; } if(L[2]){ y+=s3*.68; carve(x,L[2],w/2,y,s3,600); } }
  var ww=(TAB.w-1.5)*u, hh=(TAB.h-1.2)*u; cx.drawImage(tcv,PX(TAB.x)-ww/2,PY(TAB.y)-hh/2,ww,hh); }
var fontOK=false; if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load('700 40px Cut'),document.fonts.load('600 40px Cut')]).then(function(){ fontOK=true; tkey=''; }).catch(function(){});
function hexPath(c,x,y,s){ var i; c.beginPath(); for(i=0;i<6;i++)c[i?'lineTo':'moveTo'](x+HV[i][0]*s*u,y-HV[i][1]*s*u); c.closePath(); }
var STAN=Math.tan(27*Math.PI/180), SHC='#5d8088';
function shBlob(c,q,x,y,z,r){ var k=z/SUN[2]; c.save(); c.translate(PX(x-SUN[0]*k)*q,PY(y-SUN[1]*k*SE)*q); c.scale(u*q,-u*SE*q); c.rotate(.4189); c.beginPath(); c.ellipse(0,0,r/SUN[2],r,0,0,6.3); c.fill(); c.restore(); }
function hedgeShadow(c,q,i,g){ var p=rc(i),x=gx_(p.r,p.c),y=gy_(p.r),r=.47*(.3+.7*g)*HG[i].s,z=r*.98,j,a; shBlob(c,q,x,y,z,r); if(g>.8)for(j=0;j<9;j++){ a=j*.698+i; shBlob(c,q,x+Math.cos(a)*r*.86*.9135,y+Math.cos(a)*r*.86*.4067*SE,z+Math.sin(a)*r*.86,r*.20); } c.beginPath(); c.ellipse(PX(x)*q,PY(y)*q,.40*u*q*(.3+.7*g),.27*u*q*(.3+.7*g),0,0,6.3); c.fill(); }
function growth(h){ if(h.on){ if(h.t<=0)return 0; return h.t<.33?.05+.9*sst(0,.33,h.t):1; } return h.t<0?1:Math.max(0,1-h.t/.16); }
function shadows(){ var q=1/1.6,i,h,k=cam.x.toFixed(3)+cam.y.toFixed(3)+cam.z.toFixed(3)+W+H,mv=[]; for(i=0;i<N*N;i++){ h=HG[i]; if(h.on&&h.t>=.33)k+=','+i; else if(growth(h)>0)mv.push(i); }
  if(k!==key){ key=k; sa.clearRect(0,0,shA.width,shA.height); sa.fillStyle=SHC; for(i=0;i<N*N;i++)if(HG[i].on&&HG[i].t>=.33)hedgeShadow(sa,q,i,1); }
  sb.clearRect(0,0,shB.width,shB.height); sb.drawImage(shA,0,0); sb.fillStyle=SHC; for(i=0;i<mv.length;i++)hedgeShadow(sb,q,mv[i],growth(HG[mv[i]]));
  if(A.vis&&rig&&A.sink<.5){ var s=MM.solids(rig),j; for(j=0;j<s.length;j++)shBlob(sb,q,A.x+s[j][0]*MS,A.y+s[j][1]*MS*SE,Math.max(.02,s[j][2]*MS+A.lift),s[j][3]*MS); }
  cx.globalCompositeOperation='multiply'; cx.globalAlpha=.94; cx.drawImage(shB,0,0,W,H); cx.globalAlpha=1; cx.globalCompositeOperation='source-over'; }
var rig=null;
function place(){ var k=side?'side':'up',im=IM[k],w=side?32:13,h=side?14:32,yy=side?.35:.65; if(!good(im)){ cx.fillStyle='#8fa27b'; cx.fillRect(0,0,W,H); return; }
  var x0=PX(-w/2),y0=PY(yy+h/2); if(x0>1||x0+w*u<W-1||y0>1||y0+h*u<H-1){ if(!blur[k]){ var b=document.createElement('canvas'),z; b.width=side?64:26; b.height=side?28:64; z=b.getContext('2d'); z.drawImage(im,0,0,b.width,b.height); blur[k]=b; } var sc=Math.max(W/w,H/h)*1.06; cx.imageSmoothingQuality='high'; cx.drawImage(blur[k],W/2-w*sc/2,H/2-h*sc/2,w*sc,h*sc); }
  cx.drawImage(im,x0,y0,w*u,h*u); }
function stoneTip(i,k){ /* the stone lifts under the finger, then tips up as the hedge comes */
  var p=rc(i),x=PX(gx_(p.r,p.c)),y=PY(gy_(p.r)),im=IM[side?'side':'up'],w=side?32:13,h=side?14:32,yy=side?.35:.65,z=k*.17*u; if(!good(im)||k<.01)return; cx.fillStyle='#3a3527'; hexPath(cx,x,y,1.0); cx.fill(); cx.fillStyle='#8d8062'; hexPath(cx,x,y-z*.35,.97); cx.fill(); cx.fillStyle='#b9aa88'; hexPath(cx,x,y-z*.7,.97); cx.fill(); cx.save(); hexPath(cx,x,y-z,.965); cx.clip(); cx.drawImage(im,PX(-w/2),PY(yy+h/2)-z,w*u,h*u); cx.fillStyle='rgba(255,246,220,'+(.26*k)+')'; cx.fillRect(x-u,y-u-z,2*u,2*u); cx.restore(); }
function drawHedge(i){ var h=HG[i],p=rc(i),x=PX(gx_(p.r,p.c)),y=PY(gy_(p.r)),n,g=growth(h),s=h.s,sk=0,sy=1,t=h.t; if(g<=0)return;
  if(h.on&&t<.33){ n='h_g'+(t<.06?0:t<.12?1:t<.18?2:t<.24?3:4); sy=1.06+.12*Math.sin(t*9); s*=1; }
  else { var e=p.c+1<N&&HG[i+1].on&&HG[i+1].t>.3; n='h_h'+h.v+'_'+(e?1:0); if(!h.on)s*=g; else if(t<.62){ var q=(t-.33)/.29; s*=1+.09*Math.sin(q*3.1416)*(1-q*.5); sy=1+.05*Math.sin(q*9.4)*(1-q); } if(t<.95&&h.on)sk=Math.sin(t*34)*.075*(1-(t-.3)/.65);
    if(h.bl>=0){ var bt=h.bl-h.bd; if(bt>0){ n=bt<.10?'h_b0':bt<.22?'h_b1':(e?'h_b2s':(h.v===1?'h_b2v':'h_b2')); s*=1+.15*Math.exp(-bt*7)*Math.cos(bt*13); } } }
  if(h.ro<.7)sk+=Math.sin(h.ro*38)*.10*(1-h.ro/.7); sk+=.008*Math.sin(CLK*1.3+i);
  var im=IM[n]; if(!good(im)){ cx.fillStyle='#2f5b34'; cx.beginPath(); cx.arc(x,y-.29*u,.48*u*s*g,0,7); cx.fill(); return; }
  cx.save(); cx.translate(x,y+.12*u); cx.transform(1,0,-sk,1,0,0); cx.scale(s*(2-sy),s*sy); cx.drawImage(im,-.75*u,-1.13*u,1.5*u,1.5*u); cx.restore(); }
function drawTuft(t,x,y,s){ var im=IM['tuft_'+t.k],g=Math.sin(CLK*1.1-x*.45+y*.2),sk=.05*Math.sin(CLK*1.9+t.p)+.10*g*Math.max(0,g)+t.b*Math.sin(CLK*30+t.p)*.38; if(!good(im))return; s*=u; cx.save(); cx.translate(PX(x),PY(y)); cx.transform(t.f,0,sk,1,0,0); cx.drawImage(im,-.75*s,-1.11*s,1.5*s,1.5*s); cx.restore(); }
function balls(){ var o=[],i,p,dx,dy,l=[]; for(i=0;i<N*N;i++){ if(!HG[i].on||HG[i].t<.15)continue; p=rc(i); dx=gx_(p.r,p.c)-A.x; dy=(gy_(p.r)-A.y)*KS; if(dx>.35&&dx<3&&Math.abs(dy-dx*.445)<1.25)l.push([dx,dy]); } l.sort(function(a,b){ return a[0]-b[0]; }); for(i=0;i<l.length&&i<4;i++)o.push([l[i][0]/MS,l[i][1]/MS,(.47-A.lift)/MS,.45/MS]); return o; }
function drawMouse(){ if(!A.vis||!rig)return; var um=u*MS,S=MO.S,x=PX(A.x),y=PY(A.y,A.lift)+A.sink*u*.62; cx.save(); if(A.clip){ cx.beginPath(); cx.rect(x-3*u,y-6*u,6*u,PY(A.y)-(y-6*u)+.02*u); cx.clip(); }
  if(MO.ok){ MO.size(Math.min(400,2*S*um*D*qual)); MO.draw(rig,balls(),1,fl); } if(MO.ok){ cx.drawImage(MO.cv,x-S*um,y-S*um-MO.mid*um,2*S*um,2*S*um); cx.translate(x,y); cx.scale(um,-um); MM.whiskers(cx,rig,Math.sin(CLK*24)*(act&&(act.k==='balk'||act.k==='hear')?1:.25)); }
  else { cx.translate(x,y); cx.scale(um,-um); flat(); } cx.restore(); }
function flat(){ /* no WebGL on this phone: the same mouse as plain round shapes */
  var g=rig; function b(p,r,c){ var q=MM.proj(g,p); cx.fillStyle=c; cx.beginPath(); cx.arc(q[0],q[1],r,0,7); cx.fill(); } function at(o,M,v){ return [o[0]+M[0]*v[0]+M[1]*v[1]+M[2]*v[2],o[1]+M[3]*v[0]+M[4]*v[1]+M[5]*v[2],o[2]+M[6]*v[0]+M[7]*v[1]+M[8]*v[2]]; } var i,q; cx.strokeStyle='#e0957f'; cx.lineWidth=.05; cx.lineCap='round'; cx.beginPath(); for(i=0;i<9;i++){ q=MM.proj(g,g.T[i]); cx[i?'lineTo':'moveTo'](q[0],q[1]); } cx.stroke();
  b(at(g.oB,g.B,[0,0,.2]),.27,'#b57a4a'); b(at(g.oB,g.B,[0,0,.45]),.2,'#c08a5b'); var bk=Math.cos(P.face)>.3; if(!bk)b(at(g.oB,g.B,[0,.1,.25]),.2,'#fff3e0'); b(at(g.oL,g.L,[0,0,.22]),.25,'#b57a4a'); b(at(g.oR,g.R,[0,0,.22]),.25,'#b57a4a'); if(!bk){ b(at(g.oL,g.L,[0,.05,.22]),.19,'#f0a593'); b(at(g.oR,g.R,[0,.05,.22]),.19,'#f0a593'); } if(P.berry>.2)b(g.oE,.13*P.berry,'#e2362f'); b(at(g.oH,g.H,[0,0,.17]),.26,'#c08a5b'); b(at(g.oH,g.H,[0,.3,.09]),.09,'#fff3e0'); b(at(g.oH,g.H,[0,.39,.1]),.04,'#d9605a'); b(at(g.oH,g.H,[.146,.2,.222]),.07,'#1d1210'); b(at(g.oH,g.H,[-.146,.2,.222]),.07,'#1d1210'); }
function paw(x,y,d,a,k){ var i,s,px=PX(x),py=PY(y); cx.save(); cx.translate(px,py); cx.scale(u,u*.86); cx.rotate(d); for(s=0;s<2;s++){ cx.fillStyle=s?'rgba(62,70,66,'+a+')':'rgba(236,246,250,'+a*.75+')'; var o=s?0:.014; cx.beginPath(); cx.ellipse(o,.02+o,.050*k,.062*k,0,0,7); cx.fill(); for(i=-1;i<=1;i++){ cx.beginPath(); cx.ellipse(i*.052*k+o,(-.070+Math.abs(i)*.022)*k+o,.021*k,.030*k,i*.3,0,7); cx.fill(); } } cx.restore(); }
function prints(){ var i,s; for(i=0;i<steps.length;i++){ s=steps[i]; var a=.42*(1-s.t/5); if(a>0){ paw(s.x-Math.cos(s.d)*.11,s.y+Math.sin(s.d)*.09,s.d,a,.85); paw(s.x+Math.cos(s.d)*.11,s.y-Math.sin(s.d)*.09,s.d,a,.85); } }
  var t=G&&G.nextTarget; if(SET.tele&&t&&G.phase==='play'&&curScreen==='s-play'&&!act&&!Q.length&&mood.phase==='play'){ prT+=.05; var x1=gx_(t.r,t.c),y1=gy_(t.r),d=dirTo(x1,y1),n=5; for(i=1;i<=n;i++){ var f=i/n*1.02,b=clamp(prT*1.4-i*.32,0,1),w=(i%2?1:-1)*.105; if(f<.42)continue; paw(mix(A.x,x1,f)+Math.cos(d)*w,mix(A.y,y1,f)-Math.sin(d)*w*.8,d,.80*b,1.25); } } else prT=0; }
var prT=0, qual=1;
function ring(i,k,ghost){ var p=rc(i),x=PX(gx_(p.r,p.c)),y=PY(gy_(p.r)); cx.save(); cx.globalCompositeOperation='lighter'; var g=cx.createRadialGradient(x,y,u*.1,x,y,u*1.35); g.addColorStop(0,'rgba(255,206,96,'+.75*k+')'); g.addColorStop(.45,'rgba(255,190,70,'+.36*k+')'); g.addColorStop(1,'rgba(255,180,60,0)'); cx.fillStyle=g; cx.beginPath(); cx.arc(x,y,u*1.35,0,7); cx.fill(); cx.restore(); cx.lineWidth=u*.085; cx.lineJoin='round'; cx.strokeStyle='rgba(255,232,150,'+k+')'; hexPath(cx,x,y,.93); cx.stroke(); if(ghost&&good(IM.h_h0_0)){ cx.globalAlpha=.50*k; cx.drawImage(IM.h_h0_0,x-.75*u,y-1.01*u,1.5*u,1.5*u); cx.globalAlpha=1; } }
function drawParts(){ var i,p,x,y,s; for(i=0;i<parts.length;i++){ p=parts[i]; x=PX(p.x); y=PY(p.y,p.z); s=u*p.s; var a=clamp((p.l*(p.k==='petal'?2.6:1)-p.t)*3,0,1); cx.save(); cx.globalAlpha=a; cx.translate(x,y); cx.rotate(p.a); if(p.k==='petal'){ cx.fillStyle='#fff8ee'; cx.beginPath(); cx.ellipse(0,0,.090*s,.055*s*(.4+.6*Math.abs(Math.cos(p.a*1.3))),0,0,7); cx.fill(); cx.fillStyle='rgba(240,190,170,.5)'; cx.beginPath(); cx.arc(-.06*s,0,.02*s,0,7); cx.fill(); } else if(p.k==='leaf'){ cx.fillStyle=i%2?'#6f9f45':'#4a7d38'; cx.beginPath(); cx.ellipse(0,0,.075*s,.036*s,0,0,7); cx.fill(); } else if(p.k==='drop'){ cx.rotate(-p.a); cx.fillStyle='rgba(215,238,248,.95)'; cx.beginPath(); cx.arc(0,0,.034*s,0,7); cx.fill(); cx.fillStyle='#fff'; cx.beginPath(); cx.arc(-.010*s,-.012*s,.014*s,0,7); cx.fill(); } else { cx.fillStyle='#e2362f'; cx.beginPath(); cx.arc(0,0,.022*s,0,7); cx.fill(); } cx.restore(); } }
var MOTE=[]; (function(){ var i; for(i=0;i<16;i++)MOTE.push({x:Math.random(),y:Math.random(),s:.5+Math.random(),p:Math.random()*6}); })();
function air(){ var i,m,x,y,a; for(i=0;i<MOTE.length;i++){ m=MOTE[i]; x=((m.x-CLK*.012*m.s)%1+1)%1*W; y=((m.y+.02*Math.sin(CLK*.5+m.p)+CLK*.004)%1)*H; a=.35+.35*Math.sin(CLK*1.2+m.p); cx.fillStyle='rgba(255,246,214,'+a*.8+')'; cx.beginPath(); cx.arc(x,y,1.1*m.s+.4,0,7); cx.fill(); }
  /* slow soft gusts of light over the field */
  var gx=((CLK*.035)%1.6-.3)*W, g=cx.createRadialGradient(gx,H*.42,10,gx,H*.42,Math.max(W,H)*.42); g.addColorStop(0,'rgba(255,236,190,.10)'); g.addColorStop(1,'rgba(255,236,190,0)'); cx.fillStyle=g; cx.fillRect(0,0,W,H); }
function render(){ var i,j,r,c,k; cx.setTransform(D,0,0,D,0,0); u=U*cam.z; place(); drawTablet();
  for(i=0;i<N*N;i++){ if(i===press&&pressK>.01)stoneTip(i,pressK*.55); else if(HG[i].on&&HG[i].t>0&&HG[i].t<.14)stoneTip(i,Math.sin(HG[i].t/.14*3.1416)*1.1+.2); }
  for(i=0;i<N*N;i++){ k=growth(HG[i]); if(k>0){ var p=rc(i); cx.fillStyle='rgba(60,46,28,.80)'; hexPath(cx,PX(gx_(p.r,p.c)),PY(gy_(p.r)),.80*Math.min(1,k*1.4)); cx.fill(); } }
  prints(); shadows(); if(glow)ring(glow.k,sst(0,.4,glow.t)*(.78+.22*Math.sin(glow.t*4)),glow.t>.35);
  var mrow=A.y, done=false, ti=0;
  function tuftsTo(y){ while(ti<TU.length&&TU[ti].y>=y){ drawTuft(TU[ti],TU[ti].x,TU[ti].y,TU[ti].s); ti++; } }
  for(r=0;r<N;r++){ var y=gy_(r); if(!done&&mrow>y+.02){ tuftsTo(mrow); drawMouse(); front(); done=true; } tuftsTo(y); for(c=0;c<N;c++){ i=idx(r,c); if(growth(HG[i])>0)drawHedge(i); } if(!done&&mrow>y-.45){ var up=act&&(act.k==='balk'); if(!up||true){ drawMouse(); front(); done=true; } } }
  if(!done){ tuftsTo(mrow); drawMouse(); front(); } tuftsTo(-99); drawParts();
  if(rp){ rpK=Math.min(1,rpK+.06); } else rpK=Math.max(0,rpK-.08); if(rpK>0){ var g=cx.createRadialGradient(CX,CY,5.6*U,CX,CY,10*U); g.addColorStop(0,'rgba(40,58,44,0)'); g.addColorStop(1,'rgba(40,58,44,'+.42*rpK+')'); cx.fillStyle=g; cx.fillRect(0,0,W,H); if(rp)drawTablet(); } air(); }
var rpK=0;
function front(){ if(!A.clip)return; var i,o=[[-.62,-.16,.86],[.60,-.18,.84],[-.24,-.22,.80],[.22,-.26,.78],[0,-.38,.62]]; for(i=0;i<o.length;i++)drawTuft({k:(i*2+1)%6,p:i,f:i%2?1:-1,b:frontB},A.x+o[i][0],A.y+o[i][1],o[i][2]); }
var frontB=0;
function step(dt){ var i,h; if(G)G.t+=dt; if(G&&G.phase==='win')G.trapAnim+=dt; stepParts(dt); for(i=0;i<TU.length;i++)if(TU[i].b>0)TU[i].b=Math.max(0,TU[i].b-dt*1.6); frontB=0; for(i=0;i<TU.length;i++)if(TU[i].b>.2&&Math.hypot(TU[i].x-A.x,TU[i].y-A.y)<1.4)frontB=.3;
  for(i=0;i<N*N;i++){ h=HG[i]; h.t+=dt; h.ro+=dt; var p=rc(i),x=gx_(p.r,p.c),y=gy_(p.r); if(h.on&&!h.drop&&h.t>.30){ h.drop=true; puff('drop',x,y,.6,11,1.7,1.9); puff('leaf',x,y,.5,3,.9,1.2); } if(h.bl>=0){ h.bl+=dt; if(h.bl>h.bd+.10&&!h.bs){ h.bs=1; sfx('bloom',h.bn); puff('petal',x,y,.7,rpM(5),1.0,1.5); } } }
  for(i=steps.length-1;i>=0;i--){ steps[i].t+=dt; if(steps[i].t>5)steps.splice(i,1); }
  pressK+=((press>=0?1:0)-pressK)*Math.min(1,dt*22); if(glow)glow.t+=dt; tickReplay(dt); tickMouse(dt); if(A.vis)rig=MM.rig(P);
  var kz=1-Math.exp(-dt*3.4); cam.z+=(camT.z-cam.z)*kz; cam.x+=(camT.x-cam.x)*kz; cam.y+=(camT.y-cam.y)*kz; if(Math.abs(cam.z-1)<.002&&camT.z===1){ cam.z=1; cam.x=cam.y=0; }
  var hw=side?16:6.5, mx=Math.max(0,hw-W/2/(U*cam.z)); cam.x=clamp(cam.x,-mx,mx); if(side){ var my=Math.max(0,7-H/2/(U*cam.z)); cam.y=clamp(cam.y,.35-my,.35+my); if(cam.z===1)cam.y=0; } else cam.y=clamp(cam.y,-15.3+(H-CY)/(U*cam.z),16.6-CY/(U*cam.z));
  birdT-=dt; if(birdT<0){ birdT=5+Math.random()*9; if(AC&&curScreen!=='s-set')sfx('bird'); } }
var birdT=4; function rpM(n){ return CALM?1:n; }
var last=0, FT=[], ftOn=false, slow=0;
function frame(ts){ requestAnimationFrame(frame); var v=vp(); if(v[0]!==W0||v[1]!==H0)layout(); var dt=Math.min(.05,(ts-(last||ts))/1000), raw=ts-last; last=ts; if(document.hidden)return; var a=performance.now(); step(dt); if(!window.__noDraw)render(); var b=performance.now()-a; if(raw>0&&raw<400){ FT.push(raw); if(FT.length>60)FT.shift(); if(raw>27)slow++; else slow=Math.max(0,slow-1); if(slow>40&&qual>.55){ qual-=.12; slow=0; } }
  if(ftOn&&FT.length){ var m=0,w=0,i; for(i=0;i<FT.length;i++){ m+=FT[i]; w=Math.max(w,FT[i]); } $('ft').textContent='frame '+(m/FT.length).toFixed(1)+' ms   worst '+w.toFixed(0)+'\nscript '+b.toFixed(1)+' ms   mouse '+MO.cv.width+' px   '+(MO.ok?'traced':'flat'); } }

/* ================= touch ================= */
function cellAt(px,py){ var r,c,b=-1,bd=.72,x,y,d; for(r=0;r<N;r++)for(c=0;c<N;c++){ x=gx_(r,c); y=gy_(r)+(HG[idx(r,c)].on?.14:0); d=Math.hypot(CX+(x-cam.x)*u-px,CY-(y-cam.y)*u-py)/u; if(d<bd){ bd=d; b=idx(r,c); } } return b; }
function ground(e){ return {x:(e.clientX-CX)/u+cam.x,y:(CY-e.clientY)/u+cam.y}; }
cv.addEventListener('pointerdown',function(e){ e.preventDefault(); ac(); if(curScreen==='s-title'){ var g=ground(e); if(Math.hypot(g.x-A.x,g.y-A.y)<4.5){ if(!finger)sfx('ears'); finger=g; Q=[]; } return; } if(curScreen!=='s-play'||!G||G.phase!=='play')return; try{ cv.setPointerCapture(e.pointerId); }catch(x){} press=cellAt(e.clientX,e.clientY); aim(); });
function aim(){ if(press<0)return; if(G.grid[press]===HEDGE){ HG[press].ro=0; sfx('rustle'); press=-1; } else if(press===idx(G.mr,G.mc)){ listen=.8; listenDir=Math.PI; sfx('squeak'); press=-1; } else { pressK=Math.max(pressK,.35); sfx('stone'); } }
cv.addEventListener('pointermove',function(e){ if(curScreen==='s-title'){ if(finger)finger=ground(e); return; } if(press<0)return; var k=cellAt(e.clientX,e.clientY); if(k!==press){ if(k<0||(G.grid[k]!==HEDGE&&k!==idx(G.mr,G.mc))){ press=k; if(k>=0)sfx('stone'); else press=-2; } } });
function up(e){ if(finger)setTimeout(function(){ finger=null; },650); if(press>=0&&curScreen==='s-play'&&e.type==='pointerup'){ var p=rc(press); press=-1; plantAt(p.r,p.c); } press=-1; }
cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up); cv.addEventListener('contextmenu',function(e){ e.preventDefault(); });
document.addEventListener('touchmove',function(e){ if(!e.target.closest||!e.target.closest('#reel'))e.preventDefault(); },{passive:false});
window.addEventListener('keydown',function(e){ if(curScreen!=='s-play'&&curScreen!=='s-go')return; if(e.key==='Escape')show('s-title'); else if(e.key==='r'||e.key==='R')again(); });
function tap(id,fn){ var el=$(id); if(el)el.addEventListener('click',function(e){ e.preventDefault(); ac(); sfx('ui'); fn(e); }); }
function shareIt(){ var url='https://lucidwinds.com/satellites/mouse-trap/', txt='I trapped the garden mouse in '+(G?G.moves:0)+' hedges on Mouse Trap. Play at '+url; if(G&&G.phase!=='win')txt='The garden mouse got away from me on Mouse Trap. Play at '+url;
  if(navigator.share)navigator.share({title:'Mouse Trap',text:txt,url:url}).catch(function(){}); else if(navigator.clipboard)navigator.clipboard.writeText(txt).catch(function(){}); }
function again(){ startGame(G?G.mode:'medium',G?G.seed:null); }
tap('b-play',function(){ startGame('medium'); }); tap('b-easy',function(){ startGame('easy'); }); tap('b-hard',function(){ startGame('hard'); }); tap('b-daily',function(){ startGame('daily'); }); tap('b-zen',function(){ startGame('zen'); });
var backTo='s-title'; function over(id){ backTo=curScreen==='s-play'?'s-play':'s-title'; if(backTo==='s-play'){ var s=document.querySelectorAll('.screen'),i; for(i=0;i<s.length;i++)s[i].classList.remove('on'); $(id).classList.add('on'); curScreen=id; } else { $('s-title').classList.remove('on'); $(id).classList.add('on'); curScreen=id; } }
function back(){ $('s-how').classList.remove('on'); $('s-set').classList.remove('on'); $(backTo).classList.add('on'); curScreen=backTo; }
tap('b-how',function(){ over('s-how'); }); tap('p-how',function(){ over('s-how'); }); tap('b-set',function(){ over('s-set'); }); tap('how-back',back); tap('set-back',back);
tap('p-home',function(){ show('s-title'); }); tap('p-again',again); tap('go-retry',again); tap('go-new',function(){ startGame(G?G.mode:'medium'); }); tap('go-home',function(){ show('s-title'); }); tap('go-share',shareIt);
$('b-exit').addEventListener('click',function(e){ if(EMBED&&window.parent!==window){ e.preventDefault(); try{ window.parent.postMessage({sws:'close'},'*'); }catch(x){} } });
function wireToggle(id,k){ var el=$(id); function paint(){ el.classList.toggle('on',!!SET[k]); el.setAttribute('aria-pressed',SET[k]?'true':'false'); } paint(); el.addEventListener('click',function(e){ e.preventDefault(); SET[k]=!SET[k]; paint(); saveSet(); sfx('ui'); if(k==='haptic')haptic(12); }); }
wireToggle('tg-sound','sound'); wireToggle('tg-haptic','haptic'); wireToggle('tg-tele','tele');
tap('b-ft',function(){ ftOn=!ftOn; $('ft').style.display=ftOn?'block':'none'; });
tap('b-reel',function(){ var el=$('reel'),h='<div id="buildstamp">Mouse Trap '+BUILD+'</div>',k,ks=Object.keys(SFX),i; for(i=0;i<ks.length;i++)h+='<button data-s="'+ks[i]+'">'+SNAMES[ks[i]]+'</button>'; h+='<button data-s="">Close</button>'; el.innerHTML=h; el.classList.add('on'); var t=[]; ks.forEach(function(k,i){ t.push(setTimeout(function(){ var b=el.querySelectorAll('button'),j; for(j=0;j<b.length;j++)b[j].classList.toggle('now',j===i); lastS={}; sfx(k,2); },300+i*900)); }); el.onclick=function(e){ var s=e.target.getAttribute('data-s'); if(s==null)return; t.forEach(clearTimeout); if(!s){ el.classList.remove('on'); return; } lastS={}; sfx(s,2); }; });
window.addEventListener('pagehide',closeAC); window.addEventListener('beforeunload',closeAC); document.addEventListener('visibilitychange',function(){ if(document.hidden)closeAC(); last=0; });
window.addEventListener('resize',layout); if(window.visualViewport)visualViewport.addEventListener('resize',layout);
window.FLEET_FIT={S:function(){ return 1; },H:function(){ return H; },OFF:function(){ return 0; },apply:function(){ layout(); }};
window.FLEET_TALL=function(){ layout(); };
window.FLEET_PLAY={play:'b-play',how:'b-how',label:'Play',key:'mouse-trap',hint:{text:'Tap an empty stone to grow a hedge.'}};
function offToCube(r,c){ var x=c-(r-(r&1))/2,z=r; return {x:x,y:-x-z,z:z}; }
function hexDist(a,b,c,d){ var p=offToCube(a,b),q=offToCube(c,d); return Math.max(Math.abs(p.x-q.x),Math.abs(p.y-q.y),Math.abs(p.z-q.z)); }
function snap(){ if(!G)return null; var f=0,i; for(i=0;i<N*N;i++)if(G.grid[i]===HEDGE)f++; return {phase:G.phase,mode:G.mode,moves:G.moves,mouse:{r:G.mr,c:G.mc},mouseDist:(G.mouseDist>=INF?-1:G.mouseDist),onBorder:R.isBorder(G.mr,G.mc),hedges:f,nextTarget:G.nextTarget,stars:G.stars,settled:G.settled}; }
if(TESTMODE){
  /* silence result auto-switch delay so probes see phase immediately: none needed, phase set synchronously */
  window.MT_DEV={
    N:N,
    start:function(mode,seed){ startGame(mode||'medium', seed); return snap(); },
    state:function(){ return G; },
    snap:snap,
    tap:function(q,r){ /* q = column, r = row */ var ok=plantAt(r,q); return { ok:ok, snap:snap() }; },
    step:function(){ stepMouse(); return snap(); },
    freeze:function(b){ if(G)G.frozen=!!b; return !!(G&&G.frozen); },
    dist:function(){ return G?computeDist():null; },
    mousePos:function(){ return G?{r:G.mr,c:G.mc}:null; },

    /* greedy solver: block the empty tile that most seals the mouse's reachable region.
       key (minimised, lexicographic): fewer reachable EXITS, then smaller reachable AREA,
       then push the mouse further from any edge, then hug the mouse. */
    botMove:function(){ if(!G||G.phase!=='play')return G?G.phase:'none';
      var bestCell=null, bK0=1e9,bK1=1e9,bK2=1e9,bK3=1e9, r,c;
      for(r=0;r<N;r++)for(c=0;c<N;c++){ var i=idx(r,c); if(G.grid[i]===HEDGE)continue; if(r===G.mr&&c===G.mc)continue;
        G.grid[i]=HEDGE;
        var rs=reachStats(); var d=computeDist()[idx(G.mr,G.mc)];
        G.grid[i]=EMPTY;
        var k0=rs.exits, k1=rs.total, k2=(d>=INF?-999:-d), k3=hexDist(r,c,G.mr,G.mc);
        if(k0<bK0 || (k0===bK0&&(k1<bK1 || (k1===bK1&&(k2<bK2 || (k2===bK2&&k3<bK3)))))){ bK0=k0;bK1=k1;bK2=k2;bK3=k3; bestCell={r:r,c:c}; } }
      if(bestCell)plantAt(bestCell.r,bestCell.c);
      return G.phase; },

    /* play one full solver game on a specific board */
    autoWinOnce:function(mode,seed,maxTurns){ startGame(mode||'easy', seed); maxTurns=maxTurns||500;
      var k,last=-1; for(k=0;k<maxTurns && G.phase==='play';k++){ window.MT_DEV.botMove(); if(G.moves===last)break; last=G.moves; }
      return { win:(G.phase==='win'), phase:G.phase, moves:G.moves, seed:seed, mouse:{r:G.mr,c:G.mc} }; },
    /* auto-play a full WIN. With a seed = that exact board; without = search boards until the
       solver genuinely traps the mouse (trap-the-cat is hard, so no single board always wins). */
    autoWin:function(mode,seed,maxTurns){ mode=mode||'easy';
      if(seed!=null) return window.MT_DEV.autoWinOnce(mode,seed,maxTurns);
      var s,last=null; for(s=0;s<40;s++){ last=window.MT_DEV.autoWinOnce(mode,s,maxTurns); if(last.win)return last; }
      return last; },

    /* auto-play a guaranteed ESCAPE: waste every hedge in the far corner from the mouse */
    autoEscape:function(mode,seed,maxTurns){ startGame(mode||'hard', seed!=null?seed:777); maxTurns=maxTurns||120;
      var k; for(k=0;k<maxTurns && G.phase==='play';k++){
        var bestCell=null, far=-1, r,c;
        for(r=0;r<N;r++)for(c=0;c<N;c++){ var i=idx(r,c); if(G.grid[i]===HEDGE)continue; if(r===G.mr&&c===G.mc)continue;
          var d=hexDist(r,c,G.mr,G.mc); if(d>far){ far=d; bestCell={r:r,c:c}; } }
        if(!bestCell)break; plantAt(bestCell.r,bestCell.c);
      }
      return { lose:(G.phase==='lose'), phase:G.phase, moves:G.moves, mouse:{r:G.mr,c:G.mc} }; },

    /* comprehensive self-check the coordinator can probe */
    selfCheck:function(){ mute=true; try{ return window.MT_DEV._check(); } finally { mute=false; } },
    _check:function(){ var res={ pass:true, checks:{} };
      /* 1) pathfinding: on an empty board the mouse walks to the edge and escapes */
      startGame('empty', 1);
      var d0=computeDist()[idx(G.mr,G.mc)];
      var steps=0, decreasing=true, prev=d0, escaped=false;
      while(G.phase==='play' && steps<25){ var before=computeDist()[idx(G.mr,G.mc)];
        stepMouse(); steps++;
        if(G.phase==='lose'){ escaped=true; break; }
        var after=computeDist()[idx(G.mr,G.mc)]; if(after>before)decreasing=false; }
      res.checks.startDistToEdge=d0;
      res.checks.pathSteppedToEdge=escaped;
      res.checks.pathSteps=steps;
      res.checks.distNeverIncreased=decreasing;
      if(!escaped || steps>8 || !decreasing)res.pass=false;

      /* 2) surrounding the mouse traps it -> win fires */
      startGame('empty', 2); G.frozen=true;
      var nb=neighbors(G.mr,G.mc), i;
      for(i=0;i<nb.length;i++){ plantAt(nb[i].r,nb[i].c); }
      res.checks.surroundNeighbors=nb.length;
      res.checks.surroundWin=(G.phase==='win');
      if(G.phase!=='win')res.pass=false;

      /* 3) a full solver win (searches boards until the bot genuinely traps the mouse) */
      var w=window.MT_DEV.autoWin('easy',null,500);
      res.checks.autoWin=w.win; res.checks.autoWinMoves=w.moves; res.checks.autoWinSeed=w.seed;
      if(!w.win)res.pass=false;

      /* 4) a full forced escape */
      var e=window.MT_DEV.autoEscape('hard',777,120);
      res.checks.autoEscape=e.lose; res.checks.autoEscapeMoves=e.moves;
      if(!e.lose)res.pass=false;

      /* 5) mouse never steps onto a hedge (topology sanity over the escape run) */
      startGame('medium', 42);
      var legal=true, t; for(t=0;t<30 && G.phase==='play';t++){ var m0={r:G.mr,c:G.mc}; stepMouse();
        if(G.grid[idx(G.mr,G.mc)]===HEDGE)legal=false;
        var adj=false, j, nn=neighbors(m0.r,m0.c); for(j=0;j<nn.length;j++){ if(nn[j].r===G.mr&&nn[j].c===G.mc)adj=true; }
        if(!(G.mr===m0.r&&G.mc===m0.c) && !adj)legal=false; }
      res.checks.movesAreLegal=legal; if(!legal)res.pass=false;

      return res; }
  };
}
layout(); show('s-title'); requestAnimationFrame(frame);
})();
