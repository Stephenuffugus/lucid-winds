// Five in a Row on the game table: pale wood, fine lines, slate and shell stones.
// A skin only: see games/_boards.js. games/vinecross.js draws lines and stones on a
// clear canvas (class vc-tb) when this skin is on; the wood is go-board.webp behind it.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D;
K.add('vinecross',{
  lock:{fill:true}, stage:'#VCpan', move:['#VCundo','#VCredo','#VChint'],
  reg:{ sound:'stone', items:function(){ return []; } },
  css:H+'#VCpan{max-width:none!important;padding:0!important;margin:0!important;flex:none}'
  +H+'.vc-tb{display:block;width:min(100cqw + 6px,100cqh/1.0175,680px)!important;height:auto!important;margin:0 -3px;max-width:none!important;touch-action:none;border-radius:4px;background:url('+D+'go-board.webp) 0 0/100% 100% no-repeat;filter:drop-shadow(5px 9px 8px rgba(0,0,0,.55))}'
  +H+'#VCstats{border:0!important;margin:0!important;padding:0 0 6px!important;font-size:12.5px!important}'
  +H+'#fg-ag>.gm:empty{display:none!important}'+H+'#VChint{color:#ffeccb!important;border-color:#b98a3e!important}'
  // whose stones are whose
  +H+'.gu-left span[style*="7ab356"]{display:inline-block;width:34px;height:34px;margin:-7px -5px -7px -10px;vertical-align:middle;font-size:0!important;'+K.disc('goBlack')+'}'
  +'html.cd-lamp.shell-locked-fill #fg-ag>.gu-bar{font-size:14px!important}'
  +'@media (orientation:portrait),(min-height:521px){'+H+'#fg-ag .gcr{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))}}'
  +'@media (orientation:landscape) and (max-height:520px){'+H+'#fg-ag .gcr>*{flex:0 0 44px!important;min-height:44px!important;height:44px!important}'+H+'#fg-ag .gcr{gap:5px!important;margin-top:-2px!important}'+H+'#fg-ag>.gu-bar .gu-left{padding:4px 12px!important;line-height:1.25!important}'+H+'#fg-ag>.gm{top:76px!important}'+H+'#fg-ag>.bk-notes{top:128px}}'
});
})();
