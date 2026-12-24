// Lights Out on the game table: brass-rimmed glass lamps let into a walnut board. A skin only: see games/_boards.js.
// Two pictures of the same board, all lamps out and all lamps burning (assets/table-kit/lights-*.webp):
// a lit lamp shows its own round piece of the second one, with the light it throws on the wood fading outward.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, G=H+'#Lg ';
// board = 5.7 units wide, the first lamp's square starts .35 in
function win(u){ return 'background-size:'+(570/u).toFixed(2)+'% '+(570/u).toFixed(2)+'%;background-position:calc((var(--c) + '+(0.35-(u-1)/2).toFixed(3)+')*'+(100/(5.7-u)).toFixed(4)+'%) calc((var(--r) + '+(0.35-(u-1)/2).toFixed(3)+')*'+(100/(5.7-u)).toFixed(4)+'%);'; }
function mask(m){ return '-webkit-mask-image:'+m+';mask-image:'+m+';'; }
var WORD={'#':'Puzzle ',' · 👆':' · Moves ',' · ✅':' · Solved '};
K.add('lights',{
  lock:{fill:true}, stage:'#Lg',
  dress:function(ag){
    var g=ag.querySelector('#Lg'); if(!g)return; g.parentNode.classList.add('lo-bd');
    var l=ag.querySelector('.gu-left'), i, t; if(l)for(i=0;i<l.childNodes.length;i++){ t=l.childNodes[i]; if(t.nodeType===3&&WORD[t.nodeValue])t.nodeValue=WORD[t.nodeValue]; }
    var m=ag.querySelector('#_gm'); if(m&&/🌿/.test(m.textContent))m.textContent=m.textContent.replace(/🌿\s*/,'');
  },
  reg:{ sound:'stone' },
  css:H+'.lo-bd{--w:min(100cqw,100cqh,680px);flex:none;width:var(--w)!important;height:var(--w);margin:0!important;border-radius:5px;background:url('+D+'lights-off.webp) 0 0/100% 100%;box-shadow:9px 14px 22px rgba(0,0,0,.55),2px 3px 5px rgba(0,0,0,.5)}'
  +H+'.lo-bd>img,'+H+'.lo-bd>div:not(#Lg){display:none!important}'
  +H+'#Lg{position:absolute!important;inset:6.14%!important;padding:0!important;gap:0!important;width:auto!important;max-width:none!important;border:0!important;background:none!important;box-shadow:none!important;border-radius:0!important;display:grid;grid-template-rows:repeat(5,1fr);overflow:visible!important}'
  +G+'.lc{position:relative;aspect-ratio:auto!important;background:none!important;border:0!important;box-shadow:none!important;filter:none!important;animation:none!important;transition:none!important;transform:none!important;min-width:0;min-height:0;overflow:visible!important}'
  +G+'.lc::after{content:"";position:absolute;inset:0;z-index:2;background:url('+D+'lights-off.webp) no-repeat;'+win(1)+mask('radial-gradient(circle closest-side,#000 90%,rgba(0,0,0,0) 97%)')+'}'
  +G+'.lon::after{background-image:url('+D+'lights-on.webp)}'
  +G+'.lon::before,'+G+'.l-off::before{content:"";position:absolute;z-index:1;pointer-events:none;inset:-120%;background:url('+D+'lights-on.webp) no-repeat;'+win(3.4)+mask('radial-gradient(circle closest-side,#000 27%,rgba(0,0,0,.92) 34%,rgba(0,0,0,.52) 52%,rgba(0,0,0,.20) 74%,rgba(0,0,0,0) 100%)')+'}'
  +G+'.l-on::before,'+G+'.l-on::after{animation:loOn .3s ease-out both!important}'+G+'.l-off::before{animation:loOff .34s ease-in both!important}'
  +'@keyframes loOn{from{opacity:0}60%{opacity:1}}@keyframes loOff{to{opacity:0}}'
  +G+'.ltap::after{scale:.95}'+G+'.lc:active::after{filter:brightness(1.12)}'
  +'@media (prefers-reduced-motion:reduce){'+G+'.lc::before,'+G+'.lc::after{animation:none!important}'+G+'.l-off::before{display:none}}'
  +'@media (orientation:landscape) and (max-height:520px){html.cd-lamp.shell-locked-fill #fg-ag>.gu-bar{height:auto!important;display:block!important;width:120px}html.cd-lamp.shell-locked-fill #fg-ag>#_gm{top:108px;height:auto!important}}'
  +H+'#L-over .ge-card{text-align:center}'+H+'#L-over{background:radial-gradient(ellipse at 45% 32%,rgba(30,14,5,.40) 0%,rgba(14,6,2,.80) 78%)!important}'
});
})();
