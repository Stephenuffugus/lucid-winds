// Reversi on the game table: a felt board in a walnut frame, two-sided stones that
// really turn over. A skin only: see games/_boards.js. Pictures: reversi-board.webp
// (same camera as the chess board), reversi-stones.webp (nine pictures of one stone
// turning, black side up to ivory side up).
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, W=H+'.rv-wrap ';
var S='background:url('+D+'reversi-stones.webp) ', B=S+'0 0/900% 100% no-repeat', I=S+'100% 0/900% 100% no-repeat';
var was=null, fly={};
function now(){ return window.performance&&performance.now?performance.now():Date.now(); }
function calm(){ try{ return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } }
// put a stone's motion on its (possibly just rebuilt) element, at the moment it had reached
function play(e,f){
  if(!e.animate)return; var t=now()-f.t, w=[];
  if(f.put)w.push(e.animate([{translate:'0 -16px',scale:'1.18',opacity:0},{opacity:1,offset:0.4},{translate:'0 0',scale:'1',opacity:1}],{duration:190,delay:f.d,easing:'cubic-bezier(.4,0,.7,1)',fill:'backwards'}));
  else{
    w.push(e.animate([{backgroundPosition:(f.to===2?'0%':'100%')+' 0'},{backgroundPosition:(f.to===2?'100%':'0%')+' 0'}],{duration:330,delay:f.d,easing:'steps(8)',fill:'backwards'}));
    w.push(e.animate([{scale:'1'},{scale:'1.1',offset:0.45},{scale:'1'}],{duration:330,delay:f.d,easing:'ease-in-out'}));
  }
  for(var i=0;i<w.length;i++)w[i].currentTime=t;
}
function dress(ag){
  var c=ag.querySelectorAll('.rvb .rvc'), i, e, k, cur=[], n=0, o=0, last=-1; if(c.length!==64)return;
  for(i=0;i<64;i++){ e=c[i].firstElementChild; k=0; if(e){ k=+e.getAttribute('data-bk')||(e.innerHTML.indexOf('#3a6a2a')>=0?1:2); if(!e.hasAttribute('data-bk'))e.setAttribute('data-bk',k); n++; } cur[i]=k; if(was&&was[i])o++; if(c[i].classList.contains('rv-last'))last=i; }
  if(was&&!calm()){
    var fresh=n===4&&o!==4, back=n<o, t=now();   // a new game, or a move taken back
    for(i=0;i<64;i++)if(was[i]!==cur[i]){
      if(!cur[i]||fresh&&was[i]){ delete fly[i]; continue; }
      if(!was[i])fly[i]={t:t,put:1,d:fresh?(i%8)*30:0};
      else{ var dx=last<0||back?0:Math.max(Math.abs(i%8-last%8),Math.abs((i>>3)-(last>>3))); fly[i]={t:t,to:cur[i],d:back?0:90+dx*45}; }
    }
  }
  was=cur;
  for(i in fly){ var f=fly[i]; if(now()-f.t>f.d+340){ delete fly[i]; continue; } e=c[i].firstElementChild; if(e&&e._rvF!==f){ e._rvF=f; play(e,f); } }
}
K.add('reversi',{
  lock:{fill:true}, stage:'.rv-wrap', move:['#RVundo','#RVhint'], dress:dress,
  reg:{ sound:'disc', items:function(){ return []; } },
  css:H+'#fg-ag>.gu-bar{display:none!important}'+H+'.bk-notes>div[style*="max-width: 400px"]{display:none!important}'   // the same words stand on the ? page
  +H+'#RVstats{order:2;font-size:12.5px!important}'
  // the score: each side's own stone, its count, whose it is
  +H+'.rv-score{width:min(100%,400px);display:grid!important;grid-template-columns:1fr 1fr;gap:0 4px!important;padding:2px 0 6px!important;align-items:center}'
  +H+'.rv-score>span{font-size:0!important;color:#ffeccb!important;display:flex;align-items:center;gap:7px}'
  +H+'.rv-score>span:first-child{justify-content:flex-start}'+H+'.rv-score>span:last-child{flex-direction:row-reverse;justify-content:flex-start}'
  +H+'.rv-score>span:nth-child(2){font-size:15.5px!important;grid-column:1/3;grid-row:2;justify-content:center;padding-bottom:4px}'
  +H+'.rv-score strong{font-size:25px!important;line-height:32px;color:#ffeccb!important;font-weight:700}'
  +H+'.rv-score>span:first-child::before,'+H+'.rv-score>span:last-child::after{content:"";width:46px;height:46px;margin:-5px -8px -9px}'
  +H+'.rv-score>span:first-child::before{'+B+'}'+H+'.rv-score>span:last-child::after{order:-1;'+I+'}'
  +H+'.rv-score>span:first-child::after{content:"You";font-size:14px;color:#f3dcb4}'+H+'.rv-score>span:last-child::before{content:"Computer";font-size:14px;color:#f3dcb4;order:3}'
  // the board
  +H+'.rv-wrap{--w:min(100cqw + 24px,100cqh*1.081,660px);margin:0 -12px!important;flex:none;position:relative;display:block!important;width:var(--w)!important;max-width:none!important;aspect-ratio:1080/999;padding:0!important;box-sizing:border-box;background:url('+D+'reversi-board.webp) 0 0/100% 100% no-repeat}'
  +W+'.rv-coords{display:none!important}'+W+'.rv-row{display:block!important}'
  +W+'.rvb{position:absolute;left:7.08%;top:7.23%;width:85.84%!important;max-width:none!important;height:83.4%;grid-template-rows:repeat(8,1fr);gap:0!important;margin:0!important;border:0!important;border-radius:0!important;overflow:visible!important;background:none!important;box-shadow:none!important;animation:none!important}'
  +W+'.rvc{aspect-ratio:auto!important;min-height:0!important;min-width:0;background:none!important;box-shadow:none!important;transition:none!important}'
  +W+'.rvc.rv-star::before{display:none}'
  +W+'.rvc.rv-last{background:radial-gradient(circle at 50% 50%,rgba(255,214,110,.34),rgba(255,206,90,.20))!important;box-shadow:inset 0 0 0 1.5px rgba(255,220,130,.55)!important}'
  +W+'.rvc.rvv::after{width:25%;height:auto;aspect-ratio:1;background:radial-gradient(circle at 38% 32%,#fff0c4,#dcae58 72%);box-shadow:0 1px 3px rgba(0,0,0,.55);opacity:.9;animation:none}'
  +W+'.rvc.rvv:active{background:rgba(255,232,150,.28)!important}'
  +W+'.rvc.rv-hint{background:rgba(255,214,110,.30)!important;box-shadow:inset 0 0 0 3px #ffd76a!important}'
  +W+'.rvc.rv-hint::after{transform:none;inset:0;margin:auto;width:46%;height:auto;aspect-ratio:1;border:0;border-radius:50%;background:radial-gradient(circle at 38% 32%,#fff6d8,#e8b850 72%);box-shadow:0 2px 5px rgba(0,0,0,.55);animation:none}'
  +W+'svg{position:absolute;left:-26%;top:-32%;width:152%!important;height:auto!important;aspect-ratio:1;filter:none!important;transition:none!important;animation:none!important;overflow:visible;pointer-events:none}'+W+'svg>*{display:none}'
  +W+'svg[data-bk="1"]{'+B+'}'+W+'svg[data-bk="2"]{'+I+'}'
  +'@media (orientation:landscape) and (max-height:520px){'+H+'.rv-score{width:150px!important;grid-template-columns:1fr!important}'+H+'.rv-score>span:last-child{flex-direction:row;justify-content:flex-start}'+H+'.rv-score>span:last-child::before{order:3}'+H+'.rv-score>span:nth-child(2){order:3;grid-column:1;grid-row:auto;justify-content:flex-start;font-size:14px!important;padding-top:4px}'+H+'#fg-ag>.bk-notes{top:12px}'+H+'#fg-ag>.gm{top:auto!important;bottom:14px}}'
});
})();
