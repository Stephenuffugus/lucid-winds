/* rooms.js: the rest of the alley. The shelf where every bug you own lives, the bottle cap you look at one on, the wall with the
   jobs taped to it and the dumpster with its five challengers. They are painted on the same canvas as the dig (alley.js) under the
   same lamp and the same rain; words and buttons lie over it in #rooms. index.html still owns every rule, price and save: the old
   screens are laid out underneath and these rooms read them and press their buttons. ES5, no libraries. */
(function(){
'use strict';
var A=window.LB_ALLEY; if(!A||!A.kit) return;
var K=A.kit, cl=K.cl, mix=K.mix, sfx=K.sfx, sp=K.sp, cut=K.cut;
var RM={'s-dex':'shelf','s-spec':'close','s-block':'wall','s-dump':'dump','s-arena':'dump'};
var scr=null, room='', box=null, V=null, vt=0,vb=915,vl=0,vr=412, T=0, bugs=[], page=0, pages=1, press=null, swipe=null, from=null, C=null, big=false;
var INK={COMMON:'#46515d',UNCOMMON:'#1d6638',RARE:'#1a5286',EPIC:'#602d8c',LEGENDARY:'#855500',MYTHIC:'#9e3016',COSMIC:'#12161c'};
var HABIT=['Naps under the lamp','Chases the drip','Hides in a tin','Hoards bottle caps'];
/* feet of the twelve places on the shelf, the sunny spot on top, and the planks a dropped bug can land on */
var SHELF={up:{rows:[272,422,572,722],x:[[77,207,336],[77,207,336],[77,207,336],[77,207,336]],lamp:[214,128],w:112,h:112,ground:836},
  side:{rows:[204,352],x:[[95,239,389,540,683,827],[92,240,383,534,683,821]],lamp:[566,70],w:122,h:106,ground:404}};
var CAP={up:[206,456],side:[262,304]};
var BIN={up:{x:[52,129,206,283,360],rim:371,plate:[62,418,288,132],lid:[84,160,244,72],h:74,w:92,me:[206,748],foe:[206,376],mine:[206,664]},
  side:{x:[350,480,610,740,870],rim:176,plate:[414,198,392,96],lid:[446,46,328,52],h:78,w:120,me:[176,330],foe:[806,180],mine:[146,336]}};
function sd(){ return V.side?'side':'up'; }
function file(n){ return 'url('+K.file(n)+')'; }
function esc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
function low(t){ t=String(t).toLowerCase(); return t.charAt(0).toUpperCase()+t.slice(1); }
function $(i){ return document.getElementById(i); }
function press_(id){ var b=$(id); if(b) b.click(); }
function view(){ V=K.v(); vt=-V.oy/V.S; vb=vt+V.H/V.S; vl=-V.ox/V.S; vr=vl+V.W/V.S; if(box) box.style.transform='translate('+V.ox+'px,'+V.oy+'px) scale('+V.S+')'; }
function put(css,html,cls){ return '<div class="'+(cls||'')+'" style="'+css+'">'+(html||'')+'</div>'; }
function at(x,y,w,h){ return 'left:'+x.toFixed(1)+'px;top:'+y.toFixed(1)+'px;width:'+w.toFixed(1)+'px;height:'+h.toFixed(1)+'px;'; }
function btn(id,txt,x,y,w,h,cls,more){ return '<button id="'+id+'" class="plate rb '+(cls||'')+'" style="'+at(x,y,w,h)+(more||'')+'">'+txt+'</button>'; }
function capBtn(id,dir,x,y,name){ return '<button id="'+id+'" class="rcap" aria-label="'+name+'" style="'+at(x-32,y-28,64,56)+'"><canvas width="128" height="80"></canvas><i class="'+(dir<0?'l':'r')+'"></i></button>'; }
function paintCaps(){ var c=box.querySelectorAll('.rcap canvas'), i; for(i=0;i<c.length;i++) c[i].getContext('2d').drawImage(cut('x_cap',1,'#ffb54a'),0,0,128,80); }
function on(id,f,snd){ var b=$(id); if(b) b.onclick=function(e){ e.stopPropagation(); sfx(snd||'tick',.6,1,206); K.buzz(8); f(); }; }
function dex(){ return SAVE.dex||[]; }
function mk(b,i){ return {i:i,cb:b.cb,lvl:lvlOf(b),grade:b.grade,name:BUG_ENGINE.bugName(b.cb),x:0,y:0,hx:0,hy:0,dir:1,t:(parseInt(b.cb.substr(40,3),16)%97)/9,ht:K.habit(b.cb),q:(parseInt(b.cb.substr(44,2),16)%100)/100,dist:0,wk:0}; }
function headR(B){ return B.head.r||24; }
function planOf(b){ return K.plan(b.cb,b.lvl); }
function fit(b,w,h){ var B=planOf(b); return Math.min(1.9,w/(B.x1-B.x0),h/(B.G-B.y0)); }

/* ==================== THE SHELF ==================== */
function order(){ var d=dex(); return dexOrder(d).filter(function(i){ if(DEX_FILTER<0) return true; var f=famOf(d[i].cb); return f&&f.wing===DEX_FILTER; }); }
function stock(){
  var o=order(), d=dex(), q=SHELF[sd()], old={}, n=0, list, lamp=false, r, c, places=[], free=[]; bugs.forEach(function(b){ old[b.cb]=b; });
  pages=Math.max(1,Math.ceil((o.length+(DEX_FILTER<0?1:0))/12)); page=cl(page,0,pages-1); list=o.slice(page*12,page*12+12);
  for(r=0;r<q.rows.length;r++) for(c=0;c<q.x[r].length;c++) places.push([q.x[r][c],q.rows[r]]);
  bugs=list.map(function(i){ var b=old[d[i].cb]&&old[d[i].cb].room==='shelf'?old[d[i].cb]:mk(d[i],i), pl; b.i=i; b.lvl=lvlOf(d[i]); b.room='shelf';
    if(b.ht===0&&!lamp){ lamp=true; pl=q.lamp; b.sun=true; } else { b.sun=false; pl=places[n++]; }
    if(b.side!==V.side||b.hx!==pl[0]||b.hy!==pl[1]){ b.held=false; b.fall=b.tween=null; b.stay=0; b.x=b.hx=pl[0]; b.y=b.hy=pl[1]; b.side=V.side; b.home=true; b.dir=b.q>.5?1:-1; if(b.x>vr-90) b.dir=-1; if(b.x<vl+90) b.dir=1; }
    b.s=b.sun?fit(b,q.w,V.side?56:78):fit(b,q.w,q.h); if(b.ht===2) b.s=Math.min(b.s*1.05,23/headR(planOf(b))); if(b.ht===3) b.s*=.88; if(b.ht===0) b.s*=.86; return b; });
  free=places.slice(n); C={free:free};
}
function shelfUI(){
  var d=dex(), h='', best=-1, bn='', s=V.side, y; d.forEach(function(b){ var g=GRADES.indexOf(b.grade); if(g>best){ best=g; bn=b.grade; } });
  var tally=d.length?'<b>'+d.length+(d.length===1?' bug':' bugs')+'</b><span>Best one is <em style="color:'+INK[bn]+'">'+low(bn)+'</em></span>':'<b>Nobody home</b><span>Make a bug and it moves in here</span>';
  if(s){ h+=btn('r-back','Back',vl+12,vt+8,104,48); h+='<button id="r-tally" class="rcard" style="'+at(vl+126,vt+4,282,54)+'background-image:'+file('p_strip')+'">'+tally+'</button>'; if(pages>1) h+=capBtn('r-prev',-1,vr-160,vt+32,'Shelf before')+put(at(vr-128,vt+14,60,36),(page+1)+' of '+pages,'rnum')+capBtn('r-next',1,vr-38,vt+32,'Next shelf'); }
  else { h+=btn('r-back','Back',vl+10,vb-68,104,56); h+='<button id="r-tally" class="rcard" style="'+at(vl+122,vb-74,vr-vl-132,66)+'background-image:'+file('p_strip')+'">'+tally+'</button>'; y=vb-112; if(pages>1) h+=capBtn('r-prev',-1,vl+110,y,'Shelf before')+put(at(vl+150,y-18,vr-vl-300,36),(page+1)+' of '+pages,'rnum')+capBtn('r-next',1,vr-110,y,'Next shelf'); }
  if(!d.length) h+=put(at(s?250:46,s?120:330,s?410:320,s?150:140)+'background-image:'+file('p_sign'),'<b>This shelf is empty</b><span>Lift the lid in the alley, find some junk, and the bug you make lives here.</span>','rcard sign');
  if(big) h+=tallyCard();
  box.innerHTML=h; paintCaps(); on('r-back',function(){ press_('b-dex-back'); }); on('r-prev',function(){ turn(-1); }); on('r-next',function(){ turn(1); });
  on('r-tally',function(){ if(d.length){ big=true; sfx('lift',.5,1.2,206); shelfUI(); } }); if(big) tallyOn();
}
function tallyCard(){
  var s=V.side, w=s?620:384, h=s?344:470, x=(vl+vr-w)/2, y=(vt+vb-h)/2, d=dex(), n={}, W={}, H={}, L={}, fc=[0,0,0,0], q=''; d.forEach(function(b){ n[b.grade]=(n[b.grade]||0)+1; var f=famOf(b.cb); if(f){ W[f.wing]=1; H[f.head]=1; L[f.tail]=1; fc[f.wing]++; } });
  q+='<div class="tg">'+GRADES.map(function(g){ return '<div class="'+(n[g]?'':'no')+'" style="color:'+INK[g]+'"><b>'+(n[g]||0)+'</b>'+low(g)+'</div>'; }).join('')+'</div>';
  q+='<div class="tf"><span>Wings <b>'+Object.keys(W).length+' of 4</b></span><span>Heads <b>'+Object.keys(H).length+' of 4</b></span><span>Tails <b>'+Object.keys(L).length+' of 4</b></span></div>';
  q+='<div class="tl">Show me</div><div class="tb">'+['All','Veil','Dragon','Shell','Walk'].map(function(t,i){ return '<button data-f="'+(i-1)+'" class="'+(DEX_FILTER===i-1?'on':'')+'">'+t+'<small>'+(i?fc[i-1]:d.length)+'</small></button>'; }).join('')+'</div>';
  q+='<div class="tl">First on the shelf</div><div class="tb">'+[['new','Newest'],['grade','Rarest'],['level','Strongest']].map(function(t){ return '<button data-s="'+t[0]+'" class="'+(DEX_SORT===t[0]?'on':'')+'">'+t[1]+'</button>'; }).join('')+'</div>';
  return '<div id="r-shade"></div><div class="tally'+(s?' s':'')+'" style="'+at(x,y,w,h)+'background-image:'+file('p_tag')+'">'+q+'</div>'+btn('r-shut','Put it back',x+w/2-90,y+h-(s?18:26),180,56,'amber');
}
function tallyOn(){ var i, b=box.querySelectorAll('.tb button'); for(i=0;i<b.length;i++) (function(e){ e.onclick=function(ev){ ev.stopPropagation(); sfx('tick',.6,1.1,206); if(e.hasAttribute('data-f')) DEX_FILTER=+e.getAttribute('data-f'); else DEX_SORT=e.getAttribute('data-s'); page=0; paintDex(); }; })(b[i]); on('r-shut',shut,'cork'); $('r-shade').onclick=shut; }
function shut(){ big=false; shelfUI(); }
function turn(n){ var p=cl(page+n,0,pages-1); if(p===page){ sfx('tick',.3,.7,206); return; } page=p; bugs=[]; K.setDim(.85); stock(); shelfUI(); }

function arc(b,x,y,secs,up,then){ b.tween={x0:b.x,y0:b.y,x1:x,y1:y,t:0,l:secs,up:up,then:then}; b.dir=x<b.x?-1:x>b.x?1:b.dir; }
function floorAt(y){ var q=SHELF[sd()], r=q.rows.concat([q.ground]), i; if(y<(V.side?q.lamp[1]:q.lamp[1])-10) return q.lamp[1]; for(i=0;i<r.length;i++) if(r[i]>y-26) return r[i]; return q.ground; }
/* the same small body for every bug in every room */
function body(b,dt){
  b.t+=dt; b.hop=(b.hop||0)*Math.exp(-5*dt); b.sq=(b.sq||0)*Math.exp(-11*dt); b.met=Math.max(0,(b.met||0)-dt); b.see=0;
  if(b.held){ K.hang(b,dt); K.feet(b,planOf(b),b.s); return true; }
  if(b.tween){ var w=b.tween, u; w.t+=dt; u=cl(w.t/w.l,0,1); b.x=mix(w.x0,w.x1,u); b.y=mix(w.y0,w.y1,u)-Math.sin(u*3.1416)*w.up; b.sw=0; if(u>=1){ b.tween=null; b.sq=1; b.y=w.y1; sfx('tick',.4,.95,b.x); if(w.then) w.then(); } return true; }
  if(b.fall){ var r=K.tumble(b,dt,b.floor,b.lo,b.hi); if(r===2) b.stay=b.keepStay||7; return true; }
  return false;
}
function amble(b,dt,x,v){ var d=x-b.x; if(Math.abs(d)<2){ b.wk=mix(b.wk,0,1-Math.exp(-10*dt)); return true; } b.dir=d<0?-1:1; b.wk=mix(b.wk,1,1-Math.exp(-10*dt)); var s=Math.min(Math.abs(d),v*dt); b.x+=b.dir*s; b.dist+=s; return false; }
function rouse(b){ b.nap=0; b.up=5; b.duck=0; b.hide=0; }
function shelfTick(dt){
  var i,j;
  for(i=0;i<bugs.length;i++){ var b=bugs[i]; if(body(b,dt)) continue; b.up=Math.max(0,(b.up||0)-dt);
    if(b.stay>0){ b.stay-=dt; b.wk=mix(b.wk,0,1-Math.exp(-10*dt)); if(b.stay<=0&&(Math.abs(b.x-b.hx)>24||Math.abs(b.y-b.hy)>8)){ b.home=false; arc(b,b.hx,b.hy,.62,70+Math.abs(b.y-b.hy)*.3,(function(b){ return function(){ b.home=true; }; })(b)); sfx('keep',.3,1.5,b.x); } else if(b.stay<=0) b.home=true; continue; }
    var u=(b.t*.1+b.q)%1;
    if(b.ht===0){ b.nap=mix(b.nap||0,b.up>0?0:1,1-Math.exp(-2.5*dt)); b.wk=0; }
    else if(b.ht===1){ if(!b.dr){ b.dw=(b.dw==null?1+b.q*3:b.dw)-dt; if(b.dw<=0) b.dr={x:b.hx+(b.x>b.hx?-1:1)*(10+b.q*16),t:0}; amble(b,dt,b.x,1); }
      else { b.dr.t+=dt; var there=amble(b,dt,b.dr.x,46); if(b.dr.t>.95){ K.splash(b.dr.x,b.hy-2,.3,13); sfx('tick',.16,1.9,b.x); b.hop=.9; b.wet=1; b.dr=null; b.dw=3.2+b.q*3; } } b.wet=(b.wet||0)*Math.exp(-3*dt); }
    else if(b.ht===2){ b.hide=mix(b.hide||0,b.up>0||u>.3&&u<.86?0:1,1-Math.exp(-7*dt)); b.wk=0; b.x=b.hx; }
    else { var k=u<.5?0:1; if(b.k!==k){ b.k=k; if(k) b.push=1; } if(k){ if(amble(b,dt,b.hx+10,22)&&b.push){ b.push=0; b.nudge=1; b.dir=1; sfx('cap',.18,1.1,b.x); } } else if(amble(b,dt,b.hx-12,22)) b.dir=u>.25?1:-1; b.nudge=(b.nudge||0)*Math.exp(-5*dt); }
  }
  for(i=0;i<bugs.length;i++) for(j=0;j<i;j++){ var a=bugs[i], c=bugs[j]; if(a.held||c.held||a.fall||c.fall||a.tween||c.tween||Math.abs(a.y-c.y)>40||Math.abs(a.x-c.x)>(V.side?120:104)||!(a.stay>0||c.stay>0)) continue;
    a.dir=c.x>a.x?1:-1; c.dir=-a.dir; a.see=c.see=1; room4(a,c,dt); if(!a.met){ a.met=c.met=6; a.hop=.9; c.hop=.7; rouse(a); rouse(c); sfx('hello',.4,1.3,a.x); sfx('hello',.3,.95,c.x); } if(a.stay>0) c.up=Math.max(c.up||0,1); else a.up=Math.max(a.up||0,1); }
}
/* two on one plank shuffle apart until they stand nose to nose; a bug in a bed or a tin stays put and the visitor moves */
function wide(b){ var B=planOf(b); return b.ht===2&&!(b.stay>0)?36:(B.x1-B.x0)*b.s*.46; }
function room4(a,c,dt){ var gap=wide(a)+wide(c), d=Math.abs(a.x-c.x), m=gap-d, A=a.stay>0||a.ht%2===1, Q=c.stay>0||c.ht%2===1, l=vl+44, r=vr-44; if(m<=0) return; m=m*(1-Math.exp(-7*dt))/((A?1:0)+(Q?1:0)||1); if(A) a.x=cl(a.x-a.dir*m,l,r); if(Q) c.x=cl(c.x-c.dir*m,l,r); }
function spr(g,n,x,y,w,o){ o=o||{}; var s=sp(n), h=w*s[4]/s[3], c=cut(n,w*V.S*V.D/s[3]>.45?1:.4,o.tint,o.shade); g.save(); g.translate(x,y); if(o.rot) g.rotate(o.rot); g.drawImage(c,-w/2,o.mid?-h/2:-h,w,h); g.restore(); }
function drawShelf(g){
  var q=SHELF[sd()]; C.free.forEach(function(p,i){ var n='c_'+(i%4), w=V.side?92:88, s=sp(n), h=w*s[4]/s[3]; g.globalAlpha=.62; g.drawImage(cut(n,1),p[0]-w/2,p[1]-h-6,w,h); g.globalAlpha=1; });
  bugs.forEach(function(b){ if(b.ht===0) { var w=b.sun?96:100; K.walkShade(g,planOf(b),b.hx,b.hy,b.s); spr(g,'n_bed',b.hx,b.hy+7,w*1.1); }
    if(b.ht===3) for(var c=0;c<3;c++) spr(g,'x_cap',b.hx+40+(c===2?-8:c*-17+2)+(b.nudge||0)*8*(b.home?1:0),b.hy+6-(c===2?9:0),21,{tint:['#ff9a5a','#7fd8cf','#ffd37a'][c]}); });
  bugs.forEach(function(b){ if(!b.held&&!b.fall&&!b.tween&&!(b.stay>0)) one(g,b); });
  bugs.forEach(function(b){ if(b.stay>0&&!b.held&&!b.fall&&!b.tween) one(g,b); });
  bugs.forEach(function(b){ if(b.held||b.fall||b.tween) one(g,b); });
  K.drawFx(g);
}
function one(g,b){
  var B=planOf(b), p=K.mood(b), away=b.held||b.fall||b.tween||b.stay>0;
  if(b.dr){ var u=cl((b.dr.t-.5)/.45,0,1), y0=b.hy-(V.side?112:116); g.globalAlpha=.9; g.fillStyle='#cfe6ee'; var yy=u>0?mix(y0,b.hy-4,u*u):y0+b.dr.t*4; g.beginPath(); g.moveTo(b.dr.x,yy-6-u*4); g.quadraticCurveTo(b.dr.x+3.4,yy,b.dr.x,yy+2.6); g.quadraticCurveTo(b.dr.x-3.4,yy,b.dr.x,yy-6-u*4); g.fill(); g.globalAlpha=1; p.ly=-.8; p.lx=cl((b.dr.x-b.x)*b.dir/30,-1,1); }
  if(b.wet>.1) p.rot=(p.rot||0)+Math.sin(b.t*40)*.07*b.wet;
  if(away){ if(b.fall||b.held||b.tween) g.globalAlpha=.6; K.walkShade(g,B,b.held?b.fx:b.x,b.held?floorAt(b.y):b.fall?b.floor:b.y,b.s*(b.held?.8:1)); g.globalAlpha=1; if(b.tween){ p.flap=1; p.kick=.6; } K.drawBug(g,B,b.x,b.y-Math.abs(Math.sin(b.t*9))*(b.hop||0)*18,b.s,b.dir,p); }
  else if(b.ht===0){ p.walk=0; K.drawBug(g,B,b.x,b.y-7,b.s,b.dir,p); bed(g,b); if(b.nap>.5) K.zed(g,b,b.x+b.dir*B.head.x*b.s,b.y-10+(B.y0-B.G)*b.s*.8); }
  else if(b.ht===2){ var w=72, h=w*250/196, cy=b.hy-h*.845, s=sp('n_tin'); K.walkShade(g,B,b.hx,b.hy,b.s*.8); var tint=['#ffffff','#ffb9a0','#ffe0a0'][Math.floor(b.q*2.99)]; spr(g,'n_tin',b.hx,b.hy+3,w,{tint:tint}); p.walk=0; p.sy=1; p.lid=Math.max(b.t%4.3<.13?1:0,(b.hide||0)*.3); if(b.up>0) p.kick=.35;
    var R0=headR(B)*b.s, ty=cy-mix(R0*1.25+16,-R0*.15,b.hide||0)+Math.sin(b.t*2)*1.2-(b.hop||0)*10; g.save(); g.beginPath(); g.moveTo(b.hx-110,cy); g.lineTo(b.hx-110,cy-190); g.lineTo(b.hx+110,cy-190); g.lineTo(b.hx+110,cy); g.lineTo(b.hx+w*.44,cy+2); g.ellipse(b.hx,cy+2,w*.44,h*.13,0,0,3.1416,false); g.closePath(); g.clip(); peek(g,B,b.hx+b.dir*3,ty,b.s,b.dir,-1.38+Math.sin(b.t*1.1)*.05,p); g.restore(); }
  else { K.walkShade(g,B,b.x,b.y,b.s); K.drawBug(g,B,b.x,b.y-Math.abs(Math.sin(b.t*9))*(b.hop||0)*14,b.s,b.dir,p); }
}
/* a bug standing on its tail so only the head and shoulders show: hx,hy is where the head goes */
function peek(g,B,hx,hy,s,d,r,p){ var a=B.head.x*s, b=(B.head.y-B.G)*s; p.rot=r; K.drawBug(g,B,hx-d*(a*Math.cos(r)-b*Math.sin(r)),hy-(a*Math.sin(r)+b*Math.cos(r)),s,d,p); }
function bed(g,b){ var w=(b.sun?96:100)*1.1, s=sp('n_bed'), h=w*s[4]/s[3]; g.save(); g.beginPath(); g.rect(b.hx-w,b.hy+7-h*.42,w*2,h); g.clip(); spr(g,'n_bed',b.hx,b.hy+7,w); g.restore(); }

/* ==================== ONE BUG, ON A BOTTLE CAP ==================== */
function closeIn(){
  var d=dex(), i=SPEC, b=d[i]; if(!b) return; var c=CAP[sd()], m=mk(b,i); m.s=fit(m,V.side?300:326,V.side?218:262); m.room='close'; m.lo=c[0]-60; m.hi=c[0]+60; m.floor=c[1]; m.x=from?from[0]:(C&&C.way<0?vl-120:vr+120); m.y=from?cl(from[1],vt+80,vb-40):c[1]-60; m.keepStay=.01; m.idle=0;
  arc(m,c[0],c[1],V.calm?.01:.56,from?120:70,function(){ sfx('cap',.8,1,c[0]); sfx('hello',.6,1,c[0]); K.shake(.12); m.hop=.6; }); m.dir=1; from=null; bugs=[m]; C={b:m,flip:false}; closeUI();
}
function tagHTML(D,b,m){
  var f=D.f, st=f?'<div class="kn"><span><b>'+f.maxhp+'</b>Health</span><span><b>'+f.atk+'</b>Attack</span><span><b>'+f.def+'</b>Guard</span><span><b>'+f.spd+'</b>Speed</span></div>':'';
  var parts=D.gr.marks.length?D.gr.marks.join(', '):'A plain grub, nothing grown in';
  return '<div class="kt" style="color:'+INK[b.grade]+';border-color:'+INK[b.grade]+'">'+low(b.grade)+'</div><div class="fit"><div class="k1">'+esc(D.id.name)+'</div><div class="k2">'+esc(D.id.species)+(f?'. '+esc(f.type+(f.type2?' and '+f.type2:'')):'')+'</div>'+st
    +'<div class="k3"><b>Level '+D.lvl+'</b>'+(D.wins?' with '+D.wins+(D.wins===1?' win':' wins'):'')+'. '+HABIT[m.ht]+'.</div><div class="k3"><b>Parts</b> '+esc(low(parts))+'.</div>'
    +'<div class="k4">'+esc(D.id.lore)+'</div>';
}
function say(k,v){ return /found/i.test(k)?v:low(v); }
/* a long verse shrinks to its tag, it is never cut off */
function snug(){ var l=box.querySelectorAll('.fit'), i,k,e,room; for(i=0;i<l.length;i++){ e=l[i]; room=e.parentNode.clientHeight-(i?68:64); for(k=1;k>.74;k-=.03){ e.style.width=(100/k)+'%'; e.style.transform='scale('+k+')'; if(e.offsetHeight*k<=room) break; } } }
function closeUI(){
  var m=C.b, b=dex()[m.i]; if(!b) return; var D=specData(b), s=V.side, o=order(), n=o.indexOf(m.i), x,y,w,h,k,rows='', r=document.querySelectorAll('#sp-back .spledger .row'), i;
  for(i=0;i<r.length;i++) if(!/sheet|level/i.test(r[i].querySelector('.k').textContent)) rows+='<div><b>'+esc(low(r[i].querySelector('.k').textContent))+'</b><span>'+esc(say(r[i].querySelector('.k').textContent,r[i].querySelector('.v').textContent.replace(/\s*·\s*/g,', ').replace(/ , /g,', ').trim()))+'</span></div>';
  if(s){ x=524; y=vt+34; w=376; h=vb-60-y; } else { x=(vl+vr)/2-187; y=534; w=374; h=vb-76-y; } k=Math.min(1,h/326); var nx=s?704:205, ny=s?vt+16:520;
  var q='<svg class="rstr" style="'+at(nx-60,ny-6,120,60)+'" viewBox="0 0 120 60"><path d="M60 6 Q44 26 57 '+(s?34:32)+' M60 6 Q78 24 63 '+(s?34:32)+'" fill="none" stroke="#1a120b" stroke-width="4.6"/><path d="M60 6 Q44 26 57 '+(s?34:32)+' M60 6 Q78 24 63 '+(s?34:32)+'" fill="none" stroke="#cdb48a" stroke-width="2.6"/><circle cx="60" cy="6" r="6" fill="#0e0d0c"/><circle cx="59" cy="5" r="4.4" fill="#aab1b6"/><circle cx="58" cy="3.8" r="1.6" fill="#f3efe2"/></svg>';
  q='<div class="rtag" id="r-tag" style="'+at(x+(w-w*k)/2,y,w,326)+'transform:scale('+k.toFixed(3)+');"><div class="sway"><div class="turn'+(C.flip?' flip':'')+'"><div class="face" style="background-image:'+file('p_tag')+'">'+tagHTML(D,b,m)+'</div></div><div class="face bk" style="background-image:'+file('p_tag')+'"><div class="fit"><div class="k1 sm">'+esc(D.id.name)+'</div><div class="rows">'+rows+'</div><div class="k5">One of one. Number '+b.cb.substr(0,16)+'</div></div></div></div></div></div>'+q;
  if(s){ q+=btn('r-back','Back',vl+12,vt+8,104,48); q+=btn('r-share','Share',524,vb-56,150,50,'dark')+btn('r-save','Save the card',686,vb-56,214,50,'dark'); if(o.length>1) q+=capBtn('r-prev',-1,vl+50,vb-40,'Bug before')+put(at(vl+92,vb-58,76,36),(n+1)+' of '+o.length,'rnum')+capBtn('r-next',1,vl+212,vb-40,'Next bug'); }
  else { q+=btn('r-back','Back',vl+10,vb-66,100,56)+btn('r-share','Share',vl+118,vb-66,116,56,'dark')+btn('r-save','Save the card',vl+242,vb-66,vr-vl-252,56,'dark'); if(o.length>1) q+=capBtn('r-prev',-1,vl+44,vt+44,'Bug before')+put(at((vl+vr)/2-50,vt+26,100,36),(n+1)+' of '+o.length,'rnum')+capBtn('r-next',1,vr-44,vt+44,'Next bug'); }
  box.innerHTML=q; snug(); paintCaps(); on('r-back',function(){ press_('b-spec-back'); }); on('r-share',function(){ press_('b-spec-share'); }); on('r-save',function(){ press_('b-spec-save'); }); on('r-prev',function(){ step(-1); }); on('r-next',function(){ step(1); });
  /* a push sideways on the tag goes to the next bug, a tap turns it over */
  var tg=$('r-tag'), t0=null, slid=false; tg.style.touchAction='none'; tg.onpointerdown=function(e){ t0=[e.clientX,e.clientY]; slid=false; }; tg.onpointerup=function(e){ if(!t0) return; var dx=e.clientX-t0[0], dy=e.clientY-t0[1]; t0=null; if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.3){ slid=true; step(dx<0?1:-1); } };
  tg.onclick=function(){ if(slid){ slid=false; return; } C.flip=!C.flip; sfx('lift',.5,1.3,206); $('r-tag').querySelector('.turn').classList.toggle('flip',C.flip); };
}
function step(n){ var o=order(), i=o.indexOf(C.b.i); if(o.length<2) return; from=null; C.way=n; var w=C.way; openSpecQuiet(o[(i+n+o.length)%o.length],w); }
function openSpecQuiet(i,w){ C={way:-w}; if(w>0) C.way=1; else C.way=-1; openSpec(i); }
function closeTick(dt){ var m=C&&C.b, c=CAP[sd()]; if(!m) return; if(body(m,dt)){ m.idle=0; return; } m.stay=0; m.x=mix(m.x,c[0],1-Math.exp(-6*dt)); m.y=c[1]; m.idle+=dt; m.up=Math.max(0,(m.up||0)-dt);
  if(m.ht===0) m.nap=mix(m.nap||0,m.idle>6&&!m.up?1:0,1-Math.exp(-3*dt)); if(m.ht===2) m.duck=mix(m.duck||0,m.idle%5>3.6&&!m.up?1:0,1-Math.exp(-9*dt));
  if(m.ht===1){ if(m.dr){ m.dr.t+=dt; if(m.dr.t>.5+.5){ m.wet=1; m.hop=.8; K.splash(m.dr.x,m.y-planOf(m).G*0-110,.35,18); sfx('tick',.4,1.7,m.x); m.dr=null; } } else if(m.idle%6>5.5&&!m.dd){ m.dr={t:0,x:c[0]+50}; m.dd=1; } else if(m.idle%6<1) m.dd=0; m.wet=(m.wet||0)*Math.exp(-3*dt); }
}
function drawClose(g){ var m=C&&C.b, c=CAP[sd()]; if(!m) return; var B=planOf(m), p=K.mood(m), w;
  if(m.held) { /* its own soft shadow stays on the cap */ g.globalAlpha=.5; } K.walkShade(g,B,m.held?c[0]:m.x,c[1]+2,m.s*(m.held||m.tween||m.fall?.7:1)); g.globalAlpha=1;
  if(!m.held&&!m.fall){ var lk=K.ptr.on?K.ptr:null; p.lx=lk?cl((lk.x-m.x)*m.dir/120,-1,1):Math.sin(m.t*.7)*.25; p.ly=lk?cl((lk.y-(m.y-120))/120,-1,1):.1; if(m.idle>1.5&&m.idle<2.2) p.perk=1.5; }
  if(m.tween){ p.flap=1; p.kick=.5; }
  if(m.wet>.1) p.rot=(p.rot||0)+Math.sin(m.t*40)*.05*m.wet;
  if(m.ht===3){ for(w=0;w<3;w++) spr(g,'x_cap',c[0]+(V.side?142:150)-w*5+(w===1?-34:0),c[1]+(w===1?16:12)-(w===2?16:0),46,{tint:['#ff9a5a','#7fd8cf','#ffd37a'][w]}); }
  K.drawBug(g,B,m.x,m.y-Math.abs(Math.sin(m.t*8))*(m.hop||0)*26,m.s,m.dir,p);
  if(m.dr){ var u=cl((m.dr.t-.4)/.6,0,1), yy=mix(vt-10,m.y-120,u*u); g.fillStyle='#cfe6ee'; g.globalAlpha=.9; g.beginPath(); g.moveTo(m.dr.x,yy-16); g.quadraticCurveTo(m.dr.x+7,yy,m.dr.x,yy+5); g.quadraticCurveTo(m.dr.x-7,yy,m.dr.x,yy-16); g.fill(); g.globalAlpha=1; }
  if(m.nap>.5) K.zed(g,m,m.x+m.dir*B.head.x*m.s,m.y+(B.y0-B.G)*m.s*.9); K.drawFx(g); }

/* ==================== THE JOB WALL ==================== */
var JOBS={sort:['Sort the recycling','Glass, metal, paper. Each in its bin.'],grub:['Grub hunt','Tap them before they dig back down.'],wire:['Untangle the wire','Follow one wire to its end.'],pry:['Pry the lids','Stop the bar in the bright bit.']};
var ICON={sort:[['bottle',-8,-12,62,-.5],['can',14,10,40,.12],['carton',-16,16,40,.05]],grub:[['b_buttons',-12,10,50,-.3],['e_ball',18,2,24,0],['e_pupil',20,4,13,0]],wire:[['x_spring',0,-10,62,.3],['l_wire',-12,12,20,1],['l_wire',14,14,20,-.7]],pry:[['x_plier',8,-8,72,.6],['x_cap',-10,14,54,-.1]]};
function wallUI(){
  var s=V.side, l=document.querySelectorAll('[data-job]'), feat=featuredBlock(), h='', i, k, best, t, w, hh, x, y, rot=[-1.4,1.1,.7,-1.2], ks=[]; for(i=0;i<l.length;i++) ks.push(l[i].getAttribute('data-job'));
  if(s){ w=364; hh=120; } else { w=Math.min(362,vr-vl-34); hh=cl((vb-vt-322)/4,112,144); }
  h+=put(s?at(vl+140,vt+8,360,52):at(vl+20,vt+34,340,56),'Which job?','chalk');
  for(i=0;i<ks.length;i++){ k=ks[i]; best=(SAVE.bests||{})[k]||0; t=(SAVE.times||{})[k]||0; x=s?(vl+vr)/2-378+(i%2)*388:(vl+vr)/2-w/2+(i%2?9:-9)-8; y=s?vt+70+Math.floor(i/2)*132:vt+102+i*(hh+10);
    h+='<button class="rnote" data-go="'+k+'" style="'+at(x,y,w,hh)+'background-image:'+file('p_note'+(i+1))+';transform:rotate('+rot[i]+'deg)"><canvas width="220" height="220" data-k="'+k+'"></canvas><span class="nt"><b>'+JOBS[k][0]+'</b><span>'+JOBS[k][1]+'</span><i>'+(t?'Clean in '+fmtT(t):best?'Best '+best:'Not tried yet')+'</i></span>'+(k===feat?'<em>Today</em>':'')+'</button>'; }
  var wk=weekState(), days='', dd=dow(); for(i=0;i<7;i++) days+='<span class="'+(wk.s[i]?'on ':'')+(i===dd?'now':'')+'">'+WEEK_L[i]+'</span>';
  h+=put(s?at((vl+vr)/2-20,vb-64,430,60):at(vl+122,vb-104,vr-vl-134,96),'<div class="wk">'+days+'</div><div class="wn">A clean job today marks the day</div>','week2')+btn('r-back','Back',s?vl+12:vl+10,s?vt+8:vb-68,104,s?48:56);
  box.innerHTML=h; var c=box.querySelectorAll('.rnote canvas'); for(i=0;i<c.length;i++) (function(e){ var g=e.getContext('2d'); g.scale(2.75,2.75); g.translate(40,40); ICON[e.getAttribute('data-k')].forEach(function(q){ var S0=sp(q[0]), z=q[3]/S0[3], ww=q[3], H1=S0[4]*z; if(H1>62){ ww*=62/H1; H1=62; } var sh=K.shadow(q[0]); g.save(); g.translate(q[1],q[2]); g.rotate(q[4]); g.globalAlpha=.6; g.drawImage(sh,-ww/2-ww*.2+2,-H1/2-H1*.2+4,ww*1.4,H1*1.4); g.globalAlpha=1; g.drawImage(cut(q[0],1,q[0]==='b_buttons'?'#d8ff9a':null),-ww/2,-H1/2,ww,H1); g.restore(); }); })(c[i]);
  var b=box.querySelectorAll('.rnote'); for(i=0;i<b.length;i++) (function(e){ e.onclick=function(){ sfx('lift',.7,1.1,206); K.buzz(12); e.classList.add('off'); setTimeout(function(){ e.classList.remove('off'); var o=document.querySelector('[data-job="'+e.getAttribute('data-go')+'"]'); if(o&&scr==='s-block') o.click(); },V.calm?0:190); }; })(b[i]); on('r-back',function(){ press_('b-block-back'); });
}

/* ==================== THE DUMPSTER ==================== */
var DP={sel:-1,foes:[],up:[0,0,0,0,0],me:null,hit:{a:0,b:0},lunge:{a:0,b:0},pops:[],end:0};
function mine(){ var d=dex(), i=champIndex(); if(i<0) return null; var b=DP.me; if(!b||b.cb!==d[i].cb||b.lvl!==lvlOf(d[i])||b.i!==i){ var n=mk(d[i],i); if(b&&b.cb!==n.cb) n.hop=1; DP.me=n; } return DP.me; }
function dumpIn(){ var k=kingState(), m=mine(), i, L=ladderFor(dayIndex()), lv=m?m.lvl:1; DP.foes=L.map(function(cb,i){ return {cb:cb,lvl:Math.max(1,Math.min(30,lv+LADDER_OFF[i])),done:k.beaten.indexOf(i)>=0,t:i*1.7,x:0,y:0}; }); if(DP.sel<0||DP.day!==dayIndex()||DP.foes[DP.sel].done&&!DP.pick){ DP.sel=0; for(i=4;i>=0;i--) if(!DP.foes[i].done) DP.sel=i; } DP.day=dayIndex(); dumpUI(); }
function lidPlate(html){ var q=BIN[sd()].lid; return put(at(q[0],q[1],q[2],q[3]),html,'tin'); }
function frontPlate(html,cls){ var q=BIN[sd()].plate; return put(at(q[0],q[1],q[2],q[3]),html,'tin '+(cls||'')); }
function types(f){ return '<span class="ty" style="background:'+TYPE_COL[f.type]+'">'+f.type+'</span>'+(f.type2?'<span class="ty" style="background:'+TYPE_COL[f.type2]+'">'+f.type2+'</span>':''); }
function left(){ var ms=864e5-(Date.now()%864e5), h=Math.floor(ms/36e5), m=Math.floor(ms%36e5/6e4); return h?h+' h '+m+' m':m+' m'; }
function dumpUI(){
  var s=V.side, k=kingState(), m=mine(), h='', q=BIN[sd()].plate, f; h+=btn('r-back','Back',vl+(s?12:10),s?vt+8:vb-68,104,s?48:56);
  if(!m){ h+=lidPlate('<b>Bugs only</b><span>No people past this lid</span>')+frontPlate('<b>Bring a bug of your own</b><span>Dig in the alley and make one. Then come back and knock.</span>'); h+=btn('r-go',canWork()?'Find some work':'Picked clean today',s?vr-290:vl+124,vb-(s?66:72),s?276:vr-vl-134,60,'amber'); box.innerHTML=h; on('r-back',function(){ press_('b-dump-back'); }); on('r-go',function(){ press_('b-lock-go'); }); return; }
  h+=lidPlate('<b id="r-new">New five in '+left()+'</b><span>Wins in a row '+(k.run||0)+' &nbsp; Best '+(k.best||0)+' &nbsp; Crowns '+(k.crowns||0)+'</span>');
  var fo=DP.foes[DP.sel], ff=BATTLE_ENGINE.buildFighter(fo.cb,fo.lvl), cf=BATTLE_ENGINE.buildFighter(m.cb,m.lvl);
  h+=frontPlate('<div class="fl"><b>'+esc(ff.name)+'</b><div>'+types(ff)+'<span class="lv">Level '+ff.level+'</span></div><span class="py">'+(fo.done?'Beaten today':'Pays '+LADDER_PURSE[DP.sel]+' Shinies')+'</span></div>','fr');
  h+=btn('r-fight',fo.done?'Again':'Fight',q[0]+q[2]-(s?128:112),q[1]+q[3]/2-(s?36:40),s?116:102,s?72:80,fo.done?'dark':'teal','font-size:26px;');
  h+='<div class="tin me" style="'+(s?at(vl+36,vb-62,300,56):at(vl+122,vb-72,vr-vl-132,64))+'"><b>'+esc(cf.name)+'</b><span>Level '+cf.level+' &nbsp; '+cf.maxhp+' health &nbsp; '+cf.atk+' attack</span></div>';
  if(dex().length>1) h+=capBtn('r-prev',-1,s?vl+42:vl+44,s?vt+230:688,'Bug before')+capBtn('r-next',1,s?vl+318:vr-44,s?vt+230:688,'Next bug');
  box.innerHTML=h; paintCaps(); on('r-back',function(){ press_('b-dump-back'); }); on('r-fight',function(){ sfx('lid',.6,1.1,206); openArena(DP.sel); }); on('r-prev',function(){ champBy(-1); }); on('r-next',function(){ champBy(1); });
}
function champBy(n){ var l=dex().length; SAVE.champ=(champIndex()+n+l)%l; save(); paintDump(); sfx('hello',.5,1.1,206); }
function arenaUI(){
  if(!AR) return; var s=V.side, st=AR.st, h='', i, mv=document.querySelectorAll('#a-moves .mv'), q, x, y, w, hh; h+=btn('r-back','Leave',vl+(s?12:10),vt+(s?8:10),104,48);
  function hp(f,id){ var p=Math.max(0,Math.round(f.hp/f.maxhp*100)); return '<b>'+esc(f.name)+'</b><div class="hp"><i id="'+id+'" class="'+(p<=25?'low':p<=55?'mid':'')+'" style="width:'+p+'%"></i><em id="'+id+'n">'+f.hp+' of '+f.maxhp+'</em></div>'; }
  h+=lidPlate(hp(st.b,'r-hb')); var tele=$('a-tele').innerHTML.replace(/ style="[^"]*"/g,''), last=AR.ledger[0]&&AR.st.round>0?AR.ledger[0].lines.slice(-1)[0]:''; h+=frontPlate('<div class="te">'+(last&&!/<(?!b|\/b)/.test(last)?'<small>'+last+'</small>':'')+tele+'</div>');
  h+='<div class="tin me" style="'+(s?at(vl+14,vb-58,252,52):at((vl+vr)/2-140,vb-238,280,54))+'">'+hp(st.a,'r-ha')+'</div>';
  for(i=0;i<mv.length;i++){ if(s){ w=(vr-vl-290-24)/4; hh=86; x=vl+278+i*(w+6); y=vb-hh-6; } else { w=(vr-vl-28)/2; hh=82; x=vl+10+(i%2)*(w+8); y=vb-178+Math.floor(i/2)*(hh+6); }
    var n=mv[i].querySelector('.mn'), d=mv[i].querySelectorAll('.md'), e=mv[i].querySelector('.me'), et=e?e.textContent:''; h+=btn('r-m'+i,'<span class="mv1"><u style="background:'+n.style.color+'"></u>'+esc(n.textContent)+'</span><small>'+esc(d[0].textContent.replace(/\s*·\s*/,', '))+'</small><small class="'+(/SUPER/.test(et)?'su':/RES/.test(et)?'re':'')+'">'+(/SUPER/.test(et)?'Hits hard':/RES/.test(et)?'Hits soft':low(d[1].textContent))+(/SUPER|RES/.test(et)?', '+d[1].textContent.replace('you go ',''):'')+'</small>',x,y,w,hh,'mvb'); }
  if($('a-over').classList.contains('on')){ var won=/WIN|CROWN|KING/i.test($('a-over-head').textContent); w=s?384:372; hh=s?300:312; x=s?vl+14:(vl+vr)/2-w/2; y=s?(vt+vb-hh)/2+22:vb-hh-12;
    h=btn('r-back','Leave',-900,0,10,10)+lidPlate('<b>'+(won?'Room for one more':'The lid stays')+'</b>')+frontPlate('<b>'+esc((won?st.a:st.b).name)+'</b><span>'+(won?'has the best seat in the alley':'keeps the seat')+'</span><span>Wins in a row '+(kingState().run||0)+'</span>')+'<div class="rover" style="'+at(x,y,w,hh)+'background-image:'+file('p_tag')+'"><div class="o1" style="color:'+(won?'#1d6638':'#9e3016')+'">'+esc(low($('a-over-head').textContent))+'</div><div class="o2">'+esc($('a-over-note').textContent)+'</div>'+($('a-over-marks').textContent?'<div class="o3">'+esc($('a-over-marks').textContent.replace(/grew in/g,'grew in. ').trim())+'</div>':'')+'</div>'+btn('r-next','Back to the lid',x+w/2-120,y+hh-88,240,64,'amber'); DP.won=won; if(!DP.end) DP.end=.001; }
  box.innerHTML=h; on('r-back',function(){ press_('b-arena-back'); }); on('r-next',function(){ press_('b-over-next'); }); for(i=0;i<mv.length;i++) (function(i){ on('r-m'+i,function(){ if(AR&&!AR.busy){ playMove(i); lock(); } }); })(i); lock();
}
function lock(){ var b=box.querySelectorAll('.mvb'), i; for(i=0;i<b.length;i++) b[i].classList.toggle('wait',!!(AR&&AR.busy)); }
function dumpTick(dt){
  var q=BIN[sd()], m=DP.me, i; DP.foes.forEach(function(f,i){ f.t+=dt; f.up=mix(f.up||0,i===DP.sel?1:f.done?-.55:0,1-Math.exp(-10*dt)); });
  if(m){ m.t+=dt; m.hop=(m.hop||0)*Math.exp(-5*dt); m.sq=(m.sq||0)*Math.exp(-11*dt); }
  ['a','b'].forEach(function(k){ DP.hit[k]=DP.hit[k]*Math.exp(-7*dt); DP.lunge[k]=Math.max(0,DP.lunge[k]-dt); }); for(i=DP.pops.length-1;i>=0;i--){ DP.pops[i].t+=dt; if(DP.pops[i].t>.95) DP.pops.splice(i,1); }
  if(DP.end){ DP.end+=dt; if(DP.won&&m&&DP.end%1.1<dt){ m.hop=1; } }
  T+=dt; if(T>20&&scr==='s-dump'){ T=0; var e=$('r-new'); if(e) e.textContent='New five in '+left(); }
}
function heads(g){ var q=BIN[sd()]; g.save(); g.beginPath(); g.rect(-20,-20,960,q.rim+20); g.clip(); DP.foes.forEach(function(f,i){ var B=K.plan(f.cb,f.lvl), R0=q.w*.29, s=Math.min(1.5,R0/headR(B)), y=q.rim-R0*.62-Math.max(-.7,f.up)*R0*.95+Math.sin(f.t*1.7)*1.6; f.X=q.x[i]; f.Y=y;
    peek(g,B,q.x[i],y,s*(1+Math.max(0,f.up)*.12),i>2?-1:1,f.done?-.85:-1.25+Math.sin(f.t*.9)*.05,{t:f.t,walk:0,lid:f.done?.62:(f.t%3.9)<.13?1:0,lx:i===DP.sel?0:.4,ly:i===DP.sel?.5:0,perk:i===DP.sel?1.6:0,kick:i===DP.sel?.3:0}); }); g.restore(); }
function drawDump(g){
  var q=BIN[sd()], m=DP.me, s=V.side, B, k, p, r, x, y;
  if(scr==='s-dump'){ if(m||DP.foes.length) heads(g); if(m){ B=planOf(m); k=fit(m,s?210:250,s?178:128); x=q.me[0]; y=q.me[1]; p=K.mood(m); p.lx=.6; p.ly=-.5; K.walkShade(g,B,x,y,k); K.drawBug(g,B,x,y-Math.abs(Math.sin(m.t*9))*m.hop*24,k,1,p); m.X=x; m.Y=y; m.s=k; } }
  else if(AR){ var f=DP.foe; if(!f||f.cb!==AR.st.b.cb){ f=DP.foe=mk({cb:AR.st.b.cb,lvl:AR.st.b.level,grade:''},-1); f.dir=-1; } f.t+=1/60; var over=$('a-over').classList.contains('on'), win=over&&DP.won;
    B=planOf(f); k=fit(f,s?196:216,s?122:150); p=K.mood(f); jab(p,'b',f); y=q.foe[1]; if(win){ y+=Math.min(400,DP.end*DP.end*900); } if(!(win&&DP.end>.6)){ g.save(); if(win){ g.beginPath(); g.rect(-20,-20,960,q.rim+24); g.clip(); } K.walkShade(g,B,q.foe[0]+p.ox,y,k*.9); K.drawBug(g,B,q.foe[0]+p.ox,y+p.oy,k,-1,p); g.restore(); }
    if(m){ B=planOf(m); p=K.mood(m); jab(p,'a',m); var u=win?cl((DP.end-.35)/.5,0,1):0; k=fit(m,s?230:220,mix(s?170:112,s?122:150,u)); x=mix(q.mine[0],q.foe[0],u); y=mix(s?vb-66:vb-246,q.foe[1],u)-Math.sin(u*3.1416)*90-Math.abs(Math.sin(m.t*8))*m.hop*24; if(over&&!win){ p.lid=.7; p.sy=.86; } if(u<1&&u>0) p.flap=1; K.walkShade(g,B,x+p.ox,y,k); K.drawBug(g,B,x+p.ox,y+p.oy,k,1,p); }
    DP.pops.forEach(function(o){ var a=o.t, z=a<.1?mix(.5,1.25,a/.1):mix(1.25,1,cl((a-.1)/.12,0,1)), t=o.k==='a'?[q.mine[0]+40,(s?vb-66:vb-246)-(s?120:96)]:[q.foe[0]-20,q.foe[1]-(s?84:104)]; g.save(); g.translate(t[0]+o.dx,t[1]-34*K.out(cl(a/.7,0,1))); g.rotate(-.08); g.scale(z,z); g.globalAlpha=cl((.95-a)/.25,0,1); g.font='900 40px "Barlow Condensed"'; g.textAlign='center'; g.lineJoin='round'; g.lineWidth=8; g.strokeStyle='#120c08'; g.strokeText(o.n,0,0); g.fillStyle=o.big?'#ffd37a':'#f4ead2'; g.fillText(o.n,0,0); g.restore(); }); }
  K.drawFx(g);
}
/* the one that hits throws itself forward, the one that is hit is knocked back and squashed */
function jab(p,k,b){ var d=k==='a'?1:-1, l=DP.lunge[k], h=DP.hit[k]; p.ox=0; p.oy=0; if(l>0){ var u=1-l/.32; p.ox+=d*Math.sin(u*3.1416)*46; p.oy-=Math.sin(u*3.1416)*18; p.rot=-Math.sin(u*3.1416)*.18; p.walk=1; } if(h>.02){ p.ox-=d*h*26; p.sx=1+h*.2; p.sy=1-h*.24; p.rot=(p.rot||0)-h*.22; p.lid=.75; p.flap=1; } p.lx=.8; p.ly=k==='a'?-.4:.4; }

/* ==================== thumb ==================== */
function hitBug(q){ var i,b,h; for(i=bugs.length-1;i>=0;i--){ b=bugs[i]; if(b.fall||b.tween) continue; h=(planOf(b).G-planOf(b).y0)*b.s; if(room==='shelf'?Math.abs(q.x-b.x)<58&&q.y<b.y+16&&q.y>b.y-Math.max(74,h+8):Math.abs(q.x-b.x)<(planOf(b).x1-planOf(b).x0)*b.s*.5+10&&q.y<b.y+20&&q.y>b.y-h-20) return b; } return null; }
var ROOM={
  has:function(id){ var r=RM[id]; if(!r) return false; view(); var n=r+'_'+sd(); if(K.lost(n)) return false; K.want(n); return true; },
  lit:function(){ return !!(V&&K.want(room+'_'+sd())); },
  enter:function(id){ var was=scr; scr=id; if(!box){ box=$('rooms'); } if(!id){ room=''; press=swipe=null; if(box) box.innerHTML=''; document.body.className=document.body.className.replace(/ ?room-\w+/g,''); return; }
    room=RM[id]; view(); press=swipe=null; T=0; document.body.className=document.body.className.replace(/ ?room-\w+/g,'')+' room-'+room+(id==='s-arena'?' room-ring':'');
    if(room==='shelf'){ if(was!=='s-spec') { page=0; big=false; } if(was==='s-spec'){ var o=order().indexOf(SPEC); if(o>=0) page=Math.floor(o/12); } bugs=[]; stock(); shelfUI(); if(was==='s-spec') bugs.forEach(function(b){ if(b.i===SPEC){ b.hop=1; rouse(b); } }); }
    else if(room==='close') closeIn(); else if(room==='wall') wallUI(); else if(id==='s-dump'){ DP.end=0; DP.foe=null; DP.pops=[]; dumpIn(); } else { DP.end=0; mine(); arenaUI(); } },
  lay:function(){ if(!scr) return; view(); K.want(room+'_'+sd()); if(room==='shelf'){ stock(); shelfUI(); } else if(room==='close'){ if(C&&C.b){ var c=CAP[sd()], m=C.b; m.tween=m.fall=null; m.held=false; m.x=c[0]; m.y=c[1]; m.lo=c[0]-60; m.hi=c[0]+60; m.floor=c[1]; m.s=fit(m,V.side?300:326,V.side?218:262); closeUI(); } } else if(room==='wall') wallUI(); else if(scr==='s-dump') dumpUI(); else arenaUI(); },
  tick:function(dt){ T+=room==='dump'?0:dt; if(room==='shelf'||room==='close') hold(); if(room==='shelf') shelfTick(dt); else if(room==='close') closeTick(dt); else if(room==='dump') dumpTick(dt); },
  /* no rain under a roof: it stays outside the crates and off the close look */
  rain:function(g,f){ if(room==='close') return; if(room!=='shelf'){ f(); return; } g.save(); g.beginPath(); g.rect(-20,-20,960,980); if(V.side) g.rect(24,66,866,312); else g.rect(12,112,388,640); g.clip('evenodd'); f(); g.restore(); },
  draw:function(g){ var I=K.want(room+'_'+sd()); if(I) g.drawImage(K.fitted(I,'room_'+room),0,0,V.BW,V.BH); else { g.fillStyle='#07090d'; g.fillRect(-20,-20,960,960); return; } if(room==='shelf'&&C&&C.free) drawShelf(g); else if(room==='close') drawClose(g); else if(room==='dump') drawDump(g); },
  down:function(q){ if(big) return; if(room==='shelf'||room==='close'){ var b=hitBug(q); if(b){ press={b:b,x:q.x,y:q.y,t:T}; return; } swipe={x:q.x,y:q.y}; }
    else if(scr==='s-dump'){ var m=DP.me, i, y=BIN[sd()]; if(q.y<y.rim+14&&q.y>y.rim-110) for(i=0;i<5;i++) if(Math.abs(q.x-y.x[i])<(V.side?62:38)){ if(DP.sel!==i){ DP.sel=i; DP.pick=true; dumpUI(); } sfx('hello',.5,.8+i*.06,q.x); K.buzz(8); } if(m&&Math.abs(q.x-y.me[0])<110&&q.y<y.me[1]+14&&q.y>y.me[1]-130){ m.hop=1; sfx('hello',.6,1.1,q.x); } } },
  move:function(){},
  up:function(q){ var p=press; press=null; if(p){ var b=p.b; if(b.held){ if(room==='shelf'){ b.floor=floorAt(b.y); b.lo=vl+40; b.hi=vr-40; b.keepStay=7; K.letGo(b); b.stay=0; } else { K.letGo(b); var c=CAP[sd()], t=.46; b.fall.vx=(c[0]-b.x)/t; b.fall.vy=(c[1]-b.y-.5*1700*t*t)/t; b.lo=-400; b.hi=1400; } }
      else if(room==='shelf'){ b.hop=1; from=[b.x,b.y]; sfx('hello',.6,1.1,b.x); K.buzz(10); openSpec(b.i); } else { b.hop=1; b.idle=0; b.up=5; b.nap=0; sfx('hello',.7,1,b.x); K.buzz(10); if(Math.random()<.5) b.dir=-b.dir; } return; }
    if(swipe){ var dx=q.x-swipe.x, dy=q.y-swipe.y; swipe=null; if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.3){ if(room==='shelf') turn(dx<0?1:-1); else step(dx<0?1:-1); } } }
};
/* the finger pulls the bug: px and py are its target while it is held, hx and hy stay the place it lives */
function hold(){ var p=K.ptr, b; if(!press) return; b=press.b; if(!b.held&&(Math.abs(p.x-press.x)+Math.abs(p.y-press.y)>10||T-press.t>.28)){ rouse(b); b.home=false; b.dr=null; b.stay=0; b.wk=0; K.grab(b,p); } if(b.held){ b.px=p.x; b.py=p.y; } }
A.room(ROOM);
/* index.html calls these after it has painted its own copy of a screen */
window.LB_ROOMS={ paint:function(id){ if(scr!==id||!V) return; if(id==='s-dex'){ stock(); shelfUI(); } else if(id==='s-block') wallUI(); else if(id==='s-dump') dumpIn(); else if(id==='s-arena') arenaUI(); },
  bars:function(b,f){ if(scr!=='s-arena') return; var k=b.id==='a-foe'?'r-hb':'r-ha', e=$(k), n=$(k+'n'), p=Math.max(0,Math.round(f.hp/f.maxhp*100)); if(e){ e.style.width=p+'%'; e.className=p<=25?'low':p<=55?'mid':''; } if(n) n.textContent=f.hp+' of '+f.maxhp; },
  hit:function(b,s){ if(scr!=='s-arena') return; var t=b.id==='a-foe'?'b':'a', q=BIN[sd()]; DP.hit[t]=s==='crit'?1.2:1; DP.lunge[t==='a'?'b':'a']=.32; K.shake(s==='crit'?.5:.28); K.buzz(s==='crit'?30:16); var x=t==='b'?q.foe[0]:q.mine[0], y=t==='b'?q.foe[1]-60:(V.side?vb-126:vb-300); K.fx().push({k:'glint',x:x,y:y,r:s==='crit'?64:44,t:0,l:.24}); },
  pop:function(b,n){ if(scr!=='s-arena') return; DP.pops.push({k:b.id==='a-foe'?'b':'a',n:String(n).replace('-',''),t:0,dx:(DP.pops.length%3-1)*26,big:+String(n).replace('-','')>20}); },
  over:function(){ if(scr==='s-arena'){ DP.end=0; arenaUI(); } }, state:function(){ return {scr:scr,room:room,bugs:bugs,page:page,pages:pages,DP:DP,C:C,lit:ROOM.lit(),view:[vl,vt,vr,vb]}; } };
/* fetch this way round's rooms quietly once the alley itself is up, so a door opens at once */
document.documentElement.style.setProperty('--sign',file('p_sign')); document.documentElement.style.setProperty('--tag',file('p_tag'));
(function wait(){ if(!A.ok()){ if(!A.failed()) setTimeout(wait,400); return; } view(); ['shelf','close','dump','wall'].forEach(function(n,i){ setTimeout(function(){ K.want(n+'_'+sd()); if(i===0) ['p_tag','p_strip','p_sign','p_note1','p_note2','p_note3','p_note4'].forEach(function(p){ K.want(p); }); },300+i*350); }); })();
})();
