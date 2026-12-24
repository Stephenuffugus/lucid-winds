/* PETAL PLUNGE  the painted slope. Draws the run; decides nothing.
   Every rule, score and hit test lives in index.html. This file only reads the run
   and keeps its own small clocks for springs, puffs and the Gnome's acting. */
(function(){
"use strict";
var K=window.GardenKit,TAU=K.TAU,clamp=K.clamp,lerp=K.lerp,smooth=K.smooth,hash=K.hash,wind=K.wind;
var A=null,G=null,v=new K.View(),atlas=null,lands=[],DIR="assets/garden/",VER="?v=2026-12-24";
var W=0,H=0,DPR=1,wide=false,T=0,Q=1;            // Q: detail, steps down by itself
var ids=["meadow","bramble","mushroom","thorn","night"];
/* what grows where. tall = the row of trees behind the hedge */
var FLORA=[
 {hedge:["h_meadow0","h_meadow1","h_meadow4","h_meadow2","h_meadow3"],tall:["tall_meadow","obs_bush"],tuft:["t_meadow0","t_meadow1","t_meadow2","t_meadow3"],n:0.62,hw:112,hs:50,haze:[206,228,214],hz:0.42,sky:0.83,pet:["f_pink","f_white","f_gold"],kick:["f_leaf","f_pink","f_white"],sh:0.5,tint:null,air:"petal"},
 {hedge:["h_bramble0","h_bramble1"],tall:["tall_bramble","obs_tree"],tuft:["t_bramble0","t_bramble1","t_bramble2"],n:0.5,hw:124,hs:58,haze:[134,152,92],hz:0.62,sky:0.60,pet:["f_brown","f_leaf"],kick:["f_leaf","f_brown"],sh:0.45,tint:"rgb(206,214,176)",air:"leaf"},
 {hedge:["h_mushroom0","h_mushroom1"],tall:["obs_bigshroom","h_mushroom1"],tuft:["t_mushroom0","t_mushroom1","t_mushroom2"],n:0.42,hw:128,hs:70,haze:[196,150,212],hz:0.62,sky:0.68,pet:["f_violet","f_pink"],kick:["f_violet","f_pink"],sh:0.5,tint:"rgb(228,196,240)",air:"spore"},
 {hedge:["h_thorn0","h_thorn2","h_thorn1","h_thorn2"],tall:["h_thorn0","h_thorn1"],tuft:["t_thorn0","t_thorn1","t_thorn2"],n:0.34,hw:168,hs:92,haze:[236,164,92],hz:0.5,sky:0.72,pet:["f_brown","f_gold"],kick:["f_clod","f_brown"],sh:0.55,tint:"rgb(255,214,170)",air:"dust"},
 {hedge:["h_night0","h_night1"],tall:["obs_glowtree","h_night0"],tuft:["t_night0","t_night1","t_night2"],n:0.46,hw:128,hs:74,haze:[40,104,108],hz:0.6,sky:0.60,pet:["f_violet","f_white"],kick:["f_leaf","f_violet"],sh:0.35,tint:"rgb(150,190,214)",air:"firefly"}];
/* sky cosmetics grade the whole garden once, when the run starts */
var THEME={dawn:{top:"#ffc6b0",low:"#ffe9c8",g:"rgb(255,226,206)"},dusk:{top:"#b678b8",low:"#ffb27a",g:"rgb(232,188,190)"},storm:{top:"#8b99a8",low:"#b9c6c2",g:"rgb(172,190,192)",rain:1},aurora:{top:"#20506a",low:"#3f8f86",g:"rgb(120,176,178)",aurora:1},starry:{top:"#1c2254",low:"#4a4f92",g:"rgb(118,130,190)",stars:1}};
var theme=null,themeId="auto",atlasImg=null;

var GR=null,CLEAR=false;           // GR: the graphics-chip ground, or null when the slices stand in
function init(api){A=api;G=A.g;
  if(A.ground){GR=K.Ground(A.ground);if(GR)GR.onback=function(){for(var i=0;i<5;i++){var L=lands[i];if(L.sky)build(L);}};}
  atlasImg=K.pic(DIR+"atlas.webp"+VER,function(){atlas=new K.Atlas(graded(atlasImg.im),window.PP_ATLAS);tinted={};});
  for(var i=0;i<5;i++)lands[i]={id:ids[i],sky:null,turf:[],way:[],f:FLORA[i],want:0};
  need(0);}
/* only fetch a land shortly before it is needed */
function need(i){var L=lands[i];if(!L||L.want)return;L.want=1;var got=0;
  function one(){if(++got<3)return;build(L);}
  L.pS=K.pic(DIR+"sky_"+L.id+".webp"+VER,one);L.pT=K.pic(DIR+"turf_"+L.id+".webp"+VER,one);L.pW=K.pic(DIR+"way_"+L.id+".webp"+VER,one);}
function build(L){
  if(GR){try{L.sky=theme?skyGraded(L.pS.im):L.pS.im;L.gS=GR.tex(L.sky,"sky");L.gT=GR.tex(L.pT.im,"turf");L.gW=GR.tex(L.pW.im,"way");return;}
    catch(e){GR=null;for(var i=0;i<5;i++)if(lands[i]!==L&&lands[i].sky)build(lands[i]);}}   // a browser that will not lend the pictures to the graphics chip gets the slices
  L.turf=K.buildTurf(L.pT.im,theme?mul:null);L.way=K.buildWay(L.pW.im,theme?mulWay:null);L.sky=theme?skyGraded(L.pS.im):L.pS.im;}
function mul(g,w,h){g.save();g.globalCompositeOperation="multiply";g.fillStyle=theme.g;g.fillRect(0,0,w,h);g.restore();}
function mulWay(g,w,h){g.fillStyle=theme.g;g.globalAlpha=0.34;g.fillRect(0,0,w,h);g.globalAlpha=1;}
function skyGraded(im){var c=K.mk(im.width,im.height),g=c.getContext("2d"),i;g.drawImage(im,0,0);
  var gr=g.createLinearGradient(0,0,0,im.height*0.75);gr.addColorStop(0,theme.top);gr.addColorStop(1,theme.low);g.globalCompositeOperation="multiply";g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);
  g.globalCompositeOperation="screen";g.globalAlpha=0.18;g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);g.globalAlpha=1;g.globalCompositeOperation="lighter";
  if(theme.stars||theme.aurora)for(i=0;i<170;i++){var x=hash(i,1)*c.width,y=Math.pow(hash(i,2),1.4)*c.height*0.55,r=0.8+hash(i,3)*2.2;g.fillStyle="rgba(235,240,255,"+(0.35+hash(i,4)*0.6)+")";g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
  if(theme.aurora)for(i=0;i<220;i++){var u=i/220,x2=u*c.width,y2=c.height*(0.40+0.06*Math.sin(u*7)+0.03*Math.sin(u*19)),hh=c.height*(0.18+0.05*Math.sin(u*11));var ag=g.createLinearGradient(0,y2-hh,0,y2+20);ag.addColorStop(0,"rgba(120,90,255,0)");ag.addColorStop(0.6,"rgba(70,230,190,.20)");ag.addColorStop(0.95,"rgba(170,255,190,.42)");ag.addColorStop(1,"rgba(170,255,190,0)");g.fillStyle=ag;g.fillRect(x2,y2-hh,c.width/200,hh+20);}
  return c;}
function graded(im){if(!theme)return im;var c=K.mk(im.width,im.height),g=c.getContext("2d");g.drawImage(im,0,0);g.globalCompositeOperation="multiply";g.fillStyle=theme.g;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation="destination-in";g.drawImage(im,0,0);return c;}
function setTheme(id){if(id===themeId)return;themeId=id;theme=THEME[id]||null;tinted={};if(atlasImg.ok)atlas=new K.Atlas(graded(atlasImg.im),window.PP_ATLAS);
  for(var i=0;i<5;i++){var L=lands[i];if(L.pS&&L.pS.ok&&L.pT.ok&&L.pW.ok)build(L);}}

/* sprites that cross lands (stones, trees, the hero) take on the light of the land they stand in */
var tinted={};
function lit(n,li){var t=FLORA[li].tint;if(!t||!atlas)return null;var k=n+li;if(tinted[k])return tinted[k];var r=atlas.t[n];if(!r)return null;
  var c=K.mk(r[2],r[3]),g=c.getContext("2d");g.drawImage(atlas.img,r[0],r[1],r[2],r[3],0,0,r[2],r[3]);g.globalCompositeOperation="multiply";g.fillStyle=t;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation="destination-in";g.drawImage(atlas.img,r[0],r[1],r[2],r[3],0,0,r[2],r[3]);
  return tinted[k]={c:c,r:r};}
function spr(n,x,y,w,li,o){var t=li>0?lit(n,li):null;if(!t){atlas.draw(G,v,n,x,y,w,o);return;}
  var r=t.r,h=w*r[3]/r[2];if(!o){G.drawImage(t.c,x-w*r[4],y-h*r[5],w,h);return;}
  var a=o.rot||0,k=o.skew||0,fx=(o.flip?-1:1)*(o.sx==null?1:o.sx),fy=o.sy==null?1:o.sy,c=Math.cos(a),s=Math.sin(a),d=DPR;if(o.alpha!=null)G.globalAlpha=o.alpha;
  G.setTransform(d*c*fx,d*s*fx,d*(-s*fy+k*c),d*(c*fy+k*s),d*x,d*y);G.drawImage(t.c,-w*r[4],-h*r[5],w,h);G.setTransform(d,0,0,d,0,0);if(o.alpha!=null)G.globalAlpha=1;}

/* the hero's own pictures, one land's light at a time */
var heroPics={};
function heroPic(key,li){var h=heroPics[key];if(!h){h=heroPics[key]={p:K.pic(DIR+key+".webp"+VER),t:{}};}if(!h.p.ok)return null;
  var tk=li+themeId;if(h.t[tk])return h.t[tk];var t=theme?theme.g:FLORA[li].tint;if(!h.o)h.o=edged(h.p.im,key);if(!t)return h.t[tk]=h.o;
  var c=K.mk(h.o.width,h.o.height),g=c.getContext("2d"),im=h.o;g.drawImage(im,0,0);g.globalCompositeOperation="multiply";g.globalAlpha=0.85;g.fillStyle=t;g.fillRect(0,0,c.width,c.height);g.globalAlpha=1;g.globalCompositeOperation="destination-in";g.drawImage(im,0,0);return h.t[tk]=c;}
function edged(im,key){var iw=im.width,ih=im.height,e=Math.max(2,Math.round(Math.max(iw,ih)*0.009)),p=e*2+2,rider=key.indexOf("rider_")===0,i,a;
  function sil(col){var c=K.mk(iw,ih),q=c.getContext("2d");q.drawImage(im,0,0);q.globalCompositeOperation="source-in";q.fillStyle=col;q.fillRect(0,0,iw,ih);return c;}
  var l=K.mk(iw,ih),b=l.getContext("2d");b.drawImage(im,0,0);b.globalCompositeOperation="source-atop";
  function wash(op,col,al){b.globalCompositeOperation=op;b.globalAlpha=al;b.fillStyle=col;b.fillRect(0,0,iw,ih);b.globalAlpha=1;}
  // wake the paint up: overlay lifts the lights and keeps the darks
  if(key==="sled_leaf")wash("overlay","#ffc04a",0.62);else if(!rider)wash("overlay","#fff0c0",0.28);
  if(rider)wash("overlay",key==="rider_sprout"?"#e6f27a":"#fff2c4",key==="rider_sprout"?0.62:0.34);
  b.globalCompositeOperation="source-over";var g=b.createLinearGradient(0,0,iw*0.9,ih);g.addColorStop(0,"rgba(255,250,190,.34)");g.addColorStop(0.45,"rgba(255,246,170,.06)");g.addColorStop(1,"rgba(16,40,44,.26)");b.fillStyle=g;b.fillRect(0,0,iw,ih);
  // a warm rim where the sun catches the edge: the shape less itself pushed down and right
  var r=sil("#fffad2"),q=r.getContext("2d"),k=Math.max(iw,ih)*0.028,dk=sil("#000");q.globalCompositeOperation="destination-out";for(i=1;i<5;i++){q.globalAlpha=0.42;q.drawImage(dk,k*i/2.6,k*1.25*i/2.6);}b.globalAlpha=0.5;b.drawImage(r,0,0);b.globalAlpha=1;
  b.globalCompositeOperation="destination-in";b.drawImage(im,0,0);
  var c=K.mk(iw+p*2,ih+p*2),o=c.getContext("2d");o.shadowColor="rgba(20,30,6,.95)";o.shadowBlur=e*1.3;for(i=0;i<2;i++)o.drawImage(dk,p,p);o.shadowBlur=0;o.shadowColor="rgba(0,0,0,0)";o.drawImage(l,p,p);return c;}

/* ---- acting: small clocks and springs that only the picture knows about ---- */
var L0={};
function resetActing(){L0={run:null,whip:0,whipV:0,lean:0,leanV:0,squash:0,sqV:0,spin:0,kick:0,shake:0,air:false,tricks:0,stun:0,gA:false,wakeT:-1,wakeY:0,wakeSide:1,mirror:0,escT:-1,overT:-1,cam:0,gx:0,gCrash:0,gates:0,trail:[],kickAcc:0,ambient:[],lastDepth:0,speed:0,fov:0,landed:-9,fl:[]};}
resetActing();
function spring(o,k,vk,target,st,da,dt){var a=(target-o[k])*st-o[vk]*da;o[vk]+=a*dt;o[k]+=o[vk]*dt;}
function red(){return A.reduced();}

/* a puff, petal or spark. Lives in the run's own particle list so pausing and the calm setting treat it alike */
function puff(S,n,x,y,h,o){if(S.part.length>150)return;S.part.push({k:n,x:x,y:y,h:h||0,vx:o.vx||0,vy:o.vy||0,vh:o.vh||0,g:o.g==null?260:o.g,life:o.life||0.8,max:o.life||0.8,sz:o.sz||12,rot:Math.random()*TAU,vr:(o.vr==null?(Math.random()-0.5)*9:o.vr),grow:o.grow||0,fl:o.fl||0,a:o.a==null?1:o.a});}
function rnd(a,b){return a+Math.random()*(b-a);}
function pick(a){return a[(Math.random()*a.length)|0];}
function burst(S,x,y,h,list,n,pw,up,sz){if(red())return;for(var i=0;i<n;i++){var a=Math.random()*TAU,p=pw*(0.35+Math.random()*0.8);puff(S,pick(list),x,y,h,{vx:Math.cos(a)*p,vy:S.vy*0.8+Math.sin(a)*p*0.7,vh:up*(0.4+Math.random()*0.8),life:rnd(0.6,1.15),sz:sz*(0.7+Math.random()*0.6),fl:1,g:240});}}
var TRAILS={dew:["f_dew"],pollen:["f_pollen"],petals:["f_pink","f_white"],frost:["f_snow"],rainbow:["f_star","f_pink","f_gold","f_leaf","f_dew","f_violet"],ember:["f_ember"],star:["f_star"]};
var TCOL={dew:["190,232,255"],pollen:["255,222,96"],petals:["255,170,204"],frost:["214,240,255"],rainbow:["255,92,92","255,196,64","120,220,110","84,170,255","190,120,255"],ember:["255,128,40","255,214,110"],star:["255,238,170"]};

/* called by the run when something happens */
var on={
  land:function(S,n){L0.landed=T;L0.sqV-=9+n*1.5;L0.kick=1;if(red())return;for(var i=0;i<14;i++){var a=i/14*TAU;puff(S,"f_puff",S.x+Math.cos(a)*22,S.depth+(i%2?14:-34),2,{vx:Math.cos(a)*130,vy:S.vy*0.80+Math.sin(a)*60,vh:18,g:30,life:0.42,sz:18,grow:30,vr:0.6,a:0.55});}burst(S,S.x,S.depth,6,lands[S.biomeIdx].f.pet,n>0?16:7,130,190,13);if(n>0)puff(S,"f_ring",S.x,S.depth,6,{vy:S.vy,g:0,life:0.45,sz:30,grow:230,vr:0});},
  jump:function(S,o){L0.from=o;L0.sqV+=o&&o.type==="bounce"?13:9;if(o&&o.type==="bounce"){L0.squash=-0.40;L0.hold=red()?0:0.05;}L0.spin=0;L0.tricks=0;if(o)o.hitT=T;if(red())return;burst(S,S.x,S.depth,4,["f_leaf","f_gold","f_pink"],10,110,200,13);},
  trick:function(S){L0.sqV+=4;if(red())return;puff(S,"f_ring",S.x,S.depth,66,{vy:S.vy,g:0,life:0.38,sz:22,grow:190,vr:0,a:0.9});burst(S,S.x,S.depth,60,TRAILS[A.P().equip.trail]||["f_star"],7,120,60,12);burst(S,S.x,S.depth,60,["f_star"],4,150,40,15);},
  crash:function(S,o){L0.shake=1;L0.hold=red()?0:0.055;L0.gCrash=1;L0.crashDir=S.x>0?1:-1;if(o)o.hitT=T;if(red())return;var k=o?o.kind:"";
    var bits=k==="bush"?["f_leaf","f_leaf","f_white"]:k==="tree"||k==="glowtree"?["f_leaf","f_leaf","f_brown"]:k==="daisyclump"?["f_white","f_white","f_clod","f_leaf"]:k==="thorn"?["f_brown","f_red"]:k==="shroom"?["f_white","f_brown"]:["f_clod","f_clod","f_leaf"];
    burst(S,S.x,S.depth+14,14,bits,18,170,260,15);for(var i=0;i<9;i++)puff(S,"f_puff",S.x+rnd(-26,26),S.depth+24,rnd(2,16),{vx:rnd(-150,150),vy:S.vy*0.4+rnd(20,70),vh:rnd(10,50),g:20,life:rnd(0.35,0.6),sz:22,grow:40,a:0.7,vr:0.5});burst(S,S.x,S.depth,40,["f_star"],5,120,120,17);},
  gate:function(S,gt){gt.t=T;if(red())return;for(var s=-1;s<2;s+=2)for(var i=0;i<3;i++)puff(S,pick(["f_gold","f_white","f_pink"]),gt.x+s*gt.half*(0.6+0.4*Math.random()),gt.y,rnd(50,84),{vx:rnd(-40,40),vy:S.vy*rnd(0.75,1),vh:rnd(10,80),life:rnd(0.6,1),sz:rnd(9,14),fl:1,g:190});},
  coin:function(S,p){if(red())return;for(var i=0;i<2;i++)puff(S,"f_gold",p.x,p.y,18,{vx:rnd(-70,70),vy:S.vy+rnd(-30,30),vh:rnd(60,150),life:0.5,sz:9,fl:1});},
  power:function(S,p){L0.sqV+=5;if(red())return;puff(S,"f_ring",S.x,S.depth,30,{vy:S.vy,g:0,life:0.5,sz:24,grow:300,vr:0});burst(S,S.x,S.depth,30,p.kind==="boost"?["f_dew"]:p.kind==="magnet"?["f_pink","f_gold"]:p.kind==="lantern"?["f_glow","f_star"]:["f_gold","f_leaf"],14,150,170,14);},
  wake:function(S){L0.wakeT=0;L0.wakeY=S.depth+560;L0.burst=0;L0.wakeSide=S.x>0?-1:1;L0.gx=S.x;L0.mirror=0;},
  escape:function(S){L0.escT=0;L0.escGap=S.gnomeGap;},
  over:function(S,gob){L0.overT=0;L0.gob=gob;L0.gx=S.x;}
};

/* ---- the frame ---- */
function resize(w,h,d){W=w;H=h;DPR=d;wide=w>h;frameCam(1);vig=null;rays=null;}
/* on the title the sled waits higher up, clear of the buttons; the run eases the camera down behind it */
var ride=0;
function frameCam(k){ride=lerp(ride,A&&A.live()?1:0,k);var e=smooth(ride);v.frame(W,H,DPR,wide?lerp(0.70,0.80,e):lerp(0.565,0.735,e),wide?0.34:lerp(0.345,0.385,e));}
var vig=null,rays=null;
function vignette(){if(vig)return vig;var c=vig=K.mk(128,128),g=c.getContext("2d"),r=g.createRadialGradient(64,64,34,64,64,92);r.addColorStop(0,"rgba(255,255,255,0)");r.addColorStop(1,"rgba(255,255,255,1)");g.fillStyle=r;g.fillRect(0,0,128,128);g.globalCompositeOperation="source-in";g.fillStyle="#a01408";g.fillRect(0,0,128,128);return vig;}
function sunRays(){if(rays)return rays;var c=rays=K.mk(256,256),g=c.getContext("2d");g.globalCompositeOperation="lighter";
  for(var i=0;i<7;i++){var a=0.28+i*0.19+hash(i,3)*0.1,w=0.05+hash(i,5)*0.07;for(var k=0;k<7;k++){var q=w*(1-k/7),r=g.createRadialGradient(0,0,20,0,0,250);r.addColorStop(0,"rgba(255,240,186,0)");r.addColorStop(0.25,"rgba(255,240,186,.075)");r.addColorStop(1,"rgba(255,240,186,0)");g.fillStyle=r;g.beginPath();g.moveTo(0,0);g.arc(0,0,256,a-q,a+q);g.fill();}}return rays;}
v.roll=function(wy){return Math.sin(wy/173)*11+Math.sin(wy/71+1.3)*3.2;};

function pathAtMenu(wy){return {c:46*Math.sin(wy/260)+20*Math.sin(wy/113),w:170};}
var pa={c:0,w:0};
function pathAt(S){return function(wy){var a=S.laneHist,n=a.length;if(!n)return null;var i=Math.floor((wy-a[0].y0)/A.SEG);
  var f=(wy-a[0].y0)/A.SEG-i-0.5,j=clamp(i,0,n-1),q=clamp(i+(f<0?-1:1),0,n-1),m=Math.abs(f);
  pa.c=lerp(a[j].c,a[q].c,m);pa.w=lerp(a[j].w,a[q].w,m)*1.5;return pa;};}
function landIdx(wy){return A.biomeIndexAt(wy);}
var mx={i:0,a:0};
function mixAt(wy){var i=landIdx(wy),n=A.BIOMES[i+1];if(!n)return null;var d=n.from-wy;if(d>150)return null;mx.i=i+1;mx.a=smooth(1-d/150);return mx;}

function skyRect(L){var im=L.sky,cx=clamp(v.vx*0.22+v.sx*0.5,-W*0.045,W*0.045),ih=im.height,iw=im.width,yb=L.f.sky,w=W*1.10,h=wide?Math.max(H*1.25,W*0.62):w*ih/iw;
  if(!wide&&h*yb<v.brow+14){h=(v.brow+14)/yb;w=Math.max(w,h*iw/ih);}
  return [(W-w)/2+cx,v.brow-h*yb+v.lift*0.10+v.sy*0.4,w,h];}
function rel(q){return [q[0]/W,q[1]/H,q[2]/W,q[3]/H];}
function rgb1(c){return [c[0]/255,c[1]/255,c[2]/255];}
function drawSky(depth){
  var i=landIdx(depth),n=A.BIOMES[i+1],a=0;if(n){a=smooth((depth-(n.from-300))/240);if(depth>n.from-1500)need(i+1);}
  need(i);var L=lands[i],B=a>0.01&&lands[i+1].sky?lands[i+1]:null,q;
  if(!L.sky){G.fillStyle="#8fc3e8";G.fillRect(0,0,W,H);return false;}
  if(GR&&!GR.lost){GR.sky(L.gS,B?B.gS:null,{rA:rel(skyRect(L)),rB:rel(skyRect(B||L)),a:B?a:0,mist:rgb1((FLORA[i+1]||FLORA[i]).haze),mistA:B?Math.sin(Math.PI*a):0,brow:(v.brow+40)/H});return true;}
  q=skyRect(L);G.drawImage(L.sky,q[0],q[1],q[2],q[3]);
  if(B){q=skyRect(B);G.globalAlpha=a;G.drawImage(B.sky,q[0],q[1],q[2],q[3]);var hz=FLORA[i+1].haze,mg=G.createLinearGradient(0,0,0,v.brow+60);mg.addColorStop(0,"rgba("+hz+",.35)");mg.addColorStop(0.7,"rgba("+hz+",.95)");mg.addColorStop(1,"rgba("+hz+",0)");G.globalAlpha=Math.sin(Math.PI*a);G.fillStyle=mg;G.fillRect(0,0,W,v.brow+60);G.globalAlpha=1;}
  return true;
}
/* where the sled has been, for the pressed grass and the ribbon behind it */
var ta={x:0,k:0};
function trailAt(wy){var a=L0.trail,n=a.length;if(n<2)return null;var lo=0,hi=n-1;if(wy<a[0].y||wy>a[hi].y+6)return null;while(hi-lo>1){var m=(lo+hi)>>1;if(a[m].y<=wy)lo=m;else hi=m;}
  var p=a[lo],q=a[hi],t=clamp((wy-p.y)/Math.max(0.01,q.y-p.y),0,1);ta.x=lerp(p.x,q.x,t);ta.k=lerp(p.k,q.k,t)*clamp((wy-(v.pos-190))/150,0,1)*clamp((wy-a[0].y)/46,0,1);return ta;}
var MULC=[1,1,1];
function cols01(id){var c=TCOL[id]||TCOL.dew,o=[];for(var i=0;i<c.length;i++){var q=c[i].split(",");o.push([q[0]/255,q[1]/255,q[2]/255]);}return o;}
function drawLand(S,pos,pf,li,nx){
  var n=A.BIOMES[li+1],two=n&&n.from<pos+v.far+60&&lands[li+1].sky;
  if(GR&&!GR.lost){if(theme){var q=theme.g.match(/\d+/g);MULC=[q[0]/255,q[1]/255,q[2]/255];}else MULC=[1,1,1];
    var night=li===4||theme&&(theme.stars||theme.aurora),dayl=li===0&&!theme;
    GR.draw(v,lands[li],two?lands[li+1]:null,{hA:hz1(li),hB:hz1(Math.min(4,li+1)),mul:MULC,cols:cols01(A.P().equip.trail),blur:red()?0:clamp(L0.speed/60*0.9/512,0,0.012),t:T,clouds:dayl?1:0.6,glow:red()?0:1,bound:n?n.from:0,edge:A.halfW()+16,haze:FLORA[li].hz*0.95,lamp:[S?S.x:0,pos+20,120,night?0.55:0]},pf,S?trailAt:null);return;}
  K.drawGround(G,v,lands,landIdx,mixAt,pf,Q>0.8?3.2:4.6);
  hazeBand(li,li+1,nx,v.brow-34-v.lift*0.2,v.brow+(v.py-v.brow)*0.42,FLORA[li].hz);if(S)trailD(S);
}
function hz1(i){var h=FLORA[i].haze;return theme?[h[0]/255*MULC[0],h[1]/255*MULC[1],h[2]/255*MULC[2]]:rgb1(h);}
function hazeBand(li,li2,a2,y0,y1,k){var f=FLORA[li],h=f.haze,c=a2>0?[lerp(h[0],FLORA[li2].haze[0],a2)|0,lerp(h[1],FLORA[li2].haze[1],a2)|0,lerp(h[2],FLORA[li2].haze[2],a2)|0]:h;if(theme){c=[c[0]*0.8|0,c[1]*0.8|0,c[2]*0.85|0];}
  var g=G.createLinearGradient(0,y0,0,y1);g.addColorStop(0,"rgba("+c+",0)");g.addColorStop(0.32,"rgba("+c+","+k+")");g.addColorStop(1,"rgba("+c+",0)");G.fillStyle=g;G.fillRect(0,y0,W,y1-y0);}

/* standing things, gathered then drawn far to near */
var items=[],pool=[],ni=0;
function add(y,f,a,b,c,d){var o=pool[ni]||(pool[ni]={});ni++;o.y=y;o.f=f;o.a=a;o.b=b;o.c=c;o.d=d;items.push(o);}
function shadowOf(n,x,y,w,s,k){var t=atlas.t["s_"+n];if(!t)return;G.globalAlpha=k;var h=w*0.62;G.drawImage(atlas.img,t[0],t[1],t[2],t[3],x-w*0.5+w*0.05,y-h*t[5]*0.6-2*s,w*1.06,h);G.globalAlpha=1;}
function blob(x,y,w,k){G.globalAlpha=k;var t=atlas.t.f_shadow;G.drawImage(atlas.img,t[0],t[1],t[2],t[3],x-w/2,y-w*0.2,w,w*0.4);G.globalAlpha=1;}

function verge(o){ // hedge rows and trees: the walls of the run
  var s=v.s(o.y),x=v.X(o.a,s),w=o.b*s;if(x+w*0.6<0||x-w*0.6>W)return;var y=v.Y(o.y,s,x)-(o.d||0)*s,li=landIdx(o.y),z=o.y-v.pos;
  var al=z>860?clamp((v.far+60-z)/200,0,1):1;if(li!==HERE&&li>2)al=Math.min(al,clamp((720-z)/220,0,1));if(al<=0)return;
  if(w>16)shadowOf(o.c,x,y,w,s,FLORA[li].sh*(li>2?0.35:0.8)*al);
  var sk=wind(T,o.a,o.y)*0.5;atlas.draw(G,v,o.c,x,y,w,{skew:sk,flip:hash(o.y|0,o.a|0)<0.5,alpha:al});}
function tuftD(o){var s=v.s(o.y),x=v.X(o.a,s),w=o.b*s;if(x<-w||x>W+w)return;var y=v.Y(o.y,s,x),z=o.y-v.pos,sk=wind(T,o.a,o.y)*1.6;
  if(o.d&&o.d.depth!=null){var dx=o.a-o.d.x,dz=o.y-o.d.depth;if(!o.d.airborne&&Math.abs(dx)<34&&dz<14&&dz>-120)sk+=(dx>0?-1:1)*0.8*clamp(1+dz/120,0,1);}
  atlas.draw(G,v,o.c,x,y,w,{skew:sk,flip:hash(o.y|0,7)<0.5,alpha:z>640?clamp((900-z)/260,0,1):0.96});}

var HERE=0;   // the land the sled is in: the next one's plants wait for it to come near
var OBW={bigshroom:2.7,boulder:2.35,tree:2.5,glowtree:2.9,log:2.4,shroom:2.3,thorn:2.5,stump:2.5,daisyclump:2.5,stone:2.35,glowstone:2.3,bush:2.45};
function obst(o){var q=o.a,s=v.s(q.y),x=v.X(q.x,s),y=v.Y(q.y,s,x),li=landIdx(q.y),z=q.y-v.pos,zf=o.b,al=clamp((zf-z)/120,0,1);if(al<=0||x<-90||x>W+90)return;
  var pop=smooth((zf-z)/150),ho={rot:0,sy:0.5+0.5*pop,alpha:al,skew:0};
  if(q.hitT!=null){var e=T-q.hitT;if(e<0.9){if(q.type==="bounce"){var w0=e<0.07?e/0.07:Math.exp(-(e-0.07)*5)*Math.cos((e-0.07)*21);ho.sy=1-w0*0.46;ho.sx=1+w0*0.26;}else ho.rot=Math.exp(-e*5)*Math.sin(e*30)*0.30*(L0.crashDir||1);}}
  var vr=hash(q.x*7|0,q.y|0);if(q.kind!=="ramp"){ho.flip=vr<0.5;}
  if(q.kind==="ramp"){G.lineJoin="round";var rw=q.r*2.6*s,dz=0.40*rw*v.D/(v.Hc*s*s),s2=v.s(q.y+dz),y2=v.Y(q.y+dz,s2),x2=v.X(q.x,s2),wf=rw*0.46*s2/s;
    var sg=G.createLinearGradient(x,0,x2+wf+rw*0.46,0);sg.addColorStop(0,"rgba(16,24,10,.62)");sg.addColorStop(1,"rgba(16,24,10,0)");G.globalAlpha=al;G.fillStyle=sg;G.beginPath();G.moveTo(x-rw*0.48,y+4*s);G.lineTo(x+rw*0.50,y+4*s);G.lineTo(x2+wf+rw*0.42,y2+rw*0.05);G.lineTo(x2+wf*0.4+rw*0.42,y2-rw*0.03);G.lineTo(x2-wf,y2);G.closePath();G.fill();G.globalAlpha=al;
    spr("obs_ramp",x,y,rw,li,ho);
    var fh=rw*0.085,fg=G.createLinearGradient(0,y-fh,0,y+fh*0.3);fg.addColorStop(0,"#e8b06a");fg.addColorStop(0.4,"#a86a30");fg.addColorStop(1,"#4a2810");G.globalAlpha=al;G.fillStyle=fg;G.strokeStyle="rgba(40,18,6,.85)";G.lineWidth=Math.max(1,1.8*s);rr(x-rw*0.51,y-fh*0.95,rw*1.02,fh*1.45,fh*0.6);G.fill();G.stroke();G.globalAlpha=1;
    if(z>0&&z<620){var p=0.5+0.5*Math.sin(T*7);G.globalAlpha=al*(0.35+0.4*p);var t=atlas.t.f_glow;G.drawImage(atlas.img,t[0],t[1],t[2],t[3],x-rw*0.5,y-rw*0.72,rw,rw*0.6);G.globalAlpha=1;}return;}
  var n=li===3&&q.kind==="tree"?"obs_drytree":"obs_"+q.kind,w=q.r*(OBW[q.kind]||2.4)*(0.94+vr*0.16)*s;blob(x,y+1*s,w*1.02,0.62*al);shadowOf(n,x,y,w,s,FLORA[li].sh*al);
  if(q.kind==="glowstone"||q.kind==="glowtree"){var gt=atlas.t[q.kind==="glowtree"?"f_glow":"f_cyan"];G.globalCompositeOperation="lighter";G.globalAlpha=0.32*al;G.drawImage(atlas.img,gt[0],gt[1],gt[2],gt[3],x-w*1.2,y-w*1.7,w*2.4,w*2.4);G.globalAlpha=1;G.globalCompositeOperation="source-over";}
  if(q.kind==="bush"||q.kind==="tree"||q.kind==="glowtree")ho.skew=wind(T,q.x,q.y)*0.6;
  if(q.type==="bounce"){var br=1+Math.sin(T*4+q.x)*0.025;ho.sy*=br;}
  var glow=q.kind==="glowtree"||q.kind==="glowstone"||q.kind==="bigshroom"||q.kind==="shroom";
  spr(n,x,y,w,glow?0:li,ho);}

function gateD(o){var q=o.a,s=v.s(q.y),y=v.Y(q.y,s),z=q.y-v.pos,al=clamp((o.b-z)/120,0,1);if(al<=0)return;
  var rk=o.c;al*=rk<2?1:rk<3?0.66:rk<4?0.34:0.16;if(z<0)al*=clamp(1.15+z/80,0,1);if(al<=0)return;var hx=o.d?v.X(o.d.x,1):-999;
  var lx=v.X(q.x-q.half,s),rx=v.X(q.x+q.half,s),li=landIdx(q.y),ph=94*s,pw=ph*44/250,e=q.t!=null?T-q.t:9,bn=e<0.8?Math.exp(-e*5)*Math.sin(e*26):0;
  G.globalAlpha=al;blob(lx,y,24*s,0.45*al);blob(rx,y,24*s,0.45*al);
  function hid(px){return z<2&&z>-120&&Math.abs(px-hx)<58?0.30+0.7*smooth((Math.abs(px-hx)-34)/24):1;}
  if(rk===0&&!q.got&&z>30){G.globalCompositeOperation="lighter";G.globalAlpha=0.30+0.12*Math.sin(T*6);var gl0=atlas.t.f_glow;G.drawImage(atlas.img,gl0[0],gl0[1],gl0[2],gl0[3],lx-(rx-lx)*0.25,y-ph*1.35,(rx-lx)*1.5,ph*1.1);G.globalAlpha=1;G.globalCompositeOperation="source-over";}
  spr("pole",lx,y,pw,li,{alpha:al*hid(lx),rot:-bn*0.12});spr("pole",rx,y,pw,li,{alpha:al*hid(rx),rot:bn*0.12});
  var n=q.got?"gar_yes":q.missed?"gar_no":"gar_go",gw=(rx-lx)*1.1,t=atlas.t[n],gh=Math.min(44*s,gw*0.42)*(q.missed?1.5:1)*(1+bn*0.35),top=y-ph*0.93;
  if(q.missed&&!q.got){ // the string snaps: each half swings down on its own post
    t=atlas.t.gar_go;gh/=1.5;var sw=clamp(-z/60,0,1),dr=smooth(sw)*1.25+Math.sin(sw*9)*0.10*(1-sw);for(var hf=0;hf<2;hf++){G.globalAlpha=al*hid(hf?rx:lx);G.save();G.translate(hf?rx:lx,top);G.rotate(hf?-dr:dr);G.drawImage(atlas.img,t[0]+(hf?t[2]/2:0),t[1],t[2]/2,t[3],hf?-gw*0.45:-gw*0.05,-gh*0.17,gw/2,gh);G.restore();}G.globalAlpha=1;return;}
  if(z<0)al*=clamp(1+z/34,0,1);al*=(hid(lx)+hid(rx))/2;G.globalAlpha=al;G.drawImage(atlas.img,t[0],t[1],t[2],t[3],(lx+rx)/2-gw/2,top-gh*0.17-(z<0?z*0.9:0)+Math.sin(T*2.1+q.y)*1.2*s,gw,gh);G.globalAlpha=1;}
function finishD(o){var s=v.s(o.y),y=v.Y(o.y,s),hw=A.halfW(),lx=v.X(-hw,s),rx=v.X(hw,s),ph=190*s;if(o.y-v.pos<-80)return;G.globalAlpha=clamp((980-(o.y-v.pos))/240,0,1);var FA=G.globalAlpha;
  atlas.draw(G,v,"pole",lx,y,ph*44/250);atlas.draw(G,v,"pole",rx,y,ph*44/250);G.globalAlpha=FA;var t=atlas.t.gar_yes,n=3,w=(rx-lx)/n;for(var i=0;i<n;i++)G.drawImage(atlas.img,t[0],t[1],t[2],t[3],lx+i*w-w*0.04,y-ph*0.95,w*1.08,w*0.36);
  var cy=y-ph*0.62,cw=Math.min((rx-lx)*0.7,250*s);G.fillStyle="#fff6dc";G.strokeStyle="#8a5a22";G.lineWidth=3*s;rr(W/2+v.vx*(1-s)-cw/2,cy-17*s,cw,38*s,10*s);G.fill();G.stroke();G.fillStyle="#3c6a1e";G.font="italic "+Math.max(6,30*s)+"px 'Instrument Serif',serif";G.textAlign="center";G.textBaseline="middle";G.fillText("Finish",W/2+v.vx*(1-s),cy+2*s);G.globalAlpha=1;}
function rr(x,y,w,h,r){G.beginPath();G.moveTo(x+r,y);G.arcTo(x+w,y,x+w,y+h,r);G.arcTo(x+w,y+h,x,y+h,r);G.arcTo(x,y+h,x,y,r);G.arcTo(x,y,x+w,y,r);G.closePath();}

function pickD(o){var p=o.a,s=v.s(p.y),x=v.X(p.x,s),z=p.y-v.pos,al=clamp((o.b-z)/120,0,1);if(al<=0)return;var y=v.Y(p.y,s),bob=Math.sin(T*3.6+p.y*0.05)*3;
  if(p.kind==="coin"){blob(x,y,18*s,0.4*al);var c=Math.cos(T*3.2+p.y*0.02),w=25*s;atlas.draw(G,v,"coin",x,y-(17+bob)*s,w,{sx:Math.max(0.22,Math.abs(c)),alpha:al});return;}
  blob(x,y,34*s,0.42*al);var n="p_"+p.kind,w2=(p.kind==="lantern"?56:48)*s*(1+0.04*Math.sin(T*5));
  G.globalCompositeOperation="lighter";G.globalAlpha=al*0.5;var t=atlas.t.f_glow;G.drawImage(atlas.img,t[0],t[1],t[2],t[3],x-w2*0.9,y-26*s-w2*0.9,w2*1.8,w2*1.8);G.globalCompositeOperation="source-over";G.globalAlpha=1;
  atlas.draw(G,v,n,x,y-(28+bob*1.4)*s,w2,{alpha:al,rot:Math.sin(T*2.2)*0.08});}

/* the pressed grass and the ribbon of light behind the sled */
function trailD(S){var a=L0.trail,n=a.length;if(n<2)return;var i,p,q,tid=A.P().equip.trail,col=TCOL[tid]||TCOL.dew;
  function band(off,wd,style,al){for(i=1;i<n;i++){p=a[i-1];q=a[i];if(p.air||q.air||p.b!==q.b)continue;var s0=v.s(p.y),s1=v.s(q.y);if(p.y-v.pos<-250)continue;var x0=v.X(p.x+off,s0),x1=v.X(q.x+off,s1),y0=v.Y(p.y,s0),y1=v.Y(q.y,s1),k=clamp(1+(p.y-v.pos)/250,0,1);
    G.fillStyle="rgba("+style+","+(al*k)+")";G.beginPath();G.moveTo(x0-wd*s0/2,y0+0.6);G.lineTo(x0+wd*s0/2,y0+0.6);G.lineTo(x1+wd*s1/2,y1);G.lineTo(x1-wd*s1/2,y1);G.fill();}}
  band(0,34,"52,62,18",0.10);band(0,24,"52,62,18",0.10);band(-12,4,"34,40,10",0.20);band(12,4,"34,40,10",0.20);
  if(!red()){var m=col.length;for(var c=0;c<m;c++){var off=(c-(m-1)/2)*(20/m);band(off,20/m+5,col[c],0.16);band(off,14/m+1,col[c],0.24);band(off,6/m+1,col[c],0.38);}}}

function hero(S,demo){
  var P=A.P(),li=S?S.biomeIdx:0,x,y,z=0,yaw=0,roll=0,sq=L0.squash,lean=L0.lean,flat=0.5,tuck=S&&S.tuck&&!S.airborne,u=0,d=DPR;
  if(S&&S.over&&L0.gob&&L0.overT>0.085){L0.hy=v.Y(v.pos,1);return;}                 // by now he has you
  x=v.X(S?S.x:0,1);y=v.Y(v.pos,1);
  if(S&&S.airborne){u=clamp(S.airT/S.airDur,0,1);z=Math.pow(Math.sin(Math.PI*u),0.82)*airH(S);if(S.over)z*=1-smooth(L0.overT/0.09);
    if(L0.from&&L0.from.type==="ramp"){var k1=1-smooth(S.airT/0.30);x=lerp(x,v.X(L0.from.x,1),k1*0.8);z+=22*k1;}else if(L0.from&&L0.from.type==="bounce"){var k0=1-smooth(S.airT/0.26);x=lerp(x,v.X(L0.from.x,1),k0*0.85);z+=34*k0;}}   // off the middle of the cap
  var sp=L0.spin,heli=L0.kind%2===1;
  if(S&&S.airborne){flat=0.5+0.2*Math.cos(Math.PI*u);if(heli)yaw=sp;else roll=sp;}
  yaw+=(S?S.head/3:0)*0.85;
  var sled=heroPic("sled_"+P.equip.sled,li),rider=heroPic("rider_"+P.equip.rider,li);
  var fast=S&&!S.airborne&&S.stun<=0?clamp(L0.speed/300,0,1.4):0,bob=fast?Math.sin(T*31)*0.9*fast+Math.abs(Math.sin(T*9.3))*1.6*fast:demo?Math.sin(T*2.2)*1.4:0;
  blob(x+z*0.12,y+6+z*0.12,92*(1-z*0.003),0.70*(1-z*0.003));
  if(z>3&&sled){G.save();G.globalAlpha=0.40;G.translate(x+z*0.12,y+5+z*0.12);G.transform(1,0,0,0.46,0,0);G.rotate(yaw);var sc=1-z*0.002;G.drawImage(shade(sled),-31*sc,-56*sc,62*sc,100*sc);G.restore();}
  if(S&&S.boostT>0&&!red()){G.globalCompositeOperation="lighter";G.globalAlpha=0.6;var gc=atlas.t.f_cyan;G.drawImage(atlas.img,gc[0],gc[1],gc[2],gc[3],x-72,y-z-52,144,112);G.globalCompositeOperation="source-over";G.globalAlpha=1;}
  var stun=S&&S.stun>0;
  if(stun){var st=clamp(1-S.stun/A.CFG.crashStun,0,1),dir=L0.crashDir||1,R=red();
    // splat, head over heels, a plop, then a hop back on
    var a1=clamp(st/0.10,0,1),a2=clamp((st-0.10)/0.36,0,1),a3=clamp((st-0.82)/0.18,0,1),out=st<0.46?Math.sin(Math.PI*0.5*clamp(st/0.40,0,1)):1-smooth(a3);
    var sx=1,sy=1,hop=0,rot=0,ox=clamp(x-dir*34*out,58,W-58)-x;L0.daze=0.75;
    if(st<0.10){sx=1.46-0.1*a1;sy=0.48+0.1*a1;}
    else if(st<0.46){hop=Math.sin(Math.PI*a2)*74;rot=R?0:-dir*(TAU+1.5)*a2;sx=0.94;sy=1.08;}
    else if(st<0.82){var fl=(st-0.46)/0.36,sp1=Math.exp(-fl*6)*Math.cos(fl*17);rot=R?0:-dir*1.5;sx=1-0.24*sp1;sy=1+0.16*sp1;hop=-20;}   // flat on his face
    else{rot=R?0:-dir*1.5*(1-smooth(a3*1.5));hop=Math.sin(Math.PI*a3)*30-20*(1-a3);sx=1-0.08*Math.sin(a3*9);sy=2-sx;}
    drawSled(sled,clamp(x+dir*66*out,40,W-40),y+8*out,R?0:dir*(TAU*smooth(clamp(st/0.5,0,1))+0.9*out),0.5,0);
    blob(x+ox,y+4,70,0.5);
    if(rot){G.save();G.translate(x+ox,y-36-hop);G.rotate(rot);drawRider(rider,0,38,0,0,sx,sy,0);G.restore();}else drawRider(rider,x+ox,y-6-hop,0,0,sx,sy,0);
    if(!R&&st>0.4)dazed(x+ox,y+(st<0.82?26:0));
    return;}
  var flinch=L0.flinch||0;x+=flinch*Math.sin(T*50)*1.5;
  if(S&&S.over&&L0.gob){sq=-0.42*smooth((L0.overT-0.04)/0.045);x=lerp(x,v.X(L0.gx,1),0.6);L0.hy=y-z;}  // pinned
  flut=red()?0:fast*0.9+(S&&S.airborne?0.8:0);G.save();
  if(roll){var cy=y-z-34;G.translate(x,cy);G.rotate(roll);G.translate(-x,-cy);}
  var ry=y-z+bob,spun=heli&&S&&S.airborne?0.80+0.20*Math.abs(Math.cos(sp)):1,seat=S&&S.airborne?0:1,air=S&&S.airborne?1+0.13*Math.abs(Math.cos(Math.PI*u))-0.10*Math.sin(Math.PI*u):1;
  if(L0.daze>0.42&&S&&S.stun<=0){var up1=smooth((0.75-L0.daze)/0.33);sq=lerp(-0.26,0,up1)+0.16*Math.sin(up1*Math.PI);}   // gets his feet under him
  drawSled(sled,x,ry,yaw,flat*(1+sq*0.2),lean*0.5);
  G.globalAlpha=0.42;G.fillStyle="#1c1a06";G.beginPath();G.ellipse(x+lean*4,ry-4,25,8,0,0,TAU);G.fill();G.globalAlpha=1;
  drawRider(rider,x+lean*5,ry+3+(tuck?4:0),lean*0.32,lean*0.10,(1-sq*0.55)*(tuck?1.12:1)*spun*(1+0.05*seat),(1+sq)*(tuck?0.80:1)*air*(1-0.07*seat),(L0.whip-lean)*0.9);flut=0;drawSled(sled,x,ry,yaw,flat*(1+sq*0.2),lean*0.5,1);
  G.restore();
  if(L0.daze>0&&!stun&&!red())dazed(x,y-z);
  if(S&&S.shield>0){var r=46+Math.sin(T*4)*1.6;G.globalAlpha=0.9;var t=atlas.t.f_ring;G.drawImage(atlas.img,t[0],t[1],t[2],t[3],x-r*1.25,y-z-32-r*1.25,r*2.5,r*2.5);G.globalAlpha=0.16;G.fillStyle="#fff0a0";G.beginPath();G.arc(x,y-z-32,r*0.95,0,TAU);G.fill();G.globalAlpha=1;}
  if(S&&S.flashT>0){G.globalCompositeOperation="lighter";G.globalAlpha=clamp(S.flashT*2,0,0.8);var t2=atlas.t.f_glow;G.drawImage(atlas.img,t2[0],t2[1],t2[2],t2[3],x-90,y-z-120,180,180);G.globalAlpha=1;G.globalCompositeOperation="source-over";}
}
function airH(S){return 58+S.airDur*92;}
/* a flat painted sled laid on the slope: turned on the ground first, then squashed by the view, so a carve reads as a turn */
function drawSled(im,x,y,yaw,flat,lean,lip){if(!im)return;var L=108,w=clamp(L*im.width/im.height,50,70);var c=Math.cos(yaw),s=Math.sin(yaw);
  for(var i=lip?1:0;i<2;i++){G.save();if(lip){G.beginPath();G.moveTo(x-60,y+7);G.quadraticCurveTo(x,y+13,x+60,y+7);G.lineTo(x+60,y+70);G.lineTo(x-60,y+70);G.closePath();G.clip();}G.translate(x,y+(i?0:5.5));G.rotate(lean*0.35);G.transform(1,0,0,flat,0,0);G.transform(c,s,-s,c,0,0);if(!i){G.globalAlpha=0.9;G.filter="none";}
    if(!i){G.drawImage(shade(im),-w/2,-L*0.56,w,L);}else G.drawImage(im,-w/2,-L*0.56,w,L);G.restore();}G.globalAlpha=1;}
var shades=[],flut=0;   // flut: how hard the wind plucks at whatever is on top of the rider's head
function shade(im){for(var i=0;i<shades.length;i++)if(shades[i].im===im)return shades[i].c;var c=K.mk(im.width/2,im.height/2),g=c.getContext("2d");g.drawImage(im,0,0,c.width,c.height);g.globalCompositeOperation="source-atop";g.fillStyle="rgba(28,20,10,.72)";g.fillRect(0,0,c.width,c.height);if(shades.length>8)shades.shift();shades.push({im:im,c:c});return c;}
function dazed(x,y){var k=clamp(L0.daze*3,0,1);for(var i=0;i<5;i++){var a=T*7+i*TAU/5,b=Math.sin(a);atlas.draw(G,v,"f_star",x+Math.cos(a)*32,y-92+b*9,(15+b*4)*k,{rot:a});}}
/* the painted rider bends: ten bands, each leaning a little further than the one below, so the head trails the body */
function drawRider(im,x,y,rot,skew,sx,sy,bend){if(!im)return;var h=99,w=h*im.width/im.height;if(w>100){h*=100/w;w=100;}
  G.save();G.translate(x,y);G.rotate(rot);G.transform(1,0,-skew,1,0,0);G.scale(sx,sy);bend=bend||0;
  if(Math.abs(bend)<0.012&&!flut){G.drawImage(im,-w/2,-h,w,h);G.restore();return;}
  var n=10,bh=im.height/n;for(var i=0;i<n;i++){var t=(n-i-0.5)/n,o=bend*t*t*h*0.42+(t>0.55?Math.sin(T*41+i*1.3)*flut*(t-0.5)*7:0);G.save();G.transform(1,0,-bend*t*0.84,1,o+bend*t*0.84*(-t*h),0);G.drawImage(im,0,i*bh,im.width,bh+(i<n-1?1.2:0),-w/2,-h+i*h/n,w,h/n+(i<n-1?0.6:0));G.restore();}
  G.restore();}

/* ---- the Gnome ---- */
function gnomeWake(o){ // the hedge shakes, eyes light up, then he comes through it
  var S=o.a,s=v.s(o.y),z=o.y-v.pos,u=clamp(1-z/560,0,1.4),hw=A.halfW(),sd=L0.wakeSide,x0=sd*(hw+30),R=red(),pre=0.30;
  if(u<pre){var hx=v.X(x0-sd*18,s)+(R?0:Math.sin(T*60)*2.5),hy=v.Y(o.y,s,hx)-44*s,k=clamp(u/0.12,0,1),t=atlas.t.f_red_g,e=30*s*(1+0.2*Math.sin(T*30));G.globalCompositeOperation="lighter";G.globalAlpha=k;for(var q=-1;q<2;q+=2)for(var n=0;n<2;n++)G.drawImage(atlas.img,t[0],t[1],t[2],t[3],hx+q*13*s-e/2,hy-e/2,e,e);G.globalAlpha=1;G.globalCompositeOperation="source-over";G.fillStyle="#fff2b0";for(q=-1;q<2;q+=2){G.beginPath();G.ellipse(hx+q*13*s,hy,5*s,3.4*s,q*0.4,0,TAU);G.fill();}
    if(!R&&Math.random()<0.35)puff(S,S.biomeIdx===3?"f_clod":"f_leaf",x0-sd*rnd(10,40),o.y-6,rnd(20,70),{vx:-sd*rnd(20,90),vy:S.vy*0.1,vh:rnd(30,130),life:0.7,sz:rnd(16,26),fl:1});return;}
  if(!L0.burst){L0.burst=1;L0.shake=Math.max(L0.shake,0.5);L0.flinch=1;L0.leanV+=-sd*7;if(!R)for(var i=0;i<34;i++)puff(S,pick(S.biomeIdx===3?["f_brown","f_clod","f_puff","f_ember"]:["f_leaf","f_leaf","f_brown","f_puff"]),x0-sd*rnd(0,50),o.y-10,rnd(10,110),{vx:-sd*rnd(40,330),vy:rnd(-60,160),vh:rnd(60,330),life:rnd(0.6,1.2),sz:rnd(22,40),fl:1,g:300});}
  var e1=smooth((u-pre)/0.62),x1=S.x+sd*84,wx=lerp(x0,x1,e1),lp=clamp((u-pre)/0.34,0,1),leap=Math.sin(Math.PI*lp),near=u>0.62,w=(140+64*(1-e1))*s,ph=T*5.2,fr=ph-Math.floor(ph),up=lp<1?0:Math.sin(Math.PI*fr),st=Math.floor(ph)%2?1:-1,x=v.X(wx+st*4*up,s),y=v.Y(o.y,s,x);
  blob(x,y,w*(0.95-0.35*leap-0.2*up),0.66);
  if(!R&&lp>=1&&L0.stepN!==Math.floor(ph)){L0.stepN=Math.floor(ph);L0.shake=Math.max(L0.shake,0.10+0.18*clamp(s-0.4,0,1));for(i=0;i<5;i++)puff(S,"f_puff",wx+st*14+rnd(-12,12),o.y-6,2,{vx:st*rnd(20,90),vy:rnd(-10,50),vh:rnd(10,40),g:30,life:0.42,sz:20,grow:44,a:0.65,vr:0.4});}
  if(lp<1)atlas.draw(G,v,"gnome",x,y-leap*74*s,w*0.94,{flip:sd<0,rot:-sd*(0.34*(1-lp)-0.10),sx:1-0.12*leap,sy:1+0.18*leap});
  else runFront(near?"gnome_angry":"gnome",x,y-up*25*s,w*(near?1.08:0.94),st,up,fr);}
/* two painted poses make a run: the legs swap sides every step, the body rocks over the planted foot */
function runFront(n,x,y,w,st,up,fr){var r=atlas.t[n],h=w*r[3]/r[2],cut=n==="gnome"?0.70:0.83,cx=n==="gnome"?0.48:0.52,sq=fr<0.18?(1-fr/0.18)*0.10:0,im=atlas.img,cy=Math.round(r[3]*cut);
  G.save();G.translate(x,y);G.scale(1+sq,1-sq);
  G.save();G.scale(st,1+0.05*up);G.drawImage(im,r[0],r[1]+cy,r[2],r[3]-cy,(st>0?-cx:-cx)*w+(st>0?0:0),-h*r[5]+h*cut,w,h*(1-cut));G.restore();
  G.translate(0,-h*(r[5]-cut));G.rotate(st*0.12*(0.4+up));G.scale(1,1+0.05*up);G.drawImage(im,r[0],r[1],r[2],cy+2,-cx*w,-h*cut,w,h*(cut)+2*h/r[3]);G.restore();}
function gnomeChase(o){ // galloping at the sled's heel: his back, his boots, his hands
  var S=o.a,gap=S.gnomeGap,s=v.s(o.y),near=clamp(1-gap/215,0,1),f=T*(2.1+0.9*near),ph=f-Math.floor(f),st=Math.floor(f)%2?1:-1,li=S.biomeIdx,big=1+0.42*near,sd=L0.gs;
  var up=Math.sin(Math.PI*ph),sqh=ph<0.16?1-ph/0.16:0,x=v.X(L0.gx,s)+(sd*84*near+st*6*up)*s,gy=v.Y(o.y,s),y=gy-up*15*s,w=70*s*big,cr=1-0.10*near,h=w*1.76*cr,lean=-sd*0.20*near;
  if(!red()&&ph<0.12&&L0.stepN!==Math.floor(f)){L0.stepN=Math.floor(f);L0.shake=Math.max(L0.shake,0.10+0.24*near);for(var i=0;i<5;i++)puff(S,"f_puff",L0.gx+sd*84*near+st*16+rnd(-10,10),o.y-14,3,{vx:st*rnd(10,70),vy:S.vy*0.40,vh:rnd(6,26),g:20,life:0.4,sz:18,grow:40,a:0.6,vr:0.4});}
  blob(x,gy+3,w*1.7*(1-0.2*up),0.80);
  for(i=-1;i<2;i+=2){var inn=i===-sd,sw=i===st?up:-up*0.35,rch=inn?near:0,sx0=x+i*w*0.17+Math.sin(lean)*h*0.34,sy0=y-h*0.33;   // the near hand stretches for the sled, the far one pumps
    spr("g_arm",sx0,sy0,w*0.56,li,{rot:i*(0.62-0.10*rch-0.26*sw)+lean*0.5,flip:i<0,sy:0.90+0.46*rch*Math.pow(Math.max(0,Math.sin(T*7)),3)+0.16*sw});}
  runBack(x,gy,y,w,cr,lean+st*0.09*up,st,up,sqh,li);}
function runBack(x,gy,y,w,cr,rot,st,up,sqh,li){var t=li>0?lit("g_back",li):null,r=atlas.t.g_back,im=t?t.c:atlas.img,ox=t?0:r[0],oy=t?0:r[1],h=w*r[3]/r[2]*cr,c0=0.835,yc=Math.round(r[3]*c0);
  for(var i=-1;i<2;i+=2){var lift=i===st?0:up*0.13*h,hw2=Math.round(r[2]/2);G.save();G.translate(x+i*w*0.02,(i===st?gy:y)-lift);G.scale(1+(i===st?0.10*sqh:0),1);G.drawImage(im,ox+(i<0?0:hw2),oy+yc-8,hw2,r[3]-yc+8,i<0?-w/2:0,-h*(1-c0)-8*h/r[3],w/2,h*(1-c0)+8*h/r[3]);G.restore();}
  G.save();G.translate(x,y-h*0.13);G.rotate(rot);G.transform(1,0,st*0.10*up,1,0,0);G.scale(1-0.05*up+0.13*sqh,1+0.08*up-0.15*sqh);G.drawImage(im,ox,oy,r[2],yc+6,-w/2,-h*(c0-0.02),w,h*c0+6*h/r[3]);G.restore();}
function mirrorD(S){ // a dewdrop hangs from a leaf: look back without looking back
  var k=L0.mirror;if(k<=0.01)return;var e=k<1?1-Math.pow(1-k,3)*Math.cos(k*9):1,r=(wide?31:40),cx=W/2,cy=A.safeTop()+(wide?40:62)-(1-e)*150,gap=S.gnomeGap,near=clamp(1-gap/A.CFG.gnomeGapStart,0,1),j=near>0.6&&!red()?(near-0.6)*7:0;cx+=Math.sin(T*47)*j;cy+=Math.cos(T*39)*j;
  G.save();G.strokeStyle="#4d7a2a";G.lineWidth=3;G.beginPath();G.moveTo(W/2-6,-10);G.quadraticCurveTo(W/2+8,cy-r-26,cx,cy-r-4);G.stroke();
  G.beginPath();G.arc(cx,cy,r,0,TAU);G.fillStyle="#1c2f1c";G.fill();G.save();G.clip();
  var L=lands[S.biomeIdx];if(L.sky){var ih=L.sky.height,iw=L.sky.width;G.drawImage(L.sky,0,ih*0.34,iw,iw*0.86,cx-r*1.15,cy-r*1.2,r*2.3,r*2);}
  G.fillStyle="rgba(255,240,190,.30)";G.fillRect(cx-r,cy-r,r*2,r*2);G.fillStyle=["#7da03c","#5f7a34","#6d4a90","#a8683a","#2c7a68"][S.biomeIdx];G.beginPath();G.moveTo(cx-r*0.18,cy+r*0.1);G.lineTo(cx+r*0.18,cy+r*0.1);G.lineTo(cx+r*1.1,cy+r*1.1);G.lineTo(cx-r*1.1,cy+r*1.1);G.fill();
  var gs=0.92+0.95*near*near,run=T*11,bx=cx+Math.sin(run*0.5)*r*0.10,by=cy+r*(0.80+0.62*near)-Math.abs(Math.sin(run))*r*0.10;
  if(L0.escT>=0&&L0.escT<1.4){var q=L0.escT/1.4;gs*=1-q*0.7;by-=q*8;G.globalAlpha=1-q*0.4;}
  atlas.draw(G,v,near>0.55?"gnome_angry":"gnome",bx,by,r*1.15*gs,{rot:Math.sin(run)*0.10,sy:1+0.05*Math.sin(run*2)});G.globalAlpha=1;
  if(near>0.45){G.fillStyle="rgba(200,30,10,"+(0.34*(near-0.45)*(1+0.5*Math.sin(T*9)))+")";G.fillRect(cx-r,cy-r,r*2,r*2);}
  G.restore();
  var g=G.createRadialGradient(cx-r*0.3,cy-r*0.4,r*0.3,cx,cy,r);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(0.78,"rgba(220,245,255,.05)");g.addColorStop(1,"rgba(200,238,255,.75)");G.fillStyle=g;G.beginPath();G.arc(cx,cy,r,0,TAU);G.fill();
  G.lineWidth=2.5;G.strokeStyle=near>0.6?"rgba(255,170,140,.95)":"rgba(240,252,255,.95)";G.stroke();
  G.fillStyle="rgba(255,255,255,.85)";G.beginPath();G.ellipse(cx-r*0.46,cy-r*0.5,r*0.2,r*0.1,-0.7,0,TAU);G.fill();
  atlas.draw(G,v,"f_leaf",cx-9,cy-r-1,26,{rot:-1.0});atlas.draw(G,v,"f_leaf",cx+10,cy-r-2,24,{rot:1.15});G.restore();}
function gobble(){ // two hands clamp down, a held breath, a yank toward you, then his face with you in his fist
  var t=L0.overT,S=L0.run,li=S.biomeIdx,hx=lerp(v.X(S.x,1),v.X(L0.gx,1),0.6),hy=L0.hy||v.Y(v.pos,1),a=smooth(t/0.09),yk=clamp((t-0.17)/0.21,0,1),rd=heroPic("rider_"+A.P().equip.rider,li);yk*=yk;
  if(t<0.40){var px=lerp(hx,W/2,yk),py=lerp(hy,H*1.46,yk),k=1+1.3*yk,sq=Math.sin(t*70);
    G.fillStyle="rgba(24,8,4,"+(0.30*a)+")";G.fillRect(0,0,W,H);
    if(t>0.085){flut=2.4;G.save();G.translate(px,py-20*k);G.scale(k,k);drawRider(rd,0,0,sq*0.12,0,1.06,1.0,sq*0.3);G.restore();flut=0;}
    for(var i=-1;i<2;i+=2){ // wrists run off the bottom of the picture; the fingers close over the rider
      var ex=px+i*lerp(150,34,a)*k,ey=py+(lerp(190,-14,a)+(a>=1?sq*2:0))*k,bx=W/2+i*W*0.62,by=H*1.12+(ey-hy)*0.6,an=Math.atan2(ex-bx,by-ey),wd=92*k;sleeve(ex,ey,bx,by,wd,i<0);
      atlas.draw(G,v,"g_hand",ex,ey,wd,{rot:an+(-i)*0.30*a,flip:i<0});}}
  if(t<0.24)return;
  var u=clamp((t-0.24)/0.32,0,1),e=smooth(u),w=lerp(W*0.5,W*(wide?0.62:1.16),e),y=lerp(H*1.35,H*0.5+w*0.72,Math.min(1,e*1.12)),R=red(),ro=R?0:Math.exp(-Math.max(0,t-0.55)*1.5)*Math.sin(t*34),x=W/2+Math.sin(T*60)*4*u*(R?0:Math.exp(-Math.max(0,t-0.6)*2)),h=w*395/303;
  G.fillStyle="rgba(24,8,4,"+(0.62*e)+")";G.fillRect(0,0,W,H);
  G.save();G.translate(x,y);G.rotate(Math.sin(u*9)*0.09*(1-u)+ro*0.012);G.scale(1-ro*0.012,1+0.14*Math.sin(u*Math.PI)+ro*0.022);
  atlasAt("gnome_angry",-w/2,-h*0.98,w,h);   // his face, then you, then his fingers round you
  flut=R?0:3;G.save();G.translate(w*GH[4],h*(GH[5]-0.98));G.scale(w/300,w/300);drawRider(rd,0,0,-0.20+(R?0:Math.sin(T*19)*0.13),0,1,1,R?0:Math.sin(T*23)*0.4);G.restore();flut=0;
  G.save();G.beginPath();G.rect(-w/2+w*GH[0],h*(GH[1]+GH[3]*0.32-0.98),w*GH[2],h*GH[3]*0.68);G.clip();atlasAt("g_hand",-w/2+w*GH[0],h*(GH[1]-0.98),w*GH[2],h*GH[3]);G.restore();G.restore();}
function atlasAt(n,x,y,w,h){var r=atlas.t[n];G.drawImage(atlas.img,r[0],r[1],r[2],r[3],x,y,w,h);}
var GH=[184/303,164/395,124/303,128/395,0.29,0.60];   // where the hand cut sits inside the angry picture, and where you stand in it
function sleeve(x0,y0,x1,y1,w,fl){var dx=x1-x0,dy=y1-y0,l=Math.sqrt(dx*dx+dy*dy)||1,r=atlas.t.g_sleeve,ww=w*1.75,h=Math.max(l,ww*r[3]/r[2]);   // the painted sleeve, cuff at the wrist, running down out of the picture
  G.save();G.translate(x0,y0);G.rotate(Math.atan2(dy,dx)-Math.PI/2);if(fl)G.scale(-1,1);G.drawImage(atlas.img,r[0],r[1],r[2],r[3],-ww/2,-ww*0.10,ww,h);G.restore();}

/* ---- petals in the air ---- */
function ambient(dt,li,sp){var a=L0.ambient,f=FLORA[li],n=red()?0:Math.round((wide?28:17)*Q);
  while(a.length<n)a.push({x:rnd(-1,1),y:Math.random(),z:rnd(0.25,1),p:Math.random()*TAU,n:pick(f.pet)});if(a.length>n)a.length=n;
  G.save();for(var i=0;i<a.length;i++){var p=a[i];p.y+=dt*(0.05+0.0011*sp*p.z);p.x+=dt*(0.03*Math.sin(T+p.p)+p.x*0.0016*sp*p.z);p.p+=dt*2;if(p.y>1.05||Math.abs(p.x)>1.4){p.y=rnd(-0.05,0.25);p.x=rnd(-1,1);p.z=rnd(0.25,1);p.n=pick(f.pet);}
    var x=W/2+p.x*W*0.6,y=v.brow*0.35+p.y*(H-v.brow*0.35),w=(f.air==="petal"||f.air==="leaf"?7+11*p.z:5+9*p.z);
    if(f.air==="petal"||f.air==="leaf"||f.air==="dust"){atlas.draw(G,v,p.n,x,y,w*(f.air==="dust"?0.6:1),{rot:p.p,sy:0.35+0.65*Math.abs(Math.sin(p.p*0.7)),alpha:0.9});}
    else{G.globalCompositeOperation="lighter";var t=atlas.t[f.air==="spore"?(i%3?"f_glow":"f_red_g"):(i%3?"f_glow":"f_cyan")],b=0.35+0.65*Math.abs(Math.sin(p.p*0.8+i));G.globalAlpha=b;var ww=w*2.2;G.drawImage(atlas.img,t[0],t[1],t[2],t[3],x-ww/2,y-ww/2,ww,ww);G.globalAlpha=1;G.globalCompositeOperation="source-over";}}
  if(theme&&theme.rain&&!red()){G.strokeStyle="rgba(214,232,246,.5)";G.lineWidth=1.3;G.beginPath();for(i=0;i<70*Q;i++){var rx=hash(i,1)*W*1.2-W*0.1,ry=((hash(i,2)+T*(1.5+hash(i,3)*0.6))%1)*H;G.moveTo(rx,ry);G.lineTo(rx-5,ry+22);}G.stroke();}
  G.restore();}
function particle(p){var s=v.s(p.y),z=p.y-v.pos;if(s>2.4||z>900)return;var x=v.X(p.x,s),y=v.Y(p.y,s)-p.h*s,w=(p.sz+p.grow*(p.max-p.life))*s,al=clamp(p.life/p.max*1.8,0,1)*p.a;if(x<-60||x>W+60||y>H+60)return;
  var gl=p.k==="f_ember"||p.k==="f_glow"||p.k==="f_cyan"||p.k==="f_ring";if(gl)G.globalCompositeOperation="lighter";
  atlas.draw(G,v,p.k,x,y,w,{rot:p.rot,sy:p.fl?0.4+0.6*Math.abs(Math.sin(p.rot*1.3)):1,alpha:al});if(gl)G.globalCompositeOperation="source-over";}
function nearParts(S,pos){if(S)for(var i=0;i<S.part.length;i++)if(S.part[i].y>=pos-30&&S.part[i].y<=pos+9)particle(S.part[i]);}
function partD(o){particle(o.a);}
function stepParts(S,dt){for(var i=S.part.length-1;i>=0;i--){var p=S.part[i];p.life-=dt;if(p.life<=0){S.part.splice(i,1);continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;p.h+=p.vh*dt;p.vh-=p.g*dt;if(p.h<1){p.h=1;p.vh*=-0.3;p.vx*=0.7;p.vy*=0.86;}var d=Math.exp(-dt*1.3);p.vx*=d;p.rot+=p.vr*dt;}}
/* the spray behind a moving sled. The run calls it once a step while the sled is on the grass */
function spray(S,hard,dt){if(red())return;L0.kickAcc+=dt*(hard?40:13)*Q;var tid=A.P().equip.trail,tl=TRAILS[tid]||TRAILS.dew,f=lands[S.biomeIdx].f;
  while(L0.kickAcc>1){L0.kickAcc-=1;var side=S.vx>0?-1:1,own=Math.random()<(tid==="dew"?0.34:0.6);
    puff(S,own?pick(tl):pick(f.kick),S.x+rnd(-13,13),S.depth-rnd(16,34),rnd(2,6),{vx:(hard?side*rnd(20,130):rnd(-34,34))-S.vx*0.1,vy:S.vy*(own?rnd(0.62,0.84):rnd(0.45,0.75)),vh:rnd(20,hard?120:56),life:rnd(0.5,0.95),sz:own?rnd(8,12):rnd(7,11),fl:own&&tid==="petals"||!own?1:0,g:own?130:300,a:0.95});}
  if(hard&&Math.random()<0.4)puff(S,"f_puff",S.x,S.depth-14,4,{vx:(S.vx>0?-1:1)*rnd(20,70),vy:S.vy*0.55,vh:24,g:10,life:0.42,sz:16,grow:46,vr:0.5,a:0.5});}

function speedLines(S){if(red())return;var k=clamp((S.boostT>0?0.9:0)+(S.tuck&&!S.airborne?0.45:0)+clamp((L0.speed-330)/300,0,0.4),0,1);L0.fov=lerp(L0.fov,k,0.08);if(L0.fov<0.05)return;
  for(var i=0;i<16;i++){var sd=i%2?1:-1,h=hash(i,Math.floor(T*2.4+hash(i,9)*7)),u=(T*2.4+hash(i,9)*7)%1,x=W/2+sd*W*(0.20+0.36*h)*(0.5+u*0.9),y=lerp(v.brow,H,u*u),a=Math.atan2(x-(W/2+v.vx),y-v.hz);atlas.draw(G,v,"f_streak",x,y,10*(0.4+u),{rot:-a,alpha:L0.fov*0.5*Math.sin(Math.PI*u),sy:0.5+u});}}

function floats(S){G.textAlign="center";G.textBaseline="middle";var stack=0;
  for(var i=S.floats.length-1;i>=0;i--){var f=S.floats[i],u=1-f.life/f.max,s=u<0.14?lerp(0.4,1.18,u/0.14):u<0.24?lerp(1.18,1,(u-0.14)/0.1):1,al=clamp((1-u)*3,0,1),small=!f.big&&f.text.length<4,x,y;if(small)continue;     // petals count up in the corner; a "+1" for each would bury the sled
    if(small){x=v.X(f.x,1)+(hash(i,3)-0.5)*20;y=v.py-64-u*46;}else{x=W/2;y=v.brow-(wide?26:44)-u*(red()?4:14)-stack*34;stack++;}
    var px=f.big?(wide?27:34):small?16:21;G.save();G.translate(x,y);G.scale(s,s);G.globalAlpha=al;G.font=(small?"800 "+px+"px 'Hanken Grotesk',sans-serif":"italic "+px+"px 'Instrument Serif',serif");
    var tw=small?0:G.measureText(f.text).width;if(tw>W*0.92){var k=W*0.92/tw;G.scale(k,k);}
    G.lineJoin="round";G.lineWidth=px*0.26;G.strokeStyle="rgba(26,44,16,.88)";G.strokeText(f.text,0,0);G.fillStyle=f.color==="#c4ec7c"?"#eaffb0":f.color;G.fillText(f.text,0,0);G.restore();}
  G.globalAlpha=1;}

var MENU=0;
function render(S,dt){
  T+=dt;if(T>5000)T-=4000;if(!atlas){G.fillStyle="#8fc3e8";G.fillRect(0,0,W,H);return;}
  var rn=red(),hw=A.halfW(),live=S&&S.running&&!S.paused&&!S.over;if(!live&&S&&S.paused)dt=0;
  if(S&&L0.run!==S){var keep=L0.ambient;resetActing();L0.run=S;L0.ambient=keep;L0.lastDepth=S.depth;setTheme(A.P().equip.sky);}
  if(!S){L0.run=null;MENU+=dt*(rn?0:16);setTheme(A.P().equip.sky);}
  var pos=S?S.depth:MENU,li=landIdx(pos),nl=A.BIOMES[li+1],nx=nl?smooth((pos-(nl.from-300))/240):0;
  // springs
  if(S&&dt>0){var sp=(S.depth-L0.lastDepth)/dt;L0.lastDepth=S.depth;L0.speed=lerp(L0.speed,live?sp:0,Math.min(1,dt*8));
    spring(L0,"lean","leanV",clamp(S.head/3,-1,1),240,21,dt);spring(L0,"whip","whipV",L0.lean+Math.sin(T*13)*0.045*clamp(L0.speed/260,0,1.3),150,10,dt);L0.flinch=Math.max(0,(L0.flinch||0)-dt*1.6);spring(L0,"squash","sqV",0,330,17,dt);L0.squash=clamp(L0.squash,-0.42,0.36);
    if(S.airborne){if(S.trickCount>L0.tricks){L0.tricks=S.trickCount;L0.kind=(L0.kind||0)+1;L0.spin=(Math.random()<0.5?1:-1)*TAU;}L0.spin*=Math.exp(-dt*9.5);if(Math.abs(L0.spin)<0.03)L0.spin=0;}else L0.spin=0;
    L0.shake*=Math.exp(-dt*7);if(S.stun<=0&&L0.daze>0){L0.daze-=dt;L0.leanV+=Math.sin(T*15)*L0.daze*150*dt;}
    var la=0,ln=0;for(var i=0;i<S.laneHist.length;i++){var h=S.laneHist[i];if(h.y0>pos+200&&h.y0<pos+560){la+=h.c;ln++;}}la=ln?la/ln:0;
    v.vx=lerp(v.vx,clamp(-S.x*0.42+la*0.22,-W*0.24,W*0.24),Math.min(1,dt*3.2));
    var tr=L0.trail,last=tr[tr.length-1];if(!last||S.depth-last.y>4||S.depth<last.y){L0.tx=last?lerp(L0.tx,S.x,0.4):S.x;tr.push({x:L0.tx,k:S.airborne||S.stun>0?0:1,y:S.depth,air:S.airborne||S.stun>0,b:0});if(tr.length>70)tr.shift();}
    if(S.gnomeActive){L0.mirror=Math.min(1,L0.mirror+(L0.wakeT>=0&&L0.wakeY>v.pos-100?0:dt*1.7));if(L0.wakeT>=0)L0.wakeT+=dt;L0.gx=lerp(L0.gx,S.x,Math.min(1,dt*3.4));if(L0.gs==null)L0.gs=S.x>0?-1:1;L0.gsT=S.x>40?-1:S.x<-40?1:(L0.gsT||L0.gs);L0.gs=lerp(L0.gs,L0.gsT,Math.min(1,dt*3));}
    if(L0.escT>=0)L0.escT+=dt;}
  if(S&&S.over&&L0.overT>=0)L0.overT+=dt;
  if(!S)v.vx=lerp(v.vx,Math.sin(T*0.12)*W*0.04,0.05);
  // camera
  var kick=S?clamp((S.boostT>0?0.5:0)+(S.tuck&&!S.airborne?0.35:0)+(L0.speed-180)/900,0,1):0;v.D=lerp(v.D,360-(rn?0:110*kick),0.06);
  frameCam(S?Math.min(1,(dt||0.016)*4.5):1);v.pos=pos;v.camh=lerp(v.camh,v.roll(pos),dt>0?Math.min(1,dt*7):0);if(Math.abs(v.camh-v.roll(pos))>14)v.camh=v.roll(pos);
  var zu=S&&S.airborne?Math.sin(Math.PI*clamp(S.airT/S.airDur,0,1))*airH(S):0;v.lift=lerp(v.lift,rn?0:zu*0.42,Math.min(1,dt*9));
  var sh=rn?0:L0.shake;v.sx=Math.sin(T*71)*9*sh;v.sy=Math.cos(T*57)*7*sh;
  G.setTransform(DPR,0,0,DPR,0,0);G.globalAlpha=1;G.globalCompositeOperation="source-over";
  if(GR&&!GR.lost)G.clearRect(0,0,W,H);
  var pf=S?pathAt(S):pathAtMenu;
  if(drawSky(pos))drawLand(S,pos,pf,li,nx);
  // gather
  HERE=li;items.length=0;ni=0;var far=v.far,zf=S?Math.min(960,S.genY-pos-20):960,y0,k,n,q,F,x;
  for(var li2=0;li2<5;li2++){F=FLORA[li2];var lo=A.BIOMES[li2].from,hi=A.BIOMES[li2+1]?A.BIOMES[li2+1].from:1e9,SA=F.hs;if(lo>pos+far||hi<pos-190)continue;
    for(k=Math.floor(Math.max(pos-190,lo)/SA);k*SA<Math.min(pos+far,hi);k++){y0=k*SA;for(q=-1;q<2;q+=2){n=F.hedge[(hash(k,q+5)*F.hedge.length)|0];var ww=F.hw*(0.9+hash(k,q+3)*0.26);add(y0+hash(k,q)*18,verge,q*(hw+ww*0.40+hash(k,q+9)*10),ww,n,0);}}}
  for(k=Math.floor((pos+30)/92);k*92<pos+far;k++){y0=k*92;F=FLORA[landIdx(y0)];for(q=-1;q<2;q+=2){n=F.hedge[(hash(k,q+25)*F.hedge.length)|0];add(y0+hash(k,q+20)*40,verge,q*(hw+F.hw+12+hash(k,q+29)*40),F.hw*1.55,n,16);}}
  for(k=Math.floor((pos+60)/150);k*150<pos+far;k++){y0=k*150;F=FLORA[landIdx(y0)];for(q=-1;q<2;q+=2){if(hash(k,q+40)<0.2)continue;n=F.tall[hash(k,q+45)<0.62?0:1];add(y0+hash(k,q+41)*90,verge,q*(hw+150+hash(k,q+42)*150),(n.indexOf("tall")===0?250:n==="obs_bigshroom"?230:200)*(0.85+hash(k,q+44)*0.4),n,22);}}
  var CE=Q>0.8?46:64;for(k=Math.floor((pos-150)/CE);k*CE<pos+780;k++){var cols=Math.ceil(hw/62);for(q=-cols;q<=cols;q++){var r=hash(q,k+500);F=FLORA[landIdx(k*CE)];if(r>F.n)continue;x=(q+hash(q+9,k))*62;y0=(k+hash(q,k+7))*CE;if(Math.abs(x)>hw+10)continue;var p=pf(y0);if(p&&Math.abs(x-p.c)<p.w*0.36)continue;n=F.tuft[(hash(q+3,k+3)*F.tuft.length)|0];add(y0,tuftD,x,30+hash(q,k+2)*14,n,S);}}
  if(Q>0.6)for(k=Math.floor((pos-150)/34);k*34<pos+640;k++)for(q=-1;q<2;q+=2){if(hash(k,q+70)<0.22)continue;y0=k*34+hash(k,q+71)*20;var pe=pf(y0);if(!pe)continue;F=FLORA[landIdx(y0)];add(y0,tuftD,pe.c+q*pe.w*(0.40+hash(k,q+72)*0.09),22+hash(k,q+73)*20,F.tuft[(hash(k,q+74)*2)|0],S);}
  if(!rn)for(k=Math.floor((pos-240)/64);k*64<pos-10;k++)for(q=-1;q<2;q+=2){if(hash(k,q+60)<0.25)continue;y0=k*64;F=FLORA[landIdx(y0)];add(y0,tuftD,q*(W*0.375+hash(k,q+61)*34),58+hash(k,q+62)*26,F.tuft[(hash(k,q+63)*F.tuft.length)|0],null);}
  if(S){
    var rk=0;for(i=0;i<S.gt.length;i++)if(S.gt[i].y<pos+zf){var ah=S.gt[i].y>pos;add(S.gt[i].y,gateD,S.gt[i],zf,ah?rk:0.5,S);if(ah)rk++;}
    for(i=0;i<S.pk.length;i++)if(!S.pk[i].got&&S.pk[i].y<pos+zf)add(S.pk[i].y,pickD,S.pk[i],zf);
    for(i=0;i<S.obs.length;i++)if(S.obs[i].y<pos+zf&&!(S.obs[i].dead&&S.obs[i].type!=="ramp"))add(S.obs[i].y,obst,S.obs[i],zf);
    if(S.mc.len!==Infinity&&S.mc.len<pos+far)add(S.mc.len,finishD);
    if(L0.wakeT>=0&&L0.wakeY>pos-165&&S.gnomeActive)add(L0.wakeY,gnomeWake,S);
    if(S.gnomeActive&&S.gnomeGap<235&&!(L0.overT>=0&&L0.gob)&&!(L0.wakeT>=0&&L0.wakeY>pos-165))add(pos-S.gnomeGap*0.86-74,gnomeChase,S);
  }
  if(S)for(i=0;i<S.part.length;i++)if(S.part[i].y<pos-30||S.part[i].y>pos+9)add(S.part[i].y,partD,S.part[i]);
  items.sort(byFar);
  var done=0,h1=0,h2=0;for(i=0;i<items.length;i++){var it=items[i],zz=it.y-pos;
    if(!h1&&zz<600){h1=1;hazeBand(li,li+1,nx,v.brow-46,v.Y(pos+430,v.s(pos+430)),0.26);}
    if(!h2&&zz<330){h2=1;hazeBand(li,li+1,nx,v.brow-60,v.Y(pos+190,v.s(pos+190)),0.13);}
    if(!done&&zz<0){done=1;hero(S,!S);}
    if(done===1&&zz<-22){done=2;nearParts(S,pos);}
    it.f(it);}
  if(!done)hero(S,!S);if(done<2)nearParts(S,pos);
  if((li===0&&nx<1)&&!theme){G.globalCompositeOperation="lighter";G.globalAlpha=(0.55+0.09*Math.sin(T*0.7))*(1-nx);G.drawImage(sunRays(),-W*0.06,-H*0.06,W*1.25,H*0.80);G.globalAlpha=1;G.globalCompositeOperation="source-over";}
  ambient(dt,li,L0.speed||16);
  if(S){speedLines(S);
    if(S.gnomeActive&&!S.over){var near=1-clamp(S.gnomeGap/A.CFG.gnomeGapStart,0,1);if(near>0.45){G.globalAlpha=(near-0.45)*(0.62+0.2*Math.sin(T*8));G.drawImage(vignette(),0,0,W,H);G.globalAlpha=1;}mirrorD(S);}
    if(!S.over||!L0.gob)floats(S);
    if(S.over&&L0.gob)gobble();}
}
function byFar(a,b){return b.y-a.y;}

/* the phone decides how much detail it can carry */
var slow=0,fast=0;
function pace(ms){if(ms>24)slow++;else slow=Math.max(0,slow-0.5);if(slow>45){slow=0;if(Q>0.8){Q=0.7;return 2;}if(Q>0.6){Q=0.55;return 1.5;}}return 0;}

window.PPLook={hold:function(dt){if(L0.hold>0){L0.hold-=dt;return true;}return false;},init:init,resize:resize,render:render,on:on,spray:spray,stepParts:stepParts,pace:pace,lit:function(){return atlas;},state:function(){return L0;},view:v,ready:function(){return !!(atlas&&lands[0].sky);},heroPic:heroPic,need:need,trails:TRAILS,draw:function(g,n,x,y,w){if(!atlas)return false;var r=atlas.t[n];if(!r)return false;var h=w*r[3]/r[2];g.drawImage(atlasImg.im,r[0],r[1],r[2],r[3],x-w/2,y-h/2,w,h);return true;}};
})();
