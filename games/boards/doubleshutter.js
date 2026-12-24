// Shut the Box on the game table. A skin only: see games/_boards.js.
// A walnut case with a felt floor: two rows of maple tiles on brass rods that
// fall flat when they are shut, and two ivory dice.
// Tile picture: doubleshutter-tiles.webp, standing (left) and fallen (right);
// the rod runs 57% of the way down.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, W=H+'.ds-wrap', R=H+'.ds-row', T=H+'.ds-row .ds-tile';
var SF='TableSerif,Georgia,serif', INK='#2b1a10', was={};
function faces(){ var c='', n; for(n=1;n<=6;n++)c+=H+'img[src$="dice/d'+n+'.png"]{'+K.die(n)+'}'; return c; }
var PLATE='font:600 15px '+SF+'!important;letter-spacing:0!important;color:#ffeccb!important;border-radius:12px!important;border:1px solid #b98a3e!important;background:linear-gradient(180deg,#6d4326,#54301a 48%,#432512)!important;box-shadow:inset 0 1px 0 rgba(255,226,170,.28),0 2px 5px rgba(0,0,0,.45)!important;text-shadow:0 1px 1px rgba(0,0,0,.6)';
var BRASS='color:#2b1608!important;text-shadow:0 1px 0 rgba(255,240,200,.5);border-color:#7d5a20!important;background:linear-gradient(180deg,#f0cf82,#d3a448 55%,#b98a3e)!important;box-shadow:inset 0 1px 0 rgba(255,246,216,.8),0 3px 7px rgba(0,0,0,.5)!important';
var css=''
  +H+'#fg-ag #_gm{font-size:13.5px!important;letter-spacing:0!important;padding:0 6px!important;height:34px!important;line-height:17px!important;white-space:normal!important;display:flex;align-items:center;justify-content:center}'+H+'#fg-ag>.bk-notes{position:relative;z-index:30}'
  // the case
  +W+'{--t:min(calc((100cqw - 34px)/9),62px,9.2cqh);box-sizing:border-box;width:100cqw!important;max-width:calc(var(--t)*9 + 34px)!important;height:min(100cqh,calc(var(--t)*13.6 + 74px));margin:auto!important;padding:4px 0 8px!important;gap:0!important;border:17px solid transparent;border-radius:5px;border-image:url('+D+'frame.webp) 51 fill/17px stretch;'
  +'background:radial-gradient(ellipse 90% 70% at 30% 8%,rgba(255,226,150,.26),rgba(0,0,0,0) 70%),#2a5640 url('+D+'felt.webp) 0 0/128px;background-blend-mode:normal,soft-light;background-clip:padding-box;box-shadow:0 10px 20px 2px rgba(0,0,0,.6);position:relative}'
  +W+'::before{content:"";position:absolute;inset:0;box-shadow:inset 6px 9px 16px rgba(0,0,0,.62),inset -1px -1px 4px rgba(0,0,0,.4);z-index:0;pointer-events:none}'
  +W+'>*{position:relative;z-index:1}'
  +H+'.ds-rowlbl{font:600 13px/20px '+SF+'!important;letter-spacing:0!important;color:#f3dcb4!important;text-shadow:0 1px 2px #000;margin:0!important;padding:3px 0!important}'+H+'.ds-rowlbl span{color:#ffd98a!important}'
  // a row: the wall behind the tiles, the rod, the tiles
  +R+'{grid-template-columns:repeat(9,var(--t))!important;gap:0!important;justify-content:center;width:auto!important;background:linear-gradient(180deg,rgba(12,5,1,.72),rgba(28,13,5,.88) 54%,rgba(0,0,0,.30) 60%,rgba(0,0,0,0) 74%)}'
  +T+'{aspect-ratio:auto!important;width:auto;height:calc(var(--t)*2.8);min-height:0!important;padding:calc(var(--t)*.42) 0 0!important;box-sizing:border-box;align-items:flex-start!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;opacity:1!important;transform:none!important;isolation:isolate;position:relative;font:700 calc(var(--t)*.78)/1 '+SF+'!important;color:'+INK+'!important;text-shadow:0 1px 0 rgba(255,244,214,.75)!important}'
  +T+'::before{content:""!important;position:absolute!important;inset:0!important;z-index:-1;background:url('+D+'doubleshutter-tiles.webp) 0 0/200% 100% no-repeat;transform-origin:50% 57%}'
  +T+'::after{content:none!important}'
  +T+'.covered::before{filter:brightness(.44) sepia(.7) hue-rotate(-14deg) saturate(1.25)}'
  +T+'.shut{padding-top:calc(var(--t)*1.93)!important;font-size:calc(var(--t)*.50)!important;color:rgba(74,40,14,.72)!important}'
  +T+'.shut::before{background-position:100% 0;filter:brightness(.80)}'
  +T+'.sel{color:#8c1d10!important}'+T+'.sel::before{filter:saturate(1.35) brightness(1.04)}'
  +T+'.sel::after{content:""!important;position:absolute;left:3%;right:3%;top:2.4%;height:53%;box-sizing:border-box;border:3px solid #ffd772;border-radius:4px;box-shadow:0 0 0 1px #5a3108,inset 0 0 0 1px #5a3108,inset 0 0 14px rgba(255,190,60,.75),0 0 9px rgba(255,190,70,.7);opacity:1}'
  +H+'.ds-tile .bk-up{position:absolute;inset:0;background:url('+D+'doubleshutter-tiles.webp) 0 0/200% 100% no-repeat;transform-origin:50% 57%;pointer-events:none}'
  // the dice
  +H+'.ds-dice{flex:1 1 0;min-height:0;align-items:center;gap:calc(var(--t)*1.1)!important;padding:0!important}'
  +H+'.ds-die{--d:min(calc(var(--t)*2),14cqh);width:var(--d)!important;height:calc(var(--d)*1.25)!important;position:relative;overflow:visible!important;background:none!important;box-shadow:none!important;border-radius:0!important;transform:rotate(-6deg)}'+H+'.ds-die+.ds-die{transform:rotate(5deg) translateY(8px)}'
  +H+'.ds-die img{position:absolute;left:-39.3%;top:-20%;width:178.6%!important;height:auto!important;aspect-ratio:1;max-width:none}'
  +H+'.ds-die img[src*="dice/d"]:not([src*="dark"]),'+H+'#LWdpOV img[src*="dice/d"]:not([src*="dark"]){object-position:-9999px 0}'+faces()
  +H+'.ds-die img[src*="dark/"]{left:0;top:8%;width:100%!important;border-radius:14%!important;box-shadow:3px 5px 7px rgba(0,0,0,.55)}'
  +W+'.rolling .ds-die{animation:gbDs .76s cubic-bezier(.2,.7,.3,1) both!important}'+W+'.rolling .ds-die+.ds-die{animation-delay:.05s!important}'
  +'@keyframes gbDs{0%{transform:translate(34cqw,20cqh) rotate(-320deg) scale(1.15)}55%{transform:translate(-3cqw,-2cqh) rotate(26deg) scale(1.08)}78%{transform:rotate(-9deg)}100%{transform:rotate(-5deg)}}'
  +H+'.ds-info{flex:0 0 auto;font:600 15px/1.2 '+SF+'!important;color:#ffeccb!important;padding:6px 16px!important;min-height:0!important;border-radius:14px;background:rgba(14,7,2,.55);box-shadow:inset 0 0 0 1px rgba(240,204,124,.28)}'+H+'.ds-info strong{color:#ffd98a!important;font-size:17px}'+H+'.ds-info strong[style*="7ab356"]{color:#a9e08a!important}'+H+'.ds-info strong[style*="c47a7a"]{color:#ff9d86!important}'
  // the buttons
  +H+'.gcr>div{padding:0!important;gap:7px!important;flex-wrap:nowrap!important;width:100%}'
  +H+'.gcr .gb,'+H+'#fg-ag .gcr .gb-new{flex:1 1 0;min-width:0!important;min-height:52px!important;height:52px;padding:0 4px!important;white-space:nowrap;'+PLATE+'}'
  +H+'#fg-ag .gcr #DSroll2,'+H+'#fg-ag .gcr #DSroll1,'+H+'#fg-ag .gcr #DSshut{flex-grow:1.8;font-size:17px!important;'+BRASS+'}'
  +H+'#fg-ag .gcr #DSshut{color:#fff7e2!important;text-shadow:0 1px 1px rgba(0,0,0,.6)!important;border-color:#d9b25c!important;background:linear-gradient(180deg,#3f8a55,#2d6b41 55%,#235634)!important}'
  // how to play: a line of small print that opens as a sheet of paper
  +H+'.ds-rules{max-width:none!important;margin:0!important;position:relative;z-index:40}'+H+'.ds-rules summary{min-height:34px!important;padding:0 10px!important;font:600 14px '+SF+'!important;letter-spacing:0!important;color:#ffd98a!important;text-decoration:underline;text-underline-offset:3px}'
  +H+'.ds-rules>div{position:absolute;left:50%;translate:-50% 0;top:36px;width:min(92vw,400px);max-width:none!important;box-sizing:border-box;margin:0!important;padding:16px 18px!important;text-align:left!important;opacity:1!important;border-radius:4px;font:500 15px/1.45 '+SF+'!important;color:'+INK+'!important;text-shadow:none!important;background:#f3e5c4 url('+D+'felt.webp) 0 0/190px;background-blend-mode:soft-light;box-shadow:0 14px 34px rgba(0,0,0,.7);max-height:62vh;overflow:auto}'+H+'.ds-rules>div strong{color:#8c2c1e!important}'
  // a phone on its side: the rows at the left, the dice at the right
  +'@media (orientation:landscape) and (max-height:520px){'+W+'{--t:min(calc((100cqh - 88px)/5.6),calc((100cqw - 190px)/9));display:grid!important;grid-template:auto auto auto auto/auto minmax(100px,1fr);width:auto!important;max-width:none!important;height:auto;column-gap:14px!important;align-content:center;padding:0 10px 4px 8px!important;margin-right:4px!important}'
  +H+'.ds-dice{grid-area:1/2/4/3;flex-direction:column;gap:10px!important;justify-content:center!important}'+H+'.ds-die{--d:min(calc(var(--t)*1.5),62px)}'+H+'.ds-info{grid-area:3/2/5/3;align-self:end;padding:5px 8px!important;font-size:13px!important;max-width:120px;justify-self:center}'+H+'.ds-info strong{font-size:14px}'
  +H+'.ds-rowlbl{line-height:16px!important;padding:2px 0!important}'
  +H+'.gcr>div{flex-direction:column}'+H+'.gcr .gb,'+H+'#fg-ag .gcr .gb-new{flex:0 0 48px;width:100%;min-height:48px!important;height:48px}'
  +H+'#fg-ag>.gu-bar,'+H+'#fg-ag>.gm{width:132px!important}'+'html.cd-lamp.shell-locked-fill #fg-ag>.gu-bar{white-space:normal!important;height:auto!important;display:block!important}'+H+'#fg-ag>.gu-bar .gu-left{padding:5px 11px;line-height:19px!important}'+H+'#fg-ag>.gm{top:112px!important;font-size:13px!important;height:auto!important;display:block!important}'+H+'#fg-ag>.bk-notes{top:200px!important;width:132px}'+H+'#fg-ag>.bk-room{padding-left:146px!important;box-sizing:border-box}'+H+'.ds-rules>div{position:fixed;top:64px;max-height:76vh}}'
  // the dice style chooser, on walnut like the rest
  +H+'#LWdpOV{background:rgba(18,8,2,.78)!important;backdrop-filter:none!important}'+H+'#LWdpOV>div{background:linear-gradient(rgba(50,26,12,.35),rgba(30,14,6,.55)),url('+D+'table.webp) 50% 0/560px!important;border:1.5px solid #b98a3e!important}'
  +H+'#LWdpOV div{font-family:'+SF+'!important;letter-spacing:0!important;text-transform:none!important}'+H+'#LWdpOV div[style*="0.5rem"],'+H+'#LWdpOV div[style*="0.55rem"]{font-size:13px!important;color:#f3dcb4!important}'+H+'#LWdpOV div[style*="0.78rem"]{font-size:16px!important}'
  +H+'#LWdpOV [onclick^="window._LW_dice"]{background:rgba(24,10,3,.5)!important;box-shadow:none!important}'+H+'#LWdpOV img{background-color:transparent!important}'+H+'#LWdpOV img[src$="dice/d6.png"]{'+K.die(6)+'!important}'+H+'#LWdpOV .gb{'+PLATE+'}';
// a tile that has just been shut falls forward on its rod
function fall(e){
  if(!e.animate||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
  var u=document.createElement('i'); u.className='bk-up'; e.appendChild(u);
  u.animate([{transform:'scaleY(1)',filter:'brightness(1)'},{transform:'scaleY(.04)',filter:'brightness(.6)'}],{duration:150,easing:'ease-in',fill:'both'}).onfinish=function(){ if(u.parentNode)u.parentNode.removeChild(u); };
  try{ e.animate([{transform:'scaleY(.05)'},{transform:'scaleY(1.06)',offset:0.7},{transform:'scaleY(.97)',offset:0.86},{transform:'scaleY(1)'}],{duration:230,delay:140,easing:'ease-out',fill:'backwards',pseudoElement:'::before'}); }catch(x){}
}
K.add('doubleshutter',{
  lock:{fill:true}, stage:'#DSr1',
  dress:function(ag){
    var L=window.LW_DICE; if(L&&L.sets.parchment&&L.sets.parchment.name!=='Ivory'){ L.sets.parchment.name='Ivory'; L.sets.parchment.sub='classic pips'; }
    var b=ag.querySelectorAll('.gcr .gb:not([data-bk])'), n, t, e=ag.querySelectorAll('.ds-tile'), k, now={};
    for(n=0;n<b.length;n++){ b[n].setAttribute('data-bk','1'); t=b[n].textContent.replace(/^[^A-Za-z]+/,''); b[n].textContent=t.charAt(0)+t.slice(1).toLowerCase(); }
    for(n=0;n<e.length;n++){ k=e[n].getAttribute('data-r')+e[n].getAttribute('data-i'); if(e[n].classList.contains('shut')){ now[k]=1; if(was[k]===0)fall(e[n]); }else now[k]=0; }
    was=now;
  },
  reg:{ sound:'wood', land:0.12 },
  css:css
});
})();
