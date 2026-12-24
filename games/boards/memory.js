// Memory on the game table: the house cards, face down, that turn over to cream
// cards carrying the game's own flowers (memory-faces.webp: the same pictures, cut out).
// A skin only: see games/_boards.js.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D;
// the most cards the room can hold at the largest size: the count of columns is the
// table's to choose, the cards and their order are the game's
function fit(g){
  var r=g.parentNode, n=g.children.length; if(!r||!n)return; var W=r.clientWidth, h=r.clientHeight, best=0, bc=4, c; if(!W||!h)return;
  for(c=2;c<=n/2;c++){ if(n%c)continue; var rows=n/c, w=Math.min((W-(c-1)*9)/c,(h-(rows-1)*9)/rows*0.714); if(w>best+0.5){ best=w; bc=c; } }
  best=Math.min(Math.floor(best),132); var v='--c:'+bc+';--cw:'+best+'px';
  if(g._bk!==v){ g._bk=v; g.style.setProperty('--c',bc); g.style.setProperty('--cw',best+'px'); g.classList.toggle('bk-nm',best>=78); }
}
K.add('memory',{
  lock:{fill:true}, stage:'#Mg',
  dress:function(ag){
    var g=ag.querySelector('#Mg'), e=ag.querySelectorAll('.mf:not([data-bk])'), i, m, im;
    for(i=0;i<e.length;i++){ im=e[i].querySelector('img'); m=im&&/\/(\d\d)-/.exec(im.getAttribute('src')); if(!m)continue; var k=+m[1]-1; e[i].setAttribute('data-bk',im.alt); e[i].style.setProperty('--fx',(k%6*20)+'%'); e[i].style.setProperty('--fy',((k/6|0)*50)+'%'); }
    if(g)fit(g);
    var t=document.getElementById('_gm'), s=t&&t.textContent.replace(/^[^\w+]+/,''); if(t&&s!==t.textContent)t.textContent=s;
  },
  reg:{sound:'card'},
  css:H+'#Mg{flex:none;width:auto!important;padding:0!important;gap:9px!important;grid-template-columns:repeat(var(--c,4),var(--cw,84px))!important;justify-content:center;align-content:center;animation:none!important}'
  +H+'.mw{aspect-ratio:240/336;perspective:700px;min-height:0!important;transition:translate .2s}'
  +H+'.mi{transition:transform .46s cubic-bezier(.45,.05,.3,1)!important;animation:none!important}'
  +H+'.mi:not(.fl){box-shadow:none}'
  +H+'.mw:has(.fl:not(.mt)){translate:0 -5px}'
  +H+'.mx{border-radius:7%/5%!important;border:0!important;box-shadow:2px 4px 7px rgba(0,0,0,.5),0 0 0 .5px rgba(40,18,4,.5)!important;overflow:hidden}'
  +H+'.mf.mx{box-shadow:-2px 4px 7px rgba(0,0,0,.5),0 0 0 .5px rgba(40,18,4,.5)!important}'
  +H+'.mb{background:url('+D+'back-red.webp) 0 0/100% 100% no-repeat!important}'
  +H+'.mf{background:#fbf2dc url('+D+'felt.webp) 0 0/128px!important;background-blend-mode:soft-light!important;transition:none!important}'
  +H+'.mf>div{display:block!important}'+H+'.mf img{display:none}'
  +H+'.mf::before{content:"";position:absolute;left:5%;right:5%;top:50%;translate:0 -50%;aspect-ratio:1;background:url('+D+'memory-faces.webp) var(--fx,0) var(--fy,0)/600% 300% no-repeat}'
  +H+'.mf::after{content:"";position:absolute;inset:5% 6.5%;border:1px solid rgba(150,96,34,.55);border-radius:4%/3%;box-shadow:inset 0 0 0 2px #fbf2dc,inset 0 0 0 2.6px rgba(150,96,34,.3)}'
  +H+'.bk-nm .mf::before{top:44%}'
  +H+'.bk-nm .mf::after{content:attr(data-bk);display:flex;align-items:flex-end;justify-content:center;text-align:center;padding:0 2px 5%;font:600 12px/1.02 TableSerif,Georgia,serif;letter-spacing:-.01em;color:#4a2a12}'
  // a found pair keeps its cards face up with a brass edge; a wrong one shows red before it turns back
  +H+'.mi.mt .mf{box-shadow:0 1px 3px rgba(0,0,0,.45),0 0 0 2.5px #d9a94f!important;background-color:#f1e3bf!important}'
  +'@media (orientation:landscape) and (max-height:520px){'+H+'#fg-ag>.gu-bar{position:static!important;width:auto;height:34px!important;padding:6px 8px 0!important;white-space:nowrap!important}'+H+'#fg-ag>.gm{left:auto!important;right:156px;top:6px!important;width:auto!important}}'
  +H+'.mi.wr .mf{box-shadow:-2px 4px 7px rgba(0,0,0,.5),0 0 0 3px #b5392b!important}'
});
})();
