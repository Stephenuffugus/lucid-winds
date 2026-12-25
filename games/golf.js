// ═══ LUCID WINDS — Golf Solitaire ═══
(function(){
'use strict';
var G=window._G;
var _e=G.e,_play=G.play,_playWin=G.playWin,ms=G.ms,mm=G.mm,mc=G.mc,sm=G.sm,sh=G.sh,_sr=G.sr,_st=G.st,_xt=G.xt;
// Card utilities (loaded by _cards.js)
var _cdMk=window._cdMk,_cdSh=window._cdSh,_cdEl=window._cdEl,_cdArt=window._cdArt;
var _cdRnk=window._cdRnk,_cdSuit=window._cdSuit,_cdIsRed=window._cdIsRed,_cdBackStyle=window._cdBackStyle;
var _cdDeal=window._cdDeal,_cdDeckHtml=window._cdDeckHtml;
var _SUIT_SYM=window._SUIT_SYM,_SUIT_CLR=window._SUIT_CLR,_RANK_SYM=window._RANK_SYM;
var _SUIT_NAME=window._SUIT_NAME,_CD_BASE=window._CD_BASE,_CD_BACK=window._CD_BACK;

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

function GGF(a){
  P=window.LW_PAT;S=window.LW_SOLVE;
  var cols=[],stock=[],waste=[],lays=0,T;
  // THE DEAL (2026-08-21): row by row, the way it is read, then the deck is set
  // down, one beat, and the first card turns. A tap skips it.
  var dealt=0,stockDown=false,upcardDown=false,rowPop=false,stockPop=false,flipUp=false;   // the last three are read once by rn()
  var DEAL_STEPS=['row','row','row','row','row','stock','beat'];
  function id(c){return c.s*13+c.r;}
  function countLeft(){var n=0,c;for(c=0;c<7;c++)n+=cols[c].length;return n;}
  // Mid deal the count is what is really on the table
  function shownLeft(){return T.dealing?dealt*7:countLeft();}
  function q(g){return T.box.querySelector('[data-g="'+g+'"]');}
  function act(w){
    if(w==='d'){var x=stock.pop();x.up=true;waste.push(x);}
    else waste.push(cols[+w.slice(1)].pop());
  }
  T=P.round(a,{id:'golf',pre:'GF',cloth:'fairway',G:G,status:'Left <strong id="GFsc">35</strong> \u00b7 Deck <strong id="GFdk">16</strong>',
    won:'The course is cleared',any:'A fresh shuffle. About one in five can be cleared',
    tip:'Play a card one higher or one lower than the card by the deck',
    lay:function(no){
      var s=S.golf.deal(no),b=2e6+(++lays)*100,k=0;function mk(x,up){return {s:(x/13)|0,r:x%13,up:up,_k:b+(k++)};}
      cols=s.t.map(function(t){return t.map(function(x){return mk(x,true);});});waste=s.w.map(function(x){return mk(x,true);});stock=s.k.map(function(x){return mk(x,false);});
    },
    state:function(){return {t:cols.map(function(t){return t.map(id);}),w:waste.map(id),k:stock.map(id)};},
    snap:function(){return {c:cols,s:stock,w:waste};},read:function(x){cols=x.c;stock=x.s;waste=x.w;},
    act:act,left:countLeft,rn:function(){rn();},
    show:function(){var e=document.getElementById('GFsc');if(e)e.textContent=T?shownLeft():35;e=document.getElementById('GFdk');if(e)e.textContent=stock.length;},
    line:function(won){return won?'Every card sunk, '+stock.length+' left in the deck':countLeft()+(countLeft()===1?' card':' cards')+' left on the course';},
    record:function(won){return won?{w:true,s:35}:{w:false,s:35-countLeft()};},
    ready:function(){flipUp=!upcardDown&&dealt>0;dealt=5;stockDown=true;upcardDown=true;},
    deal:function(done){
      dealt=0;stockDown=false;upcardDown=false;rowPop=false;stockPop=false;flipUp=false;rn();
      return _cdDeal({steps:DEAL_STEPS,shuffleMs:850,stepMs:250,alive:function(){return T.dealing;},
        onShuffle:function(){T.shuffling=true;},onShuffleEnd:function(){T.shuffling=false;rn();},
        onStep:function(step){if(step==='beat')return;if(step==='row'){dealt++;rowPop=true;}else{stockDown=true;stockPop=true;}rn();},onDone:done});
    },
    point:function(w){
      if(w==='d'){G.sm('Tap the deck for the next card');P.show([q('s')],null,0);return;}
      var c=cols[+w.slice(1)];G.sm('Play the '+nameOf(c[c.length-1])+' onto the '+RANKS[waste[waste.length-1].r]);P.show([q(w)],q('w'),0);
    }
  });
  function tapCol(ci){
    if(T.dealing||T.over||!cols[ci].length)return;
    if(T.play('c'+ci))return;
    var t=waste[waste.length-1].r;P.shake([q('c'+ci)]);_play('click');
    G.sm('The '+RANKS[t]+' takes '+(t===0?an(1):t===12?an(11):an(t-1)+' or '+an(t+1)));
  }
  function tapStock(){if(T.dealing||T.over)return;if(!stock.length){G.sm('The deck is empty');return;}T.play('d');}
  P.hands(T.box,{busy:function(){return T.dealing||T.over;},busyTap:function(){T.skip();},play:_play,
    lift:function(g){if(g.charAt(0)!=='c')return null;var el=q(g);if(!el)return null;
      return {els:[el],spots:T.can(g)?[{el:q('w'),id:0}]:[],drop:function(){T.play(g);}};}});

  function rn(){
    var _ag=document.getElementById('fg-ag');
    var _scrollY=_ag?_ag.scrollTop:0;
    // One-shot animation flags, read once by the render they belong to so a
    // later repaint cannot replay them.
    var lay=rowPop;rowPop=false;
    var pop=stockPop;stockPop=false;
    var flip=flipUp;flipUp=false;
    var gd=T.box;gd.innerHTML='';
    var sc=document.getElementById('GFsc');
    if(sc)sc.textContent=shownLeft();

    // Top row: stock, waste, score. Tableau is 7 columns.
    // Locked screen (22 Nov 2026): the card is sized once per screen so the
    // stock row and five-card columns fit the box under the header.
    var LK=!!(window._cdLocked&&window._cdLocked());
    var lkKey=LK?(gd.clientWidth+'x'+(_ag?_ag.clientHeight:0)):'';
    var fit=window._cdFit?window._cdFit(7,LK?{maxW:72,gap:3,pad:10,container:gd,maxH:lkH[lkKey]||0}:{maxW:72,gap:3,pad:10}):{w:'clamp(52px,13.5vw,72px)',h:'clamp(72px,18.9vw,100px)',font:'clamp(.6rem,1.7vw,.8rem)',gap:'3px',raw:{h:100}};
    var gfW=fit.w,gfH=fit.h,gfF=fit.font;
    var topRow=document.createElement('div');
    topRow.style.cssText='display:flex;gap:'+fit.gap+';justify-content:center;padding:4px 0;width:100%;max-width:100vw;margin:0 auto;align-items:center';

    // Stock. Until the deck is set down, this slot IS the deck: it wiggles
    // through the shuffle and counts 52 down to 17 as the rows go out, and it
    // is the only thing on the table that moves while they do.
    //
    // ⛔ THE DECK FLOATS INSIDE THE SLOT. _cdDeckHtml's caption is a real
    // block element; left in normal flow it would grow the top row for the
    // length of the deal and collapse it the instant the deal ended — a
    // whole-course jolt on the exact frame the player is watching the last
    // card land. Out of flow it costs the row nothing.
    var stEl=document.createElement('div');
    // The upcard is still sitting on the pile until it turns, so the squared-up
    // stock reads 17 and drops to 16 on the flip.
    var stockShown=T.dealing?(stock.length+(upcardDown?0:1)):stock.length;
    if(T.dealing&&!stockDown){
      var dkH=Math.max(30,(fit.raw.h||100)-28),dkW=Math.max(22,Math.round(dkH/1.4247));
      stEl.style.cssText='position:relative;flex-shrink:0;';
      stEl.innerHTML='<div style="position:absolute;left:0;right:0;top:0;display:flex;flex-direction:column;align-items:center;">'
        +_cdDeckHtml(52-dealt*7,dkW,dkH,{shuffling:T.shuffling,label:T.shuffling?'shuffling\u2026':'dealing\u2026'})
        +'</div>';
    }else if(stockShown>0){
      stEl.className='gc gc-dn';
      _cdBackStyle(stEl);
      stEl.innerHTML='<span style="color:rgba(245,240,225,.95);font-size:clamp(.8rem,2.2vw,.9rem);font-weight:700;background:rgba(13,16,12,.6);padding:2px 9px;border-radius:12px;text-shadow:0 1px 4px rgba(0,0,0,.95)">'+stockShown+'</span>';
      // The deck being squared up into a pile is its own beat of the deal.
      if(pop)stEl.classList.add('cd-deal-in');
      if(!T.dealing){
        stEl.style.cursor='pointer';
        stEl.onclick=function(){tapStock()};stEl.setAttribute('data-g','s');stEl.setAttribute('role','button');stEl.setAttribute('aria-label','Turn the next card');
      }
    }else{
      stEl.className='gc gc-empty';
      stEl.innerHTML='<span style="color:var(--muted);font-size:clamp(.72rem,1.8vw,.8rem)">empty</span>';
    }
    stEl.style.width=gfW;stEl.style.height=gfH;
    topRow.appendChild(stEl);

    // The card the whole course plays onto. It arrives last, and arrives turning.
    var wEl=pile(!T.dealing||upcardDown?waste:[],gfW,gfH,'w');
    if(flip&&wEl.lastChild)wEl.lastChild.classList.add('cd-flip');
    topRow.appendChild(wEl);

    // Spacer
    var sp=document.createElement('div');sp.style.cssText='flex:1';
    topRow.appendChild(sp);

    gd.appendChild(topRow);

    // Tableau — 7 columns of 5 cards each, peek-stacked so the bottom row stays visible.
    var tabRow=document.createElement('div');
    tabRow.style.cssText='display:flex;gap:'+fit.gap+';justify-content:center;padding:4px 0;width:100%;max-width:100vw;margin:0 auto';

    for(var c=0;c<7;c++){
      var colDiv=document.createElement('div');
      colDiv.className='gc-stk';colDiv.style.minWidth=gfW;

      // Mid-deal the column is drawn short. The model behind it is already
      // whole — dealt is a curtain, not a build order — so canPlay, countLeft
      // and every other rule that reads cols[] stay exactly as they were.
      var depth=T.dealing?Math.min(dealt,cols[c].length):cols[c].length;
      if(depth===0){
        var em=document.createElement('div');
        em.className='gc gc-empty';em.style.width=gfW;em.style.height=gfH;
        colDiv.appendChild(em);
      }else{
        // Reveal ~28% of each card so rank+suit on the peek strip stays readable
        // even at smaller card sizes. 5 cards per column + 28% reveal fits a
        // landscape phone comfortably.
        var peekOverlap=Math.round(fit.raw.h * 0.72);
        for(var i=0;i<depth;i++){
          var cd=_cdEl(cols[c][i]);
          cd.style.width=gfW;cd.style.height=gfH;cd.style.fontSize=gfF;
          if(i>0)cd.style.marginTop=(-peekOverlap)+'px';
          if(i<depth-1)cd.classList.add('gc-peek');
          // Only the row that just landed pops, and only on the render that
          // laid it. ⛔ Keying this off dealt alone made the bottom row pop a
          // SECOND time when the stock came down 250ms later, because the
          // rebuild handed the same cards the same class again.
          if(lay&&i===dealt-1)cd.classList.add('cd-deal-in');
          if(i===depth-1&&!T.dealing){
            cd.style.cursor='pointer';cd.setAttribute('data-g','c'+c);
            (function(ci){cd.onclick=function(){tapCol(ci)}})(c);
          }
          colDiv.appendChild(cd);
        }
      }
      tabRow.appendChild(colDiv);
    }
    gd.appendChild(tabRow);
    if(LK&&!lkH[lkKey]){
      var lh=window._cdLockH(tabRow,fit.raw.h,1,0,5,0.28);
      lkH[lkKey]=lh||fit.raw.h;
      if(lh&&lh<fit.raw.h){rn();return;}
    }
    if(window._cdLockSqueeze)window._cdLockSqueeze(tabRow.children,0.2);
    if(_ag)_ag.scrollTop=_scrollY;
  }
  var lkH={};
  T.begin();
}

// a phone may still hold an older _cards.js that cannot fetch the shared files: ask for the new one first
window._gameFns.golf=function(a){
  if(window._cdNeed){window._cdNeed(a,GGF);return;}
  var s=document.createElement('script');s.src='/games/_cards.js?v=11';
  s.onload=function(){if(window._cdNeed)window._cdNeed(a,GGF);};document.head.appendChild(s);
};
})();
