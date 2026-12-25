// ═══ LUCID WINDS — Spider Solitaire ═══
(function(){
'use strict';
var G=window._G;
var _e=G.e,_play=G.play,_playWin=G.playWin,_setDiff=G.setDiff,ms=G.ms,mm=G.mm,mc=G.mc,sm=G.sm,sh=G.sh,_sr=G.sr,_st=G.st,_xt=G.xt;
// Card utilities (loaded by _cards.js)
var _cdMk=window._cdMk,_cdSh=window._cdSh,_cdEl=window._cdEl,_cdArt=window._cdArt;
var _cdRnk=window._cdRnk,_cdSuit=window._cdSuit,_cdIsRed=window._cdIsRed,_cdBackStyle=window._cdBackStyle;
var _SUIT_SYM=window._SUIT_SYM,_SUIT_CLR=window._SUIT_CLR,_RANK_SYM=window._RANK_SYM;
var _SUIT_NAME=window._SUIT_NAME,_CD_BASE=window._CD_BASE,_CD_BACK=window._CD_BACK;
// Tangibility kit (shuffle wiggle, staged deal scheduler, real card backs)
var _cdDeal=window._cdDeal,_cdDeckHtml=window._cdDeckHtml;

var P=window.LW_PAT,S=window.LW_SOLVE,D=window.LW_DEALS;

function GSP(a){
  P=window.LW_PAT;S=window.LW_SOLVE;D=window.LW_DEALS;
  var tab=[],stock=[],completed=0,sel=null,gameOver=false,moves=0,suits=1;
  var history=[]; // LIFO stack of pre-move snapshots for undo
  var log=[];     // the same moves as short words, kept between visits and played back
  var deal=0,kind='can',hints=0,paid=0,plan=null,thinkId=0,lays=0;
  var KEEP='lw_spider_game',SET='lw_spider_set';
  var SUITS=['spades','hearts','diamonds','clubs'],RANKS=['ace','2','3','4','5','6','7','8','9','10','jack','queen','king'];
  function nameOf(c){return RANKS[c.r]+' of '+SUITS[c.s];}
  function num(k){try{return parseInt(localStorage.getItem(k),10)||0;}catch(e){return 0;}}
  // ── THE DEAL (2026-08-21) ── a dealer sweeps across all ten columns and
  // comes back for the next row, so `dealt` counts rows, not cards. The model
  // is whole from the first frame; `dealing` only limits how much is drawn.
  var dealt=0,shuffling=false,dealHandle=null,dealing=false;
  var DEAL_ROWS=6;   // cols 0-3 hold six cards, cols 4-9 hold five → six rows deep
  var DEAL_SHUFFLE_MS=850,DEAL_STEP_MS=260;
  function colCount(c){return dealing?Math.min(dealt,tab[c].length):tab[c].length;}
  function isNewlyDealt(c,i){return dealing&&i===dealt-1;}
  // Cards still in the dealer's hand: the whole two decks minus everything laid.
  function deckLeft(){var n=104;for(var c=0;c<10;c++)n-=colCount(c);return n;}
  ms(a,'Runs <strong id="SPrn">0</strong> of 8 \u00b7 Moves <strong id="SPmv">0</strong> \u00b7 Deal <strong id="SPno">0</strong>');mm(a);
  var gd=document.createElement('div');gd.id='SPgd';a.appendChild(gd);
  function btn(id,fn,ic,t){return '<button class="gb" type="button" id="'+id+'" onclick="'+fn+'()" style="min-height:48px;">'+P.icon[ic]+t+'</button>';}
  P.css();
  var rail=mc(a);rail.classList.add('lw-r4');
  rail.innerHTML=btn('SPhint','_SPHint','hint','Hint')+btn('SPundoBtn','_SPUndo','undo','Undo')+btn('SPnew','_SPSheet','deal','New deal')+btn('SPstyle','_SPToggleStyle','style','Card style');
  function snapshot(){history.push(JSON.stringify({tab:tab,stock:stock,completed:completed,moves:moves}));}
  function dim(id,off){var b=document.getElementById(id);if(b){b.disabled=!!off;b.style.opacity=off?'0.45':'1';}}
  function refresh(){
    var el=document.getElementById('SPrn');if(el)el.textContent=completed;
    el=document.getElementById('SPmv');if(el)el.textContent=moves;
    el=document.getElementById('SPno');if(el)el.textContent=deal;
    dim('SPhint',dealing||gameOver);dim('SPundoBtn',dealing||gameOver||!history.length);
  }
  window._SPUndo=function(){
    if(history.length===0||gameOver||dealing)return;
    P.close();
    var snap=JSON.parse(history.pop());log.pop();
    tab=snap.tab;stock=snap.stock;completed=snap.completed;moves=snap.moves;
    sel=null;plan=null;
    _play('tap');sm('');
    keep();rn();refresh();think();
  };
  window._SPToggleStyle=function(){
    if(typeof window._cdToggleStyle!=='function'){if(window._toast)window._toast('The card styles are still loading. Try again in a moment.');return;}
    window._cdToggleStyle();rn();
  };
  window._cdActiveRn=function(){try{rn()}catch(e){}};
  // the lamp table, if the player chose it (Style sheet; games/_table.js)
  window._cdLamp&&window._cdLamp({id:'spider',cloth:'slate'});

  // ═══ ONE MOVE ═══ tt{c,i,to} a run from column to column, d a new row
  function id(c){return c.s*13+c.r;}
  function state(){
    var t=[],d=[],c,i;for(c=0;c<10;c++){t[c]=[];d[c]=0;for(i=0;i<tab[c].length;i++){t[c].push(id(tab[c][i]));if(!tab[c][i].up)d[c]++;}}
    return {t:t,d:d,k:stock.map(id),n:completed};
  }
  function headIdx(ci){   // where the run at the foot of a column begins
    var col=tab[ci],i=col.length-1;while(i>0&&col[i-1].up&&col[i-1].s===col[i].s&&col[i-1].r===col[i].r+1)i--;return i;
  }
  function canDeal(){return S.sp.canDeal(state());}
  function legal(m){
    if(m.k==='d')return canDeal();
    var col=tab[m.c],to=tab[m.to];if(!col||!to||m.c===m.to||!(m.i>=0)||m.i>=col.length||!col[m.i].up||m.i<headIdx(m.c))return false;
    return !to.length||to[to.length-1].r===col[m.i].r+1;
  }
  function flipTops(){for(var c=0;c<10;c++){var col=tab[c];if(col.length>0&&!col[col.length-1].up)col[col.length-1].up=true;}}
  function takeRun(ci){   // a whole king to ace run of one suit leaves the table
    var col=tab[ci],h=col.length-13;if(h<0||col[h].r!==12||!col[h].up||headIdx(ci)>h)return false;
    col.splice(h,13);completed++;return true;
  }
  function act(m){
    var c,run,i;
    if(m.k==='d'){for(c=0;c<10&&stock.length;c++){run=stock.pop();run.up=true;tab[c].push(run);}for(c=0;c<10;c++)takeRun(c);}
    else{run=tab[m.c].splice(m.i);for(i=0;i<run.length;i++)tab[m.to].push(run[i]);takeRun(m.to);}
    flipTops();moves++;
  }
  function word(m){return m.k==='d'?'d':'t'+m.c+'.'+m.i+'.'+m.to;}
  function unword(w){if(w==='d')return {k:'d'};var x=w.slice(1).split('.');return {k:'tt',c:+x[0],i:+x[1],to:+x[2]};}
  function play(m){
    if(dealing||gameOver||!legal(m))return false;
    if(plan&&plan[0]){if(word(plan[0])===word(m)){plan.shift();if(!plan.length)plan=null;}else plan=null;}
    var was=completed,map=null,r,i,T=window.LW_TABLE;
    if(m.k==='d'){   // the new row comes off the deck
      r=gd.querySelector('[data-g="s"]');r=r&&r.getBoundingClientRect();
      if(r&&r.width){map={};for(i=1;i<=10&&i<=stock.length;i++)map[stock[stock.length-i]._k]=r;}
    }
    snapshot();act(m);log.push(word(m));sel=null;
    _play('tap');sm('');
    if(completed>was){sm(completed===8?'':completed===1?'One run home. Seven to go':completed+' runs home');if(completed>paid){for(i=paid;i<completed;i++)_e('milestone');paid=completed;}}
    if(completed>=8){rn();refresh();_spWin();return true;}
    keep();rn();if(map&&T&&T.from&&P.lamp())T.from(map);refresh();think();
    return true;
  }
  // kept between visits: the deal and the moves, nothing else
  function keep(){P.save(KEEP,gameOver||!log.length?null:{d:deal,n:suits,k:kind,h:hints,l:log.join(' ')});}
  function resume(){
    var g=P.load(KEEP);if(!g||!g.d||!g.l)return false;
    kind=g.k||'any';suits=g.n===4?4:g.n===2?2:1;lay(g.d);
    var w=g.l.split(' '),i,m;
    for(i=0;i<w.length;i++){m=unword(w[i]);if(!legal(m)){P.save(KEEP,null);return false;}snapshot();act(m);log.push(w[i]);if(completed>paid)paid=completed;}
    if(completed>=8){P.save(KEEP,null);return false;}
    hints=g.h||0;return true;
  }

  // ═══ HINT, AND THE END OF THE ROAD ═══
  function chunk(q1,n,limit,done){
    var me=++thinkId,t0=Date.now();
    (function go(){
      if(me!==thinkId||gameOver||dealing)return;
      if(fingers&&fingers.held()){setTimeout(go,120);return;}
      var r=q1.step(n);
      if(!r&&limit&&Date.now()-t0>limit)r={late:true};
      if(!r){setTimeout(go,10);return;}
      done(r);
    })();
  }
  // With the deck empty the table is searched for anything still to be gained:
  // a card to turn, a column to clear, a run to finish. Only when every road
  // has been tried and none gains anything is the game called over.
  function think(){
    thinkId++;if(gameOver)return;
    if(stock.length){if(!S.sp.moves(state()).length&&canDeal())sm('Nothing moves. Tap the deck for a new row');return;}
    chunk(S.sp.alive(state(),6000),24,0,function(r){if(r.stuck)stuck();});
  }
  function stuck(){
    sm('No way on from here');
    setTimeout(function(){
      if(gameOver||dealing||stock.length||document.getElementById('LWPS'))return;
      var rows=[];if(history.length)rows.push({id:'undo',t:'Undo',s:'Take back the last move and look again',top:1,go:function(){window._SPUndo();}});
      rows.push({id:'same',t:'This deal again',s:'Deal '+deal+' from the start',go:function(){start(deal,suits,kind);}});
      rows.push({id:'next',t:'A new deal',s:kind==='any'?'A fresh shuffle':'One that can be won',go:function(){window._SPN();}});
      _play('buzz');
      P.sheet({title:'No moves left',text:(completed?completed+(completed===1?' run is':' runs are')+' home. ':'')+'The deck is empty and nothing more can be gained on this table.',rows:rows,end:'Look at the table'});
    },650);
  }
  function q(g){return gd.querySelector('[data-g="'+g+'"]');}
  function colEl(c){var e=gd.querySelectorAll('[data-c="'+c+'"]');return e[e.length-1]||null;}
  function point(){
    var m=plan[0],c,els=[],to,dy=0,i,h;
    if(m.k==='d'){sm('Tap the deck for a new row');P.show([q('s')],null,0);return;}
    c=tab[m.c][m.i];for(i=m.i;i<tab[m.c].length;i++)els.push(q('t,'+m.c+','+i));
    to=colEl(m.to);h=tab[m.to].length;dy=h&&to?to.getBoundingClientRect().height*0.28:0;
    sm(h?'Move the '+nameOf(c)+' onto the '+nameOf(tab[m.to][h-1]):'Move the '+nameOf(c)+' to the empty column');
    P.show(els,to,dy);
  }
  // first a whole way home, twice as wide the second time; failing that, the
  // way to the tidiest table that was found
  window._SPHint=function(){
    if(dealing||gameOver)return;
    if(sel){sel=null;rn();}
    hints++;
    if(plan){point();return;}
    sm('Looking');
    var s0=state(),q1=S.sp.search(s0,14);
    chunk(q1,10,2600,function(r){
      if(r.way&&r.way.length){plan=r.way;point();return;}
      var q2=S.sp.search(s0,suits===1?40:50);
      chunk(q2,10,3200,function(r2){
        var w=r2.way||q2.far();
        if(!w.length)w=q1.far();
        if(!w.length&&canDeal())w=[{k:'d'}];
        if(w.length){plan=w;point();}
        else sm('No good way on from here. Undo a little');
      });
    });
  };

  // ═══ DEALS ═══
  function list(){return (D&&D['sp'+suits])||[];}
  function fresh(k,n){if(n)suits=n;start(P.pick(k,list(),num('lw_spider_w'),deal),suits,k);}
  function lay(no){
    var s=S.sp.deal(no,suits),c,i,base=1e6+(++lays)*200,k=0;   // each card is known by its number from the start, so an undone card is the same card
    function mk(x,up){return {s:(x/13)|0,r:x%13,up:up,_k:base+(k++)};}
    deal=no;tab=[];for(c=0;c<10;c++){tab[c]=[];for(i=0;i<s.t[c].length;i++)tab[c].push(mk(s.t[c][i],i>=s.d[c]));}
    stock=s.k.map(function(x){return mk(x,false);});
    completed=0;sel=null;gameOver=false;moves=0;hints=0;paid=0;plan=null;history=[];log=[];thinkId++;
  }
  function start(no,n,k){
    suits=n;kind=k;P.save(SET,{k:kind==='day'?'can':kind,n:suits});P.save(KEEP,null);
    _setDiff(suits<=1?'easy':suits<=2?'medium':'hard');lay(no);startDeal();
  }
  window._SPSheet=function(){
    var di=P.dayInfo('spider'),n=suits;function go(k){return function(){fresh(k,n);};}
    P.sheet({title:'A new deal',seg:{list:[[1,'One suit'],[2,'Two suits'],[4,'Four suits']],on:suits,pick:function(v){n=+v;}},rows:[
      {id:'can',t:'One that can be won',s:function(){var a=suits,t;suits=n;t=P.rungSay(list(),num('lw_spider_w'));suits=a;return t;},top:1,go:go('can')},
      {id:'any',t:'Any deal',s:'A fresh shuffle, as it comes',go:go('any')},
      {id:'day',t:'Deal of the day',s:di.say+(di.done?', won today':', the same cards for everyone')+(di.run>1?'. '+di.run+' days running':''),week:function(){return di.week;},go:go('day')},
      {id:'same',t:'This deal again',s:'Deal '+deal+' from the start',go:function(){start(deal,suits,kind);}}
    ]});
  };
  function startDeal(){
    // Cancel first: a deal still in flight must not lay cards into the new one.
    if(dealHandle)dealHandle.cancel();
    P.close();dealt=0;dealing=true;shuffling=true;
    rn();refresh();
    var rows=[];for(var r=0;r<DEAL_ROWS;r++)rows.push(r);
    dealHandle=_cdDeal({
      steps:rows, shuffleMs:DEAL_SHUFFLE_MS, stepMs:DEAL_STEP_MS,
      alive:function(){return dealing;},
      onShuffle:function(){shuffling=true;},
      onShuffleEnd:function(){shuffling=false;rn();},
      onStep:function(step,i){dealt=i+1;rn();},
      onDone:ready
    });
  }
  function ready(){
    dealing=false;shuffling=false;rn();refresh();
    if(!num('lw_spider_w')&&!log.length)sm('Build king down to ace in one suit and the run goes home');
    else if(!log.length)sm(kind==='can'?'This deal can be won':kind==='day'?'Deal of the day':'');
  }
  function skipDeal(){if(!dealing)return;if(dealHandle)dealHandle.cancel();ready();}
  function _spWin(){
    gameOver=true;thinkId++;P.save(KEEP,null);refresh();sm('All eight runs are home');
    _play('win');_playWin();_e('game_win');_sr('spider',{w:true,s:moves,lo:1});
    var bk='lw_spider_b'+suits,w=num('lw_spider_w')+1,b=num(bk),nb=!b||moves<b,run=kind==='day'?P.dayWon('spider'):0;
    try{localStorage.setItem('lw_spider_w',String(w));if(nb)localStorage.setItem(bk,String(moves));}catch(e){}
    var line=moves+' moves'+(hints?' and '+hints+(hints===1?' hint':' hints'):', no hints');
    var sub=(suits===1?'One suit':suits===2?'Two suits':'Four suits')+', deal '+deal+'. '+(run?(run===1?'Deal of the day done':run+' days running'):nb&&b?'Your best yet':b?'Your best is '+Math.min(b,moves):w===1?'Your first win':w+' wins');
    if(window._lwGameEnd)window._lwGameEnd({won:true,title:'All eight runs home',line:line,sub:sub,retry:function(){window._SPN();},retryLabel:'Next deal',viewLabel:'view the table',delay:900});
  }

  // ═══ A CARD IS TAPPED ═══ a card of its own suit first, else the one card
  // that takes it, else an empty column. Two that would both do light up.
  function from(g){
    var x=g.split(','),c=+x[1],i=+x[2],col,card,to,t,f;
    if(x[0]!=='t')return null;col=tab[c];card=col&&col[i];if(!card)return null;
    f={card:card,c:c,i:i,spots:[],up:card.up,run:card.up&&i>=headIdx(c)};
    if(!f.run)return f;
    for(to=0;to<10;to++){if(to===c)continue;t=tab[to];
      if(!t.length)f.spots.push({to:to,bare:1,m:{k:'tt',c:c,i:i,to:to}});
      else if(t[t.length-1].r===card.r+1)f.spots.push({to:to,same:t[t.length-1].s===card.s,len:t.length-headIdx(to),m:{k:'tt',c:c,i:i,to:to}});}
    return f;
  }
  function cardsOf(f){var els=[],i;for(i=f.i;i<tab[f.c].length;i++)els.push(q('t,'+f.c+','+i));return els;}
  function tapCard(g){
    if(dealing||gameOver)return;
    var x=g.split(','),f,i,s,same=null,o=[],bare=null;
    if(sel){
      var was=sel;sel=null;
      for(i=0;i<was.spots.length;i++)if(was.spots[i].to===+x[1]){play(was.spots[i].m);return;}
      if(was.g===g){sm('');rn();return;}
      rn();
    }
    f=from(g);if(!f)return;
    if(!f.up){P.shake([q(g)]);_play('click');sm('Move the cards on top of it and it turns over');return;}
    if(!f.run){P.shake(cardsOf(f));_play('click');sm('Only cards of one suit, each one lower, move together');return;}
    for(i=0;i<f.spots.length;i++){s=f.spots[i];if(s.bare){if(!bare&&f.i>0)bare=s;}else if(s.same){if(!same||s.len>same.len)same=s;}else o.push(s);}
    if(same){play(same.m);return;}
    if(o.length>1){sel={g:g,c:f.c,i:f.i,spots:f.spots};_play('click');sm(o.length+' places for the '+nameOf(f.card)+'. Tap one');rn();return;}
    s=o[0]||bare;if(s){play(s.m);return;}
    P.shake(cardsOf(f));_play('click');sm('The '+nameOf(f.card)+' has nowhere to go yet');
  }
  function tapPlace(g){if(sel)tapCard(g);}
  function dealStock(){
    if(gameOver||dealing||stock.length===0)return;
    if(sel){sel=null;rn();}
    if(!canDeal()){var e=[],c;for(c=0;c<10;c++)if(!tab[c].length)e.push(colEl(c));P.shake(e);_play('click');sm('Every column needs a card before a new row');return;}
    play({k:'d'});
  }

  // ═══ A CARD IS HELD ═══
  var fingers=P.hands(gd,{
    busy:function(){return dealing||gameOver;},
    busyTap:skipDeal,
    play:_play,
    lift:function(g){
      var f=from(g);if(!f||!f.run)return null;var spots=[],i,col;
      for(i=0;i<f.spots.length;i++){col=colEl(f.spots[i].to);spots.push({el:col,id:i,tall:true,top:col.parentNode.getBoundingClientRect().top});}
      return {els:cardsOf(f),spots:spots,drop:function(j){sel=null;play(f.spots[j].m);}};
    },
    miss:function(g,to){
      var f=from(g),x=to.split(',');if(!f||(x[0]!=='t'&&x[0]!=='e')||+x[1]===f.c)return;
      sm(f.card.r===12?'A king needs an empty column':'The '+nameOf(f.card)+' needs a '+RANKS[f.card.r+1]);
    }
  });
  function rn(){
    var _ag=document.getElementById('fg-ag');
    var _scrollY=_ag?_ag.scrollTop:0;
    gd.innerHTML='';
    // a run waiting for its choice: the places it could go light up
    var lit={},li;if(sel)for(li=0;li<sel.spots.length;li++)lit[sel.spots[li].to]=1;
    // 10-column Spider — tightest horizontal budget of any solitaire.
    // Hoisted above the top row because the deck is sized off the tableau card:
    // it should read as the same deck those cards are coming out of.
    // Locked screen (22 Nov 2026): the card is sized once per screen so a deep
    // column (five backs under ten faces at Stephen's 26% reveal) fits the
    // box, and a landscape phone puts the deck beside the table, not above it.
    var LK=!!(window._cdLocked&&window._cdLocked());
    var LAND=LK&&window.innerWidth>window.innerHeight&&window.innerHeight<=520;
    var lkKey=LK?(gd.clientWidth+'x'+(_ag?_ag.clientHeight:0)+(LAND?'L':'P')):'';
    var fit=window._cdFit?window._cdFit(10,LK?{maxW:72,gap:2,pad:LAND?86:6,container:gd,maxH:lkH[lkKey]||0}:{maxW:72,gap:2,pad:6}):{w:'clamp(40px,10.5vw,70px)',h:'clamp(56px,14.7vw,98px)',font:'clamp(.55rem,1.5vw,.72rem)',gap:'2px',raw:{w:70,h:98}};
    var spW=fit.w,spH=fit.h,spF=fit.font;
    var topRow=document.createElement('div');
    // min(100vw,700px) + right padding — the old clamp(...,100vw,...) with a
    // flex:1 spacer pushed the runs counter flush past the right edge
    // ("0/8 ru" at every phone width).
    topRow.style.cssText='display:flex;gap:clamp(4px,1.2vw,6px);justify-content:center;padding:clamp(2px,1vw,4px) 12px;width:min(calc(100vw - 8px),700px);max-width:100%;margin:0 auto;align-items:center;box-sizing:border-box';
    // ── The deck ────────────────────────────────────────────────
    // One element doing two jobs: the dealer's hand while the table fills, and
    // the stock pile afterwards. Both go through _cdDeckHtml so the pile is a
    // stack of real card backs instead of a single flat rectangle.
    // 48px floor — this is a tap target on the narrowest phone.
    var deckW=Math.max(48,Math.min(66,fit.raw.w+10));
    var deckH=Math.round(deckW*1.425);
    var stEl=document.createElement('div');
    // ⛔ The caption's height is reserved whether or not a caption is showing.
    // Without it the entire tableau jumps up the screen on the frame the deal
    // ends and "dealing…" disappears.
    stEl.style.cssText='display:flex;flex-direction:column;align-items:center;justify-content:flex-start;flex-shrink:0;height:'+(deckH+30)+'px';
    if(dealing){
      stEl.innerHTML=_cdDeckHtml(deckLeft(),deckW,deckH,{shuffling:shuffling,label:shuffling?'shuffling\u2026':'dealing\u2026'});
    }else if(stock.length>0){
      // The number on the pile stays what it has always been here: DEALS left,
      // not cards left. One tap sends ten cards out.
      stEl.innerHTML=_cdDeckHtml(Math.ceil(stock.length/10),deckW,deckH,{});
      stEl.style.cursor='pointer';stEl.setAttribute('data-g','s');stEl.setAttribute('role','button');stEl.setAttribute('aria-label','Deal a new row');stEl.onclick=function(){dealStock()};
    }else{
      var emp=document.createElement('div');emp.className='gc gc-empty';
      emp.style.width=deckW+'px';emp.style.height=deckH+'px';stEl.appendChild(emp);
    }
    topRow.appendChild(stEl);
    var sp=document.createElement('div');sp.style.flex='1';topRow.appendChild(sp);
    var info=document.createElement('div');info.style.cssText='color:var(--gold);font-family:DM Mono,monospace;font-size:.75rem';
    if(completed&&!LAND){info.style.whiteSpace='nowrap';info.textContent=completed+' of 8 home';topRow.appendChild(info);}
    gd.appendChild(topRow);
    var tabRow=document.createElement('div');
    tabRow.style.cssText='display:flex;gap:'+fit.gap+';justify-content:center;padding:4px 0;width:100%;max-width:100vw;margin:0 auto';
    for(var c=0;c<10;c++){
      var colDiv=document.createElement('div');colDiv.className='gc-stk';
      colDiv.style.minWidth=spW;
      var colLegal=!!lit[c];
      // Mid-deal a column shows only the rows that have landed on it; once the
      // deal is done colCount() is just tab[c].length again.
      var shown=colCount(c);
      if(shown===0){
        var em=document.createElement('div');em.className='gc gc-empty';em.style.width=spW;em.style.height=spH;
        if(colLegal)em.classList.add('gc-legal');
        em.setAttribute('data-g','e,'+c);em.setAttribute('data-c',c);
        (function(ci){em.onclick=function(){tapPlace('e,'+ci)}})(c);
        colDiv.appendChild(em);
      }else{
        // Peek math — Spider piles can grow to 18+ cards, so the peek
        // compresses with depth but starts at Klondike's 28% reveal so
        // ranks and suits are legible on all but the deepest piles.
        var depth=shown;
        // Locked (22 Nov 2026), the overlap is the lock's job: a column keeps the full
        // reveal while there is room and tightens only as far as it must (_cdLockSqueeze).
        var depthMult = LK ? 1.0 : (depth>14?0.5:depth>11?0.65:depth>8?0.8:1.0);
        // Stephen 2026-06-28: deep piles (15+) compressed to a ~14% reveal,
        // "smooshing" the rank+suit corner so it was both illegible AND too
        // thin a strip to tap — which is why a full K-to-2 run couldn't be
        // grabbed by its head card. Floor the reveal at 26% of card height so
        // the top-left corner stays readable and tappable at any depth. The
        // column scrolls, so the extra height is fine.
        var revealFrac=0.28*depthMult; if(revealFrac<0.26)revealFrac=0.26;
        var peekOverlap=Math.round(fit.raw.h * (1 - revealFrac));
        for(var i=0;i<depth;i++){
          var cd=_cdEl(tab[c][i]);
          cd.style.width=spW;cd.style.height=spH;cd.style.fontSize=spF;
          if(i>0)cd.style.marginTop=(-peekOverlap)+'px';
          // Only the bottom (top-of-stack) card shows its full face.
          // Every card under it should hide center art + bottom-right
          // corner so they don't leak through via the overlap math.
          if(i<depth-1)cd.classList.add('gc-peek');
          if(sel&&sel.c===c&&i>=sel.i)cd.className+=' gc-sel';
          if(colLegal&&i===depth-1)cd.classList.add('gc-legal');
          // ⛔ ONLY the row that just landed animates. rn() rebuilds every card
          // from scratch, so tagging anything older would re-run the pop on the
          // whole table at every step.
          if(isNewlyDealt(c,i))cd.classList.add('cd-deal-in');
          cd.setAttribute('data-g','t,'+c+','+i);cd.setAttribute('data-c',c);
          (function(ci,ii){cd.onclick=function(){tapCard('t,'+ci+','+ii)}})(c,i);
          colDiv.appendChild(cd);
        }
      }
      tabRow.appendChild(colDiv);
    }
    if(LAND){
      // the deck and the runs count stand at the left of the table
      gd.removeChild(topRow);
      topRow.style.cssText='display:flex;flex-direction:column;gap:6px;align-items:center;flex:0 0 76px;width:76px;padding:4px 0;box-sizing:border-box';
      sp.style.flex='0 0 0px';
      tabRow.style.width='auto';tabRow.style.flex='1 1 auto';tabRow.style.margin='0';
      var row=document.createElement('div');
      row.style.cssText='display:flex;gap:6px;align-items:flex-start;width:100%';
      row.appendChild(topRow);row.appendChild(tabRow);gd.appendChild(row);
    }else gd.appendChild(tabRow);
    if(LK&&!lkH[lkKey]){
      // sized for five backs under ten faces; a deeper column tightens (below)
      var lh=window._cdLockH(tabRow,fit.raw.h,0,5,10,0.26);
      lkH[lkKey]=lh||fit.raw.h;
      if(lh&&lh<fit.raw.h){rn();return;}
    }
    // Stephen 2026-06-28: the rank corner stays readable and tappable, so
    // the squeeze stops at his 26% reveal before it goes any tighter
    if(window._cdLockSqueeze)window._cdLockSqueeze(tabRow.children,0.26);
    if(_ag)_ag.scrollTop=_scrollY;
  }
  var lkH={};
  // _SPN deals again in the way last chosen; _SPS sets the number of suits first
  window._SPN=function(){fresh(kind==='day'?'can':kind);};
  window._SPS=function(v){v=parseInt(v,10);fresh(kind==='day'?'can':kind,v===4?4:v===2?2:1);};
  if(window._lwRegisterGameCleanup)window._lwRegisterGameCleanup(function(){
    thinkId++;dealing=false;
    if(dealHandle)dealHandle.cancel();
    if(window._cdActiveRn)window._cdActiveRn=null;
  });
  if(resume()){_setDiff(suits<=1?'easy':suits<=2?'medium':'hard');rn();refresh();sm('Your game, as you left it');think();}
  else{var st0=P.load(SET)||{};fresh(st0.k||'can',st0.n===4?4:st0.n===2?2:1);}
}

// a phone may still hold an older _cards.js that cannot fetch the shared files: ask for the new one first
window._gameFns.spider=function(a){
  if(window._cdNeed){window._cdNeed(a,GSP);return;}
  var s=document.createElement('script');s.src='/games/_cards.js?v=11';
  s.onload=function(){if(window._cdNeed)window._cdNeed(a,GSP);};document.head.appendChild(s);
};
})();
