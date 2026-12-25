// Finger aim for boards whose squares are smaller than a fingertip (hard Minesweeper, Flood, the 9 by 9 maze, Battleship).
// Touch the board and a round glass shows the squares under the finger at full size, clear of the hand.
// Slide to move the aim, lift to act, slide off the board to let go. Squares that are big enough are left alone,
// so is a mouse, and a game must work without this file (guard with if(window.LW_AIM)).
// LW_AIM.add(el,{src:()=>element to enlarge, cell:()=>square size in px, at:(x,y)=>{id,x,y,w,h}|null in page px,
//               tap:(id), hold:(id) optional, canHold:(id), off:()=>true while the board takes no touch})
(function(){
'use strict';
if(window.LW_AIM)return;
var SIZE=148, WANT=50, MIN=44, HOLD=600;
function css(){ if(document.getElementById('lwaim-css'))return; var s=document.createElement('style'); s.id='lwaim-css';
  s.textContent='.lwaim{position:fixed!important;left:0;top:0;width:'+SIZE+'px;height:'+SIZE+'px;margin:0!important;padding:0!important;border-radius:50%;overflow:hidden;z-index:9000;pointer-events:none;background:#2a170b;box-shadow:0 0 0 3px #d9a94f,0 0 0 5px #5a3513,0 10px 22px rgba(0,0,0,.6);contain:strict}'
   +'.lwaim-in{position:absolute;left:0;top:0;transform-origin:0 0}'
   +'.lwaim-in>*{position:absolute!important;left:0!important;top:0!important;margin:0!important;transform:none!important;max-width:none!important;max-height:none!important;animation:none!important}'
   +'.lwaim-in *{animation:none!important;transition:none!important}'
   +'.lwaim-ring{position:absolute;box-sizing:border-box;border:3px solid #fff3cf;border-radius:7px;box-shadow:0 0 0 2px rgba(40,18,4,.85),inset 0 0 0 1px rgba(40,18,4,.6);overflow:hidden}'
   +'.lwaim-ring.go::after{content:"";position:absolute;left:0;right:0;bottom:0;top:0;background:rgba(214,60,34,.42);transform-origin:50% 100%;animation:lwaimHold '+(HOLD-200)+'ms linear 200ms both}'
   +'@keyframes lwaimHold{from{transform:scaleY(0)}to{transform:scaleY(1)}}'
   +'@media (prefers-reduced-motion:reduce){.lwaim-ring.go::after{animation-timing-function:steps(3)}}';
  document.head.appendChild(s); }
function copy(src){
  var c=src.cloneNode(true), r=src.getBoundingClientRect(), w=src.offsetWidth||r.width, h=src.offsetHeight||r.height, i;
  var a=src.tagName==='CANVAS'?[src]:src.getElementsByTagName('canvas'), b=src.tagName==='CANVAS'?[c]:c.getElementsByTagName('canvas');
  for(i=0;i<a.length;i++)try{ b[i].getContext('2d').drawImage(a[i],0,0); }catch(e){}
  c.style.setProperty('--w',w+'px'); c.style.setProperty('width',w+'px','important'); c.style.setProperty('height',h+'px','important');
  c.setAttribute('aria-hidden','true'); return c;
}
function add(el,o){
  if(!el||el._lwaim)return; el._lwaim=1; css();
  var on=null, eat=0;
  function shut(){ if(!on)return; clearTimeout(on.t); if(on.lens.parentNode)on.lens.parentNode.removeChild(on.lens); on=null; }
  function fill(){ on.src=o.src(); on.box.innerHTML=''; if(on.src)on.box.appendChild(copy(on.src)); }
  function arm(){
    clearTimeout(on.t); on.ring.className='lwaim-ring'; if(!on.hit||!o.hold||on.done||(o.canHold&&!o.canHold(on.hit.id)))return;
    void on.ring.offsetWidth; on.ring.className='lwaim-ring go';
    on.t=setTimeout(function(){ if(!on||!on.hit)return; var id=on.hit.id; on.done=id; o.hold(id); if(!on)return; fill(); show(); on.ring.className='lwaim-ring'; },HOLD);
  }
  function show(){
    var s=on.src; if(!s)return; var r=s.getBoundingClientRect(), h=on.hit, real=r.width/(s.offsetWidth||r.width);
    var k=Math.max(1.35,Math.min(3,WANT/o.cell())), cx=h?h.x+h.w/2:on.x, cy=h?h.y+h.h/2:on.y;
    on.box.style.transform='translate('+(SIZE/2-(cx-r.left)*k)+'px,'+(SIZE/2-(cy-r.top)*k)+'px) scale('+(k*real)+')';
    on.ring.style.display=h?'block':'none';
    if(h){ on.ring.style.width=h.w*k+'px'; on.ring.style.height=h.h*k+'px'; on.ring.style.left=(SIZE-h.w*k)/2+'px'; on.ring.style.top=(SIZE-h.h*k)/2+'px'; }
    // above the finger; beside it when there is no room above
    var W=window.innerWidth, L=on.x-SIZE/2, T=on.y-SIZE-46;
    if(T<6){ T=Math.max(8,Math.min(on.y-SIZE/2,window.innerHeight-SIZE-8)); L=on.x>W/2?on.x-SIZE-52:on.x+52; }
    L=Math.max(8,Math.min(W-SIZE-8,L));
    on.lens.style.left=(L-on.ox)+'px'; on.lens.style.top=(T-on.oy)+'px';
  }
  function move(x,y){ var old=on.hit&&on.hit.id; on.x=x; on.y=y; on.hit=o.at(x,y); var id=on.hit&&on.hit.id; if(id!==old){ if(on.done!==id)on.done=null; arm(); } show(); }
  el.addEventListener('pointerdown',function(e){
    eat=0; if(on){ e.stopImmediatePropagation(); e.preventDefault(); return; }
    if(e.pointerType==='mouse'||(o.off&&o.off()))return;
    var s=o.src(); if(!s||!s.contains(e.target)&&s!==e.target)return;
    var c=o.cell(); if(!c||c>=MIN)return;
    e.stopImmediatePropagation(); eat=1;
    var lens=document.createElement('div'), box=document.createElement('div'), ring=document.createElement('div');
    lens.className='lwaim'; box.className='lwaim-in'; ring.className='lwaim-ring'; lens.appendChild(box); lens.appendChild(ring);
    (document.getElementById('fg-ag')||document.body).appendChild(lens);
    var b=lens.getBoundingClientRect(); // a boxed page moves the zero point of "fixed"
    on={id:e.pointerId,lens:lens,box:box,ring:ring,ox:b.left,oy:b.top,x:0,y:0,hit:null,done:null,t:0,src:null};
    try{ el.setPointerCapture(e.pointerId); }catch(x){}
    fill(); move(e.clientX,e.clientY);
  },true);
  el.addEventListener('pointermove',function(e){ if(!on)return; e.stopImmediatePropagation(); if(e.pointerId===on.id)move(e.clientX,e.clientY); },true);
  el.addEventListener('pointerup',function(e){ if(!on)return; e.stopImmediatePropagation(); if(e.pointerId!==on.id)return;
    move(e.clientX,e.clientY); var h=on.hit, d=on.done; shut(); if(h&&d===null)o.tap(h.id); },true);
  el.addEventListener('pointercancel',function(e){ if(on&&e.pointerId===on.id)shut(); },true);
  function quiet(e){ if(!eat)return; e.stopImmediatePropagation(); if(e.cancelable)e.preventDefault(); }
  el.addEventListener('touchstart',quiet,{capture:true,passive:false});
  el.addEventListener('touchmove',quiet,{capture:true,passive:false});
  el.addEventListener('touchend',quiet,{capture:true,passive:false});
  el.addEventListener('click',function(e){ if(eat&&e.isTrusted)quiet(e); },true);
  if(window._lwRegisterGameCleanup)window._lwRegisterGameCleanup(shut);
}
// the plain case: a square grid of n by n children
function grid(el,n){ return {
  cell:function(){ var c=el.children[0]; return c?c.getBoundingClientRect().width:0; },
  at:function(x,y){ var N=n(), a=el.children[0], b=el.children[N*N-1]; if(!a||!b)return null; a=a.getBoundingClientRect(); b=b.getBoundingClientRect();
    var c=Math.floor((x-a.left)/(b.right-a.left)*N), r=Math.floor((y-a.top)/(b.bottom-a.top)*N); if(c<0||r<0||c>=N||r>=N)return null;
    var q=el.children[r*N+c].getBoundingClientRect(); return {id:r*N+c,x:q.left,y:q.top,w:q.width,h:q.height}; } }; }
window.LW_AIM={add:add,grid:grid};
})();
