// Backgammon on the game table: a walnut case lined with felt, inlaid points, turned
// maple and dark discs, ivory dice. A skin only: see games/_boards.js. Pictures:
// backgammon-up.webp (upright phone) and backgammon-land.webp (sideways, desk), both
// thirteen units wide inside a .36 frame.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, W=H+'#BGwrap ';
var seen='', shown=0;
function calm(){ try{ return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } }
// the dice tumble in from the right the moment they are thrown
function roll(ds){
  if(calm())return;
  for(var i=0;i<ds.length;i++){
    var e=ds[i], to=getComputedStyle(e).backgroundPosition; if(!e.animate)return;
    e.animate([{translate:(130+i*24)+'px '+(i?46:-50)+'px',rotate:(i?300:-340)+'deg',scale:'1.25'},{translate:'14px '+(i?-5:6)+'px',rotate:(i?20:-24)+'deg',scale:'1.06',offset:0.72},{translate:'0 0',rotate:'0deg',scale:'1'}],{duration:480+i*70,easing:'cubic-bezier(.2,.7,.4,1)'});
    e.animate([{backgroundPosition:'40% 0'},{backgroundPosition:'40% 0',offset:0.18},{backgroundPosition:'100% 0',offset:0.18},{backgroundPosition:'100% 0',offset:0.36},{backgroundPosition:'20% 0',offset:0.36},{backgroundPosition:'20% 0',offset:0.54},{backgroundPosition:to,offset:0.54},{backgroundPosition:to}],{duration:480+i*70});
  }
}
function dress(ag){
  var w=ag.querySelector('#BGwrap'), row=ag.querySelector('.gcr'), b, i, e; if(!w||!row)return; b=w.querySelector('.bg-board'); if(!b)return;
  // dice
  var ds=w.querySelectorAll('.bg-die'), key='';
  for(i=0;i<ds.length;i++){ e=ds[i]; if(!e.hasAttribute('data-bk'))e.setAttribute('data-bk',e.textContent.trim()); key+=e.getAttribute('data-bk'); }
  if(ds.length&&!shown)roll(ds);
  shown=ds.length;
  // how many are home, in plain words
  e=w.querySelectorAll('.bg-bo-lbl:not([data-bk])'); for(i=0;i<e.length;i++)e[i].setAttribute('data-bk',(/\d+\/15/.exec(e[i].textContent)||[''])[0]);
  // Undo and Hint live in the button row; while it is not your move they rest there, switched off
  var t=w.querySelector('.bg-tools'), old=row.querySelectorAll('.bk-tl'), nw=t?[].slice.call(t.children):null;
  if(nw){ for(i=0;i<old.length;i++)row.removeChild(old[i]); for(i=nw.length-1;i>=0;i--){ nw[i].classList.add('bk-tl'); row.insertBefore(nw[i],row.firstChild); } t.parentNode.removeChild(t); w.removeAttribute('data-off'); }
  else if(!old.length){ var nm=['\u21a9 UNDO','\ud83d\udca1 HINT']; for(i=1;i>=0;i--){ e=document.createElement('button'); e.className='gb bk-tl'; e.disabled=true; e.textContent=nm[i]; row.insertBefore(e,row.firstChild); } }
  else if(w.querySelector('.bg-sidebar:not([data-bk])'))for(i=0;i<old.length;i++)if(!old[i].disabled)old[i].disabled=true;
  e=w.querySelector('.bg-sidebar'); if(e&&!e.hasAttribute('data-bk')){
    e.setAttribute('data-bk','1');
    // entering from the bar and bearing off: plates on the felt, where the eye already is
    var bt=e.querySelectorAll('button'); if(bt.length){ var p=bt[0].parentNode; p.className='bk-act'; p.removeAttribute('style'); b.appendChild(p); }
  }
}
var die=''; for(var n=1;n<7;n++)die+=W+'.bg-die[data-bk="'+n+'"]{'+K.die(n)+'!important}';
function lay(q,h,tri){   // one of the two pictures: q wraps the rules, h = inside height in units, tri = length of a point
  var ih=h+0.72, half=h/2, c=W+'{--a:'+(13.72/ih).toFixed(4)+'}'+W+'.bg-board{background-image:url('+D+'backgammon-'+(h>13?'up':'land')+'.webp)!important}'
  +W+'.bg-inner{inset:'+(36/ih).toFixed(3)+'% 2.624%!important}'
  +W+'.point.top .pnum{top:'+(tri/half*100+0.6).toFixed(1)+'%!important}'+W+'.point.bot .pnum{bottom:'+(tri/half*100+0.6).toFixed(1)+'%!important}';
  return q?q+'{'+c+'}':c;
}
K.add('backgammon',{
  lock:{fill:true}, stage:'#BGwrap', dress:dress,
  reg:{ sound:'wood', lift:1, stag:60, items:K.pieces('#BGwrap .checker',function(e){ return e.classList.contains('human')?'human':'ai'; }) },
  css:H+'.bk-room{position:relative}'+H+'#fg-ag>.gu-bar{display:none!important}'
  +lay('',14.4,5.7)+lay('@media (orientation:landscape)',11.6,4.95)
  +H+'#BGwrap{--w:min(100cqw + 10px,(100cqh - 62px)*var(--a),700px);width:100%!important;max-width:none!important;height:auto!important;margin:0!important;display:flex!important;flex-direction:column!important;align-items:center;justify-content:center;gap:8px!important}'
  +W+'.bg-wrap{order:2;width:var(--w)!important;height:auto!important;margin:0 -5px;flex:none!important;filter:drop-shadow(5px 9px 9px rgba(0,0,0,.5))}'
  +W+'.bg-board{width:100%!important;max-width:none!important;height:auto!important;max-height:none!important;aspect-ratio:var(--a)!important;border:0!important;border-radius:5px!important;box-shadow:none!important;overflow:visible!important;background:none 0 0/100% 100% no-repeat}'
  +W+'.bg-half{overflow:visible!important}'+W+'.bg-sep{display:none}'
  +W+'.bg-quad{flex:6 1 0!important}'+W+'.bg-bar{flex:1 1 0!important;width:auto!important;min-width:0;border:0!important;background:none!important;box-shadow:none!important;gap:0!important}'
  +W+'.bg-bar>div:not(.checker){font:700 14px/18px TableSerif,Georgia,serif!important;color:#ffeccb!important;text-shadow:0 1px 2px #000;z-index:3}'
  +W+'.point{background:none!important;box-shadow:none!important}'+W+'.point .tri{display:none}'
  +W+'.point .checkers{width:100%;gap:0!important;padding:1.5px 0!important}'
  +W+'.checker{width:93%!important;height:auto!important;aspect-ratio:1;border:0!important;background:none!important;box-shadow:none!important;transition:none!important}'
  +W+'.checker::after{content:""!important;position:absolute!important;inset:-29.8%!important;transform:none!important;width:auto;height:auto;z-index:0}'
  +W+'.checker.human::after{'+K.disc('bgLight')+'}'+W+'.checker.ai::after{'+K.disc('bgDark')+'}'
  +W+'.checker.selected{transform:none!important;translate:0 -5px;scale:1.1;z-index:10}'+W+'.checker.selected::before{content:"";position:absolute;inset:-1.5px;border-radius:50%;z-index:1;box-shadow:0 0 0 2.5px #fff0bf,0 0 10px 3px rgba(255,190,60,.85)}'
  +W+'.checker-count{z-index:2;min-width:20px;height:20px;border-radius:10px;font:700 14px/20px TableSerif,Georgia,serif!important;text-align:center;color:#ffeccb!important;background:rgba(36,15,5,.86);text-shadow:none!important}'
  +W+'.point .pnum{font:600 12px/14px TableSerif,Georgia,serif!important;color:#e9dcb8!important;text-shadow:0 1px 1px rgba(0,0,0,.6);top:auto!important;bottom:auto!important}'
  // where a disc may go
  +W+'.point.valid-dest::before{content:"";position:absolute;left:4%;right:4%;top:0;bottom:21%;border-radius:0 0 40% 40%;background:linear-gradient(180deg,rgba(255,232,150,.10),rgba(255,226,130,.42));z-index:0}'+W+'.point.bot.valid-dest::before{top:21%;bottom:0;border-radius:40% 40% 0 0;background:linear-gradient(0deg,rgba(255,232,150,.10),rgba(255,226,130,.42))}'
  +W+'.point.valid-dest::after,'+W+'.bg-hint-dest{width:64%!important;height:auto!important;aspect-ratio:1;top:72%!important;border:0!important;background:radial-gradient(circle at 38% 32%,#e3fbc6,#74bd57 72%)!important;box-shadow:0 2px 4px rgba(0,0,0,.6)!important;animation:none!important}'
  +W+'.point.bot.valid-dest::after,'+W+'.point.bot .bg-hint-dest{top:28%!important}'
  +W+'.bg-hint-dest{background:radial-gradient(circle at 38% 32%,#fff3cc,#e2a93f 72%)!important}'
  +W+'.point.hint-src{box-shadow:none!important}'+W+'.point.hint-src .checker:last-child::before{content:"";position:absolute;inset:-1px;border-radius:50%;z-index:1;box-shadow:0 0 0 3px #ffd76a,0 0 8px 2px rgba(255,190,60,.8)}'
  // dice and the roll plate lie on the felt at your right hand
  +W+'.bg-dice{left:76.9%!important;gap:2px!important}'
  +W+'.bg-die{width:76px!important;height:76px!important;margin:0 -9px;border:0!important;border-radius:0!important;box-shadow:none!important;font-size:0!important;opacity:1!important}'+W+'.bg-die.used{filter:brightness(.55) saturate(.7);opacity:.62!important}'+die
  +W+'.bg-doubles{font:700 16px/26px TableSerif,Georgia,serif!important;letter-spacing:0!important;padding:0 8px!important;border-radius:13px!important;color:#2b1608!important;text-shadow:none!important;background:linear-gradient(180deg,#f1d694,#c0923f)!important;box-shadow:0 2px 4px rgba(0,0,0,.5);position:absolute;left:100%;top:50%;margin-left:-9px;translate:0 -50%}'
  +W+'.bg-roll-btn{min-width:128px!important;min-height:54px!important;font-size:0!important;display:flex;align-items:center;justify-content:center;gap:4px;padding:0 14px 0 6px!important;border-radius:13px!important;border:1px solid #7a5518!important;background:linear-gradient(180deg,#f0d08a,#c0923f)!important;box-shadow:inset 0 1px 0 rgba(255,246,216,.75),0 3px 0 #6d4a1a,0 8px 14px rgba(0,0,0,.5)!important}'
  +W+'.bg-roll-btn::before,'+W+'.bg-roll-btn::after{position:static!important;transform:none!important;opacity:1!important}'+W+'.bg-roll-btn::before{content:"";width:46px;height:46px;margin:-3px 5px -6px 0;flex:none;'+K.die(5)+'}'+W+'.bg-roll-btn::after{content:"Roll";font:700 21px TableSerif,Georgia,serif;letter-spacing:0;color:#2b1608}'
  +W+'.bg-roll-btn:active{transform:translateY(2px)}'
  +W+'.bk-act{position:absolute;left:23.1%;top:50%;translate:-50% -50%;width:42%;display:flex;gap:6px;justify-content:center;z-index:14}'
  +W+'.bk-act .gb{flex:1 1 0;max-width:150px;min-height:52px!important;padding:2px 4px!important;font:600 13px/1.15 TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#2b1608!important;border-radius:12px!important;border:1px solid #7a5518!important;background:linear-gradient(180deg,#f0d08a,#c0923f)!important;box-shadow:inset 0 1px 0 rgba(255,246,216,.75),0 3px 0 #6d4a1a,0 8px 14px rgba(0,0,0,.5)!important}'
  // the count: each side's own disc, its pips, its discs home
  +W+'.bg-sidebar{order:1;width:min(100%,400px)!important;max-height:none!important;overflow:visible!important;flex:none!important;display:grid!important;grid-template-columns:1fr 1fr;gap:0 10px!important;padding:0 4px;box-sizing:border-box;font-family:TableSerif,Georgia,serif}'
  +W+'.bg-pips,'+W+'.bg-bo{display:contents!important}'+W+'.bg-info{display:none!important}'
  +W+'.bg-pip-you,'+W+'.bg-pip-ai{font:600 0/28px TableSerif,Georgia,serif!important;color:#ffeccb!important;display:flex;align-items:center;gap:6px;letter-spacing:0!important;order:1;white-space:nowrap}@media (max-width:380px){'+W+'.bg-pip-you,'+W+'.bg-pip-ai{gap:4px}'+W+'.bg-pips strong{font-size:16px!important}}'
  +W+'.bg-pip-ai{flex-direction:row-reverse}'
  +W+'.bg-pip-you::before,'+W+'.bg-pip-ai::before{content:"";width:42px;height:42px;margin:-8px -7px}'+W+'.bg-pip-you::before{'+K.disc('bgLight')+'}'+W+'.bg-pip-ai::before{'+K.disc('bgDark')+'}'
  +W+'.bg-pip-you::after{content:"You";font-size:14px;color:#f3dcb4}'+W+'.bg-pip-ai::after{content:"Computer";font-size:14px;color:#f3dcb4}'
  +W+'.bg-pips strong{order:2;font:700 18px/28px TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#ffeccb}'+W+'.bg-pips strong::after{content:" pips";font-size:13px;font-weight:600;color:#f3dcb4}'
  +W+'.bg-bo-sec{order:2;gap:1px!important;height:22px;padding-left:2px}'+W+'.bg-bo-sec:last-child{flex-direction:row-reverse}'
  +W+'.bg-bo-lbl{font:600 0/20px TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#f3dcb4!important;margin:0 5px 0 0}'+W+'.bg-bo-sec:last-child .bg-bo-lbl{margin:0 0 0 5px}'+W+'.bg-bo-lbl::after{content:attr(data-bk) " home";font-size:13px}'
  // discs that are home stand on edge in the rail
  +W+'.bg-bo-pip{width:6px!important;height:19px!important;border-radius:2.5px!important;box-shadow:1px 2px 2px rgba(0,0,0,.55)}'+W+'.bg-bo-pip.human{background:linear-gradient(180deg,#fbe9c1,#d9b071 60%,#a87b42)!important}'+W+'.bg-bo-pip.ai{background:linear-gradient(180deg,#9a4a3c,#5a241c 60%,#34120e)!important}'
  // the last page
  +'html.cd-lamp #BG-over{background:radial-gradient(ellipse at 45% 32%,rgba(60,28,10,.72),rgba(14,6,2,.92) 78%)!important;font-family:TableSerif,Georgia,serif!important}'
  +'html.cd-lamp #BG-over>div:first-child{font-size:0!important;width:130px;height:120px;background:url('+D+'trophy.webp) 50% 50%/contain no-repeat}html.cd-lamp #BG-over>div:first-child:has(+div[style*="199, 138"]),html.cd-lamp #BG-over>div:first-child:has(+div[style*="c78a50"]){display:none}'
  +'html.cd-lamp #BG-over>div{font-family:inherit!important;color:#f3dcb4!important;text-align:center;font-size:15px!important}html.cd-lamp #BG-over>div:nth-child(2){color:#ffd98a!important;font-size:25px!important;letter-spacing:.02em!important}'
  +'html.cd-lamp #BG-over>button{font-family:inherit!important;color:#ffeccb!important;font-size:16px!important;border:1px solid #b98a3e!important;border-radius:12px!important;background:linear-gradient(180deg,#6d4326,#432512)!important;box-shadow:inset 0 1px 0 rgba(255,226,170,.28),0 3px 7px rgba(0,0,0,.5)!important;min-width:200px;min-height:48px!important}'
  // a phone on its side: the counts stand at the left, the case takes the height
  +'@media (orientation:landscape) and (max-height:520px){'+H+'#BGwrap{--w:min(100cqw - 316px,100cqh*var(--a),700px)}'
  +W+'.bg-sidebar{position:absolute!important;left:8px;top:58px;width:184px!important;display:flex!important;flex-direction:column;gap:2px!important;padding:0}'+W+'.bg-pip-ai{order:3;flex-direction:row;margin-top:10px}'+W+'.bg-bo-sec:last-child{order:4;flex-direction:row}'+W+'.bg-bo-sec{flex-wrap:wrap;height:auto!important}'+W+'.bg-bo-lbl,'+W+'.bg-bo-sec:last-child .bg-bo-lbl{flex:0 0 100%;margin:0}'
  +W+'.bg-pip-ai strong{margin-left:0}'+H+'#fg-ag>.gm{top:14px!important}'+W+'.bg-wrap{margin:0 0 0 58px}'+W+'.bg-dice{left:calc(100% + 66px)!important}'+W+'.bg-doubles{left:50%;top:100%;margin:0;translate:-50% 2px}'+W+'.bk-act{left:calc(100% + 66px);top:80%;width:112px;flex-direction:column}'+W+'.bk-act .gb{flex:none}'+W+'.bg-die{width:64px!important;height:64px!important;margin:0 -8px}'+W+'.bg-roll-btn{min-height:48px!important;min-width:104px!important}'+W+'.bk-act .gb{min-height:46px!important}}'
});
})();
