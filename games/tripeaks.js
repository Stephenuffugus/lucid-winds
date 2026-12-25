// ═══ LUCID WINDS — TriPeaks Solitaire ═══
(function(){
'use strict';
var G=window._G;
var _e=G.e,_play=G.play,_playWin=G.playWin,ms=G.ms,mm=G.mm,mc=G.mc,sm=G.sm,sh=G.sh,_sr=G.sr,_st=G.st,_xt=G.xt;
// Card utilities (loaded by _cards.js)
var _cdMk=window._cdMk,_cdSh=window._cdSh,_cdEl=window._cdEl,_cdArt=window._cdArt;
var _cdRnk=window._cdRnk,_cdSuit=window._cdSuit,_cdIsRed=window._cdIsRed,_cdBackStyle=window._cdBackStyle;
var _SUIT_SYM=window._SUIT_SYM,_SUIT_CLR=window._SUIT_CLR,_RANK_SYM=window._RANK_SYM;
var _SUIT_NAME=window._SUIT_NAME,_CD_BASE=window._CD_BASE,_CD_BACK=window._CD_BACK;

var _cdDeckHtml=window._cdDeckHtml,_cdDeal=window._cdDeal;
var P=window.LW_PAT,S=window.LW_SOLVE;
var RANKS=['ace','2','3','4','5','6','7','8','9','10','jack','queen','king'],SUITS=['spades','hearts','diamonds','clubs'];
function an(r){return (r===0||r===7?'an ':'a ')+RANKS[r];}
function nameOf(c){return RANKS[c.r]+' of '+SUITS[c.s];}
// a pile that shows its top card with the one before it underneath, so a card lands on something
function pile(list,w,h,g){
  var d=document.createElement('div'),i,q,n=list.length;d.style.cssText='position:relative;flex:0 0 auto;width:'+w+';height:'+h;
  if(!n){q=document.createElement('div');q.className='gc gc-empty';q.style.width=w;q.style.height=h;d.appendChild(q);if(g){q.setAttribute('data-g',g);}return d;}
  for(i=Math.max(0,n-2);i<n;i++){q=_cdEl(list[i]);q.style.cssText+=';position:absolute;left:0;top:0;width:'+w+';height:'+h;if(i===n-1&&g)q.setAttribute('data-g',g);d.appendChild(q);}
  return d;
}

function GTP(a){
  P=window.LW_PAT;S=window.LW_SOLVE;
  // 28 slots. Peak 0: 0, 1 2, 3 4 5. Peak 1: 6 to 11. Peak 2: 12 to 17. The base row: 18 to 27, face up.
  // Every card above the base lies face down and turns when both cards on it are gone.
  var peaks=[],stock=[],waste=[],removed={},lays=0,T,moves=0,chain=0,best=0,score=0,topScore=0;
  try{topScore=parseInt(localStorage.getItem('lw_tripeaks_top'),10)||0;}catch(e){}
  // THE DEAL (2026-08-21): tier by tier from the summits down, so the three peaks are drawn in the air
  var TIERS=[[0,6,12],[1,2,7,8,13,14],[3,4,5,9,10,11,15,16,17],[18,19,20,21,22,23,24,25,26,27]];
  var DEAL_STEPS=['tier0','tier1','tier2','base','stock','waste'],dealt=0;
  function tierDealt(ri){return !T.dealing||dealt>ri;}
  function tierNew(ri){return T.dealing&&dealt===ri+1;}
  function stockDealt(){return !T.dealing||dealt>4;}
  function stockNew(){return T.dealing&&dealt===5;}
  function wasteDealt(){return !T.dealing||dealt>5;}
  function wasteNew(){return T.dealing&&dealt===6;}
  function deckLeft(){var n=0,t;for(t=0;t<TIERS.length;t++)if(tierDealt(t))n+=TIERS[t].length;if(stockDealt())n+=stock.length;if(wasteDealt())n+=waste.length;return 52-n;}
  // the bottom row is sized by the .gc clamp in the page, so it is mirrored here
  function tpLand(){return !!(window._cdLocked&&window._cdLocked())&&window.innerWidth>window.innerHeight&&window.innerHeight<=520;}
  function botCardSize(){var w=Math.max(56,Math.min(110,Math.round((window.innerWidth||360)*0.135)));if(tpLand())w=64;return {w:w,h:Math.round(w*1.4)};}
  function id(c){return c.s*13+c.r;}
  function q(g){return T.box.querySelector('[data-g="'+g+'"]');}
  function left(){var n=0,i;for(i=0;i<28;i++)if(!removed[i])n++;return n;}
  function state(){var o=0,i;for(i=0;i<28;i++)if(removed[i])o|=1<<i;return {p:peaks.map(id),o:o,w:waste.map(id),k:stock.map(id)};}
  function isExposed(i){return !removed[i]&&S.tripeaks.free(state(),i);}
  function act(w){
    var i,pk;
    if(w==='d'){i=stock.pop();i.up=true;waste.push(i);chain=0;return;}
    i=+w.slice(1);pk=Math.floor(i/6);waste.push(peaks[i]);removed[i]=true;moves++;chain++;score+=chain;if(chain>best)best=chain;
    if(i<18&&i%6===0)score+=15;
    for(pk=0;pk<18;pk++)if(!removed[pk]&&!peaks[pk].up&&isExposed(pk))peaks[pk].up=true;
  }
  T=P.round(a,{id:'tripeaks',pre:'TP',cloth:'heather',G:G,status:'Left <strong id="TPlf">28</strong> \u00b7 Chain <strong id="TPst">0</strong> \u00b7 Score <strong id="TPsc">0</strong>',
    won:'All three peaks cleared',any:'A fresh shuffle. Nearly all of them can be cleared',
    tip:'Play a card one higher or one lower than the card by the deck',
    lay:function(no){
      var s=S.tripeaks.deal(no),b=3e6+(++lays)*100,k=0;function mk(x,up){return {s:(x/13)|0,r:x%13,up:up,_k:b+(k++)};}
      peaks=s.p.map(function(x,i){return mk(x,i>=18);});waste=s.w.map(function(x){return mk(x,true);});stock=s.k.map(function(x){return mk(x,false);});removed={};moves=chain=best=score=0;
    },
    state:state,snap:function(){return {p:peaks,s:stock,w:waste,r:removed,m:moves,c:chain,b:best,x:score};},
    read:function(x){peaks=x.p;stock=x.s;waste=x.w;removed=x.r;moves=x.m;chain=x.c;best=x.b;score=x.x;},
    act:act,left:left,rn:function(){rn();},
    show:function(){[['TPlf',left()],['TPst',chain],['TPsc',score]].forEach(function(p){var e=document.getElementById(p[0]);if(e)e.textContent=p[1];});},
    line:function(won){
      var t='Score '+score+', longest chain '+best;
      if(score>topScore){if(topScore)t+='. Your best score';topScore=score;try{localStorage.setItem('lw_tripeaks_top',String(score));}catch(e){}}
      return won?t:left()+(left()===1?' card':' cards')+' left. '+t;
    },
    record:function(won){return won?{w:true,s:moves,lo:1}:{w:false,s:28-left()};},
    ready:function(){dealt=6;},
    deal:function(done){
      dealt=0;rn();
      return _cdDeal({steps:DEAL_STEPS,shuffleMs:850,stepMs:350,alive:function(){return T.dealing;},onShuffle:function(){T.shuffling=true;},
        onShuffleEnd:function(){T.shuffling=false;rn();},onStep:function(step,i){dealt=i+1;rn();},onDone:done});
    },
    point:function(w){
      if(w==='d'){G.sm('Tap the deck for the next card');P.show([q('s')],null,0);return;}
      G.sm('Play the '+nameOf(peaks[+w.slice(1)])+' onto the '+RANKS[waste[waste.length-1].r]);P.show([q(w)],q('w'),0);
    }
  });
  function tapPeak(i){
    if(T.dealing||T.over||removed[i]||!isExposed(i))return;
    if(T.play('p'+i)){if(chain>2&&!T.over)G.sm('Chain of '+chain+', '+chain+' points');return;}
    var t=waste[waste.length-1].r;P.shake([q('p'+i)]);_play('click');G.sm('The '+RANKS[t]+' takes '+an((t+12)%13)+' or '+an((t+1)%13));
  }
  function tapStock(){if(!T.dealing&&!T.over&&stock.length)T.play('d');}
  P.hands(T.box,{busy:function(){return T.dealing||T.over;},busyTap:function(){T.skip();},play:_play,
    lift:function(g){if(g.charAt(0)!=='p')return null;var el=q(g);if(!el)return null;
      return {els:[el],spots:T.can(g)?[{el:q('w'),id:0}]:[],drop:function(){tapPeak(+g.slice(1));}};}});

  function rn(){
    var _ag=document.getElementById('fg-ag');
    var _scrollY=_ag?_ag.scrollTop:0;
    var gd=T.box;gd.innerHTML='';
    // Peaks
    var peakDiv=document.createElement('div');
    peakDiv.style.cssText='display:flex;flex-direction:column;align-items:center;padding:4px 0';
    // Row 0: 3 peak tops (indices 0,6,12) with gaps
    var rows=TIERS;
    // 10-column base row drives sizing.
    // Locked screen (22 Nov 2026): the card is sized once per screen so the four
    // rows of peaks and the stock fit the box; a landscape phone puts the stock
    // and waste beside the peaks instead of under them.
    var LK=!!(window._cdLocked&&window._cdLocked());
    var LAND=tpLand();
    var lkKey=LK?(gd.clientWidth+'x'+(_ag?_ag.clientHeight:0)+(LAND?'L':'P')):'';
    var fit=window._cdFit?window._cdFit(10,LK?{maxW:64,gap:2,pad:LAND?100:16,container:gd,maxH:lkH[lkKey]||0}:{maxW:64,gap:2,pad:16}):{w:'clamp(42px,9.5vw,62px)',h:'clamp(59px,13.3vw,87px)',font:'clamp(.6rem,1.7vw,.8rem)',gap:'2px',raw:{w:62,h:87}};
    var tpW=fit.w,tpH=fit.h,tpF=fit.font;
    var rowOverlap = Math.round(fit.raw.h * 0.23); // overlap between rows
    // Inter-peak gap scales with card width — wider at top, narrower at base.
    var peakGap0 = (fit.raw.w * 1.3)+'px';
    var peakGap1 = (fit.raw.w * 0.4)+'px';
    var peakGap2 = fit.gap;
    for(var ri=0;ri<4;ri++){
      var rowDiv=document.createElement('div');
      rowDiv.style.cssText='display:flex;gap:'+fit.gap+';justify-content:center';
      if(ri>0)rowDiv.style.marginTop=(-rowOverlap)+'px';
      // Add spacers between peaks for alignment
      for(var ci=0;ci<rows[ri].length;ci++){
        var pi=rows[ri][ci];
        // Add gap between peaks
        if(ri<3&&ci>0&&Math.floor(rows[ri][ci]/6)!==Math.floor(rows[ri][ci-1]/6)){
          var gap=document.createElement('div');
          var gapW=ri===0?peakGap0:ri===1?peakGap1:peakGap2;
          gap.style.cssText='width:'+gapW;
          rowDiv.appendChild(gap);
        }
        // An undealt tier holds its slots open with the same spacer a removed
        // card leaves behind, so the peaks fill in place instead of shoving the
        // stock and waste down the screen four times on the way in.
        if(removed[pi]||!tierDealt(ri)){
          var em=document.createElement('div');em.style.cssText='width:'+tpW+';height:'+tpH;
          rowDiv.appendChild(em);
        }else{
          var cd=_cdEl(peaks[pi]);
          cd.style.width=tpW;cd.style.height=tpH;cd.style.fontSize=tpF;
          // Peak rows (0-2) hide their big center art so adjacent cards don't
          // look like a wall of overlapping suits. Only the base row (r=3)
          // shows full face. Corner rank+suit stays visible on every card.
          if(ri<3)cd.classList.add('gc-peek');
          if(!peaks[pi].up){cd.className='gc gc-dn';_cdBackStyle(cd);cd.style.width=tpW;cd.style.height=tpH;cd.innerHTML='';}
          else if(isExposed(pi)){cd.style.cursor='pointer';(function(ii){cd.setAttribute('data-g','p'+ii);cd.onclick=function(){tapPeak(ii)};})(pi);}
          else{cd.style.filter='brightness(.5) saturate(.8)';cd.style.boxShadow='inset 0 2px 0 rgba(200,168,75,.5),0 2px 6px rgba(0,0,0,.5)';}
          // Only the tier that just landed pops. Set last: the face-down branch
          // above reassigns className outright and would wipe it.
          if(tierNew(ri))cd.classList.add('cd-deal-in');
          rowDiv.appendChild(cd);
        }
      }
      peakDiv.appendChild(rowDiv);
    }
    gd.appendChild(peakDiv);
    // Stock + Waste
    var botRow=document.createElement('div');
    botRow.style.cssText='display:flex;gap:clamp(4px,1.2vw,6px);justify-content:center;padding:clamp(3px,1vw,6px) 0;align-items:center';
    // The deck deals from the slot the stock will occupy, so the pile the
    // player taps for the rest of the game is visibly the leftovers of the
    // shuffle they just watched, not a new object that appeared beside it.
    var bs=botCardSize();
    var stEl=document.createElement('div');
    stEl.style.flex='0 0 auto'; // .gc gave the old stock flex-shrink:0 for free
    if(!stockDealt()){
      stEl.innerHTML=_cdDeckHtml(deckLeft(),bs.w,bs.h,{shuffling:T.shuffling,label:T.shuffling?'shuffling\u2026':'dealing\u2026'});
    }else if(stock.length>0){
      stEl.innerHTML=_cdDeckHtml(stock.length,bs.w,bs.h,{});
      if(stockNew())stEl.className='cd-deal-in';
      if(!T.dealing){stEl.style.cursor='pointer';stEl.setAttribute('data-g','s');stEl.setAttribute('role','button');stEl.setAttribute('aria-label','Turn the next card');stEl.onclick=function(){tapStock()};}
    }
    else{stEl.className='gc gc-empty';stEl.style.width=bs.w+'px';stEl.style.height=bs.h+'px';}
    botRow.appendChild(stEl);
    // The last beat of the deal: the first card to play onto turns over.
    var wEl=pile(wasteDealt()?waste:[],bs.w+'px',bs.h+'px','w');
    if(wasteNew()&&wEl.lastChild)wEl.lastChild.classList.add('cd-flip');
    botRow.appendChild(wEl);
    if(LAND){
      gd.removeChild(peakDiv);
      botRow.style.cssText='display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:flex-start;flex:0 0 84px;padding:4px 0';
      var row=document.createElement('div');
      row.style.cssText='display:flex;gap:10px;justify-content:center;align-items:flex-start;width:100%';
      peakDiv.style.flex='1 1 auto';
      row.appendChild(botRow);row.appendChild(peakDiv);gd.appendChild(row);
    }else gd.appendChild(botRow);
    if(LK&&!lkH[lkKey]){
      // the peaks are four rows, each 77% of a card below the one above
      var lh=window._cdLockH(peakDiv,fit.raw.h,0,0,4,0.77);
      lkH[lkKey]=lh||fit.raw.h;
      if(lh&&lh<fit.raw.h){rn();return;}
    }
    if(_ag)_ag.scrollTop=_scrollY;
  }
  var lkH={};
  T.begin();
}

// a phone may still hold an older _cards.js that cannot fetch the shared files: ask for the new one first
window._gameFns.tripeaks=function(a){
  if(window._cdNeed){window._cdNeed(a,GTP);return;}
  var s=document.createElement('script');s.src='/games/_cards.js?v=11';
  s.onload=function(){if(window._cdNeed)window._cdNeed(a,GTP);};document.head.appendChild(s);
};
})();
