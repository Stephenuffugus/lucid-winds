// Tower of Hanoi on the game table. A skin only: see games/_boards.js.
// Turned maple pegs in a walnut base, lacquered rings that lift over the pegs.
// Pictures, all baked from one place (28 degrees up): 1 unit = half the width of the
// widest ring; hanoi-base3/4.webp is 7.6 / 9.8 units wide and 5.4 tall with the pegs'
// feet 4.32 down; pegs stand 2.2 apart; one ring is .3179 tall; hanoi-rings.webp holds
// eight rings, the whole one at the left and, at the right, only what stands in front
// of the peg. The peg is drawn between the two, so a ring really sits around it.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, P=H+'#Hpan', S=P+' .hpegs', G=P+' .hpeg', R=P+' .hdk';
var SF='TableSerif,Georgia,serif', LV=.3179, UP=3.5, last=null, i;
var PLATE='font:600 15px '+SF+'!important;letter-spacing:0!important;color:#ffeccb!important;border-radius:12px!important;border:1px solid #b98a3e!important;background:linear-gradient(180deg,#6d4326,#54301a 48%,#432512)!important;box-shadow:inset 0 1px 0 rgba(255,226,170,.28),0 2px 5px rgba(0,0,0,.45)!important;text-shadow:0 1px 1px rgba(0,0,0,.6)!important';
var css=''
  // nothing scrolls here; without this some phones will not let a peg claim the finger
  +'html.cd-lamp.shell-locked,html.cd-lamp.shell-locked body{touch-action:none!important}'
  +H+'#fg-ag>.gu-bar{display:none!important}'
  +P+'{--w:7.6;--u:min(calc(105cqw/var(--w)),calc((100cqh - 112px)/5.1),96px);width:100cqw;height:100cqh;max-width:none!important;margin:0!important;padding:0!important;display:flex;flex-direction:column;align-items:center;animation:none!important}'+P+'::before{content:none!important}'+P+'[data-n="4"]{--w:9.8}'
  +S+'{order:2;flex:none;display:block!important;position:relative;width:calc(var(--u)*var(--w));height:calc(var(--u)*5.4);margin:calc(var(--u)*-.35) 0 auto;padding:0!important}'
  +P+' .hbase{inset:0!important;height:auto!important;border-radius:0!important;box-shadow:none!important;z-index:0;pointer-events:none;background:url('+D+'hanoi-base3.webp) 0 0/100% 100%!important}'+P+' .hbase::before{content:none}'
  +P+'[data-n="4"] .hbase{background-image:url('+D+'hanoi-base4.webp)!important}'
  +G+'{position:absolute!important;display:block!important;top:0;bottom:0;width:calc(var(--u)*2.2);max-width:none!important;border:0!important;min-height:0!important;padding:0!important;left:calc(var(--u)*(var(--w)/2 - 1.1 + (var(--p) - (var(--n) - 1)/2)*2.2))}'
  +P+'{--n:3}'+P+'[data-n="4"]{--n:4}'
  +P+' .hrod{position:absolute!important;left:0!important;bottom:0!important;top:0;width:100%!important;min-height:0!important;transform:none!important;border-radius:0!important;box-shadow:none!important;z-index:2;pointer-events:none;background:url('+D+'hanoi-pegs3.webp) calc(var(--u)*-1*(var(--w)/2 - 1.1 + (var(--p) - (var(--n) - 1)/2)*2.2)) 0/calc(var(--u)*var(--w)) 100% no-repeat!important}'
  +P+'[data-n="4"] .hrod{background-image:url('+D+'hanoi-pegs4.webp)!important}'
  +R+'{position:absolute!important;left:50%;top:calc(var(--u)*(4.32 - '+LV+'*(var(--l) + .5) - .6533));width:calc(var(--u)*2.24)!important;height:calc(var(--u)*1.3067)!important;margin:0 0 0 calc(var(--u)*-1.12)!important;background:none!important;box-shadow:none!important;border-radius:0!important;transform:none!important;animation:none!important;transition:none!important;z-index:auto!important;pointer-events:none}'
  +R+'::before,'+R+'::after{content:"";position:absolute;inset:0!important;border-radius:0!important;opacity:1!important;filter:none!important;pointer-events:none;background:url('+D+'hanoi-rings.webp) 0 calc(var(--k)*100%/7)/200% 800% no-repeat!important}'
  +R+'::before{z-index:1}'+R+'::after{z-index:3;background-position-x:100%!important}'
  +R+'.bk-on::before,'+R+'.bk-on::after{translate:0 calc(var(--u)*-1*('+UP+' - '+LV+'*(var(--l) + .5)))}'
  +G+'.sel::after{content:none!important}'
  // where a ring may go, and where it may not
  +G+'.drop-ok::before,'+G+'.drop-bad::before{inset:auto!important;left:8%!important;width:84%;height:calc(var(--u)*.86);top:calc(var(--u)*3.89)!important;border-radius:50%!important;z-index:0!important;background:radial-gradient(closest-side,rgba(255,226,140,.75),rgba(255,214,110,0))!important}'
  +G+'.drop-bad::before{background:radial-gradient(closest-side,rgba(226,60,40,.85),rgba(226,60,40,0))!important}'
  +P+' .hctrl{display:contents!important}'
  +P+' .hinfo{order:1;margin-top:auto;gap:18px!important;padding:5px 18px;border-radius:15px;background:rgba(18,8,2,.50);box-shadow:inset 0 0 0 1px rgba(240,204,124,.28);font:600 16px '+SF+'!important;color:#ffeccb!important;text-shadow:0 1px 1px rgba(0,0,0,.6)}'+P+' .hinfo strong{color:#ffd98a!important;font-size:18px}'+P+' .hinfo span span{color:#f3dcb4!important}'
  +P+' .hbtn-row{order:3;width:100%;max-width:460px;gap:7px!important;margin-bottom:3px}'
  +P+' .hb{flex:1 1 0;min-height:50px!important;'+PLATE+'}'+P+' .hb[disabled]{opacity:.62!important}'
  +H+'#fg-ag .gcr{align-items:center!important}'+H+'#fg-ag .gcr>span{flex:0 0 auto;font:600 15px '+SF+'!important;letter-spacing:0!important;color:#ffeccb!important;text-shadow:0 1px 2px #000;margin:0 6px 0 -2px}'
  +H+'#fg-ag .gcr .gsl{font-size:15px!important}'
  +'@media (orientation:landscape) and (max-height:520px){'+P+'{position:relative;width:calc(100cqw)!important;--u:min(calc(100cqw/var(--w)),calc(100cqh/4.75));justify-content:center}'+S+'{margin:calc(var(--u)*-.62) 0 0}'
  +P+' .hinfo{position:absolute;left:-132px;top:8px;z-index:4;flex-direction:column;gap:2px!important;align-items:flex-start;padding:7px 14px}'+P+' .hbtn-row{position:absolute;right:auto;left:-132px;bottom:8px;width:124px;flex-direction:column;z-index:4}'
  +H+'#fg-ag>.gm{top:6px!important;left:210px!important;width:300px!important;text-align:center!important}'+H+'#fg-ag>.bk-room{padding-left:140px!important;box-sizing:border-box}'+H+'#fg-ag .gcr>span{margin:-4px auto 0}}'
  // the last card
  +H+'#HwinOv{background:radial-gradient(ellipse at 45% 40%,rgba(70,36,14,.72),rgba(18,8,2,.95) 78%)!important}'+H+'#HwinOv *{font-family:'+SF+'!important;letter-spacing:0!important}'
  +H+'#HwinOv>div:first-child{font-size:0!important;width:120px;height:112px;filter:none!important;animation:none!important;background:url('+D+'trophy.webp) 50%/contain no-repeat}'
  +H+'#HwinOv>div:nth-child(2)>div{filter:drop-shadow(0 2px 3px #000)!important}'+H+'#HwinOv>div:nth-child(3){color:#ffe0a0!important;text-shadow:0 2px 4px #000!important}'
  +H+'#HwinOv>div:nth-child(4){font-size:16px!important}'+H+'#HwinOv>div:nth-child(4) span{color:#f3dcb4!important}'+H+'#HwinOv strong{color:#ffd98a!important}'
  +H+'#HwinOv button{min-width:200px;font-size:18px!important;color:#fff7e2!important;border:1px solid #d9b25c!important;border-radius:12px!important;background:linear-gradient(180deg,#3f8a55,#2d6b41 55%,#235634)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 3px 7px rgba(0,0,0,.5)!important}';
for(i=0;i<4;i++)css+=G+'[data-p="'+i+'"]{--p:'+i+'}';
for(i=0;i<8;i++)css+=G+'>.hdk:nth-child('+(i+2)+'){--l:'+i+'}';
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
// a ring travels up its peg, across, and down the next one; both halves move together
function fly(e,was,now,u){
  if(!e.animate||calm)return;
  var top=function(s){ return -(UP-LV*(now.l+.5))*u; }, y0=was.on?top():(now.l-was.l)*LV*u, y1=now.on?top():0, x0=(was.p-now.p)*2.2*u, k, d;
  if(x0){ var a=Math.abs(top()-y0)/u, c=Math.abs(top()-y1)/u, t=a*52+110+Math.abs(x0/u)*26+c*48; d=t; k=[{translate:x0+'px '+y0+'px',easing:'cubic-bezier(.3,0,.5,1)'},{translate:x0+'px '+top()+'px',offset:Math.max(.001,a*52/t),easing:'cubic-bezier(.4,0,.4,1)'},{translate:'0px '+top()+'px',offset:1-c*48/t,easing:'cubic-bezier(.5,0,.9,.7)'},{translate:'0px '+y1+'px'}]; }
  else{ d=170; k=[{translate:'0px '+y0+'px'},{translate:'0px '+y1+'px'}]; }
  try{ ['::before','::after'].forEach(function(q){ e.animate(k,{duration:d,easing:x0?'linear':'cubic-bezier(.3,0,.4,1)',fill:'backwards',pseudoElement:q}); }); }catch(x){}
}
function state(pan){ var o={}, e=pan.querySelectorAll('.hdk'), n; for(n=0;n<e.length;n++){ var g=e[n].parentNode; o[e[n].getAttribute('data-d')]={p:+g.getAttribute('data-p'),l:[].indexOf.call(g.children,e[n])-1,on:e[n].classList.contains('bk-on')?1:0,e:e[n]}; } return o; }
function hold(ev){   // the finger is down on a peg and nothing is held yet: its top ring comes up at once
  var pan=document.getElementById('Hpan'), g=ev.target&&ev.target.closest&&ev.target.closest('.hpeg'); if(!pan||!g||pan.querySelector('.bk-on'))return;
  setTimeout(function(){ var t=g.lastElementChild; if(!g.isConnected||!g.classList.contains('sel')||!t.classList.contains('hdk')||pan.querySelector('.bk-on'))return; var w=state(pan), k=t.getAttribute('data-d'); t.classList.add('bk-on'); w._x=0; last=(function(o,s){ s._e=o._e; s._m=o._m; return s; })(last||{},state(pan)); fly(t,w[k],last[k],pan.querySelector('.hpegs').offsetHeight/5.4); },0);
}
K.add('hanoi',{
  lock:{fill:true}, stage:'#Hpan',
  dress:function(ag){
    var pan=ag.querySelector('#Hpan'), n=pan.querySelectorAll('.hpeg').length, e=pan.querySelectorAll('.hdk'), m=e.length, i, t, s, d, u;
    if(pan.getAttribute('data-n')!==String(n)){ pan.setAttribute('data-n',n); last=null; }
    if(last&&last._e===pan.firstChild)return;
    for(i=0;i<m;i++)e[i].style.setProperty('--k',8-m+(+e[i].getAttribute('data-d')));
    t=pan.querySelector('.hpeg.sel>.hdk:last-child'); if(t)t.classList.add('bk-on');
    s=state(pan); u=pan.querySelector('.hpegs').offsetHeight/5.4;
    if(last&&last._m===m)for(d in s){ var w=last[d], c=s[d]; if(w&&w.p!=null&&(w.p!==c.p||w.l!==c.l||w.on!==c.on))fly(c.e,w,c,u); }
    s._e=pan.firstChild; s._m=m; last=s;
    if(!pan._bk){ pan._bk=1; var t0=0; document.addEventListener('touchstart',function(ev){ var g=ev.target.closest&&ev.target.closest('.hpeg'); t0=g&&g.querySelector('.hdk')?Date.now():0; },{capture:true,passive:true});
      // a tap on a peg with rings has already been played on touchend: its click must not play it again
      ag.addEventListener('click',function(ev){ if(Date.now()-t0<900&&ev.target.closest&&ev.target.closest('.hpeg'))ev.stopPropagation(); },true);
      ag.addEventListener('pointerdown',function(ev){ setTimeout(hold,0,ev); }); }
  },
  reg:{ sound:'wood', land:0.34 },
  css:css
});
})();
