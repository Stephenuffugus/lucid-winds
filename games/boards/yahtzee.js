// Yacht-Sea on the game table. A skin only: see games/_boards.js.
// Five ivory dice on felt in a walnut tray, a ledge for the kept ones, and the
// score sheet as a paper pad. Everything is one screen: tray, pad, buttons.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, P=H+'#Ypan', T=P+'>div[style*="min-height:120px"]', S=P+' #Ysc', B=P+'>div:first-child', i;
var INK='#2b1a10', SF='TableSerif,Georgia,serif';
// the dice: every face is one picture of the baked strip, laid under the game's own <img>
function faces(){ var c='', n; for(n=1;n<=6;n++)c+=H+'img[src$="dice/d'+n+'.png"]{'+K.die(n)+'}'; return c; }
var css=''
  +P+'{width:100cqw;height:100cqh;max-width:620px!important;margin:0 auto!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;border-radius:0!important;display:grid;grid-template:minmax(0,1fr) auto auto/minmax(0,1fr);gap:9px;box-sizing:border-box}'
  +H+'#fg-ag>.gcr{display:none!important}'+H+'.gu-left span,'+H+'.gu-left strong{font-family:'+SF+'!important;letter-spacing:0!important}'
  // the bar: its words go to the head of the tray, its buttons to the foot of the screen
  +B+'{display:contents!important}'
  +B+'>div:first-child{grid-area:1/1;align-self:start;justify-self:center;z-index:3;margin-top:22px;pointer-events:none;font:600 15px/1 '+SF+'!important;color:#ffeccb!important;text-shadow:0 1px 2px rgba(0,0,0,.8)}'
  +B+'>div:last-child{grid-row:3;gap:7px!important}'
  +P+' .gb{flex:1 1 0;justify-content:center;min-height:50px!important;padding:0 4px!important;font:600 14px '+SF+'!important;letter-spacing:0!important;color:#ffeccb!important;white-space:nowrap;border-radius:12px!important;border:1px solid #b98a3e!important;background:linear-gradient(180deg,#6d4326,#54301a 48%,#432512)!important;box-shadow:inset 0 1px 0 rgba(255,226,170,.28),0 2px 5px rgba(0,0,0,.45)!important;text-shadow:0 1px 1px rgba(0,0,0,.6)}'
  +P+' .gb[onclick="_YR()"]{flex:2.3 1 0;font-size:17px!important}'
  +P+' .gb[onclick="_YR()"]:not(:disabled){color:#2b1608!important;text-shadow:0 1px 0 rgba(255,240,200,.5);border-color:#7d5a20!important;background:linear-gradient(180deg,#f0cf82,#d3a448 55%,#b98a3e)!important;box-shadow:inset 0 1px 0 rgba(255,246,216,.8),0 3px 7px rgba(0,0,0,.5)!important}'
  +P+' .gb:disabled{opacity:.72;color:#d9bd90!important}'
  // the tray
  +T+'{grid-area:1/1;container-type:size;min-height:0!important;margin:0!important;padding:0!important;position:relative;border:15px solid transparent!important;border-radius:4px!important;border-image:url('+D+'frame.webp) 51 fill/15px stretch!important;background:radial-gradient(ellipse 90% 90% at 30% 12%,rgba(255,226,150,.28),rgba(0,0,0,0) 70%),#2a5640 url('+D+'felt.webp) 0 0/128px!important;background-blend-mode:normal,soft-light!important;background-clip:padding-box!important;box-shadow:0 8px 16px rgba(0,0,0,.55)!important}'
  +T+'::before{content:"";position:absolute;inset:0;box-shadow:inset 5px 7px 13px rgba(0,0,0,.6),inset -1px -1px 4px rgba(0,0,0,.35);z-index:0;pointer-events:none}'
  // the ledge where kept dice stand
  +T+'::after{content:"Kept";position:absolute;left:0;right:0;bottom:0;height:31cqh;box-sizing:border-box;padding:0 0 3px 9px;display:flex;align-items:flex-end;font:600 12px/1 '+SF+';color:#f3dcb4;text-shadow:0 1px 1px #000;background:linear-gradient(180deg,rgba(255,214,150,.30),rgba(0,0,0,0) 3px),linear-gradient(180deg,rgba(20,8,2,.18),rgba(20,8,2,.42)),url('+D+'table.webp) 30% 20%/420px;box-shadow:inset 0 1px 0 rgba(226,180,92,.8),0 -3px 6px rgba(0,0,0,.4)}'
  +T+'>div:first-child{display:none}'
  +T+'>div:last-child{display:block!important;position:absolute;inset:0;z-index:1}'
  +T+' .yDie{--d:min(18cqw,23cqh);position:absolute;box-sizing:border-box;width:var(--d)!important;height:calc(var(--d)*1.25)!important;margin:0 0 0 calc(var(--d)*-.5);border-radius:14%!important;background:none!important;box-shadow:none!important;filter:none!important;transform:rotate(var(--a,0deg))!important}'
  +T+' .yDie>span{display:none}'
  +T+' .yDie.held{--d:min(15cqw,19.5cqh);top:auto!important;bottom:4.5cqh;transform:none!important}'
  +T+' .yDie.held::before{content:"";position:absolute;inset:-5px -5px -4px;border-radius:12px;border:2px solid #f0c873;box-shadow:0 1px 2px rgba(0,0,0,.6),inset 0 1px 2px rgba(0,0,0,.5);background:rgba(20,8,2,.35)}'
  +T+' .yDie img{position:absolute;left:-39.3%;top:-20%;width:178.6%!important;height:auto!important;aspect-ratio:1;max-width:none;border-radius:0!important;filter:none!important}'
  +H+'.yDie img[src*="dice/d"]:not([src*="dark"]),'+H+'#LWdpOV img[src*="dice/d"]:not([src*="dark"]){object-position:-9999px 0}'+faces()
  +T+' .yDie img[src*="dark/"]{left:0;top:6%;width:100%!important;border-radius:14%!important;box-shadow:3px 5px 7px rgba(0,0,0,.55)}'
  +T+' .yDie.rolling{animation-name:gbRoll!important;animation-duration:.78s!important;animation-timing-function:cubic-bezier(.2,.7,.3,1)!important}'
  +'@keyframes gbRoll{0%{transform:translate(30cqw,46cqh) rotate(-300deg) scale(1.15)}55%{transform:translate(-2cqw,-4cqh) rotate(24deg) scale(1.08)}78%{transform:translate(0,1cqh) rotate(-7deg)}100%{transform:translate(0,0) rotate(var(--a,0deg))}}'
  // the pad
  +S+'{grid-row:2;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:26px repeat(7,clamp(33px,6.1cqh,50px));grid-auto-flow:column;column-gap:0;padding:7px 8px 7px;position:relative;font-family:'+SF+';color:'+INK+';border-radius:3px 3px 5px 5px;'
  +'background:linear-gradient(105deg,rgba(255,250,232,.65),rgba(255,250,232,0) 45%,rgba(120,80,30,.13)),#f3e5c4 url('+D+'felt.webp) 0 0/190px;background-blend-mode:normal,soft-light;box-shadow:0 2px 0 #e2d2ab,0 3px 0 #a58f62,0 5px 0 #e2d2ab,0 6px 0 #a58f62,0 10px 14px 2px rgba(0,0,0,.5)}'
  +S+'::after{content:"";position:absolute;left:50%;top:9px;bottom:9px;width:0;border-left:1.5px solid rgba(168,48,36,.5)}'
  +S+'>div{grid-column:2;margin:0!important;background:none!important;box-shadow:none!important;border:0!important;border-radius:0!important;animation:none!important;opacity:1!important}'
  +S+'>div:nth-child(1){grid-area:1/1;padding:0 9px 0 4px!important;border-bottom:1.5px solid rgba(43,26,16,.7)!important}'
  +S+'>div:nth-child(1)>div{font:700 14px '+SF+'!important;letter-spacing:0!important;text-transform:none!important;color:'+INK+'!important}'+S+'>div:nth-child(1)>div:last-child{font:600 13px '+SF+'!important;color:#8c2c1e!important}'
  +S+'>div:nth-child(2){grid-area:1/1;align-self:end;height:4px!important;margin:0 9px 0 0!important;z-index:1}'+S+'>div:nth-child(2)>div{background:#b03a2a!important;box-shadow:none!important}'
  +S+'>div:nth-child(9){grid-row:1;padding:4px 4px 0 12px!important;border-bottom:1.5px solid rgba(43,26,16,.7)!important;font:700 14px '+SF+'!important;letter-spacing:0!important;text-transform:none!important;color:'+INK+'!important}'
  // a row: the name, what it asks for, and the figure at the end
  +S+'>div:nth-child(n+3):not(:nth-child(9)):not(:last-child){border-bottom:1px solid rgba(52,88,128,.34)!important;padding:0 4px!important;gap:2px!important}'
  +S+'>div:nth-child(n+3):nth-child(-n+8):not(:nth-child(9)):not(:last-child){grid-column:1;padding-right:10px!important}'
  +S+'>div:nth-child(n+10):not(:last-child){padding-left:12px!important}'
  +S+'>div>div:first-child>span{display:none}'+S+'>div>div:first-child>div>div:first-child{font:600 14px/1.12 '+SF+'!important;letter-spacing:-.01em!important;color:'+INK+'!important;white-space:nowrap}'
  +S+'>div>div:first-child>div>div:first-child>span{font:italic 500 12px '+SF+'!important;color:#285a80!important;letter-spacing:0!important}'
  +S+'>div>div:first-child>div>div:last-child{font:500 12px/1.1 '+SF+'!important;letter-spacing:0!important;color:#6a5238!important;margin-top:1px!important;white-space:nowrap}'
  +S+'>div>div:last-child{min-width:24px!important}'
  +S+'>div:nth-child(n+3)>div:last-child>span{font:700 21px/1 '+SF+'!important;color:'+INK+'!important}'
  +S+'>div[onclick]>div:last-child>span{font:italic 500 20px/1 '+SF+'!important;color:#5e5a57!important}'            // pencil: not written yet
  +S+'>div[onclick]:active{background:rgba(185,138,62,.35)!important}'
  +S+'>div.yBestPulse{background:linear-gradient(90deg,rgba(244,196,84,.10),rgba(244,186,60,.62))!important}'+S+'>div.yBestPulse>div:last-child>span{font-weight:700!important;color:#3a2a20!important}'
  +S+'>div[style*="opacity:0.62"]>div:first-child{opacity:.62}'
  +S+'>div:last-child{grid-area:8/1;padding:0 9px 0 4px!important;border-top:1.5px solid rgba(43,26,16,.7)!important}'
  +S+'>div:last-child>span{font:700 16px '+SF+'!important;letter-spacing:0!important;color:'+INK+'!important;text-shadow:none!important}'+S+'>div:last-child>span:last-child{font-size:25px!important;color:#8c2c1e!important}'
  // the splash and the last card
  +P+'>div[style*="position:fixed"]{inset:-130px -20px!important;background:radial-gradient(ellipse at 45% 40%,rgba(70,36,14,.90),rgba(18,8,2,.97) 75%)!important;font-family:'+SF+'}'
  +P+'>div[style*="position:fixed"] *{font-family:'+SF+'!important}'+P+'>div[style*="position:fixed"] span{color:#ffeccb!important;font-style:normal!important;font-size:max(1em,15px)}'
  +P+'>div[style*="position:fixed"]>div:first-child{font-size:0!important;width:120px;height:112px;filter:none!important;background:url('+D+'trophy.webp) 50%/contain no-repeat}'
  +P+'>div[style*="position:fixed"]>div:nth-child(2){text-shadow:0 2px 4px #000!important}'
  +P+'>div[style*="position:fixed"] .gb{flex:none;width:220px}'
  // the last card's Play again, in brass
  +P+'>div[style*="position:fixed"] .gb[onclick="_YN()"]{min-height:52px!important;font-size:17px!important;color:#2b1608!important;text-shadow:0 1px 0 rgba(255,240,200,.5);border-color:#7d5a20!important;background:linear-gradient(180deg,#f0cf82,#d3a448 55%,#b98a3e)!important}'
  // a phone on its side: the tray and buttons at the left, the pad at the right
  +'@media (orientation:landscape) and (max-height:520px){'+H+'#fg-ag{grid-template-columns:minmax(0,1fr)!important}'+P+'{max-width:none!important;grid-template:minmax(0,1fr) auto/minmax(0,1fr) minmax(0,1.12fr);gap:7px 12px}'
  +T+'{margin-top:32px!important}'+B+'>div:first-child{margin:9px 24px 0 0;justify-self:end}'+B+'>div:last-child{grid-row:2}'+S+'{grid-area:1/2/3/3;grid-template-rows:24px repeat(7,minmax(0,1fr));margin-bottom:8px}'
  +H+'#fg-ag>.gu-bar{width:auto!important;top:4px!important}'+H+'#fg-ag>.gm{display:none!important}'
  // the last card on its side: small cup, two columns, so Play again stays on the screen
  +P+'>div[style*="position:fixed"]{padding:0 1rem!important}'+P+'>div[style*="position:fixed"]>div:first-child{width:64px;height:58px;margin-bottom:2px!important}'+P+'>div[style*="position:fixed"]>div:nth-child(2){margin-bottom:8px!important}'
  +P+'>div[style*="position:fixed"]>div:nth-child(3):has(>div){display:grid!important;grid-template-columns:1fr 1fr;gap:5px 12px!important;max-width:560px!important}'+P+'>div[style*="position:fixed"] .gb[onclick="_YN()"]{margin-top:10px!important}}'
  // the dice style chooser, on walnut like the rest
  +H+'#LWdpOV{background:rgba(18,8,2,.78)!important;backdrop-filter:none!important}'+H+'#LWdpOV>div{background:linear-gradient(rgba(50,26,12,.35),rgba(30,14,6,.55)),url('+D+'table.webp) 50% 0/560px!important;border:1.5px solid #b98a3e!important}'
  +H+'#LWdpOV div{font-family:'+SF+'!important;letter-spacing:0!important;text-transform:none!important}'+H+'#LWdpOV div[style*="0.5rem"],'+H+'#LWdpOV div[style*="0.55rem"]{font-size:13px!important;color:#f3dcb4!important}'+H+'#LWdpOV div[style*="0.78rem"]{font-size:16px!important}'
  +H+'#LWdpOV [onclick^="window._LW_dice"]{background:rgba(24,10,3,.5)!important;box-shadow:none!important}'+H+'#LWdpOV img{background-color:transparent!important}'+H+'#LWdpOV img[src$="dice/d6.png"]{'+K.die(6)+'!important}'
  +H+'#LWdpOV .gb{font-family:'+SF+'!important;color:#ffeccb!important;background:linear-gradient(180deg,#6d4326,#432512)!important;border:1px solid #b98a3e!important}';
var X=[11,31,50,69.5,89], Y=[13,39,16,41,12], A=[-7,5,-3,8,-5];
for(i=0;i<5;i++)css+=T+' .yDie[data-i="'+i+'"]{left:'+X[i]+'%;top:'+(Y[i])+'cqh;--a:'+A[i]+'deg}'+T+' .yDie.held[data-i="'+i+'"]{left:'+(18+i*18)+'%}';
K.add('yahtzee',{
  lock:{fill:true}, stage:'#Ypan',
  dress:function(ag){
    var L=window.LW_DICE; if(L&&L.sets.parchment&&L.sets.parchment.name!=='Ivory'){ L.sets.parchment.name='Ivory'; L.sets.parchment.sub='classic pips'; }
    var gm=ag.querySelector('.gm'), hn=ag.querySelector('#Ypan>div>div'); if(gm&&hn){ var gt=gm.textContent.trim(); hn.style.visibility=gt===hn.textContent.trim()&&innerWidth<innerHeight?'hidden':''; gm.style.visibility=gt==='Tap ROLL to begin'&&gt!==hn.textContent.trim()?'hidden':''; }
    var b=ag.querySelectorAll('#Ypan .gb:not([data-bk])'), n; for(n=0;n<b.length;n++){ b[n].setAttribute('data-bk','1'); b[n].textContent=b[n].textContent.replace(/^[^A-Za-z]+/,''); }
  },
  reg:{ sound:'disc', lift:1, stag:0, leave:function(){},
    items:function(ag){ var o=[], e=ag.querySelectorAll('.yDie:not(.rolling)'), n; for(n=0;n<e.length;n++)if(e[n].querySelector('img'))o.push({t:'d'+e[n].getAttribute('data-i'),el:e[n],r:e[n].getBoundingClientRect(),up:true}); return o; } },
  css:css
});
})();
