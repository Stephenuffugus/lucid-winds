// Vine Words on the game table: sixteen ivory letters in a walnut tray, a ribbon for the
// path, a paper slip for the words. A skin only: see games/_boards.js.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, P=H+'#fg-ag #VWpan', B=H+'#VWboard', C=B+' .vwc';
var PAPER='background:#f6ead0 url('+D+'felt.webp) 0 0/128px!important;background-blend-mode:soft-light!important;border:0!important;border-radius:2px!important;box-shadow:4px 7px 12px rgba(0,0,0,.45)!important;';
// merge-tray.webp is 4.6 units wide with wells one unit apart, so the board (4 x 4 units)
// keeps its own box, which the finger is measured against, and the rim stands outside it
K.add('vinewords',{
  lock:{fill:true}, room:'#VWpan',
  reg:{sound:'stone',land:0},
  css:P+'{--w:min(100cqw/1.15,(100cqh - 206px)/1.15,520px);max-width:none!important;width:100%;height:100%;padding:0!important;position:relative;gap:0;justify-content:flex-start}'
  +P+'>div:not(#VWsum){flex:none}'
  +H+'#VWword{order:0;box-sizing:border-box;width:min(100%,360px);min-height:0!important;height:42px;padding:0 10px!important;margin-bottom:8px;border-radius:9px;background:linear-gradient(180deg,#2b150a,#43240f)!important;box-shadow:inset 0 3px 7px rgba(0,0,0,.7),0 1px 0 rgba(255,220,160,.25);font:700 25px/41px TableSerif,Georgia,serif!important;letter-spacing:.06em!important}'
  +H+'#VWword[style*="sage"]{color:#c9efae!important}'+H+'#VWword[style*="cream"]{color:#ffeccb!important}'
  +B+'{order:1;width:var(--w)!important;height:var(--w);max-width:none!important;margin:calc(var(--w)*.075)!important;isolation:isolate}'
  +B+'::before{content:"";position:absolute;inset:-7.5%;z-index:-3;border-radius:2%;background:url('+D+'merge-tray.webp) 50% 50%/100.6% 100.6% no-repeat;box-shadow:9px 13px 20px rgba(0,0,0,.55)}'
  +B+'>div{gap:0!important;padding:0!important}'
  +B+'>canvas{z-index:-1!important}'
  +C+'{position:relative;border:0!important;background:none!important;box-shadow:none!important;transition:none!important;font:700 calc(var(--w)*.135)/1 TableSerif,Georgia,serif!important;letter-spacing:-.01em!important;color:#33190a!important;padding-bottom:3%}'
  +C+'::before{content:"";position:absolute;inset:4.5%;z-index:-2;background:url('+D+'tile-i.webp) 0 0/100% 100% no-repeat;border-radius:9%;transition:translate .1s}'
  +C+'.in::before,'+C+'.last::before{background-image:url('+D+'tile-y.webp)}'
  +H+'#VWpan>div:has(>#VWsubmit){order:2;width:min(100%,440px);gap:6px!important;padding:6px 0 10px!important}'
  +H+'#VWpan .gb{flex:1 1 0;min-width:0;min-height:46px!important;padding:0 4px!important;border-radius:11px!important;font:600 13.5px TableSerif,Georgia,serif!important;letter-spacing:.03em!important;color:#ffeccb!important;background:linear-gradient(180deg,#6d4326,#54301a 48%,#432512)!important;border:1px solid #b98a3e!important;text-shadow:0 1px 1px rgba(0,0,0,.6);box-shadow:inset 0 1px 0 rgba(255,226,170,.28),0 2px 5px rgba(0,0,0,.45)!important}'
  +H+'#VWpan .gb[disabled]{opacity:.62!important;border-style:solid!important;color:rgba(255,236,203,.6)!important}'
  +H+'#VWpan #VWsubmit:not([disabled]){background:linear-gradient(180deg,#3f8a55,#276138)!important;border-color:#bfe0a8!important}'
  // the slip
  +H+'#VWfound{order:3;box-sizing:border-box;flex:0 1 auto!important;min-height:62px;width:min(100%,440px);max-height:none!important;margin:0!important;padding:7px 14px 9px!important;overflow-y:auto;'+PAPER+'color:#33200f!important;font-size:15px!important;line-height:1.45!important}'
  +H+'#VWfound div,'+H+'#VWfound span{font-family:TableSerif,Georgia,serif!important;letter-spacing:.01em!important;color:#33200f!important;font-weight:600}'
  +H+'#VWfound>div:first-child{font-size:13px!important;color:#8a4a1c!important;margin:0 0 1px!important}'+H+'#VWfound>div:first-child span{color:#8a4a1c!important}'
  // time is up: the full list on one sheet over the tray
  +H+'#VWsum{position:absolute!important;inset:0;z-index:20;margin:0!important;padding:16px 18px!important;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;'+PAPER+'font:500 14.5px/1.5 TableSerif,Georgia,serif!important;color:#33200f!important}'
  +H+'#VWsum div,'+H+'#VWsum span,'+H+'#VWsum strong{font-family:TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#33200f!important}'
  +H+'#VWsum>div:first-child{font-size:15px!important;color:#8a4a1c!important;text-align:center}'+H+'#VWsum>div:nth-child(2){font-size:26px!important;font-weight:600;color:#6a2c14!important;text-align:center}'+H+'#VWsum>div:nth-child(3){text-align:center}'
  +H+'#VWsum>div:nth-child(4){background:rgba(120,80,30,.25)!important}'+H+'#VWsum>div:nth-child(4)>div{background:#b98a3e!important}'
  +H+'#VWsum>div:last-child{max-height:none!important;overflow:visible!important;border-color:rgba(150,96,34,.4)!important}'
  +H+'#VWsum span[style*="gold"]{font-weight:700;color:#8a4a1c!important}'+H+'#VWsum>div[style*="0.9rem"]{font-size:17px!important;font-weight:600;color:#6a2c14!important}'
  +'@media (orientation:portrait) and (max-height:720px){'+P+'{--w:min(100cqw/1.15,(100cqh - 170px)/1.15)}'+H+'#VWword{height:36px;font-size:21px!important;line-height:35px!important;margin-bottom:4px}'+H+'#VWpan .gb{min-height:44px!important}'+H+'#VWpan>div:has(>#VWsubmit){padding:3px 0 7px!important}'+H+'#fg-ag>.gm{display:none}}'
  +'@media (orientation:landscape) and (max-height:520px){html.cd-lamp.shell-locked.shell-locked-fill #fg-ag>.gu-bar{height:auto!important;width:136px!important}'+H+'#fg-ag>.gu-bar .gu-left{padding:6px 12px!important;line-height:1.45}'+H+'#fg-ag>.gm{top:106px!important}'+P+'{--w:calc((100cqh - 12px)/1.15);display:grid!important;box-sizing:border-box;padding-left:158px!important;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr);column-gap:14px;align-items:start;justify-items:stretch}'+B+'{grid-row:1/span 3;margin:calc(var(--w)*.075 + 2px) calc(var(--w)*.075)!important}'
  +H+'#VWword{width:100%;margin:6px 0 4px}'+H+'#VWpan>div:has(>#VWsubmit){width:100%}'+H+'#VWpan .gb{font-size:12px!important}'+H+'#VWfound{width:100%;max-height:calc(100cqh - 112px)!important}'+H+'#VWsum{left:158px}}'
});
})();
