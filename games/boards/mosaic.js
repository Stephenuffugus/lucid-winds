// Mosaic Garden on the game table: glazed tiles in five colours, each with its own
// picture, on walnut dishes; two framed boards. A skin only: see games/_boards.js.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, N=['petal','leaf','berry','sun','frost'], i, art='';
for(i=0;i<5;i++)art+=H+'.msc-'+N[i]+'{--g:'+(i*25)+'%}';
var FRAME='border:13px solid transparent!important;border-image:url('+D+'frame.webp) 51 fill/13px stretch!important;border-radius:4px!important;background-origin:border-box!important;background-clip:padding-box!important;';
var PLATE='border:1px solid #b98a3e!important;border-radius:11px!important;background:linear-gradient(180deg,#6d4326,#54301a 48%,#432512)!important;color:#ffeccb!important;text-shadow:0 1px 1px rgba(0,0,0,.6);box-shadow:inset 0 1px 0 rgba(255,226,170,.28),0 2px 5px rgba(0,0,0,.45)!important;';
K.add('mosaic',{
  reg:{sound:'stone',land:0},
  css:art
  +H+'#fg-ag{padding:0 4px 14px!important}'
  +H+'#MSpan{--t:min(calc((100vw - 100px)/10),38px);max-width:560px!important;padding:6px 2px!important;font-family:TableSerif,Georgia,serif!important;font-variant-numeric:lining-nums;animation:none!important}'
  // a tile, wherever it lies
  +H+'.msg,'+H+'.msi{background:url('+D+'mosaic-tiles.webp) var(--g) 0/500% 100% no-repeat!important;border:0!important;border-radius:0!important;box-shadow:none!important;font-size:0!important}'
  +H+'.msg .msi{display:none!important}'
  +H+'.msi{display:inline-block;width:22px;height:22px;vertical-align:middle}'
  +H+'.MSfac .msg,'+H+'.MScenter .msg{background-origin:content-box!important;background-clip:content-box!important}'
  +H+'.MStop{padding:7px 8px!important;margin:0 0 4px!important;border:0!important;border-radius:12px!important;background:rgba(18,8,2,.5)!important;box-shadow:inset 0 0 0 1px rgba(240,204,124,.28)}'
  +H+'.MStop div{font-family:TableSerif,Georgia,serif!important;letter-spacing:0!important}'+H+'.MStopLbl{font-size:13px!important;text-transform:capitalize;color:#f3dcb4!important}'+H+'.MStopVal{font-size:21px!important;line-height:1.1;color:#ffd98a!important}'+H+'.MSturn{font-size:13px!important;color:#f3dcb4!important}'+H+'.MSturn.active{color:#c9efae!important}'
  +H+'.MSstatus{font:600 14.5px/1.3 TableSerif,Georgia,serif!important;color:#fff0d2!important;text-shadow:0 1px 2px rgba(0,0,0,.8);min-height:38px;display:block;padding:3px 6px 2px!important}'+H+'.MSstatus em{color:#ffd98a!important}'
  +H+'.MSbagBar{gap:3px 8px!important;padding:0 0 4px!important}'+H+'.MSbagLbl{display:none}'+H+'.MSbagTotal,'+H+'.MSbagChip b{font:600 14px TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#f3dcb4!important}'
  +H+'.MSbagChip{padding:0!important;border:0!important;background:none!important;gap:2px!important}'
  // the five dishes in one row, and the pond: a glazed basin
  +H+'.MSfactories{gap:0!important;flex-wrap:nowrap!important;justify-content:space-between!important;margin:2px 0 6px!important}'
  +H+'.MSfac{--d:min(19.2vw,106px);width:var(--d)!important;height:var(--d)!important;flex:none;border:0!important;border-radius:50%!important;gap:0!important;padding:calc(var(--d)*.185) calc(var(--d)*.205) calc(var(--d)*.215) calc(var(--d)*.165)!important;place-items:center;background:url('+D+'mosaic-dish.webp) 0 0/100% 100% no-repeat!important}'
  +H+'.MSfac.empty{opacity:1!important;filter:brightness(.72)}'
  +H+'.MSfac .msg{width:calc(var(--d)*.30)!important;height:calc(var(--d)*.30)!important}'
  +H+'.MScenter{min-height:62px!important;gap:5px!important;padding:7px 8px!important;margin:0 0 10px!important;border:0!important;border-radius:26px!important;background:radial-gradient(ellipse at 40% 30%,#4f97a0,#2b6a77 60%,#1d4c58)!important;box-shadow:inset 5px 7px 12px rgba(0,20,28,.65),inset -2px -2px 4px rgba(210,250,255,.22),0 0 0 6px #b98d62,0 0 0 7px #6f4a2c,5px 9px 12px 5px rgba(0,0,0,.45)!important;margin:8px 7px 16px!important}'
  +H+'.MScenter .msg{width:30px!important;height:30px!important}'
  +H+'.MScenterEmpty{font:600 14px TableSerif,Georgia,serif!important;letter-spacing:.02em!important;color:#d8f0f0!important}'
  +H+'.MSfirstMarker,'+H+'.MSfloorSlot.f1{border:0!important}'+H+'.MSfirstMarker{width:36px!important;height:35px!important;border-radius:9%!important;background:url('+D+'tile-i.webp) 0 0/100% 100%!important;font:700 14px TableSerif,Georgia,serif!important;color:#7a2a14!important;letter-spacing:0!important}'
  +H+'.MStile.focus,'+H+'.MStile.MShint{outline:0!important;transform:none!important}'
  +H+'.MStile.MShint{animation:msLift 1.3s ease-in-out infinite!important}@keyframes msLift{0%,100%{translate:0 0;filter:brightness(1)}50%{translate:0 -4px;filter:brightness(1.22) drop-shadow(0 0 3px #ffe29a)}}'
  +'@media (prefers-reduced-motion:reduce){'+H+'.MStile.MShint{animation:none!important;filter:brightness(1.18) drop-shadow(0 0 3px #ffe29a)}}'
  // the two boards: yours on green felt, the Mirror's on plum
  +H+'.MSboards{gap:12px!important}'
  +H+'.MSboard{'+FRAME+'padding:5px 7px 6px!important;background:#2b5c43 url('+D+'felt.webp) 0 0/128px!important;background-blend-mode:soft-light!important;background-clip:padding-box!important;box-shadow:7px 11px 16px rgba(0,0,0,.5)}'
  +H+'.MSboard.ai{--t:min(6vw,27px);background-color:#5a3350!important}'
  +H+'.MSboardTitle{margin:0 2px 4px!important;font:600 16px TableSerif,Georgia,serif!important;letter-spacing:.01em!important;color:#ffeccb!important;text-transform:capitalize;text-shadow:0 1px 1px rgba(0,0,0,.6)}'+H+'.MSboardTitle>span:first-child{text-transform:lowercase}'+H+'.MSboardTitle>span:first-child::first-letter{text-transform:uppercase}'+H+'.MSboardTitle .pts{font:600 17px TableSerif,Georgia,serif!important;color:#ffd98a!important;text-transform:none}'
  +H+'.MSboardTitle .warn{font:600 12.5px TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#2b1608!important;background:#e9c677!important;border:0!important;text-shadow:none!important}'
  +H+'.MSrows{gap:0!important}'+H+'.MSrow{grid-template-columns:minmax(0,1fr) 13px auto!important;gap:3px!important;padding:0!important}'
  +H+'.MSboard .MStile{flex:none;width:var(--t)!important;height:var(--t)!important}'
  +H+'.MSstaging{gap:2px!important;padding:0 2px!important;border-radius:8px!important}'+H+'.MSrow.mine .MSstaging{min-height:44px!important}'+H+'.ai .MSstaging{min-height:29px}'
  +H+'.MSstageSlot{box-sizing:border-box;border:0!important;border-radius:13%!important;background:rgba(6,14,8,.34)!important;box-shadow:inset 2px 3px 5px rgba(0,0,0,.6),inset -1px -1px 1px rgba(255,240,200,.16)!important;scale:.92}'
  +H+'.MSarrow{font-size:0!important}'+H+'.MSarrow::after{content:"";display:block;width:0;height:0;margin:0 auto;border:5px solid transparent;border-left:7px solid #e2b45c;border-right:0}'
  // the wall: pale plaster, the colour that belongs in each place faintly drawn on it
  +H+'.MSwall{gap:2px!important;padding:0 4px;align-self:stretch;background:#d8c7a4}'+H+'.MSrow:first-child .MSwall{border-radius:4px 4px 0 0;box-shadow:inset 0 3px 4px rgba(40,20,4,.45)}'+H+'.MSrow:last-child .MSwall{border-radius:0 0 4px 4px}'
  +H+'.MSwall .msg.off{opacity:.30!important;filter:saturate(.8)}'+H+'.MSwall .msg.on{filter:drop-shadow(1px 2px 1px rgba(40,20,4,.5))}'
  +H+'.MSstaging.compatible{background:rgba(255,216,120,.24)!important;box-shadow:inset 0 0 0 2px #f0cd7c!important}'+H+'.MSstaging.incompatible{background:none!important;opacity:.42}'
  +H+'.MSrowGain{right:auto!important;left:4px;padding:1px 7px!important;border-radius:9px!important;background:#e9c677!important;font:700 14px TableSerif,Georgia,serif!important;color:#2b1608!important;text-shadow:none!important}'
  +H+'.MSfloor{min-height:44px!important;margin-top:6px!important;padding:4px 2px!important;gap:3px!important;border-top:1px solid rgba(240,204,124,.35)!important}'+H+'.ai .MSfloor{min-height:34px!important;margin-top:4px!important}'
  +H+'.MSfloorLbl{font:600 13px TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#f3dcb4!important;text-transform:capitalize;margin-right:4px!important}'
  +H+'.MSfloorSlot{width:32px!important;height:32px!important;border:0!important;border-radius:5px!important;background:rgba(6,14,8,.34)!important;box-shadow:inset 1px 2px 4px rgba(0,0,0,.55);font:600 14px TableSerif,Georgia,serif!important;color:#ffc9b4!important}'+H+'.ai .MSfloorSlot{width:27px!important;height:27px!important;font-size:12.5px!important}'
  +H+'.MSfloorSlot .msi{width:100%;height:100%}'+H+'.MSfloorSlot.filled{background:url('+D+'tile-i.webp) 0 0/100% 100%!important;box-shadow:none;color:#7a2a14!important;font-size:13px!important}'
  +H+'.MSfloor.dropTarget{border-radius:8px!important;background:rgba(190,60,44,.30)!important;box-shadow:inset 0 0 0 1.5px rgba(255,170,140,.6)}'
  // the buttons stay at the foot of the screen, where the thumb is
  +H+'.MSctrls{margin-top:12px;padding:0 6px!important}'
  +'@media (min-height:760px),(orientation:landscape){'+H+'.MSctrls:has(.danger){position:sticky;bottom:6px;z-index:8}}'
  +H+'.MSbtn{'+PLATE+'font:600 14px TableSerif,Georgia,serif!important;letter-spacing:.02em!important}'+H+'.MSbtn.danger{background:linear-gradient(180deg,#a5452f,#74281a)!important;border-color:#e8a489!important}'+H+'.MSbtn.primary{background:linear-gradient(180deg,#3f8a55,#276138)!important;border-color:#1b4a29!important}'
  // the Mirror list, the round slip, the end slip
  +H+'.MSdiffTitle{font:600 27px TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#ffeccb!important;text-shadow:0 2px 4px rgba(0,0,0,.6)}'+H+'.MSdiffSub{font:600 15px/1.45 TableSerif,Georgia,serif!important;color:#f3dcb4!important}'
  +H+'.MSdiffBtns{max-width:330px!important;gap:12px!important}'+H+'.MSdiffBtn{'+PLATE+'padding:12px 18px!important;border-radius:13px!important}'+H+'.MSdiffBtn .MSdlv{font:600 18px TableSerif,Georgia,serif!important;letter-spacing:.01em!important;color:#ffd98a!important}'+H+'.MSdiffBtn .MSdsub{font:600 13.5px/1.3 TableSerif,Georgia,serif!important;color:#f3dcb4!important;text-align:left}'
  +H+'#MSbreak,'+H+'.MSend{border:0!important;border-radius:3px!important;background:#f6ead0 url('+D+'felt.webp) 0 0/128px!important;background-blend-mode:soft-light!important;box-shadow:6px 12px 26px rgba(0,0,0,.6)!important;font-family:TableSerif,Georgia,serif!important}'
  +H+'#MSbreak div,'+H+'#MSbreak span,'+H+'.MSend div,'+H+'.MSend span{font-family:TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#33200f!important}'
  +H+'#MSbreak{left:0!important;right:0!important;width:fit-content;margin:0 auto!important;transform:none!important;animation:none!important}'   // its own entrance used to throw it off to the right
  +H+'.MSbreakTitle{font-size:18px!important;font-weight:600;color:#6a2c14!important}'+H+'.MSbreakLine{font-size:15px!important}'+H+'.MSbreakLine.pen span{color:#a8321f!important}'+H+'.MSbreakTotal{font-size:16px!important;font-weight:700;border-color:rgba(150,96,34,.45)!important}'
  +H+'.MSendTitle{font-size:23px!important;font-weight:600;color:#6a2c14!important}'+H+'.MSendScores{font-size:16px!important}'+H+'.MSendBreak{font-size:15px!important}'
  +'@media (min-width:700px){'+H+'#MSpan{--t:min(3.7vw,38px);max-width:1040px!important}'+H+'.MSboards{grid-template-columns:1.18fr 1fr!important;align-items:start}'+H+'.MSboard.ai{--t:min(3.2vw,34px)}'+H+'.ai .MSstaging{min-height:38px}'+H+'.MSfactories{justify-content:center!important;gap:14px!important}'+H+'.MSfac{--d:98px}'+H+'.MSstatus{min-height:0}}'
  +'@media (orientation:landscape) and (max-height:520px){'+H+'#MSpan{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:14px;align-items:center}'+H+'#MSpan>*{grid-column:1/-1}'+H+'.MSfactories{grid-column:1!important;gap:4px!important}'+H+'.MScenter{grid-column:2!important;min-height:76px!important}'+H+'.MStop{padding:3px 8px!important}'+H+'.MStopCell{display:flex;justify-content:center;align-items:baseline;gap:8px}'+H+'.MSctrls:has(.danger){width:43%;justify-self:end;grid-template-columns:1fr 1fr!important}'+H+'.MSdiffPick{padding-top:8px!important}'+H+'.MSdiffBtns{max-width:760px!important;flex-direction:row!important}'+H+'.MSdiffBtn{flex:1}}'
});
})();
