// Go puzzles on the game table: a thick pale wood board, slate and shell stones.
// A skin only: see games/_boards.js. games/livingstones.js draws the position as
// <svg class="ls-bd"> when this skin is on; the picture is go-board.webp.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, P=H+'#LSpan', was=null, gen='';
function calm(){ try{ return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } }
// a new stone is set down, a captured one is lifted off
function dress(ag){
  var s=ag.querySelector('.ls-bd'), t=ag.querySelector('#_gm'), up;
  // the puzzle's name is written in capitals; its messages are not
  if(t){ up=/^[^a-z]{4,}$/.test(t.textContent); if(t.classList.contains('ls-up')!==up)t.classList.toggle('ls-up',up); }
  if(!s)return;
  up=Math.max(0,Math.round(s.parentNode.firstElementChild.getBoundingClientRect().top-s.parentNode.getBoundingClientRect().top-2))+'px'; if(ag.style.getPropertyValue('--ls-dn')!==up)ag.style.setProperty('--ls-dn',up);
  if(s._bk)return; s._bk=1;
  var g=s.querySelectorAll('.ls-st'), now={}, i, k, e, n=0, id=s.getAttribute('data-g')+'|'+s.getAttribute('viewBox');
  for(i=0;i<g.length;i++)now[g[i].getAttribute('data-p')]=g[i];
  if(was&&gen===id&&!calm()&&s.animate){
    for(k in now)if(!was[k]&&now[k].animate)now[k].animate([{translate:'0 -26px',scale:'1.3',opacity:0},{opacity:1,offset:0.4},{translate:'0 0',scale:'1',opacity:1}],{duration:210,easing:'cubic-bezier(.4,0,.7,1)'});
    for(k in was)if(!now[k]){
      e=was[k].cloneNode(true); e.setAttribute('class','ls-gh'); s.appendChild(e); n++;
      (function(e,d){ e.animate([{translate:'0 0',scale:'1',opacity:1},{translate:'0 -22px',scale:'1.14',opacity:1,offset:0.45},{translate:'26px -70px',scale:'1.05',opacity:0}],{duration:460,delay:d,easing:'ease-in',fill:'both'}); setTimeout(function(){ if(e.parentNode)e.parentNode.removeChild(e); },d+470); })(e,170+n*45);
    }
  }
  was=now; gen=id;
}
var V=':has(>.ls-bd)', M=':not(:has(>.ls-bd))', BT='font:600 14px/1.15 TableSerif,Georgia,serif!important;letter-spacing:0!important;text-transform:none!important;color:#ffeccb!important;background:linear-gradient(180deg,#6d4326,#54301a 48%,#432512)!important;border:1px solid #b98a3e!important;border-radius:11px!important;text-shadow:0 1px 1px rgba(0,0,0,.6);box-shadow:inset 0 1px 0 rgba(255,226,170,.28),0 2px 5px rgba(0,0,0,.45)!important';
K.add('livingstones',{
  lock:{fill:true}, stage:'#LSpan', dress:dress,
  reg:{ sound:'stone', items:function(){ return []; } },
  css:H+'#fg-ag>.gu-bar{display:none!important}'+H+'#fg-ag>.gm{font-size:18px!important;color:#ffd98a!important}@media (orientation:portrait),(min-height:521px){'+H+'#fg-ag>.gm{translate:0 var(--ls-dn,0px)!important}}'+H+'#fg-ag:not(:has(.ls-bd))>.gm{display:none}html.cd-lamp.shell-locked-fill #fg-ag #_gm{font-size:18px!important;height:26px;line-height:26px;text-transform:none}html.cd-lamp #fg-ag #_gm.ls-up{text-transform:lowercase}html.cd-lamp #fg-ag #_gm.ls-up::first-letter{text-transform:uppercase}'
  +P+'{width:100%;height:100%;max-width:none!important;margin:0!important;padding:0!important;box-sizing:border-box;font-family:TableSerif,Georgia,serif!important}'
  +P+'>*{animation:none!important}'
  +P+' .gb{'+BT+'}'+P+' .gb:active{transform:translateY(1px) scale(.985)}'+P+' .gb:disabled{opacity:.55}'
  // a board is showing: words, board, buttons, one screen
  +P+V+'{display:flex!important;flex-direction:column;align-items:center}'
  +P+V+'>div{flex:none;font-family:TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#ffeccb!important;font-size:15px!important;line-height:1.25;margin:0!important;text-shadow:0 1px 2px rgba(0,0,0,.75)}'
  +P+V+'>div:first-child{margin-top:auto!important;font-size:13.5px!important;color:#f3dcb4!important}'+P+':has(>.ls-bd:nth-child(4))>div:first-child{text-transform:lowercase}'+P+':has(>.ls-bd:nth-child(4))>div:first-child::first-letter{text-transform:uppercase}'
  +P+V+'>div:nth-child(3){color:#f3dcb4!important;font-size:14.5px!important}'
  +P+V+'>div span{color:#ffd98a!important}'
  +P+'>.ls-bd{flex:0 1 auto;min-height:0;width:100%;height:auto;max-width:640px;margin:6px 0 8px;overflow:visible;touch-action:manipulation;filter:drop-shadow(5px 9px 8px rgba(0,0,0,.55))!important}'
  +P+' .ls-bd text{font-family:TableSerif,Georgia,serif;font-weight:600;fill:#5a3714;text-anchor:middle}'
  +P+' .ls-st,'+P+' .ls-gh{transform-box:fill-box;transform-origin:50% 50%;pointer-events:none}'
  +P+' .ls-bd rect:active{fill:rgba(120,60,10,.22)}'
  // the row of beads: one for each puzzle, brass when it is solved
  +P+V+'>.ls-bd+div:not(:has(button))>div{width:13px!important;height:13px!important;margin:0 3.5px!important;box-sizing:border-box;border:1px solid rgba(226,180,92,.65)!important;background:rgba(18,8,2,.55);box-shadow:inset 0 1px 3px rgba(0,0,0,.7)!important}'
  +P+V+'>.ls-bd+div>div[style*="background:#7ab356"]{background:radial-gradient(circle at 36% 30%,#fff0b8,#e2ab44 55%,#9a6a1f)!important;box-shadow:0 1px 2px rgba(0,0,0,.6)!important}'
  +P+V+'>.ls-bd+div>div[style*="border-color:#c8a84b"]{outline:2px solid #ffeccb;outline-offset:1.5px}'
  +P+V+'>div:last-child{display:flex!important;gap:6px!important;width:100%;max-width:460px;margin:auto auto 2px!important;padding-top:7px;flex-wrap:nowrap!important}'+P+V+'>div:last-child .gb{flex:1 1 0;min-width:0;min-height:48px!important;padding:0 4px!important}'
  // the chooser and the rules: a long page, so this one scrolls inside its own frame
  +P+M+'{overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y!important;overscroll-behavior:contain;padding:4px 4px 26px!important;-webkit-mask-image:linear-gradient(#000 calc(100% - 26px),transparent);mask-image:linear-gradient(#000 calc(100% - 26px),transparent)}'
  +P+M+'>div{font-family:TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#f3dcb4!important;opacity:1!important;font-size:14px!important;font-style:normal!important;text-shadow:0 1px 2px rgba(0,0,0,.75)}'
  +P+M+'>div[style*="0.78rem"]{font-size:17px!important;color:#ffd98a!important;text-transform:lowercase;margin-top:16px!important}'+P+M+'>div[style*="0.78rem"]::first-letter{text-transform:uppercase}'
  +P+M+'>div[style*="1.1rem"]{font-size:23px!important;color:#ffeccb!important;text-transform:capitalize}'
  +P+M+'>.gb{width:min(100%,330px)!important;min-height:52px!important;padding:8px 12px!important;font-size:16px!important}'+P+M+'>.gb>div{font:500 13.5px/1.25 TableSerif,Georgia,serif!important;color:#f3dcb4;opacity:1!important}'
  +P+M+'>div[style*="text-align:left"]{max-width:360px!important;padding:18px 20px;border-radius:14px;color:#3a2616!important;font-size:15.5px!important;line-height:1.45!important;text-shadow:none;background:#fbf4e2 url('+D+'felt.webp) 0 0/128px 128px!important;background-blend-mode:soft-light!important;box-shadow:0 0 0 1px #8f6a2a,0 0 0 4px #fbf4e2,0 0 0 5px #b98a3e,0 12px 26px rgba(0,0,0,.55)}'
  +P+M+'>div[style*="text-align:left"] *{font-family:inherit!important;color:inherit!important;font-size:inherit!important;letter-spacing:0!important}'+P+M+'>div[style*="text-align:left"] b,'+P+M+'>div[style*="text-align:left"]>div{color:#8a3d14!important}'
  +'@media (orientation:landscape) and (max-height:520px){'+P+V+'{display:grid!important;grid-template-columns:160px minmax(0,1fr) 98px;grid-template-rows:64px auto auto auto 1fr;column-gap:12px;justify-items:start;align-items:start;text-align:left!important}'
  +P+':has(>.ls-bd:nth-child(3)){grid-template-rows:94px auto auto auto 1fr!important}'+P+V+'>div{grid-column:1;margin:0 0 9px 8px!important}'+P+V+'>div:first-child{align-self:end;margin-top:0!important}'
  +P+'>.ls-bd{grid-column:2;grid-row:1/6;height:100%;margin:0;justify-self:center}'+P+V+'>div:last-child{grid-column:3;grid-row:1/6;flex-direction:column;margin:0!important;padding:0;align-self:start}'+P+V+'>div:last-child .gb{flex:0 0 48px;width:100%}'
  +H+'#fg-ag>.gm{top:10px!important;width:156px}html.cd-lamp.shell-locked-fill #fg-ag #_gm{font-size:16px!important;line-height:19px;height:auto!important}}'
});
})();
