// Code Breaker on the game table. A skin only: see games/_boards.js.
// A walnut peg board: rows of drilled hollows, glass pebbles with the game's own signs
// on them (so nobody has to go by colour alone), black and white key pegs, and the
// code under a lid. Rows climb towards the lid; the row being filled is lit.
// Board picture: mastermind-rows.webp, 4 rows of 6.6 x 1 units, hollows at 1.55, 2.62,
// 3.69 and 4.76, key holes at 5.85 +/- .17.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, F=H+'.mk ', SF='TableSerif,Georgia,serif', INK='#2b1a10', i;
var KIND=[['Rose','192, 112, 112','rose'],['Fern','74, 124, 53','green'],['Sunflower','200, 168, 75','amber'],['Bluebell','74, 122, 170','blue'],['Mushroom','155, 89, 182','violet'],['Ember','199, 106, 48','red']];
var PLATE='font:600 14px/1.1 '+SF+'!important;letter-spacing:0!important;color:#ffeccb!important;border-radius:12px!important;border:1px solid #b98a3e!important;background:linear-gradient(180deg,#6d4326,#54301a 48%,#432512)!important;box-shadow:inset 0 1px 0 rgba(255,226,170,.28),0 2px 5px rgba(0,0,0,.45)!important;text-shadow:0 1px 1px rgba(0,0,0,.6)!important';
var PAPER='background:linear-gradient(105deg,rgba(255,250,232,.65),rgba(255,250,232,0) 45%,rgba(120,80,30,.13)),#f3e5c4 url('+D+'felt.webp) 0 0/190px!important;background-blend-mode:normal,soft-light!important;box-shadow:0 2px 0 #e2d2ab,0 3px 0 #a58f62,0 8px 14px 1px rgba(0,0,0,.55)!important';
var css=''
  +H+'#fg-ag>.bk-notes{order:2}'+H+'#fg-ag>.bk-room{order:3}'+H+'.mm-hud{display:none!important}'
  +H+'.bk-notes{gap:5px!important;padding-bottom:5px}'+H+'#fg-ag>.gm{order:1;height:0!important;overflow:visible!important;z-index:3}'+H+'.bk-say #MMstats{visibility:hidden}'
  // daily or random, and the small print
  +H+'.mm-tabs{order:1;margin:0!important;padding:0!important;gap:7px!important;background:none!important;border:0!important;box-shadow:none!important;width:min(100%,300px)}'+H+'.mm-tabs .gb{flex:1;min-height:44px!important;font-size:15px!important;'+PLATE+'}'
  +H+'.mm-tabs .gb.mm-active{color:#2b1608!important;text-shadow:0 1px 0 rgba(255,240,200,.5)!important;border-color:#7d5a20!important;background:linear-gradient(180deg,#f0cf82,#d3a448 55%,#b98a3e)!important}'
  +H+'#MMstats{order:0;min-height:22px;margin:0!important;padding:0!important;background:none!important;border:0!important;font-size:14px!important;font-weight:600}'+H+'#MMstats *{color:inherit}'+H+'#MMstats strong{color:#ffd98a!important}'+H+'#MMstats>div+div{display:none!important}'
  +H+'.mm-dir{order:2;font-size:0!important;margin:0!important;padding:0!important;background:none!important;border:0!important;max-width:none!important;white-space:nowrap}'+H+'.mm-dir>strong,'+H+'.mm-dir>br{display:none}'+H+'.mm-dir>span{font:600 13px '+SF+'!important;margin:0 5px!important;color:#ffeccb;white-space:nowrap}'
  // the lid over the code
  +H+'.mk-lid{flex:none;box-sizing:border-box;position:relative;z-index:2;width:calc(var(--r)*6.6 + 28px);height:calc(var(--r)*1.3 + 6px);margin-bottom:-8px;display:flex;align-items:center;justify-content:flex-start;padding-left:calc(var(--r)*1.10 + 3px);gap:calc(var(--r)*.17);border-style:solid;border-width:9px 11px 13px 11px;border-image:url('+D+'tile-w.webp) 26 26 30 26 fill/9px 11px 13px 11px stretch;filter:drop-shadow(0 5px 5px rgba(0,0,0,.6))}'
  +H+'.mk-lid i{display:block;position:relative;width:calc(var(--r)*.90);height:calc(var(--r)*.90);border-radius:50%;font:700 calc(var(--r)*.58)/calc(var(--r)*.90) '+SF+';text-align:center;color:#4a2c0a;text-shadow:0 1px 0 rgba(255,240,200,.6);background:radial-gradient(circle at 34% 28%,#f8e2a4,#d2a549 55%,#8f6a28);box-shadow:inset 0 1px 1px rgba(255,248,220,.8),inset 0 -1px 2px rgba(80,50,10,.7),0 2px 3px rgba(0,0,0,.5)}'
  // the board
  +H+'.mk{flex:none;box-sizing:content-box;position:relative;width:calc(var(--r)*6.6);height:calc(var(--r)*var(--n));border:14px solid transparent;border-image:url('+D+'frame.webp) 51 fill/14px stretch;box-shadow:0 9px 18px rgba(0,0,0,.6);border-radius:4px}'
  +H+'.mk::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,0) 14px),linear-gradient(90deg,rgba(0,0,0,.30),rgba(0,0,0,0) 9px),url('+D+'mastermind-rows.webp) 0 100%/100% calc(var(--r)*4)}'
  +F+'#MMb{position:absolute!important;inset:auto 0 0 0;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:visible!important;display:flex;flex-direction:column-reverse;counter-reset:mmrow}'+F+'#MMb:empty::before{content:none!important}'
  +F+'.mmr{position:relative;height:var(--r);margin:0!important;padding:0!important;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;animation:none!important}'
  +F+'.mmr::before{position:absolute;left:0;width:calc(var(--r)*1.05);min-width:0!important;top:0;font:600 max(12px,calc(var(--r)*.40))/var(--r) '+SF+'!important;color:#f0cf8a!important;opacity:1!important;text-shadow:0 -1px 1px rgba(0,0,0,.8)}'
  +F+'.mmp{position:absolute!important;box-sizing:border-box;top:calc(var(--r)*.05);width:calc(var(--r)*.90)!important;height:calc(var(--r)*.90)!important}'
  // the row being filled
  +F+'#MMc{position:absolute!important;left:0;right:0;bottom:calc(var(--g)*var(--r));height:var(--r);max-width:none!important;margin:0!important;padding:0!important;display:block!important;border:0!important;border-radius:0!important;background:linear-gradient(90deg,rgba(255,214,130,.16),rgba(255,222,150,.13) 40%,rgba(255,214,130,.16))!important;box-shadow:inset 0 0 0 2px #e2b45c,0 0 8px rgba(255,200,110,.35)!important}'
  +F+'#MMc::before{content:counter(mmc);counter-reset:mmc calc(var(--g) + 1);position:absolute;left:0;width:calc(var(--r)*1.05);text-align:center;font:700 max(13px,calc(var(--r)*.46))/var(--r) '+SF+';color:#ffe2a0;text-shadow:0 1px 2px #000}'
  +H+'#fg-ag.mm-over #MMc{display:none!important}'
  // the pebbles; the signs on them are the game's own, in white enamel
  +H+'#fg-ag .mmp{border:0!important;border-radius:50%;background:none!important;box-shadow:none!important;overflow:visible!important;display:flex;align-items:center;justify-content:center;transition:transform .08s!important}'+H+'#fg-ag .mmp:active{transform:scale(.93)}'
  +H+'.mk-lid i[data-c]{display:flex;align-items:center;justify-content:center;overflow:visible}'+H+'.mk-lid svg,'+H+'.mmp svg{position:relative;width:62%!important;height:62%!important;top:-2%;filter:brightness(0) invert(1) drop-shadow(0 0 1px rgba(0,0,0,.9)) drop-shadow(0 1px 1px rgba(0,0,0,.55))!important}'+H+'#fg-ag .mm-empty svg{display:none}'
  +H+'.mk-lid i>div,'+H+'.mmp>div{font:700 max(17px,calc(var(--r)*.52))/1 '+SF+'!important;color:#fff!important;text-shadow:0 0 2px #000,0 1px 2px rgba(0,0,0,.9)!important}'+H+'.mm-pal .mmp>div{font-size:27px!important}'
  // key pegs: black for right place, white for right sign in another place
  +F+'.mm-fb{position:absolute;left:calc(var(--r)*5.50);top:calc(var(--r)*.15);width:calc(var(--r)*.70)!important;height:calc(var(--r)*.70);margin:0!important;display:grid!important;grid-template:1fr 1fr/1fr 1fr;gap:0!important;place-items:center}'
  +H+'.mm-fb-dot{width:calc(var(--r)*.27)!important;height:calc(var(--r)*.27)!important;box-sizing:border-box;border:0!important;box-shadow:none!important;background:none!important;border-radius:50%}'
  +H+'.mm-dir .mm-fb-dot{width:14px!important;height:14px!important;flex:none}'
  +H+'.mm-fb-dot.exact{background:radial-gradient(circle at 34% 28%,#9a96a0,#26242b 42%,#0c0b0e)!important;box-shadow:0 0 0 1.5px #f0dcb0,1px 2px 3px 1px rgba(0,0,0,.7)!important}'+H+'.mm-fb-dot.close{background:radial-gradient(circle at 34% 28%,#fff,#f6eedb 50%,#cdbf9f)!important;box-shadow:0 0 0 1px rgba(60,34,14,.8),1px 2px 3px 1px rgba(0,0,0,.6)!important}'
  // the dish of pebbles
  +H+'.mm-pal{flex:none;box-sizing:border-box;width:min(100%,400px)!important;max-width:none!important;height:66px;margin:11px 0 0!important;padding:0 8px!important;gap:0!important;flex-wrap:nowrap!important;justify-content:space-around!important;align-items:center;border:2px solid #b98a3e!important;border-radius:16px!important;background:radial-gradient(ellipse at 30% 0,rgba(255,226,150,.22),rgba(0,0,0,0) 70%),#2a5640 url('+D+'felt.webp) 0 0/128px!important;background-blend-mode:normal,soft-light!important;box-shadow:inset 3px 5px 9px rgba(0,0,0,.6),0 0 0 4px #4a2a16,0 5px 10px 4px rgba(0,0,0,.5)!important}'
  +H+'#fg-ag .mm-pal .mmp{width:56px!important;height:56px!important;min-width:0!important}'+H+'#fg-ag.mm-over .mm-pal{display:none!important}'
  // the buttons
  +H+'.gcr{padding:0!important}'+H+'.gcr>div{padding:0!important;gap:6px!important;flex-wrap:nowrap!important;width:100%}'
  +H+'.gcr .gb,'+H+'#fg-ag .gcr .gb-new{flex:1 1 0!important;min-width:0!important;min-height:52px!important;height:52px;padding:0 3px!important;font-size:13px!important;white-space:normal;'+PLATE+'}'
  +H+'#fg-ag .gcr .gb[onclick="_MMG()"]{flex-grow:1.35!important;font-size:17px!important;animation:none!important}'
  +H+'#fg-ag.bk-ready .gcr .gb[onclick="_MMG()"]{color:#fff7e2!important;border-color:#d9b25c!important;background:linear-gradient(180deg,#3f8a55,#2d6b41 55%,#235634)!important}'
  // the end: a slip of paper where the dish was
  +H+'#MMresult{flex:none;width:min(100%,400px)!important;max-width:none!important;margin:11px 0 0!important;padding:0!important;box-sizing:border-box}'
  +H+'.mm-card{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 10px;border:0!important;border-radius:4px!important;padding:10px 14px!important;text-align:left!important;animation:none!important;'+PAPER+'}'
  +H+'.mm-card>div{font:600 14px/1.25 '+SF+'!important;letter-spacing:0!important;color:#6a5238!important;margin:0!important;padding:0!important;grid-column:1}'+H+'.mm-card strong{color:#8c2c1e!important}'
  +H+'.mm-card>div:first-child{font-size:20px!important;color:'+INK+'!important}'+H+'.mm-card>div[style*="1.1rem"]{display:none}'+H+'.mm-card .mm-code-chips{font-size:14px;gap:2px 8px;justify-content:flex-start}'+H+'.mm-card .mm-code-chip{border:0;padding:0;background:none;box-shadow:none;color:#5a2a12!important;font:600 14px '+SF+'}'
  +H+'.mm-card>div:has(>button){grid-area:1/2/5/3;display:flex;flex-direction:column;gap:6px!important}'+H+'.mm-card .gb{min-width:104px;min-height:46px!important;padding:0 10px!important;'+PLATE+'}'
  +'@media (orientation:portrait) and (max-height:720px){'+H+'#MMstats{display:none!important}'+H+'.mm-dir{order:0}'+H+'.bk-say .mm-dir{visibility:hidden}'+H+'.mm-pal{height:60px;margin-top:9px!important}'+H+'#fg-ag .mm-pal .mmp{width:50px!important;height:50px!important}}'
  +'@media (orientation:landscape) and (max-height:520px){'+H+'#fg-ag>.bk-room{flex-direction:row!important;gap:18px;padding-left:156px!important;box-sizing:border-box}'
  +H+'.mk-side{flex:0 1 250px;min-width:0;display:flex;flex-direction:column;align-items:center}'+H+'.mk-lid{--r:34px;margin:0 0 14px}'
  +H+'.mm-pal{height:auto;flex-wrap:wrap!important;width:210px!important;padding:6px!important;margin:0!important}'+H+'#fg-ag .mm-pal .mmp{margin:2px 4px}'+H+'#MMresult{margin:0!important}'+H+'.mm-card{display:block}'+H+'.mm-card>div:has(>button){margin-top:8px!important}'
  +H+'.gcr>div{flex-direction:column}'+H+'.gcr .gb,'+H+'#fg-ag .gcr .gb-new{flex:0 0 48px!important;width:100%;min-height:48px!important;height:48px}'
  +H+'.mm-tabs{flex-wrap:nowrap;width:156px;gap:5px!important}'+H+'.mm-tabs .gb{padding:0 2px!important;font-size:14px!important;min-width:74px!important}'+H+'.mm-dir{white-space:normal}'+H+'.mm-dir>span{white-space:normal;margin:0 0 4px!important}'+H+'#fg-ag>.gm{height:auto!important;top:auto!important;bottom:10px}'+H+'#fg-ag>.bk-notes{top:78px!important;width:150px!important}}';
for(i=0;i<4;i++)css+=F+'.mmp:nth-child('+(i+1)+'){left:calc(var(--r)*'+(1.10+1.07*i).toFixed(2)+')}';
for(i=0;i<6;i++)css+=H+'#fg-ag .mmp[style*="rgb('+KIND[i][1]+')"],'+H+'.mk-lid i[data-c="'+i+'"]{'+K.pebble(KIND[i][2])+'!important}'+H+'.mk-lid i[data-c="'+i+'"]{box-shadow:none;color:transparent;text-shadow:none}';
var room=null, lid=null, mk=null, side=null;
function build(ag){
  room=ag.querySelector('.bk-room'); var b=document.getElementById('MMb'), c=document.getElementById('MMc'), p=ag.querySelector('.mm-pal'), r=document.getElementById('MMresult'); if(!room||!b||!c||!p||!r)return false;
  mk=document.createElement('div'); mk.className='mk'; lid=document.createElement('div'); lid.className='mk-lid'; lid.setAttribute('aria-hidden','true'); lid.innerHTML='<i>?</i><i>?</i><i>?</i><i>?</i>'; side=document.createElement('div'); side.className='mk-side';
  room.appendChild(mk); mk.appendChild(b); mk.appendChild(c); side.appendChild(p); side.appendChild(r); room.appendChild(side); return true;
}
function kindOf(e){ var s=e.getAttribute('style')||'', n; for(n=0;n<6;n++)if(s.indexOf('rgb('+KIND[n][1]+')')>=0)return n; return -1; }
// what lies under the lid once the round is over: the winning row, or the names the game gives
function code(){
  var card=document.querySelector('#MMresult>*'), o=[], n, m; if(!card)return null;
  if(card.textContent.indexOf('Cracked')>=0){ var e=document.querySelectorAll('#MMb .mmr:last-child .mmp'); for(n=0;n<e.length;n++)o.push(kindOf(e[n])); }
  else{ m=card.textContent.match(/Rose|Fern|Sunflower|Bluebell|Mushroom|Ember/g)||[]; for(n=0;n<4&&n<m.length;n++)for(var j=0;j<6;j++)if(KIND[j][0]===m[n])o.push(j); }
  return o.length===4?o:null;
}
function set(e,k,v){ if(e.style.getPropertyValue(k)!==String(v))e.style.setProperty(k,v); }
K.add('mastermind',{
  lock:{fill:true}, stage:'#MMb',
  dress:function(ag){
    if(!mk||!mk.isConnected){ if(!build(ag))return; }
    var no=ag.querySelectorAll('.bk-notes>div:not([class]):not([id])'), x; for(x=0;x<no.length;x++)if(no[x].textContent.indexOf('Crack the hidden')>=0)no[x].className='mm-dir';
    var land=window.matchMedia&&matchMedia('(orientation:landscape) and (max-height:520px)').matches, host=land?side:room, n, m, r, h;
    if(lid.parentNode!==host)host.insertBefore(lid,host.firstChild);
    m=/\/\s*(\d+)/.exec((ag.querySelector('.gu-left')||ag).textContent); n=m?+m[1]:10;
    var over=!!document.querySelector('#MMresult>*'); h=room.clientHeight;
    r=land?(h-34)/n:Math.min((h-30-(side.offsetHeight||66)-24)/(n+1.3),(room.clientWidth-34)/6.6,54); r=Math.floor(r*4)/4;
    set(room,'--r',r+'px'); set(room,'--n',n); set(room,'--g',document.getElementById('MMb').children.length);
    var cur=document.getElementById('MMc'); ag.classList.toggle('bk-say',!!(ag.querySelector('.gm')||cur).textContent.trim()&&!land); ag.classList.toggle('bk-ready',!over&&cur.children.length===4&&cur.innerHTML.indexOf('200,188,160')<0);
    var c=over?code():null, e=lid.children, k; for(k=0;k<4;k++){ if(c){ if(e[k].getAttribute('data-c')!==String(c[k])){ e[k].setAttribute('data-c',c[k]); e[k].innerHTML=ag.querySelectorAll('.mm-pal .mmp')[c[k]].innerHTML; } }else if(e[k].hasAttribute('data-c')){ e[k].removeAttribute('data-c'); e[k].textContent='?'; } }
    var b=ag.querySelectorAll('.gb'), t, w; for(k=0;k<b.length;k++){ t=b[k].textContent; w=t.replace(/^[^A-Za-z]+/,''); if(/^[A-Z :]+$/.test(w))w=w.charAt(0)+w.slice(1).toLowerCase().replace(/: [a-z]/,function(q){ return q.toUpperCase(); }); if(w!==t)b[k].textContent=w; }
  },
  reg:{ sound:'stone', land:0.02 },
  css:css
});
})();
