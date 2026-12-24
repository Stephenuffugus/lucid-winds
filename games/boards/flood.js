// Flood Fill on the game table: glass tiles in a walnut tray, and one poured pool that grows. A skin only: see games/_boards.js.
// games/flood.js hands over what lies on the board (paint, pad); this file draws it on one canvas over the game's own squares.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, HL='html.cd-lamp.shell-locked-fill #fg-ag ', D=K.D;
// the leaf colours as lacquer, further apart than the painted leaves were
var LACQ=['#3f9c48','#f4bf30','#2c66bd','#ee7a27','#8b48b8','#b81c2c'];
var LEAF=[
  ['M12 21.500V17.500C5.500 17.500 2.800 12.500 3.800 8.200 4.800 4 9.800 3.400 12 7c2.200-3.600 7.200-3 8.200 1.200 1 4.300-1.700 9.300-8.200 9.300z','M12 17.500V9.500M12 15l3.800-3.200M12 15l-3.800-3.200'],
  ['M12 22l-.700-7C7.500 14.600 3.600 12.300 1.800 8 5 4.600 9 3 11.500 4.200L12 8l.500-3.800C15 3 19 4.600 22.200 8c-1.800 4.300-5.700 6.600-9.500 7z','M12 14.500L6 7.500M12 14.500l6-7M12 14.500l-2.600-8M12 14.500l2.600-8'],
  ['M3 21C1.600 11 8.500 2.600 21.400 2.600 21.600 14 14.500 21.400 5.400 18.800z','M5.400 18.800L17 7M9 15V9.500M9 15h5.600M12.700 11.300V7M12.700 11.300h4.400'],
  ['M12 22.500v-3c-3 1-5.200-.900-4.200-3.400-3.200.200-4.300-2.600-1.700-4.300-2.500-1.600-1.300-4.600 1.700-4-.800-3 1.900-5.400 4.200-5.400s5 2.400 4.200 5.400c3-.600 4.200 2.400 1.700 4 2.600 1.700 1.500 4.500-1.700 4.300 1 2.500-1.200 4.400-4.200 3.400z','M12 19.500V6M12 16l3-2.200M12 16l-3-2.200M12 11.500l3-2.200M12 11.500L9 9.300'],
  ['M11.300 13.500C7 17.500 2 14.600 2.700 10.800 3.200 8 6.200 7.400 7.900 8.600 6.300 5.200 8.500 2.300 12 2.300s5.700 2.900 4.100 6.300c1.700-1.200 4.700-.600 5.200 2.200.700 3.800-4.300 6.700-8.600 2.700.100 3 .700 5.500 2 8h-3.200c-.300-2.500-.300-5-.200-8z','M12 12.500V6M12 12.500l-5.500-1M12 12.500l5.500-1'],
  ['M12 1.600l2.200 4.900 3.300-1.600-.700 5 4.900-.700-2 3.700 1.900 2-5.700 2 .200 1.600-3.200-.600.100 4.600h-2l.100-4.600-3.200.600.200-1.600-5.700-2 1.900-2-2-3.700 4.900.700-.700-5 3.300 1.600z','M12 18V6M12 15l4.600-3.600M12 15l-4.600-3.600']
];
var SYM=['M12 5a7 7 0 1 0 .010 0z','M12 4l8.500 15.500h-17z','M5.200 5.200h13.600v13.600H5.200z','M7.200 4L12 8.800 16.800 4 20 7.200 15.200 12l4.800 4.800-3.200 3.200-4.800-4.800L7.200 20 4 16.800 8.800 12 4 7.200z','M12 2.600L21.400 12 12 21.400 2.600 12z','M9.700 3.600h4.600v6.100h6.100v4.600h-6.100v6.100H9.700v-6.100H3.600V9.700h6.100z'];
var PIC={leaves:0,solid:0,gem:1}, im=new Image(), ready=false, memo={}, cur=null, raf=0;
im.onload=function(){ ready=true; memo={}; if(cur){ draw(); pads(); } }; im.src=D+'flood-glass.webp';
function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h||w; return c; }
function col(v,k){ return v.style==='leaves'||v.pack==='autumn'?LACQ[k]:v.cols[k]; }
function lum(h){ var n=parseInt(h.slice(1),16); return (0.3*(n>>16)+0.59*((n>>8)&255)+0.11*(n&255))/255; }
// a mark let into the glass: pale, with the cut edge dark toward the lamp and bright away from it
function mark(x,v,k,cx,cy,s,al){
  var p=v.style==='leaves'?LEAF[k]:(v.pack==='cb'?[SYM[k],'']:null); if(!p||!global2d)return;
  var pa=new Path2D(p[0]), z=s/24; x.save(); x.globalAlpha=al; x.translate(cx-s/2,cy-s/2); x.scale(z,z);
  x.save(); x.translate(-0.7,-0.9); x.fillStyle='rgba(20,8,0,.50)'; x.fill(pa); x.restore(); x.save(); x.translate(0.6,0.8); x.fillStyle='rgba(255,255,255,.45)'; x.fill(pa); x.restore();
  x.fillStyle='#fff6de'; x.fill(pa); if(v.pack==='cb'&&v.style!=='leaves'){ x.strokeStyle='#1d140c'; x.lineWidth=1.7; x.lineJoin='round'; x.stroke(pa); }
  if(p[1]){ x.strokeStyle=col(v,k); x.lineWidth=1.25; x.lineCap='round'; x.stroke(new Path2D(p[1])); } x.restore();
}
var global2d=!!window.Path2D;
// one tile or pebble, tinted once and kept
function piece(v,k,px,which){
  var id=[v.style,v.pack,k,px,which].join(); if(memo[id])return memo[id];
  var c=cv(px), x=c.getContext('2d');
  if(ready){ x.fillStyle=col(v,k); x.fillRect(0,0,px,px); x.globalCompositeOperation='hard-light'; x.drawImage(im,which*200,0,200,200,0,0,px,px); x.globalCompositeOperation='destination-in'; x.drawImage(im,which*200,0,200,200,0,0,px,px); x.globalCompositeOperation='source-over'; }
  else { x.fillStyle=col(v,k); x.fillRect(px*0.04,px*0.04,px*0.92,px*0.9); }
  if(which===2)mark(x,v,k,px*0.485,px*0.485,px*0.42,0.96); else mark(x,v,k,px*0.5,px*0.475,px*0.66,0.94);
  return memo[id]=c;
}
function pool(g,n){ var d=[], q=[0], i, r, c, o=g[0]; d[0]=0; while(q.length){ i=q.shift(); r=Math.floor(i/n); c=i%n; [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(function(p){ var j=p[0]*n+p[1]; if(p[0]<0||p[1]<0||p[0]>=n||p[1]>=n||d[j]!=null||g[j]!==o)return; d[j]=d[i]+1; q.push(j); }); } return d; }
// the outline of a set of squares as one shape: every outer corner round, every inner corner filled
function shape(has,n,s,px,g){
  var c=cv(px), x=c.getContext('2d'), i, r, k, X, Y, R=s*0.30, f=s*0.16; x.fillStyle='#fff';
  function at(a,b){ return a>=0&&b>=0&&a<n&&b<n&&has[a*n+b]; }
  for(i=0;i<n*n;i++){ if(!has[i])continue; r=Math.floor(i/n); k=i%n; X=k*s; Y=r*s;
    var u=at(r-1,k), d=at(r+1,k), l=at(r,k-1), t=at(r,k+1), x0=X+(l?0:g), x1=X+s-(t?0:g), y0=Y+(u?0:g), y1=Y+s-(d?0:g);
    var a=u||l?0:R, b=u||t?0:R, e=d||t?0:R, h=d||l?0:R;
    x.beginPath(); x.moveTo(x0+a,y0); x.lineTo(x1-b,y0); x.quadraticCurveTo(x1,y0,x1,y0+b); x.lineTo(x1,y1-e); x.quadraticCurveTo(x1,y1,x1-e,y1); x.lineTo(x0+h,y1); x.quadraticCurveTo(x0,y1,x0,y1-h); x.lineTo(x0,y0+a); x.quadraticCurveTo(x0,y0,x0+a,y0); x.fill();
    if(t)x.fillRect(x1-1,y0<Y+g?Math.max(y0,Y+(at(r-1,k+1)&&u?0:g)):y0,2,s-g*2);
    // inner corners: a small web of glass where two arms meet
    [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(function(q){ if(!at(r+q[0],k)||!at(r,k+q[1])||at(r+q[0],k+q[1]))return; var cx=q[1]>0?X+s-g:X+g, cy=q[0]>0?Y+s-g:Y+g, sx=q[1], sy=q[0];
      x.beginPath(); x.moveTo(cx-sx,cy-sy); x.lineTo(cx+sx*(f+g),cy-sy); x.lineTo(cx+sx*(f+g),cy); x.quadraticCurveTo(cx,cy,cx,cy+sy*(f+g)); x.lineTo(cx-sx,cy+sy*(f+g)); x.fill(); });
  }
  return c;
}
function soft(src,px,blur,dx,dy,colr){ var c=cv(px), x=c.getContext('2d'); x.shadowColor=colr; x.shadowBlur=blur; x.shadowOffsetX=px*2+dx; x.shadowOffsetY=dy; x.drawImage(src,-px*2,0); return c; }
function rim(m,px,w,dx,dy,colr){ var c=cv(px), x=c.getContext('2d'); x.drawImage(m,0,0); x.globalCompositeOperation='source-in'; x.fillStyle=colr; x.fillRect(0,0,px,px); x.globalCompositeOperation='destination-out'; x.drawImage(soft(m,px,w,dx,dy,'#000'),0,0); return c; }
function glass(x,has,v,k,s,px){
  var n=v.n, m=shape(has,n,s,px,s*0.035), b=Math.max(2,s*0.10), i, r, c, h=col(v,k), pale=lum(h)>0.62;
  x.drawImage(soft(m,px,s*0.16,s*0.05,s*0.10,'rgba(0,0,0,.7)'),0,0);
  var t=cv(px), y=t.getContext('2d'); y.drawImage(m,0,0); y.globalCompositeOperation='source-in'; y.fillStyle=h; y.fillRect(0,0,px,px); y.globalCompositeOperation='source-atop';
  // the lamp lies on the glass, brightest at the upper left
  var gr=y.createRadialGradient(px*0.22,px*0.10,0,px*0.22,px*0.10,px*1.15); gr.addColorStop(0,'rgba(255,248,225,.13)'); gr.addColorStop(0.4,'rgba(255,240,205,.03)'); gr.addColorStop(1,'rgba(20,6,0,.16)'); y.fillStyle=gr; y.fillRect(0,0,px,px);
  gr=y.createRadialGradient(0,0,0,0,0,px*0.16); gr.addColorStop(0,'rgba(255,252,238,.42)'); gr.addColorStop(0.55,'rgba(255,250,230,.13)'); gr.addColorStop(1,'rgba(255,250,230,0)'); y.save(); y.translate(px*0.24,px*0.15); y.rotate(-0.5); y.scale(1.7,0.62); y.fillStyle=gr; y.fillRect(-px,-px,px*2,px*2); y.restore();
  y.drawImage(rim(m,px,b*1.5,-b*0.8,-b*1.0,'rgba(20,4,0,.55)'),0,0); y.drawImage(rim(m,px,b*0.5,-b*0.2,-b*0.35,'rgba(0,0,0,.35)'),0,0);
  y.drawImage(rim(m,px,b*1.2,b*0.7,b*0.7,'rgba(255,255,255,.38)'),0,0);
  x.drawImage(t,0,0);
  // a thin bright line just inside the edge that faces the lamp
  var a=cv(px), z=a.getContext('2d'); z.drawImage(rim(m,px,b*0.35,b*0.95,b*0.95,'rgba(255,255,255,.95)'),0,0); z.globalCompositeOperation='destination-out'; z.drawImage(rim(m,px,b*0.3,b*0.45,b*0.45,'#000'),0,0); x.globalAlpha=pale?0.8:0.62; x.drawImage(a,0,0); x.globalAlpha=1;
  if(v.style==='gem'){ x.strokeStyle='rgba(255,255,255,.18)'; x.lineWidth=Math.max(1,s*0.03); for(i=0;i<n*n;i++)if(has[i]){ r=Math.floor(i/n); c=i%n; x.beginPath(); x.moveTo(c*s+s*0.5,r*s+s*0.3); x.lineTo(c*s+s*0.7,r*s+s*0.5); x.lineTo(c*s+s*0.5,r*s+s*0.7); x.lineTo(c*s+s*0.3,r*s+s*0.5); x.closePath(); x.stroke(); } }
  for(i=0;i<n*n;i++)if(has[i])mark(x,v,k,(i%n+0.5)*s,(Math.floor(i/n)+0.5)*s,s*0.50,v.pack==='cb'&&v.style!=='leaves'?0.9:0.5);
}
function draw(){
  var o=cur; if(!o||!o.cv.isConnected)return false; var v=o.v, n=v.n, px=o.cv.width, s=px/n, x=o.cv.getContext('2d'), t=o.t0?(window.performance.now()-o.t0):1e9, i, e, p=PIC[v.style]||0, g=o.grid, d=o.dist, olds=[], news=[], hasO=false, hasN=false, tp=Math.max(8,Math.round(s));
  x.clearRect(0,0,px,px);
  for(i=0;i<n*n;i++){
    if(d[i]!=null){ e=t-d[i]*13; if(e>=0){ news[i]=1; hasN=true; continue; } if(o.was[i]!=null){ olds[i]=1; hasO=true; continue; } }
    x.drawImage(piece(v,g[i],tp,p),(i%n)*s,Math.floor(i/n)*s,s,s);
  }
  if(hasO)glass(x,olds,v,o.from,s,px);
  if(hasN)glass(x,news,v,g[0],s,px);
  return t<=o.far*13+20;
}
function run(){ raf=0; if(draw())raf=requestAnimationFrame(run); }
function size(gd){ var w=gd.clientWidth||360, q=Math.min(2.5,window.devicePixelRatio||1); return Math.max(120,Math.min(1200,Math.round(w*q))); }
function pads(){ var e=document.querySelectorAll('#fg-ag .ff-pad .lc'), i; for(i=0;i<e.length&&cur;i++)e[i].style.background=API.pad(i,cur.v); }
var API=window.LW_FLOOD={
  pad:function(k,v){ return 'url('+piece(v,k,160,2).toDataURL()+') 50% 50%/100% 100% no-repeat'; },
  paint:function(gd,v,flow){
    var g=v.grid.slice(), old=cur&&cur.cv.parentNode===gd?cur:null, c=old?old.cv:cv(10), i, far=0, d=pool(g,v.n), rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!old){ c.className='ff-cv'; c.setAttribute('aria-hidden','true'); gd.appendChild(c); }
    var px=size(gd); if(c.width!==px){ c.width=px; c.height=px; }
    for(i=0;i<d.length;i++)if(d[i]>far)far=d[i];
    cur={cv:c,gd:gd,v:v,grid:g,dist:d,far:far,was:old?old.dist:d,from:old?old.grid[0]:g[0],t0:flow&&old&&!rm?window.performance.now():0};
    if(raf)cancelAnimationFrame(raf); run();
  }
};
window.addEventListener('resize',function(){ setTimeout(fit,160); });
function fit(){ if(!cur||!cur.cv.isConnected)return; var px=size(cur.gd); if(cur.cv.width!==px){ cur.cv.width=px; cur.cv.height=px; memo={}; draw(); } }
var PLATE='background:linear-gradient(180deg,#6d4326 0%,#54301a 48%,#432512 100%)!important;border:1px solid #b98a3e!important;color:#ffeccb!important;box-shadow:inset 0 1px 0 rgba(255,226,170,.28),inset 0 -2px 3px rgba(0,0,0,.28),0 2px 5px rgba(0,0,0,.45)!important;text-shadow:0 1px 1px rgba(0,0,0,.6)!important;';
var LIT='background:linear-gradient(180deg,#f0d08a,#c0923f)!important;color:#2b1608!important;text-shadow:0 1px 0 rgba(255,240,200,.5)!important;', F='font-family:TableSerif,Georgia,serif!important;letter-spacing:0!important;';
// the game's one line of words stands clear of the frame
var G=HL+'#_gm{height:30px!important;line-height:22px!important;padding-bottom:8px!important;overflow:visible!important}';
K.add('flood',{
  lock:{fill:true}, stage:'#FFg',
  dress:function(ag){
    var row=ag.querySelector('.gcr'), p=ag.querySelector('.lg:not(#FFg)'), m=ag.querySelector('#_gm'), rm=ag.querySelector('.bk-room'), i, b, t;
    if(!row||!rm)return; if(p&&!p.classList.contains('ff-pad')){ p.classList.add('ff-pad'); p.style.display=''; ag.insertBefore(p,row); }
    if(m&&m.nextSibling!==rm)ag.insertBefore(m,rm);
    if(m&&/🔥/.test(m.textContent))m.textContent=m.textContent.replace(/\s*🔥(\d+)/,'  ·  streak $1');
    b=ag.querySelectorAll('.gcr .gb'); for(i=0;i<b.length;i++){ t=b[i].textContent.replace(/^(📅|⏱|#)\s*/,''); if(t!==b[i].textContent)b[i].textContent=t; }
    fit();
  },
  reg:{ sound:'stone' },
  css:G+H+'#FFg{--w:min(100cqw,100cqh,680px);--f:calc(var(--w)*.05);position:relative;flex:none;width:var(--w)!important;height:var(--w)!important;max-width:none!important;box-sizing:border-box;padding:0!important;gap:0!important;border:var(--f) solid #54301a!important;border-image:url('+D+'frame.webp) 51 fill/var(--f) stretch!important;border-radius:4px!important;background:#22120a padding-box!important;box-shadow:9px 14px 22px rgba(0,0,0,.55),2px 3px 5px rgba(0,0,0,.5)!important;overflow:visible!important}'
  +H+'#FFg::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:3;box-shadow:inset 2px 3px 6px rgba(20,8,0,.6)}'
  +H+'#FFg .lc{aspect-ratio:auto!important;background:none!important;border:0!important;box-shadow:none!important;animation:none!important;transform:none!important;will-change:auto!important}'+H+'.ff-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}'
  // six pebbles in a felt-lined trough
  +H+'.ff-pad{width:min(100%,440px)!important;max-width:none!important;box-sizing:border-box;margin:10px auto 4px!important;padding:5px 7px!important;gap:2px!important;border:0!important;border-radius:14px!important;background:#274c37 url('+D+'felt.webp) 0 0/128px 128px!important;background-blend-mode:soft-light!important;box-shadow:inset 0 3px 8px rgba(0,0,0,.6),inset 0 0 0 1px rgba(0,0,0,.4),0 0 0 4px #4a2a16,0 0 0 5px #b98a3e,0 5px 10px 4px rgba(0,0,0,.4)!important}'
  +H+'.ff-pad .lc{border:0!important;border-radius:50%!important;box-shadow:none!important;min-height:0!important;min-width:0;aspect-ratio:1!important;transition:transform .12s!important;position:relative}'
  +H+'.ff-pad .lc.lo::before{content:"";position:absolute;inset:3%;border-radius:50%;border:2.5px solid #ffdc8c;box-shadow:0 1px 2px rgba(0,0,0,.6)}'+H+'.ff-pad .lc.lo{animation:none!important}'+H+'.ff-pad .lc:active{transform:scale(.93)!important}'
  +H+'.ff-stats{padding:3px 14px!important;gap:18px!important;border-radius:14px;background:rgba(18,8,2,.50);box-shadow:inset 0 0 0 1px rgba(240,204,124,.28);flex-wrap:nowrap!important;align-items:baseline!important;font:600 14.500px/22px TableSerif,Georgia,serif!important}'+H+'.ff-stats b{color:#ffe2a6;font-weight:600!important;font-variant-numeric:tabular-nums!important}'+H+'.ff-stats b[style*="rgb(199, 80, 80)"]{color:#ff9d82!important}'
  +H+'#FFtimeWrap,'+H+'.ff-stats span:last-child{font-size:0!important}'+H+'#FFtimeWrap b,'+H+'.ff-stats span:last-child b{font:600 14.500px/22px TableSerif,Georgia,serif!important}'+H+'#FFtimeWrap::before{content:"Time ";font-size:14.500px}'+H+'.ff-stats span:last-child::before{content:"Streak ";font-size:14.500px}'
  +HL+'.gcr{display:grid!important;grid-template-columns:repeat(12,1fr)!important;gap:7px!important;align-items:stretch!important}'+H+'.ff-row{display:contents!important}'
  +H+'.ff-btn{order:1;grid-column:span 4;min-width:0!important;min-height:48px!important;height:48px;padding:0 6px!important;border-radius:11px!important;'+PLATE+'}'+H+'.ff-btn .ic{display:none}'+H+'.ff-btn .lb{font:600 14px TableSerif,Georgia,serif!important;letter-spacing:.02em!important;opacity:1!important;white-space:nowrap;text-transform:lowercase}'+H+'.ff-btn .lb::first-letter{text-transform:uppercase}'
  +HL+'.gcr .gb{grid-column:span 3;order:3;min-width:0!important;min-height:48px!important;height:48px;margin:0!important;white-space:nowrap}'+HL+'.gcr .ff-row:nth-child(2) .gb{order:1;grid-column:span 4}'+H+'#fg-ag .gcr .gb.gon{'+LIT+'}'
  +H+'.ff-seg{order:2;grid-column:span 6;display:flex!important;border-radius:11px!important;'+PLATE+'}'+H+'.ff-seg .ff-sb{flex:1;min-width:0!important;min-height:46px!important;padding:0!important;background:none!important;color:#f3dcb4!important;font:600 13px TableSerif,Georgia,serif!important}'+H+'.ff-seg .ff-sb+.ff-sb{border-left:1px solid rgba(185,138,62,.55)!important}'+H+'.ff-seg .ff-sb.on{'+LIT+'box-shadow:inset 0 2px 4px rgba(90,50,10,.45)}'
  +'@media (orientation:landscape) and (max-height:520px){'+HL+'.gcr{grid-template-columns:repeat(2,1fr)!important;gap:6px!important}'+H+'.ff-btn,'+HL+'.gcr .gb,'+HL+'.gcr .ff-row:nth-child(2) .gb{grid-column:span 1!important;height:46px!important;min-height:44px!important}'+H+'.ff-btn:first-child{grid-column:span 2!important}'+H+'.ff-seg{grid-column:span 2;flex-direction:column}'+H+'.ff-seg .ff-sb{flex:0 0 42px;min-height:42px!important}'+H+'.ff-seg .ff-sb+.ff-sb{border-left:0!important;border-top:1px solid rgba(185,138,62,.55)!important}'
  +H+'.ff-stats span{height:22px;line-height:22px!important}'+H+'.ff-stats{flex-direction:column;align-items:flex-start!important;gap:1px!important;padding:6px 14px!important}'+H+'#fg-ag>.bk-notes{top:10px}'+H+'#fg-ag>.gm{top:92px!important;font-size:13px!important}'+H+'.ff-pad{position:absolute!important;left:14px;bottom:14px;width:164px!important;margin:0!important;grid-template-columns:repeat(3,1fr)!important;z-index:4}}'
  // the look chooser: the same walnut
  +'html.cd-lamp .ff-mbg{background:rgba(18,8,2,.72)!important}html.cd-lamp .ff-modal{background:linear-gradient(rgba(50,26,12,.35),rgba(30,14,6,.55)),url('+D+'table.webp) 50% 0/560px auto!important;border:1.500px solid #b98a3e!important;border-radius:16px}'
  +'html.cd-lamp .ff-mtitle{'+F+'font-weight:600;color:#ffeccb!important}html.cd-lamp .ff-mlabel{'+F+'font-weight:600;font-size:13px!important;color:#f0c873!important}html.cd-lamp .ff-opt,html.cd-lamp .ff-pack{'+F+'font-size:14px!important;font-weight:600;color:#ffeccb!important;background:rgba(24,10,3,.50)!important;border:1px solid rgba(185,138,62,.55)!important}html.cd-lamp .ff-opt.sel,html.cd-lamp .ff-pack.sel{background:rgba(222,176,86,.28)!important;border:2px solid #e9c677!important}html.cd-lamp .ff-pack{opacity:1!important}html.cd-lamp .ff-pack .pn{'+F+'font-size:14px!important;font-weight:600;color:#ffeccb!important}'
  +'html.cd-lamp .ff-opt .ic[style*="leaf-gold"]{background:url("data:image/svg+xml,'+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><rect width='24' height='24' rx='5' fill='#b81c2c'/><path d='"+LEAF[5][0]+"' fill='#fff6de' transform='translate(3 3) scale(.75)'/></svg>").replace(/'/g,'%27')+'") center/cover!important}'
  +'html.cd-lamp .ff-done{'+F+'background:linear-gradient(180deg,#3f8a55,#276138)!important;border:1px solid #1b4a29!important;color:#fff7e2!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 3px 0 #17401f}'
});
})();
