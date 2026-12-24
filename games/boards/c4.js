// Four in a Row on the game table: a green lacquered grid on a walnut foot, lacquer
// discs hanging behind it. A skin only: see games/_boards.js. games/c4.js draws each
// disc as <i class="c4d" data-k="0..7"> when this skin is on. Pictures: c4-front.webp
// (8.5 x 7.65 units, holes cut out, the first cell starts .75 in and .425 down),
// c4-discs.webp (eight discs: each choice's own disc, then the computer's).
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, G=H+'#C4g', k, d='';
for(k=0;k<8;k++)d+=H+'.c4d[data-k="'+k+'"]{background-position:'+(k*100/7).toFixed(3)+'% 0}';
K.add('c4',{
  lock:{fill:true}, stage:'#C4g', move:['#C4undo','#C4hint'],
  dress:function(ag){
    var r=ag.querySelector('.bk-room'), a, i; if(!r)return;
    a=['C4picker','C4ob']; for(i=0;i<2;i++){ var e=document.getElementById(a[i]); if(e&&e.parentNode!==r)r.appendChild(e); }
  },
  reg:{ sound:'wood', items:function(){ return []; } },
  css:H+'.c4-stats{padding:0!important;font-size:12.5px!important}'
  +H+'.bk-room{position:relative}'+'@media (orientation:portrait),(min-height:521px){'+H+'#fg-ag .gcr{display:grid!important;grid-template-columns:1fr 1fr 1fr 1.3fr}}'
  +G+'{--w:min(100cqw + 28px,(100cqh - 78px)*1.1111,760px);position:relative;isolation:isolate;flex:none;box-sizing:border-box;width:var(--w)!important;height:calc(var(--w)*.9);margin:-4px -14px 0!important;gap:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:none!important;padding:calc(var(--w)*.05) calc(var(--w)*.08824) calc(var(--w)*.1441)!important}'
  +G+'::after{content:"";position:absolute;inset:0;z-index:5;pointer-events:none;background:url('+D+'c4-front.webp) 0 0/100% 100% no-repeat}'
  // the back of each hole: the table in shade
  +G+'>div{aspect-ratio:auto!important;min-width:0;min-height:0;border-radius:0!important;overflow:visible!important;background:radial-gradient(circle at 56% 60%,rgba(20,9,3,.40) 0 30%,rgba(14,6,2,.72) 58%,rgba(14,6,2,0) 64%)!important;box-shadow:none!important;transition:none!important;z-index:auto!important;transform:none!important}'
  +G+'>.c4-dropping,'+G+'>.c4-winline{animation:none!important}'
  +H+'.c4d{display:block;background:url('+D+'c4-discs.webp) 0 0/800% 100% no-repeat}'+d
  +G+' .c4d{position:absolute;inset:3.5%;z-index:1}'
  +'@keyframes bkC4{0%{translate:0 calc(var(--r)*-108%);animation-timing-function:cubic-bezier(.5,0,.9,.6)}58%{translate:0 0;animation-timing-function:cubic-bezier(.2,.6,.5,1)}72%{translate:0 -11%;animation-timing-function:cubic-bezier(.5,0,.8,.5)}86%{translate:0 0;animation-timing-function:ease-out}93%{translate:0 -3%}100%{translate:0 0}}'
  +G+' .c4fall{animation:bkC4 calc(300ms + var(--r)*45ms) both}@media (prefers-reduced-motion:reduce){'+G+' .c4fall{animation:none}}'
  // the four that won, ringed in brass
  +'@keyframes bkC4w{50%{opacity:.35}}'
  +G+'>.c4-winline .c4d{filter:brightness(1.12)}'+G+'>.c4-winline .c4d::after{content:"";position:absolute;inset:9.5%;border-radius:50%;border:4px solid #ffe08a;box-shadow:0 0 0 1px rgba(90,50,0,.7),inset 0 0 0 1px rgba(90,50,0,.6);animation:bkC4w 1.1s ease-in-out infinite}'
  // the hint: a brass disc waiting at the top of the best column
  +G+'>.c4-hint{animation:none!important}'+G+'>.c4-hint::before{content:"";position:absolute;inset:6%;z-index:1;border-radius:50%;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 40 40\'%3E%3Cpath d=\'M20 9v19M11 20l9 9 9-9\' fill=\'none\' stroke=\'%23402005\' stroke-width=\'4.5\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E") 50% 50%/62% no-repeat,radial-gradient(circle at 36% 30%,#ffefb8,#e6b04a 60%,#b27d26);animation:bkC4w 1.4s ease-in-out infinite}'
  // your disc: four pairs in lacquer
  +H+'#C4picker{flex:none;width:100%;max-width:400px;height:70px;flex-wrap:nowrap!important;gap:4px!important;padding:0!important;justify-content:space-around!important;align-items:flex-start}'
  +H+'.c4-swatch-wrap{flex:1 1 0;min-height:64px!important;gap:1px!important;padding:2px 0!important;border-radius:12px}'
  +H+'.c4-swatch-wrap:has(.on){background:rgba(24,10,3,.5);box-shadow:inset 0 0 0 1.5px #d9a94f}'
  +H+'.c4-swatch{width:62px!important;height:42px!important;border:0!important;border-radius:0!important;overflow:visible!important;background:none!important;box-shadow:none!important;transform:none!important}'
  +H+'.c4-swatch .c4d{position:absolute;top:0;left:0;width:42px;height:42px;filter:drop-shadow(1px 2px 2px rgba(0,0,0,.6))}'+H+'.c4-swatch .c4d:first-child{left:25px;top:3px;width:36px;height:36px}'
  +H+'.c4-swatch-lbl{font:600 13px/16px TableSerif,Georgia,serif!important;letter-spacing:0!important;color:#f3dcb4!important;text-transform:none!important;text-shadow:0 1px 2px rgba(0,0,0,.7)}'
  // the result takes the row under the board, so the board and its four stay in view
  +H+'#C4ob{position:absolute;left:0;right:0;bottom:0;padding:0!important;min-height:0!important;z-index:8}'+H+'#C4ob:empty{display:none}'
  +H+'#C4ob>div{display:grid!important;grid-template-columns:1fr auto;align-items:center;column-gap:10px;max-width:384px!important;margin:0 auto!important;height:78px;box-sizing:border-box;padding:8px 10px 8px 14px!important;text-align:left!important;border:0!important;border-radius:12px!important;font-family:TableSerif,Georgia,serif!important;background:#fbf4e2 url('+D+'felt.webp) 0 0/128px 128px!important;background-blend-mode:soft-light!important;box-shadow:0 0 0 1px #8f6a2a,0 0 0 4px #fbf4e2,0 0 0 5px #b98a3e,0 10px 22px rgba(0,0,0,.6)}'
  +H+'#C4ob>div>div{font-family:inherit!important;letter-spacing:0!important;margin:0!important;grid-column:1}'+H+'#C4ob>div>div:first-child{align-self:end;font-size:18px!important;font-weight:700;color:#5a2a12!important}'+H+'#C4ob>div>div:nth-child(2){align-self:start;font-size:13.5px!important;line-height:1.2;color:#4a3626!important}'
  +H+'#C4ob .gb{grid-column:2;grid-row:1/3;width:auto!important;min-height:50px!important;padding:0 14px!important;font:600 15px TableSerif,Georgia,serif!important;letter-spacing:0!important;border-radius:12px!important;background:linear-gradient(180deg,#3f8a55,#276138)!important;border:1px solid #1b4a29!important;color:#fff7e2!important}'
  +'@media (orientation:landscape) and (max-height:520px){'+G+'{--w:min((100cqw - 190px)*1.05,(100cqh + 8px)*1.1111);margin:-4px 0 -4px 150px!important}'
  +H+'#C4picker{position:absolute;left:4px;bottom:4px;width:150px;height:132px;display:grid!important;grid-template-columns:1fr 1fr}'+H+'#C4ob{left:0;right:auto;width:180px;bottom:4px}'+H+'#C4ob>div{grid-template-columns:1fr;height:auto;row-gap:4px}'+H+'#C4ob .gb{grid-column:1;grid-row:auto}'+H+'#fg-ag>.bk-notes{top:92px}}'
});
})();
