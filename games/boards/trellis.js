// Word Trellis on the game table: a felt board in a walnut frame, premium squares in
// muted inks, ivory letters on a walnut rack. A skin only: see games/_boards.js.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, P=H+'#fg-ag #TRpan', B=H+'#TRboard', C=B+' .tr-cell';
var PLATE='border:1px solid #b98a3e!important;border-radius:11px!important;background:linear-gradient(180deg,#6d4326,#54301a 48%,#432512)!important;color:#ffeccb!important;text-shadow:0 1px 1px rgba(0,0,0,.6);box-shadow:inset 0 1px 0 rgba(255,226,170,.28),0 2px 5px rgba(0,0,0,.45)!important;font:600 13.5px TableSerif,Georgia,serif!important;letter-spacing:.02em!important;';
var PAPER='background:#f8eed6 url('+D+'felt.webp) 0 0/128px!important;background-blend-mode:soft-light!important;';
function let_(e){ var l=e.querySelector('.tr-letter,.letter'); return (l?l.textContent:'')+(e.querySelector('.tr-val,.val')?'':'0'); }
K.add('trellis',{
  lock:{fill:true}, room:'#TRpan',
  reg:{sound:'stone',lift:1,stag:40,items:K.pieces('#TRpan .tr-cell.committed,#TRpan .tr-cell.tentative,#TRpan .tr-rack-tile',let_),
    arrive:function(c,travel){ return c.el.classList.contains('tentative')?null:K.drop(c,travel); }, leave:function(){}},
  css:P+'{--w:min(100cqw,100cqh - 262px,620px);--c:calc((var(--w) - 28px)/15);max-width:none!important;width:100%;height:100%;padding:0!important;overflow:visible!important;display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr));align-content:center;justify-items:stretch;gap:7px 6px!important}'
  +P+'>*{grid-column:1/-1;margin:0!important;max-width:none!important}'
  +H+'.tr-stats{gap:0 8px!important;padding:0!important;font:600 13px/17px TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#f3dcb4!important;text-shadow:0 1px 2px rgba(0,0,0,.8)}'+H+'.tr-stats strong{color:#ffd98a!important}'
  +H+'.tr-score-bar{position:static!important;padding:5px 16px!important;border-radius:12px!important;background:rgba(18,8,2,.5)!important;box-shadow:inset 0 0 0 1px rgba(240,204,124,.28)!important;letter-spacing:0!important}'
  +H+'.tr-score-bar span{font:600 16px/20px TableSerif,Georgia,serif!important;color:#ffeccb!important}'+H+'.tr-score-bar .bag{font-size:14px!important;color:#f3dcb4!important}'+H+'.tr-score-bar .you{color:#ffd98a!important}'
  // the board
  +B+'{justify-self:center;width:var(--w)!important;height:var(--w);box-sizing:border-box;padding:14px!important;gap:0!important;border:0!important;border-radius:4px!important;grid-template-rows:repeat(15,minmax(0,1fr));grid-template-columns:repeat(15,minmax(0,1fr))!important;position:relative;background:linear-gradient(145deg,rgba(255,226,160,.16),rgba(0,0,0,.18)),url('+D+'felt.webp) 0 0/110px,#2f5e48!important;background-blend-mode:normal,soft-light,normal!important;box-shadow:8px 12px 18px rgba(0,0,0,.5)!important}'
  +B+'::before{content:"";position:absolute;inset:0;border:14px solid transparent;border-image:url('+D+'frame.webp) 51 fill/14px stretch;pointer-events:none}'
  +C+'{aspect-ratio:auto!important;min-width:0;min-height:0;border-radius:0!important;background:none;box-shadow:inset 0 0 0 .5px rgba(10,24,16,.55)!important;transition:none!important}'
  +C+'.prem-empty{background:none!important}'
  +C+'.prem-tw{background:rgba(158,52,42,.92)!important;color:#ffe9d6!important}'+C+'.prem-dw{background:rgba(199,143,58,.92)!important;color:#2f1a05!important}'+C+'.prem-tl{background:rgba(38,82,128,.94)!important;color:#e6f1ff!important}'+C+'.prem-dl{background:rgba(141,181,200,.92)!important;color:#0f2a3c!important}'
  +C+'.center{background:rgba(199,143,58,.92)!important;color:#4a2306!important}'+H+'.tr-center-star{font-size:calc(var(--c)*.8)!important;opacity:1!important}'
  +H+'.tr-prem-label{font:700 calc(var(--c)*.46)/1 TableSerif,Georgia,serif!important;letter-spacing:-.02em!important;opacity:1!important;text-shadow:none!important}'
  +C+'.drop-ok{background:rgba(255,220,130,.55)!important;box-shadow:inset 0 0 0 2px #ffe39a!important}'
  +C+'.committed,'+C+'.tentative{z-index:1;box-shadow:none!important;color:#2b170a!important;background:url('+D+'tile-i.webp) 50% 50%/102% 102% no-repeat!important;border-radius:14%!important;animation:none!important;filter:drop-shadow(1px 1.5px 1px rgba(8,16,8,.55))}'
  +C+'.tentative{background-image:url('+D+'tile-y.webp)!important;filter:drop-shadow(2px 4px 2px rgba(8,16,8,.5));translate:0 -1px}'
  +H+'.tr-letter{font:700 calc(var(--c)*.68)/1 TableSerif,Georgia,serif!important;translate:-8% -5%}'
  +H+'.tr-val{right:7%!important;bottom:10%!important;font:700 max(calc(var(--c)*.31),7.5px)/1 TableSerif,Georgia,serif!important;font-variant-numeric:lining-nums!important;letter-spacing:-.04em;opacity:.95!important}'
  +H+'.tr-swap-hint{display:none}'
  // the rack
  +H+'#TRrack{--k:min((100cqw - 62px)/7,52px);justify-self:center;width:min(100%,440px);height:72px;box-sizing:border-box;gap:4px!important;align-items:flex-end;padding:0 16px 17px!important;border:0!important;border-radius:0!important;background:url('+D+'trellis-rack.webp) 0 0/100% 100% no-repeat!important;box-shadow:none!important;filter:drop-shadow(6px 9px 7px rgba(0,0,0,.45))}'
  +H+'.tr-rack-tile,'+H+'.tr-rack-empty{flex:none;width:var(--k)!important;height:calc(var(--k)*.98)!important}'+H+'.tr-rack-empty{visibility:hidden}'
  +H+'.tr-rack-tile,'+H+'.tr-drag-ghost{border:0!important;border-radius:9%!important;background:url('+D+'tile-i.webp) 0 0/100% 100% no-repeat!important;box-shadow:none!important;color:#2b170a!important}'
  +H+'.tr-drag-ghost{width:52px!important;height:51px!important;background-image:url('+D+'tile-y.webp)!important;filter:drop-shadow(8px 14px 8px rgba(0,0,0,.45))}'
  +H+'.tr-rack-tile .letter,'+H+'.tr-drag-ghost .letter{font:700 26px/1 TableSerif,Georgia,serif!important;translate:-4px -3px}'
  +H+'.tr-rack-tile .val,'+H+'.tr-drag-ghost .val{right:9%!important;bottom:12%!important;font:700 12px/1 TableSerif,Georgia,serif!important;font-variant-numeric:lining-nums!important;opacity:.95!important}'
  +H+'.tr-rack-tile.sel{transform:none!important;translate:0 -9px;background-image:url('+D+'tile-y.webp)!important}'
  +H+'.tr-swap-mark{width:20px!important;height:20px!important;background:#2f7a4c!important;color:#fff!important}'
  // the buttons
  +H+'.tr-btn-row{display:contents!important}'
  +H+'.tr-btn-row .gb{grid-column:span 2;min-width:0;min-height:46px!important;padding:0 2px!important;'+PLATE+'}'+H+'.tr-btn-row:nth-last-child(1):has(.gb:nth-child(2):last-child) .gb{grid-column:span 3}'
  +H+'.tr-btn-row .gb.primary{background:linear-gradient(180deg,#efcf85,#b98a3e)!important;color:#2b1608!important;text-shadow:0 1px 0 rgba(255,240,200,.6)!important;border-color:#f3dca0!important}'
  +'@media (orientation:portrait) and (max-height:720px){'+P+'{--w:min(100cqw,100cqh - 160px);gap:5px 4px!important}'+H+'.tr-stats{display:none!important}'+H+'.tr-score-bar{padding:2px 14px!important}'+H+'#TRrack{height:64px;padding-bottom:14px!important}'+H+'.tr-btn-row .gb{grid-column:span 1;font-size:11.5px!important;letter-spacing:-.01em!important;border-radius:9px!important}}'
  +'@media (orientation:landscape) and (max-height:520px){'+H+'#fg-ag>.gm{left:auto!important;right:156px;top:4px!important;width:calc(100% - 156px - 330px)!important;text-align:center!important;white-space:nowrap!important}'
  +P+'{--w:calc(100cqh - 8px);grid-template-columns:var(--w) repeat(6,minmax(0,1fr));grid-template-rows:14px auto auto auto auto;column-gap:6px!important;align-content:center}'+P+'>*{grid-column:2/-1}'+B+'{grid-column:1!important;grid-row:1/span 6;margin-right:10px!important}'+H+'.tr-stats{display:none!important}'+H+'.tr-score-bar{grid-row:2}'+H+'#TRrack{--k:min((100cqw - 100cqh - 70px)/7,46px);grid-row:3;height:70px}'+P+'>*:not(#TRboard){margin-left:14px!important}'+H+'.tr-btn-row .gb{grid-row:5;font-size:12.5px!important}'+H+'.tr-btn-row:has(+.tr-btn-row) .gb{grid-row:4}}'
  // the rules: a sheet of cream paper
  +H+'#TRrulesOV,'+H+'#TRblankOV{background:rgba(18,8,2,.72)!important;backdrop-filter:none!important}'
  +H+'#TRrulesOV .card{'+PAPER+'border:0!important;border-radius:4px!important;padding:20px 22px 0!important;box-shadow:0 0 0 1px #cdb68a,10px 18px 40px rgba(0,0,0,.65)!important;font:500 15.5px/1.5 TableSerif,Georgia,serif!important;color:#33200f!important}'
  +H+'#TRrulesOV h2{font:600 20px/1.2 TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#6a2c14!important;border-bottom:1px solid rgba(150,96,34,.45)!important;margin:16px 0 8px!important}'+H+'#TRrulesOV h2:first-child{font-size:23px!important;margin-top:0!important}'
  +H+'#TRrulesOV p{margin:0 0 9px}'+H+'#TRrulesOV strong{color:#7a3413!important;font-weight:700}'
  +H+'#TRrulesOV p>span{display:inline-block;min-width:26px;padding:1px 4px;border-radius:3px;text-align:center;font-weight:700;font-size:13px;color:#ffe9d6!important;background:#9e342a}'+H+'#TRrulesOV p>span:nth-of-type(2){background:#c78f3a;color:#2f1a05!important}'+H+'#TRrulesOV p>span:nth-of-type(3){background:#265280;color:#fff!important}'+H+'#TRrulesOV p>span:nth-of-type(4){background:#8db5c8;color:#0f2a3c!important}'
  +H+'#TRrulesOV .card>div:last-child{bottom:-1px!important;margin:10px -22px 0!important;padding:18px 0 20px!important;background:linear-gradient(180deg,rgba(247,236,211,0),#f7ecd3 42%)!important}'
  +H+'#TRrulesOV .gb{min-width:180px;'+PLATE+'font-size:16px!important}'
  +H+'#TRblankOV>div{background:linear-gradient(rgba(50,26,12,.35),rgba(30,14,6,.55)),url('+D+'table.webp) 50% 0/560px auto!important;border:1.5px solid #b98a3e!important}'
  +H+'#TRblankOV>div>div:first-child{font:600 18px TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#ffeccb!important}'
  +H+'#TRblankOV .gb{min-width:0!important;aspect-ratio:1;border:0!important;border-radius:9%!important;background:url('+D+'tile-i.webp) 0 0/100% 100%!important;box-shadow:none!important;font:700 23px TableSerif,Georgia,serif!important;color:#2b170a!important}'
});
})();
