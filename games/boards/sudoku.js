// Sudoku on the game table: a sheet of cream paper, printed givens, a blue-black pen.
// A skin only: see games/_boards.js. The sheet's lines are one drawing over the cells.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, S='#fg-ag #Ug ', i, a='', b='';
for(i=1;i<9;i++)if(i%3)a+='M'+i*100+' 0V900M0 '+i*100+'H900'; b='M300 0V900M600 0V900M0 300H900M0 600H900';
var LINES='url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 900 900\' preserveAspectRatio=\'none\'%3E%3Cg fill=\'none\' stroke=\'%23402512\'%3E%3Cpath stroke-width=\'2.4\' stroke-opacity=\'.5\' d=\''+a+'\'/%3E%3Cpath stroke-width=\'8\' d=\''+b+'\'/%3E%3C/g%3E%3C/svg%3E")';
var PL='border:1px solid #b98a3e!important;background:linear-gradient(180deg,#6d4326,#54301a 48%,#432512)!important;color:#ffeccb!important;text-shadow:0 1px 1px rgba(0,0,0,.6);box-shadow:inset 0 1px 0 rgba(255,226,170,.28),0 2px 5px rgba(0,0,0,.45)!important;';
K.add('sudoku',{
  lock:{fill:true}, room:'.bk-room',
  reg:{sound:'wood',land:0},
  css:H+'#fg-ag .bk-room{gap:12px;justify-content:center}'
  +H+S.trim()+'{--w:min(100cqw - 22px,100cqh - 196px,600px);flex:none;box-sizing:content-box;width:var(--w)!important;height:var(--w);grid-template-rows:repeat(9,minmax(0,1fr));margin:9px 0 6px!important;overflow:visible!important;animation:none!important;border:2.5px solid #402512!important;border-radius:1px!important;background:#f6ead0 url('+D+'felt.webp) 0 0/128px!important;background-blend-mode:soft-light!important;'
  +'box-shadow:0 0 0 8px #f6ead0,0 0 0 8.6px #cdb68a,1px 2px 0 9px #d9c69c,9px 13px 20px 7px rgba(0,0,0,.5)!important}'
  +H+S+'.uc{aspect-ratio:auto!important;min-width:0;min-height:0;box-shadow:none!important;background:none;border-radius:0;font:700 calc(var(--w)*.073)/1 TableSerif,Georgia,serif!important;font-variant-numeric:lining-nums!important;letter-spacing:0;transition:background .12s!important;text-shadow:none!important}'
  +H+S+'.uc::after{display:none}'
  +H+S+'.uc.uf{color:#2b1a10!important}'
  +H+S+'.uc:not(.uf){color:#23459a!important;font-style:italic!important;font-weight:600!important}'
  +H+S+'.uc.uh{background:rgba(190,140,60,.17)!important}'
  +H+S+'.uc.un{background:rgba(255,200,60,.55)!important}'
  +H+S+'.uc.us{background:rgba(255,190,50,.45)!important;box-shadow:inset 0 0 0 3px #a8641a!important}'
  +H+S+'.uc.ue{color:#b3231a!important;background:radial-gradient(closest-side,rgba(0,0,0,0) 74%,rgba(190,35,25,.85) 78%,rgba(190,35,25,.85) 86%,rgba(0,0,0,0) 91%),rgba(210,60,40,.14)!important}'
  +H+'#fg-ag #Ug::after{background:'+LINES+' 0 0/100% 100% no-repeat!important}'
  +H+'#Ug .unwrap{font:600 max(calc(var(--w)*.0315),11.5px)/1 TableSerif,Georgia,serif!important;color:#6b5a48!important;opacity:1!important;padding:5% 4%!important}'
  // the tools: three walnut plates; the one in use is brass
  +H+'.utb{width:min(100%,460px)!important;margin:0!important;gap:8px!important;order:0}'
  +H+'.utbb{min-height:44px!important;border-radius:11px!important;letter-spacing:0!important;font:600 14px TableSerif,Georgia,serif!important;font-variant-numeric:lining-nums tabular-nums!important;'+PL+'}'
  +H+'div.utbb{background:rgba(18,8,2,.5)!important;border-color:rgba(240,204,124,.35)!important;box-shadow:none!important;color:#ffd98a!important;font-size:16px!important}'
  +H+'.utbb.on{background:linear-gradient(180deg,#efcf85,#b98a3e)!important;color:#2b1608!important;text-shadow:0 1px 0 rgba(255,240,200,.6);border-color:#f3dca0!important}'
  // the numbers: ivory tiles; one that is used up lies flat and dim
  +H+'.up{width:min(100%,460px)!important;margin:0!important;padding:0!important;gap:6px!important}'
  +H+'.upb{aspect-ratio:auto!important;height:54px;min-height:0!important;border:0!important;box-shadow:none!important;border-radius:9px!important;padding-bottom:4px!important;background:url('+D+'tile-i.webp) 0 0/100% 100% no-repeat!important;font:700 27px/1 TableSerif,Georgia,serif!important;font-variant-numeric:lining-nums!important;color:#3a200e!important;filter:drop-shadow(1px 3px 3px rgba(0,0,0,.45));transition:translate .08s!important}'
  +H+'.upb:active{translate:0 2px;transform:none!important}'
  +H+'.upb:last-child{color:#a03226!important}'
  +H+'.upb.ud{opacity:.5!important;filter:none;translate:0 2px}'+H+'.upb.ud::after{content:""!important}'
  +'@media (orientation:portrait) and (max-height:700px){'+H+'#fg-ag .bk-room{gap:7px}'+H+S.trim()+'{--w:min(100cqw - 20px,100cqh - 176px)}'+H+'.upb{height:47px}}'
  +'@media (orientation:landscape) and (max-height:520px){'+H+'#fg-ag .bk-room{display:grid!important;grid-template-columns:auto minmax(0,330px);grid-template-rows:auto auto;gap:14px 34px!important;align-content:center;justify-content:center}'
  +H+S.trim()+'{--w:calc(100cqh - 26px);grid-row:1/span 2;margin:4px 0 8px 8px!important}'+H+'.utb{align-self:end}'+H+'.up{align-self:start;gap:8px!important}'+H+'.upb{height:62px}'+H+'#fg-ag>.gm{display:none}'+H+'#Ug .unwrap{font-size:9.6px!important;padding:1%!important}}'
});
})();
