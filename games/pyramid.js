// ═══ LUCID WINDS — Pyramid Solitaire ═══
(function(){
'use strict';
var G=window._G;
var _e=G.e,_play=G.play,_playWin=G.playWin,ms=G.ms,mm=G.mm,mc=G.mc,sm=G.sm,sh=G.sh,_sr=G.sr,_st=G.st,_xt=G.xt;
// Card utilities (loaded by _cards.js)
var _cdMk=window._cdMk,_cdSh=window._cdSh,_cdEl=window._cdEl,_cdArt=window._cdArt;
var _cdRnk=window._cdRnk,_cdSuit=window._cdSuit,_cdIsRed=window._cdIsRed,_cdBackStyle=window._cdBackStyle;
var _SUIT_SYM=window._SUIT_SYM,_SUIT_CLR=window._SUIT_CLR,_RANK_SYM=window._RANK_SYM;
var _SUIT_NAME=window._SUIT_NAME,_CD_BASE=window._CD_BASE,_CD_BACK=window._CD_BACK;
// Tangibility kit (also games/_cards.js) — the shared deck art + deal scheduler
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

function GPY(a){
  P=window.LW_PAT;S=window.LW_SOLVE;
  var pyr=[],stock=[],waste=[],sel=null,moves=0,removed={},lays=0,T;
  // THE DEAL (2026-08-21): a row at a time, apex down, so the eye sees the triangle
  // widen; the eighth beat drops the other 24 into the deck. A tap skips it.
  var dealt=0;
  function dealtRows(){return T.dealing?Math.min(dealt,7):7;}
  function stockDealt(){return !T.dealing||dealt>=8;}
  function isNewRow(r){return T.dealing&&r===dealt-1;}
  function id(c){return c.s*13+c.r;}
  function q(g){return T.box.querySelector('[data-g="'+g+'"]');}
  function gone(){var n=0,i;for(i=0;i<28;i++)if(removed[i])n++;return n;}
  function state(){var o=0,i;for(i=0;i<28;i++)if(removed[i])o|=1<<i;return {p:pyr.map(id),o:o,w:waste.map(id),k:stock.map(id)};}
  function isExposed(i){return !removed[i]&&S.pyramid.free(state(),i);}
  function canPair(x,y){return x.r+y.r===11;}
  function isKing(c){return c.r===12;}
  function pair(i,j){return 'x'+Math.min(i,j)+'.'+Math.max(i,j);}
  function act(w){
    var k=w.charAt(0),m;sel=null;
    if(w==='d'){m=stock.pop();m.up=true;waste.push(m);return;}
    moves++;
    if(w==='kw'){waste.pop();return;}
    m=w.slice(1).split('.');m.forEach(function(i){removed[+i]=true;});if(k==='w')waste.pop();
  }
  T=P.round(a,{id:'pyramid',pre:'PY',cloth:'ochre',G:G,status:'Cleared <strong id="PYcl">0</strong> of 28 \u00b7 Moves <strong id="PYmv">0</strong>',
    won:'The pyramid is cleared',any:'A fresh shuffle. Only about one in fifteen can be cleared',
    tip:'Take two open cards that make 13. A king goes alone',
    lay:function(no){
      var s=S.pyramid.deal(no),b=4e6+(++lays)*100,k=0;function mk(x,up){return {s:(x/13)|0,r:x%13,up:up,_k:b+(k++)};}
      pyr=s.p.map(function(x){return mk(x,true);});waste=s.w.map(function(x){return mk(x,true);});stock=s.k.map(function(x){return mk(x,false);});removed={};moves=0;sel=null;
    },
    state:state,snap:function(){return {s:stock,w:waste,r:removed,m:moves};},read:function(x){stock=x.s;waste=x.w;removed=x.r;moves=x.m;sel=null;},
    act:act,left:function(){return 28-gone();},rn:function(){rn();},
    show:function(){var e=document.getElementById('PYcl');if(e)e.textContent=gone();e=document.getElementById('PYmv');if(e)e.textContent=moves;},
    line:function(won){return won?'Cleared in '+moves+' moves':(28-gone())+(gone()===27?' card':' cards')+' left in the pyramid';},
    record:function(won){return won?{w:true,s:moves,lo:1}:{w:false,s:moves};},
    ready:function(){dealt=8;},
    deal:function(done){
      dealt=0;rn();
      return _cdDeal({steps:[0,1,2,3,4,5,6,7],shuffleMs:850,stepMs:300,alive:function(){return T.dealing;},onShuffle:function(){T.shuffling=true;},
        onShuffleEnd:function(){T.shuffling=false;rn();},onStep:function(step,i){dealt=i+1;rn();},onDone:done});
    },
    point:function(w){
      var m,k=w.charAt(0);sel=null;rn();
      if(w==='d'){G.sm('Tap the deck for the next card');P.show([q('s')],null,0);return;}
      if(w==='kw'||k==='k'){G.sm('A king goes alone. Tap it');P.show([q(w==='kw'?'w':'p'+w.slice(1))],null,0);return;}
      m=w.slice(1).split('.');
      G.sm('The '+nameOf(pyr[+m[0]])+' and the '+nameOf(k==='w'?waste[waste.length-1]:pyr[+m[1]])+' make 13');
      P.show([q('p'+m[0])],q(k==='w'?'w':'p'+m[1]),0);
    }
  });
  function wrong(x,y){_play('click');G.sm(RANKS[x.r].charAt(0).toUpperCase()+RANKS[x.r].slice(1)+' and '+RANKS[y.r]+' make '+(x.r+y.r+2)+'. Look for 13');}
  function tapPyr(i){
    if(T.dealing||T.over||removed[i]||!isExposed(i))return;
    if(isKing(pyr[i])){T.play('k'+i);return;}
    if(sel){
      if(sel.type==='pyr'&&sel.idx===i){sel=null;rn();return;}
      if(T.play(sel.type==='pyr'?pair(i,sel.idx):'w'+i))return;
      wrong(sel.type==='pyr'?pyr[sel.idx]:waste[waste.length-1],pyr[i]);
    }else{_play('tap');G.sm('');}
    sel={type:'pyr',idx:i};rn();
  }
  function tapWaste(){
    if(T.dealing||T.over||!waste.length)return;var c=waste[waste.length-1];
    if(isKing(c)){T.play('kw');return;}
    if(sel&&sel.type==='waste'){sel=null;rn();return;}
    if(sel){if(T.play('w'+sel.idx))return;wrong(pyr[sel.idx],c);}else{_play('tap');G.sm('');}
    sel={type:'waste'};rn();
  }
  function tapStock(){if(!T.dealing&&!T.over&&stock.length)T.play('d');}
  // A finger may carry either card of a pair onto the other; a king is carried off to the deck's side
  P.hands(T.box,{busy:function(){return T.dealing||T.over;},busyTap:function(){T.skip();},play:_play,
    lift:function(g){
      var el=q(g),sp=[],i,me;if(!el||g==='s')return null;
      if(g==='w'){if(!waste.length)return null;for(i=0;i<28;i++)if(T.can('w'+i))sp.push({el:q('p'+i),id:'w'+i});el=el.lastChild||el;}
      else{me=+g.slice(1);if(T.can('k'+me))sp.push({el:q('w'),id:'k'+me});if(T.can('w'+me))sp.push({el:q('w'),id:'w'+me});for(i=0;i<28;i++)if(i!==me&&T.can(pair(me,i)))sp.push({el:q('p'+i),id:pair(me,i)});}
      return {els:[el],spots:sp,drop:function(w){T.play(w);}};
    }});

  function rn(){
    var _ag=document.getElementById('fg-ag');
    var _scrollY=_ag?_ag.scrollTop:0;
    var gd=T.box;gd.innerHTML='';
    // Smart-drop source: any exposed card that pairs (sum to 13) with selected.
    var srcCard=null;
    if(sel){
      if(sel.type==='pyr'&&!removed[sel.idx])srcCard=pyr[sel.idx];
      else if(sel.type==='waste'&&waste.length>0)srcCard=waste[waste.length-1];
    }
    // 7-wide base row drives sizing. The row-overlap shows ~60% of each card top.
    // Locked screen (22 Nov 2026, shell.js fill lock, like TriPeaks): the card
    // is sized once per screen so the seven rows and the stock fit the box; a
    // landscape phone puts the stock and waste beside the pyramid.
    var LK=!!(window._cdLocked&&window._cdLocked());
    var LAND=LK&&window.innerWidth>window.innerHeight&&window.innerHeight<=520;
    var lkKey=LK?(gd.clientWidth+'x'+(_ag?_ag.clientHeight:0)+(LAND?'L':'P')):'';
    var fit=window._cdFit?window._cdFit(7,LK?{maxW:84,gap:3,pad:LAND?100:10,container:gd,maxH:lkH[lkKey]||0}:{maxW:84,gap:3,pad:10}):{w:'clamp(48px,13vw,84px)',h:'clamp(67px,18.2vw,117px)',font:'clamp(.65rem,1.8vw,.9rem)',gap:'3px',raw:{h:117}};
    var pyW=fit.w,pyH=fit.h,pyF=fit.font;
    var rowOverlap = Math.round(fit.raw.h * 0.42); // negative margin between rows
    // Pyramid
    var pyrDiv=document.createElement('div');
    pyrDiv.style.cssText='display:flex;flex-direction:column;align-items:center;padding:4px 0';
    var idx=0;
    var rowsOut=dealtRows();
    for(var r=0;r<7;r++){
      var rowDiv=document.createElement('div');
      rowDiv.style.cssText='display:flex;gap:'+fit.gap+';justify-content:center';
      if(r>0)rowDiv.style.marginTop=(-rowOverlap)+'px';
      var fresh=isNewRow(r);
      for(var c=0;c<=r;c++){
        var pi=idx;
        // ⛔ AN UNDEALT ROW STILL TAKES UP ITS FULL GEOMETRY. Skipping the row
        // outright would let the triangle grow downward and shove the stock and
        // waste further down the screen seven times during one deal. With the
        // spacers the pyramid fills into a frame that never moves — which is
        // also why the same empty div already stands in for a removed card.
        if(r>=rowsOut||removed[pi]){
          var em=document.createElement('div');em.style.cssText='width:'+pyW+';height:'+pyH;
          rowDiv.appendChild(em);
        }else{
          var cd=_cdEl(pyr[pi]);
          cd.style.width=pyW;cd.style.height=pyH;cd.style.fontSize=pyF;
          // Only the row that just landed pops in; everything above it is
          // already on the table and must not re-animate on the next repaint.
          if(fresh)cd.className+=' cd-deal-in';
          /* covered cards are dimmed by TONE, not opacity: at .5 the white faces merged into one grey haze and 21 of 28 cards lost their edges (fleet audit row 151) */
          if(!isExposed(pi)){cd.style.filter='brightness(.5) saturate(.65)';cd.style.opacity='1';}
          else cd.style.cursor='pointer';
          if(sel&&sel.type==='pyr'&&sel.idx===pi)cd.className+=' gc-sel';
          // Smart-drop: this exposed card pairs with the selection → glow green.
          // Kings glow whenever they're exposed (they remove alone).
          if(isExposed(pi)){
            if(srcCard&&!(sel&&sel.type==='pyr'&&sel.idx===pi)&&canPair(srcCard,pyr[pi]))cd.classList.add('gc-legal');
            else if(!srcCard&&isKing(pyr[pi]))cd.classList.add('gc-legal');
          }
          (function(ii){if(!isExposed(ii))return;cd.setAttribute('data-g','p'+ii);cd.onclick=function(){tapPyr(ii)};})(pi);
          rowDiv.appendChild(cd);
        }
        idx++;
      }
      pyrDiv.appendChild(rowDiv);
    }
    gd.appendChild(pyrDiv);
    // Stock + Waste row
    var botRow=document.createElement('div');
    botRow.style.cssText='display:flex;gap:clamp(4px,1.2vw,6px);justify-content:center;padding:clamp(3px,1vw,6px) 0;align-items:center';
    var stEl=document.createElement('div');
    var _vw=window.innerWidth||360;
    var stkW=Math.round(Math.max(56,Math.min(110,_vw*0.135)));
    var stkH=Math.round(Math.max(78,Math.min(154,_vw*0.19)));
    if(LAND){stkW=64;stkH=90;}   // the stock's own size beside the pyramid (below)
    if(!stockDealt()){
      // ⛔ SHOW THE DECK THE CARDS ARE COMING OUT OF, in the stock's own slot,
      // so the final beat of the deal is the very pile the player then taps.
      // .gc takes its size from a CSS clamp in index.html, so the clamp is
      // mirrored here instead of guessed — pick a different number and the deck
      // visibly resizes at the moment it becomes the stock.
      // ⛔ THE CAPTION STAYS IN FLOW. Pinning this slot to the stock card's
      // height to stop the controls settling ~26px at the end of the deal was
      // tried and reverted: the caption then hangs out of the slot and on a
      // 375x667 phone it prints straight across the New Game button, because
      // there is only about 5px between the deck and the controls there. A
      // one-off 26px settle beats text on top of a button, and it is what
      // Hearts and Spades already do.
      stEl.innerHTML=_cdDeckHtml(52-(rowsOut*(rowsOut+1)/2),stkW,stkH,
        {shuffling:T.shuffling,label:T.shuffling?'shuffling\u2026':'dealing\u2026'});
    }
    else if(stock.length>0){stEl.className='gc gc-dn';_cdBackStyle(stEl);stEl.innerHTML='<span style="color:rgba(245,240,225,.95);font-size:clamp(.62rem,2vw,.82rem);font-weight:700;text-shadow:0 1px 4px rgba(0,0,0,.95),0 0 10px rgba(0,0,0,.85)">'+stock.length+'</span>';stEl.style.cursor='pointer';stEl.onclick=function(){tapStock()};}
    else{stEl.className='gc gc-empty';}
    if(stockDealt()){stEl.style.width=stkW+'px';stEl.style.height=stkH+'px';if(stock.length){stEl.setAttribute('data-g','s');stEl.setAttribute('role','button');stEl.setAttribute('aria-label','Turn the next card');}}
    botRow.appendChild(stEl);
    var wEl=pile(waste,stkW+'px',stkH+'px','w'),wTop=waste.length?wEl.lastChild:null;
    if(wTop){
      if(sel&&sel.type==='waste')wTop.classList.add('gc-sel');
      if(sel&&sel.type==='pyr'&&srcCard&&canPair(srcCard,waste[waste.length-1]))wTop.classList.add('gc-legal');
      else if(!sel&&isKing(waste[waste.length-1]))wTop.classList.add('gc-legal');
      wTop.style.cursor='pointer';wTop.onclick=function(){tapWaste();};
    }
    botRow.appendChild(wEl);
    if(LAND){
      // stock and waste stand in a column at the left of the pyramid, at one size
      botRow.style.cssText='display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:flex-start;flex:0 0 84px;padding:4px 0';
      gd.removeChild(pyrDiv);
      var row=document.createElement('div');
      row.style.cssText='display:flex;gap:10px;justify-content:center;align-items:flex-start;width:100%';
      pyrDiv.style.flex='1 1 auto';
      row.appendChild(botRow);row.appendChild(pyrDiv);gd.appendChild(row);
    }else gd.appendChild(botRow);
    if(LK&&!lkH[lkKey]){
      // seven rows, each 58% of a card below the one above
      var lh=window._cdLockH(pyrDiv,fit.raw.h,0,0,7,0.58);
      lkH[lkKey]=lh||fit.raw.h;
      if(lh&&lh<fit.raw.h){rn();return;}
    }
    if(_ag)_ag.scrollTop=_scrollY;
  }
  var lkH={};
  T.begin();
}

// a phone may still hold an older _cards.js that cannot fetch the shared files: ask for the new one first
window._gameFns.pyramid=function(a){
  if(window._cdNeed){window._cdNeed(a,GPY);return;}
  var s=document.createElement('script');s.src='/games/_cards.js?v=11';
  s.onload=function(){if(window._cdNeed)window._cdNeed(a,GPY);};document.head.appendChild(s);
};
})();
