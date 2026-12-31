/* alley.js: the alley itself. One canvas over the whole phone, both ways round: a wet brick alley under one buzzing lamp, a bin that
   tips out real junk, a dig where weight is felt in the finger, and the bug that puts itself together out of what was found.
   index.html keeps every rule about pay, odds, shifts and saves and hands them in through LB_ALLEY.boot(hooks). ES5, no libraries. */
(function(){
'use strict';
var ATLAS=/*ATLAS*/{"files":{"atlas":"assets/alley/atlas-c0c857ae.webp","up_lamp":"assets/alley/up-lamp-f6d2b763.webp","up_neon":"assets/alley/up-neon-b0e220be.webp","side_lamp":"assets/alley/side-lamp-b6794763.webp","side_neon":"assets/alley/side-neon-6a468c04.webp","lid_up":"assets/alley/lid-up-909a8334.webp","lid_side":"assets/alley/lid-side-7f578a86.webp","title":"assets/alley/title-4bfc7f7c.webp","atlas2":"assets/alley/atlas2-bde0a0de.webp","shelf_up":"assets/alley/shelf-up-297855bf.webp","shelf_side":"assets/alley/shelf-side-8cd86861.webp","close_up":"assets/alley/close-up-3ac7efd5.webp","close_side":"assets/alley/close-side-21df6052.webp","wall_up":"assets/alley/wall-up-438b810c.webp","wall_side":"assets/alley/wall-side-7904e5a8.webp","dump_up":"assets/alley/dump-up-5a810c03.webp","dump_side":"assets/alley/dump-side-04bde61d.webp","p_tag":"assets/alley/p-tag-79efb7e8.webp","p_tagside":"assets/alley/p-tagside-c866bf9a.webp","p_sign":"assets/alley/p-sign-6f9883b4.webp","p_strip":"assets/alley/p-strip-3f93cf23.webp","p_note1":"assets/alley/p-note1-bed51768.webp","p_note2":"assets/alley/p-note2-95a8cab6.webp","p_note3":"assets/alley/p-note3-9e10b774.webp","p_note4":"assets/alley/p-note4-d9e47f1c.webp","atlas3":"assets/alley/atlas3-a37ccdf4.webp","k_chute":"assets/alley/k-chute-e482d13e.webp","k_lid":"assets/alley/k-lid-ad2f57d9.webp","k_planks":"assets/alley/k-planks-22d2f2bf.webp"},"sp":{"u_trayv":["atlas",0,0,127,580],"boot":["atlas",131,0,220,290],"shade":["atlas",355,0,274,290],"clock":["atlas",633,0,244,290],"ball":["atlas",881,0,269,289],"carton":["atlas",1154,0,289,288],"can":["atlas",0,584,290,286],"sardine":["atlas",294,584,289,230],"b_marble":["atlas",587,584,225,230],"b_buttons":["atlas",816,584,228,230],"b_caps":["atlas",1048,584,210,230],"b_lens":["atlas",1262,584,230,228],"w_cap":["atlas",0,874,230,228],"h_knob":["atlas",234,874,230,219],"b_spool":["atlas",468,874,230,217],"b_thimble":["atlas",702,874,230,217],"h_crown":["atlas",936,874,230,214],"b_nut":["atlas",1170,874,230,212],"duck":["atlas",0,1106,290,206],"b_cork":["atlas",294,1106,230,203],"l_nail":["atlas",528,1106,48,200],"l_wire":["atlas",580,1106,77,200],"l_fork":["atlas",661,1106,82,200],"l_screw":["atlas",747,1106,75,200],"l_claw":["atlas",826,1106,111,200],"brick":["atlas",941,1106,290,192],"bottle":["atlas",1235,1106,288,190],"soda":["atlas",0,1316,289,176],"h_bulb":["atlas",293,1316,230,173],"u_tray":["atlas",527,1316,780,156],"b_cell":["atlas",1311,1316,230,155],"pan":["atlas",0,1496,289,154],"a_screw":["atlas",293,1496,97,150],"a_spring":["atlas",394,1496,85,150],"a_wire":["atlas",483,1496,98,150],"a_pin":["atlas",585,1496,74,150],"x_horn":["atlas",663,1496,45,150],"x_key":["atlas",712,1496,67,150],"x_tack":["atlas",783,1496,108,150],"e_ball":["atlas",895,1496,150,149],"e_pupil":["atlas",1049,1496,150,149],"e_brass":["atlas",1203,1496,150,149],"h_nib":["atlas",1357,1496,230,138],"spoon":["atlas",0,1654,290,132],"fork":["atlas",294,1654,288,130],"w_foil":["atlas",586,1654,230,126],"w_glass":["atlas",820,1654,230,110],"x_hook":["atlas",1054,1654,150,110],"w_spoon":["atlas",1208,1654,230,103],"w_leaf":["atlas",0,1790,230,103],"x_cork":["atlas",234,1790,110,97],"x_cap":["atlas",348,1790,150,94],"e_lid":["atlas",502,1790,150,91],"x_plier":["atlas",656,1790,150,73],"x_pin":["atlas",810,1790,150,52],"x_spring":["atlas",964,1790,150,50],"x_nail":["atlas",1118,1790,150,26],"n_tin":["atlas2",0,0,196,250],"h_thimh":["atlas2",200,0,221,230],"e_stalk":["atlas2",425,0,56,200],"h_plug":["atlas2",485,0,230,179],"l_wheel":["atlas2",719,0,170,164],"c_0":["atlas2",0,254,170,146],"c_1":["atlas2",174,254,164,146],"c_2":["atlas2",342,254,191,146],"c_3":["atlas2",537,254,176,146],"h_pegt":["atlas2",717,254,230,99],"n_bed":["atlas2",0,404,250,99],"h_pegb":["atlas2",254,404,230,75],"k_jar":["atlas3",0,0,146,210],"k_bin":["atlas3",150,0,220,199],"k_sleeve":["atlas3",374,0,188,190],"k_flyer":["atlas3",566,0,156,190],"k_tumbler":["atlas3",726,0,147,190],"k_pane":["atlas3",0,214,190,186],"k_post":["atlas3",194,214,149,150],"k_box":["atlas3",347,214,190,144],"k_bar":["atlas3",541,214,300,61]},"rad":{"can":[0.53,0.62,0.71,0.62,0.59,0.62,0.68,0.83,1.07,1.01,0.95,0.98,0.74,0.5,0.44,0.38,0.35,0.38,0.44,0.56,1.01,1.28,1.07,0.47],"soda":[0.98,0.95,0.92,0.8,0.62,0.53,0.44,0.53,0.65,0.83,0.95,0.95,0.98,0.95,0.89,0.68,0.47,0.38,0.41,0.5,0.62,0.83,0.92,0.98],"bottle":[0.44,0.38,0.32,0.29,0.26,0.29,0.32,0.38,0.5,0.89,0.95,0.95,0.86,0.59,0.47,0.41,0.38,0.38,0.41,0.44,0.5,0.59,1.07,0.56],"boot":[0.32,0.44,0.74,0.98,1.13,0.95,0.83,0.77,0.86,0.92,0.74,0.47,0.47,0.5,0.53,0.62,0.77,0.98,0.95,0.89,0.5,0.26,0.23,0.23],"shade":[0.89,0.92,1.01,1.19,1.13,0.77,0.68,0.77,0.62,0.62,0.74,0.92,0.86,0.68,0.62,0.59,0.62,0.68,0.83,1.01,1.04,1.1,1.04,0.92],"fork":[0.56,0.14,0.11,0.08,0.08,0.08,0.08,0.08,0.11,0.2,0.65,0.92,0.08,0.05,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.05,0.68,0.95],"spoon":[0.68,0.14,0.11,0.08,0.08,0.08,0.08,0.11,0.14,0.23,0.65,0.92,0.11,0.05,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.05,0.89,1.01],"pan":[0.32,0.98,0.29,0.29,0.35,0.44,0.5,0.53,0.56,0.65,0.77,0.92,0.95,0.92,0.95,0.71,0.53,0.41,0.35,0.32,0.29,0.32,0.32,0.35],"carton":[0.83,0.74,0.65,0.62,0.65,0.71,0.89,0.89,0.8,0.77,0.8,0.89,0.89,0.74,0.65,0.62,0.65,0.71,0.83,0.86,1.1,1.07,1.1,0.89],"ball":[0.86,0.8,0.89,0.86,0.92,0.95,0.95,0.86,0.89,0.92,0.89,0.86,0.86,0.89,0.95,1.01,0.89,0.95,0.98,0.86,0.8,0.92,0.92,0.92],"brick":[0.95,0.92,0.92,0.89,0.65,0.53,0.47,0.47,0.47,0.53,0.65,0.89,0.95,0.92,0.89,0.89,0.65,0.53,0.47,0.47,0.5,0.53,0.68,0.95],"sardine":[0.95,1.01,1.01,1.01,0.89,0.77,0.71,0.68,0.71,0.77,0.86,0.95,0.98,0.89,0.89,0.95,0.56,0.5,0.47,0.44,0.47,0.53,0.65,0.83],"clock":[0.77,0.77,0.8,1.1,0.83,0.83,0.83,0.8,0.8,0.77,0.74,0.71,0.68,0.65,0.95,1.01,0.95,0.95,0.92,1.01,1.04,0.71,0.74,0.77],"duck":[0.95,0.74,0.77,0.77,0.74,0.71,0.68,0.68,0.68,0.71,0.77,0.8,0.83,0.92,1.1,0.62,0.53,0.47,0.44,0.62,0.8,0.89,0.95,0.86],"x_cap":[0.92,0.98,0.86,0.74,0.65,0.59,0.59,0.62,0.62,0.74,0.86,0.95,0.95,0.86,0.8,0.71,0.65,0.62,0.59,0.62,0.65,0.71,0.8,0.86],"x_cork":[0.98,1.01,1.13,1.22,0.95,0.86,0.8,0.83,0.89,1.07,1.16,1.04,1.01,1.04,1.16,1.07,0.89,0.83,0.8,0.86,0.98,1.25,1.13,1.01]},"lid":{"up":[[0,0,560,196,32.0,267.2,320.4,112.2],[0,200,577,37,26.9,255.2,330.2,21.2],[0,241,559,264,32.0,119.6,319.9,151.1]],"side":[[0,0,383,126,166.4,96.6,219.0,72.1],[0,130,401,26,156.1,85.8,229.3,14.9],[0,160,381,174,167.6,0.0,217.9,99.5]]}}/*END*/;
/* every number a thumb can feel, in one place */
var FEEL={
  /* k and c: how hard the thing chases the finger. lift: how fast it leaves the ground. swing: how far it hangs. thr: how it flies. */
  light:{k:950,c:46,lift:16,swing:1.15,thr:1.0,max:1500,m:1,rest:.42,up:30},
  flick:{k:760,c:19,lift:20,swing:1.9,thr:1.25,max:1900,m:.7,rest:.36,up:30},
  mid:{k:330,c:27,lift:9,swing:.8,thr:.8,max:1000,m:2.2,rest:.24,up:24},
  heavy:{k:95,c:15.5,lift:4.2,swing:.42,thr:.55,max:520,m:5,rest:.1,up:12},
  grav:2300, slide:5.2, shove:.62, pour:.52, pourGap:.055, fly:.46, buzz:12, buzzBig:[15,30,15],
  shakeLight:.13, shakeHeavy:.42, shakeFall:1.35, shakePx:9, tell:2.3, tellFirst:1.5, bare:.24,
  part:.40, partGap:.085, rattle:.62, first:14, heap:17, refill:9, dig:60, pay:5
};
/* what lies in the heap: longest side in a 412 wide phone, weight, what it sounds like, whether a find fits under it */
var JUNK={can:{w:124,f:'light',a:'tin',c:1},soda:{w:106,f:'light',a:'tin',c:1},bottle:{w:150,f:'mid',a:'glass'},boot:{w:142,f:'heavy',a:'rubber',c:1},shade:{w:142,f:'mid',a:'cloth',c:1},
  fork:{w:138,f:'flick',a:'fork'},spoon:{w:134,f:'flick',a:'fork'},pan:{w:168,f:'heavy',a:'pan',c:1},carton:{w:128,f:'light',a:'paper',c:1},ball:{w:84,f:'light',a:'paper',c:1},brick:{w:128,f:'heavy',a:'stone',c:1},
  sardine:{w:112,f:'light',a:'tin',c:1},clock:{w:112,f:'mid',a:'clock',c:1},duck:{w:104,f:'light',a:'duck',c:1},x_cap:{w:38,f:'flick',a:'cap'},x_cork:{w:44,f:'light',a:'cork'}};
var NAMES=['can','soda','bottle','boot','shade','fork','spoon','pan','carton','ball','brick','sardine','clock','duck'];
var H=null, cv,cx, W=412,Hh=915, D=1, side=false, S=1, ox=0, oy=0, BW=412, BH=915, img={}, ready=false, failed=false, onReady=[];
var st='home', dim=0, now=0, last=0, pieces=[], finds=[], fx=[], drops=[], bugs=[], held=null, trauma=0, flick=1, flickT=3, lid=0, lidV=0, lidOn=false, shut=0, rung=2, slow=0, seen=0, wall={}, calm=false, ptr={x:206,y:700,on:false};
var dig=null, mk=null, hintEl,lineEl,clockEl,plaqueEl, rs=1, zTop=1, letters=0;
function rnd(){ rs=(rs*1664525+1013904223)>>>0; return rs/4294967296; }
function R(a,b){ return a+rnd()*(b-a); }
function cl(v,a,b){ return v<a?a:v>b?b:v; }
function mix(a,b,t){ return a+(b-a)*t; }
function out(t){ t=1-t; return 1-t*t*t; }
function back(t){ var c=1.9; t-=1; return 1+(c+1)*t*t*t+c*t*t; }
function el(id){ return document.getElementById(id); }
function sfx(n,v,r,x){ if(H&&H.sfx) H.sfx(n,v==null?1:v,r||1,x==null?0:cl((x/BW-.5)*1.1,-.7,.7)); }
function buzz(p){ try{ if(H.buzzOn()&&navigator.vibrate) navigator.vibrate(p); }catch(e){} }

/* ---------- pictures ---------- */
function load(base){
  if(!(ATLAS.files&&ATLAS.files.atlas)){ failed=true; if(H.onFail) H.onFail(); return; }
  var a=side?'side':'up', o=side?'up':'side', first=['atlas','atlas2','title',a+'_lamp','lid_'+a], rest=['atlas3',a+'_neon',o+'_lamp','lid_'+o,o+'_neon'], left=first.length;
  function get(n,must){ var i=new Image(); i.onload=function(){ img[n]=i; if(must&&--left===0&&!failed){ ready=true; layout(); onReady.forEach(function(f){ f(); }); onReady=[]; rest.forEach(function(q){ get(q); }); } };
    i.onerror=function(){ if(must){ failed=true; if(H.onFail) H.onFail(); } }; i.src=base+ATLAS.files[n]; }
  first.forEach(function(n){ get(n,true); });
}
function sp(n){ return ATLAS.sp[n]; }
function mk2(w,h){ var c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h)); return c; }
var cache={};
function hex(c){ c=String(c||'#ffffff').replace('#',''); if(c.length===3) c=c.replace(/./g,'$&$&'); return [parseInt(c.substr(0,2),16)||0,parseInt(c.substr(2,2),16)||0,parseInt(c.substr(4,2),16)||0]; }
function lively(c,pale){ var a=hex(c), m=Math.max(a[0],a[1],a[2],1), k=Math.max(1,232/m); return 'rgb('+a.map(function(v){ return Math.round(mix(Math.min(255,v*k),255,pale||0)); }).join(',')+')'; }
/* one sprite, cut out of its sheet at the size it is used, painted (tint) and put in the shade (far side of a bug) */
function cut(n,scale,tint,shade){
  var k=n+'|'+scale+'|'+(tint||'')+'|'+(shade||0), c=cache[k]; if(c) return c;
  var s=sp(n); if(!s) return null; c=mk2(s[3]*scale,s[4]*scale); var g=c.getContext('2d'); g.imageSmoothingQuality='high';
  g.drawImage(img[s[0]],s[1],s[2],s[3],s[4],0,0,c.width,c.height);
  if(tint||shade){ g.globalCompositeOperation='multiply'; if(tint){ g.fillStyle=tint; g.fillRect(0,0,c.width,c.height); } if(shade){ g.fillStyle='rgba(52,62,84,'+shade+')'; g.fillRect(0,0,c.width,c.height); }
    g.globalCompositeOperation='destination-in'; g.drawImage(img[s[0]],s[1],s[2],s[3],s[4],0,0,c.width,c.height); }
  cache[k]=c; return c;
}
/* its soft shadow: the same outline, black, shrunk small so that drawing it large again melts the edge */
function shadow(n){
  var k='sh|'+n, c=cache[k]; if(c) return c; var s=sp(n), q=22/Math.max(s[3],s[4]), pad=5; c=mk2(s[3]*q+pad*2,s[4]*q+pad*2); var g=c.getContext('2d'), i, j;
  g.globalAlpha=.14; for(i=-1;i<=1;i++) for(j=-1;j<=1;j++) g.drawImage(img[s[0]],s[1],s[2],s[3],s[4],pad+i*1.2,pad+j*1.2,s[3]*q,s[4]*q);
  g.globalAlpha=1; g.globalCompositeOperation='source-in'; g.fillStyle='#05070b'; g.fillRect(0,0,c.width,c.height); c._pad=pad; c._w=s[3]*q; cache[k]=c; return c;
}
function layout(){
  W=window.innerWidth||412; Hh=window.innerHeight||915; D=Math.min(rung,window.devicePixelRatio||1); wall={}; side=W>Hh; BW=side?915:412; BH=side?412:915;
  if(cv){ cv.width=Math.round(W*D); cv.height=Math.round(Hh*D); cv.style.width=W+'px'; cv.style.height=Hh+'px'; }
  S=Math.max(W/BW,Hh/BH); ox=(W-BW*S)/2; oy=(Hh-BH*S)/2; if(side) oy=Math.min(0,(Hh-BH*S)*.65);
  veil=null; if(document.body){ document.body.classList.toggle('lying',side); }
}
function toBase(x,y){ return {x:(x-ox)/S,y:(y-oy)/S}; }
/* the floor a thing may lie on, the bin it came out of, the tray, the place a bug is made */
function Z(){ return side?{x0:92,x1:808,y0:206,y1:384,bx:232,by:128,bw:180,front:200}:{x0:24,x1:388,y0:500,y1:796,bx:146,by:300,bw:262,front:470}; }
function trayBox(){ var l=(-ox)/S, t=(-oy)/S, r=l+W/S, b=t+Hh/S; return side?{x:r-36,y:(t+b)/2+4,w:54,h:290,v:1}:{x:206,y:b-43,w:Math.min(392,W/S-14),h:0,v:0}; }
function sock(i){ var t=trayBox(), k=(i-2.5)/6.35*2.05; return t.v?{x:t.x,y:t.y+k*t.h*.5}:{x:t.x+k*t.w*.5,y:t.y-1}; }
function stage3(){ return side?{x:300,y:330,s:1.75}:{x:206,y:662,s:2.45}; }

/* ==================== THE BUG: every part a real thing ==================== */
var KIND=['b_cork','b_spool','b_nut','b_marble','b_thimble','b_cell','b_buttons','b_caps','b_lens'];
var PALE={b_cork:-1,b_nut:.5,b_thimble:.45,b_spool:.12,h_crown:.5,h_nib:-1,h_bulb:-1,w_spoon:.5,w_foil:.35,w_leaf:.4};
var looks={};
function plan(cb,lvl){
  var key=cb+'|'+lvl; if(looks[key]) return looks[key];
  var P=H.plan(cb), pal=H.palette(cb)||{}, g=H.growth(lvl), b=function(i){ return parseInt(cb.substr((i%32)*2,2),16)||0; }, L=[], i, n=P.N;
  var cols=[pal.primary,pal.secondary,pal.accent], loud=cols.slice().sort(function(a,c){ function v(q){ q=hex(q); var m=Math.max(q[0],q[1],q[2],1); return (m-Math.min(q[0],q[1],q[2]))/m; } return v(c)-v(a); })[0], fat=.98+(b(20)%6)*.075, arch=b(21)%4, mode=b(22)%3, big=b(23)%4, k0=b(24)%9, k1=(k0+1+b(25)%8)%9, k2=(k1+1+b(26)%7)%9;
  function on(t){ return t<=g; }
  function add(s,x,y,w,o){ var a=sp(s); if(!a) return; o=o||{}; o.s=s; o.x=x; o.y=y; o.w=w; o.h=o.h||w*a[4]/a[3]; o.ax=o.ax==null?.5:o.ax; o.ay=o.ay==null?.5:o.ay; o.rot=o.rot||0; o.sx=o.sx||1; o.role=o.role||'body'; o.n=L.length;
    var p=PALE[s]; o.tint=(o.col&&p!==-1)?lively(o.col,p||0):null; L.push(o); return o; }
  var seg=[], x=0, rr;
  for(i=0;i<n;i++){ rr=P.seg[i].r*fat*1.18; if(big===1&&i===1) rr*=1.42; if(big===2&&i===P.thoraxI-1) rr*=1.38; if(big===3) rr*=.74+.13*i; rr=Math.min(rr,30); if(i) x+=(seg[i-1].r+rr)*.8; seg.push({x:x,y:0,r:rr}); }
  var hr=cl(seg[n-1].r*1.75,21,32), mid=x*.5; seg[n-1].r=hr; x=n>1?seg[n-2].x+(seg[n-2].r+hr)*.78:0; seg[n-1].x=x;
  for(i=0;i<n;i++){ seg[i].x-=mid; var u=i/(n-1); seg[i].y=arch===1?-Math.sin(Math.PI*u)*17:arch===2?-Math.pow(Math.max(0,u-.45)/.55,1.3)*30:arch===3?-Math.pow(Math.max(0,.6-u)/.6,1.4)*24:-u*3; }
  var lk=P.legKind||0, ll=[38,24,32][lk]+b(27)%11, G=0; for(i=0;i<n;i++) G=Math.max(G,seg[i].y+seg[i].r*.62); G+=ll*.72;
  var head=seg[n-1], th=seg[Math.min(n-2,Math.max(1,P.thoraxI-1))], hk=P.headKind||0, alt=b(28)%3===0;
  /* wings on the far side, then legs on the far side */
  var wk=P.wingKind||0, wsN=['w_cap','w_spoon','w_glass','w_foil','w_leaf'][(((P.wingStyle||0)+b(29))%5)], wOn=P.plan.wings<900, wg=on(P.plan.wings)?1:.62, wl=(54+b(30)%22)*wg;
  function wing(far,fore){ var s=wk===2?'w_cap':wsN; if(wk===2){ add(s,th.x-4+(far?7:-3),th.y-th.r*.62-(far?5:0),th.r*2.5*wg,{ax:.5,ay:.72,rot:far?-.1:-.24,col:loud,role:'shell',far:far,z:far?0:9}); return; }
    add(s,th.x-(fore?6:0)+(far?6:0),th.y-th.r*.74,wl*(fore?.72:1),{ax:.93,ay:.5,rot:fore?.42:.86+(far?.3:0),col:loud,role:'wing',far:far,z:far?0:9}); }
  if(wOn){ wing(true,false); if(wk===1) wing(true,true); }
  var hips=[.16,.46,.78], q, far, hs, hy, LN=lk===1?(b(27)&1?'l_screw':'l_fork'):(b(27)&1?'l_wire':'l_nail');
  function legs(far){ for(q=0;q<3;q++){ var T=P.plan.legs[q*2+(far?1:0)]; if(T==null) T=P.plan.legs[q]; if(T>900) continue; hs=seg[Math.min(n-2,Math.round(hips[q]*(n-1)))]; hy=hs.y+hs.r*.34; var spn=(q-1)*.42+(far?.16:-.06), s=(lk===2&&q===2)?'l_claw':LN, a=sp(s), len=(G-hy)/Math.cos(spn);
    add(s,hs.x+(q-1)*4+(far?6:-2),hy,len*a[3]/a[4]*(on(T)?1.4:1),{h:len,ax:q===0?.45:.4,ay:.05,rot:-spn,sx:q===0?-1:1,role:'leg',q:q,far:far,z:far?1:7}); } }
  var GAIT=lk===2?'hop':lk===1?'creep':(k0===1||k0===2||k0===7||k0===8)?'wheel':'tap';
  if(GAIT==='wheel'){ var wr=cl(ll*.46,11,17), WH=function(far){ [[0,.1],[2,.8]].forEach(function(w){ var T=P.plan.legs[w[0]*2+(far?1:0)]; if(T==null) T=P.plan.legs[w[0]]; if(T>900) return; var h=seg[Math.min(n-2,Math.round(w[1]*(n-1)))], cx=h.x+(far?9:-1), cy=G-wr, a=Math.atan2(cx-h.x,cy-h.y), len=Math.sqrt((cx-h.x)*(cx-h.x)+(cy-h.y)*(cy-h.y)), sn=sp('l_nail'); if(!far) add('l_nail',h.x,h.y,Math.max(len,8)*sn[3]/sn[4],{h:Math.max(len,8),ay:.02,rot:-a,role:'axle',z:6.9}); add('l_wheel',cx,cy,wr*2,{role:'wheel',far:far,z:far?1:7,r:wr}); }); }; legs=WH; }
  legs(true);
  if(P.plan.tail<900){ var ta=seg[0], ts=['x_hook','x_spring','x_nail'][P.tailKind||0], tg=on(P.plan.tail)?1:.62; add(ts,ta.x-ta.r*.7,ta.y-ta.r*.2,ta.r*2.3*tg,{ax:.94,ay:ts==='x_hook'?.9:.5,rot:ts==='x_hook'?.35:.55+(b(19)%4)*.12,role:'tail',z:2}); }
  /* eleven kinds of head. The family says which three a bug may have, one byte of its own number picks one, so an old bug keeps its number and its name */
  var FACE=[['knob','helm','lens'],['peg','nib','bignut'],['stalk','crown','stalks'],['plug','bulb','plugstalk']][hk][b(28)%3], top=FACE==='helm'?hr*1.35:FACE==='peg'?hr*.3:FACE==='plug'||FACE==='plugstalk'?hr*.7:FACE==='stalk'||FACE==='stalks'?hr*.5:hr*.72;
  var fs=['a_screw','a_spring','a_wire','a_pin'][((P.antKind||0)+(P.antStyle||0)+b(18)%2)%4], fh=36+b(17)%16, fa=sp(fs);
  function feeler(far){ add(fs,head.x+hr*(far?.34:.0)-(FACE==='peg'?hr*.7:0),head.y-top,fh*fa[3]/fa[4],{h:fh,ax:fs==='a_pin'||fs==='a_wire'?.06:.12,ay:.97,rot:(far?.28:-.16),col:fs==='a_pin'?cols[2]:null,role:'feel',far:far,z:far?1:FACE==='helm'?10.6:8}); }
  feeler(true);
  for(i=0;i<n-1;i++){ var sT=P.plan.spines&&P.plan.spines[i]; if(sT!=null&&sT<900){ var sh=seg[i].r*1.6*(on(sT)?1:.6), sa=sp('x_tack'); add('x_tack',seg[i].x-2,seg[i].y-seg[i].r*.78,sh*sa[3]/sa[4],{h:sh,ay:.95,rot:-.2,role:'spine',z:2}); } }
  for(i=0;i<n-1;i++){ var kk=mode===0?k0:mode===1?(i%2?k1:k0):[k0,k1,k2][(P.segMat&&P.segMat[i]||0)%3]; add(KIND[kk],seg[i].x,seg[i].y,seg[i].r*2.12,{h:seg[i].r*2.0*(KIND[kk]==='b_cell'?.82:1),role:'body',i:i,col:cols[(i+(P.patternKind||0))%(mode===0?1:2)],rot:(arch===3&&i<2?.35:0)+(arch===2&&i>n-4?-.32:0),z:3+i*.01}); }
  if(P.plan.pincers<900){ add(P.jawKind===2?'x_pin':'x_plier',head.x+hr*.62,head.y+hr*.42,hr*1.55*(on(P.plan.pincers)?1:.62),{ax:.04,rot:.16,role:'jaw',z:5}); }
  if(P.plan.horns<900){ var hn=['x_horn','x_key','x_nail'][P.hornKind||0], ha=sp(hn), hh=(hn==='x_nail'?0:hr*1.7)*(on(P.plan.horns)?1:.62); if(hn==='x_nail') add(hn,head.x+hr*.4,head.y-hr*.55,hr*1.6*(on(P.plan.horns)?1:.62),{ax:.95,sx:-1,rot:-.75,role:'horn',z:4}); else add(hn,head.x+hr*.42,head.y-hr*.6,hh*ha[3]/ha[4],{h:hh,ay:.96,rot:.42,sx:-1,role:'horn',z:4}); }
  function skull(n,w,o){ var q=add(n,head.x+(o&&o.dx||0),head.y+(o&&o.dy||0),w,{role:'head',col:o&&o.col===null?null:cols[o&&o.col||0],rot:o&&o.rot!=null?o.rot:-.04,z:6}); if(q&&q.h>hr*2.1){ q.w*=hr*2.1/q.h; q.h=hr*2.1; } return q; }
  legs(false); feeler(false);
  var ek=P.eyeKind||0, er=ek===1?hr*.66:hr*.5;
  function eye(ex,ey,r,far){ add('e_ball',ex,ey,r*2,{role:'eye',z:10,far:far,r:r}); if(ek===1) add('e_brass',ex,ey,r*2.5,{role:'ring',z:10.1}); add('e_pupil',ex,ey,r*1.12,{role:'pupil',z:10.2,r:r}); add('e_lid',ex,ey-r*1.04,r*2.16,{h:r*2.2,ay:0,role:'lid',z:10.3,r:r,rest:ek===2?.36:.1,col:cols[0]}); }
  function pair(dx,dy,k){ if(ek===1) eye(head.x+hr*(.36+dx),head.y+hr*(-.2+dy),er*k); else { eye(head.x+hr*(.82+dx),head.y+hr*(-.34+dy),er*.84*k,true); eye(head.x+hr*(.12+dx),head.y+hr*(-.26+dy),er*k); } }
  function stalk(dx,h,r,far){ var px=head.x+hr*dx, py=head.y-hr*.34, m=L.length, i; add('e_stalk',px,py,h*sp('e_stalk')[3]/sp('e_stalk')[4],{h:h,ay:.98,role:'stalk',z:far?5.4:6.4,far:far}); eye(px,py-h-r*.5,r,far); for(i=m;i<L.length;i++){ L[i].piv={x:px,y:py,k:far?1.6:0}; if(i>m) L[i].z+=far?-4.6:0; } }
  if(FACE==='helm'){ skull('b_marble',hr*1.8,{dy:hr*.2}); pair(0,.42,.92); var hm=add('h_thimh',head.x+hr*.16,head.y+hr*.02,hr*2.3,{ay:.97,rot:.1,role:'head',z:10.5}); if(hm.h>hr*1.9){ hm.w*=hr*1.9/hm.h; hm.h=hr*1.9; } }
  else if(FACE==='lens'){ skull('b_lens',hr*2.3); eye(head.x+hr*.12,head.y-hr*.04,hr*.74); }
  else if(FACE==='bignut'){ skull('b_nut',hr*2.35,{col:2}); pair(.02,.1,.94); }
  else if(FACE==='peg'){ add('h_pegt',head.x-hr*.5,head.y-hr*.26,hr*3.05,{ax:.28,ay:.6,rot:-.12,role:'pegt',z:6.2}); add('h_pegb',head.x-hr*.5,head.y+hr*.3,hr*3.0,{ax:.28,ay:.4,rot:.12,role:'pegb',z:6.1}); if(ek===1) eye(head.x+hr*.1,head.y-hr*1.0,hr*.6); else { eye(head.x+hr*.56,head.y-hr*.98,hr*.42,true); eye(head.x-hr*.12,head.y-hr*1.02,hr*.5); } }
  else if(FACE==='stalk'){ skull('h_knob',hr*1.7,{dy:hr*.2}); stalk(.16,hr*1.5,hr*.62); }
  else if(FACE==='stalks'){ skull('h_crown',hr*1.8,{dy:hr*.2}); stalk(.62,hr*1.25,hr*.42,true); stalk(-.1,hr*1.55,hr*.5); }
  else if(FACE==='plug'){ skull('h_plug',hr*2.5,{dx:hr*.34,col:null,rot:.04}); pair(-.42,-.72,.92); }
  else if(FACE==='plugstalk'){ skull('h_plug',hr*2.4,{dx:hr*.3,col:null,rot:-.1}); stalk(-.2,hr*1.3,hr*.6); }
  else { skull({knob:'h_knob',nib:'h_nib',crown:'h_crown',bulb:'h_bulb'}[FACE],hr*2.16); pair(0,0,1); }
  if(P.plan.extraEyes<900) add('e_pupil',head.x-hr*.45,head.y-hr*.62,hr*.34,{role:'bead',z:9.9});
  if(wOn){ if(wk===1) wing(false,true); wing(false,false); }
  L.sort(function(a,c){ return (a.z||0)-(c.z||0); });
  var x0=1e9,x1=-1e9,y0=1e9; L.forEach(function(p){ var m=Math.max(p.w,p.h)*.62; x0=Math.min(x0,p.x-m); x1=Math.max(x1,p.x+m); y0=Math.min(y0,p.y-m*(p.role==='body'||p.role==='head'?1:1.25)); });
  return looks[key]={gait:GAIT,face:FACE,L:L,G:G,x0:x0,x1:x1,y0:y0,seg:seg,head:head,hr:hr,cols:cols,cb:cb};
}
/* pose: t, walk (0 still to 1), flap 0..1, lx/ly where the eyes look, lid 0 open to 1 shut, bob, asm(part) while it is being put together */
function drawBug(g,B,x,y,s,dir,p){
  var res=s*D*S>1.5?1:.34, i,o,c,r,dx,dy,px,py,a; p=p||{}; var t=p.t||0, w=p.walk||0, air=B.gait==='hop'?Math.abs(Math.sin(t*5.2)):0;
  g.save(); g.translate(x,y); g.scale(s*(dir<0?-1:1)*(p.sx||1),s*(p.sy||1)); if(p.rot) g.rotate(p.rot); if(air&&w){ var ql=cl(1-air*4,0,1)*w; g.scale(1+ql*.1,1-ql*.12); g.translate(0,-air*30*w); } g.translate(0,-B.G+(p.bob||0));
  for(i=0;i<B.L.length;i++){ o=B.L[i]; a=p.asm?p.asm(o):null; if(a&&!a.on) continue; r=o.rot; dx=0; dy=0; var hs=1;
    if(o.role==='wheel'){ r+=(p.dist==null?t*34*w:p.dist/s)/o.r; dy=Math.sin(t*22)*.5*w; }
    else if(o.role==='axle') dy=Math.sin(t*22)*.5*w;
    else if(o.role==='leg'&&B.gait==='hop'){ r+=(o.q===2?.75:-.4)*air*w*(o.sx); dy=-air*3*w; }
    else if(o.role==='leg'){ r+=Math.sin(t*11+(o.q+(o.far?1.5:0))*2.1)*.34*w+(p.tap&&!o.far&&o.q===2?Math.max(0,Math.sin(t*16))*.35:0); dy=-Math.max(0,Math.cos(t*11+(o.q+(o.far?1.5:0))*2.1))*4*w; }
    else dy=Math.sin(t*2.1+o.x*.03)*.7+Math.sin(t*22)*.9*w;
    if(p.kick) if(o.role==='leg'){ r+=Math.sin(t*15+(o.q+(o.far?1.5:0))*2.4)*.55*p.kick; dy=0; } else if(o.role==='wheel') r+=t*5*p.kick;
    if(B.gait==='creep'&&w){ var cu=cl((o.x-B.seg[0].x)/((B.head.x-B.seg[0].x)||1),-.2,1.2), ch=(.5+.5*Math.sin(t*6.5)); dx-=(cu-.5)*ch*15*w; dy-=Math.sin(cl(cu,0,1)*3.1416)*ch*17*w*(o.role==='leg'?.35:1); }
    if(o.piv){ var pa=Math.sin(t*2.3+o.piv.k)*.1+(p.swing||0)*.5+Math.sin(t*13)*.08*w, qx=o.x-o.piv.x, qy=o.y-o.piv.y; r+=pa; dx+=qx*Math.cos(pa)-qy*Math.sin(pa)-qx; dy+=qx*Math.sin(pa)+qy*Math.cos(pa)-qy; }
    if(o.role==='pegt'||o.role==='pegb'){ var gape=Math.max(p.gape||0,(t%3.7)<.34?Math.abs(Math.sin((t%3.7)/.34*6.283)):0); r+=(o.role==='pegt'?-1:1)*gape*.16; }
    if(o.role==='wing') r+=(p.flap||0)*Math.sin(t*(o.far?70:74))*.42; if(o.role==='shell') r+=-(p.flap||0)*(.3+.06*Math.sin(t*70))*(o.far?-1:1);
    if(o.role==='feel') r+=Math.sin(t*2.6+(o.far?1.3:0))*.12+(p.perk||0)*(o.far?.12:-.12); if(o.role==='tail') r+=Math.sin(t*3.1)*.1;
    if(o.role==='pupil'){ dx+=(p.lx||0)*o.r*.42*(dir<0?-1:1); dy+=(p.ly||0)*o.r*.4; } if(o.role==='lid'){ hs=cl(Math.max(o.rest,p.lid||0),.06,1); }
    c=cut(o.s,res,o.tint,o.far?(o.role==='eye'?.25:.62):0); if(!c) continue;
    px=o.x+dx; py=o.y+dy; if(a){ px+=a.dx; py+=a.dy; r+=a.r; } g.save(); g.translate(px,py); g.rotate(r); g.scale(o.sx*(a?a.k:1),(a?a.k:1)*hs); g.drawImage(c,-o.w*o.ax,-o.h*o.ay,o.w,o.h); g.restore(); }
  g.restore();
}
/* a still picture of a bug for the cards, the bugdex and the dumpster: the same renderer, cropped to the bug */
var stills={};
function picture(cb,lvl,size){
  if(!ready) return null; var Q=size&&size<=180?180:360, k=cb+'|'+lvl+'|'+Q, od=D, os=S; if(stills[k]) return stills[k];
  try{ var B=plan(cb,lvl), w=B.x1-B.x0, h=B.G-B.y0+8, z=Q/Math.max(w,h), c=mk2(Q,Q), g=c.getContext('2d'); g.imageSmoothingQuality='high'; D=1; S=1.6;
    drawBug(g,B,Q/2-(B.x0+B.x1)/2*z,Q/2+h/2*z-6*z,z,1,{t:.4,lx:.15,ly:.05}); D=od; S=os; return stills[k]={url:c.toDataURL('image/webp',.88),box:Q}; }
  catch(e){ D=od; S=os; return null; }
}

/* ==================== THE HEAP ==================== */
function piece(k,x,y,o){ var j=JUNK[k], a=sp(k), p={k:k,j:j,f:FEEL[j.f],w:j.w*(a[3]>=a[4]?1:a[3]/a[4])*(side?.84:1),x:x,y:y,z:0,vx:0,vy:0,vz:0,rot:0,vr:0,o:++zTop,base:0,sq:0,wob:0}; p.h=p.w*a[4]/a[3]; p.r=Math.max(p.w,p.h)*.5; for(var q in o) p[q]=o[q]; return p; }
function hits(p,x,y,grow){ var dx=x-p.x, dy=y-(p.y-p.z), c=Math.cos(-p.rot), s=Math.sin(-p.rot), u=dx*c-dy*s, v=dx*s+dy*c, a=Math.atan2(v,u), rad=ATLAS.rad[p.k], i=(Math.round(a/6.28318*24)+48)%24; return Math.sqrt(u*u+v*v)<=rad[i]*p.r+(grow||0); }
function floorSpot(i,n){ var z=Z(), c=side?6:3, r=Math.ceil(n/c), gx=(i%c+.5)/c, gy=(Math.floor(i/c)+.5)/r; return {x:mix(z.x0+34,z.x1-34,gx)+R(-24,24),y:mix(z.y0+20,z.y1-24,gy)+R(-18,18)}; }
function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(rnd()*(i+1)),t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
/* tip n things out of the bin; three of them come down on top of a find */
function tip(n,want){
  var bag=shuffle(NAMES.slice()).concat(shuffle(NAMES.slice())), small=['x_cap','x_cork','x_cap'], spots=[], i, list=[], covers=[], z=Z();
  for(i=0;i<n;i++) spots.push(floorSpot(i,n)); shuffle(spots);
  for(i=0;i<n;i++) list.push(bag[i]);
  /* the last ones down are the ones that hide something, and they must be broad enough to hide it */
  var broad=list.filter(function(k){ return JUNK[k].c; }), rest=list.filter(function(k){ return !JUNK[k].c; }); list=rest.concat(broad);
  var sp3=[], tries=0; while(sp3.length<want&&tries++<200){ var c=spots[Math.floor(rnd()*spots.length)], ok=true; sp3.forEach(function(q){ if(Math.abs(q.x-c.x)+Math.abs(q.y-c.y)<(side?150:128)) ok=false; }); if(ok) sp3.push(c); if(tries>150&&sp3.length<want){ sp3.push(spots[sp3.length]); } }
  spots=spots.filter(function(s){ return sp3.indexOf(s)<0; }).concat(sp3);
  small.forEach(function(k,q){ pieces.push(piece(k,0,0,pour(q,{x:R(z.x0,z.x1),y:R(z.y0,z.y1)}))); });
  list.forEach(function(k,q){ var p=piece(k,0,0,pour(q+2,spots[q])); pieces.push(p); if(q>=list.length-want) covers.push(p); });
  covers.forEach(function(p){ hide(p); });
}
function pour(i,to){ var z=Z(); return {pour:{t:-i*FEEL.pourGap,x0:z.bx+R(-z.bw*.36,z.bw*.36),y0:z.by-6,x1:to.x,y1:to.y,up:R(70,130),sp:R(-5,5)},base:R(-.42,.42),z:0}; }
function hide(p){ var i=dig.made++, prt=dig.parts[i%dig.parts.length], a=R(0,6.28), d=p.r*.5; finds.push({part:prt,n:i%6,under:p,x:p.pour.x1+Math.cos(a)*d,y:p.pour.y1+Math.sin(a)*d*.72,o:p.o-.5,rot:R(-.5,.5),t:R(0,1.6),bare:0,a:a,seen:false,w:prt.big?64:50}); }
function startDig(first){
  rs=(H.seed()>>>0)||7; dig={first:first,t:first?0:FEEL.dig,score:0,got:0,made:0,over:false,parts:null,tray:[],t0:Date.now(),streak:0,wait:0};
  pieces=pieces.filter(function(p){ return !p.held; }); finds=[]; st='dig'; ui();
  H.next(function(cb){ dig.cb=cb; dig.parts=six(cb); var hv=Math.min(5,H.have()), i; for(i=0;i<hv;i++) dig.tray.push({part:dig.parts[i],t:1}); dig.got=dig.made=hv; lidOn=true; lidV=0; sfx('lid',1); buzz(FEEL.buzzBig); shakeUp(.3); dig.wait=.42; });
  line(first?'Lift the junk. Look under it.':'',first);
}
/* six real parts of the very bug this dig is for: what drops in the tray is what it is built from */
function six(cb){ var B=plan(cb,1), pick=[], seen={}; function get(role,k){ var c=B.L.filter(function(o){ return o.role===role&&!o.far; }), o=c[k%Math.max(1,c.length)]; if(o&&!seen[o.s]){ seen[o.s]=1; pick.push({s:o.s,tint:o.tint,big:role==='body'||role==='head'}); return true; } return false; }
  get('body',0); get('leg',0)||get('wheel',0); get('feel',0); get('wing',0)||get('shell',0); get('head',0)||get('pegt',0); get('tail',0); get('horn',0); get('jaw',0); get('spine',0); get('body',1); get('leg',2); var i=0; while(pick.length<6){ var q=pick[i++%Math.max(1,pick.length)]; pick.push(q); } return pick.slice(0,6); }

function shakeUp(v){ if(!calm) trauma=Math.min(1,trauma+v); }
function clank(p,sp2){ var v=cl(sp2/900,.12,1); sfx(p.j.a,v,1+(1-p.r/90)*.12,p.x); if(p.j.f==='heavy'&&sp2>240){ shakeUp(FEEL.shakeHeavy*v); buzz(18); } else if(sp2>420){ shakeUp(FEEL.shakeLight); buzz(8); }
  splash(p.x,p.y+p.h*.2,v,p.r); }
function splash(x,y,v,r){ if(fx.length>70) return; fx.push({k:'ring',x:x,y:y,t:0,l:.5+.3*v,r:r*(.6+.6*v)}); var n=Math.round(3+v*6), i; for(i=0;i<n;i++) fx.push({k:'drop',x:x+R(-r,r)*.8,y:y,vx:R(-120,120)*v,vy:R(-40,60)*v,z:2,vz:R(90,260)*(.4+v),t:0,l:.6}); }
function pickAt(x,y){ var b=null,i,p; for(i=0;i<pieces.length;i++){ p=pieces[i]; if(p.pour||p.gone) continue; if(hits(p,x,y,p.r<30?14:6)&&(!b||p.o>b.o)) b=p; } return b; }
function step(dt){
  var i,p,q,f,j,z=Z();
  for(i=pieces.length-1;i>=0;i--){ p=pieces[i]; f=p.f;
    if(p.pour){ var u=p.pour; u.t+=dt/FEEL.pour; if(u.t<0){ continue; } if(u.t>=1){ p.x=u.x1; p.y=u.y1; p.z=0; p.rot=p.base; p.sq=.16; p.pour=null; clank(p,260+p.f.m*60); pushOff(p,150); continue; }
      p.x=mix(u.x0,u.x1,u.t); p.y=mix(u.y0,u.y1,u.t*u.t*.5+u.t*.5); p.z=Math.sin(u.t*Math.PI)*u.up; p.rot=p.base+(1-u.t)*u.sp; p.k2=mix(.55,1,u.t); continue; }
    if(p.gone){ p.gone+=dt*2.6; p.y+=420*dt; if(p.gone>2) pieces.splice(i,1); continue; }
    if(p.held){ p.lt+=dt; var up=f.up*(1-Math.exp(-f.lift*p.lt)), tx=ptr.x-p.gx, ty=ptr.y-p.gy-up; 
      p.vx+=((tx-p.x)*f.k-p.vx*f.c)*dt; p.vy+=((ty-p.y)*f.k-p.vy*f.c)*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.lift=1-Math.exp(-f.lift*p.lt);
      var want=cl(p.vx*.0011*f.swing-p.gx*.006*f.swing,-.85,.85); p.vr+=((want+p.base-p.rot)*(150/f.m+30)-p.vr*(7+f.m))*dt; p.rot+=p.vr*dt; continue; }
    p.lift=(p.lift||0)*Math.exp(-14*dt); p.sq*=Math.exp(-13*dt); p.wob*=Math.exp(-5*dt);
    if(p.z>0||p.vz>0){ p.vz-=FEEL.grav*dt; p.z+=p.vz*dt; p.rot+=p.vr*dt; if(p.z<=0){ var im=-p.vz, h=Math.sqrt(p.vx*p.vx+p.vy*p.vy); p.z=0; p.vz=im>150?im*f.rest:0; p.sq=cl(im/3200,.04,.24); clank(p,im*.8+h*.35); pushOff(p,h*.7+im*.25); p.vx*=.72; p.vy*=.72; p.vr*=.5; } }
    else { var e=Math.exp(-FEEL.slide*(p.j.f==='heavy'?1.5:1)*dt); p.vx*=e; p.vy*=e; p.vr*=e; var turn=Math.round((p.rot-p.base)/6.28318)*6.28318+p.base; if(Math.abs(p.vx)+Math.abs(p.vy)<260) p.rot+=(turn-p.rot)*(1-Math.exp(-6*dt)); else p.rot+=p.vr*dt; }
    p.x+=p.vx*dt; p.y+=p.vy*dt;
    if(st!=='make'){ var hit=0; if(p.x<z.x0-12){ p.x=z.x0-12; hit=Math.abs(p.vx); p.vx=Math.abs(p.vx)*.4; } if(p.x>z.x1+12){ p.x=z.x1+12; hit=Math.abs(p.vx); p.vx=-Math.abs(p.vx)*.4; } if(p.y>z.y1+10){ p.y=z.y1+10; p.vy=-Math.abs(p.vy)*.3; } if(p.y<z.y0-16){ p.y=z.y0-16; hit=Math.max(hit,Math.abs(p.vy)); p.vy=Math.abs(p.vy)*.4; if(hit>240&&Math.abs(p.x-z.bx)<z.bw*.6) sfx('bin',cl(hit/900,.2,1),1,p.x); } if(hit>240) clank(p,hit*.6); }
  }
  for(i=finds.length-1;i>=0;i--){ f=finds[i]; if(f.fly){ f.fly+=dt/FEEL.fly; if(f.fly>=1){ land(f); finds.splice(i,1); } continue; }
    if(f.under&&f.under.pour) continue; f.t+=dt;
    if(!f.seen){ var cov=0, pts=[[0,0],[-.3,0],[.3,0],[0,-.3],[0,.3]]; for(j=0;j<5;j++){ for(q=0;q<pieces.length;q++){ p=pieces[q]; if(p.o>f.o&&!p.gone&&hits(p,f.x+pts[j][0]*f.w,f.y+pts[j][1]*f.w,-4)){ cov+=j?1:3; break; } } } if(cov<=1&&f.under&&!f.under.touched&&f.under.z<=0&&!f.under.gone){ f.x=mix(f.x,f.under.x,.3); f.y=mix(f.y,f.under.y,.3); f.bare=0; } else if(cov<=1) { f.bare+=dt; if(f.bare>FEEL.bare) take(f); } else f.bare=0; } }
  for(i=fx.length-1;i>=0;i--){ f=fx[i]; f.t+=dt; if(f.k==='drop'){ f.vz-=900*dt; f.z+=f.vz*dt; f.x+=f.vx*dt; f.y+=f.vy*dt; if(f.z<0) f.t=9; } if(f.t>=f.l) fx.splice(i,1); }
}
function pushOff(p,sp2){ if(sp2<70) return; var n=0; pieces.forEach(function(q){ if(q===p||q.pour||q.held||q.gone||q.z>0) return; var dx=q.x-p.x, dy=q.y-p.y, d=Math.sqrt(dx*dx+dy*dy)||1, r=(q.r+p.r)*.62; if(d<r){ var k=sp2*FEEL.shove*(1-d/r*.6)*Math.min(1.5,p.f.m/q.f.m)*.55; q.vx+=dx/d*k; q.vy+=dy/d*k*.8; q.vr+=(dx>0?1:-1)*k*.004; q.wob=Math.max(q.wob,cl(k/300,.1,.7)); if(p.touched) q.touched=1; if(k>55&&n++<3) setTimeout(function(){ sfx(q.j.a,cl(k/700,.08,.45),1.08,q.x); },30+n*35); } }); }
function take(f){ f.seen=true; f.fly=.001; f.x0=f.x; f.y0=f.y; dig.streak++; sfx('find',.9,Math.pow(2,[0,2,4,7,9,12,14,16][Math.min(7,dig.got)]/12),f.x); buzz(FEEL.buzzBig); fx.push({k:'glint',x:f.x,y:f.y,t:0,l:.4,r:46}); if(dig.first&&dig.got===0) line('',false); }
function land(f){ dig.got++; dig.score=Math.min(40,dig.score+FEEL.pay); dig.tray.push({part:f.part,t:0}); sfx('sock',.8,1+dig.got*.05,sock(0).x); buzz(FEEL.buzz);
  var goal=dig.first?30:40; if(dig.score>=goal){ dig.over=true; dig.end=.55; return; } if(dig.got===6&&!dig.first) line('A whole bug. Keep digging, there is time.',true,3);
  if(!finds.some(function(q){ return q!==f&&!q.fly; })) refill(); }
function refill(){ var old=pieces.filter(function(p){ return !p.held&&!p.pour; }).sort(function(a,b){ return a.o-b.o; }), i, drop=Math.max(0,old.length-(side?11:9)); for(i=0;i<drop;i++) old[i].gone=1; sfx('bin',.6,1); shakeUp(.18); lidV+=2; tip(FEEL.refill,Math.min(3,Math.ceil(((dig.first?30:40)-dig.score)/FEEL.pay))||1); }
function endDig(quit){
  var d=dig; if(!d||d.done) return; d.done=true; if(held){ held.held=false; held=null; }
  if(quit&&!d.score){ st='home'; goHome(); return; }
  var r=H.pay(d.score,d.t0); if(r.ready){ startMake(d.tray||[]); return; }
  st='after'; line(r.text,true); ui();
}

/* ==================== FIND BECOMES BUG ==================== */
function startMake(tray){
  st='make'; mk={t:0,phase:'fly',n:0,ph:0,tray:tray,look:0}; finds=[]; line('',false); ui();
  var c=stage3(); pieces.forEach(function(p){ var a=Math.atan2(p.y-c.y,p.x-c.x), k=(side?1500:1150)/Math.pow(p.f.m,.25); p.pour=null; p.held=false; p.vx=(Math.cos(a)<0?-1:1)*k*R(.8,1.3); p.vy=Math.sin(a)*k*.5; p.vz=R(140,260); p.vr=R(-6,6); p.sweep=1; }); held=null; sfx('sweep',.9);
  H.mint(function(b){ mk.b=b; mk.B=plan(b.cb,1); var L=mk.B.L.slice(), rank={body:0,head:1,pegt:1,pegb:1,stalk:1,leg:2,wheel:2,axle:2,tail:3,spine:3,horn:4,jaw:4,wing:5,shell:5,feel:6,eye:7,bead:7,ring:7,pupil:7,lid:7}, i=0, eyeAt=null; L.sort(function(a,c){ return rank[a.role]-rank[c.role]||a.n-c.n; }); mk.at={}; L.forEach(function(o){ if(rank[o.role]===7){ if(eyeAt==null) eyeAt=.5+(i++)*FEEL.partGap; mk.at[o.n]=eyeAt; } else mk.at[o.n]=.5+(i++)*FEEL.partGap; }); mk.end=.5+i*FEEL.partGap+FEEL.part; mk.hit={}; });
}
function asm(o){ var u=(mk.t-mk.at[o.n])/FEEL.part, c=stage3(); if(u<=0) return {on:false}; if(u>=1){ if(!mk.hit[o.n]&&!/ring|pupil|lid|bead/.test(o.role)){ mk.hit[o.n]=1; mk.jolt=1; mk.cnt=(mk.cnt||0)+1; sfx({body:'cork',head:'tin',leg:'fork',feel:'cap',wing:'cap',shell:'tin',eye:'glass'}[o.role]||'cap',.55,.8+mk.cnt*.035,206); if(mk.cnt%3===0) buzz(8); } var q=cl((mk.t-mk.at[o.n]-FEEL.part)/.16,0,1); return {on:true,dx:0,dy:0,r:0,k:1+.14*Math.sin(q*Math.PI)}; }
  var s=sock(o.n%6), e=u*u*(3-2*u), sx=(s.x-c.x)/c.s, sy=(s.y-c.y)/c.s; return {on:true,dx:(sx-o.x)*(1-e),dy:(sy+mk.B.G-o.y)*(1-e)-Math.sin(u*3.1416)*46,r:(1-e)*(o.n%2?5:-6),k:mix(1.5,1,e)}; }
function skipMake(){ if(mk&&mk.B&&mk.phase==='fly'){ mk.t=Math.max(mk.t,mk.end); } }
function keep(){ if(!mk||mk.phase!=='show') return; mk.phase='walk'; mk.wt=0; plaqueEl.classList.remove('on'); sfx('keep',.9); ui(); }
function goHome(){ st='home'; shut=lidOn?.7:0; mk=null; var z=Z(); pieces=pieces.filter(function(p){ return !p.gone&&!p.pour&&p.x>z.x0-20&&p.x<z.x1+20&&p.y<z.y1&&(side?p.x<560:p.y<665); }); if(pieces.length<4||pieces.length>9) litter(1); dig=null; finds=[]; H.home(); tidy(); ui(); line('',false); }
function stepMake(dt){ if(!mk.B) return; mk.t+=dt; mk.jolt=(mk.jolt||0)*Math.exp(-16*dt);
  if(mk.phase==='fly'&&mk.t>=mk.end){ mk.phase='shake'; mk.s=0; sfx('shake',1); buzz([20,30,20,30,30]); shakeUp(.3); }
  if(mk.phase==='shake'){ mk.s+=dt; if(mk.s>FEEL.rattle+.75){ mk.phase='show'; sfx('hello',.9); H.plaque(mk.b); plaqueEl.classList.add('on'); ui(); } }
  if(mk.phase==='show') mk.s+=dt;
  if(mk.phase==='walk'){ mk.wt+=dt; if(Math.random()<dt*9) sfx('tick',.25,1+Math.random()*.3); if(mk.wt>1.9){ var e=mk.pos; H.keep(); goHome(); if(bugs.length){ var b=bugs[bugs.length-1]; for(var i=0;i<bugs.length;i++) if(bugs[i].cb===mkLast) b=bugs[i]; b.x=e.x; b.y=e.y; b.dir=1; b.wait=.6; } } else mkLast=mk.b.cb; }
}
var mkLast='';

/* ==================== HOME: the bugs you kept live here ==================== */
function bugSize(y){ return side?mix(.8,1,cl((y-206)/178,0,1)):mix(.92,1.2,cl((y-500)/150,0,1)); }
function roamY(){ return side?384:646; }
/* each kept bug has its own strip of ground, a size that lets it lie whole on the phone, and edges it cannot walk past */
function homeS(b){ var B=plan(b.cb,b.lvl), n=bugs.length; return Math.min(bugSize(b.y),(side?(n>2?196:230):(n>1?218:290))/(B.x1-B.x0)); }
function lane(b){ var i=bugs.indexOf(b), n=bugs.length, a=side?238:526, z=roamY(); return n<2?mix(a,z,.55):mix(a,z,i/(n-1)); }
function inside(b,x){ var B=plan(b.cb,b.lvl), s=homeS(b), l=(b.dir<0?B.x1:-B.x0)*s, r=(b.dir<0?-B.x0:B.x1)*s; return cl(x,(side?26:10)+l,(side?552:402)-r); }
function setBugs(dex){ var z=Z(), keepPos={}; bugs.forEach(function(b){ keepPos[b.cb]=b; }); bugs=dex.map(function(d,i){ var o=keepPos[d.cb]||{x:z.x0+40+((i*137)%1000)/1000*(z.x1-z.x0-80),y:mix(side?238:526,roamY(),dex.length>1?i/(dex.length-1):.55),dir:i%2?1:-1,wait:.4+i*.7,t:i*3.1}; o.cb=d.cb; o.lvl=d.lvl; o.name=d.name; return o; });  tidy(); }
function tidy(){ if(st==='home'&&bugs.length&&!pieces.back) litter(1); }
function clearSpot(b,z){ for(var i=0;i<12;i++){ b.tx=side?mix(100,560,Math.random()):mix(z.x0+50,z.x1-50,Math.random()); b.tx=inside(b,b.tx); b.ty=cl(lane(b)+R(-9,9),z.y0+20,roamY()); if(!pieces.some(function(p){ return Math.abs(p.x-b.tx)<p.w*.5+46&&p.y>b.ty-10&&p.y-b.ty<60; })) return; } }
/* ---- one habit each, read from the bug's own number: 0 naps, 1 chases the drip, 2 hides, 3 hoards a cap ---- */
function habit(cb){ return (parseInt(cb.substr(62,2),16)||0)%4; }
/* a bug in the fingers: it holds on by its back, hangs, swings behind the hand and kicks */
function grab(b,q){ b.held=true; b.nap=b.duck=0; b.sw=0; b.swv=(b.dir||1)*3; b.px=q.x; b.py=q.y; b.fx=q.x; b.fy=q.y; b.vx=b.vy=0; b.fall=null; b.tween=null; sfx('hello',.55,1.25,q.x); sfx('lift',.4,1.3,q.x); buzz(12); }
function hang(b,dt){ var f=1-Math.exp(-24*dt), nx=mix(b.fx,b.px,f), ny=mix(b.fy,b.py,f), v=(nx-b.fx)/Math.max(dt,.004); b.vx=mix(b.vx,v,.3); b.vy=mix(b.vy,(ny-b.fy)/Math.max(dt,.004),.3); b.fx=nx; b.fy=ny; var w=cl(b.vx*.0017,-1.15,1.15); b.swv+=((w-b.sw)*110-b.swv*4.2)*dt; b.sw+=b.swv*dt; }
function feet(b,B,s){ var H=(B.G-(B.seg[Math.floor(B.seg.length/2)].y-B.seg[Math.floor(B.seg.length/2)].r*1.1))*s; b.x=b.fx-H*Math.sin(b.sw); b.y=b.fy+H*Math.cos(b.sw); }
function let_go(b){ b.held=false; b.fall={vx:cl(b.vx,-700,700)*.55,vy:Math.min(-190,cl(b.vy,-900,300)*.5),sw:b.sw}; sfx('keep',.35,1.5,b.x); buzz(8); }
/* falls, lands on y, squashes and pushes itself off */
function tumble(b,dt,floor,x0,x1){ var f=b.fall; f.vy+=1700*dt; b.x+=f.vx*dt; b.y+=f.vy*dt; b.sw*=Math.exp(-9*dt); if(b.x<x0){ b.x=x0; f.vx=Math.abs(f.vx)*.4; } if(b.x>x1){ b.x=x1; f.vx=-Math.abs(f.vx)*.4; }
  if(f.vy>0&&b.y>=floor){ b.y=floor; if(!f.n){ f.n=1; f.vy=-230; f.vx*=.5; b.sq=1; sfx('cork',.7,1,b.x); sfx('tick',.5,1.2,b.x); buzz(10); return 1; } b.fall=null; b.sq=.7; b.sw=0; sfx('tick',.4,.9,b.x); return 2; } return 0; }
function stepBugs(dt){ var z=Z(), i, j;
  for(i=0;i<bugs.length;i++) bugs[i].see=0;
  for(i=0;i<bugs.length;i++) for(j=0;j<i;j++){ var A=bugs[i], C=bugs[j]; if(A.held||C.held||A.fall||C.fall) continue; var ax=A.x-C.x, ay=(A.y-C.y)*2.2, ad=Math.sqrt(ax*ax+ay*ay)||1, near=A.stay>0||C.stay>0?96:150;
    if(ad<near){ var f=(near-ad)*dt*1.6; ax=ax||1; A.x+=ax/ad*f; C.x-=ax/ad*f; A.y+=(ay>=0?1:-1)*f*.5; C.y-=(ay>=0?1:-1)*f*.5; }
    if(ad<185&&!A.go&&!C.go){ A.see=C.x>A.x?1:-1; C.see=-A.see; A.dir=A.see; C.dir=C.see; if((A.stay>0||C.stay>0)&&!A.met){ A.met=C.met=6; A.hop=.8; C.hop=.6; A.nap=C.nap=0; sfx('hello',.4,1.3,A.x); sfx('hello',.3,.95,C.x); } } }
  bugs.forEach(function(b){ b.t+=dt; b.hop=(b.hop||0)*Math.exp(-5*dt); b.sq=(b.sq||0)*Math.exp(-11*dt); b.wk=mix(b.wk||0,b.go&&!b.held&&!b.fall?1:0,1-Math.exp(-10*dt)); b.met=Math.max(0,(b.met||0)-dt); b.stay=Math.max(0,(b.stay||0)-dt); var B=plan(b.cb,b.lvl);
    if(b.held){ hang(b,dt); feet(b,B,homeS(b)); return; }
    if(b.fall){ if(tumble(b,dt,b.floor,z.x0+30,z.x1-30)===2){ b.wait=2.4; b.stay=8; } return; }
    b.x=mix(b.x,inside(b,b.x),Math.min(1,dt*9)); if(!b.go&&!b.stay) b.y+=(lane(b)-b.y)*Math.min(1,dt*1.5); b.y=cl(b.y,z.y0+20,roamY());
    var h=habit(b.cb); if(h===0) b.nap=mix(b.nap||0,b.wait>1.1&&b.wait<20&&!b.stay&&b.napping?1:0,1-Math.exp(-4*dt)); b.duck=mix(b.duck||0,h===2&&b.wait>.7&&b.hid?1:0,1-Math.exp(-9*dt));
    if(b.wait>0){ b.wait-=dt; b.go=0; if(b.wait<=0){ b.hid=b.napping=0; clearSpot(b,z); var cap; if(h===2&&Math.random()<.6){ cap=pieces.filter(function(p){ return p.k==='sardine'||p.k==='can'; })[0]; } else if(h===3&&Math.random()<.7) cap=pieces.filter(function(p){ return p.k==='x_cap'; })[0]; b.aim=cap||null; if(cap){ b.tx=inside(b,cap.x+(cap.x<200?58:-58)); b.ty=cl(cap.y+4,z.y0+20,roamY()); }
        else if(h===1&&Math.random()<.7){ b.drip=.01; } } return; }
    var dx=b.tx-b.x, dy=b.ty-b.y, d=Math.sqrt(dx*dx+dy*dy), v=h===1&&b.drip?62:34; if(d<6||Math.abs(inside(b,b.tx)-b.x)<5&&Math.abs(dy)<12){ b.wait=1.2+Math.random()*3.4; b.dist=(b.dist||0);
      if(h===0&&!b.met){ b.napping=1; b.wait=6+Math.random()*5; } if(h===2){ b.hid=1; b.wait=3+Math.random()*2; } if(h===1&&b.drip){ b.hop=1; splash(b.x+b.dir*20,b.y-6,.35,16); sfx('tick',.5,1.7,b.x); b.drip=0; }
      if(h===3&&b.aim&&!b.aim.held){ b.dir=b.aim.x>b.x?1:-1; b.aim.vx+=b.dir*70; b.aim.wob=.5; b.hop=.5; sfx('cap',.4,1.1,b.x); b.wait=1.4; b.aim=null; b.guard=1; } return; }
    b.go=1; b.dir=dx<0?-1:1; b.x+=dx/d*v*dt; b.y+=dy/d*v*dt; b.dist=(b.dist||0)+v*dt; }); }
function litter(fade){ var a=side?[['boot',150,352],['can',540,330],['ball',420,262],['bottle',96,262],['x_cap',500,250],['sardine',330,372]]:[['boot',74,612],['can',346,524],['bottle',318,634],['ball',44,520],['x_cap',262,508],['x_cork',214,604],['sardine',160,652]]; if(bugs.length) a=side?[['bottle',92,238],['x_cap',420,226],['sardine',66,390]]:[['x_cap',366,560],['sardine',52,664]]; rs=11; pieces=a.map(function(q){ return piece(q[0],q[1],q[2],{base:R(-.35,.35)}); }); pieces.forEach(function(p){ p.rot=p.base; p.fade=fade?0:1; }); pieces.back=!!bugs.length; }

/* ==================== DRAWING ==================== */
var veil=null;
function makeVeil(){ /* the lamp does not reach the corners: one soft shade over everything that lies on the ground, so nothing looks stuck on */
  veil=mk2(BW/4,BH/4); var g=veil.getContext('2d'), a=g.createRadialGradient(side?120:58,side?66:140,side?18:14,side?120:58,side?66:140,side?132:128); a.addColorStop(0,'rgba(255,226,178,1)'); a.addColorStop(.45,'rgba(216,190,166,1)'); a.addColorStop(1,'rgba(92,104,132,1)'); g.fillStyle=a; g.fillRect(0,0,veil.width,veil.height); }
function drawPiece(g,p){ if(p.pour&&p.pour.t<0) return; var s=sp(p.k), lift=(p.lift||0), k=(p.k2&&p.pour?p.k2:1)*(1+lift*.09), res=p.w*S*D>s[3]*.6?1:.5, c=cut(p.k,res,p.k==='ball'?'#d2c4aa':p.k==='carton'?'#e2dccb':null), sh=shadow(p.k), a=p.gone?cl(2-p.gone,0,1):p.fade<1?(p.fade+=.05):1, hh=p.z+lift*34, q=p.w/sh._w, wr=p.wob?Math.sin(now*38+p.o)*.05*p.wob:0;
  g.save(); g.globalAlpha=a*mix(.92,.42,cl(hh/120,0,1)); g.translate(p.x-3-hh*.1,p.y+p.h*.09+4+hh*.34+(lift?18*lift:0)); g.rotate(p.rot); g.scale(q*(1+hh*.0022),q*(1+hh*.0022)); g.drawImage(sh,-sh.width/2,-sh.height/2); g.restore();
  g.save(); g.globalAlpha=a; g.translate(p.x,p.y-p.z); g.rotate(p.rot+wr); g.scale(k*(1+p.sq*.8),k*(1-p.sq)); g.drawImage(c,-p.w/2,-p.h/2,p.w,p.h); g.restore(); }
function drawPart(g,pt,x,y,w,rot,k){ var s=sp(pt.s), m=Math.max(s[3],s[4]), a=w/m; g.save(); g.translate(x,y); g.rotate(rot||0); g.scale(k||1,k||1); g.drawImage(cut(pt.s,.5,pt.tint),-s[3]*a/2,-s[4]*a/2,s[3]*a,s[4]*a); g.restore(); }
function star(g,x,y,r,a){ if(a<=0) return; g.save(); g.globalCompositeOperation='lighter'; g.globalAlpha=a; g.translate(x,y); var q=g.createRadialGradient(0,0,0,0,0,r); q.addColorStop(0,'rgba(255,240,205,.95)'); q.addColorStop(.18,'rgba(255,205,120,.5)'); q.addColorStop(1,'rgba(255,170,70,0)'); g.fillStyle=q; g.fillRect(-r,-r,r*2,r*2); g.fillStyle='rgba(255,250,232,.95)'; for(var i=0;i<2;i++){ g.beginPath(); g.moveTo(0,-r*.78); g.quadraticCurveTo(1,-1,r*.05+1,0); g.quadraticCurveTo(1,1,0,r*.78); g.quadraticCurveTo(-1,1,-r*.05-1,0); g.quadraticCurveTo(-1,-1,0,-r*.78); g.fill(); g.rotate(1.5708); } g.restore(); }
function drawFind(g,f){ if(f.under&&f.under.pour) return; var per=dig&&dig.first?FEEL.tellFirst:FEEL.tell, u=(f.t%per)/per, on=u<.34?Math.sin(u/.34*3.1416):0;
  if(!f.told&&on>.1){ f.told=true; if(f.under&&!f.under.held&&f.under.z<=0) f.under.wob=.55; sfx('scuttle',.2,1,f.x); } if(u>.5) f.told=false;
  var sh=shadow(f.part.s), q=f.w/22; g.save(); g.globalAlpha=.7; g.translate(f.x-2,f.y+6); g.rotate(f.rot); g.scale(q,q); g.drawImage(sh,-sh.width/2,-sh.height/2); g.restore();
  drawPart(g,f.part,f.x,f.y-(f.bare?f.bare/FEEL.bare*8:0),f.w,f.rot+on*Math.sin(now*46)*.14,1); f.on=on; }
function drawFly(g,f){ var u=f.fly, s=sock(Math.min(5,dig.got%6)), e=u*u*(3-2*u), x=mix(f.x0,s.x,e), y=mix(f.y0,s.y,e)-Math.sin(u*3.1416)*(side?70:120); star(g,x,y,40,.7*(1-u)); drawPart(g,f.part,x,y,mix(f.w*1.25,38,e),f.rot+u*6.28,1+Math.sin(u*3.1416)*.5); }
function drawTray(g){ if(!(st==='dig'||st==='after'||st==='make'&&mk&&mk.t<.9)) return; var t=trayBox(), n=t.v?'u_trayv':'u_tray', s=sp(n), w=t.v?t.h*s[3]/s[4]:t.w, h=t.v?t.h:t.w*s[4]/s[3], a=st==='make'?cl(1.6-(mk.t||0)*2,0,1):1; g.save(); g.globalAlpha=a*.6; g.fillStyle='#04060a'; g.beginPath(); g.ellipse(t.x,t.y+h*.16+4,w*.52,h*.52,0,0,6.3); g.fill(); g.globalAlpha=a; g.drawImage(cut(n,1),t.x-w/2,t.y-h/2,w,h);
  var tr=(dig&&dig.tray)||[]; if(st!=='make') tr.forEach(function(q,i){ q.t+=1/60; var p=sock(i%6), k=q.t<.22?back(cl(q.t/.22,0,1)):1; if(i<6) drawPart(g,q.part,p.x,p.y-3,38,.1,k*1.02); }); g.restore(); }
var LINES=null;
function rain(g,dt){ var l=-ox/S,t=-oy/S,r=l+W/S,b=t+Hh/S,i,d,n=side?70:64; while(drops.length<n) drops.push({x:Math.random(),y:Math.random(),v:.8+Math.random()*.7,k:Math.random()});
  g.save(); g.lineCap='round'; for(i=0;i<n;i++){ d=drops[i]; d.y+=dt*d.v*1.5; if(d.y>1){ d.y=0; d.x=Math.random(); d.v=.8+Math.random()*.7; if(i%2===0&&fx.length<60){ var z=Z(); fx.push({k:'ring',x:mix(l,r,Math.random()),y:mix(z.y0-10,b,Math.random()),t:0,l:.5,r:9+Math.random()*7}); } }
    var x=mix(l,r,d.x),y=mix(t,b,d.y),lx=(side?478:236)-x, near=cl(1-Math.abs(lx)/(side?210:170),0,1)*flick; g.globalAlpha=.10+.26*near*d.k; g.strokeStyle=near>.35?'#ffd9a0':'#9fc4d4'; g.lineWidth=.8+d.k*.7; g.beginPath(); g.moveTo(x,y); g.lineTo(x-2.4,y+18+d.k*22); g.stroke(); }
  /* water running down the brick: a bead of light slides down each wet seam */
  var top=t, bot=side?118:228; for(i=0;i<9;i++){ var wx=l+(i*.113+.05)*(r-l), sp1=.07+.05*((i*7)%5)/5, u=(now*sp1+i*.37)%1, yy=mix(top,bot,u); g.globalAlpha=.20+.12*(i%3); g.strokeStyle=i<3?'#58c9c0':'#ffc98a'; g.lineWidth=1.5; g.beginPath(); g.moveTo(wx+Math.sin(yy*.05+i)*2,yy-26); g.lineTo(wx+Math.sin(yy*.05+.4+i)*2,yy); g.stroke(); g.globalAlpha*=2; g.beginPath(); g.arc(wx+Math.sin(yy*.05+.4+i)*2,yy,1.7,0,6.3); g.fillStyle=g.strokeStyle; g.fill(); }
  g.restore(); }
function drawFx(g){ fx.forEach(function(f){ var u=f.t/f.l; if(f.k==='ring'){ g.globalAlpha=.42*(1-u); g.strokeStyle='#d9e6ea'; g.lineWidth=1.1; g.beginPath(); g.ellipse(f.x,f.y,f.r*(.2+u),f.r*(.2+u)*.52,0,0,6.3); g.stroke(); } else if(f.k==='drop'){ g.globalAlpha=.75*(1-u); g.fillStyle='#ffe2b4'; g.fillRect(f.x,f.y-f.z,1.8,2.8); } else if(f.k==='glint') star(g,f.x,f.y,f.r*(1+u),1-u); g.globalAlpha=1; }); }
function wallThings(g){ var n=side?'side':'up', L=ATLAS.lid[n], i; if(L){ var u=cl(lid,0,1), f=u<.12?0:u<.72?1:2, b=L[f], a=img['lid_'+n]; if(a) g.drawImage(a,b[0],b[1],b[2],b[3],b[4],b[5]+(u>0&&u<1?Math.sin(now*60)*.6:0),b[6],b[7]); }
  if(lid>.45){ var In=side?[[196,150,.5],[236,156,.46],[284,150,.5],[334,156,.5],[262,162,.5]]:[[92,344,.8],[150,352,.74],[214,340,.8],[290,350,.8],[182,366,.8]], ks=['soda','bottle','carton','boot','sardine']; g.save(); g.beginPath(); (side?[196,106,368,106,374,163,178,163]:[66,278,326,278,338,369,56,369]).forEach(function(v,i,a){ if(i%2) g.lineTo(a[i-1],v); }); g.clip(); g.translate(0,side?6:7); g.globalAlpha=cl((lid-.45)*4,0,1);
    for(i=0;i<5;i++){ var q=JUNK[ks[i]], qs=sp(ks[i]), qw=q.w*In[i][2]*(qs[3]>=qs[4]?1:qs[3]/qs[4]), qh=qw*qs[4]/qs[3]; g.save(); g.translate(In[i][0],In[i][1]); g.rotate(i*1.7-.6); g.drawImage(cut(ks[i],.5,'#8a7f78',.6),-qw/2,-qh/2,qw,qh); g.restore(); } g.restore(); }
  if(letters>0&&img.title){ titleRow(g,0,.582,side?{x:752,y:64,w:276}:{x:170,y:112,w:316},-.035); titleRow(g,.584,.416,side?{x:770,y:146,w:226}:{x:236,y:206,w:270},.03); } }
/* the name hangs in two rows of painted letters: a piece of the one picture each */
function titleRow(g,u,uw,t,rot){ var I=img.title, a=cl(letters,0,1), sw=I.width*uw, h=t.w*I.height/sw, T=titleShade(), e=1-letters;
  g.save(); g.translate(t.x,t.y+e*e*120); g.rotate(rot+e*.12+(calm?0:Math.sin(now*.9+u*4)*.006)); g.globalAlpha=a*.6; g.drawImage(T,T.width*u,0,T.width*uw,T.height,-t.w/2-5,-h/2+5,t.w+12,h+12); g.globalAlpha=cl(letters*1.4,0,1); g.drawImage(I,I.width*u,0,sw,I.height,-t.w/2,-h/2,t.w,h); g.restore(); }
function titleShade(){ if(cache.ts) return cache.ts; var c=mk2(130,130*img.title.height/img.title.width+6), g=c.getContext('2d'); g.drawImage(img.title,3,3,c.width-6,c.height-6); g.globalCompositeOperation='source-in'; g.fillStyle='#07060a'; g.fillRect(0,0,c.width,c.height); return cache.ts=c; }
/* the two wall pictures are scaled to this screen once, not sixty times a second */
function fitted(I,k){ if(wall[k]&&wall[k].I===I) return wall[k].c; var c=mk2(BW*S*D,BH*S*D), g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(I,0,0,c.width,c.height); wall[k]={I:I,c:c}; return c; }
/* a phone that cannot keep up gets fewer dots to paint, one step at a time, and never goes back up in a sitting */
function pace(ms){ if(document.hidden){ slow=0; seen=0; return; } if(++seen<4) return; slow=slow*.9+(ms>250?.34:ms>30?.1:0); if(slow>.75&&Math.min(rung,window.devicePixelRatio||1)>1){ rung=Math.max(1,Math.min(rung,window.devicePixelRatio||1)-(ms>120?1:.5)); slow=0; seen=0; layout(); } }
function draw(dt){
  var g=cx, n=side?'side':'up', k=trauma*trauma*FEEL.shakePx, sx=k*Math.sin(now*37+1), sy=k*Math.sin(now*43+4); g.setTransform(D,0,0,D,0,0); g.imageSmoothingQuality='high';
  g.setTransform(D*S,0,0,D*S,D*(ox+sx*S),D*(oy+sy*S)); var bx=-10,by=-10*BH/BW,bw=BW+20,bh=BH+20*BH/BW; if(!k){ bx=0; by=0; bw=BW; bh=BH; }
  if(st!=='room'){ var lampI=img[n+'_lamp']||img[side?'up_lamp':'side_lamp'], neonI=img[n+'_neon']; if(flick<.995&&neonI){ g.drawImage(fitted(neonI,n+'n'),bx,by,bw,bh); g.globalAlpha=flick; } if(lampI) g.drawImage(fitted(lampI,n+'l'),bx,by,bw,bh); g.globalAlpha=1; }
  if(st==='room'){ ROOM.draw(g,dt); ROOM.rain(g,function(){ rain(g,dt); }); fx=fx.filter(function(f){ return f.k!=='ring'||f.keep; }); if(flick<1){ g.globalAlpha=(1-flick)*.34; g.fillStyle='#05080e'; g.fillRect(-20,-20,BW+40,BH+40); g.globalAlpha=1; } if(ROOM.over) ROOM.over(g,dt); dark(g); return; }
  wallThings(g);
  if(st!=='away'){
    var all=[], i; pieces.forEach(function(p){ if(!p.held) all.push(p); }); finds.forEach(function(f){ if(!f.fly) all.push(f); }); all.sort(function(a,b){ return (a.pour?1e6:0)+a.o-(b.pour?1e6:0)-b.o; });
    if(st==='home'){ bugs.forEach(function(b){ all.push(b); }); all.sort(function(a,b){ return (a.cb?a.y+(pieces.back?1e3:0):a.y+a.h*.42)-(b.cb?b.y+(pieces.back?1e3:0):b.y+b.h*.42); }); }
    for(i=0;i<all.length;i++) if(all[i].cb) drawHomeBug(g,all[i]); else if(all[i].k) drawPiece(g,all[i]); else drawFind(g,all[i]);
    if(held) drawPiece(g,held);
    drawFx(g);
    if(!veil) makeVeil(); g.globalCompositeOperation='multiply'; g.globalAlpha=.78; g.drawImage(veil,0,side?200:455,BW,BH,0,side?200:455,BW,BH); g.globalAlpha=1; g.globalCompositeOperation='source-over';
    if(mk){ var da=mk.phase==='walk'?cl(1-mk.wt/1.4,0,1):cl(mk.t*1.6,0,1); g.globalAlpha=da; g.drawImage(spot(),0,0,BW,BH); g.globalAlpha=1; } if(mk&&mk.B) drawMake(g,dt);
    finds.forEach(function(f){ if(!f.fly&&f.on>.05&&!(f.under&&f.under.pour)){ var top=pickAt(f.x+Math.cos(f.a)*f.w*.3,f.y+Math.sin(f.a)*f.w*.3); if(!top||top.o<f.o) star(g,f.x+Math.cos(f.a)*f.w*.3,f.y+Math.sin(f.a)*f.w*.3,24+f.on*12,f.on); } });
  }
  rain(g,dt); if(st!=='away'){ drawTray(g); finds.forEach(function(f){ if(f.fly) drawFly(g,f); }); }
  if(flick<1&&st!=='away'){ g.globalAlpha=(1-flick)*.4; g.fillStyle='#05080e'; g.fillRect(-20,-20,BW+40,BH+40); g.globalAlpha=1; }
  dark(g);
}
function dark(g){ if(dim>.004){ g.setTransform(1,0,0,1,0,0); g.globalAlpha=dim*(st==='away'?.84:1); g.fillStyle='#07090d'; g.fillRect(0,0,cv.width,cv.height); g.globalAlpha=1; } }
/* a room of the alley (rooms.js): the shelf, the bottle cap, the job wall, the dumpster. It paints itself on this canvas and takes the thumb */
var ROOM=null;
/* how one of them is feeling, for the alley and for the shelf alike */
function mood(b){ var nap=b.nap||0, blink=(b.t%4.3)<.13?1:0, p={t:b.t,walk:b.wk||0,dist:b.dist||0,flap:b.hop>.15?1:0,lid:Math.max(blink,nap,(b.duck||0)*.45),lx:b.see?.8:b.hop>.1?0:.3,ly:b.hop>.1?.1:0,perk:b.see||b.met?1.6:0,tap:b.met>0&&b.met<5&&(b.t%1.4)<.6,sy:(1-nap*.16+(nap?Math.sin(b.t*1.7)*.035*nap:0)-(b.duck||0)*.3)*(1-(b.sq||0)*.2),sx:(1+(b.sq||0)*.16+(b.duck||0)*.08)};
  if(b.held||b.fall){ p.kick=1; p.rot=(b.sw||0)*(b.dir<0?-1:1); p.swing=-(b.sw||0); p.lid=0; p.lx=0; p.ly=b.held?-.7:.6; p.walk=0; p.flap=b.fall?1:Math.sin(b.t*3)>.55?1:0; p.gape=.8; } return p; }
function zed(g,b,x,y){ for(var i=0;i<2;i++){ var u=((b.t*.42+i*.5)%1); g.save(); g.globalAlpha*=Math.sin(u*3.1416)*.85*(b.nap||0); g.translate(x+u*14+Math.sin(u*6)*3,y-u*34); g.rotate(-.15); g.strokeStyle='#e9e4d6'; g.lineWidth=2.2; g.lineCap='round'; g.lineJoin='round'; var k=4+u*4; g.beginPath(); g.moveTo(-k,-k); g.lineTo(k,-k); g.lineTo(-k,k); g.lineTo(k,k); g.stroke(); g.restore(); } }
function drawHomeBug(g,b){ var s=homeS(b), B=plan(b.cb,b.lvl); if(b.held||b.fall) walkShade(g,B,b.held?b.fx:b.x,cl((b.held?b.fy+70:b.floor)||b.y,Z().y0+20,roamY()+8),s*.8); else walkShade(g,B,b.x,b.y,s); drawBug(g,B,b.x,b.y-Math.abs(Math.sin(b.t*9))*(b.hop||0)*26,s,b.dir,mood(b)); if(b.nap>.5) zed(g,b,b.x+b.dir*(B.head.x)*s,b.y+(B.y0-B.G)*s*.75); }
function walkShade(g,B,x,y,s){ g.save(); g.translate(x-3*s,y+1); g.scale(1,.24); var r=(B.x1-B.x0)*.42*s, q=g.createRadialGradient(0,0,r*.15,0,0,r); q.addColorStop(0,'rgba(3,5,9,.72)'); q.addColorStop(1,'rgba(3,5,9,0)'); g.fillStyle=q; g.fillRect(-r,-r,r*2,r*2); g.restore(); }
/* the rest of the alley steps back while a bug is made: one dark sheet with a pool of lamp light in it */
function spot(){ var k='spot'+side; if(cache[k]) return cache[k]; var c=mk2(BW/4,BH/4), g=c.getContext('2d'), o=stage3(), q; g.fillStyle='rgba(6,8,13,.6)'; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation='destination-out'; g.translate(o.x/4,(o.y-(side?50:70))/4); g.scale(1,side?.62:.86);
  q=g.createRadialGradient(0,0,14,0,0,side?70:60); q.addColorStop(0,'rgba(0,0,0,1)'); q.addColorStop(.5,'rgba(0,0,0,.8)'); q.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=q; g.fillRect(-200,-300,400,600);
  g.globalCompositeOperation='source-over'; g.setTransform(1,0,0,1,0,0); g.translate(o.x/4,o.y/4+3); g.scale(1,.3); q=g.createRadialGradient(0,0,4,0,0,side?66:52); q.addColorStop(0,'rgba(255,196,118,.5)'); q.addColorStop(.55,'rgba(240,160,80,.24)'); q.addColorStop(1,'rgba(220,130,60,0)'); g.fillStyle=q; g.fillRect(-200,-200,400,400); return cache[k]=c; }
/* the wet ground gives the bug back once, as one picture, softer the further down it goes */
function mirror(B){ if(mk.mir&&mk.mir.B===B) return mk.mir; var k=1.2, w=Math.ceil((B.x1-B.x0+24)*k), h=Math.ceil(120*k), c=mk2(w,h), g=c.getContext('2d'), q; g.save(); g.scale(k,-k); g.translate(12-B.x0,0); drawBug(g,B,0,0,1,1,{t:0,lid:0,perk:1}); g.restore(); g.globalCompositeOperation='destination-in'; q=g.createLinearGradient(0,0,0,h*.6); q.addColorStop(0,'rgba(0,0,0,.42)'); q.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=q; g.fillRect(0,0,w,h); return mk.mir={c:c,B:B,k:k}; }
function drawMake(g){ var c=stage3(), B=mk.B, x=c.x,y=c.y,s=c.s, fit=Math.min(s,(side?420:356)/(B.x1-B.x0)), p={t:mk.t,lid:1,asm:null}, M; s=fit; c.x-=(B.x0+B.x1)/2*s; x=c.x; 
  if(mk.phase==='fly'){ p.asm=asm; p.t=0; p.sy=1-(mk.jolt||0)*.05; p.sx=1+(mk.jolt||0)*.04; }
  else if(mk.phase==='shake'){ var u=mk.s/FEEL.rattle; if(u<1){ var a=(1-u); p.rot=Math.sin(mk.s*52)*.11*a; x+=Math.sin(mk.s*61)*7*a; p.sy=1+Math.sin(mk.s*44)*.05*a; p.flap=a; p.lid=1; } else { var v=(mk.s-FEEL.rattle)/.75; p.lid=v<.25?1-v*4:0; p.perk=1; p.lx=mix(.9,-.12,out(cl((v-.3)/.4,0,1))); p.ly=.1; } }
  else if(mk.phase==='show'){ var w=mk.s-FEEL.rattle-.75, j=w<.5?Math.sin(w/.5*3.1416):0; y-=j*26*(calm?.3:1); p.sy=1+j*.07-(w>.5&&w<.66?.09:0); p.sx=2-p.sy; p.flap=j>.1?1:(w%5>4.4?.8:0); p.lx=-.12+Math.sin(w*.7)*.1; p.ly=.12; p.lid=(w%3.1>2.96)?1:0; p.perk=1; p.tap=w%5<.7&&w>2; }
  else if(mk.phase==='walk'){ var e=cl(mk.wt/1.9,0,1), z=Z(), tx=side?500:300, ty=side?z.y0+44:z.y0+40; e=e*e*(3-2*e); x=mix(c.x,tx,e); y=mix(c.y,ty,e); s=mix(s,bugSize(ty),e); p.walk=1; p.lid=0; p.t=mk.t; p.lx=.5; }
  walkShade(g,B,x,c.y+(mk.phase==='walk'?y-c.y:0),s); if(mk.phase!=='fly'){ M=mirror(B); g.drawImage(M.c,x+(B.x0-12)*s,(mk.phase==='walk'?y:c.y)+1,M.c.width/M.k*s,M.c.height/M.k*s*.8); } drawBug(g,B,x,y,s,1,p); mk.pos={x:x,y:y}; }

/* ==================== THE LOOP, THE THUMB, THE FEW WORDS ==================== */
function lamp(dt){ if(calm){ flick=1; return; } flickT-=dt; if(flickT<0){ flickT=mk?9:3+Math.random()*7; buzzes=.5+Math.random()*.5; if(st!=='away') sfx('lamp',.35); } if(buzzes>0){ buzzes-=dt; flick=mix(flick,Math.sin(now*31)>.1&&Math.sin(now*17)>-.5?.94:.52,1-Math.exp(-30*dt)); } else flick=mix(flick,1,1-Math.exp(-12*dt)); }
var buzzes=0, idle=0, wants={};
function frame(t){ requestAnimationFrame(frame); if(H.tick) H.tick(t); if(!ready) return; pace(t-last); var dt=cl((t-last)/1000,0,.05); last=t; if(st==='away'){ if(++idle%3||document.body.classList.contains('job')) return; dt*=1; } tickAll(dt); }
function tickAll(dt){ now+=dt; lamp(dt); trauma=Math.max(0,trauma-FEEL.shakeFall*dt); dim=mix(dim,st==='away'||st==='room'&&!ROOM.lit()?1:0,1-Math.exp(-9*dt));
  if(shut>0&&st==='home'&&(shut-=dt)<=0) lidOn=false;
  var was=lid; if(lidOn){ lidV+=(26*(1-lid)-lidV*3.2)*dt*4; lid+=lidV*dt; if(lid>1){ lid=1; if(lidV>.6){ sfx('bin',.8); shakeUp(.25); } lidV=0; } } else { lid=lid>.02?Math.max(0,lid-dt*(.7+(1-lid)*3.4)):0; if(was>.02&&lid<=.02){ lid=0; sfx('bin',.9); shakeUp(.2); buzz(FEEL.buzzBig); } }
  letters=mix(letters,(st==='home')&&!lidOn?1:0,1-Math.exp(-(st==='home'?6:11)*dt)); if(letters<.01) letters=0;
  if(st==='room'){ ROOM.tick(dt); for(var fi=fx.length-1;fi>=0;fi--){ var ff=fx[fi]; ff.t+=dt; if(ff.k==='drop'){ ff.vz-=900*dt; ff.z+=ff.vz*dt; ff.x+=ff.vx*dt; ff.y+=ff.vy*dt; } if(ff.t>=ff.l) fx.splice(fi,1); } }
  else if(st!=='away'){ var h=dt/2; step(h); step(h); if(st==='home'){ carry(); stepBugs(dt); } if(st==='make') stepMake(dt);
    if(st==='dig'&&dig){ if(dig.wait>0){ dig.wait-=dt; if(dig.wait<=0) tip(dig.first?FEEL.first:FEEL.heap,3); }
      else if(dig.over){ dig.end-=dt; if(dig.end<=0) endDig(); } else if(!dig.first&&dig.cb){ dig.t-=dt; if(dig.t<=0){ dig.t=0; endDig(); } if(clockEl&&Math.ceil(dig.t)!==dig.shown){ dig.shown=Math.ceil(dig.t); clockEl.textContent=dig.shown; if(dig.shown<=5&&dig.shown>0) sfx('tick',.5); } } } }
  draw(dt); }
function down(e){ if(!ready||st==='away') return; var q=toBase(e.clientX,e.clientY); ptr.x=q.x; ptr.y=q.y; ptr.on=true; if(e.preventDefault&&e.cancelable) e.preventDefault(); H.wake();
  if(st==='room'){ try{ cv.setPointerCapture(e.pointerId); }catch(x){} ROOM.down(q); return; }
  if(st==='make'){ skipMake(); return; }
  if(st==='home'){ var i,b; for(i=bugs.length-1;i>=0;i--){ b=bugs[i]; if(!b.fall&&Math.abs(q.x-b.x)<62&&q.y<b.y+14&&q.y>b.y-96){ press={b:b,x:q.x,y:q.y,t:now}; try{ cv.setPointerCapture(e.pointerId); }catch(x){} return; } }
    var z=Z(); if(q.y<z.front&&Math.abs(q.x-z.bx)<z.bw*.62&&q.y>z.by-90||H.fresh()){ H.dig(); return; } }
  var p=pickAt(q.x,q.y); if(!p){ return; }
  held=p; p.touched=1; p.held=true; p.lt=0; p.o=++zTop; p.gx=q.x-p.x; p.gy=q.y-p.y; p.vx=p.vy=0; p.z=0; p.vz=0; sfx('lift',.5+.1*p.f.m,1.25-.1*p.f.m,p.x); buzz(p.j.f==='heavy'?22:FEEL.buzz); if(p.j.f==='heavy') p.wob=.8; pushOff(p,p.j.f==='heavy'?100:0); try{ cv.setPointerCapture(e.pointerId); }catch(x){} }
var press=null;
function carry(){ if(press&&!press.b.held&&(Math.abs(ptr.x-press.x)+Math.abs(ptr.y-press.y)>9||now-press.t>.26)) grab(press.b,ptr); if(press&&press.b.held){ press.b.px=ptr.x; press.b.py=ptr.y; } }
function move(e){ if(!ptr.on) return; var q=toBase(e.clientX,e.clientY); ptr.x=q.x; ptr.y=q.y; if(st==='room') ROOM.move(q); }
function up(){ ptr.on=false; if(st==='room'){ press=null; ROOM.up(ptr); return; }
  if(press){ var b=press.b; press=null; if(b.held){ b.floor=cl(b.y+6,Z().y0+20,roamY()); let_go(b); } else if(st==='home'){ b.hop=1; b.nap=0; b.napping=0; b.wait=1.6; sfx('hello',.6,1.1,b.x); buzz(10); line(b.name+', level '+b.lvl,true,2.4); } return; }
  if(!held) return; var p=held, f=p.f, v; held=null; p.held=false; p.vx*=f.thr; p.vy*=f.thr; v=Math.sqrt(p.vx*p.vx+p.vy*p.vy); if(v>f.max){ p.vx*=f.max/v; p.vy*=f.max/v; v=f.max; } p.z=(p.lift||0)*f.up*.8+4; p.vz=60+v*.26/Math.sqrt(f.m); p.vr=cl(p.vx*.009/f.m+p.vr*.4,-14,14); if(v>420) sfx('toss',cl(v/1500,.2,.7),1,p.x); p.k2=0; }
var lineT=0;
function line(t,on,secs){ if(!lineEl) return; clearTimeout(lineT); lineEl.textContent=t||''; lineEl.classList.toggle('on',!!(on&&t)); if(secs) lineT=setTimeout(function(){ lineEl.classList.remove('on'); },secs*1000); }
function ui(){ if(!document.body) return; var b=document.body.classList; ['home','dig','after','make','away','room'].forEach(function(s){ b.toggle('al-'+s,st===s); }); b.toggle('al-show',st==='make'&&mk&&mk.phase==='show'); b.toggle('al-clock',st==='dig'&&dig&&!dig.first); }

window.LB_ALLEY={
  boot:function(h){ H=h; cv=el('alley'); cx=cv.getContext('2d'); lineEl=el('a-line'); clockEl=el('a-clock'); plaqueEl=el('a-plaque'); try{ calm=matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){}
    layout(); window.addEventListener('resize',function(){ var s0=side; layout(); if(ROOM&&st==='room') ROOM.lay(); if(s0!==side){ pieces.forEach(function(p){ var a=side?(p.y-500)/296:(p.x-92)/716; if(side){ var ny=mix(206,384,cl(p.x/412,0,1)); p.x=mix(92,808,cl(a,0,1)); p.y=ny; } else { var nx=mix(24,388,cl((p.y-206)/178,0,1)); p.y=mix(500,796,cl(a,0,1)); p.x=nx; } p.pour=null; }); finds.forEach(function(f){ if(f.under){ f.x=f.under.x+Math.cos(f.a)*f.under.r*.5; f.y=f.under.y+Math.sin(f.a)*f.under.r*.36; } }); bugs.forEach(function(b){ var z=Z(); b.x=mix(z.x0+20,z.x1-20,Math.random()); b.y=mix(z.y0+30,z.y1-20,Math.random()); b.wait=1; }); } });
    cv.addEventListener('pointerdown',down); cv.addEventListener('pointermove',move); cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
    onReady.push(function(){ litter(); if(H.onReady) H.onReady(); ui(); }); load(h.base||''); ui(); requestAnimationFrame(frame); },
  screen:function(id){ if(press){ if(press.b.held) let_go(press.b); press=null; }
    if(ROOM&&ready&&ROOM.has(id)){ if(mk||dig){ mk=null; dig=null; finds=[]; lidOn=false; } st='room'; dim=1; trauma=0; fx=[]; line('',false); if(plaqueEl) plaqueEl.classList.remove('on'); ROOM.enter(id); ui(); return; } if(ROOM) ROOM.enter(null);
    if(st==='room'){ dim=.9; fx=[]; } if(id==='s-dig'||id==='s-mint'){ dim=0; if(st==='away') st='home'; ui(); return; } if(id==='s-home'){ if(st!=='home'){ st='home'; lidOn=false; mk=null; dig=null; finds=[]; if(!pieces.length||pieces.length>10) litter(); tidy(); } } else { st='away'; line('',false); if(plaqueEl) plaqueEl.classList.remove('on'); } ui(); },
  startDig:startDig, leave:function(){ if(st==='dig') endDig(true); else { lidOn=false; litter(); goHome(); } }, startMake:function(){ lidOn=false; startMake([]); }, keep:keep, setBugs:setBugs, picture:picture, line:line,
  ok:function(){ return ready; }, failed:function(){ return failed; }, state:function(){ return {st:st,pieces:pieces,finds:finds,dig:dig,mk:mk,bugs:bugs,side:side,flick:flick,lid:lid}; }, base2screen:function(x,y){ return {x:x*S+ox,y:y*S+oy}; },
  room:function(r){ ROOM=r; },
  kit:{cl:cl,mix:mix,out:out,back:back,R:R,mk2:mk2,el:el,sfx:sfx,buzz:buzz,cut:cut,sp:sp,shadow:shadow,star:star,plan:plan,drawBug:drawBug,walkShade:walkShade,fitted:fitted,splash:splash,drawFx:drawFx,habit:habit,grab:grab,hang:hang,feet:feet,letGo:let_go,tumble:tumble,mood:mood,zed:zed,file:function(n){ return ATLAS.files[n]; },
    want:function(n,f){ if(img[n]) return img[n]; if(!wants[n]){ wants[n]=1; var i=new Image(); i.onload=function(){ img[n]=i; }; i.onerror=function(){ wants[n]=2; }; i.src=(H.base||'')+ATLAS.files[n]; } return null; }, lost:function(n){ return wants[n]===2; },
    v:function(){ return {W:W,H:Hh,S:S,ox:ox,oy:oy,BW:BW,BH:BH,side:side,now:now,calm:calm,D:D}; }, ptr:ptr, fx:function(){ return fx; }, setDim:function(d){ dim=d; }, shake:shakeUp},
  FEEL:FEEL, JUNK:JUNK, plan:plan, drawBug:drawBug, step:tickAll, home:function(){ lidOn=false; }, hits:hits
};
})();
