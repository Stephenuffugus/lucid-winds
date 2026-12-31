/* The four jobs are played in the alley too: the same wall, wet ground and planks behind them, and real junk to sort,
   hunt, untangle and pry. Only how a job is drawn lives here. Its rules, clock and pay stay in index.html. */
(function(){
var A=window.LB_ALLEY; if(!A) return; var K=A.kit, $=function(i){ return document.getElementById(i); };
var kind='', urls={}, calm=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches), bg=$('jobbg');
var PIC={bottle:['bottle'],jar:['k_jar'],pane:['k_pane'],tumbler:['k_tumbler'],can:['can'],foil:['w_foil'],tin:['sardine'],'bottle cap':['x_cap'],carton:['carton'],flyer:['k_flyer'],box:['k_box'],sleeve:['k_sleeve'],
  nut:['b_nut','w_cap'],bolt:['a_screw','l_screw'],cap:['x_cap','b_caps'],pin:['x_nail','l_nail','x_tack'],clip:['a_spring','x_hook','a_wire'],nub:['b_spool','b_thimble','b_marble'],tab:['sardine','soda','x_key'],stub:['x_cork','b_cell','spoon','x_plier']};
var BACK={sort:'wall',grub:'planks',wire:'wall',pry:'planks',done:'wall'};
function on(){ return A.ok()&&!A.failed()&&!!K.want('atlas3',1); }
function side(){ return window.innerWidth>window.innerHeight; }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
/* one thing, cut out of its sheet once, as a picture the page can hold */
function pic(n,box){ var k=n+box, s; if(urls[k]) return urls[k]; try{ s=K.sp(n); return urls[k]=K.cut(n,Math.min(1.5,box*2/Math.max(s[3],s[4]))).toDataURL(); }catch(e){ return ''; } }
function img(u,w,css){ return '<img src="'+u+'" alt="" draggable="false" style="width:'+w+'px;height:'+w+'px;object-fit:contain;display:block;pointer-events:none;'+(css||'')+'">'; }
function url(n){ return 'url('+K.file(n)+')'; }
function back(k){ var b=K.file('k_planks')||BACK[k]!=='planks'?BACK[k]:'wall', w=side()?'side':'up', n=b==='planks'?'k_planks':b==='lamp'?w+'_lamp':'wall_'+w;
  document.body.classList.add('job'); bg.setAttribute('data-k',b); bg.style.backgroundImage='linear-gradient(#07090c66,#07090c22 30%,#07090c22 70%,#07090c99),'+url(n); }
function over(n,f){ var o=window[n]; window[n]=function(){ if(kind&&on()){ try{ var r=f.apply(this,arguments); if(r!=null) return r; }catch(e){ if(window.console) console.warn('jobs: '+n,e); } } return o.apply(this,arguments); }; }
function wrap(n,before,after){ var o=window[n]; window[n]=function(){ var a=arguments, m; try{ m=before&&before.apply(this,a); }catch(e){} var r=o.apply(this,a); try{ after&&after(m,a); }catch(e){} return r; }; }

/* ---------- what lies in a job ---------- */
over('junkSVG',function(t,col,size){ var a=PIC[t], u=a&&pic(pick(a),92); if(size===66) size=88; else if(size===56) size=70; return u?img(u,t==='bottle cap'?size*.86:size):null; });
var hunted='';
over('grubSVG',function(fill,size){ var cb='', i; for(i=0;i<64;i++) cb+='0123456789abcdef'[Math.floor(Math.random()*16)]; var p=A.picture(cb,6,160); if(!p) return null; hunted=cb;
  /* it shines green at first, and each round the shine wears off until only its legs and eyes give it away */
  var g=Math.max(0,1-window.G.round*.15).toFixed(2); return img(p.url,72,'margin:-3px;'+(+g?'filter:drop-shadow(0 0 3px rgba(141,255,176,'+g+')) drop-shadow(0 0 8px rgba(111,208,140,'+g+'));':'')+(calm?'':'animation:jwig 2.8s '+(-Math.random()*2.4).toFixed(2)+'s infinite')); });
over('chuteScene',function(W,H,L,R){ return '<div class="scene" style="left:'+(L-34)+'px;width:'+(R-L+68)+'px;top:-3%;height:106%;background:'+url('k_chute')+' center/100% 100% no-repeat;filter:brightness(.72) sepia(.12) drop-shadow(0 12px 16px #000b)"></div>'; });
over('heapScene',function(){ return '<div class="scene"></div>'; }); over('wallScene',function(){ return '<div class="scene"></div>'; }); over('shelfScene',function(){ return '<div class="scene"></div>'; });
over('binIcon',function(col){ return '<b class="jbin" style="background-image:url('+K.cut('k_bin',1,({'#5aa9e6':'#6cc7d0','#b9c4d0':'#d4dade','#e8c46a':'#eab765'})[col]).toDataURL()+')"></b>'; });
over('jarSVG',function(){ return img(pic('k_jar',80),62); });
over('lidSVG',function(){ var b=K.sp('k_bar'), h=104*b[4]/b[3];
  return '<svg viewBox="0 0 320 320" style="overflow:visible"><ellipse cx="164" cy="176" rx="122" ry="118" fill="#000" opacity=".5" style="filter:blur(9px)"/><image href="'+K.file('k_lid')+'" x="38" y="38" width="244" height="244" style="filter:brightness(.8)"/>'
   +'<path id="pry-seam-glow" d="" fill="none" stroke="#ffa928" stroke-width="36" stroke-linecap="round" opacity=".6" style="filter:blur(6px)"/><path id="pry-seam" d="" fill="none" stroke="#ffe680" stroke-width="13" stroke-linecap="round" style="filter:drop-shadow(0 0 1px #2a0e00) drop-shadow(0 0 1.5px #2a0e00) drop-shadow(0 0 6px #ffc040)"/>'
   +'<g id="pry-bar"><image href="'+pic('k_bar',200)+'" x="238" y="'+(160-h/2).toFixed(1)+'" width="104" height="'+h.toFixed(1)+'" style="filter:drop-shadow(0 5px 3px #000a)"/></g></svg>'; });

/* ---------- the wires: thick cable over the wall, with its shadow, and a hot spot where two still cross ---------- */
function meet(a,b,c,d){ var q=(b.x-a.x)*(d.y-c.y)-(b.y-a.y)*(d.x-c.x), t=((c.x-a.x)*(d.y-c.y)-(c.y-a.y)*(d.x-c.x))/(q||1); return {x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y)}; }
over('wirePaint',function(){ var G=window.G, svg=$('wire-svg'), s='', sh='', hot='', i, j, n=0, e, f, P=G.pins, col=['#c8452f','#e0a02c','#2f8f86','#d8d2c2','#3d6f8e','#b4632a','#6f8f3a','#8a5a8f'];
  for(i=0;i<G.edges.length;i++) for(j=i+1;j<G.edges.length;j++){ e=G.edges[i]; f=G.edges[j]; if(e[0]===f[0]||e[0]===f[1]||e[1]===f[0]||e[1]===f[1]) continue;
    if(window.segsCross(P[e[0]],P[e[1]],P[f[0]],P[f[1]])){ var m=meet(P[e[0]],P[e[1]],P[f[0]],P[f[1]]); n++; hot+='<circle cx="'+m.x.toFixed(1)+'" cy="'+m.y.toFixed(1)+'" r="17" fill="#ff5a2c" opacity=".38"/><circle cx="'+m.x.toFixed(1)+'" cy="'+m.y.toFixed(1)+'" r="7" fill="#ffd08a"/>'; } }
  for(i=0;i<G.edges.length;i++){ var a=P[G.edges[i][0]], b=P[G.edges[i][1]], c=col[i%8], d='x1="'+a.x.toFixed(1)+'" y1="'+a.y.toFixed(1)+'" x2="'+b.x.toFixed(1)+'" y2="'+b.y.toFixed(1)+'"', dx=b.x-a.x, dy=b.y-a.y, l=Math.sqrt(dx*dx+dy*dy)||1, k=dx/l<0?-1:1, ox=(dy/l*3*k).toFixed(1), oy=(-dx/l*3*k).toFixed(1);
    sh+='<line '+d+' transform="translate(5 11)" stroke="#000" stroke-width="13" opacity=".42"/>';
    s+='<g stroke-linecap="round"><line '+d+' stroke="#0d0b0a" stroke-width="14"/><line '+d+' stroke="'+c+'" stroke-width="10"/><line '+d+' transform="translate('+(-ox*.8)+' '+(-oy*.8)+')" stroke="#000" stroke-width="4" opacity=".3"/><line '+d+' transform="translate('+ox*.8+' '+oy*.8+')" stroke="#fff3d8" stroke-width="2.4" opacity=".62"/></g>'; }
  svg.innerHTML=sh+s+hot; for(i=0;i<G.pinEls.length;i++){ G.pinEls[i].style.left=P[i].x+'px'; G.pinEls[i].style.top=P[i].y+'px'; }
  var chip=$('wire-chip'); if(chip) chip.textContent=n?n+' crossing'+(n===1?'':'s'):'Clean, let go'; return true; });
wrap('wireRound',null,function(){ if(!on()) return; var G=window.G; if(side()){ G.pins.forEach(function(p){ p.x=G.fw/2+(p.x-G.fw/2)*Math.min(2,(G.fw/2-60)/Math.max(60,Math.min(G.fw,G.fh)/2-56)); }); window.wirePaint(); }
  G.pinEls.forEach(function(d){ d.innerHTML=img(pic('k_post',80),64,'filter:drop-shadow(0 6px 4px #000b)'); }); });

/* ---------- a right answer flies into its bin and the bin gives ---------- */
wrap('sortTap',function(k){ var G=window.G, p=G&&!G.over&&G.pieces&&G.pieces[G.active]; if(!p||!on()) return null; var r=p.el.getBoundingClientRect(); return {el:p.el.cloneNode(true),r:r,ok:p.mat===k,k:k}; },
 function(m){ if(!m) return; var host=$('s-play'), hr=host.getBoundingClientRect(), z=hr.width/host.clientWidth||1, bins=document.querySelectorAll('#p-controls .bin'), b=bins[['glass','metal','paper'].indexOf(m.k)]; if(!b) return;
  var t=b.getBoundingClientRect(), x=(m.r.left-hr.left)/z, y=(m.r.top-hr.top)/z, dx=(t.left+t.width/2-m.r.left-m.r.width/2)/z, dy=(t.top-m.r.top)/z-8, e=m.el, j=b.querySelector('.jbin'); e.classList.remove('active'); e.style.left=x+'px'; e.style.top=y+'px'; e.style.zIndex=30; e.style.pointerEvents='none'; host.appendChild(e);
  if(calm||!e.animate){ e.remove(); return; }
  var end=m.ok?[{transform:'none'},{transform:'translate('+dx*.55+'px,'+(Math.min(0,dy*.5)-70)+'px) rotate(70deg) scale(.95)',offset:.5},{transform:'translate('+dx+'px,'+dy+'px) rotate(150deg) scale(.5)'}]:[{transform:'none',opacity:1},{transform:'translate('+dx*.7+'px,'+(dy-40)+'px) rotate(-60deg)',opacity:1,offset:.45},{transform:'translate('+dx*.3+'px,'+(dy+260)+'px) rotate(-190deg)',opacity:0}];
  e.animate(end,{duration:m.ok?260:460,easing:'cubic-bezier(.4,.1,.7,1)'}).onfinish=function(){ e.remove(); if(m.ok&&j) j.animate([{transform:'none'},{transform:'scale(1.16,.82)'},{transform:'scale(.95,1.07)'},{transform:'none'}],{duration:240,easing:'ease-out'}); };
 });
wrap('pryTap',function(){ return window.G&&window.G.lids; },function(n){ var l=$('pry-lid'), G=window.G; if(!l||calm||!l.animate||!on()) return; if(G.lids>n){ l.animate([{transform:'none'},{transform:'translateY(-34px) rotate(-9deg) scale(1.07)'},{transform:'translateY(4px) scale(1.04,.97)'},{transform:'none'}],{duration:300,easing:'ease-out'}); } else l.animate([{transform:'none'},{transform:'translateX(-9px)'},{transform:'translateX(7px)'},{transform:'none'}],{duration:170}); });

/* ---------- in and out ---------- */
wrap('startJob',function(k){ kind=k; $('p-controls').innerHTML=''; $('s-play').setAttribute('data-job',k); if(on()) back(k); });
wrap('endJob',function(){ return window.G&&!window.G.over; },function(live){ if(!live||!on()) return; kind='done'; back('done'); var d=(window.SAVE&&SAVE.dex)||[], b=d[d.length-1], p=b&&A.picture(b.cb,b.lvl||1,320);
  $('d-hero').innerHTML='<img alt="" src="'+(p?p.url:pic('k_jar',160))+'" class="'+(p?'hop':'')+'">'; });
wrap('show',null,function(m,a){ if(a[0]==='s-play'||a[0]==='s-done') return; kind=''; document.body.classList.remove('job'); });
/* the phone is turned in the middle of a job: the same round is laid out again for the new shape */
var was=side(), wait=0;
window.addEventListener('resize',function(){ if(!kind||side()===was) return; was=side(); clearTimeout(wait); wait=setTimeout(function(){ if(!kind||!on()) return; back(kind); if(kind==='done') return; var G=window.G, f=$('p-field'), ow=G.fw, oh=G.fh, i; if(!G||G.over) return; G.fw=f.clientWidth; G.fh=f.clientHeight+(kind==='sort'&&!side()?122:0);
  if(kind==='grub'){ G.round--; window.grubRound(); }
  else if(kind==='wire'){ for(i=0;i<G.pins.length;i++){ G.pins[i].x=Math.max(44,Math.min(G.fw-44,G.pins[i].x*G.fw/ow)); G.pins[i].y=Math.max(44,Math.min(G.fh-44,G.pins[i].y*G.fh/oh)); } window.wirePaint(); }
  else if(kind==='sort'){ G.lane=[Math.round(G.fw*.17),Math.round(G.fw*.83)]; var s=f.querySelector('.scene'); if(s) s.outerHTML=window.chuteScene(G.fw,G.fh,G.lane[0],G.lane[1]); G.pieces.forEach(function(p){ p.y*=G.fh/oh; p.el.style.left=parseFloat(p.el.style.left)*G.fw/ow+'px'; }); }
 },120); });
was=side();
/* the end of a shift is a cardboard tag with the bug you made last beside it */
(function(){ var pad=document.querySelector('#s-done .pad'), t=document.createElement('div'), h=document.createElement('div'); t.className='jd-tag'; h.id='d-hero'; pad.insertBefore(t,pad.firstChild); pad.insertBefore(h,t); ['d-head','d-shine','d-note','d-prog','d-week'].forEach(function(i){ t.appendChild($(i)); }); })();
document.documentElement.style.setProperty('--jstrip',url('p_strip')); document.documentElement.style.setProperty('--jtag',url('p_tagside'));
})();
