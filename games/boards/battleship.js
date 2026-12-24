// Sea Battle on the game table. A skin only: see games/_boards.js.
// Two walnut boxes, each with a deep blue sea chart let into it: enemy waters
// large, your own fleet small beside the orders. Ships are carved, a hit is a red
// peg, a miss a white one. Pictures: battleship-ships.webp is 10 x 5 squares (left
// half: the five ships lying, one under another; right half: the same standing,
// side by side); battleship-pegs.webp is red, white.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, R=H+'.bk-room', W=R+'>div', B=R+':has(#BSenemyZoom)', SF='TableSerif,Georgia,serif', INK='#2b1a10', i;
var LEN=[5,4,3,3,2], you='#BSgrids>div:has(>div>.th-grid[data-side="you"])', box='>div:has(>.th-grid)';
var PLATE='font:600 14px/1.1 '+SF+'!important;letter-spacing:0!important;color:#ffeccb!important;border-radius:11px!important;border:1px solid #b98a3e!important;background:linear-gradient(180deg,#6d4326,#54301a 48%,#432512)!important;box-shadow:inset 0 1px 0 rgba(255,226,170,.28),0 2px 5px rgba(0,0,0,.45)!important;text-shadow:0 1px 1px rgba(0,0,0,.6)!important';
var BRASS='color:#2b1608!important;text-shadow:0 1px 0 rgba(255,240,200,.5)!important;border-color:#7d5a20!important;background:linear-gradient(180deg,#f0cf82,#d3a448 55%,#b98a3e)!important';
var css=''
  +H+'#fg-ag #_gm{font-size:13.5px!important;letter-spacing:0!important;padding:0 6px!important;height:34px!important;line-height:17px!important;white-space:normal!important;display:flex;align-items:center;justify-content:center}'
  // the page: enemy waters over fleet and orders; while placing, the orders stand over the fleet
  +W+'{box-sizing:border-box;width:100cqw!important;height:100cqh;padding:0!important;display:grid!important;justify-items:center;align-items:center;align-content:space-evenly;gap:4px 10px!important;--e:min(100cqw,calc(100cqh - 214px),600px);--f:min(calc(100cqh - var(--e) - 46px),50cqw,250px);grid-template-columns:auto minmax(0,1fr)}'
  +H+'#BSgrids{display:contents!important}'+H+'#BSgrids>div:empty{display:none}'
  +H+'#BSenemyZoom{grid-area:1/1/2/3;width:var(--e)!important;height:calc(var(--e) + 20px);padding:0!important;overflow:auto;scrollbar-width:none}'+H+'#BSenemyZoom>div{height:100%}'+H+'#BSenemyZoom>div>div{max-width:none!important;width:100%!important;display:block!important}'
  +H+you+'{grid-area:2/1;width:var(--f)!important;max-width:none!important;display:block!important}'
  +R+':not(:has(#BSenemyZoom))>div{--f:min(100cqw,calc(100cqh - 236px),520px);grid-template-columns:minmax(0,1fr)}'
  +H+'#BSlbl{grid-area:1/1;width:100%!important;min-height:0!important;color:#f3dcb4!important;font-family:'+SF+'!important}'+B+' #BSlbl{grid-area:2/2;align-self:stretch;display:flex;flex-direction:column;justify-content:center;gap:6px}'
  +H+'.th-hdr{margin:0!important;height:20px;font:600 14px/19px '+SF+'!important;letter-spacing:0!important;color:#ffd98a!important;text-shadow:0 1px 2px #000}'
  // the box and its chart
  +H+'#BSgrids'+' div:has(>.th-grid){--c:17px;box-sizing:border-box;aspect-ratio:1;border:11px solid transparent;border-image:url('+D+'frame.webp) 51 fill/11px stretch;gap:0!important;grid-template:var(--c) minmax(0,1fr)/var(--c) minmax(0,1fr)!important;background:linear-gradient(rgba(20,8,2,.28),rgba(20,8,2,.28)),url('+D+'table.webp) 10% 30%/300px;background-clip:padding-box;box-shadow:0 8px 15px rgba(0,0,0,.6);border-radius:4px}'
  +H+you+box+'{--c:0px;border-width:9px;border-image-width:9px}'+R+':not(:has(#BSenemyZoom)) #BSgrids div:has(>.th-grid){--c:17px;border-width:11px;border-image-width:11px}'
  +B+' '+you+box+'>div:not(.th-grid){visibility:hidden}'
  +H+'#BSgrids div:has(>.th-grid)>div:not(.th-grid){gap:0!important;font:600 12px/1 '+SF+'!important;letter-spacing:0!important;color:#f0cf8a!important;text-shadow:0 1px 1px #000;min-width:0;min-height:0}'
  +H+'.th-grid{gap:1px!important;border:0!important;border-radius:0!important;overflow:hidden;grid-template-rows:repeat(10,minmax(0,1fr));animation:none!important;background:#24506f url('+D+'battleship-chart.webp) 0 0/100% 100%!important;box-shadow:none}'
  +H+'.th-grid[data-side="you"]{background-image:url('+D+'battleship-chart2.webp)!important}'
  +H+'.th-grid::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:5;box-shadow:inset 3px 4px 8px rgba(0,0,0,.6),inset 0 0 0 1px rgba(0,0,0,.6)}'+H+'.th-grid.turn-active::after{box-shadow:inset 3px 4px 8px rgba(0,0,0,.5),inset 0 0 0 2px #f0c873}'
  +H+'.th-cell{aspect-ratio:auto!important;min-width:0;min-height:0;background:none!important;border-radius:0!important;box-shadow:0 0 0 1px rgba(208,230,228,.17)!important;transition:none!important}'
  +H+'.th-cell.clickable:hover{background:rgba(255,236,190,.16)!important}'+H+'.th-cell.clickable:active{transform:none;background:rgba(255,226,150,.42)!important}'
  +H+'.th-cell.hit{background:rgba(196,40,26,.26)!important}'+H+'.th-cell.miss{background:rgba(8,24,40,.20)!important}'
  +H+'.th-cell.aim{animation:none!important;box-shadow:inset 0 0 0 3px #ffd772!important;background:rgba(255,215,114,.35)!important}'
  +H+'.th-cell.ghost-ok{background:rgba(158,226,120,.55)!important;box-shadow:inset 0 0 0 2px #e8ffd0!important}'+H+'.th-cell.ghost-bad{background:rgba(214,48,32,.60)!important;box-shadow:inset 0 0 0 2px #ffc4b8!important}'
  // pegs
  +H+'.th-burst,'+H+'.th-splash{inset:-7%!important;font-size:0!important;animation:none!important;z-index:4;background:url('+D+'battleship-pegs.webp) 0 0/200% 100% no-repeat}'+H+'.th-splash{background-position:100% 0}'
  +H+'.bk-new .th-burst,'+H+'.bk-new .th-splash{animation:gbPeg .34s cubic-bezier(.5,0,.8,.6) both!important}@keyframes gbPeg{0%{transform:translate(-6px,-30px) scale(1.7);opacity:0}30%{opacity:1}78%{transform:none}88%{transform:translateY(-2px) scale(1.05)}100%{transform:none;opacity:1}}'
  // ships
  +H+'.bk-ship,'+H+'.th-sink-ship{position:absolute;display:block!important;pointer-events:none;background:url('+D+'battleship-ships.webp) no-repeat!important;z-index:1}'
  +H+'.th-sink-ship{z-index:2!important;font-size:0!important;border-radius:0!important;box-shadow:none!important;opacity:1!important;filter:brightness(.50) sepia(.35)!important;animation:none!important}'
  // the orders
  +H+'#BSlbl>div{letter-spacing:0!important;font-family:'+SF+'!important}'+B+' #BSlbl>div:first-child{font-size:17px!important;font-weight:600;color:#fff0d2!important;text-align:center;text-shadow:0 1px 2px #000}'+H+'#BSlbl strong{color:#ffd98a!important}'
  +B+' #BSlbl>div+div{flex-direction:column;flex-wrap:nowrap!important;margin:0!important;gap:7px!important}'
  +H+'.th-special-btn{min-height:46px!important;padding:0 6px!important;'+PLATE+'}'+H+'.th-special-btn.armed{animation:none!important;'+BRASS+'}'+H+'.th-special-btn.used{opacity:.5!important}'
  +H+'.th-radar-overlay{background:radial-gradient(circle,rgba(255,226,150,.30),rgba(255,226,150,.10) 60%,transparent 85%)!important;box-shadow:inset 0 0 0 3px #f0c873!important;z-index:6!important}'+H+'.th-radar-count{width:44px;height:44px;border-radius:50%;text-align:center;font:700 27px/44px '+SF+'!important;color:#2b1608!important;text-shadow:none!important;background:radial-gradient(circle at 34% 28%,#f8e2a4,#d2a549 60%,#8f6a28);box-shadow:0 2px 5px #000}'
  // placing the fleet
  +H+'.th-diff-row{flex-wrap:nowrap!important;margin:0 0 5px!important;gap:6px!important}'+H+'.th-diff-btn{flex:1;justify-content:center;min-height:44px!important;padding:0 4px!important;'+PLATE+'}'+H+'.th-diff-btn.on{'+BRASS+'}'
  +H+'.th-diff-row+div{display:flex;align-items:center;justify-content:center;gap:6px;font-size:0!important}'+H+'.th-diff-row+div .th-diff-btn{min-height:44px!important;font-size:14px!important}'
  +H+'.th-diff-row~div{color:#ffeccb!important;text-shadow:0 1px 2px #000}'+H+'.th-diff-row~div:last-child{font-size:14px!important;text-align:center;font-weight:600}'+H+'.th-diff-row~div:nth-last-child(3){display:none}'
  +H+'.th-ship-tray{flex-wrap:nowrap!important;margin:6px 0 3px!important;gap:5px!important}'
  +H+'.th-ship-chip{min-height:86px;box-sizing:border-box;justify-content:space-between;padding:5px 2px!important;opacity:1!important;transform:none!important;'+PLATE+'}'+H+'.th-ship-chip.sel{border:2px solid #ffd772!important;background:linear-gradient(180deg,#8a5a34,#5f3a20)!important}'+H+'.th-ship-chip.placed{background:rgba(24,10,3,.55)!important}'
  +H+'.th-ship-chip>div:not(.th-ship-dots){font:600 13px/1.1 '+SF+'!important;letter-spacing:0!important;color:#ffeccb!important}'+H+'.th-ship-chip.placed>div:last-child{color:#a9e08a!important}'
  +H+'.th-ship-dots{--u:13.5px;width:calc(var(--u)*var(--n));height:var(--u);margin:auto;background:url('+D+'battleship-ships.webp) no-repeat}'+H+'.th-ship-dots.v{--u:9.5px;width:var(--u);height:calc(var(--u)*var(--n))}'+H+'.th-ship-dot{display:none}'
  // the buttons: what the moment does not need steps aside
  +'html.cd-lamp.shell-locked-fill #fg-ag .gcr>[style*="display: none"],html.cd-lamp.shell-locked-fill #fg-ag .gcr>[style*="display:none"]{display:none!important}'
  +H+'#fg-ag .gcr .gb{flex:1 1 30%!important;font-size:14px!important}'+H+'#fg-ag #BSready:not(:disabled){color:#fff7e2!important;border-color:#d9b25c!important;background:linear-gradient(180deg,#3f8a55,#2d6b41 55%,#235634)!important}'
  // the end: the report is a sheet of paper laid over the boxes
  +H+'#BSgrids>div:has(>.th-stats){position:absolute;z-index:30;left:50%;top:50%;transform:translate(-50%,-50%);width:min(86%,320px);box-sizing:border-box;padding:16px 20px 18px;border-radius:4px;background:linear-gradient(105deg,rgba(255,250,232,.65),rgba(255,250,232,0) 45%,rgba(120,80,30,.13)),#f3e5c4 url('+D+'felt.webp) 0 0/190px;background-blend-mode:normal,soft-light;box-shadow:0 3px 0 #a58f62,0 16px 40px rgba(0,0,0,.75)}'
  +H+'.th-stats{margin:0!important;padding:0!important;border:0!important;background:none!important;max-width:none!important;font:600 15px/1.35 '+SF+'!important;color:'+INK+'!important}'+H+'.th-stats>div:first-child{font:700 22px '+SF+'!important;letter-spacing:0!important;color:#8c2c1e!important}'
  +H+'.th-stats-row{border-bottom:1px solid rgba(52,88,128,.34)!important;padding:4px 0!important}'+H+'.th-stats-row span:last-child{font-family:'+SF+'!important;letter-spacing:0!important;color:#285a80!important}'
  +H+'#BSgrids>div:has(>.th-stats) .gb{width:100%;min-height:50px;'+PLATE+';font-size:17px!important}'
  +H+'.th-banner{border:0!important;border-radius:7px!important;padding:13px 30px!important;font:700 23px '+SF+'!important;letter-spacing:.01em!important;color:#2b1608!important;text-shadow:0 1px 0 rgba(255,240,200,.6);background:linear-gradient(160deg,#f1d694,#d0a650 42%,#a37e32)!important;box-shadow:inset 0 1px 0 rgba(255,244,210,.8),0 0 0 1px #5a3c10,0 12px 26px rgba(0,0,0,.7)!important}'+H+'.th-banner.loss{color:#fff0e0!important;text-shadow:0 1px 1px #000;background:linear-gradient(160deg,#b5402f,#8c2519)!important}'
  +'@media (orientation:portrait) and (max-height:720px){'+B+'>div{--e:min(100cqw,calc(100cqh - 180px))}}'
  // a desk: the fleet and the orders stand beside enemy waters
  +'@media (min-width:760px) and (min-height:521px){'+B+'>div{--e:min(calc(100cqh - 26px),58cqw);--f:min(calc(100cqh - 250px),300px);width:min(100cqw,calc(var(--e) + 340px))!important;grid-template:auto auto/var(--e) minmax(0,1fr)}'+B+' #BSenemyZoom{grid-area:1/1/3/2}'+B+' '+you+'{grid-area:1/2;align-self:end}'+B+' #BSlbl{grid-area:2/2;align-self:start;width:var(--f)!important}'+R+':not(:has(#BSenemyZoom))>div{width:min(100cqw,620px)!important}}'
  // a phone on its side
  +'@media (orientation:landscape) and (max-height:520px){'+H+'#fg-ag>.gu-bar{display:none!important}'
  +W+'{--e:min(calc(100cqh - 20px),52cqw);--f:min(calc(100cqh - 64px),calc(100cqw - var(--e) - 172px),240px);grid-template-columns:var(--e) var(--f) minmax(0,1fr)!important;align-content:start;align-items:start}'
  +H+'#BSenemyZoom{grid-area:1/1!important}'+H+you+'{grid-area:1/2!important}'+B+' #BSlbl{grid-area:1/3!important;align-self:center!important}'
  +R+':not(:has(#BSenemyZoom))>div{--f:calc(100cqh - 20px);grid-template-columns:var(--f) minmax(0,1fr)!important}'+R+':not(:has(#BSenemyZoom)) '+you+'{grid-area:1/1!important}'+R+':not(:has(#BSenemyZoom)) #BSlbl{grid-area:1/2!important;align-self:center}'
  +H+'#fg-ag>.gm{left:calc(100vh - 66px)!important;top:auto!important;bottom:4px;height:20px!important;font-size:13px!important;white-space:nowrap!important;width:calc(100vw - 100vh - 100px)!important;text-align:center!important}'+H+'#BSgrids>div:has(>.th-stats){top:4px;transform:translate(-50%,0);padding:8px 18px 10px;width:360px}'+H+'.th-stats-row{padding:1px 0!important}'+H+'.th-stats{font-size:14px!important;display:grid;grid-template-columns:1fr 1fr;gap:0 16px}'+H+'.th-stats>div:first-child{grid-column:1/3;margin:0!important}'
  +H+'#fg-ag .gcr .gb{flex:0 0 46px!important;min-height:46px!important;height:46px}'+H+'#BSlbl>div:has(+.th-ship-tray){display:none}}';
for(i=0;i<5;i++){
  css+=H+'.th-ship-chip:nth-child('+(i+1)+') .th-ship-dots{--n:'+LEN[i]+'}';
  css+=H+'[data-s="'+i+'"][data-d="h"],'+H+'.th-ship-chip:nth-child('+(i+1)+') .th-ship-dots:not(.v){background-size:'+(1000/LEN[i])+'% 500%!important;background-position:0 '+(i*25)+'%!important}';
  css+=H+'[data-s="'+i+'"][data-d="v"],'+H+'.th-ship-chip:nth-child('+(i+1)+') .th-ship-dots.v{background-size:1000% '+(500/LEN[i])+'%!important;background-position:'+((5+i)*100/9).toFixed(3)+'% 0!important}';
}
var seen={enemy:null,you:null};
K.add('battleship',{
  lock:{fill:true}, stage:'#BSgrids',
  dress:function(ag){
    // only a peg that was not there a moment ago drops in; the game redraws them all
    ['enemy','you'].forEach(function(s){
      var g=ag.querySelector('.th-grid[data-side="'+s+'"]'), was=seen[s], now={}, n=0, e, k; if(!g||g===(was&&was._g))return; now._g=g;
      e=g.querySelectorAll('.th-cell'); for(k=0;k<e.length;k++)if(e[k].firstChild){ now[k]=1; n++; if(was&&!was[k]&&was._n<=n+99)e[k].classList.add('bk-new'); }
      now._n=n; seen[s]=now;
    });
    var t=ag.querySelectorAll('.th-hdr,.th-special-btn,.gcr .gb'), i, a, b; for(i=0;i<t.length;i++){ a=t[i].textContent; b=a.replace(/^[^A-Za-z0-9\u2713]+/,''); if(/^\u2713? ?[A-Z' ]+$/.test(b))b=b.replace(/[A-Z']+/g,function(w){ return w==="I'M"?"I'm":w.charAt(0)+w.slice(1).toLowerCase(); }); if(/^[\d.]+\u00d7$/.test(b))b='Zoom '+b; if(a!==b)t[i].textContent=b; }
  },
  reg:{ sound:'wood', land:0.16 },
  css:css
});
})();
