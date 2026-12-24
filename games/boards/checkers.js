// Checkers on the game table. A skin only: see games/_boards.js.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, W=H+'.ckb ';
// the game draws one of four pictures: yours, theirs, and the two kings
function kind(s){ var h=s.innerHTML; return (h.indexOf('#3a5a2a')>=0?'light':'dark')+(h.indexOf('M10 16')>=0?'King':''); }
K.add('checkers',{
  lock:{fill:true}, stage:'#CK', move:['#CKundo','#CKhint'],
  dress:function(ag){ var e=ag.querySelectorAll('.ckc>svg:not([data-bk])'); for(var i=0;i<e.length;i++){ var k=kind(e[i]); e[i].setAttribute('data-bk',k); e[i].parentNode.classList.add('bk-has'); } },
  reg:{ sound:'wood', lift:1, stag:0,
    items:function(ag){ return K.pieces('.ckc>svg',kind)(ag); },
    leave:function(p,ghost,gone,on){ p.home=K.cellAt('.ckb .ckc',p.r); K.taken(p,ghost,gone,on); } },
  css:H+'.bk-notes>div[style*="max-width: 400px"]{display:none!important}'   // the same words stand on the ? page
  +H+'.gu-left span[style*="7ab356"]{color:#f3d7a2!important}'+H+'.gu-left span[style*="C8A84B"]{color:#b4503f!important}'
  +H+'.ckb{--w:min(100cqw + 24px,100cqh*1.081,660px);margin:0 -12px!important;flex:none;position:relative;width:var(--w)!important;height:auto!important;aspect-ratio:1080/999;grid-template-rows:repeat(8,1fr);padding:0!important;box-sizing:border-box;border:solid transparent!important;border-width:0!important;border-radius:0!important;overflow:visible!important;box-shadow:none!important;background:url('+D+'chess-board.webp) 0 0/100% 100% no-repeat!important;padding:calc(var(--w)*.0669) calc(var(--w)*.0708) calc(var(--w)*.0866)!important;animation:none!important}'
  +W+'.ckc{aspect-ratio:auto!important;min-height:0!important;background:none!important;box-shadow:none!important;transition:none!important}'
  +W+'.ckc.ck-last{background:rgba(250,208,64,.42)!important}'
  +W+'.ckc.cks{background:rgba(255,232,150,.5)!important;box-shadow:inset 0 0 0 2.5px #fff0bf,inset 0 0 9px 2px rgba(255,190,60,.9)!important}'
  +W+'.ckc.ck-hint-src{box-shadow:inset 0 0 0 3px #ffd76a!important}'
  +W+'.ckc.ck-move::after{width:30%;height:auto;aspect-ratio:1;z-index:3;background:radial-gradient(circle at 38% 32%,#d6f7b2,#74bd57 75%);box-shadow:0 1px 3px rgba(0,0,0,.5)}'
  +W+'svg{position:absolute;left:-26%;top:-32%;width:152%!important;height:auto!important;aspect-ratio:1;filter:none!important;transition:none!important;overflow:visible}'+W+'svg>*{display:none}'
  +W+'svg[data-bk=light]{'+K.disc('light')+'}'+W+'svg[data-bk=dark]{'+K.disc('dark')+'}'+W+'svg[data-bk=lightKing]{'+K.disc('lightKing')+'}'+W+'svg[data-bk=darkKing]{'+K.disc('darkKing')+'}'
  +W+'.cks svg{translate:0 -6px}'
});
})();
