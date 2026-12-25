// Farkle on the game table. A skin only: see games/_boards.js.
// Six ivory dice on felt in a walnut tray, a ledge for the kept ones, brass
// tabs for the players and a paper slip that shows what the kept dice are worth.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, P=H+'#Fpan', i;
var INK='#2b1a10', SF='TableSerif,Georgia,serif';
var T=P+'>div[style*="min-height:120px"]', TAB=P+'>div[style*="border-bottom:1px solid rgba(220"]', PICK=P+'>div:has(>button[onclick^="_FNP"])', B=P+'>div:has(>div>button[onclick="_FR()"])', SLIP=P+'>div[style*="min-height:30px"]', OV=P+'>div[style*="position:fixed"]';
function faces(){ var c='', n; for(n=1;n<=6;n++)c+=H+'img[src$="dice/d'+n+'.png"]{'+K.die(n)+'}'; return c; }
var PLATE='font:600 15px '+SF+'!important;letter-spacing:0!important;color:#ffeccb!important;border-radius:12px!important;border:1px solid #b98a3e!important;background:linear-gradient(180deg,#6d4326,#54301a 48%,#432512)!important;box-shadow:inset 0 1px 0 rgba(255,226,170,.28),0 2px 5px rgba(0,0,0,.45)!important;text-shadow:0 1px 1px rgba(0,0,0,.6)';
var BRASS='color:#2b1608!important;text-shadow:0 1px 0 rgba(255,240,200,.5);border-color:#7d5a20!important;background:linear-gradient(180deg,#f0cf82,#d3a448 55%,#b98a3e)!important;box-shadow:inset 0 1px 0 rgba(255,246,216,.8),0 3px 7px rgba(0,0,0,.5)!important';
var css=''
  +P+'{width:100cqw;height:100cqh;max-width:620px!important;margin:0 auto!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;border-radius:0!important;display:grid;grid-template:auto minmax(0,1fr) 78px auto/minmax(0,1fr);gap:9px;box-sizing:border-box}'
  +H+'#fg-ag>.gcr{display:none!important}'+H+'.gu-left span,'+H+'.gu-left strong{font-family:'+SF+'!important;letter-spacing:0!important}'+H+'#Fp{color:#ffeccb!important}'
  // the players: brass tabs, the one to play is the bright one
  +TAB+'{grid-area:1/1;margin:0!important;padding:0!important;border:0!important;gap:7px!important;flex-wrap:nowrap!important}'
  +TAB+'>div{padding:7px 11px 8px!important;min-width:0!important;border-radius:9px!important;'+PLATE+'}'+TAB+'>div>div:first-child{font:600 15px '+SF+'!important}'
  +TAB+'>div span{color:#f3dcb4!important;font-weight:600!important}'+TAB+'>div span:last-child{font-size:18px}'
  +TAB+'>div>div:last-child{height:4px!important;background:rgba(0,0,0,.45)!important;box-shadow:inset 0 1px 1px rgba(0,0,0,.6)}'+TAB+'>div>div:last-child>div{background:#c9503f!important}'
  +TAB+'>div[style*="1.5px solid"]{'+BRASS+'}'+TAB+'>div[style*="1.5px solid"] span{color:#2b1608!important}'+TAB+'>div[style*="1.5px solid"]>div:last-child{background:rgba(60,34,8,.4)!important}'+TAB+'>div[style*="1.5px solid"]>div:last-child>div{background:#a83024!important}'
  // how many play: asked where the score slip will lie, before the first roll only
  +PICK+'{grid-area:3/1;z-index:2;align-self:center;padding:0!important;gap:8px!important;flex-wrap:nowrap!important}'+PICK+'>span{font:600 16px '+SF+'!important;letter-spacing:0!important;text-transform:none!important;color:#ffeccb!important;text-shadow:0 1px 2px #000;margin-right:4px}'
  +PICK+'>button{min-width:54px!important;'+PLATE+';font-size:18px!important}'+PICK+'>button[style*="1.5px solid"]{'+BRASS+'}'
  // the bar: its words go to the head of the tray, its buttons to the foot of the screen
  +B+'{display:contents!important}'
  +B+'>div:first-child{grid-area:2/1;align-self:start;justify-self:center;z-index:3;margin-top:23px;pointer-events:none;font:600 15px/1 '+SF+'!important;color:#ffeccb!important;text-shadow:0 1px 2px rgba(0,0,0,.8)}'
  +B+'>div:last-child{grid-row:4;gap:7px!important;flex-wrap:nowrap!important}'
  +P+' .gb{flex:1 1 0;min-height:52px!important;padding:0 4px!important;white-space:nowrap;'+PLATE+'}'
  +P+' .gb[onclick="_FR()"],'+P+' .gb[onclick="_FB()"]{flex:1.9 1 0;font-size:17px!important}'
  +P+' .gb[onclick="_FR()"]:not(:disabled){'+BRASS+'}'
  +P+' .gb[onclick="_FB()"]:not(:disabled){border-color:#d9b25c!important;background:linear-gradient(180deg,#3f8a55,#2d6b41 55%,#235634)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 3px 7px rgba(0,0,0,.5)!important}'
  +P+' .gb:disabled{opacity:.72;color:#d9bd90!important}'
  // the tray
  +T+'{grid-area:2/1;container-type:size;min-height:0!important;margin:0!important;padding:0!important;position:relative;border:15px solid transparent!important;border-radius:4px!important;border-image:url('+D+'frame.webp) 51 fill/15px stretch!important;background:radial-gradient(ellipse 90% 90% at 30% 12%,rgba(255,226,150,.28),rgba(0,0,0,0) 70%),#2a5640 url('+D+'felt.webp) 0 0/128px!important;background-blend-mode:normal,soft-light!important;background-clip:padding-box!important;box-shadow:0 8px 16px rgba(0,0,0,.55)!important}'
  +T+'::before{content:"";position:absolute;inset:0;box-shadow:inset 5px 7px 13px rgba(0,0,0,.6),inset -1px -1px 4px rgba(0,0,0,.35);z-index:0;pointer-events:none}'
  +T+'::after{content:"Kept";position:absolute;left:0;right:0;bottom:0;height:min(27cqh,25cqw);box-sizing:border-box;padding:0 0 3px 9px;display:flex;align-items:flex-end;font:600 12px/1 '+SF+';color:#f3dcb4;text-shadow:0 1px 1px #000;background:linear-gradient(180deg,rgba(255,214,150,.30),rgba(0,0,0,0) 3px),linear-gradient(180deg,rgba(20,8,2,.18),rgba(20,8,2,.42)),url('+D+'table.webp) 30% 20%/420px;box-shadow:inset 0 1px 0 rgba(226,180,92,.8),0 -3px 6px rgba(0,0,0,.4)}'
  +T+'>div:first-child{position:absolute;right:9px;bottom:calc(min(27cqh,25cqw) + 7px);z-index:2;margin:0!important;min-height:0!important;pointer-events:none}'+T+'>div:first-child>div:first-child{display:none}'
  +T+'>div:first-child>div+div{padding:4px 10px;border-radius:5px;font:600 14px/1.15 '+SF+'!important;color:#2b1d08!important;background:linear-gradient(160deg,#f1d694,#d0a650 42%,#a37e32);box-shadow:inset 0 1px 0 rgba(255,244,210,.6),1px 2px 3px rgba(0,0,0,.55)}'+T+'>div:first-child strong{color:#7a1d10!important;font-size:17px}'
  +T+'>div:last-child{display:block!important;position:absolute;inset:0;z-index:1}'
  +T+' .fDie{--d:min(20.5cqw,20.5cqh,100px);position:absolute;box-sizing:border-box;width:var(--d)!important;height:calc(var(--d)*1.25)!important;margin:0 0 0 calc(var(--d)*-.5);border-radius:14%!important;background:none!important;box-shadow:none!important;filter:none!important;transform:rotate(var(--a,0deg))!important}'
  +T+' .fDie>span{display:none!important}'
  +T+' .fDie.held{--d:min(12.6cqw,16.5cqh);top:auto!important;bottom:min(4.4cqh,4cqw);transform:none!important}'
  +T+' .fDie.held::before{content:"";position:absolute;inset:-5px -4px -4px;border-radius:11px;border:2px solid #f0c873;box-shadow:0 1px 2px rgba(0,0,0,.6),inset 0 1px 2px rgba(0,0,0,.5);background:rgba(20,8,2,.35)}'
  +T+' .fDie img{position:absolute;left:-39.3%;top:-20%;width:178.6%!important;height:auto!important;aspect-ratio:1;max-width:none;border-radius:0!important;filter:none!important}'
  +H+'.fDie img[src*="dice/d"]:not([src*="dark"]),'+H+'#LWdpOV img[src*="dice/d"]:not([src*="dark"]){object-position:-9999px 0}'+faces()
  +T+' .fDie img[src*="dark/"]{left:0;top:6%;width:100%!important;border-radius:14%!important;box-shadow:3px 5px 7px rgba(0,0,0,.55)}'
  +T+' .fDie.rolling{animation-name:gbRoll!important;animation-duration:.78s!important;animation-timing-function:cubic-bezier(.2,.7,.3,1)!important}'
  +'@keyframes gbRoll{0%{transform:translate(30cqw,46cqh) rotate(-300deg) scale(1.15)}55%{transform:translate(-2cqw,-4cqh) rotate(24deg) scale(1.08)}78%{transform:translate(0,1cqh) rotate(-7deg)}100%{transform:translate(0,0) rotate(var(--a,0deg))}}'
  // the slip
  +SLIP+'{grid-area:3/1;min-height:0!important;margin:0!important;padding:8px 12px!important;gap:3px 16px!important;align-content:center;overflow:hidden;position:relative;border-radius:3px;background:linear-gradient(105deg,rgba(255,250,232,.65),rgba(255,250,232,0) 45%,rgba(120,80,30,.13)),#f3e5c4 url('+D+'felt.webp) 0 0/190px;background-blend-mode:normal,soft-light;box-shadow:0 2px 0 #e2d2ab,0 3px 0 #a58f62,0 7px 11px 1px rgba(0,0,0,.5)}'
  +SLIP+':empty::before{content:"Keep dice that score: 1s, 5s, or three alike";font:italic 500 15px '+SF+';color:#6a5238}'
  +P+':has(>div>button[onclick^="_FNP"])>div[style*="min-height:30px"]{visibility:hidden}'
  +SLIP+'>span{font:600 15px/1.25 '+SF+'!important;color:'+INK+'!important;background:none!important;border:0!important;padding:0!important;border-radius:0!important;border-bottom:1px solid rgba(52,88,128,.4)!important}'+SLIP+'>span strong{color:#285a80!important}'
  +SLIP+'>span:last-child{flex-basis:100%;text-align:right;font-size:20px!important;color:#8c2c1e!important;border:0!important}'
  +P+'>.fFinal{grid-area:2/1;align-self:start;justify-self:center;z-index:4;margin:44px 0 0!important;animation:none!important;font:600 14px '+SF+'!important;letter-spacing:0!important;color:#2b1d08!important;border:0!important;border-radius:5px!important;background:linear-gradient(160deg,#f1d694,#d0a650 42%,#a37e32)!important;box-shadow:inset 0 1px 0 rgba(255,244,210,.6),1px 3px 6px rgba(0,0,0,.55)!important}'
  // the splashes and the last card
  +OV+'{inset:-130px -20px!important;background:radial-gradient(ellipse at 45% 40%,rgba(70,36,14,.90),rgba(18,8,2,.97) 75%)!important}'
  +OV+' *{font-family:'+SF+'!important}'+OV+' span{color:#ffeccb!important;font-style:normal!important;font-size:max(1em,15px)}'
  +OV+'>div:nth-child(2){text-shadow:0 2px 4px #000!important}'+OV+'>div:first-child{filter:drop-shadow(0 4px 6px #000)!important}'
  +OV+':has(.gb)>div:first-child,'+OV+':has(>div:nth-child(3)>div)>div:first-child{font-size:0!important;width:120px;height:112px;background:url('+D+'trophy.webp) 50%/contain no-repeat}'
  +OV+' .gb{flex:none;width:220px}'
  // a phone on its side: the tray at the left, everything else at the right
  +'@media (orientation:landscape) and (max-height:520px){'+H+'#fg-ag{grid-template-columns:minmax(0,1fr)!important}'+P+'{max-width:none!important;grid-template:34px auto minmax(0,1fr) auto/minmax(0,1.35fr) minmax(0,1fr);gap:8px 14px;padding-bottom:4px!important}'
  +T+'{grid-area:1/1/5/2}'+TAB+'{grid-area:2/2}'+PICK+'{grid-area:3/2}'+SLIP+'{grid-area:3/2;align-self:center;height:84px;box-sizing:border-box}'+B+'>div:first-child{grid-area:1/1/5/2}'+B+'>div:last-child{grid-area:4/2}'+P+'>.fFinal{grid-area:1/1/5/2}'
  +P+' .gb[onclick="_FR()"],'+P+' .gb[onclick="_FB()"]{font-size:15px!important}'+T+' .fDie.held{--d:14.8cqh}'
  +H+'#fg-ag>.gu-bar{left:auto!important;right:14px;width:calc(42% - 20px)!important;top:4px!important}'+H+'#fg-ag>.gm{display:none!important}}'
  // the dice style chooser, on walnut like the rest
  +H+'#LWdpOV{background:rgba(18,8,2,.78)!important;backdrop-filter:none!important}'+H+'#LWdpOV>div{background:linear-gradient(rgba(50,26,12,.35),rgba(30,14,6,.55)),url('+D+'table.webp) 50% 0/560px!important;border:1.5px solid #b98a3e!important}'
  +H+'#LWdpOV div{font-family:'+SF+'!important;letter-spacing:0!important;text-transform:none!important}'+H+'#LWdpOV div[style*="0.5rem"],'+H+'#LWdpOV div[style*="0.55rem"]{font-size:13px!important;color:#f3dcb4!important}'+H+'#LWdpOV div[style*="0.78rem"]{font-size:16px!important}'
  +H+'#LWdpOV [onclick^="window._LW_dice"]{background:rgba(24,10,3,.5)!important;box-shadow:none!important}'+H+'#LWdpOV img{background-color:transparent!important}'+H+'#LWdpOV img[src$="dice/d6.png"]{'+K.die(6)+'!important}'+H+'#LWdpOV .gb{'+PLATE+'}';
var X=[14,41,72,27,58,86], Y=[14,11,15,39,42,38.5], A=[-7,5,-4,8,-5,6];
for(i=0;i<6;i++)css+=T+' .fDie[data-i="'+i+'"]{left:'+X[i]+'%;top:'+Y[i]+'cqh;--a:'+A[i]+'deg}'+T+' .fDie.held[data-i="'+i+'"]{left:'+(17.5+i*15)+'%}';
K.add('farkle',{
  lock:{fill:true}, stage:'#Fpan',
  dress:function(ag){
    var L=window.LW_DICE; if(L&&L.sets.parchment&&L.sets.parchment.name!=='Ivory'){ L.sets.parchment.name='Ivory'; L.sets.parchment.sub='classic pips'; }
    var b=ag.querySelectorAll('#Fpan .gb:not([data-bk])'), n, t; for(n=0;n<b.length;n++){ b[n].setAttribute('data-bk','1'); t=b[n].textContent.replace(/^[^A-Za-z]+/,''); b[n].textContent=t||'New'; }
  },
  reg:{ sound:'disc', lift:1, stag:0, leave:function(){},
    items:function(ag){ var o=[], e=ag.querySelectorAll('.fDie:not(.rolling)'), n; for(n=0;n<e.length;n++)if(e[n].querySelector('img'))o.push({t:'d'+e[n].getAttribute('data-i'),el:e[n],r:e[n].getBoundingClientRect(),up:true}); return o; } },
  css:css
});
})();
