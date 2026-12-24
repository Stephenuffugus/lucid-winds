// 2048 on the game table: lacquer and wood tiles in a carved walnut tray.
// A skin only: see games/_boards.js. Pictures: merge-tray.webp, merge-tiles.webp.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, W=H+'#Rb2 ', i;
// the tray picture is 4.6 units wide: a rim of .3, then 4 wells one unit apart, each .93
function u(n){ return 'calc(var(--w)*'+(n/4.6).toFixed(5)+')'; }
var V=[2,4,8,16,32,64,128,256,512,1024,2048], INK=['#4a2708','#fff1d6','#4a2708','#fff4e2','#fff4e2','#fff4e2','#fff4e2','#fff4e2','#4a2708','#ffd98a','#4a2505'], tiles='';
for(i=0;i<11;i++)tiles+=H+'#Rb2[data-th=grove] .t'+V[i]+'>div{background:url('+D+'merge-tiles.webp) '+(i*10)+'% 0/1100% 100% no-repeat}'
  +H+'#Rb2[data-th=grove] .t'+V[i]+' .tn{color:'+INK[i]+';text-shadow:'+(/^#4a/.test(INK[i])?'0 1px 0 rgba(255,246,214,.6)':'0 2px 2px rgba(30,8,0,.55)')+'}';
var AR='#fg-ag .gcr .gb[onclick*="_Rm"]';
function arrow(d,r){ return H+AR+'[onclick*="'+d+'"]::after{rotate:'+r+'deg}'; }
K.add('merge',{
  lock:{fill:true}, stage:'#Rb2', move:['.gb[onclick*="left"]','.gb[onclick*="\'up"]','.gb[onclick*="down"]','.gb[onclick*="right"]'],
  dress:function(ag){
    var b=ag.querySelector('#Rb2'); if(b&&!b.hasAttribute('data-th'))b.setAttribute('data-th','grove');
    var a=ag.querySelectorAll('.gb[onclick*="_Rm"]:not([aria-label])'); for(var i=0;i<a.length;i++)a[i].setAttribute('aria-label',/'(\w+)'/.exec(a[i].getAttribute('onclick'))[1]);
    var m=document.getElementById('_gm'), t=m&&m.textContent.replace(/^[^\w+]+/,''); if(m&&t!==m.textContent)m.textContent=t;
  },
  reg:{sound:'wood',land:0.05},
  css:H+'#Rb2{--w:min(100cqw + 8px,100cqh,560px);flex:none;width:var(--w)!important;height:var(--w);margin:0 -4px!important;padding:'+u(.335)+'!important;gap:'+u(.07)+'!important;box-sizing:border-box;border-radius:'+u(.09)+'!important;background:url('+D+'merge-tray.webp) 50% 50%/100.6% 100.6% no-repeat!important;box-shadow:9px 13px 20px rgba(0,0,0,.55)!important;overflow:visible!important;animation:none!important}'
  +W+'.t0{background:none!important}'
  +W+'.tc>div{border-radius:9%;filter:drop-shadow(2px 4px 3px rgba(10,3,0,.55))}'
  +W+'.tc:not(.t0){background:none!important;box-shadow:none!important}'
  +W+'.tn{position:relative;z-index:1;margin-top:-5%;font-family:TableSerif,Georgia,serif;font-weight:700;font-variant-numeric:lining-nums;letter-spacing:-.02em;line-height:1;pointer-events:none}'
  +tiles
  // a picture theme: its art stands on an ivory tile, the number on a small plate at the foot
  +H+'#Rb2:not([data-th=grove]) .tc>div{background:url('+D+'tile-i.webp) 0 0/100% 100% no-repeat}'
  +H+'#Rb2:not([data-th=grove]) .ti{inset:5% 16% 36%!important;opacity:1!important}'
  +H+'#Rb2:not([data-th=grove]) .tn{position:absolute;bottom:10%;margin:0;scale:.6;transform-origin:50% 100%;color:#3b1f08;transform-origin:bottom}'
  +W+'.tin-pop{animation:tkPop .2s ease-out!important}@keyframes tkPop{0%{scale:1}45%{scale:1.13}100%{scale:1}}'
  +H+AR+'{font-size:0!important;position:relative}'
  +H+AR+'::after{content:"";width:22px;height:22px;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 22 22\'%3E%3Cpath d=\'M13.5 4L6.5 11l7 7\' fill=\'none\' stroke=\'%23f0cf8a\' stroke-width=\'3.4\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E") 50% 50%/100% no-repeat}'
  +H+AR+'{display:flex;align-items:center;justify-content:center}'
  +arrow('up',90)+arrow('down',270)+arrow('right',180)
  +'@media (orientation:landscape) and (max-height:520px){'+H+'#fg-ag>.gcr{flex-direction:row!important;flex-wrap:wrap!important}'+H+'#fg-ag>.gcr .gb{flex:0 0 100%!important}'+H+AR+'{flex:0 0 calc(50% - 3px)!important;min-width:0!important}}'
  // the Themes page
  +H+'#RThemeOv{background:linear-gradient(rgba(26,12,4,.5),rgba(20,9,3,.75)),url('+D+'table.webp) 50% 0/560px auto!important;backdrop-filter:none!important}'
  +H+'#RThemeOv div{font-family:TableSerif,Georgia,serif!important}'
  +H+'#RThemeOv>div>div:first-child>div{font-size:20px!important;letter-spacing:0!important;text-transform:none;color:#ffeccb!important;font-weight:600}'
  +H+'#RThemeOv>div>div[onclick]{background:linear-gradient(180deg,#6d4326,#432512)!important;border:1px solid rgba(185,138,62,.6)!important;box-shadow:inset 0 1px 0 rgba(255,220,160,.25),0 3px 7px rgba(0,0,0,.4)}'
  +H+'#RThemeOv>div>div[style*="gold"]{border:2px solid #e9c677!important}'
  +H+'#RThemeOv [style*="0.62rem"],'+H+'#RThemeOv [style*=".62rem"],'+H+'#RThemeOv>div>div:last-child{font-size:13px!important;color:#f3dcb4!important;opacity:1}'
  +H+'#RThemeOv img[src*="plant-2048"]{content:url('+D+'tile-m.webp)}'
  +H+'#RThemeOv .gb{font:600 14px TableSerif,Georgia,serif!important;color:#ffeccb!important;background:linear-gradient(180deg,#6d4326,#432512)!important;border:1px solid #b98a3e!important;border-radius:11px!important;min-height:44px}'
});
})();
