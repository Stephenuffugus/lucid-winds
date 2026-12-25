// ═══ LUCID WINDS — Klondike Solitaire ═══
(function(){
'use strict';
var G=window._G;
var _e=G.e,_play=G.play,_playWin=G.playWin,ms=G.ms,mm=G.mm,mc=G.mc,say0=G.sm,sh=G.sh,_sr=G.sr,_st=G.st,_xt=G.xt;
// a line under the counters is read once, then it leaves the table alone
var hush=0;
function sm(t){
  var m=document.getElementById('_gm');say0(t);if(!m)return;clearTimeout(hush);m.classList.remove('lt-q');
  if(t)hush=setTimeout(function(){m.classList.add('lt-q');},6500);
}
// Card utilities (loaded by _cards.js)
var _cdMk=window._cdMk,_cdSh=window._cdSh,_cdEl=window._cdEl,_cdArt=window._cdArt;
var _cdRnk=window._cdRnk,_cdSuit=window._cdSuit,_cdIsRed=window._cdIsRed,_cdBackStyle=window._cdBackStyle;
var _SUIT_SYM=window._SUIT_SYM,_SUIT_CLR=window._SUIT_CLR,_RANK_SYM=window._RANK_SYM;
var _SUIT_NAME=window._SUIT_NAME,_CD_BASE=window._CD_BASE,_CD_BACK=window._CD_BACK;
var _cdDeckHtml=window._cdDeckHtml,_cdDeal=window._cdDeal;

var P=window.LW_PAT,S=window.LW_SOLVE,D=window.LW_DEALS;

function GKL(a){
  P=window.LW_PAT;S=window.LW_SOLVE;D=window.LW_DEALS;
  var tableau=[],stock=[],waste=[],fnd=[],sel=null,gameOver=false,moves=0,drawCount=1;
  var history=[]; // LIFO stack of pre-move snapshots for undo
  var log=[];     // the same moves as short words, kept between visits and played back
  var deal=0,kind='can',hints=0,unseen=24,paid={},plan=null,thinkId=0,finishId=0,told='';
  var SUITS=['spades','hearts','diamonds','clubs'],RANKS=['ace','2','3','4','5','6','7','8','9','10','jack','queen','king'];
  var lays=0,KEEP='lw_klondike_game',SET='lw_klondike_set';
  function nameOf(c){return RANKS[c.r]+' of '+SUITS[c.s];}
  function num(k){try{return parseInt(localStorage.getItem(k),10)||0;}catch(e){return 0;}}
  // ── THE DEAL (2026-08-21) ───────────────────────────────────────────────
  // Card by card, the real way: one to columns 1-7, then 2-7, then 3-7, down
  // to a single card in column 7. Twenty-eight steps in seven passes. Each pass
  // hands its own column the face-up capstone first, so the flip falls out of
  // the model: tableau[c][i] is face-up exactly when i===c. A tap skips it.
  // THE LAMP TABLE (a choice in the Style sheet; games/_table.js + _cards.js).
  window._cdLamp&&window._cdLamp({id:'klondike',cloth:'moss',redraw:function(){lkH={};rn();}});
  function lampNow(){return !!(window._cdLampOn&&window._cdLampOn());}
  var dealt=[0,0,0,0,0,0,0]; // cards revealed per column; the model is already complete
  var dealing=false,shuffling=false,dealHandle=null,laidCol=-1,laidIdx=-1,stockPop=false;
  function dealtTotal(){var n=0;for(var d=0;d<7;d++)n+=dealt[d];return n;}
  // sel = {src:'tab'|'waste'|'fnd', col:N, idx:N} or null
  ms(a,'<span class="kl-g" id="KLg1"><i></i><span>Moves <strong id="KLmv">0</strong> <span id="KLpar"></span></span></span> <span class="kl-g" id="KLg2"><i></i><span id="KLown"></span></span> <span class="kl-g"><i class="kl-bk"></i><span><strong id="KLdn">21</strong><span class="kl-dw"> down</span></span></span> <span class="kl-g kl-tm"><strong id="KLtm">0:00</strong></span><strong id="KLno" hidden>0</strong>');mm(a);
  var gd=document.createElement('div');gd.id='KLgd';gd.style.cssText='padding:0 10px;box-sizing:border-box;max-width:100%;';a.appendChild(gd);
  var _kc=mc(a);_kc.style.cssText='display:grid;grid-template-columns:repeat(2,1fr);gap:8px;max-width:360px;margin:6px auto;padding:0 6px;';
  // under the lamp the five controls lie in two rows (Hint, Undo, Finish over
  // New deal and Style) on the walnut rail, as shell.css meant them to
  if(!document.getElementById('kl-lamp-css')){
    var kst=document.createElement('style');kst.id='kl-lamp-css';
    kst.textContent='@media (orientation:portrait),(min-height:521px){html.cd-lamp.shell-locked-fill #fg-ag[data-game="klondike"] .gcr{grid-template-columns:repeat(6,minmax(0,1fr))!important;max-width:440px!important}html.lt-sc.shell-locked-fill #fg-ag[data-game="klondike"] .gcr{grid-template-columns:repeat(4,minmax(0,1fr))!important;max-width:380px!important;margin:4px auto 6px!important}html.lt-sc.shell-locked-fill #fg-ag[data-game="klondike"] .gcr>.gb{grid-column:auto!important}}'
    +'html.lt-sc #fg-ag .gcr.kl-fin #KLhint,html.lt-sc #fg-ag .gcr:not(.kl-fin) #KLautoBtn{display:none!important}html.lt-sc #fg-ag .gcr #KLautoBtn{order:-1}'
    +'.kl-g{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}.kl-g:empty,.kl-g[hidden]{display:none}html.lt-sc #fg-ag>.gu-bar .gu-left{display:flex;justify-content:center;gap:0;overflow:hidden;border-radius:15px;background:rgba(24,12,40,.74);box-shadow:0 0 0 1.500px rgba(255,236,203,.30),0 3px 6px rgba(16,6,28,.25)}html.lt-sc .kl-g{height:30px;line-height:30px;padding:0 9px;color:#fff3d8;text-shadow:none;font-weight:600}html.lt-sc .kl-g+.kl-g{border-left:1.500px solid rgba(255,236,203,.26)}'
    +'.kl-g>i{flex:0 0 auto;width:11px;height:11px;border-radius:50%;background:radial-gradient(circle at 34% 28%,#fff3c8,#f7c14a 50%,#b9771e)}.kl-g>i{background:none;box-shadow:inset 0 0 0 2px #f7c14a}.kl-g.off{color:#b7a8c8}html.lt-sc .kl-g.off strong,html.lt-sc .kl-g.off #KLpar{color:#b7a8c8!important}.kl-g.off>i{box-shadow:inset 0 0 0 2px #a796b8}html.lt-sc .kl-g.got{background:linear-gradient(180deg,#ffe08a,#f7b733);color:#3a1f0b}html.lt-sc .kl-g.got *{color:#3a1f0b!important}.kl-g.got>i{background:radial-gradient(circle at 34% 28%,#fff3c8,#c98a24 60%,#8a5510);box-shadow:none}.kl-g.won0>i{display:none}html.lt-sc .kl-g.lo,html.lt-sc .kl-g.lo strong,html.lt-sc .kl-g.lo #KLpar{color:#ffb14a!important}.kl-g.lo>i{box-shadow:inset 0 0 0 2px #ff9a3c}'
    +'html.lt-sc.shell-locked-fill #fg-ag[data-game="klondike"]>.gu-bar .gu-left{flex-wrap:nowrap!important;width:max-content!important;max-width:none!important;margin:0 auto}html.lt-sc .kl-bk{box-sizing:border-box;width:11px!important;height:15px!important;border-radius:2px!important;border:1.5px solid #fff3d8;background:repeating-linear-gradient(45deg,#c8873a 0 2px,#8a4f1c 2px 4px)!important;box-shadow:none!important}'
    +'@media (orientation:portrait){html.lt-sc #fg-ag .kl-g{padding:0 10px;gap:6px;font-size:14px}html.lt-sc .kl-dw{display:none}html.lt-sc #fg-ag>.gu-bar:has(#KLg2:not([hidden])) .kl-tm{display:none}}'
    +'#fg-ag .kl-turn{width:58%;height:auto;fill:none;stroke:#f0cf83;stroke-width:2.200;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 1px rgba(0,0,0,.6));pointer-events:none;margin-bottom:12px}#fg-ag .kl-cost{position:absolute;left:0;right:0;bottom:3px;text-align:center;white-space:nowrap;font-family:TableSerif,Georgia,serif;font-weight:600;font-size:.7rem;line-height:1.1;letter-spacing:-.03em;color:#ffe7ad;text-shadow:0 1px 2px rgba(0,0,0,.8);pointer-events:none}#fg-ag #KLmv em,#fg-ag .gu-bar em{font-style:normal;color:#f0cf83}'
    // lying down: the score goes up into the rail, the words under the homes, the buttons stand narrow, and the cards get the room
    +'@media (orientation:landscape) and (max-height:520px){html.cd-lamp.shell-locked-fill #fg-ag[data-game="klondike"]{grid-template-columns:minmax(0,1fr) 80px!important;column-gap:12px!important;position:relative}html.cd-lamp.shell-locked-fill #fg-ag[data-game="klondike"]>.gcr{width:80px!important;height:100%;gap:8px!important;justify-content:space-between!important}html.cd-lamp.shell-locked-fill #fg-ag[data-game="klondike"]>.gcr>.gb{flex:1 1 0!important;max-height:76px;height:auto!important;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:13px!important;line-height:1.1;padding:2px!important}html.lt-sc.shell-locked-fill #fg-ag[data-game="klondike"]>.gcr>.gb{max-height:none;min-height:0!important}html.lt-sc.cd-lamp.shell-locked-fill #fg-ag[data-game="klondike"]>.gcr>.gb svg{width:50px!important;height:50px!important;padding:11px}html.lt-sc.shell-locked-fill #fg-ag[data-game="klondike"]>.gu-bar{font-size:14px!important}html.cd-lamp.shell-locked-fill #fg-ag[data-game="klondike"]>.gcr>.gb svg{margin:0!important;width:24px!important;height:24px!important}html.cd-lamp.shell-locked-fill #fg-ag[data-game="klondike"]>.gu-bar{position:fixed!important;z-index:120;top:max(4px,env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);height:42px!important;line-height:42px!important;padding:0!important;font-size:17px!important;pointer-events:none}html.cd-lamp.shell-locked-fill #shell-mount:has(#fg-ag[data-game="klondike"]){z-index:51}html.cd-lamp.shell-locked-fill:has(#fg-ag[data-game="klondike"]) #shell-title{opacity:0!important}html.cd-lamp.shell-locked-fill #fg-ag[data-game="klondike"]>.gu-bar .gu-left{background:none!important;box-shadow:none!important}html.cd-lamp.shell-locked-fill #fg-ag[data-game="klondike"]>.gm{position:absolute!important;z-index:3;left:var(--kl-ml,auto);top:var(--kl-mt,auto);box-sizing:border-box;margin:0 0 0 -9px!important;max-width:none!important;width:calc(var(--kl-mw,150px) + 18px)!important;height:auto!important;white-space:normal!important;overflow:visible!important;padding:7px 10px!important;font-size:14px!important;line-height:1.28!important;text-align:center;pointer-events:none}}';
    document.head.appendChild(kst);
  }
  function btn(id,fn,ic,t){return '<button class="gb" type="button" id="'+id+'" onclick="'+fn+'()" style="min-height:48px;">'+P.icon[ic]+t+'</button>';}
  _kc.innerHTML=btn('KLhint','_KLHint','hint','Hint')+btn('KLundoBtn','_KLUndo','undo','Undo')+btn('KLautoBtn','_KLAuto','end','Finish')+btn('KLnew','_KLSheet','deal','New deal')+btn('KLstyle','_KLToggleStyle','style','Card style');
  P.css();

  // Snapshot the full game state so undo can restore it exactly. Every card is
  // a flat {s,r,up} object. Called before any mutation.
  function snapshot(){
    history.push(JSON.stringify({tableau:tableau,stock:stock,waste:waste,fnd:fnd,moves:moves,overs:overs}));trail[history.length-1]=look();
  }
  // the clock runs while a begun deal lies open, and rests with the page
  var secs=0,par=0,overs=0,undos=0,goal=null,trail=[],deep=0,ended=null,autoAt=-1;   // the deck turned over, moves taken back, what this deal asks for its third medal, the tables it went through, the furthest move paid for, the win sheet
  function clock(){var e=document.getElementById('KLtm');if(e)e.textContent=P.clock(secs);}
  var ticker=setInterval(function(){if(dealing||gameOver||!log.length||document.hidden||document.getElementById('LWPS'))return;secs++;clock();if(secs%5===0)keep();},1000);
  // THE ROAD (games/_roads.js): six tables of ten proved deals for each draw, from the gentlest to
  // the hardest a plain player still wins. A road deal carries its own par, its own limit for the
  // deck and the one thing that sets it apart. Three wins at a table open the next one, and the first deal of
  // every table can be tried at any time.
  var RM=window.LW_ROOMS,NEED=3,TIGHT=.88,seat=0,idle=0,wayFor=0;
  function dk(){return drawCount===3?3:1;}
  function roads(n){   // inside a table the gentler deals come first
    var R=(window.LW_ROADS||{})[n||dk()];if(!R)return {t:[list()],q:{}};
    if(!R.on){R.on=1;R.t.forEach(function(l){var o=l.slice();l.sort(function(a,b){return hard(R.q[a])-hard(R.q[b])||o.indexOf(a)-o.indexOf(b);});});}
    return R;
  }
  // how often a plain player wins it (games/_roads.js), in one word
  function hard(q){return !q?1:q[3]>=88?0:q[3]>=55?1:q[3]>=28?2:3;}
  function roadOf(no,n){return roads(n).q[no]||null;}
  function tableOf(no,n){var t=roads(n).t,i;for(i=0;i<t.length;i++)if(t[i].indexOf(no)>=0)return i;return -1;}
  function road(n){   // the tables open and the medals won; an older save starts with a table for every six wins it has
    n=n||dk();var k='lw_klondike_road'+n,r=P.load(k);
    if(!r||!r.p){r={o:Math.min(6,Math.floor(num('lw_klondike_w'+n)/NEED)+1),p:{}};P.save(k,r);}
    var t=roads(n).t;while(r.o<t.length&&wonAt(r,t[r.o-1])>=NEED)r.o++;
    return r;
  }
  function wonAt(r,t){var n=0,i;for(i=0;i<t.length;i++)if(r.p[t[i]]&1)n++;return n;}
  // the next deal still to be won: at this table after the one just played, else at any open table
  function ahead(n,at,not){
    var r=road(n),t=roads(n).t,i,j,l,k,o;
    for(j=0;j<r.o;j++){l=t[(at+j)%r.o];o=l.indexOf(not);for(i=1;i<=l.length;i++){k=l[(o+i+l.length)%l.length];if(k!==not&&!(r.p[k]&1))return k;}}
    return 0;
  }
  function count(){return moves+overs*3;}   // what par is measured against: a trip through the deck is not free
  // the first three deals of the first table leave eight moves more: a first game goes over the deck again
  function soft(no){var i=drawCount===1?roads().t[0].indexOf(no):-1;return i>=0&&i<3?8:0;}
  function parOf(no){var q=roadOf(no),i,l,o;if(q&&q[0])return (q[4]||Math.round(q[0]*TIGHT))+soft(no);i=list().indexOf(no);l=drawCount===3?D.kl3p:D.kl1p;o=drawCount===3?D.kl3r:D.kl1r;return i>=0&&l&&l[i]?Math.round(l[i]*1.35)+5+3*(o&&o[i]||0):0;}
  // the third medal is the deal's own (games/_goals.js): each table asks for one thing, and each
  // deal sets how much of it, from games that were really won. Deals off the tables ask for a
  // deck turned over only so often. An undone move is undone for the medal too.
  function times(n){return n===1?'once':n===2?'twice':n+' times';}
  function goalOf(no){
    var i=list().indexOf(no),l=drawCount===3?D.kl3r:D.kl1r,q=roadOf(no),g=((window.LW_GOALS||{})[dk()]||{})[no],k,n,u;
    if(!g&&(i<0||!l))return {k:'-',n:0,say:'',pin:'',tip:''};
    g=g||'o'+(q?q[1]:l[i]+1);k=g.charAt(0);n=+g.slice(1);
    if(k==='c')return {k:k,n:n,say:'Empty a column by move '+n,pin:'Empty a column by move '+n,plate:'Empty a column by '+n,tip:'column',yes:'A column is empty in time'};
    if(k==='t')return {k:k,n:n,say:'Empty two columns at once, with a card still face down',pin:'Two columns empty at once',plate:'Empty two columns',tip:'column',yes:'Two columns empty at once'};
    if(k==='l')return {k:k,n:n,say:'Turn every card face up with '+n+' home at most',pin:'All face up, '+n+' home at most',plate:'Home',tip:'hold back',yes:'Every card is up, and you held back'};
    if(k==='u')return {k:k,n:n,say:'Turn every card face up by move '+n,pin:'All face up by move '+n,plate:'All face up by '+n,tip:'face up',yes:'Every card is face up in time'};
    if(k==='f'){n='shdc'.indexOf(g.charAt(1));u=SUITS[n];return {k:k,n:n,say:'Bring all the '+u+' home before any other king',pin:u.charAt(0).toUpperCase()+u.slice(1)+' home first',plate:u.charAt(0).toUpperCase()+u.slice(1)+' home first',tip:u,yes:'The '+u+' are home first'};}
    return {k:'o',n:n,say:n?'Turn the deck over '+times(n)+' at most':'Win without turning the deck over',pin:n?'At most '+n+(n===1?' deck turn':' deck turns'):'Never turn the deck',plate:n?'Deck turned':'Never turn the deck',tip:'deck',yes:''};
  }
  // the table as the third medal sees it: the count, empty columns, backs, and the homes
  function look(){
    var z=0,d=0,c,i,h=[fnd[0].length,fnd[1].length,fnd[2].length,fnd[3].length];
    for(c=0;c<7;c++){if(!tableau[c].length)z++;for(i=0;i<tableau[c].length;i++)if(!tableau[c][i].up)d++;}
    return {n:count(),z:z,d:d,f:h,h:h[0]+h[1]+h[2]+h[3]};
  }
  function got(){   // 1 the third medal is safe, 0 still open, -1 gone (unless moves are taken back)
    var k=goal.k,n=goal.n,l,i,j,x;
    if(k==='-')return 0;if(k==='o')return overs>n?-1:gameOver?1:0;
    l=trail.slice(0,history.length);l.push(look());if(autoAt>=0)l=l.slice(0,autoAt+1);   // what Finish brings home earns no goal
    for(i=0;i<l.length;i++){
      x=l[i];
      if(k==='c'){if(x.z&&x.n<=n)return 1;if(x.n>=n)return -1;}
      else if(k==='t'){if(x.z>1&&x.d)return 1;if(!x.d)return -1;}
      else if(k==='f'){if(x.f[n]===13)return 1;for(j=0;j<4;j++)if(x.f[j]===13)return -1;}
      else if(k==='u'){if(!x.d)return x.n<=n?1:-1;if(x.n>n)return -1;}
      else if(k==='l'){if(!x.d)return x.h<=n?1:-1;}
    }
    return autoAt>=0||(k==='l'&&x.h>n)?-1:0;
  }
  function kept2(){return goal.k==='-'||got()>0;}
  // what Finish would come to: the count it ends on, and whether it leaves the goal behind
  function tail(way){
    var st=stock.length,ws=waste.length,o=0,i,n,k;
    for(i=0;i<way.length;i++){for(n=way[i].n;n>0;n--){if(!st){st=ws;ws=0;o++;}else{k=Math.min(drawCount,st);st-=k;ws+=k;}}if(way[i].k==='wf')ws--;}
    return {n:count()+way.length+o*3,lost:goal.k!=='-'&&(goal.k==='o'?overs<=goal.n&&overs+o>goal.n:got()===0)};
  }
  // how many moves are left to waste: every card still out needs one move home
  function slack(){return par?par-count()-left():99;}
  function dim(id,off){var b=document.getElementById(id);if(b){b.disabled=!!off;b.style.opacity=off?'0.45':'1';}return b;}
  function refresh(){
    var el=document.getElementById('KLmv');if(el)el.textContent=count();
    el=document.getElementById('KLno');if(el)el.textContent=deal;
    var dn=0;for(var c=0;c<7;c++)for(var i=0;i<tableau[c].length;i++)if(!tableau[c][i].up)dn++;
    el=document.getElementById('KLdn');if(el)el.textContent=dn;
    el=document.getElementById('KLpar');if(el)el.textContent=par?'of '+par:'';
    el=document.getElementById('KLg1');if(el)el.className='kl-g'+(!par?' won0':slack()<0?' off':gameOver?' got':slack()<4?' lo':'');
    el=document.getElementById('KLg2');if(el&&goal){var gt=got();el.hidden=!par||goal.k==='-';el.className='kl-g'+(gt<0?' off':gt?' got':'');document.getElementById('KLown').textContent=gt<0?'Goal missed':goal.k==='o'&&goal.n?'Deck turned '+overs+' of '+goal.n:goal.k==='l'?'Home '+look().h+' of '+goal.n:goal.plate;}
    clock();
    dim('KLhint',dealing||gameOver||finishId);
    dim('KLundoBtn',dealing||gameOver||!history.length);
    var way=!dealing&&!gameOver&&!finishId&&S.kl.finish(state(),drawCount),ok=!!way,b=dim('KLautoBtn',!ok),go=ok&&told!=='ready'&&tail(way);
    if(b){ b.classList.toggle('lw-ready',ok); _kc.classList.toggle('kl-fin',ok||!!finishId); }
    if(ok&&told!=='ready'){told='ready';sm(goal.k==='f'&&got()===0&&!dn?'Bring the '+goal.tip+' home yourself, then Finish':'Finish wins from here, '+go.n+' moves in all'+(go.lost?', no goal':''));}
  }
  // the table as the solver reads it; it is only told what the player has seen
  function id(c){return c.s*13+c.r;}
  function state(o){   // o: an older table (a snapshot) instead of the one that lies here
    var t=[],d=[],k=[],c,i,tb=o?o.tableau:tableau,st=o?o.stock:stock,ws=o?o.waste:waste,fd=o?o.fnd:fnd;
    for(c=0;c<7;c++){t[c]=[];d[c]=0;for(i=0;i<tb[c].length;i++){t[c].push(id(tb[c][i]));if(!tb[c][i].up)d[c]++;}}
    for(i=0;i<ws.length;i++)k.push(id(ws[i]));
    for(i=st.length-1;i>=0;i--)k.push(id(st[i]));
    return {t:t,d:d,k:k,w:ws.length,f:[fd[0].length,fd[1].length,fd[2].length,fd[3].length],u:o?(o.overs?0:st.length):Math.min(unseen,stock.length)};
  }

  // ═══ ONE MOVE ═══  m: {k:'d'} deck, {k:'tt',c,i,to}, {k:'tf',c}, {k:'wt',to}, {k:'wf'}, {k:'ft',s,to}
  function headOf(m){return m.k==='tt'?tableau[m.c][m.i]:m.k==='tf'?tableau[m.c][tableau[m.c].length-1]:m.k==='ft'?fnd[m.s][fnd[m.s].length-1]:waste[waste.length-1];}
  function legal(m){
    if(m.k==='d')return stock.length+waste.length>0;
    var c=headOf(m);if(!c||!c.up)return false;
    if(m.k==='tf'||m.k==='wf')return canPlaceOnFnd(c,c.s);
    if(m.k==='tt'&&m.c===m.to)return false;
    return !!tableau[m.to]&&canPlaceOnTab(c,m.to);
  }
  function act(m){
    var i,c,run;
    if(m.k==='d'){
      if(!stock.length){stock=waste.reverse();waste=[];overs++;for(i=0;i<stock.length;i++)stock[i].up=false;unseen=0;return;}
      for(i=Math.min(drawCount,stock.length);i>0;i--){c=stock.pop();c.up=true;waste.push(c);}
      unseen=Math.min(unseen,stock.length);return;
    }
    if(m.k==='tt'){run=tableau[m.c].splice(m.i);for(i=0;i<run.length;i++)tableau[m.to].push(run[i]);}
    else if(m.k==='tf'){c=tableau[m.c].pop();fnd[c.s].push(c);}
    else if(m.k==='wt')tableau[m.to].push(waste.pop());
    else if(m.k==='wf'){c=waste.pop();fnd[c.s].push(c);}
    else if(m.k==='ft')tableau[m.to].push(fnd[m.s].pop());
    if(m.c!=null){c=tableau[m.c];if(c.length&&!c[c.length-1].up)c[c.length-1].up=true;}
    moves++;
  }
  function word(m){return m.k==='tt'?'t'+m.c+'.'+m.i+'.'+m.to:m.k==='tf'?'f'+m.c:m.k==='wt'?'w'+m.to:m.k==='wf'?'h':m.k==='ft'?'b'+m.s+'.'+m.to:'d';}
  function unword(w){
    var x=w.slice(1).split('.'),k=w.charAt(0);
    if(k==='t')return {k:'tt',c:+x[0],i:+x[1],to:+x[2]};if(k==='f')return {k:'tf',c:+x[0]};if(k==='w')return {k:'wt',to:+x[0]};
    if(k==='h')return {k:'wf'};if(k==='b')return {k:'ft',s:+x[0],to:+x[1]};return {k:'d'};
  }
  function play(m){
    if(dealing||gameOver||!legal(m))return false;
    var was2=overs,s1=slack(),g1=got(),g2,say='',c=m.k==='d'?null:headOf(m),home=m.k==='tf'||m.k==='wf';
    follow(m);
    snapshot();act(m);log.push(word(m));sel=null;
    _play('tap');
    // a card fetched back from a top pile and sent home again earns once
    if(m.k!=='d'&&m.k!=='ft'&&!(home&&paid[id(c)])&&log.length>deep)_e('progress');deep=Math.max(deep,log.length);
    if(home)paid[id(c)]=1;
    if(m.k!=='d')idle=overs;
    g2=got();
    if(goal.k==='o'&&overs>was2)say=overs<goal.n?'Deck again: 3 moves. The goal allows '+(goal.n-overs)+' more':overs===goal.n?'Deck again: 3 moves. The goal allows no more':overs===goal.n+1?'Deck again: 3 moves. That goal is missed':'';
    else if(g1!==g2&&goal.k!=='-')say=g2>0?goal.yes+'. Now win':g2<0?(goal.k==='l'?'Over '+goal.n+' home. Tap a home to take one back':'Goal missed. Undo, or win for two medals'):'';
    else if(overs>was2&&overs===1)say='Deck again. Each time costs 3 moves';
    if(!say&&m.k==='d'&&par&&!stock.length&&waste.length&&slack()>=0&&slack()<3&&!finishId)say='One more deck turn loses par';
    if(!say&&s1>=0&&slack()<0&&!finishId)say='Par is out of reach. The win still counts';
    if(told!=='ready'||say)sm(say);
    if(checkWin()){rn();refresh();_kdWin();return true;}
    keep();rn();refresh();think();
    return true;
  }
  // kept between visits: the deal and the moves, nothing else
  function keep(){P.save(KEEP,gameOver||!log.length?null:{d:deal,n:drawCount,k:kind,h:hints,b:undos,t:secs,l:log.join(' ')});}
  function resume(){
    var g=P.load(KEEP);if(!g||!g.d||!g.l)return false;
    drawCount=g.n===3?3:1;kind=g.k||'any';lay(g.d);
    var w=g.l.split(' '),i,m;
    for(i=0;i<w.length;i++){m=unword(w[i]);if(!legal(m)){P.save(KEEP,null);return false;}if(m.k==='tf'||m.k==='wf')paid[id(headOf(m))]=1;snapshot();act(m);log.push(w[i]);}
    if(checkWin()){P.save(KEEP,null);return false;}
    deep=log.length;hints=g.h||0;undos=g.b||0;secs=g.t||0;return true;
  }

  function take(o){tableau=o.tableau;stock=o.stock;waste=o.waste;fnd=o.fnd;moves=o.moves;overs=o.overs||0;idle=overs;}
  window._KLUndo=function(){
    if(dealing||history.length===0||gameOver)return;
    finishId=0;P.close();
    var snap=JSON.parse(history.pop());log.pop();
    take(snap);undos++;if(history.length<=autoAt)autoAt=-1;
    sel=null;plan=null;told='';
    _play('tap');sm('');
    keep();rn();refresh();think();
  };
  // Finish: once sending every card home as it comes wins the game, the rest is only
  // fetching. It is played out by the rules (three at a time in Draw 3), one
  // card after another, and Undo stops it.
  window._KLAuto=function(){
    if(dealing||gameOver||finishId)return;
    var way=S.kl.finish(state(),drawCount);if(!way)return;
    P.close();sm('');if(autoAt<0&&got()===0&&goal.k!=='-'&&goal.k!=='o')autoAt=history.length;var me=finishId=Date.now(),i=0,n=way[0].n;refresh();
    (function step(){
      if(me!==finishId||gameOver)return;
      if(i>=way.length){finishId=0;refresh();return;}
      var m=way[i];
      if(n>0){n--;play({k:'d'});setTimeout(step,70);return;}
      if(!play(m.k==='tf'?{k:'tf',c:m.c}:{k:'wf'})){finishId=0;refresh();return;}
      i++;n=i<way.length?way[i].n:0;setTimeout(step,Math.max(70,130-i*2));
    })();
  };
  window._KLToggleStyle=function(){
    if(typeof window._cdToggleStyle!=='function'){if(window._toast)window._toast('The card styles are still loading. Try again in a moment.');return;}
    window._cdToggleStyle();rn();
  };
  window._cdActiveRn=function(){try{rn()}catch(e){}};

  // ═══ HINT, AND THE END OF THE ROAD ═══
  // The end of the road is judged with the player's eyes: face up cards, and
  // stock cards that have been turned. A hint looks for a line that wins and
  // keeps it, so following it never walks in a ring.
  function seek(cap,done,line){
    var me=++thinkId,q=line?S.kl.line(line,drawCount,cap):S.kl.search(state(),drawCount,cap);
    (function go(){
      if(me!==thinkId||gameOver||dealing)return;
      if(fingers&&fingers.held()){setTimeout(go,120);return;}
      var r=q.step(140);if(!r){setTimeout(go,12);return;}
      done(r);
    })();
  }
  function think(){
    thinkId++;if(unseen>0||finishId||gameOver)return;   // an unseen card is always a way on
    // the whole deck has gone by and nothing was played: say so when a way is still there
    seek(30000,function(r){if(r.stuck)stuck();else if(r.way&&r.way.length&&overs>idle&&stock.length<=drawCount&&wayFor!==overs&&told!=='ready'){wayFor=overs;sm(r.way[0].n||r.way[0].k==='draw'?'There is still a way on. Look at the deck again':'There is still a way on. Look at the columns');}});
  }
  // WHERE THE ROAD CLOSED: the latest table of this game from which a win is proved. Once a win
  // is out of reach it stays so, so half the moves are ruled out with each table that is tried.
  // It works in short slices and says nothing it has not proved.
  function lastOpen(ms,done){
    var me=++thinkId,lo=-1,hi=history.length,q=null,mid=0,end=Date.now()+ms,first=true;
    (function go(){
      if(me!==thinkId||gameOver||dealing)return;
      if(hi-lo<2||Date.now()>end){done(lo<0?0:history.length-lo);return;}
      if(!q){mid=first?0:(lo+hi)>>1;first=false;q=S.kl.line(state(JSON.parse(history[mid])),drawCount,6000);}
      var r=q.step(90);
      if(r){if(r.way)lo=mid;else{hi=mid;if(mid===0){done(0);return;}}q=null;}
      setTimeout(go,8);
    })();
  }
  function back(n){
    if(gameOver||dealing||!n||n>history.length)return;
    var snap;while(n-->0){snap=history.pop();log.pop();}
    take(JSON.parse(snap));undos++;if(history.length<=autoAt)autoAt=-1;sel=null;plan=null;told='';P.close();_play('tap');
    sm('A win is open from here. Look for another road');keep();rn();refresh();
  }
  function closed(title,text,after){
    var from=Date.now();sm(title);
    lastOpen(4200,function(n){
      setTimeout(function(){
        if(gameOver||dealing||document.getElementById('LWPS'))return;
        var rows=[];
        var at=n?JSON.parse(history[history.length-n]).moves||0:0;if(!at)n=0;
        if(n)rows.push({id:'back',t:n===1?'Go back one move':'Go back to move '+at,s:'A win was still open there',ic:'back',top:1,go:function(){back(n);}});
        if(history.length&&n!==1)rows.push({id:'undo',t:n?'Undo':'Take back a move',s:'The last one, and look again',ic:'undo',top:!n,go:function(){window._KLUndo();}});
        rows.push({id:'same',t:'Start over',s:'Deal '+deal+' from the start',ic:'again',go:function(){start(deal,kind);}});
        rows.push({id:'next',t:'New deal',ic:'deal',s:kind==='any'?'A fresh shuffle':'This one waits for you at the table',go:function(){fresh(kind==='day'?'can':kind);}});
        _play('buzz');
        P.sheet({title:title,text:text,rows:rows,mini:1,end:'Look at the table'});
      },Math.max(0,(after||0)-(Date.now()-from)));
    });
  }
  function stuck(){closed('No moves left',left()+' cards are still on the way home. Every road from here has been tried, the deck too.',650);}
  function left(){return 52-fnd[0].length-fnd[1].length-fnd[2].length-fnd[3].length;}
  function same(m,w){   // did the player do what the plan said next
    if(!w)return false;if(m.k==='d')return w.k==='draw'||w.n>0;
    if(w.n>0)return false;
    return m.k===w.k&&(m.k==='wf'||((m.k==='wt'||m.k==='ft'||m.k==='tt')&&m.to===w.to&&(m.k!=='tt'||(m.c===w.c&&m.i===w.i))&&(m.k!=='ft'||m.s===w.s))||(m.k==='tf'&&m.c===w.c));
  }
  function follow(m){
    if(!plan)return;var w=plan[0];if(!same(m,w)){plan=null;return;}
    if(m.k==='d'&&w.n>1){w.n--;return;}
    if(m.k==='d'&&w.k!=='draw'){w.n=0;return;}
    plan.shift();if(!plan.length)plan=null;
  }
  function q(g){return gd.querySelector('[data-g="'+g+'"]');}
  function colEl(c){var e=gd.querySelectorAll('[data-c="'+c+'"]');return e[e.length-1]||null;}
  // what the move is good for, in a few words
  function why2(m){
    var col=m.c!=null&&tableau[m.c],at=m.k==='tt'?m.i:col?col.length-1:0;
    if(m.k==='ft')return ', back from the top';
    if(col&&at>0&&!col[at-1].up)return ', to turn a card';
    return m.k==='tt'&&at===0?(king(state())?', to free a column for a king':', to free a column'):'';
  }
  // moves already on the table that turn a card over, or bring an ace or a two home: a hint
  // tries these before it sends anyone to the deck, as long as the deal can still be won after
  function king(s){   // a king in sight waits for an empty column
    var c,i;for(c=0;c<7;c++)if(!s.t[c].length)return false;
    if(s.w>0&&s.k[s.w-1]%13===12)return true;for(c=0;c<7;c++)for(i=Math.max(1,s.d[c]);i<s.t[c].length;i++)if(s.t[c][i]%13===12)return true;return false;
  }
  function near(){
    var s=state(),l=S.kl.moves(s,drawCount,true),out=[],i,m,x,h;
    for(i=0;i<l.length;i++){m=l[i];if(m.n)continue;x=m.k==='tf'?s.t[m.c][s.t[m.c].length-1]:m.k==='wf'?s.k[m.j]:99;h=m.k==='tt'&&m.i===0&&s.d[m.c]===0&&king(s);if(m.flip||h||x%13<2&&x<52||m.k==='wt'||m.k==='wf')out.push({m:m,v:(m.flip?1+s.d[m.c]:h?5:0)+(x<52?9:0)});}
    out.sort(function(a,b){return b.v-a.v;});return out;
  }
  function point(){
    var m=plan[0],c,els=[],to=null,dy=0,i,h;
    if(m.k==='draw'||m.n>0){
      if(m.k==='draw')sm(stock.length?(drawCount===3?'Turn the next cards of the deck':'Turn the next card of the deck'):'Turn the pile back over');
      else{   // say what the deck is being turned for, when the player has seen it lie there
        h=state();i=h.k.length-h.u;c=h.k[m.j];
        sm(c!=null&&m.j<i?'Turn the deck for the '+nameOf({s:(c/13)|0,r:c%13})+(m.n>1?', '+m.n+' turns':', one turn'):'Nothing better on the table. Turn the deck');
      }
      P.show([q('s')],null);return;
    }
    c=headOf(m);
    if(m.k==='tt')for(i=m.i;i<tableau[m.c].length;i++)els.push(q('t,'+m.c+','+i));
    else if(m.k==='tf')els.push(q('t,'+m.c+','+(tableau[m.c].length-1)));
    else if(m.k==='ft')els.push(q('f,'+m.s));
    else els.push(q('w'));
    if(m.k==='tf'||m.k==='wf'){to=q('f,'+c.s)||q('F,'+c.s);sm('Send the '+nameOf(c)+' home'+why2(m));}
    else{to=colEl(m.to);h=tableau[m.to].length;dy=h&&to?to.getBoundingClientRect().height*(!lampNow()?0.28:lampLand()?0.46:0.66):0;
      i=nameOf(c);i=i.charAt(0).toUpperCase()+i.slice(1);sm(h?i+' onto the '+nameOf(tableau[m.to][h-1])+why2(m):i+' to the empty column'+why2(m));}
    P.show(els,to,dy);
  }
  window._KLHint=function(){
    if(dealing||gameOver||finishId)return;
    if(sel){sel=null;rn();}
    hints++;
    var deck=plan&&(plan[0].k==='draw'||plan[0].n>0);
    if(plan&&!deck){point();return;}
    var l=near(),i=0;if(l.length||!plan)sm('Looking');
    (function each(){
      if(i>=l.length){if(plan)point();else far();return;}
      var m=l[i++].m;
      seek(1500,function(w){if(w.way){plan=[m].concat(w.way);point();}else each();},S.kl.apply(state(),m));
    })();
  };
  function far(){
    // first a line that ends in a win; when there is none, the next good step
    seek(6000,function(w){
      if(w.way&&w.way.length){plan=w.way;point();return;}
      seek(12000,function(r){
        if(r.way&&r.way.length&&!w.none){plan=r.way;point();}
        else if(r.stuck)stuck();
        else if(w.none){closed('This road is closed','The deal can no longer be won from here.');return;}
        else sm('No clear way from here. Undo a little, or turn the deck');
        if(unseen===0&&!r.stuck)setTimeout(think,1400);
      });
    },state());
  }

  // ═══ DEALS ═══
  function list(){return drawCount===3?D.kl3:D.kl1;}
  function fresh(k){var n=0;if(k==='can'){seat=Math.min(seat,road().o-1);n=ahead(dk(),seat,deal);}start(n||P.pick(k,list(),num('lw_klondike_w'+dk()),deal),k);}
  function lay(no){
    var ids=S.deck(no),deck=[],c,i,card,base=1e6+(++lays)*100;   // each card is known by its number from the start, so an undone card is the same card
    for(i=0;i<52;i++)deck.push({s:(ids[i]/13)|0,r:ids[i]%13,up:false,_k:base+i});
    deal=no;secs=0;idle=wayFor=0;par=parOf(no);goal=goalOf(no);overs=undos=deep=0;trail=[];ended=null;autoAt=-1;tableau=[];waste=[];sel=null;gameOver=false;moves=0;hints=0;unseen=24;paid={};plan=null;told='';
    history=[];log=[];fnd=[[],[],[],[]];thinkId++;finishId=0;
    for(c=0;c<7;c++){tableau[c]=[];for(i=0;i<=c;i++){card=deck.pop();card.up=(i===c);tableau[c].push(card);}}
    stock=deck;
  }
  function start(no,k){
    if(log.length>=5&&!gameOver&&no!==deal)P.runEnd('klondike');   // a begun deal left lying ends the row of wins
    kind=k;var at=tableOf(no);if(at>=0&&kind!=='day')seat=at;
    P.save(SET,{k:kind==='day'?'can':kind,n:drawCount,r:seat});if(RM)RM.sit(kind==='day'&&at>=0?at:seat);P.save(KEEP,null);
    sm('');lay(no);startDeal();
  }
  window._KLSheet=function(){
    if(finishId){finishId=0;refresh();}
    if(gameOver&&ended&&!ended.seen){ended.seen=1;ended.delay=0;window._lwGameEnd(ended);ended.seen=0;return;}   // from a look at the finished table back to the win
    choose();
  };
  // a deal with a few moves in it is not thrown away by one tap
  function leave(go){
    if(gameOver||log.length<5){go();return;}
    P.sheet({title:'Leave deal '+deal+'?',text:'You are '+count()+' moves in, with '+left()+' cards to bring home. A deal left unfinished is not kept'+(P.runOf&&P.runOf('klondike')>1?', and it ends your row of wins':'')+'.',
      rows:[{id:'stay',t:'Keep playing',s:'Back to the table',top:1,go:function(){}},{id:'leave',t:'Leave this deal',s:'And deal the other one',go:go}]});
  }
  function choose(){
    var at=kind==='day'?seat:tableOf(deal);
    RM.open({draw:dk(),seat:at<0?seat:at,deal:deal,need:NEED,road:road,
      tables:function(n){return roads(n).t;},
      facts:function(n,no){
        var was=drawCount,q=roadOf(no,n)||[0,0,8],b=road(n).p[no]||0,g,p;drawCount=n;g=goalOf(no);p=parOf(no);drawCount=was;
        return {tag:q[2],bits:b,hard:hard(q),best:(road(n).b||{})[no]||0,pins:['Win it',p+' moves or fewer',g.pin],kind:g.k==='f'?'f'+g.n:g.k,say:g.say};
      },
      next:function(n,t){var l=roads(n).t[t],r=road(n),i;if(l.indexOf(deal)>=0&&n===dk()&&!(r.p[deal]&1)&&!log.length)return deal;for(i=0;i<l.length;i++)if(!(r.p[l[i]]&1)&&l[i]!==deal)return l[i];return l[0];},
      day:function(n){return P.dayInfo('klondike'+n);},
      go:function(n,t,no){leave(function(){drawCount=n;seat=t;start(no,'can');});},
      any:function(n){leave(function(){drawCount=n;fresh('any');});},daily:function(n){leave(function(){drawCount=n;fresh('day');});},
      same:function(){leave(function(){start(deal,kind);});}});
  }

  // The model is already finished and correct. startDeal only controls how much
  // of it rn() is allowed to draw, so undo and the rules never see a half-built
  // table.
  function startDeal(){
    if(dealHandle)dealHandle.cancel();   // a deal still in flight must not lay cards into the new one
    P.close();dealt=[0,0,0,0,0,0,0];laidCol=-1;laidIdx=-1;stockPop=false;
    dealing=true;shuffling=true;rn();refresh();
    var order=[];
    for(var k=0;k<7;k++){for(var c=k;c<7;c++)order.push(c);}
    dealHandle=_cdDeal({
      steps:order, shuffleMs:700, stepMs:62,
      alive:function(){return dealing;},
      onShuffle:function(){shuffling=true;},
      onShuffleEnd:function(){shuffling=false;rn();},
      onStep:function(col){laidCol=col;dealt[col]++;laidIdx=dealt[col]-1;rn();},
      onDone:function(){stockPop=true;ready();}
    });
  }
  function ask(){var t=goal.say&&(goal.say.length>34?goal.pin:goal.say);return t?'The goal: '+t.charAt(0).toLowerCase()+t.slice(1):'Bring every suit home, ace to king';}
  function ready(){
    dealing=false;shuffling=false;laidCol=-1;laidIdx=-1;rn();refresh();
    if(log.length)return;
    var me=thinkId,first=!num('lw_klondike_w'),q=roadOf(deal);
    sm(first?'Send each suit home, ace up to king':kind==='any'&&!par?'Deal '+deal+', a fresh shuffle':ask());
    if(first||(q&&RM))setTimeout(function(){if(me===thinkId&&!log.length&&!gameOver&&!dealing&&!document.getElementById('LWPS'))sm(first?ask():RM.idea(q[2])[1]);},first?5200:6000);
  }
  function skipDeal(){if(!dealing)return;if(dealHandle)dealHandle.cancel();ready();}

  function _kdWin(){
    gameOver=true;finishId=0;thinkId++;P.save(KEEP,null);refresh();sm('');
    _play('win');_playWin();_e('game_win');_sr('klondike',{w:true,s:moves,lo:1});
    var w=num('lw_klondike_w')+1,dk=drawCount===3?'3':'1',b=num('lw_klondike_b'+dk),nb=!b||moves<b,run=kind==='day'?P.dayWon('klondike'+dk):0;
    try{localStorage.setItem('lw_klondike_w',String(w));localStorage.setItem('lw_klondike_w'+dk,String(num('lw_klondike_w'+dk)+1));if(nb)localStorage.setItem('lw_klondike_b'+dk,String(moves));}catch(e){}
    var tb=num('lw_klondike_t'+dk),row=P.runWin('klondike'),n=count(),aim=par||100,own=kept2(),low=n<=aim,last=0;if(!tb||secs<tb)try{localStorage.setItem('lw_klondike_t'+dk,String(secs||1));}catch(e){}
    var no=deal,kd=kind,at=tableOf(no),R=road(),T=roads().t,had=R.p[no]||0,opened=0,open0=R.o,all=own&&low,name=function(i){return RM.list[i].name;};
    if(at>=0){R.p[no]=had|1|(low?2:0)|(own?4:0);all=R.p[no]===7;while(R.o<6&&wonAt(R,T[R.o-1])>=NEED)R.o++;if(R.o>open0)opened=R.o-1;R.b=R.b||{};last=R.b[no]||0;if(!last||n<last)R.b[no]=n;P.save('lw_klondike_road'+dk,R);}
    var won=at<0?0:wonAt(R,T[at]),to=opened?ahead(drawCount,opened,no):ahead(drawCount,Math.min(seat,R.o-1),no),tt=to?tableOf(to):-1,q=to&&roadOf(to);
    var line='<span class="lwp-tot"><b>'+n+'</b> '+(overs?'moves in all':'moves')+(par?', '+(n<par?(par-n)+' under par':n>par?(n-par)+' over par':'right on par'):'')+(last&&n<last?'<br>Best on this deal, it was '+last:last?'<br>Your best on this deal is '+last:n>aim&&overs>1?'<br>'+overs+' deck turns cost '+overs*3+' of them':'')+'</span>'+P.pins('klondike',goal.k==='-'?[['Won',1],['Par '+aim,low]]:[['Won',1],[aim+' moves or fewer',low],[goal.pin,own,goal.k==='f'?'f'+goal.n:goal.k]]).html
      +(at<0?'':RM.shelf(T[at],R.p,no,opened?'':name(at)+' table, '+won+' of 10 won'+(at<5&&R.o===at+1?'. '+(NEED-won)+' more '+(NEED-won===1?'opens':'open')+' the '+name(at+1)+' table':''),at));
    var sub='Deal '+deal+', Draw '+dk+', '+P.clock(secs)+'. '+(row>1?row+' in a row. ':'')+(run?(run===1?'Deal of the day done':run+' days running'):w===1?'Your first win':w+' wins');
    ended={won:true,title:opened?'The '+name(opened)+' table is open':'Every suit is home',line:line,sub:sub,
      retry:function(){if(to&&kd!=='any'){seat=tt;start(to,'can');}else fresh(kd==='day'?'can':kd);},
      retryLabel:q&&kd!=='any'?RM.card(tt,to,opened?'On to '+name(tt):'Next deal',RM.idea(q[2])[0]):'Next deal',
      more:all||at<0?{label:'Choose a deal',go:function(){choose();}}:{label:'Again, for the '+(!own&&!low?'other medals':!own?'goal':'moves'),go:function(){start(no,kd);}},viewLabel:'Look at the table',delay:900};
    if(window._lwGameEnd)window._lwGameEnd(ended);
  }
  function checkWin(){for(var f=0;f<4;f++)if(fnd[f].length<13)return false;return true;}

  function canPlaceOnFnd(card,fi){
    // Foundation index fi IS the suit: the empty slot shows that suit's art
    return card.s===fi&&card.r===fnd[fi].length;
  }
  function canPlaceOnTab(card,ci){
    var col=tableau[ci];
    if(col.length===0)return card.r===12;
    var top=col[col.length-1];
    return top.up&&_cdIsRed(top.s)!==_cdIsRed(card.s)&&card.r===top.r-1;
  }

  // ═══ A CARD IS TAPPED ═══
  // It goes where it can: home first, else the one column that takes it. Two
  // columns that would both take it light up, and the next tap chooses.
  function from(g){   // the moves a held card has: {base, spots:[{to:'f'|column}]}
    var x=g.split(','),k=x[0],m,card,one,out=[],c,king=false;
    if(k==='w'){if(!waste.length)return null;card=waste[waste.length-1];one=true;}
    else if(k==='f'){card=fnd[+x[1]][fnd[+x[1]].length-1];if(!card)return null;one=true;}
    else if(k==='t'){card=tableau[+x[1]][+x[2]];if(!card||!card.up)return null;one=+x[2]===tableau[+x[1]].length-1;}
    else return null;
    if(one&&k!=='f'&&canPlaceOnFnd(card,card.s))out.push({to:'f',m:k==='w'?{k:'wf'}:{k:'tf',c:+x[1]}});
    for(c=0;c<7;c++){
      if(k==='t'&&c===+x[1])continue;if(!canPlaceOnTab(card,c))continue;
      out.push({to:c,m:k==='w'?{k:'wt',to:c}:k==='f'?{k:'ft',s:+x[1],to:c}:{k:'tt',c:+x[1],i:+x[2],to:c}});
    }
    return {card:card,k:k,c:+x[1],i:+x[2],spots:out};
  }
  function cardsOf(f){var els=[],i;if(f.k==='t')for(i=f.i;i<tableau[f.c].length;i++)els.push(q('t,'+f.c+','+i));else els.push(q(f.k==='w'?'w':'f,'+f.c));return els;}
  function tapCard(g){
    if(dealing||gameOver||finishId)return;
    var f=from(g),i,o,seen=false,x=g.split(',');
    if(sel){   // a choice is open: this tap may be the answer
      var was=sel;sel=null;
      for(i=0;i<was.spots.length;i++)if(String(was.spots[i].to)===(x[0]==='f'?'f':x[0]==='w'?'':x[1])){play(was.spots[i].m);return;}
      if(was.g===g){sm('');rn();return;}
      rn();
    }
    if(!f)return;
    o=[];for(i=0;i<f.spots.length;i++){   // two empty columns are one choice; a king that already lies at the foot stays
      if(f.spots[i].to!=='f'&&!tableau[f.spots[i].to].length){if(seen||(f.k==='t'&&f.i===0))continue;seen=true;}
      o.push(f.spots[i]);
    }
    if(f.k==='f'){
      if(!o.length){P.shake(cardsOf(f));sm('The '+nameOf(f.card)+' has no place on the table');return;}
      sel={g:g,k:f.k,c:f.c,i:f.i,s:f.card.s,spots:o};sm('Tap a column to take the '+nameOf(f.card)+' back');rn();return;
    }
    if(!o.length){P.shake(cardsOf(f));_play('click');sm(f.card.r===12?'A king needs an empty column':'The '+nameOf(f.card)+' has nowhere to go yet');return;}
    if(o[0].to==='f'||o.length===1){play(o[0].m);return;}
    sel={g:g,k:f.k,c:f.c,i:f.i,s:f.card.s,spots:o};_play('click');sm('Two places for the '+nameOf(f.card)+'. Tap one');rn();
  }
  function tapEmpty(c){if(sel)tapCard('e,'+c);}
  function tapStock(){if(dealing||gameOver||finishId)return;if(!play({k:'d'}))sm('The deck is empty');}

  // why a card let go over a place did not stay there
  function why(f,to){
    if(!f||!to)return '';var x=to.split(','),k=x[0],c,t,n=nameOf(f.card);
    if(k==='s'||k==='w')return 'Cards do not go back to the deck';
    if(k==='f'||k==='F'){
      if(f.k==='t'&&f.i<tableau[f.c].length-1)return 'Only the last card of a column can go up';
      c=fnd[f.card.s].length;return c?'The '+SUITS[f.card.s]+' want the '+RANKS[c]+' next':'Each top pile starts with its ace';
    }
    c=+x[1];if(f.k==='t'&&c===f.c)return '';t=tableau[c];
    if(!t.length)return 'Only a king fills an empty column';
    if(f.card.r===12)return 'A king needs an empty column';
    return 'The '+n+' needs a '+(_cdIsRed(f.card.s)?'black ':'red ')+RANKS[f.card.r+1];
  }

  // ═══ A CARD IS HELD ═══
  var fingers=P.hands(gd,{
    busy:function(){return dealing||gameOver||!!finishId;},
    busyTap:skipDeal,
    grab:function(){sm('');},   // the last answer is over once a new card is up
    play:_play,
    lift:function(g){
      var f=from(g);if(!f)return null;var spots=[],i,s,col,lit;
      for(i=0;i<f.spots.length;i++){
        s=f.spots[i];
        if(s.to==='f'){lit=q('f,'+f.card.s)||q('F,'+f.card.s);for(var n=0;n<4;n++)spots.push({el:q('f,'+n)||q('F,'+n),id:i,quiet:n!==f.card.s,lit:lit});}
        else{col=colEl(s.to);spots.push({el:col,id:i,tall:true,top:col.parentNode.getBoundingClientRect().top});}
      }
      return {els:cardsOf(f),spots:spots,drop:function(n){sel=null;play(f.spots[n].m);}};
    },
    miss:function(g,to){var w=why(from(g),to);if(w)sm(w);}
  });

  // The tallest card the lamp table can afford so the WORST Klondike column
  // still fits: a top row (1 card) plus a tableau column of up to one
  // face-down and thirteen face-up cards, which at the compressed peek below
  // is 1 + 2.28 card heights. Read from the layout once per render (renders
  // follow taps and deal steps, never animation frames).
  // A landscape phone under the lamp lays the table out the way a real one
  // is laid sideways: stock and waste down the left, the four foundations in
  // a square on the right, the tableau between. The top row's height goes
  // back to the cards (1 + 2.28 card heights instead of 2 + 2.28).
  function lampLand(){ return window.innerWidth>window.innerHeight&&window.innerHeight<=520; }
  function rn(){
    // Preserve the scrollable container's position across rebuilds — otherwise
    // every click that triggers rn() snaps the viewport back to the top.
    var _ag=document.getElementById('fg-ag');
    var _scrollY=_ag?_ag.scrollTop:0;
    gd.innerHTML='';
    // One-shot: the stock's landing pop must fire on exactly the render that
    // follows the deal, not on every render after it (rn() rebuilds the node,
    // so a sticky flag would restart the animation on every tap).
    var pop=stockPop;stockPop=false;
    // a card waiting for its choice: the places it could go light up
    var lit={},li;if(sel)for(li=0;li<sel.spots.length;li++)lit[sel.spots[li].to]=1;

    // Top row: stock, waste, spacer, 4 foundations
    var topRow=document.createElement('div');
    // Auto-fit: 7 tableau columns drive sizing; top-row spacer absorbs leftover.
    // Cap at 72 so landscape phones aren't swamped by huge cards.
    // Locked screen (22 Nov 2026, shell.js fill lock): the card is sized once
    // per screen so the worst column fits (_cdLockH), and a landscape phone
    // gets the lamp table's sideways arrangement (stock and waste left,
    // foundations right) on every deck, not only under the lamp.
    var LK=!!(window._cdLocked&&window._cdLocked());
    var LAND=LK&&lampLand();
    var lkKey=LK?(gd.clientWidth+'x'+(_ag?_ag.clientHeight:0)+(LAND?'L':'P')+(lampNow()?'l':'')):'';
    var fit=window._cdFit?window._cdFit(LAND?10:7,LK?{maxW:LAND?Math.min(84,Math.floor((gd.clientWidth-78)/10.66)):84,gap:LAND?4:3,pad:LAND?44:10,container:gd,maxH:lkH[lkKey]||0}:{maxW:72,gap:3,pad:10}):{w:'clamp(52px,13.5vw,72px)',h:'clamp(72px,18.9vw,100px)',font:'clamp(.6rem,1.7vw,.8rem)',peek:'14px',raw:{w:66,h:100,peek:14}};
    var klW=fit.w,klH=fit.h,klF=fit.font;
    topRow.style.cssText='display:flex;gap:'+fit.gap+';justify-content:center;padding:'+(LK&&lampNow()&&!LAND?'16px':'4px')+' 0 4px;width:100%;max-width:100vw;margin:0 auto;align-items:flex-start;flex-wrap:nowrap';

    // Stock. During the deal it is the undealt DECK — a stack of backs that
    // wiggles, counts down 52 to 24 and captions itself; it is the only thing
    // on the table that moves while the cards go out. Once the deal lands it
    // goes back to the ordinary stock slot, which is style-aware (_cdBackStyle
    // paints floral/classic/garden backs) where the shared deck art is not, and
    // the stock has to match the face-down tableau cards beside it.
    //
    // ⛔ THE DECK FLOATS IN A FIXED SLOT, the way Hearts and Spades park theirs
    // in an absolutely positioned box. That caption is a real block element,
    // and in normal flow it would grow the top row ~20px for the length of the
    // deal and collapse it again the instant the deal ended — a whole-tableau
    // jolt on the very frame the player is watching the last card land. The
    // deck is sized to leave the caption room inside one slot, so out of flow
    // it costs nothing and the row never moves.
    var stEl=document.createElement('div');
    if(dealing){
      var dkH=LK?fit.raw.h-4:Math.max(30,fit.raw.h-28),dkW=Math.max(22,Math.round(dkH/1.4247));
      stEl.style.cssText='position:relative;flex-shrink:0;width:'+klW+';height:'+klH+';';
      stEl.innerHTML='<div style="position:absolute;left:0;right:0;top:0;display:flex;'
        +'flex-direction:column;align-items:center;">'
        +_cdDeckHtml(52-dealtTotal(),dkW,dkH,
          {shuffling:shuffling,label:LK?'':shuffling?'shuffling\u2026':'dealing\u2026'})
        +'</div>';
    }else if(stock.length>0){
      stEl.className='gc gc-dn';
      _cdBackStyle(stEl);
      stEl.innerHTML='<span style="color:rgba(245,240,225,.95);font-size:clamp(.62rem,2vw,.82rem);font-weight:700;text-shadow:0 1px 4px rgba(0,0,0,.95),0 0 10px rgba(0,0,0,.85)">'+stock.length+'</span>';
      stEl.style.cursor='pointer';
      stEl.style.width=klW;stEl.style.height=klH;stEl.style.fontSize=klF;
      // The deal's last beat: the 24 cards still in hand are set down as the
      // stock, so the pile arrives instead of simply being there.
      if(pop)stEl.classList.add('cd-deal-in');
      stEl.onclick=function(){tapStock()};
    }else{
      stEl.className='gc gc-empty';
      stEl.style.position='relative';
      if(waste.length>0)stEl.innerHTML=lampNow()?'<svg class="kl-turn" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.2-5.1"/><path d="M19.500 3.500v4.200h-4.200"/></svg><span class="kl-cost">3 moves</span>':'<span style="color:var(--muted);font-size:clamp(.6rem,1.8vw,.8rem)">↺</span>';
      stEl.style.width=klW;stEl.style.height=klH;stEl.style.fontSize=klF;
      stEl.style.cursor='pointer';
      stEl.onclick=function(){tapStock()};
    }
    stEl.setAttribute('data-g','s');
    topRow.appendChild(stEl);

    // Waste (show top card only for draw-1; top 3 fanned for draw-3)
    var wasteWrap=document.createElement('div');
    wasteWrap.style.cssText='position:relative;flex-shrink:0;width:'+klW+';height:'+klH;
    var fan=Math.round(fit.raw.w*(LAND?0.33:0.48));   // each turned card shows its corner, so the deck can be remembered
    if(waste.length>0){
      var showCount=Math.min(3,waste.length);
      for(var wi=0;wi<showCount;wi++){
        var wIdx=waste.length-showCount+wi;
        var wc=waste[wIdx];
        var wEl=_cdEl(wc);
        wEl.style.width=klW;wEl.style.height=klH;wEl.style.fontSize=klF;
        wEl.style.position='absolute';
        wEl.style.left=(wi*fan)+'px';wEl.style.top='0';
        if(wi===showCount-1){
          if(sel&&sel.k==='w')wEl.className+=' gc-sel';
          wEl.style.cursor='pointer';
          wEl.setAttribute('data-g','w');wEl.onclick=function(){tapCard('w')};
        }
        wasteWrap.appendChild(wEl);
      }
    }else{
      var emW=document.createElement('div');emW.className='gc gc-empty';
      emW.style.width=klW;emW.style.height=klH;
      wasteWrap.appendChild(emW);
    }
    topRow.appendChild(wasteWrap);

    // Spacer
    var sp=document.createElement('div');
    sp.style.cssText='width:'+(lampNow()?klW:'clamp(4px,1.5vw,10px)')+';flex-shrink:0';   // on the table the seven slots stand over the seven columns
    topRow.appendChild(sp);

    // 4 Foundations
    for(var f=0;f<4;f++){
      var fEl=document.createElement('div');
      if(fnd[f].length>0){
        var topC=fnd[f][fnd[f].length-1];
        fEl=_cdEl(topC);
        fEl.className+=' gc-fnd';
      }else{
        fEl.className='gc gc-fnd';
        if(window._cdFndEmpty)window._cdFndEmpty(fEl,f);
        else fEl.style.backgroundImage="url('"+_CD_BASE+_SUIT_NAME[f]+".png')";
      }
      fEl.style.width=klW;fEl.style.height=klH;fEl.style.fontSize=klF;
      fEl.style.cursor='pointer';
      if(lit.f&&sel&&f===sel.s)fEl.classList.add('gc-legal');
      if(sel&&sel.k==='f'&&sel.c===f)fEl.className+=' gc-sel';
      fEl.setAttribute('data-g',(fnd[f].length?'f,':'F,')+f);
      (function(fi){fEl.onclick=function(){if(fnd[fi].length)tapCard('f,'+fi);}})(f);
      topRow.appendChild(fEl);
    }
    gd.appendChild(topRow);

    // Tableau
    var tabRow=document.createElement('div');
    tabRow.style.cssText='display:flex;gap:'+fit.gap+';justify-content:center;padding:'+(lampNow()&&!LAND?(LK?'26px':'12px'):'4px')+' 0 4px;width:100%;max-width:100vw;margin:0 auto;align-items:flex-start';
    // Peek via negative margin-top — each card keeps its full height + border-
    // radius, only the next card's overlap hides the bottom. Match Golf's 28%
    // reveal for face-up cards so the rank+suit is comfortable to read. Face-
    // down cards stay tighter at 14% since there's nothing to read on the back.
    var airy = lampNow()&&LK&&!LAND;   // upright the table is tall: long strips to read and to hold
    var revealUp = airy ? 0.72 : lampNow() ? 0.46 : 0.28;   // the lamp table has the room; a long column still tightens (_cdLockSqueeze)
    var revealDn = airy ? 0.42 : lampNow() ? 0.21 : 0.14;

    for(var c=0;c<7;c++){
      var colDiv=document.createElement('div');
      colDiv.style.cssText='display:flex;flex-direction:column;min-width:'+klW+';align-items:center';
      var colLegal=!!lit[c];
      // Mid-deal the column is drawn short. The model behind it is already
      // whole — dealt[c] is a curtain, not a build order — so face-up/face-down
      // and every rule that reads tableau[] stay exactly as they were.
      var shown = dealing ? dealt[c] : tableau[c].length;

      if(shown===0){
        var em=document.createElement('div');
        em.className='gc gc-empty';
        if(colLegal)em.classList.add('gc-legal');
        em.style.width=klW;em.style.height=klH;
        em.style.cursor='pointer';if(dealing)em.style.opacity='0';
        em.setAttribute('data-g','e,'+c);em.setAttribute('data-c',c);
        (function(ci){em.onclick=function(){tapEmpty(ci)}})(c);
        colDiv.appendChild(em);
      }else{
        var depth=shown;
        // Compress peek when the pile grows deep so the bottom stays on-screen.
        // Locked (22 Nov 2026), the overlap is the lock's job: a column keeps the full
        // reveal while there is room and tightens only as far as it must (_cdLockSqueeze).
        var depthMult = LK ? 1.0 : (depth>14 ? 0.5 : depth>11 ? 0.65 : depth>8 ? 0.8 : 1.0);
        for(var i=0;i<depth;i++){
          var card=tableau[c][i];
          var cdEl=_cdEl(card);
          cdEl.style.width=klW;cdEl.style.height=klH;cdEl.style.fontSize=klF;
          cdEl.style.position='relative';
          cdEl.style.zIndex=i;
          // Overlap the previous card — reveal depends on face-up vs face-down.
          if(i>0){
            var prev=tableau[c][i-1];
            var reveal = (prev.up?revealUp:revealDn) * depthMult;
            var overlap = Math.round(fit.raw.h * (1 - reveal));
            cdEl.style.marginTop = (-overlap)+'px';
          }
          // All cards below the top hide their center art + bottom-right corner.
          if(i<depth-1)cdEl.classList.add('gc-peek');
          // Selection highlight
          if(sel&&sel.k==='t'&&sel.c===c&&i>=sel.i&&card.up){
            cdEl.className+=' gc-sel';
          }
          // Smart-drop: last card of a legal column glows.
          if(colLegal&&i===depth-1)cdEl.classList.add('gc-legal');
          // Exactly one card animates per step. The capstone arrives face up,
          // so it turns (cd-flip); the buried cards just land (cd-deal-in).
          if(dealing&&c===laidCol&&i===laidIdx)cdEl.classList.add(card.up?'cd-flip':'cd-deal-in');
          cdEl.setAttribute('data-c',c);cdEl.setAttribute('data-g','t,'+c+','+i);
          if(card.up&&!dealing){
            cdEl.style.cursor='pointer';
            (function(ci,idx){cdEl.onclick=function(ev){ev.stopPropagation();tapCard('t,'+ci+','+idx)}})(c,i);
          }
          colDiv.appendChild(cdEl);
        }
      }
      tabRow.appendChild(colDiv);
    }
    if(LAND){
      // re-seat the top row's pieces at the sides; the same elements, the same handlers
      var kids=[].slice.call(topRow.children);   // stock, waste, spacer, 4 foundations
      var side='display:flex;flex-direction:column;gap:'+fit.gap+';flex:0 0 auto;align-items:flex-start;padding-top:4px';
      var lc=document.createElement('div'); lc.style.cssText=side+';width:'+(fit.raw.w+fan*2)+'px';
      lc.appendChild(kids[0]); lc.appendChild(kids[1]);
      var rc=document.createElement('div'); rc.style.cssText='display:grid;grid-template-columns:repeat(2,'+fit.w+');gap:'+fit.gap+';flex:0 0 auto;padding-top:4px;align-content:start';
      for(var ki=3;ki<7;ki++)rc.appendChild(kids[ki]);
      gd.removeChild(topRow);
      tabRow.style.width='auto';tabRow.style.flex='0 0 auto';tabRow.style.margin='0';
      var row=document.createElement('div');
      row.style.cssText='display:flex;gap:12px;justify-content:center;align-items:flex-start;width:100%';
      row.appendChild(lc);row.appendChild(tabRow);row.appendChild(rc);
      gd.appendChild(row);
      var rb=rc.getBoundingClientRect(),ab=_ag.getBoundingClientRect(),az=parseFloat(_ag.style.zoom)||1;
      _ag.style.setProperty('--kl-ml',Math.round((rb.left-ab.left)/az)+'px');_ag.style.setProperty('--kl-mt',Math.round((rb.top-ab.top)/az+4+2*fit.raw.h+fit.raw.gap+12)+'px');_ag.style.setProperty('--kl-mw',(2*fit.raw.w+fit.raw.gap)+'px');
    }else gd.appendChild(tabRow);
    if(LK&&!lkH[lkKey]){
      // first render at this size: measure, and lay out once more if the worst
      // column (six backs under a full King-to-Two run) would not fit
      var lh=window._cdLockH(tabRow,fit.raw.h,LAND?0:1,6,LAND?11:12,LAND?0.17:0);
      lkH[lkKey]=lh||fit.raw.h;
      if(lh&&lh<fit.raw.h){rn();return;}
    }
    if(window._cdLockSqueeze)window._cdLockSqueeze(tabRow.children,LAND?0.17:0.2,LAND&&lampNow()?20:0,LAND&&lampNow()?0.1:0);
    if(_ag)_ag.scrollTop=_scrollY;
  }
  var lkH={};

  // _KLN deals again in the way last chosen; _KLDraw changes the draw and deals
  window._KLN=function(){fresh(kind==='day'?'can':kind);};
  window._KLDraw=function(v){drawCount=parseInt(v,10)===3?3:1;fresh(kind==='day'?'can':kind);};
  // Exit cleanup: stop the finish, the search and the deal, and drop the
  // resize-renderer hook so it stops retaining this game's state.
  if(window._lwRegisterGameCleanup)window._lwRegisterGameCleanup(function(){
    thinkId++;finishId=0;dealing=false;clearInterval(ticker);
    if(dealHandle)dealHandle.cancel();
    if(window._cdActiveRn)window._cdActiveRn=null;
  });
  if(resume()){var st1=P.load(SET)||{},at1=tableOf(deal);seat=at1>=0?at1:Math.min(5,Math.max(0,st1.r|0));if(RM)RM.sit(seat);rn();refresh();if(told!=='ready')sm('Your game, as you left it');think();}
  else{
    var st0=P.load(SET)||{};drawCount=st0.n===3?3:1;
    seat=st0.r==null?road().o-1:Math.max(0,Math.min(5,st0.r|0));
    fresh(st0.k||'can');   // the very first deal of all is the gentlest on the Pine table
  }
}

// a phone may still hold an older _cards.js that cannot fetch the shared files: ask for the new one first
window._gameFns.klondike=function(a){
  if(window._cdNeed){window._cdNeed(a,GKL);return;}
  var s=document.createElement('script');s.src='/games/_cards.js?v=11';
  s.onload=function(){if(window._cdNeed)window._cdNeed(a,GKL);};document.head.appendChild(s);
};
})();
