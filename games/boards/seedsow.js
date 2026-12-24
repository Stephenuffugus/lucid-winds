// Mancala on the game table: a carved board and forty-eight glass pebbles that
// travel from pit to pit. A skin only: see games/_boards.js. The game redraws its pits
// with new numbers; this file reads those numbers and moves the pebbles to match.
// Pictures: mancala-up.webp (8.6 x 6.6 units) and mancala-wide.webp (8.6 x 4.9).
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, W=H+'.ss-board', L=H+'.ss-lay';
var COL=['red','amber','green','blue','violet','white','teal','orange'];
var GEO={ up:{h:6.6,y:1.40,r:1.14,s:2.36,n:2.90,m:2.84}, wide:{h:4.9,y:1.02,r:0.78,s:1.66,n:2.10,m:2.03} };
var U=0.536, R=0.205;                 // one pebble's picture, and its radius, in board units
var beads=null, pits=null, hand=[], last=null, mode='';
function calm(){ try{ return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } }
function geo(){ return window.matchMedia&&window.matchMedia('(orientation:landscape)').matches?'wide':'up'; }
// where pit i lies: 0-5 yours along the bottom, 6 your store, 7-12 the computer's along the top, 13 its store
function hole(i){ var g=GEO[mode]; return i===6||i===13?{x:i===6?3.55:-3.55,y:0,w:0.44-R,l:g.s-0.44}:i<6?{x:i-2.5,y:g.y,w:0.455-R,l:g.r-0.455}:{x:9.5-i,y:-g.y,w:0.455-R,l:g.r-0.455}; }
// let the pebbles of one pit settle: they push each other apart and the wood holds them in
function settle(i){
  var a=pits[i], h=hole(i), n=a.length, room=Math.max(3,Math.floor((h.l*2+h.w*2+0.4)*(h.w*2+0.4)*0.80/(R*R*4))), k, j, t, p, q;
  for(k=0;k<n;k++){ p=a[k]; p.z=Math.floor(k/room); if(p.in!==i){ p.in=i; var s=((p.id*37)%17)/16-0.5, u=((p.id*53)%19)/18-0.5; p.px=s*h.w*1.6; p.py=u*(h.l+h.w)*(n<5?0.9:1.7); } }
  for(t=0;t<60;t++){
    for(k=0;k<n;k++)for(j=k+1;j<n;j++){
      p=a[k]; q=a[j]; if(p.z!==q.z)continue; var dx=q.px-p.px, dy=q.py-p.py, d=Math.sqrt(dx*dx+dy*dy)||0.01, m=R*2*0.985;
      if(d<m){ var f=(m-d)/2/d; dx=dx||0.004; p.px-=dx*f; p.py-=dy*f; q.px+=dx*f; q.py+=dy*f; }
    }
    for(k=0;k<n;k++){ p=a[k]; p.px*=0.996; p.py*=0.985;
      var cy=Math.max(-h.l,Math.min(h.l,p.py)), ey=p.py-cy, e=Math.sqrt(p.px*p.px+ey*ey); if(e>h.w){ p.px*=h.w/e; p.py=cy+ey*h.w/e; } }
  }
  for(k=0;k<n;k++){ p=a[k]; put(p,h.x+p.px,h.y+p.py,1+p.z*0.05,10+p.z*60+k); }
}
function put(p,x,y,s,z){
  var v='translate('+(x/U*100).toFixed(1)+'%,'+(y/U*100).toFixed(1)+'%) scale('+s.toFixed(3)+')'; if(p.v===v)return;
  var d=p.v?Math.sqrt((x-p.x)*(x-p.x)+(y-p.y)*(y-p.y)):0; p.v=v; p.x=x; p.y=y;
  p.el.style.transitionDuration=d>1.4?'340ms':'170ms'; p.el.style.transform=v; p.el.style.zIndex=z;
}
function build(room){
  var lay=document.createElement('div'), i, e; lay.className='ss-lay'; lay.setAttribute('aria-hidden','true'); beads=[];
  for(i=0;i<48;i++){ e=document.createElement('i'); e.className='ss-pb'; e.setAttribute('data-c',COL[(i*5+(i>>3))%8]); lay.appendChild(e); beads.push({id:i,el:e,'in':-1}); }
  room.appendChild(lay);
}
function dress(ag){
  var b=ag.querySelector('.ss-board'), room=ag.querySelector('.bk-room'), row=ag.querySelector('.gcr'), i, k; if(!b||!room)return;
  // the three small buttons join the row at the foot of the screen
  var t=b.parentNode.querySelector('.ss-tools'); if(t&&row){ var o=row.querySelectorAll('.bk-tl'), nw=[].slice.call(t.children); for(i=0;i<o.length;i++)row.removeChild(o[i]); for(i=nw.length-1;i>=0;i--){ nw[i].classList.add('bk-tl'); row.insertBefore(nw[i],row.firstChild); } t.parentNode.removeChild(t); }
  var c=b.children, n=[], g=geo(), turned=g!==mode, fresh=!beads||!beads[0].el.isConnected, sum=0;
  if(b._bk&&!turned&&!fresh)return; b._bk=1; mode=g;
  function num(e){ return parseInt(e.querySelector('.cnt').textContent,10)||0; }
  n[13]=num(c[0]); for(i=0;i<6;i++){ n[12-i]=num(c[1+i]); n[i]=num(c[8+i]); } n[6]=num(c[7]);
  if(fresh){ build(room); pits=[]; hand=[]; k=0; for(i=0;i<14;i++){ pits[i]=[]; while(pits[i].length<n[i]&&k<48)pits[i].push(beads[k++]); } while(k<48)hand.push(beads[k++]); for(i=0;i<14;i++)settle(i); held(6); return; }
  if(calm())room.lastChild.classList.add('ss-calm');
  // pebbles lifted out of a pit are in the hand; a pit that has grown takes them from the hand
  var ch={}, from=[], to=-1;
  for(i=0;i<14;i++)while(pits[i].length>n[i]){ var p=pits[i].pop(); p['in']=-1; hand.push(p); ch[i]=1; to=to<0?i:to; }
  for(i=0;i<14;i++)while(pits[i].length<n[i]&&hand.length){ pits[i].push(hand.shift()); ch[i]=1; to=i; }
  for(i=0;i<14;i++)if(ch[i]||turned)settle(i);
  held(to);
}
// what is still in the hand waits above the pit that was sown last
function held(i){ if(!hand.length||i<0)return; var h=hole(i), n=hand.length; for(var k=0;k<n;k++){ var a=k*2.4, r=0.15*Math.sqrt(k); hand[k]['in']=-1; put(hand[k],h.x+Math.cos(a)*r,h.y*0.55+Math.sin(a)*r,1.2,400+k); } }
function lay(q,m){
  var g=GEO[m], h=g.h, s='', i, y=function(v){ return ((v/h+0.5)*100).toFixed(2)+'%'; }, x=function(v){ return ((v/8.6+0.5)*100).toFixed(2)+'%'; }, z=function(v){ return (v/h*100).toFixed(2)+'%'; };
  s+=H+'.bk-room{--w:min(100cqw + 8px,100cqh*'+(8.6/h).toFixed(4)+',900px)}'+W+','+L+'{aspect-ratio:'+(8.6/h).toFixed(4)+'!important}'+W+'{background:url('+D+'mancala-'+m+'.webp) 0 0/100% 100% no-repeat!important}';
  var top=z(h/2-g.y+g.r);
  for(i=0;i<6;i++)s+=W+'>:nth-child('+(i+2)+'){left:'+x(i-3)+';top:0;height:'+top+'}'+W+'>:nth-child('+(i+9)+'){left:'+x(i-3)+';bottom:0;height:'+top+'}';
  // inside a pit's own box: the carved hollow, and the number between it and the edge
  var box=h/2-g.y+g.r, gap=h/2-g.y-g.r;
  s+=W+'>.ss-pit::before{top:'+(gap/box*100).toFixed(2)+'%;bottom:0}'+W+'>:nth-child(n+9)::before{top:0!important;bottom:'+(gap/box*100).toFixed(2)+'%!important}';
  s+=W+' .ss-pit .cnt{top:0!important;bottom:auto!important;height:'+(gap/box*100).toFixed(2)+'%}'+W+'>:nth-child(n+9) .cnt{top:auto!important;bottom:0!important}';
  s+=W+'>.ss-store{width:'+(1/8.6*100).toFixed(2)+'%;height:100%;top:0}'+W+'>.opp{left:'+x(-4.05)+'}'+W+'>.mine{left:'+x(3.05)+'}';
  s+=W+'>.ss-store .cnt,'+W+'>.ss-store .lbl{height:'+z(h/2-g.s)+'}';
  return q?q+'{'+s+'}':s;
}
var bg=''; for(var i=0;i<COL.length;i++)bg+=L+'>[data-c='+COL[i]+']{'+K.pebble(COL[i])+'}';
var INK='font:700 19px/1 TableSerif,Georgia,serif!important;color:#2b1206!important;text-shadow:0 1px 0 rgba(255,226,176,.55)!important;letter-spacing:0!important';
K.add('seedsow',{
  lock:{fill:true}, stage:'#SSpan', dress:dress,
  reg:{ sound:'stone', items:function(){ return []; } },
  css:H+'.bk-room{position:relative}@media (max-width:380px){html.cd-lamp.shell-locked-fill #fg-ag #_gm{font-size:13.5px!important}}'+H+'#fg-ag>.gu-bar{display:none!important}'+H+'.ss-stats{font-size:12.5px!important;padding:0 0 6px!important}'
  +H+'#SSpan{width:100%!important;max-width:none!important;padding:0!important;margin:0!important;display:flex;align-items:center;justify-content:center}'
  +lay('','up')+lay('@media (orientation:landscape)','wide')
  +W+'{display:block!important;flex:none;position:relative;width:var(--w)!important;max-width:none!important;margin:0 -4px!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:visible!important;filter:drop-shadow(5px 9px 9px rgba(0,0,0,.55))}'+W+'::before{display:none}'
  +W+'>.ss-store,'+W+'>.ss-pit{position:absolute!important;display:block!important;box-sizing:border-box;margin:0!important;padding:0!important;min-height:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;transform:none!important;animation:none!important;aspect-ratio:auto!important;transition:none!important}'
  +W+'>.ss-pit{width:11.628%}'+W+' .ss-seeds{display:none!important}'
  +W+' .cnt{position:absolute!important;left:0!important;right:0!important;transform:none!important;display:flex!important;align-items:center;justify-content:center;'+INK+'}'
  +W+'>.ss-store .cnt{font-size:25px!important}'+W+'>.ss-store .lbl{position:absolute;left:0;right:0;margin:0!important;display:flex;align-items:center;justify-content:center;opacity:1!important;'+INK+';font-size:14px!important}'
  +W+'>.ss-store .lbl{top:0}'+W+'>.ss-store .cnt{bottom:0}'
  +W+'>.ss-pit::before{content:"";position:absolute;left:3.5%;right:3.5%;border-radius:999px;pointer-events:none}'
  +W+'>.playable::before{box-shadow:0 0 0 2px rgba(255,236,186,.85),0 0 0 3.5px rgba(120,62,16,.55)}'+W+'>.playable:active::before{background:rgba(255,226,140,.28)}'
  +W+'>.last::before{box-shadow:0 0 0 2px rgba(120,56,10,.75)}'+W+'>.last.playable::before{box-shadow:0 0 0 2px rgba(255,236,186,.85),0 0 0 3.5px rgba(120,62,16,.55)}'
  +'@keyframes bkSs{50%{opacity:.45}}'+W+'>.hint::before{box-shadow:0 0 0 4px #ffd45e,0 0 0 6px rgba(90,44,6,.8),inset 0 0 14px 3px rgba(255,212,94,.65)!important;animation:bkSs 1s ease-in-out infinite}'
  +W+'>.captured::before{box-shadow:0 0 0 3.5px #c4381f,inset 0 0 14px 3px rgba(255,120,70,.6)!important}'
  +L+'{position:absolute;left:50%;top:50%;width:var(--w);translate:-50% -50%;z-index:5;pointer-events:none}'
  +H+'.ss-pb{position:absolute;left:50%;top:50%;width:'+(U/8.6*100).toFixed(3)+'%;aspect-ratio:1;margin:-'+(U/17.2*100).toFixed(3)+'% 0 0 -'+(U/17.2*100).toFixed(3)+'%;transition:transform 170ms cubic-bezier(.3,.7,.4,1)}'+H+'.ss-calm>.ss-pb{transition:none}'+bg
  +H+'.ss-banner{background:linear-gradient(160deg,#f1d694,#d0a650 42%,#a37e32)!important;border:0!important;border-radius:9px!important;color:#2b1608!important;font:700 19px TableSerif,Georgia,serif!important;letter-spacing:0!important;box-shadow:inset 0 1px 0 rgba(255,244,210,.7),0 0 0 1px rgba(80,52,12,.7),0 8px 18px rgba(0,0,0,.6)!important;width:max-content;padding:9px 20px!important}'
  // the long rules page: heavy paper
  +'html.cd-lamp #SSrulesOV{background:rgba(16,7,2,.8)!important;backdrop-filter:none!important}html.cd-lamp #SSrulesOV .card{background:#fbf4e2 url('+D+'felt.webp) 0 0/128px 128px!important;background-blend-mode:soft-light!important;border:0!important;box-shadow:0 0 0 1px #8f6a2a,0 0 0 5px #fbf4e2,0 0 0 6px #b98a3e,0 18px 44px rgba(0,0,0,.6)!important;color:#3a2616!important;font:500 15.5px/1.45 TableSerif,Georgia,serif!important}'
  +'html.cd-lamp #SSrulesOV h2{font:600 18px TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#8a3d14!important;border-color:rgba(138,61,20,.3)!important}html.cd-lamp #SSrulesOV strong{color:#8a3d14!important}'
  +'html.cd-lamp #SSrulesOV .gb{font:600 16px TableSerif,Georgia,serif!important;color:#ffeccb!important;background:linear-gradient(180deg,#6d4326,#432512)!important;border:1px solid #b98a3e!important;border-radius:11px!important}'
  +'@media (orientation:portrait),(min-height:521px){'+H+'#fg-ag .gcr{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))}'+H+'#fg-ag .gcr>.bk-tl{grid-column:span 2}'+H+'#fg-ag .gcr>:not(.bk-tl){grid-column:span 3}}'
  // a phone on its side: a little less board, so the words fit beside it
  +'@media (orientation:landscape) and (max-height:520px){'+H+'.bk-room{--w:min(100cqw - 158px,100cqh*1.7551)}'+H+'#SSpan{justify-content:flex-end;padding-right:4px!important;box-sizing:border-box}'+W+'{margin:0!important}'+L+'{left:auto;right:4px;translate:0 -50%}'+H+'#fg-ag>.gm{top:14px!important;width:146px!important}'+H+'#fg-ag>.bk-notes{top:118px}}'
});
})();
