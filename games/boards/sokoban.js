// Sokoban on the game table: a wooden garden toy seen from above. A skin only: see games/_boards.js.
// The game (games/_inline/sokoban.js) draws every square anew after each step with one or two pictures;
// dress() reads which pictures they are and the css below lays the carved ones over them.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, HL='html.cd-lamp.shell-locked-fill #fg-ag ', D=K.D, S=H+'#SK ', B=D+'soko-bits.webp', walls='';
function kind(im){ var m=/([a-z-]+)\.(png|webp)/.exec(im.getAttribute('src')||''); return m?m[1]:''; }
function bit(i){ return 'background:url('+B+') '+(i*25)+'% 0/500% 100% no-repeat'; }
// the squares outside the hedge are bare table felt, not floor: walk inward from the edge
function outside(k,w,h){ var o=[], q=[], i, j, x, y; for(i=0;i<k.length;i++){ x=i%w; y=Math.floor(i/w); if((!x||!y||x===w-1||y===h-1)&&k[i]!=='w'){ o[i]=1; q.push(i); } }
  while(q.length){ i=q.pop(); x=i%w; y=Math.floor(i/w); [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].forEach(function(p){ j=p[1]*w+p[0]; if(p[0]<0||p[1]<0||p[0]>=w||p[1]>=h||o[j]||k[j]==='w')return; o[j]=1; q.push(j); }); } return o; }
function arrow(r){ return "url(\"data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#ffe9b0'/><stop offset='.5' stop-color='#e2b45c'/><stop offset='1' stop-color='#a4772b'/></linearGradient></defs><g transform='rotate("+r+" 20 20)'><path d='M21 9.500l11 11.500h-6v11H16V21h-6z' transform='translate(.800 1.400)' fill='#1c0c03' opacity='.6'/><path d='M20 8l11 11.500h-6v11H15v-11H9z' fill='url(#g)' stroke='#fff0c4' stroke-width='.700' stroke-linejoin='round'/></g></svg>").replace(/'/g,'%27')+"\")"; }
var MSG=/^(⬅️|↩️|⏭️|📋|⟳|🎮)\s*/;
K.add('sokoban',{
  lock:{fill:true}, stage:'#SK',
  dress:function(ag){
    var g=ag.querySelector('#SK'), row=ag.querySelector('.gcr'), rm=ag.querySelector('.bk-room'), b=ag.querySelector('button[onclick^="_SKM"]'), i, e, t; if(!g||!rm)return;
    var pad=b&&b.parentNode; if(pad&&!pad.classList.contains('sk-pad')){ pad.classList.add('sk-pad'); ag.insertBefore(pad,row); }
    e=ag.querySelectorAll('.gcr .gb'); for(i=0;i<e.length;i++){ t=e[i].textContent.replace(MSG,''); if(t!==e[i].textContent)e[i].textContent=t; }
    var c=g.children, n=c.length, w=parseInt((/repeat\((\d+)/.exec(g.style.gridTemplateColumns)||[])[1],10)||1, h=Math.round(n/w), k=[], im;
    if(!n||c[0].hasAttribute('data-bk')){ return; }
    for(i=0;i<n;i++){ im=c[i].querySelectorAll('img,svg'); t=im.length?kind(im[im.length-1]):''; k[i]=t==='wall'?'w':t==='crate'?'p':t==='planted'?'b':t==='target'?'t':t==='player'?(kind(im[0])==='target'?'d':'c'):'f'; }
    g.style.setProperty('--cols',w); g.style.setProperty('--rows',h);
    var o=outside(k,w,h);
    for(i=0;i<n;i++){ e=c[i]; e.setAttribute('data-bk',o[i]?'o':k[i]); e.style.setProperty('--v',(i*7+Math.floor(i/w)*3)%4); im=e.querySelectorAll('img,svg');
      if(!o[i]&&im.length&&k[i]!=='w'&&k[i]!=='f'&&k[i]!=='t')im[im.length-1].setAttribute('data-m',k[i]==='c'||k[i]==='d'?'cat':'pot'); }
    skin();
  },
  reg:{ sound:'wood', lift:0, stag:0, items:function(ag){ return K.pieces('#SK [data-m]',function(e){ return e.getAttribute('data-m'); })(ag); } },
  css:H+'#SK{--cols:5;--rows:5;--u:min((100cqw - 22px)/var(--cols),(100cqh - 24px)/var(--rows),92px);flex:none;position:relative;width:auto!important;max-width:none!important;grid-template-columns:repeat(var(--cols),var(--u))!important;grid-auto-rows:var(--u);gap:0!important;padding:7px!important;margin:0!important;border:4px solid #4a2a16!important;border-radius:12px!important;'
  +'background:#2f5a41 url('+D+'felt.webp) 0 0/128px 128px!important;background-blend-mode:soft-light!important;box-shadow:inset 0 3px 9px rgba(0,0,0,.55),0 0 0 1px #b98a3e,8px 12px 20px rgba(0,0,0,.5)!important;overflow:visible!important}'
  +S+'.skc{overflow:visible!important;border-radius:0!important;min-height:0!important;aspect-ratio:auto!important;background:none!important;border:0!important;box-shadow:none!important;transition:none!important;position:relative!important}'
  +S+'.skc>*{position:absolute!important;filter:none;opacity:1!important}'
  +S+'.skc>img:not([data-m]),'+S+'.skc>svg:not([data-m]){display:none!important}'
  // floor boards, a brass-ringed bed of earth, and the hedge blocks
  +S+'.skc:not([data-bk=o]):not([data-bk=w]){background:url('+D+'soko-floor.webp) calc(var(--v)*33.333%) 0/400% 100% no-repeat #b88f56!important}'
  +S+'.skc[data-bk=t]::before,'+S+'.skc[data-bk=b]::before,'+S+'.skc[data-bk=d]::before{content:"";position:absolute;inset:-15%;'+bit(4)+'}'
  +S+'.skc[data-bk=w]::before{content:"";position:absolute;inset:-15%;z-index:2;background:url('+B+') calc(var(--v)*25%) 0/500% 100% no-repeat;filter:drop-shadow(calc(var(--u)*.07) calc(var(--u)*.11) calc(var(--u)*.06) rgba(20,10,0,.55))}'
  // the cat, the pots and the planted bushes stand on it
  +S+'[data-m]{z-index:3;object-fit:contain!important;filter:drop-shadow(calc(var(--u)*.045) calc(var(--u)*.06) calc(var(--u)*.045) rgba(30,12,0,.55))!important;transition:none!important}'
  +S+'[data-bk=p] [data-m]{left:4%;top:-3%;width:92%!important;height:96%!important}'
  +S+'[data-bk=b] [data-m]{left:-2%;top:-10%;width:104%!important;height:104%!important}'
  +S+'[data-m=cat]{left:-3%;top:-6%;width:106%!important;height:106%!important;z-index:4}'
  // the four walnut keys
  +H+'.sk-pad{display:grid!important;grid-template-columns:repeat(3,64px)!important;grid-template-rows:repeat(2,54px)!important;gap:6px!important;margin:8px auto 6px!important;width:auto!important}'+H+'.sk-pad>div{display:none!important}'
  +H+'.sk-pad>button{width:auto!important;height:auto!important;margin:0!important;border:1px solid #b98a3e!important;border-radius:12px!important;box-shadow:inset 0 1px 0 rgba(255,226,170,.28),inset 0 -3px 4px rgba(0,0,0,.30),0 3px 6px rgba(0,0,0,.5)!important;touch-action:manipulation}'+H+'.sk-pad>button img{display:none!important}'
  +H+'.sk-pad>button:active{transform:translateY(2px);filter:brightness(1.2)}'
  +[['0,-1',2,1,0],['-1,0',1,2,270],['0,1',2,2,180],['1,0',3,2,90]].map(function(a){ return H+'.sk-pad>button[onclick="_SKM('+a[0]+')"]{grid-column:'+a[1]+'!important;grid-row:'+a[2]+'!important;background:'+arrow(a[3])+' 50%/40px 40px no-repeat,linear-gradient(180deg,#6d4326 0%,#54301a 48%,#432512 100%)!important}'; }).join('')
  +HL+'.gcr{display:grid!important;grid-template-columns:.8fr .8fr 1.1fr 1.3fr!important}'
  +'@media (orientation:landscape) and (max-height:520px){'+HL+'.gcr{display:flex!important}'+H+'.sk-pad{position:absolute!important;left:12px;bottom:12px;margin:0!important;grid-template-columns:repeat(3,54px)!important;grid-template-rows:repeat(2,54px)!important;z-index:4}'+H+'#SK{margin-left:36px!important;--u:min((100cqw - 214px)/var(--cols),(100cqh - 24px)/var(--rows),92px)}'+H+'.bk-room{align-items:center}'
  +H+'#fg-ag>.gu-bar{left:6px;width:172px;font-size:13px!important}'+H+'#fg-ag>.gu-bar .gu-left{white-space:nowrap;padding:0 9px}'+H+'#fg-ag>.gm{top:48px!important}}'
  // the level list and the end of a level
  +'html.cd-lamp #SKJOV{background:linear-gradient(rgba(26,12,4,.72),rgba(20,9,3,.86)),url('+D+'table.webp) 50% 0/560px auto!important}html.cd-lamp #SKJOV>div:first-child{font:600 20px TableSerif,Georgia,serif!important;color:#ffeccb!important}'
  +'html.cd-lamp #SKJOV .gb,html.cd-lamp #sk-win .gb{font:600 15px TableSerif,Georgia,serif!important;letter-spacing:0;color:#ffeccb!important;background:linear-gradient(180deg,#6d4326,#432512)!important;border:1px solid #b98a3e!important;border-radius:11px!important;box-shadow:inset 0 1px 0 rgba(255,226,170,.28),0 2px 5px rgba(0,0,0,.45)!important}html.cd-lamp #SKJOV .gb[style*="0.25"]{background:linear-gradient(180deg,#f0d08a,#c0923f)!important;color:#2b1608!important}'
  +'html.cd-lamp #sk-win{background:radial-gradient(ellipse at 45% 32%,rgba(30,14,5,.45) 0%,rgba(14,6,2,.84) 78%)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}'
  +'html.cd-lamp #sk-win .sk-card{width:min(86vw,340px);box-sizing:border-box;padding:16px 20px 20px;border-radius:16px;display:flex;flex-direction:column;align-items:center;gap:6px;background:#fbf4e2 url('+D+'felt.webp) 0 0/128px 128px;background-blend-mode:soft-light;box-shadow:0 0 0 1px #8f6a2a,0 0 0 5px #fbf4e2,0 0 0 6px #b98a3e,0 18px 44px rgba(0,0,0,.6);animation:ltDrop .5s cubic-bezier(.2,1.2,.35,1) both}'
  +'html.cd-lamp #sk-win .sk-card>img{width:180px!important;height:164px!important;margin-top:-54px;filter:drop-shadow(3px 5px 5px rgba(60,30,5,.45))!important}'
  +'html.cd-lamp #sk-win .sk-card>div{font-family:TableSerif,Georgia,serif!important;letter-spacing:0!important;text-shadow:none!important;color:#5a2a12!important;opacity:1!important}html.cd-lamp #sk-win .sk-card>div:nth-of-type(1){font-size:24px!important;font-weight:700}html.cd-lamp #sk-win .sk-card>div:nth-of-type(2){font-size:16px!important;color:#7b634b!important}'
  +'html.cd-lamp #sk-win .sk-card .gb{width:100%;min-height:50px!important}html.cd-lamp #sk-win .sk-card .gb:first-child{background:linear-gradient(180deg,#3f8a55,#276138)!important;border:1px solid #1b4a29!important;color:#fff7e2!important;font-size:17px!important}'
});
// the end card is hung on the page itself: give it the same sheet of paper as every other game's
function skin(){ var o=document.getElementById('sk-win'), c, i, k; if(!o||o.querySelector('.sk-card'))return; c=document.createElement('div'); c.className='sk-card'; k=[].slice.call(o.children); for(i=0;i<k.length;i++)c.appendChild(k[i]); o.appendChild(c); k=c.querySelectorAll('.gb'); for(i=0;i<k.length;i++)k[i].textContent=k[i].textContent.replace(MSG,''); }
})();
