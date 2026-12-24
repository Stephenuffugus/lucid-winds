// 15 Puzzle on the game table: maple tiles with burned-in numbers in a walnut tray.
// A skin only: see games/_boards.js.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, T=H+'.Dtile';
K.add('slider',{
  lock:{fill:true}, stage:'#Dpan',
  // each tile gets its own cut of the grain, so fifteen tiles are not one tile fifteen times
  dress:function(ag){ var e=ag.querySelectorAll('.Dtile:not([data-bk])'); for(var i=0;i<e.length;i++){ var v=+e[i].getAttribute('data-v'); e[i].setAttribute('data-bk',v); e[i].style.setProperty('--gx',(v*137%560)+'px'); e[i].style.setProperty('--gy',(v*83%540)+'px'); } },
  reg:{sound:'wood',land:0.09},
  css:H+'#Dpan{--w:min(100cqw - 40px,100cqh - 148px,560px);max-width:none!important;width:100%;height:100%;padding:0!important;margin:0!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;animation:none!important}'
  +H+'.Dctrl{display:contents!important}'
  +H+'.Dinfo{order:0;margin-bottom:32px;padding:3px 16px;gap:18px;border-radius:12px;background:rgba(18,8,2,.5);box-shadow:inset 0 0 0 1px rgba(240,204,124,.28);font:600 15px/22px TableSerif,Georgia,serif!important;color:#ffeccb!important;font-variant-numeric:lining-nums tabular-nums!important}'+H+'.Dinfo strong{color:#ffd98a!important;font-weight:600}'
  +H+'.Dboard{order:1;flex:none;width:var(--w)!important;height:var(--w);overflow:visible!important;border:0!important;border-radius:3px!important;background:linear-gradient(rgba(22,9,3,.72),rgba(22,9,3,.6)),url('+D+'tile-w.webp) 50% 50%/120% 120%!important;box-shadow:inset 7px 9px 16px rgba(0,0,0,.75),inset -2px -2px 6px rgba(255,210,150,.10)!important}'
  +H+'.Dboard::before{content:"";position:absolute;inset:-21px;border:22px solid transparent;border-image:url('+D+'frame.webp) 51 fill/22px stretch;border-radius:5px;pointer-events:none;box-shadow:9px 13px 20px rgba(0,0,0,.55);clip-path:polygon(-60px -60px,calc(100% + 60px) -60px,calc(100% + 60px) calc(100% + 60px),-60px calc(100% + 60px),-60px -60px,20px 20px,20px calc(100% - 20px),calc(100% - 20px) calc(100% - 20px),calc(100% - 20px) 20px,20px 20px)}'
  +H+'.Dsock{display:none}'
  +T+'{border:0!important;border-radius:9%!important;background:url('+D+'tile-m.webp) 0 0/100% 100% no-repeat!important;box-shadow:none!important;filter:brightness(var(--tint,1))!important;font-family:TableSerif,Georgia,serif!important;font-weight:700;font-variant-numeric:lining-nums;color:#4a2307!important;text-shadow:0 1px 0 rgba(255,244,208,.75),0 -1px 1px rgba(60,22,0,.55)!important;letter-spacing:-.02em;padding-bottom:3%;box-sizing:border-box;isolation:isolate;transition:transform .17s cubic-bezier(.3,.9,.4,1)!important;animation:none!important}'
  +T+'::before{content:"";position:absolute;inset:7% 6% 11%;z-index:-1;opacity:.17;border-radius:5%;background:url('+D+'table.webp) var(--gx) var(--gy)/520px auto}'
  +T+':active{filter:brightness(1.08)!important}'
  // in its right place: a thin brass inlay and a brass pin, nothing louder
  +T+'.home::after{content:""!important;position:absolute;inset:9% 8.5% 13%;border-radius:7%;border:1.6px solid #b07a22;box-shadow:0 1px 0 rgba(255,246,214,.75),inset 0 1px 0 rgba(80,40,0,.35);opacity:1!important;top:9%!important;right:8.5%!important;pointer-events:none}'
  +H+'.Dbtn-row{order:2;margin-top:34px;gap:10px!important}'
  +H+'.Db{min-width:128px;min-height:48px;border-radius:11px!important;font:600 14px TableSerif,Georgia,serif!important;color:#ffeccb!important;background:linear-gradient(180deg,#6d4326,#54301a 48%,#432512)!important;border:1px solid #b98a3e!important;text-shadow:0 1px 1px rgba(0,0,0,.6);box-shadow:inset 0 1px 0 rgba(255,226,170,.28),0 2px 5px rgba(0,0,0,.45)!important}'
  +H+'.Db[disabled]{opacity:.62!important;color:rgba(255,236,203,.55)!important;border-style:solid!important}'
  +'@media (max-height:700px) and (orientation:portrait){'+H+'#Dpan{--w:min(100cqw - 40px,100cqh - 136px)}'+H+'.Dinfo{margin-bottom:26px}'+H+'.Dbtn-row{margin-top:30px}}'
  +'@media (orientation:landscape) and (max-height:520px){'+H+'#Dpan{--w:calc(100cqh - 46px);position:static}'+H+'.Dinfo{position:absolute;left:14px;top:14px;margin:0;flex-direction:column;align-items:flex-start;gap:4px;padding:8px 16px;font-size:16px!important}'
  +H+'.Dbtn-row{position:absolute;right:6px;top:58px;margin:0;flex-direction:column;gap:6px!important;width:132px}'+H+'.Db{width:132px}}'
});
})();
