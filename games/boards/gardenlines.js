// Garden Lines on the game table: thick lacquer tiles with inlaid pictures on a linen field. A skin only: see games/_boards.js.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, P=H+'#GLpan ';
// Blossom, Leaf, Drop, Sun, Sprout, Mushroom: [the inlay, the fine cuts in it]
function ring(n,d){ var o='', i; for(i=0;i<n;i++)o+="<path d='"+d+"' transform='rotate("+(i*360/n)+" 24 24)'/>"; return o; }
var ART=[
  [ring(5,'M24 22C17.500 17 17 7.500 21.300 5.200L24 8l2.700-2.800C31 7.500 30.500 17 24 22z')+"<circle cx='24' cy='24' r='4'/>","<circle cx='24' cy='24' r='4.200'/>"+ring(5,'M24 18.500V13.500')],
  ["<path d='M7.500 41C4 21 16 6 42 6 43 30 29 42.500 13 37.500L9.500 42.500z'/>","<path d='M12 37.500L34 14.500M19 30.500V19.500M19 30.500h11M26 23v-8M26 23h8'/>"],
  ["<path d='M24 4C31 15.500 37.500 22 37.500 30a13.500 13.500 0 0 1-27 0C10.500 22 17 15.500 24 4z'/>","<path d='M16.500 30a7.500 7.500 0 0 0 7 7.500'/>"],
  ["<circle cx='24' cy='24' r='9.500'/>"+ring(8,'M20.600 11.800L24 3l3.400 8.800z'),"<circle cx='24' cy='24' r='6'/>"],
  ["<path d='M22 43V27C11 28.500 5 21.500 4.500 11.500 15 10.500 21.500 15 23.600 22 25.500 12.500 32.500 6.500 43.500 7.500 43 19 36.500 26 26 26.500V43z'/>","<path d='M22 25.500C18.500 20.500 14.500 17.500 10 15.500M26 24.500C29 19 33 15 38 12'/>"],
  ["<path d='M4 25C4 13 13 5.500 24 5.500S44 13 44 25c0 2.500-9 4-20 4S4 27.500 4 25z'/><path d='M18.500 30.500h11c-.500 4 .700 7 2 10 .600 1.700-3.500 2.700-7.500 2.700s-8.100-1-7.500-2.700c1.300-3 2.500-6 2-10z'/>","<circle cx='16' cy='18' r='3.200'/><circle cx='28' cy='13.500' r='2.600'/><circle cx='34' cy='21' r='2.800'/><circle cx='23.500' cy='23' r='2'/>"]
];
var DOT=["<circle cx='6' cy='6' r='4'/>","<path d='M6 1.500l5 9H1z'/>","<path d='M2 2h8v8H2z'/>","<path d='M6 .800l1.600 3.500 3.800.400-2.800 2.600.800 3.800L6 9.200l-3.400 1.900.800-3.800L.600 4.700l3.800-.400z'/>","<path d='M6 .800L11.200 6 6 11.200.800 6z'/>","<path d='M4.300 1h3.400v3.300H11v3.400H7.700V11H4.300V7.700H1V4.300h3.300z'/>"];
var WOOD=['r','g','b','y','i','v'];
// pale shell in the coloured tiles, dark walnut in the ivory one; the cut edge is dark toward the lamp
function art(s,c){ var pale=c!==4, f=pale?'#fff4d8':'#6b3a1a', k=pale?['#8c241b','#1d5a3c','#1f4676','#a4701a','','#4f3272'][c]:'#f7ecd2';
  return "<svg viewBox='0 0 48 48' aria-hidden='true'><g fill='rgba(20,6,0,.55)' transform='translate(-1 -1.300)'>"+ART[s][0]+"</g><g fill='rgba(255,255,255,"+(pale?'.35':'.9')+")' transform='translate(.900 1.200)'>"+ART[s][0]+"</g><g fill='"+f+"'>"+ART[s][0]+"</g><g fill='none' stroke='"+k+"' stroke-width='1.900' stroke-linecap='round'>"+ART[s][1]+"</g></svg>"
    +"<svg class='gl-dot' viewBox='0 0 12 12' aria-hidden='true'><g fill='"+(pale?'#fff4d8':'#6b3a1a')+"'>"+DOT[c]+"</g></svg>"; }
window.LW_GLINES={
  face:function(s,c){ return art(s,c); },
  // how much linen to show: one free row all round, then as many more as fill the frame
  view:function(a,b,n){
    var w=document.querySelector('#GLpan .GLboardWrap'), W=(w&&w.clientWidth||360), T=(w&&w.clientHeight||440), r0=n?a.r-1:-1, r1=n?b.r+1:1, c0=n?a.c-1:-1, c1=n?b.c+1:1;
    var s=Math.max(MIN,Math.min(MAX,Math.floor(Math.min(W/(c1-c0+1),T/(r1-r0+1))))), k; box=W+'x'+T;
    k=Math.max(5,Math.floor(W/s))-(c1-c0+1); if(k>0){ c0-=k>>1; c1+=k-(k>>1); } s=Math.max(MIN,Math.floor(W/(c1-c0+1))); k=Math.max(3,Math.floor(T/s))-(r1-r0+1); if(k>0){ r0-=k>>1; r1+=k-(k>>1); }
    return [r0,r1,c0,c1];
  }
};
var seen='', box='', MIN=31, MAX=62;
function fit(ag){
  var w=ag.querySelector('.GLboardWrap'), g=ag.querySelector('.GLboardGrid'); if(!w||!g||!w.clientWidth)return;
  if(box!==w.clientWidth+'x'+w.clientHeight&&window.LW_GLINES.redraw){ box=w.clientWidth+'x'+w.clientHeight; K.T.still(); window.LW_GLINES.redraw(); }
  var c=parseInt((/repeat\((\d+)/.exec(g.style.gridTemplateColumns)||[])[1],10)||5, r=Math.round(g.children.length/c)||5, s=Math.max(MIN,Math.min(76,Math.floor(Math.min(w.clientWidth/c,w.clientHeight/r)))), k=c+'x'+r+'x'+s;
  if(g.style.getPropertyValue('--s')!==s+'px'){ g.style.setProperty('--s',s+'px'); K.T.still(); } g.style.setProperty('--cols',c);
  // too many tiles for the field: it scrolls, and opens on the tile laid last
  if(k!==seen){ seen=k; var t=g.querySelector('.tentative'); if(g.scrollHeight>w.clientHeight||g.offsetWidth>w.clientWidth){ w.scrollLeft=t?t.offsetLeft-w.clientWidth/2:(g.offsetWidth-w.clientWidth)/2; w.scrollTop=t?t.offsetTop-w.clientHeight/2:(g.offsetHeight-w.clientHeight)/2; } }
}
var PLATE='background:linear-gradient(180deg,#6d4326 0%,#54301a 48%,#432512 100%)!important;border:1px solid #b98a3e!important;color:#ffeccb!important;box-shadow:inset 0 1px 0 rgba(255,226,170,.28),inset 0 -2px 3px rgba(0,0,0,.28),0 2px 5px rgba(0,0,0,.45)!important;text-shadow:0 1px 1px rgba(0,0,0,.6);';
var F='font-family:TableSerif,Georgia,serif!important;font-weight:600!important;letter-spacing:.01em!important;';
K.add('gardenlines',{
  lock:{fill:true}, room:'#GLpan',
  dress:fit,
  reg:{ sound:'stone', lift:1, stag:1,
    items:function(ag){ return K.pieces('.GLtile[data-gc],.GLhandTile[data-gc]',function(e){ return e.getAttribute('data-gc')+'-'+e.getAttribute('data-gs'); })(ag); },
    arrive:K.drop, leave:function(){} },
  css:'html.cd-lamp.shell-locked-fill #fg-ag{display:flex!important}'
  +H+'#GLpan{max-width:640px!important;margin:0 auto!important;gap:8px;justify-content:flex-start!important;align-items:stretch!important;animation:none!important;'+F+'}'
  // the score plate
  +P+'.GLscore{flex:none;margin:2px 0 0!important;padding:4px 10px!important;border-radius:12px!important;border:0!important;background:rgba(18,8,2,.50)!important;box-shadow:inset 0 0 0 1px rgba(240,204,124,.28);align-items:center;'+F+'}'
  +P+'.GLscoreLbl{'+F+'font-size:13px!important;color:#f3dcb4!important}'+P+'.GLscoreVal{'+F+'font-size:23px!important;line-height:1.1;color:#ffe2a6!important;margin:0!important}'+P+'.GLscore{grid-template-columns:1fr 1.7fr 1fr!important}'+P+'.GLturn{'+F+'white-space:nowrap;font-size:14px!important;color:#ffeccb!important}'+P+'.GLturn.active{color:#ffe2a6!important}'+P+'.GLbagRow{'+F+'font-size:13px!important;color:#f3dcb4!important;margin:0!important}'
  // a linen field in a walnut frame
  +P+'.GLboardWrap{flex:1 1 0;min-height:0!important;max-height:none!important;margin:0!important;padding:0!important;display:flex;box-sizing:border-box;border:17px solid #54301a!important;border-image:url('+D+'frame.webp) 51 fill/17px stretch!important;border-radius:4px!important;background:#dccaa0 url('+D+'felt.webp) 0 0/128px 128px padding-box!important;background-blend-mode:soft-light!important;box-shadow:7px 11px 20px rgba(0,0,0,.5),2px 3px 5px rgba(0,0,0,.45)!important}'
  +P+'.GLboardGrid{--s:56px;margin:auto!important;gap:0!important;padding:0!important;grid-template-columns:repeat(var(--cols,5),var(--s))!important;grid-auto-rows:var(--s)}'
  +P+'.GLempty{width:auto!important;height:auto!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:inset 0 0 0 .5px rgba(110,74,34,.30)}'
  +P+'.GLempty.valid::before{content:"";position:absolute;inset:7%;border-radius:16%;background:rgba(60,120,70,.24);box-shadow:inset 1px 2px 4px rgba(20,60,30,.5),0 1px 0 rgba(255,255,255,.55)}'+P+'.GLempty.valid:active::before{background:rgba(60,120,70,.5)}'
  +P+'.GLprev{'+F+'inset:0!important;display:flex;align-items:center;justify-content:center;font-size:calc(var(--s)*.36)!important;color:#17452a!important;text-shadow:0 1px 0 rgba(255,250,230,.7)!important}'+P+'.GLprev.qwirkle{color:#8c1f12!important}'
  // the tiles
  +P+'.GLtile,'+P+'.GLhandTile{border:0!important;border-radius:14%!important;outline:0!important;overflow:visible;font-size:0!important;background-size:100% 100%!important;background-repeat:no-repeat!important;box-shadow:none!important;transition:transform .12s!important}'
  +P+'.GLtile{width:auto!important;height:auto!important;animation:none!important}'
  +WOOD.map(function(t,i){ return P+'[data-gc="'+i+'"]{background:url('+D+'tile-'+t+'.webp) 0 0/100% 100% no-repeat!important}'; }).join('')
  +P+'.GLtile[data-gc],'+P+'.GLhandTile[data-gc]{box-shadow:calc(var(--s)*.03) calc(var(--s)*.05) calc(var(--s)*.09) rgba(40,18,4,.62)!important}'
  +P+'[data-gc] svg{width:66%;height:66%;display:block;margin:-4% 0 0}'+P+'[data-gc] svg.gl-dot{position:absolute;left:7%;top:7%;width:15%;height:15%;margin:0;opacity:.92}'
  +P+'.GLtile.tentative::after,'+P+'.GLhandTile.sel::after{content:"";position:absolute;inset:-1px -1px 0;border-radius:16%;border:2.5px solid #ffd76a;box-shadow:0 0 0 1px rgba(80,40,5,.75),inset 0 0 0 1px rgba(80,40,5,.45)}'
  // the walnut rack
  +P+'.GLhandBox{flex:none;padding:0!important}'+P+'.GLhandLbl{'+F+'font-size:13px!important;color:#ffeccb!important;margin:0 0 5px!important;text-shadow:0 1px 2px rgba(0,0,0,.75);text-transform:none}'+P+'.GLhandLbl.swap{color:#ffd0b8!important}'
  +P+'.GLhand{--s:clamp(44px,14vw,64px);gap:3px!important;flex-wrap:nowrap!important;min-height:calc(var(--s) + 18px)!important;box-sizing:border-box;padding:7px 8px 11px!important;border-radius:12px;background:linear-gradient(180deg,rgba(0,0,0,.42) 0,rgba(0,0,0,.10) 62%,rgba(255,220,160,.22) 78%,rgba(0,0,0,.18) 80%,rgba(0,0,0,.30) 100%),url('+D+'table.webp) 30% 6%/900px auto;box-shadow:inset 0 0 0 1px rgba(185,138,62,.8),inset 0 4px 8px rgba(0,0,0,.45),0 4px 9px rgba(0,0,0,.5)}'
  +P+'.GLhandTile{flex:0 1 var(--s);width:auto!important;height:auto!important;aspect-ratio:192/187;max-width:var(--s);min-width:0}'+P+'.GLhandTile.sel{transform:translateY(-9px)!important}'
  +P+'.GLhandTile.marked{transform:translateY(6px);filter:brightness(.72)}'+P+'.GLhandTile.marked::after{content:"✕";top:-7px;right:-3px;width:22px;height:22px;border-radius:50%;background:#b3271e!important;color:#fff7e2;font:700 13px/22px TableSerif,Georgia,serif!important;box-shadow:0 1px 3px rgba(0,0,0,.6)}'
  +P+'.GLctrls{flex:none;min-height:50px;padding:0!important;gap:7px!important;grid-template-columns:1fr 1fr!important}'
  +P+'.GLbtn{'+PLATE+F+'font-size:14px!important;border-radius:11px!important;min-height:48px;padding:0 8px!important}'+P+'.GLbtn.primary,'+P+'.GLbtn.gold{background:linear-gradient(180deg,#f0d08a,#c0923f)!important;color:#2b1608!important;text-shadow:0 1px 0 rgba(255,240,200,.5)}'+P+'.GLbtn.danger{background:linear-gradient(180deg,#9c3a2a,#6d1f16)!important}'+P+'.GLbtn[disabled]{opacity:.6!important}'
  // words that come and go
  +H+'#GLqwirkle{'+F+'font-size:clamp(28px,9vw,44px)!important;color:#fff0c2!important;text-shadow:0 2px 0 #6d3a10,0 4px 14px rgba(40,14,0,.85)!important}'
  +'html.cd-lamp #GLbreak{bottom:auto!important;top:118px;border-radius:12px!important;border:0!important;background:#fbf4e2 url('+D+'felt.webp) 0 0/128px 128px!important;background-blend-mode:soft-light!important;box-shadow:0 0 0 1px #8f6a2a,0 0 0 4px #fbf4e2,0 0 0 5px #b98a3e,0 10px 26px rgba(0,0,0,.6)!important;pointer-events:none}'
  +'html.cd-lamp #GLbreak *{'+F+'color:#4a3626!important}html.cd-lamp .GLbreakTitle{font-size:14px!important;color:#7b4a1c!important}html.cd-lamp .GLbreakLine{font-size:14px!important}html.cd-lamp .GLbreakTotal{font-size:16px!important;color:#5a2a12!important;border-color:rgba(120,70,20,.4)!important}html.cd-lamp .GLbreakLine .qpill{font-size:12px!important;color:#2b1608!important}'
  // choosing a Mirror, and the end
  +P+'.GLdiffPick{margin:auto;padding:12px!important;gap:12px!important;animation:none!important}'+P+'.GLdiffTitle{'+F+'font-size:28px!important;color:#ffeccb!important;text-shadow:0 2px 4px rgba(0,0,0,.6)}'+P+'.GLdiffSub{'+F+'font-size:15px!important;color:#fbeed6!important;text-shadow:0 1px 2px rgba(0,0,0,.7)}'+P+'.GLdiffBtns{max-width:330px!important}'+P+'.GLdiffBtn{'+PLATE+'padding:10px 16px!important;text-align:left}'+P+'.GLdlv{'+F+'font-size:17px!important;color:#ffe2a6!important}'+P+'.GLdsub{'+F+'font-size:14px!important;color:#fbeed6!important}'
  +P+'.GLend{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);z-index:30;width:min(86vw,330px);box-sizing:border-box;margin:0!important;border:0!important;border-radius:16px!important;animation:none!important;background:#fbf4e2 url('+D+'felt.webp) 0 0/128px 128px!important;background-blend-mode:soft-light!important;box-shadow:0 0 0 1px #8f6a2a,0 0 0 5px #fbf4e2,0 0 0 6px #b98a3e,0 18px 44px 6px rgba(0,0,0,.65)!important}'
  +P+'.GLend *{'+F+'}'+P+'.GLendTitle{font-size:24px!important;color:#5a2a12!important}'+P+'.GLendScores{font-size:16px!important;color:#4a3626!important}'+P+'.GLend .GLbtn{width:100%;margin-top:8px}'
  +'@media (orientation:landscape) and (max-height:520px){'+H+'#GLpan{max-width:none!important;display:grid!important;grid-template-columns:minmax(0,1fr) 296px;grid-template-rows:auto auto minmax(0,1fr) auto;column-gap:12px;row-gap:7px;align-content:stretch}'+P+'.GLscore{padding:1px 10px!important}'+P+'.GLscoreLbl,'+P+'.GLturn,'+P+'.GLbagRow{line-height:19px}'+P+'.GLboardWrap{grid-column:1;grid-row:1/-1;height:auto}'+P+'.GLscore,'+P+'.GLhandBox,'+P+'.GLctrls{grid-column:2}'+P+'.GLscore{grid-row:1}'+P+'.GLhandBox{grid-row:2}'+P+'.GLctrls{grid-row:4;grid-template-columns:1fr 1fr!important}'+P+'.GLhand{--s:62px;flex-wrap:wrap!important;padding:5px 40px 7px!important;min-height:0!important}'+P+'.GLhandTile{flex:0 0 62px}'+P+'.GLdiffPick{grid-column:1/-1;grid-row:1/-1}'+P+'.GLdiffBtns{flex-direction:row!important;max-width:760px!important}'+P+'.GLdiffBtn{flex:1}'+P+'.GLhandLbl{font-size:12.500px!important;line-height:17px;margin:0 0 3px!important;white-space:nowrap}}'
});
window.addEventListener('resize',function(){ seen=''; });
})();
