// Chess on the game table. A skin only: see games/_boards.js.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var D=K.D, H=K.H, pieces=K.pieces, taken=K.taken, cellAt=K.cellAt;
// ── CHESS: turned boxwood and ebony on walnut and maple ──────────────────
// board picture: 1080 x 999 for 9.32 x 8.62 squares seen from 64 degrees; the
// squares start 7.08% in and 7.23% down, 10.73% wide and 10.43% tall.
var MEN={K:0,Q:1,R:2,B:3,N:4,P:5};
K.add('chess',{
  lock:{fill:true},
  man:function(color,t){ return '<i class="chp bk-m" data-t="'+color+t+'" style="--c:'+MEN[t]+';--r:'+(color==='w'?0:1)+'"></i>'; },
  reg:{ sound:'wood', lift:1, stag:0,
    items:function(ag){ var o=pieces('.chb .bk-m',function(e){ return e.getAttribute('data-t'); })(ag); if(!o.length)o=pieces('.chb .chs>img',function(e){ return e.getAttribute('src'); })(ag); for(var i=0;i<o.length;i++)o[i].cell=o[i].el.parentNode; return o; },
    leave:function(p,ghost,gone,on){ p.home=cellAt('.chb .chs',p.r); taken(p,ghost,gone,on); } },
  room:'#CHboard',
  css:H+'#CHboard{gap:8px}'+H+'#CHm{margin-left:.35em}'
  +H+'.ch-status{display:none!important}'
  +H+'.ch-cap-row{flex:0 0 32px;height:32px;padding:0 10px;position:relative;gap:0;flex-wrap:nowrap;justify-content:flex-start;align-items:center;width:min(100%,400px);box-sizing:border-box;overflow:visible;border-radius:10px;'
  +'background:#274c37 url('+D+'felt.webp) 0 0/128px 128px;background-blend-mode:soft-light;box-shadow:inset 0 3px 7px rgba(0,0,0,.6),inset 0 0 0 1px rgba(0,0,0,.4),0 0 0 3px #4a2a16,0 0 0 4px #b98a3e,0 3px 8px 3px rgba(0,0,0,.4)}'
  +H+'.ch-cap-row::after{position:absolute;right:12px;top:0;font:600 13px/32px TableSerif,Georgia,serif;color:rgba(255,240,205,.72);content:"You"}'+H+'.ch-cap-row:first-child::after{content:"Computer"}'
  +H+'.ch-cap-row .bk-m{position:relative;flex:0 0 25px;width:25px;margin-right:-4px;height:34px;background-size:348px 116px;background-position:calc(var(--c)*-58px - 17px) calc(var(--r)*-58px - 15px);-webkit-mask-image:linear-gradient(90deg,#000 76%,transparent);mask-image:linear-gradient(90deg,#000 76%,transparent)}'
  +H+'.bk-m{display:block;position:absolute;pointer-events:none;background:url('+D+'chess-men.webp) no-repeat;background-size:600% 200%;background-position:calc(var(--c)*20%) calc(var(--r)*100%)}'
  +H+'.ch-wrap{width:min(calc(100cqw + 24px),calc((100cqh - 88px)*1.081),660px)!important;flex:none;box-shadow:none!important;margin:-6px -12px -8px!important}'
  +H+'.ch-wrap::after{display:none!important}'
  +H+'.ch-wrap.ch-plain{aspect-ratio:1080/999;padding:0;border:0;background:url('+D+'chess-board.webp) 0 0/100% 100% no-repeat}'
  +H+'.ch-wrap.ch-plain .chb{position:absolute;left:7.08%;top:7.23%;right:auto;bottom:auto;width:85.84%;height:83.4%;grid-template-rows:repeat(8,1fr);overflow:visible;border-radius:0}'
  +H+'.ch-plain .chs{aspect-ratio:auto;background-image:none!important;background-color:transparent!important;box-shadow:none!important;animation:none!important}'
  +H+'.ch-plain .chs .bk-m{width:186%;height:auto;filter:none;aspect-ratio:1/.9;left:-43%;top:-48%}'
  +H+'.ch-plain .chs.ch-last{background:rgba(250,208,64,.46)!important}'
  +H+'.ch-plain .chs.ch-sel{background:rgba(255,232,150,.5)!important;box-shadow:inset 0 0 0 2.5px #fff0bf,inset 0 0 9px 2px rgba(255,190,60,.9)!important}'
  +H+'.ch-plain .chs.ch-sel .bk-m{translate:0 -7px}'
  +H+'.ch-plain .chs.ch-check{background:radial-gradient(ellipse at center,rgba(255,60,40,.95) 0%,rgba(235,40,30,.6) 45%,rgba(220,30,20,.12) 80%)!important}'
  +H+'.ch-plain .chs.ch-check .bk-m{filter:drop-shadow(0 0 2px #ff3b22) drop-shadow(0 0 5px #ff3b22)}'
  +H+'.ch-plain .chs.ch-move::after{z-index:3;width:29%;height:auto;aspect-ratio:1;background:radial-gradient(circle at 38% 32%,#d6f7b2,#74bd57 75%);box-shadow:0 1px 3px rgba(0,0,0,.5);opacity:.92}'
  +H+'.ch-plain .chs.ch-cap{background:radial-gradient(closest-side,rgba(214,38,26,.30) 74%,rgba(214,38,26,.98) 78%,rgba(255,96,70,.98) 91%,rgba(0,0,0,0) 97%)!important}'
  +H+'.ch-plain .chs.ch-cap::after{display:none}'
  +H+'.ch-wrap.ch-themed:not(.ch-plain){background:linear-gradient(160deg,#6b3d22,#3d2110)!important;border:1px solid #b98a3e!important;padding:12px!important;box-shadow:0 14px 26px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,220,160,.3)!important}'
  +'@media (orientation:landscape) and (max-height:520px){'+H+'.ch-wrap{width:calc(100cqh*1.081)!important}'+H+'.ch-cap-row{position:absolute;left:8px;width:154px;height:38px;flex:none;flex-wrap:wrap;overflow:hidden}'+H+'.ch-cap-row:first-child{top:calc(50cqh - 14px)}'+H+'.ch-wrap~.ch-cap-row{bottom:8px}'+H+'.ch-cap-row .bk-m{flex-basis:25px;margin-right:-13px}}'
  +H+'.ch-promo{background:linear-gradient(180deg,#6d4326,#432512)!important;border:1.5px solid #d9a94f!important;z-index:900!important;box-shadow:0 14px 40px rgba(0,0,0,.7)!important}'
  +H+'.ch-promo .ch-promo-p{position:relative;width:56px;height:62px;background:#e6c48d!important;overflow:hidden}'
  +H+'.ch-promo .bk-m,'+H+'.chc-plain .bk-m{position:absolute;inset:0;width:100%;height:100%;background-size:576px 192px;background-position:calc(var(--c)*-96px - 20px) calc(var(--r)*-96px - 22px)}'
  +H+'.chc-card .chc-plain{position:relative;overflow:hidden;background:#e6c48d}'
});
})();
