// Stop at Ten on the game table. A skin only: see games/_boards.js.
// A brass stopwatch with an enamel dial that is ten seconds round, a proper push
// button, and the attempts on a paper card. The hand shows exactly what the digits
// show, never more: when a mode hides the digits, the hand is gone too.
// Watch picture: stopten-watch.webp, 8.6 x 10 units, dial centre 55.5% down, radius 3.33.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, P=H+'#STpan', F=P+' .st-frame', SF='TableSerif,Georgia,serif', INK='#2b1a10';
var PLATE='font:600 14px '+SF+'!important;letter-spacing:0!important;color:#ffeccb!important;border-radius:11px!important;border:1px solid #b98a3e!important;background:linear-gradient(180deg,#6d4326,#54301a 48%,#432512)!important;box-shadow:inset 0 1px 0 rgba(255,226,170,.28),0 2px 5px rgba(0,0,0,.45)!important;text-shadow:0 1px 1px rgba(0,0,0,.6)!important';
var css=''
  +H+'#STstats{font:600 14px '+SF+'!important;color:#f3dcb4!important;padding:0 0 4px!important;gap:0 5px!important}'+H+'#STstats strong{color:#ffd98a!important}'
  +P+'{width:100cqw;height:100cqh;max-width:560px!important;margin:0!important;padding:0!important;overflow:visible!important;display:grid;grid-template:auto auto minmax(0,1fr) auto auto/minmax(0,1fr);justify-items:center;--s:min(94cqw,calc((100cqh - 292px)/1.13),430px)}'
  +F+'{display:contents!important}'+F+'::before,'+F+'::after{content:none!important}'+P+' .st-corner{display:none}'
  // the ways to play
  +P+' .st-modes{grid-area:1/1;width:100%!important;max-width:none!important;min-width:0;margin:0!important;padding:2px 2px 7px!important;gap:6px!important;-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent)}'
  +P+' .st-mode{min-height:46px!important;padding:0 14px!important;'+PLATE+'}'+P+' .st-mode:last-child{margin-right:36px}'
  +P+' .st-mode.on{color:#2b1608!important;text-shadow:0 1px 0 rgba(255,240,200,.5)!important;border-color:#7d5a20!important;background:linear-gradient(180deg,#f0cf82,#d3a448 55%,#b98a3e)!important}'
  // what to do
  +F+'>div[style*="Cormorant"]{grid-area:2/1;align-self:start;margin:2px 0 26px!important;font:600 17px/1.3 '+SF+'!important;letter-spacing:0!important;color:#fff0d2!important;text-shadow:0 1px 2px rgba(0,0,0,.8);text-align:center}'
  +P+' .st-target{grid-area:2/1;align-self:end;margin:0 0 4px!important;font:600 15px/1.3 '+SF+'!important;color:#ffd98a!important;text-shadow:0 1px 2px rgba(0,0,0,.8)}'
  // the watch
  +P+' .bk-dial{grid-area:3/1;align-self:center;position:relative;width:var(--s);height:calc(var(--s)*1.163);margin:calc(var(--s)*-.012) 0 calc(var(--s)*-.012);background:url('+D+'stopten-watch.webp) 0 0/100% 100% no-repeat;pointer-events:none}'
  +P+' .bk-dial svg{position:absolute;left:50%;top:55.5%;width:77.4%;height:auto;aspect-ratio:1;transform:translate(-50%,-50%);overflow:visible;border-radius:50%}'
  +P+' .bk-dial.bk-dark .bk-hand{display:none}'
  +P+' #STclock,'+F+'>div[style*="0.55rem"]{grid-area:3/1;align-self:center;z-index:2;white-space:nowrap;text-align:center}'
  +P+' #STclock{margin:calc(var(--s)*.350) 0 0!important;width:calc(var(--s)*.53);font:700 calc(var(--s)*.137)/1.1 '+SF+'!important;font-variant-numeric:tabular-nums!important;font-feature-settings:"tnum","lnum"!important;letter-spacing:0!important;color:'+INK+'!important;text-shadow:none!important;transition:none!important}'
  +P+' #STclock.running{color:#8c1d10!important}'+P+' #STclock.blind{color:'+INK+'!important}'
  +F+'>div[style*="0.55rem"]{margin:calc(var(--s)*.560) 0 0!important;font:600 12px '+SF+'!important;letter-spacing:.06em!important;text-transform:lowercase;color:#6a4a28!important;opacity:1!important}'
  +P+' .st-attempts{grid-area:3/1;align-self:center;z-index:2;margin:0 0 calc(var(--s)*.10)!important;font:600 max(12px,calc(var(--s)*.042)) '+SF+'!important;letter-spacing:0!important;text-transform:lowercase;color:#5a3a1c!important}'
  // the button
  +P+' .st-btn-row{grid-area:4/1;width:100%;padding:0 0 11px!important;gap:9px!important;flex-wrap:nowrap!important}'
  +P+' .st-btn{flex:0 1 250px;min-width:0!important;min-height:66px!important;padding:0 10px!important;border-radius:33px!important;border:0!important;font:700 21px '+SF+'!important;letter-spacing:.02em!important;color:#fff7e2!important;text-shadow:0 1px 2px rgba(0,0,0,.6);-webkit-tap-highlight-color:transparent;transition:transform .05s!important;'
  +'background:radial-gradient(ellipse 80% 60% at 40% 12%,rgba(255,255,255,.34),rgba(255,255,255,0) 70%),linear-gradient(180deg,#3f8f58,#2a6a40 60%,#1f5231)!important;box-shadow:0 0 0 2px #2b1608,0 0 0 6px #d3a448,0 0 0 7px #6d4a1a,inset 0 -4px 6px rgba(0,0,0,.35),0 9px 12px 5px rgba(0,0,0,.5)!important;margin:7px 0}'
  +P+' .st-btn.stop{background:radial-gradient(ellipse 80% 60% at 40% 12%,rgba(255,255,255,.36),rgba(255,255,255,0) 70%),linear-gradient(180deg,#d0402f,#a82a1d 60%,#851d13)!important}'
  +P+' .st-btn:active{transform:translateY(3px) scale(.985)!important;filter:brightness(.92)}'
  +P+' .st-btn:not(.start):not(.stop){flex:0 1 130px;font-size:17px!important;background:linear-gradient(180deg,#6d4326,#432512)!important}'
  +P+' .st-btn-row>div{border:1px solid #b98a3e!important;background:rgba(18,8,2,.55)!important;color:#ffd98a!important;text-align:center;font:600 16px/1.4 '+SF+'!important;padding:9px 22px!important}'+P+' .st-btn-row>div span{font-size:13px!important;letter-spacing:0!important;color:#f3dcb4!important}'
  // the card: the sprout, what the last stop was worth, and the attempts so far
  +P+' .bk-card{grid-area:5/1;width:100%;height:112px;box-sizing:border-box;border-radius:3px;position:relative;background:linear-gradient(105deg,rgba(255,250,232,.65),rgba(255,250,232,0) 45%,rgba(120,80,30,.13)),#f3e5c4 url('+D+'felt.webp) 0 0/190px;background-blend-mode:normal,soft-light;box-shadow:0 2px 0 #e2d2ab,0 3px 0 #a58f62,0 8px 13px 1px rgba(0,0,0,.5);margin-bottom:4px}'
  +P+' .bk-card ol{list-style:none;margin:0;padding:0;position:absolute;right:13px;top:9px;width:39%}'
  +P+' .bk-card li{display:flex;align-items:baseline;gap:8px;height:30px;line-height:30px;border-bottom:1px solid rgba(52,88,128,.38);font:600 16px/30px '+SF+';color:'+INK+';white-space:nowrap}'+P+' .bk-card li b{font-weight:600;color:#8a7350;width:11px;font-size:14px}'+P+' .bk-card li i{margin-left:auto;font:italic 500 13px '+SF+';color:#285a80}'
  +P+' #STbuddy{grid-area:5/1;justify-self:start;align-self:center;z-index:2;width:60px!important;height:60px!important;margin:0 0 0 9px!important}'
  +P+' #STresult{grid-area:5/1;justify-self:start;align-self:center;z-index:2;box-sizing:border-box;width:60%;padding:0 6px 0 74px;margin:0!important;min-height:0!important;text-align:left!important}'
  +P+' #STresult:empty::before{content:"Three tries. The nearest one counts.";display:block;font:italic 500 14px/1.3 '+SF+';color:#6a5238}'
  +P+' #STresult *{font-family:'+SF+'!important;letter-spacing:0!important;text-shadow:none!important;opacity:1!important;color:#6a5238!important}'
  +P+' .st-tier{font-size:20px!important;font-weight:700;line-height:1.1;color:#8c2c1e!important}'+P+' .st-delta{font-size:14px!important;font-weight:600;color:'+INK+'!important;margin-top:3px!important}'+P+' .st-reward{font-size:12.5px!important;font-weight:600;margin-top:2px!important}'
  +P+' #STresult>div[style*="padding:14px"]{margin:0!important;padding:0!important;border:0!important;background:none!important}'+P+' #STresult>div>div{font-weight:600;font-size:13px!important;line-height:1.25;margin:0!important;text-transform:none}'
  +P+' #STresult>div>div:first-child{font-size:12px!important}'+P+' #STresult>div>div[style*="1.3rem"]{font-size:18px!important;font-weight:700;color:#8c2c1e!important}'+P+' #STresult>div>div[style*="0.55rem"]{display:none}'+P+' #STresult>div>div[style*="0.7rem;color:var(--cream)"]{font-size:15px!important;color:'+INK+'!important}'
  // a short phone: the watch keeps the room, the rest gives way
  +'@media (orientation:portrait) and (max-height:720px){'+P+'{--s:min(94cqw,calc((100cqh - 230px)/1.13))}'+P+' .st-target{display:none}'+F+'>div[style*="Cormorant"]{margin-bottom:3px!important;font-size:16px!important}'+P+' .st-btn{min-height:52px!important;margin:7px 0 4px}'+P+' .bk-card{height:92px}'+P+' .bk-card ol{top:5px}'+P+' .bk-card li{height:27px;line-height:27px}}'
  // a phone on its side: the watch in the middle, the rest at its right
  +'@media (orientation:landscape) and (max-height:520px){'+H+'#fg-ag>.bk-room{padding-left:150px!important;box-sizing:border-box}'+H+'#fg-ag>.gm{display:none!important}'
  +P+'{max-width:none!important;--s:min(calc((100cqh - 4px)/1.12),46cqw);grid-template:auto auto minmax(0,1fr) auto/var(--s) minmax(0,1fr);column-gap:14px}'
  +P+' .st-modes{grid-area:1/2;padding-bottom:3px!important}'+F+'>div[style*="Cormorant"]{grid-area:2/2;font-size:15px!important;margin:0 0 20px!important;white-space:nowrap}'+P+' .st-target{grid-area:2/2;margin:0!important}'
  +P+' .bk-dial,'+P+' #STclock,'+F+'>div[style*="0.55rem"],'+P+' .st-attempts{grid-area:1/1/5/2}'+P+' .bk-dial{align-self:end}'
  +P+' #STclock{align-self:end;margin:0 0 calc(var(--s)*.330)!important}'+F+'>div[style*="0.55rem"]{align-self:end;margin:0 0 calc(var(--s)*.268)!important;font-size:11px!important}'+P+' .st-attempts{align-self:end;margin:0 0 calc(var(--s)*.60)!important}'
  +P+' .st-btn-row{grid-area:3/2;align-items:center;padding:0!important}'+P+' .st-btn{min-height:58px!important}'
  +P+' .bk-card,'+P+' #STbuddy,'+P+' #STresult{grid-area:4/2}'+P+' .bk-card{height:104px}'+P+' .bk-card li,'+P+' .bk-card ol{line-height:28px}'+P+' .bk-card li{height:28px}'+P+' #STbuddy{width:44px!important;height:44px!important;margin-left:6px!important}'+P+' #STresult{padding-left:54px}'+P+' .bk-card li i{display:none}'+P+' .bk-card ol{width:34%}}'
  // the rules
  +H+'#STrulesOV{background:rgba(18,8,2,.78)!important;backdrop-filter:none!important}'+H+'#STrulesOV .card{border:0!important;border-radius:5px!important;color:'+INK+'!important;font:500 15px/1.5 '+SF+'!important;background:#f3e5c4 url('+D+'felt.webp) 0 0/190px!important;background-blend-mode:soft-light;box-shadow:0 18px 50px rgba(0,0,0,.7)!important}'
  +H+'#STrulesOV .card *{font-family:'+SF+'!important;letter-spacing:0!important;color:inherit!important}'+H+'#STrulesOV .card>div:first-child div:first-child{font-size:24px!important;font-style:normal!important;font-weight:600}'+H+'#STrulesOV .card>div:first-child div+div{font-size:13px!important;text-transform:none!important}'
  +H+'#STrulesOV .card h2{color:#8c2c1e!important;font-size:18px!important;border-color:rgba(43,26,16,.35)!important}'+H+'#STrulesOV .card strong{color:#285a80!important}'+H+'#STrulesOV .card .gb{'+PLATE+';color:#ffeccb!important}';
function dial(){
  var s='<svg viewBox="-100 -100 200 200" aria-hidden="true"><defs><radialGradient id="bkdg" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#5a3510" stop-opacity=".22"/></radialGradient></defs><circle r="100" fill="url(#bkdg)"/><circle r="96.5" fill="none" stroke="#4a2c12" stroke-width=".8"/>', i, a, r;
  for(i=0;i<100;i++){ a=i*3.6; r=i%10===0?84:i%5===0?88:92; s+='<path d="M0 -96.5V-'+r+'" stroke="'+(i===0?'#a8281a':'#2b1a10')+'" stroke-width="'+(i%10===0?2.2:i%5===0?1.2:.6)+'" transform="rotate('+a+')"/>'; }
  for(i=1;i<=10;i++){ a=i*Math.PI/5; s+='<text x="'+(Math.sin(a)*72).toFixed(1)+'" y="'+(-Math.cos(a)*72+5.6).toFixed(1)+'" text-anchor="middle" font-family="TableSerif,Georgia,serif" font-weight="700" font-size="'+(i===10?19:15.5)+'" fill="'+(i===10?'#a8281a':'#2b1a10')+'">'+i+'</text>'; }
  s+='<g class="bk-hand"><path d="M2.2 3.4L1.4 -80L2.2 -84L3.4 -80L4.6 3.4L4 24H2.6Z" fill="#000" opacity=".28" transform="translate(-.6 1.6)"/><path d="M-1.5 2L-.8 -82L0 -90L.8 -82L1.5 2L2.4 22A2.4 2.4 0 0 1 -2.4 22Z" fill="#23456e"/></g><circle r="5.4" fill="#d3a448" stroke="#6d4a1a" stroke-width=".8"/><circle cx="-1.4" cy="-1.6" r="1.8" fill="#fbeab8"/>'
    // the window the digits stand in lies over the hand, so the hand never crosses a digit
    +'<rect x="-53" y="10.500" width="106" height="38" rx="7" fill="#7d5a20"/><rect x="-53" y="9.500" width="106" height="38" rx="7" fill="#d9ae55"/><rect x="-50.600" y="11.900" width="101.200" height="33.200" rx="5" fill="#fffaf0"/><path d="M-50.600 16.900a5 5 0 0 1 5 -5h91.200a5 5 0 0 1 5 5v1.300h-101.200z" fill="#5a3510" opacity=".20"/></svg>';
  return s;
}
var hist=[], seenPan=null, moC=null, moR=null;
function turn(){
  var c=document.getElementById('STclock'), d=document.querySelector('#STpan .bk-dial'); if(!c||!d)return; var v=parseFloat(c.textContent), h=d.querySelector('.bk-hand');
  d.classList.toggle('bk-dark',!isFinite(v)); if(isFinite(v))h.setAttribute('transform','rotate('+(v*36).toFixed(1)+')');
}
function rows(){
  var o=document.querySelector('#STpan .bk-card ol'), n=+(document.getElementById('STa')||{}).textContent||0, s='', i, r; if(!o)return; if(hist.length>n)hist.length=n;
  for(i=0;i<3;i++){ r=hist[i]; s+='<li><b>'+(i+1)+'</b>'+(r?'<span>'+r.d+'</span><i>'+r.t+'</i>':'')+'</li>'; } if(o.innerHTML!==s)o.innerHTML=s;
}
function result(){
  var t=document.querySelector('#STresult .st-tier'), d=document.querySelector('#STresult .st-delta'), n=+(document.getElementById('STa')||{}).textContent||0;
  if(t&&d&&n>0&&!hist[n-1]){ var w=t.textContent.toLowerCase(); hist[n-1]={t:w==='time out'?'too long':w,d:(d.textContent.match(/[+-]?[\d.]+s/)||[''])[0].replace('-','\u2212')}; for(var i=0;i<n;i++)if(!hist[i])hist[i]={t:'',d:''}; }
  rows();
}
function lay(){
  var f=document.querySelector('#STpan .st-frame'); if(!f||f.querySelector('.bk-dial'))return;
  var d=document.createElement('div'); d.className='bk-dial'; d.innerHTML=dial(); f.insertBefore(d,f.firstChild);
  var c=document.createElement('div'); c.className='bk-card'; c.innerHTML='<ol></ol>'; f.insertBefore(c,f.firstChild);
  turn(); rows();
  if(moC)moC.disconnect(); if(moR)moR.disconnect();
  moC=new MutationObserver(turn); moC.observe(document.getElementById('STclock'),{childList:true,characterData:true,subtree:true});
  moR=new MutationObserver(result); moR.observe(document.getElementById('STresult'),{childList:true});
  var m=document.querySelector('#STpan .st-modes'), o=m&&m.querySelector('.on'); if(o)m.scrollLeft=Math.max(0,o.offsetLeft-m.offsetLeft-m.clientWidth/2+o.offsetWidth/2);
}
K.add('stopten',{
  lock:{fill:true}, stage:'#STpan',
  dress:function(ag){
    var pan=document.getElementById('STpan'); if(!pan)return;
    if(seenPan!==pan){ seenPan=pan; new MutationObserver(lay).observe(pan,{childList:true}); }
    lay();
  },
  // the clock's text changes every frame: only the page itself is watched, the rest is watched above
  reg:{ sound:'disc', land:0.01, watch:{childList:true} },
  css:css
});
})();
