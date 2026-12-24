// Word Sprout on the game table: ivory letter tiles in a walnut tray, turned over to
// green, amber or grey lacquer. A skin only: see games/_boards.js.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, C=H+'#PWboard .pw-cell', Y=H+'.pw-key';
function tile(n){ return 'background:url('+D+n+'.webp) 0 0/100% 100% no-repeat!important;'; }
function key(n){ return 'background:url('+D+n+'.webp) 0 0/100% 100% no-repeat!important;'; }
// sprout-tray.webp: 5.56 x 6.56 units, a rim of .28, then wells one unit apart
K.add('sprout',{
  lock:{fill:true}, room:'.pw-stage',
  dress:function(ag){ var r=ag.querySelector('.gcr'), m=ag.querySelector('.pw-modebar'); if(r&&m&&!r.contains(m))r.insertBefore(m,r.firstChild); },
  reg:{sound:'stone',land:0},
  css:H+'#fg-ag .pw-stage{--h:min(100cqh - 238px,100cqw*1.18,620px);max-width:none!important;gap:0!important;justify-content:center}'
  +H+'.pw-stats{order:0;gap:0 10px!important;margin-bottom:10px;font:600 13px/18px TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#f3dcb4!important;text-shadow:0 1px 2px rgba(0,0,0,.8);white-space:pre}'+H+'.pw-stats strong{color:#ffd98a!important}'
  +H+'#PWboard{order:1;flex:none;box-sizing:border-box!important;height:var(--h)!important;width:calc(var(--h)*.84756)!important;margin:0!important;padding:calc(var(--h)*.0427)!important;gap:0!important;grid-template-rows:repeat(6,1fr);background:url('+D+'sprout-tray.webp) 50% 50%/100% 100% no-repeat;border-radius:calc(var(--h)*.016);box-shadow:8px 12px 18px rgba(0,0,0,.5)}'
  +H+'#PWboard .pw-row{gap:0!important;perspective:600px}'
  +C+'{aspect-ratio:auto!important;width:auto!important;height:auto!important;margin:4.5%!important;border:0!important;border-radius:9%!important;background:none!important;box-shadow:none!important;transition:none!important;font:700 calc(var(--h)*.094)/1 TableSerif,Georgia,serif!important;font-variant-numeric:lining-nums;color:#3a200e!important;padding-bottom:3%}'
  +C+'.pw-active{box-shadow:inset 0 0 0 2px rgba(233,198,119,.75)!important}'
  +C+'.pw-typed{'+tile('tile-i')+'animation:pwSet .13s ease-out}@keyframes pwSet{from{scale:1.14;translate:0 -5px}}'
  +C+'.pw-hit{'+tile('tile-g')+'color:#fff6de!important;text-shadow:0 2px 2px rgba(0,30,10,.5)}'
  +C+'.pw-near{'+tile('tile-y')+'color:#3a1f04!important;text-shadow:0 1px 0 rgba(255,244,200,.55)}'
  +C+'.pw-miss{'+tile('sprout-grey')+'color:#efe6d6!important;text-shadow:0 2px 2px rgba(0,0,0,.5)}'
  +C+'.pw-flip:not(.pw-hit):not(.pw-near):not(.pw-miss){'+tile('tile-i')+'}'
  +C+'.pw-flip{animation:pwTurn .6s ease both!important}@keyframes pwTurn{0%{transform:rotateX(0) translateZ(0)}25%{transform:rotateX(-45deg) translateZ(20px)}46%{transform:rotateX(-90deg) translateZ(26px)}47%{transform:rotateX(90deg) translateZ(26px)}75%{transform:rotateX(38deg) translateZ(14px)}100%{transform:rotateX(0) translateZ(0)}}'
  +C+'::after{top:6%!important;right:9%!important;font:700 12px/1 TableSerif,Georgia,serif!important;color:inherit!important;opacity:.75;text-shadow:none}'
  +H+'.pw-msg{order:2;height:24px;min-height:0!important;margin:7px 0 3px;font:600 15px/24px TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#ffe2a4!important;text-shadow:0 1px 2px rgba(0,0,0,.8)}'
  // the keys: ivory, taking the colours of the board; Enter and rub-out are walnut
  +H+'.pw-kb{order:3;padding:0!important;gap:7px!important;max-width:520px!important}'+H+'.pw-kb-row{gap:4px!important;padding:0!important}'
  +Y+'{min-height:0!important;height:50px;border:0!important;'+key('tile-i')+'border-radius:7px!important;box-shadow:none!important;padding:0 0 4px!important;letter-spacing:0!important;font:700 23px/1 TableSerif,Georgia,serif!important;color:#3a200e!important;filter:drop-shadow(1px 3px 2px rgba(0,0,0,.42));transition:none!important;overflow:visible!important}'
  +Y+':active{transform:none!important;translate:0 2px;filter:brightness(1.05)}'
  +Y+'.wide{flex:1.62 1 0!important;'+key('tile-w')+'font-size:13px!important;font-weight:600!important;color:#ffeccb!important;text-shadow:0 1px 1px rgba(0,0,0,.7)}'
  +Y+'[data-k=BACK]{font-size:0!important}'+Y+'[data-k=BACK]::before{content:"";width:26px;height:20px;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 26 20\' fill=\'none\' stroke=\'%23ffeccb\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M8.5 2.5H24v15H8.5L2 10zM12.5 7l6 6m0-6l-6 6\'/%3E%3C/svg%3E") 50% 50%/contain no-repeat}'
  +Y+'.pw-hit{'+key('tile-g')+'color:#fff6de!important}'+Y+'.pw-near{'+key('tile-y')+'color:#3a1f04!important}'+Y+'.pw-miss{'+key('sprout-grey')+'color:#d9d2c6!important;filter:none;translate:0 1px}'
  // the second cue beside the colour: a bar under a letter that is placed, two dots under one that is only in the word
  +Y+'.pw-hit::after,'+Y+'.pw-near::after{content:""!important;top:auto!important;right:auto!important;bottom:7px;left:50%;translate:-50% 0;width:12px;height:3px;border-radius:2px;background:#fff6de}'+Y+'.pw-near::after{background:radial-gradient(circle,#3a1f04 1.6px,transparent 2px) 0 0/50% 100%}'+Y+'.pw-miss::after{display:none}'
  // the mode plates in the button row; the one in use is brass
  +H+'.pw-modebar{flex:2 1 160px!important;gap:6px!important;padding:0!important}'
  +H+'.pw-modebtn{flex:1;min-height:48px;padding:0 4px!important;border-radius:11px!important;font:600 13px TableSerif,Georgia,serif!important;letter-spacing:.02em!important;color:#ffeccb!important;background:linear-gradient(180deg,#6d4326,#54301a 48%,#432512)!important;border:1px solid #b98a3e!important;box-shadow:inset 0 1px 0 rgba(255,226,170,.28),0 2px 5px rgba(0,0,0,.45)!important}'
  +H+'.pw-modebtn.active{background:linear-gradient(180deg,#efcf85,#b98a3e)!important;color:#2b1608!important;border-color:#f3dca0!important}'
  // the end: the keyboard goes away and a slip of paper takes its place
  +H+'#PWresult{order:4}'+H+'.pw-stage:has(.pw-result) .pw-kb{display:none!important}'
  +H+'.pw-result{margin:4px auto 0!important;min-width:280px;padding:14px 20px 14px!important;box-sizing:border-box;border:0!important;border-radius:3px!important;background:#f6ead0 url('+D+'felt.webp) 0 0/128px!important;background-blend-mode:soft-light!important;box-shadow:5px 8px 14px rgba(0,0,0,.5)!important;font:500 14px/1.4 TableSerif,Georgia,serif!important;color:#5b4128!important}'
  +H+'.pw-result strong{font:600 22px/1.2 TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#5a2a12!important}'
  +H+'.pw-share{min-height:46px;margin-top:10px;padding:0 20px!important;border-radius:11px!important;font:600 14px TableSerif,Georgia,serif!important;letter-spacing:.03em!important;color:#fff7e2!important;background:linear-gradient(180deg,#3f8a55,#276138)!important;border:1px solid #1b4a29!important}'
  +'@media (orientation:portrait) and (max-height:720px){'+H+'#fg-ag .pw-stage{--h:min(100cqh - 200px,100cqw*1.18)}'+H+'.pw-stats{display:none!important}'+Y+'{height:46px}'+H+'#fg-ag>.gm{display:none!important}'+H+'.pw-msg{margin:4px 0 2px}}'
  +'@media (orientation:landscape) and (max-height:520px){'+H+'#fg-ag>.gm,'+H+'.pw-stats{display:none!important}'+H+'#fg-ag>.gu-bar{left:290px!important;width:auto;white-space:nowrap!important}'
  +H+'.pw-modebar{flex:0 0 102px!important;flex-direction:column!important}'+H+'#fg-ag .pw-stage{--h:calc(100cqh - 14px);display:grid!important;grid-template-columns:auto minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto auto;column-gap:22px!important;justify-items:center}'+H+'#PWboard{grid-row:1/span 3;margin:2px 0 8px 14px!important}'+H+'.pw-msg{grid-column:2;grid-row:1;align-self:end}'+H+'.pw-kb,'+H+'#PWresult{grid-column:2;grid-row:2;margin-bottom:26px!important}'+Y+'{height:52px}}'
});
})();
