// Minesweeper on the game table: honey-wood lids on a cream floor. A skin only: see games/_boards.js.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, HL='html.cd-lamp.shell-locked-fill #fg-ag ', D=K.D, N=H+'#Ng ', L=D+'mines-lid.webp', B=D+'mines-bits.webp';
var INK=['','#1a56a8','#1f7030','#c01f17','#5a2590','#8a430c','#0c6a76','#241408','#5d554b'];
function lid(i,over){ return '{background:'+(over||'')+'url('+L+') '+(i*100/3).toFixed(2)+'% 0/400% 100% no-repeat #4d2d15!important}'; }
function svg(b){ return "url(\"data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'>"+b+"</svg>").replace(/'/g,'%27')+"\")"; }
var CLOCK=svg("<circle cx='12' cy='13' r='9' fill='#f6e6c2' stroke='#d9a94f' stroke-width='2.4'/><path d='M12 7.6V13l3.6 2.4' stroke='#432512' stroke-width='2' fill='none' stroke-linecap='round'/>");
var FLAME=svg("<path d='M12 1.6c1 4.4 6.8 6.6 6.8 12.8A6.8 6.8 0 0 1 12 21.6a6.8 6.8 0 0 1-6.8-7.2c0-3 1.700-4.800 2.900-6.400.300 1.800 1 2.600 1.900 3C9.700 7.400 10.200 4 12 1.600z' fill='#e8752a'/><path d='M12 11.400c.600 2.200 3 3 3 5.800a3 3 0 0 1-6 0c0-2.300 2.300-3.400 3-5.800z' fill='#ffd76a'/>");
var DAY=svg("<rect x='3' y='5' width='18' height='16' rx='2.500' fill='#f6e6c2'/><path d='M3 7.500A2.500 2.500 0 0 1 5.500 5h13A2.500 2.500 0 0 1 21 7.500V10H3z' fill='#b3271e'/><path d='M8 3v4M16 3v4' stroke='#e2b45c' stroke-width='2' stroke-linecap='round'/><path d='M8 14h3v3H8z' fill='#432512'/>");
var AGAIN=svg("<path d='M19 12a7 7 0 1 1-2.200-5.100' fill='none' stroke='#ffe2a6' stroke-width='2.600' stroke-linecap='round'/><path d='M19.500 2.800v5.400h-5.400z' fill='#ffe2a6'/>");
var css='', i;
for(i=1;i<9;i++)css+=N+'.nr.x'+i+'{color:'+INK[i]+'}';
function lids(cls,over){ return N+cls+lid(0,over)+N+cls+':nth-child(3n+1)'+lid(1,over)+N+cls+':nth-child(5n+2)'+lid(2,over)+N+cls+':nth-child(7n+3)'+lid(3,over); }
var PLATE='background:linear-gradient(180deg,#6d4326 0%,#54301a 48%,#432512 100%)!important;border:1px solid #b98a3e!important;color:#ffeccb!important;box-shadow:inset 0 1px 0 rgba(255,226,170,.28),inset 0 -2px 3px rgba(0,0,0,.28),0 2px 5px rgba(0,0,0,.45)!important;text-shadow:0 1px 1px rgba(0,0,0,.6)';
var LIT='background:linear-gradient(180deg,#f0d08a,#c0923f)!important;color:#2b1608!important;text-shadow:0 1px 0 rgba(255,240,200,.5)!important';
// the game's one line of words stands clear of the frame
var G=HL+'#_gm{height:30px!important;line-height:22px!important;padding-bottom:8px!important;overflow:visible!important}';
K.add('mines',{
  lock:{fill:true}, stage:'#Ng',
  dress:function(ag){
    var g=ag.querySelector('#Ng'), m=ag.querySelector('#_gm'), rm=ag.querySelector('.bk-room'); if(!g)return;
    if(m&&rm&&m.nextSibling!==rm)ag.insertBefore(m,rm);
    if(m&&m.firstChild&&/🦠|🌿|🔥/.test(m.textContent)){ var t=m.textContent.replace(/(🦠|🌿)\s*/g,'').replace(/\s*🔥(\d+)/,'  ·  streak $1'); if(t!==m.textContent)m.textContent=t; }
    var n=Math.round(Math.sqrt(g.querySelectorAll('.nc').length)); if(n&&g.getAttribute('data-n')!==String(n)){ g.setAttribute('data-n',n); g.style.setProperty('--n',n); }
  },
  reg:{ sound:'wood' },
  css:css+G
  +H+'#Ng{--w:min(100cqw,100cqh,680px);--f:calc(var(--w)*.05);--c:calc((var(--w) - 2*var(--f))/var(--n,8));position:relative;flex:none;width:var(--w)!important;height:var(--w)!important;max-width:none;box-sizing:border-box;padding:0!important;gap:0!important;border:var(--f) solid #54301a!important;border-image:url('+D+'frame.webp) 51 fill/var(--f) stretch!important;border-radius:4px!important;'
  +'background:#f1dfb9 url('+D+'felt.webp) 0 0/128px 128px padding-box!important;background-blend-mode:soft-light!important;box-shadow:9px 14px 22px rgba(0,0,0,.55),2px 3px 5px rgba(0,0,0,.5)!important;overflow:visible!important}'
  // the frame stands above the floor and throws its shadow on it
  +H+'#Ng::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:3;box-shadow:inset 3px 4px 7px rgba(40,18,4,.55)}'
  +N+'.nc{position:relative;aspect-ratio:auto!important;border:0!important;border-radius:0!important;min-width:0;min-height:0;transition:none!important;font:700 calc(var(--c)*.74)/1 TableSerif,Georgia,serif!important;box-shadow:none!important}'
  +N+'.nr{background:none!important;animation:none;box-shadow:inset -1px -1px 0 rgba(120,80,40,.30)!important;text-shadow:0 1px 0 rgba(255,250,232,.8)!important;padding-bottom:calc(var(--c)*.04)}'
  +N+'.nh,'+N+'.nf{z-index:1;filter:none}'
  +N+'.nh::before,'+N+'.nf::before{content:"";position:absolute;inset:8% 4% 2% 8%;z-index:-1;border-radius:18%;box-shadow:calc(var(--c)*.06) calc(var(--c)*.09) calc(var(--c)*.12) rgba(50,22,4,.62)}'
  +lids('.nh')+lids('.nf')
  +N+'.nf{animation:none!important}'+N+'.nf::after{content:"";position:absolute;left:4%;top:-14%;width:108%;height:108%;background:url('+B+') 0 0/200% 100% no-repeat;animation:mnPlant .24s cubic-bezier(.3,.9,.4,1) both}'
  +H+'#Ng[data-n="16"] .nf::after,'+H+'#Ng[data-n="12"] .nf::after{left:-6%;top:-34%;width:138%;height:138%}'
  +'@keyframes mnPlant{from{transform:translateY(-34%);opacity:0}}'
  // a flag that stood on a clean square: struck through when the board is shown
  +N+'.mn-wrong::after{opacity:.55;animation:none!important}'
  +N+'.mn-wrong>i{position:absolute;inset:6%;z-index:4;pointer-events:none;background:linear-gradient(45deg,transparent 44%,#8f1c12 44% 56%,transparent 56%),linear-gradient(-45deg,transparent 44%,#8f1c12 44% 56%,transparent 56%)}'
  +N+'.nb{z-index:1;animation:none!important;background:rgba(150,92,44,.24)!important;box-shadow:inset -1px -1px 0 rgba(120,80,40,.30)!important}'
  +N+'.nb::after{content:"";position:absolute;inset:-9% -11% -13% -9%;background:url('+B+') 100% 0/200% 100% no-repeat}'
  +N+'.mn-hit{background:radial-gradient(circle at 50% 50%,#ffb13d 0,#e2441f 48%,#b3231a 100%)!important}'
  +N+'.nh:active{filter:brightness(1.1);transform:translateY(1px) scale(.97)!important}'
  +'@media (prefers-reduced-motion:reduce){'+N+'.nf::after,'+N+'.mn-pop{animation:none!important}}'
  // the count, the clock and the streak
  +H+'.mn-stats{padding:3px 14px!important;gap:18px!important;border-radius:14px;background:rgba(18,8,2,.50);box-shadow:inset 0 0 0 1px rgba(240,204,124,.28);flex-wrap:nowrap!important}'
  +H+'.mn-stats span{font-size:0!important;display:inline-flex;align-items:center;gap:6px}'+H+'.mn-stats b{font:600 16px/22px TableSerif,Georgia,serif!important;color:#ffe2a6!important;font-variant-numeric:tabular-nums!important}'
  +H+'.mn-stats span::before{content:"";width:18px;height:18px;background:'+CLOCK+' 50%/contain no-repeat}'+H+'.mn-stats span:first-child::before{width:24px;height:24px;margin:-1px -2px;background:url('+B+') 100% 0/200% 100% no-repeat}'+H+'.mn-stats span:last-child::before{background-image:'+FLAME+'}'
  // the plates
  +HL+'.gcr{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:7px!important;align-items:stretch!important}'+H+'.mn-row{display:contents!important}'
  +H+'.mn-btn{order:1;min-width:0!important;min-height:48px!important;height:48px;padding:0 6px!important;flex-direction:row!important;gap:7px!important;border-radius:11px!important;'+PLATE+'}'
  +H+'.mn-btn .lb{font:600 13px TableSerif,Georgia,serif!important;letter-spacing:.02em!important;opacity:1!important;white-space:nowrap;text-transform:lowercase}'+H+'.mn-btn .lb::first-letter{text-transform:uppercase}'
  +H+'.mn-btn .ic{font-size:0!important;width:21px;height:21px;flex:none;background:'+AGAIN+' 50%/contain no-repeat}'+H+'.mn-row:first-child .mn-btn:first-child .ic{width:34px;height:34px;margin:-6px -4px -4px -4px;background:url('+B+') 0 0/200% 100% no-repeat}'+H+'.mn-row:last-child .mn-btn .ic{background-image:'+DAY+'}'
  +H+'.mn-btn.on{'+LIT+'}'
  +H+'.mn-seg{order:2;grid-column:1/-1;display:flex!important;border-radius:11px!important;'+PLATE+'}'
  +H+'.mn-seg .mn-sb{flex:1;min-width:0!important;min-height:46px!important;padding:0!important;background:none!important;color:#f3dcb4!important;font:600 14px TableSerif,Georgia,serif!important}'+H+'.mn-seg .mn-sb+.mn-sb{border-left:1px solid rgba(185,138,62,.55)!important}'
  +H+'.mn-seg .mn-sb.on{'+LIT+';box-shadow:inset 0 2px 4px rgba(90,50,10,.45)}'
  +'@media (orientation:landscape) and (max-height:520px){'+HL+'.gcr{grid-template-columns:1fr!important}'+H+'.mn-seg{flex-direction:column}'+H+'.mn-seg .mn-sb{flex:0 0 42px;min-height:42px!important}'+H+'.mn-seg .mn-sb+.mn-sb{border-left:0!important;border-top:1px solid rgba(185,138,62,.55)!important}'+H+'.mn-btn{height:46px;min-height:44px!important}'+H+'.mn-stats{flex-direction:column;align-items:flex-start!important;padding:8px 14px!important;gap:6px!important}'+H+'#fg-ag>.bk-notes{top:14px}'+H+'#fg-ag>.gm{top:120px!important}}'
});
})();
