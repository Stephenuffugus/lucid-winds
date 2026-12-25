// ═══ LUCID WINDS — FreeCell ═══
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

var P=window.LW_PAT,S=window.LW_SOLVE,D=window.LW_DEALS;

function GFC(a){
  P=window.LW_PAT;S=window.LW_SOLVE;D=window.LW_DEALS;
  var tab=[],free=[null,null,null,null],fnd=[[],[],[],[]],sel=null,gameOver=false,moves=0;
  var history=[]; // LIFO stack of pre-move snapshots for undo
  var log=[];     // the same moves as short words, kept between visits and played back
  var deal=0,kind='can',hints=0,paid={},plan=null,thinkId=0,finishId=0,told='',lays=0;
  var KEEP='lw_freecell_game',SET='lw_freecell_set';
  var SUITS=['spades','hearts','diamonds','clubs'],RANKS=['ace','2','3','4','5','6','7','8','9','10','jack','queen','king'];
  function nameOf(c){return RANKS[c.r]+' of '+SUITS[c.s];}
  function num(k){try{return parseInt(localStorage.getItem(k),10)||0;}catch(e){return 0;}}
  // THE DEAL: a row at a time across all eight columns, seven rows (row seven
  // reaches columns 1 to 4 only, which is where 7/7/7/7/6/6/6/6 comes from).
  // The model is whole from the first frame; dealtRows is only a curtain.
  // 850 ms of shuffle and seven rows of 250 ms. A tap lays it all at once.
  var dealtRows=0,dealing=false,shuffling=false,dealHandle=null;
  function dealtTotal(){var n=0;for(var d=0;d<8;d++)n+=Math.min(dealtRows,tab[d].length);return n;}
  ms(a,'Moves <strong id="FCmv">0</strong> \u00b7 Home <strong id="FChm">0</strong> of 52 \u00b7 Deal <strong id="FCno">0</strong>');mm(a);
  var gd=document.createElement('div');gd.id='FCgd';a.appendChild(gd);
  function btn(id,fn,ic,t){return '<button class="gb" type="button" id="'+id+'" onclick="'+fn+'()" style="min-height:48px;">'+P.icon[ic]+t+'</button>';}
  P.css();
  var rail=mc(a);rail.classList.add('lw-r5');
  rail.innerHTML=btn('FChint','_FCHint','hint','Hint')+btn('FCundoBtn','_FCUndo','undo','Undo')+btn('FCautoBtn','_FCAuto','end','Finish')+btn('FCnew','_FCSheet','deal','New deal')+btn('FCstyle','_FCToggleStyle','style','Card style');
  function snapshot(){history.push(JSON.stringify({tab:tab,free:free,fnd:fnd,moves:moves}));}
  function dim(id,off){var b=document.getElementById(id);if(b){b.disabled=!!off;b.style.opacity=off?'0.45':'1';}return b;}
  function refresh(){
    var el=document.getElementById('FCmv');if(el)el.textContent=moves;
    el=document.getElementById('FCno');if(el)el.textContent=deal;
    el=document.getElementById('FChm');if(el)el.textContent=52-left();
    dim('FChint',dealing||gameOver||finishId);
    dim('FCundoBtn',dealing||gameOver||!history.length);
    var ok=!dealing&&!gameOver&&!finishId&&!!finish(),b=dim('FCautoBtn',!ok);
    if(b){if(ok)b.classList.add('lw-ready');else b.classList.remove('lw-ready');}
    if(ok&&told!=='ready'){told='ready';sm('Nothing is in the way now. Finish can take it from here');}
  }
  function id(c){return c.s*13+c.r;}
  function state(){
    var t=[],c,i;for(c=0;c<8;c++){t[c]=[];for(i=0;i<tab[c].length;i++)t[c].push(id(tab[c][i]));}
    return {t:t,c:free.map(function(x){return x?id(x):-1;}),f:[fnd[0].length,fnd[1].length,fnd[2].length,fnd[3].length]};
  }
  function left(){return 52-fnd[0].length-fnd[1].length-fnd[2].length-fnd[3].length;}

  // ═══ ONE MOVE ═══ the words of games/_solve.js: tt{c,i,to} column to column,
  // tf{c} and cf{c} home from a column or a cell, tc{c,to} into a cell, ct{c,to} out of one
  function headOf(m){return m.k==='tt'?tab[m.c][m.i]:m.k==='ct'||m.k==='cf'?free[m.c]:tab[m.c][tab[m.c].length-1];}
  function canFnd(card){return card.r===fnd[card.s].length;}
  function canTab(card,ci){var col=tab[ci];if(!col.length)return true;var top=col[col.length-1];return _cdIsRed(top.s)!==_cdIsRed(card.s)&&card.r===top.r-1;}
  // how many cards may go at once: one more than the free cells, twice as many
  // for every empty column that is not itself the goal
  function room(toEmpty){var n=1,e=0,i;for(i=0;i<4;i++)if(!free[i])n++;for(i=0;i<8;i++)if(!tab[i].length)e++;if(toEmpty)e--;return n*Math.pow(2,Math.max(0,e));}
  function isRun(ci,i){for(i++;i<tab[ci].length;i++){var x=tab[ci][i],y=tab[ci][i-1];if(_cdIsRed(x.s)===_cdIsRed(y.s)||x.r!==y.r-1)return false;}return true;}
  function legal(m){
    var c=(m.c>=0)&&headOf(m);if(!c)return false;
    if(m.k==='tf'||m.k==='cf')return canFnd(c);
    if(m.k==='tc')return m.to>=0&&m.to<4&&!free[m.to];
    if(!tab[m.to]||!canTab(c,m.to))return false;
    if(m.k==='tt')return m.c!==m.to&&isRun(m.c,m.i)&&tab[m.c].length-m.i<=room(!tab[m.to].length);
    return m.k==='ct';
  }
  function act(m){
    var c,run,i;
    if(m.k==='tt'){run=tab[m.c].splice(m.i);for(i=0;i<run.length;i++)tab[m.to].push(run[i]);}
    else if(m.k==='tf'){c=tab[m.c].pop();fnd[c.s].push(c);}
    else if(m.k==='cf'){c=free[m.c];free[m.c]=null;fnd[c.s].push(c);}
    else if(m.k==='tc')free[m.to]=tab[m.c].pop();
    else{tab[m.to].push(free[m.c]);free[m.c]=null;}
    moves++;
  }
  function word(m){return m.k==='tt'?'t'+m.c+'.'+m.i+'.'+m.to:m.k==='tf'?'f'+m.c:m.k==='cf'?'h'+m.c:m.k==='tc'?'c'+m.c+'.'+m.to:'u'+m.c+'.'+m.to;}
  function unword(w){
    var x=w.slice(1).split('.'),k=w.charAt(0);
    return k==='t'?{k:'tt',c:+x[0],i:+x[1],to:+x[2]}:k==='f'?{k:'tf',c:+x[0]}:k==='h'?{k:'cf',c:+x[0]}:k==='c'?{k:'tc',c:+x[0],to:+x[1]}:{k:'ct',c:+x[0],to:+x[1]};
  }
  function play(m){
    if(dealing||gameOver||!legal(m))return false;
    var c=headOf(m),home=m.k==='tf'||m.k==='cf',w=plan&&plan[0];
    if(w){if(w.k===m.k&&w.c===m.c&&(home||w.to===m.to||m.k==='tc')&&(m.k!=='tt'||w.i===m.i)){if(m.k==='tc'&&w.to!==m.to)plan=null;else{plan.shift();if(!plan.length)plan=null;}}else plan=null;}
    snapshot();act(m);log.push(word(m));sel=null;
    _play('tap');
    if(home&&!paid[id(c)]){paid[id(c)]=1;_e('progress');}
    if(told!=='ready')sm('');
    if(!left()){rn();refresh();_fcWin();return true;}
    keep();rn();refresh();think();
    return true;
  }
  // kept between visits: the deal and the moves, nothing else
  function keep(){P.save(KEEP,gameOver||!log.length?null:{d:deal,k:kind,h:hints,l:log.join(' ')});}
  function resume(){
    var g=P.load(KEEP);if(!g||!g.d||!g.l)return false;
    kind=g.k||'any';lay(g.d);
    var w=g.l.split(' '),i,m;
    for(i=0;i<w.length;i++){m=unword(w[i]);if(!legal(m)){P.save(KEEP,null);return false;}if(m.k==='tf'||m.k==='cf')paid[id(headOf(m))]=1;snapshot();act(m);log.push(w[i]);}
    if(!left()){P.save(KEEP,null);return false;}
    hints=g.h||0;return true;
  }
  window._FCUndo=function(){
    if(dealing||history.length===0||gameOver)return;
    finishId=0;P.close();
    var snap=JSON.parse(history.pop());log.pop();
    tab=snap.tab;free=snap.free;fnd=snap.fnd;moves=snap.moves;
    sel=null;plan=null;told='';
    _play('tap');sm('');
    keep();rn();refresh();think();
  };
  // Finish: when every card left can go straight home, one after another
  function finish(){
    var s=state(),way=[],ms1,i,hit;
    for(;;){
      hit=null;ms1=S.fc.moves(s);for(i=0;i<ms1.length;i++)if(ms1[i].k==='tf'||ms1[i].k==='cf'){hit=ms1[i];break;}
      if(!hit)break;way.push(hit);s=S.fc.apply(s,hit);
    }
    return way.length&&S.fc.won(s)?way:null;
  }
  window._FCAuto=function(){
    if(dealing||gameOver||finishId)return;
    var way=finish();if(!way)return;
    P.close();var me=finishId=Date.now(),i=0;
    (function step(){
      if(me!==finishId||gameOver)return;
      if(i>=way.length||!play({k:way[i].k,c:way[i].c})){finishId=0;refresh();return;}
      i++;setTimeout(step,Math.max(70,130-i*2));
    })();
  };
  window._FCToggleStyle=function(){
    if(typeof window._cdToggleStyle!=='function'){if(window._toast)window._toast('The card styles are still loading. Try again in a moment.');return;}
    window._cdToggleStyle();rn();
  };
  window._cdActiveRn=function(){try{rn()}catch(e){}};
  // the lamp table, if the player chose it (Style sheet; games/_table.js)
  window._cdLamp&&window._cdLamp({id:'freecell',cloth:'loden'});

  // ═══ HINT, AND THE END OF THE ROAD ═══  every card is face up, so the hint
  // looks for a line that wins and keeps to it
  function seek(cap,done){
    var me=++thinkId,q1=S.fc.search(state(),cap);
    (function go(){
      if(me!==thinkId||gameOver||dealing)return;
      if(fingers&&fingers.held()){setTimeout(go,120);return;}
      var r=q1.step(160);if(!r){setTimeout(go,12);return;}
      done(r);
    })();
  }
  function think(){   // with a free cell or an empty column there is always something to do
    thinkId++;if(finishId||gameOver)return;
    for(var i=0;i<4;i++)if(!free[i])return;for(i=0;i<8;i++)if(!tab[i].length)return;
    seek(5000,function(r){if(r.stuck)stuck();});
  }
  function stuck(){
    sm('No way on from here');
    setTimeout(function(){
      if(gameOver||dealing||document.getElementById('LWPS'))return;
      var rows=[];if(history.length)rows.push({id:'undo',t:'Undo',s:'Take back the last move and look again',top:1,go:function(){window._FCUndo();}});
      rows.push({id:'same',t:'This deal again',s:'Deal '+deal+' from the start',go:function(){start(deal,kind);}});
      rows.push({id:'next',t:'A new deal',s:kind==='any'?'A fresh shuffle':'One that can be won',go:function(){window._FCN();}});
      _play('buzz');
      P.sheet({title:'The cells are full',text:left()+' cards are still on the way home, and every road from here has been tried.',rows:rows,end:'Look at the table'});
    },650);
  }
  function q(g){return gd.querySelector('[data-g="'+g+'"]');}
  function colEl(c){var e=gd.querySelectorAll('[data-c="'+c+'"]');return e[e.length-1]||null;}
  function point(){
    var m=plan[0],c=headOf(m),els=[],to,dy=0,i,h;
    if(m.k==='tt')for(i=m.i;i<tab[m.c].length;i++)els.push(q('t,'+m.c+','+i));
    else if(m.k==='ct'||m.k==='cf')els.push(q('c,'+m.c));
    else els.push(q('t,'+m.c+','+(tab[m.c].length-1)));
    if(m.k==='tf'||m.k==='cf'){to=q('f,'+c.s)||q('F,'+c.s);sm('Send the '+nameOf(c)+' home');}
    else if(m.k==='tc'){to=q('C,'+m.to);sm('Park the '+nameOf(c)+' in a free cell');}
    else{to=colEl(m.to);h=tab[m.to].length;dy=h&&to?to.getBoundingClientRect().height*0.28:0;sm(h?'Move the '+nameOf(c)+' onto the '+nameOf(tab[m.to][h-1]):'Move the '+nameOf(c)+' to the empty column');}
    P.show(els,to,dy);
  }
  window._FCHint=function(){
    if(dealing||gameOver||finishId)return;
    if(sel){sel=null;rn();}
    hints++;
    if(plan){point();return;}
    sm('Looking');
    seek(20000,function(r){
      if(r.way&&r.way.length){plan=r.way;point();}
      else if(r.stuck)sm('This deal can no longer be won from here. Undo a little');
      else sm('No clear way from here. Undo a little');
    });
  };

  // ═══ DEALS ═══
  function fresh(k){start(P.pick(k,D.fc,num('lw_freecell_w'),deal),k);}
  function lay(no){
    var ids=S.deck(no),i,x,base=1e6+(++lays)*100;   // each card is known by its number from the start, so an undone card is the same card
    deal=no;tab=[];for(i=0;i<8;i++)tab.push([]);
    for(i=0;i<52;i++){x=ids.pop();tab[i%8].push({s:(x/13)|0,r:x%13,up:true,_k:base+i});}
    free=[null,null,null,null];fnd=[[],[],[],[]];sel=null;gameOver=false;moves=0;hints=0;paid={};plan=null;told='';
    history=[];log=[];thinkId++;finishId=0;
  }
  function start(no,k){kind=k;P.save(SET,{k:kind==='day'?'can':kind});P.save(KEEP,null);lay(no);startDeal();}
  window._FCSheet=function(){
    if(finishId){finishId=0;refresh();}
    var di=P.dayInfo('freecell');function go(k){return function(){fresh(k);};}
    P.sheet({title:'A new deal',rows:[
      {id:'can',t:'One that can be won',s:P.rungSay(D.fc,num('lw_freecell_w')),top:1,go:go('can')},
      {id:'any',t:'Any deal',s:'A fresh shuffle. Nearly all of them can be won',go:go('any')},
      {id:'day',t:'Deal of the day',s:di.say+(di.done?', won today':', the same cards for everyone')+(di.run>1?'. '+di.run+' days running':''),week:function(){return di.week;},go:go('day')},
      {id:'same',t:'This deal again',s:'Deal '+deal+' from the start',go:function(){start(deal,kind);}}
    ]});
  };
  function startDeal(){
    if(dealHandle)dealHandle.cancel();   // a deal still in flight must not lay cards into the new one
    P.close();dealtRows=0;dealing=true;shuffling=true;
    rn();refresh();
    dealHandle=_cdDeal({
      steps:[0,1,2,3,4,5,6], shuffleMs:850, stepMs:250,
      alive:function(){return dealing;},
      onShuffle:function(){shuffling=true;},
      onShuffleEnd:function(){shuffling=false;rn();},
      onStep:function(row){dealtRows=row+1;rn();},
      onDone:ready
    });
  }
  function ready(){
    dealing=false;shuffling=false;rn();refresh();
    if(!num('lw_freecell_w')&&!log.length)sm('Dig out the aces. The four cells hold one card each');
    else if(!log.length)sm(kind==='can'?'This deal can be won':kind==='day'?'Deal of the day':'');
  }
  function skipDeal(){if(!dealing)return;if(dealHandle)dealHandle.cancel();ready();}
  function _fcWin(){
    gameOver=true;finishId=0;thinkId++;P.save(KEEP,null);refresh();sm('Every suit is home');
    _play('win');_playWin();_e('game_win');_sr('freecell',{w:true,s:moves,lo:1});
    var w=num('lw_freecell_w')+1,b=num('lw_freecell_b'),nb=!b||moves<b,run=kind==='day'?P.dayWon('freecell'):0;
    try{localStorage.setItem('lw_freecell_w',String(w));if(nb)localStorage.setItem('lw_freecell_b',String(moves));}catch(e){}
    var line=moves+' moves'+(hints?' and '+hints+(hints===1?' hint':' hints'):', no hints');
    var sub='Deal '+deal+'. '+(run?(run===1?'Deal of the day done':run+' days running'):nb&&b?'Your best yet':b?'Your best is '+Math.min(b,moves):w===1?'Your first win':w+' wins');
    if(window._lwGameEnd)window._lwGameEnd({won:true,title:'Every suit is home',line:line,sub:sub,retry:function(){window._FCN();},retryLabel:'Next deal',viewLabel:'view the table',delay:900});
  }

  // ═══ A CARD IS TAPPED ═══ home first, else the column that takes it, else a
  // free cell, else an empty column. Two columns that would both take it light up.
  function from(g){
    var x=g.split(','),k=x[0],c=+x[1],i=+x[2],card,one=true,n=1,out=[],to,cell=-1;
    if(k==='c')card=free[c];
    else if(k==='t'){card=tab[c][i];if(!card)return null;n=tab[c].length-i;one=n===1;}
    if(!card)return null;
    var f={card:card,k:k,c:c,i:i,spots:out,run:k==='c'||isRun(c,i),n:n};
    if(!f.run)return f;
    if(one&&canFnd(card))out.push({to:'f',m:{k:k==='c'?'cf':'tf',c:c}});
    for(to=0;to<8;to++){
      if((k==='t'&&to===c)||!canTab(card,to))continue;
      if(n>room(!tab[to].length)){f.big=1;continue;}
      out.push({to:to,m:k==='c'?{k:'ct',c:c,to:to}:{k:'tt',c:c,i:i,to:to}});
    }
    if(k==='t'&&one)for(to=0;to<4;to++)if(!free[to]){out.push({to:'c'+to,m:{k:'tc',c:c,to:to}});}
    return f;
  }
  function cardsOf(f){var els=[],i;if(f.k==='t')for(i=f.i;i<tab[f.c].length;i++)els.push(q('t,'+f.c+','+i));else els.push(q('c,'+f.c));return els;}
  function tapCard(g){
    if(dealing||gameOver||finishId)return;
    var f,i,o=[],cell=null,bare=null,s,x=g.split(',');
    if(sel){   // a choice is open: this tap may be the answer
      var was=sel,want=x[0]==='f'||x[0]==='F'?'f':x[0]==='c'||x[0]==='C'?'c'+x[1]:x[1];sel=null;
      for(i=0;i<was.spots.length;i++)if(String(was.spots[i].to)===want){play(was.spots[i].m);return;}
      if(was.g===g){sm('');rn();return;}
      rn();
    }
    f=from(g);if(!f)return;
    if(!f.run){P.shake(cardsOf(f));_play('click');sm('Only a run moves together: one lower each, red on black');return;}
    for(i=0;i<f.spots.length;i++){
      s=f.spots[i];
      if(s.to==='f'){play(s.m);return;}
      if(String(s.to).charAt(0)==='c'){if(!cell)cell=s;}
      else if(!tab[s.to].length){if(!bare&&!(f.k==='t'&&f.i===0))bare=s;}
      else o.push(s);
    }
    if(o.length>1){sel={g:g,k:f.k,c:f.c,i:f.i,s:f.card.s,spots:f.spots.filter(function(y){return o.indexOf(y)>=0||y===cell||y===bare;})};_play('click');sm('Two places for the '+nameOf(f.card)+'. Tap one');rn();return;}
    s=o[0]||cell||bare;if(s){play(s.m);return;}
    P.shake(cardsOf(f));_play('click');
    sm(f.big?'Only '+room(false)+(room(false)===1?' card':' cards')+' can move at once. Empty a cell first':'The '+nameOf(f.card)+' has nowhere to go yet');
  }
  function tapPlace(g){if(sel)tapCard(g);}

  // ═══ A CARD IS HELD ═══
  var fingers=P.hands(gd,{
    busy:function(){return dealing||gameOver||!!finishId;},
    busyTap:skipDeal,
    play:_play,
    lift:function(g){
      var f=from(g);if(!f||!f.run)return null;var spots=[],i,s,col,lit,n;
      for(i=0;i<f.spots.length;i++){
        s=f.spots[i];
        if(s.to==='f'){lit=q('f,'+f.card.s)||q('F,'+f.card.s);for(n=0;n<4;n++)spots.push({el:q('f,'+n)||q('F,'+n),id:i,quiet:n!==f.card.s,lit:lit});}
        else if(String(s.to).charAt(0)==='c')spots.push({el:q('C,'+s.m.to),id:i});
        else{col=colEl(s.to);spots.push({el:col,id:i,tall:true,top:col.parentNode.getBoundingClientRect().top});}
      }
      return {els:cardsOf(f),spots:spots,drop:function(j){sel=null;play(f.spots[j].m);}};
    },
    miss:function(g,to){
      var f=from(g),x=to.split(','),k=x[0],t;if(!f||!to)return;
      if(k==='f'||k==='F')sm(f.n>1?'Only one card at a time goes home':fnd[f.card.s].length?'The '+SUITS[f.card.s]+' want the '+RANKS[fnd[f.card.s].length]+' next':'Each home pile starts with its ace');
      else if(k==='c'||k==='C')sm(f.n>1?'A cell holds one card':free[+x[1]]?'That cell is taken':'');
      else{t=tab[+x[1]];if(!t||(f.k==='t'&&+x[1]===f.c))return;
        if(!t.length||canTab(f.card,+x[1]))sm('That is more cards than the free cells can carry');
        else sm(f.card.r===12?'A king needs an empty column':'The '+nameOf(f.card)+' needs a '+(_cdIsRed(f.card.s)?'black ':'red ')+RANKS[f.card.r+1]);}
    }
  });
  function rn(){
    var _ag=document.getElementById('fg-ag');
    var _scrollY=_ag?_ag.scrollTop:0;
    gd.innerHTML='';
    // a card waiting for its choice: the places it could go light up
    var lit={},li;if(sel)for(li=0;li<sel.spots.length;li++)lit[sel.spots[li].to]=1;
    var topRow=document.createElement('div');
    // Top row has 8 wide slots (4 free + spacer + 4 fnd). Tableau has 8
    // columns. Both fit on the same 8-col budget.
    // Locked screen (22 Nov 2026): the card is sized once per screen so a deep
    // column fits the box; a landscape phone puts the free cells in a square at
    // the left and the foundations in a square at the right of the columns.
    var LK=!!(window._cdLocked&&window._cdLocked());
    var LAND=LK&&window.innerWidth>window.innerHeight&&window.innerHeight<=520;
    var lkKey=LK?(gd.clientWidth+'x'+(_ag?_ag.clientHeight:0)+(LAND?'L':'P')):'';
    var fit=window._cdFit?window._cdFit(LAND?12:8,LK?{maxW:90,gap:3,pad:LAND?34:10,container:gd,maxH:lkH[lkKey]||0}:{maxW:90,gap:3,pad:10}):{w:'clamp(48px,13vw,84px)',h:'clamp(67px,18.2vw,117px)',font:'clamp(.6rem,1.75vw,.85rem)',gap:'3px',raw:{h:117,peek:20}};
    var fcW=fit.w,fcH=fit.h,fcF=fit.font;
    topRow.style.cssText='display:flex;gap:'+fit.gap+';justify-content:center;padding:4px 0;width:100%;max-width:100vw;margin:0 auto;align-items:flex-start';
    // Free cells — legal target only if source is a single card and the cell is empty
    for(var i=0;i<4;i++){
      var el;
      if(free[i]){el=_cdEl(free[i]);if(sel&&sel.k==='c'&&sel.c===i)el.className+=' gc-sel';}
      else{
        // an empty cell says so: it is the game's own idea and must be seen
        el=document.createElement('div');el.className='gc gc-empty';
        el.style.border='1px solid '+(P.lamp()?'rgba(255,224,170,.34)':'rgba(122,179,86,0.35)');el.style.boxShadow='inset 0 0 14px rgba(0,0,0,.5)';
        el.innerHTML='<span style="display:flex;align-items:center;justify-content:center;height:100%;font-family:'+(P.lamp()?'TableSerif,Georgia,serif':'DM Mono,monospace')+';font-size:0.78rem;letter-spacing:0.06em;color:'+(P.lamp()?'rgba(255,232,190,.72)':'rgba(122,179,86,0.85)')+';pointer-events:none">Free</span>';
      }
      el.style.width=fcW;el.style.height=fcH;el.style.fontSize=fcF;
      if(lit['c'+i])el.classList.add('gc-legal');
      el.setAttribute('data-g',(free[i]?'c,':'C,')+i);
      (function(ii){el.onclick=function(){if(free[ii])tapCard('c,'+ii);else tapPlace('C,'+ii);}})(i);
      if(!dealing)el.style.cursor='pointer';
      topRow.appendChild(el);
    }
    // THE DECK. FreeCell has no stock pile, so while the cards go out the deck
    // sits in the gap between the free cells and the foundations — the one spot
    // on a board whose eight columns are all spoken for from frame one. It is
    // the only thing on the table that moves during the deal: it wiggles, it
    // counts 52 down to 0 and it captions itself.
    //
    // ⛔ OUT OF FLOW, the way Klondike parks its deal deck. That caption is a
    // real block element, and in normal flow it would grow the top row for the
    // length of the deal and collapse it again on the exact frame the last row
    // lands — a whole-table jolt on the frame the player is watching.
    var sp=document.createElement('div');sp.style.cssText='width:clamp(4px,1.5vw,10px);position:relative;align-self:stretch';
    if(dealing){
      var dkH=Math.max(30,fit.raw.h-28),dkW=Math.max(22,Math.round(dkH/1.4247));
      sp.innerHTML='<div style="position:absolute;left:50%;top:0;transform:translateX(-50%);z-index:5;pointer-events:none">'
        +_cdDeckHtml(52-dealtTotal(),dkW,dkH,{shuffling:shuffling,label:shuffling?'shuffling\u2026':'dealing\u2026'})
        +'</div>';
    }
    topRow.appendChild(sp);
    // Foundations — legal only for single cards that can stack on the pile.
    for(var f=0;f<4;f++){
      var el;
      if(fnd[f].length>0){el=_cdEl(fnd[f][fnd[f].length-1]);}
      else{el=document.createElement('div');el.className='gc gc-fnd';if(window._cdFndEmpty)window._cdFndEmpty(el,f);else el.style.backgroundImage="url('"+_CD_BASE+_SUIT_NAME[f]+".png')";}
      el.style.width=fcW;el.style.height=fcH;el.style.fontSize=fcF;
      if(lit.f&&sel&&f===sel.s)el.classList.add('gc-legal');
      el.setAttribute('data-g',(fnd[f].length?'f,':'F,')+f);
      (function(fi){el.onclick=function(){tapPlace('F,'+fi)}})(f);
      if(!dealing)el.style.cursor='pointer';
      topRow.appendChild(el);
    }
    gd.appendChild(topRow);
    // Tableau
    var tabRow=document.createElement('div');
    tabRow.style.cssText='display:flex;gap:'+fit.gap+';justify-content:center;padding:4px 0;width:100%;max-width:100vw;margin:0 auto';
    for(var c=0;c<8;c++){
      var colDiv=document.createElement('div');colDiv.className='gc-stk';colDiv.style.minWidth=fcW;
      var colLegal=!!lit[c];
      // Mid-deal the column is drawn short. The model behind it is already
      // whole — dealtRows is a curtain, not a build order — so every rule that
      // reads tab[] (runs, maxMove, the win check) stays exactly as it was.
      var shown=dealing?Math.min(dealtRows,tab[c].length):tab[c].length;
      if(shown===0){
        var em=document.createElement('div');em.className='gc gc-empty';em.style.width=fcW;em.style.height=fcH;
        if(colLegal)em.classList.add('gc-legal');
        em.setAttribute('data-g','e,'+c);em.setAttribute('data-c',c);
        (function(ci){em.onclick=function(){tapPlace('e,'+ci)}})(c);
        colDiv.appendChild(em);
      }else{
        // Peek math: match Klondike/Spider/Golf at 28% reveal so suits on
        // stacked cards stay readable. Compression kicks in past 8 cards.
        var depth=shown;
        // Locked (22 Nov 2026), the overlap is the lock's job: a column keeps the full
        // reveal while there is room and tightens only as far as it must (_cdLockSqueeze).
        var depthMult = LK ? 1.0 : (depth>14?0.5:depth>11?0.65:depth>8?0.8:1.0);
        var peekOverlap=Math.round(fit.raw.h * (1 - 0.28*depthMult));
        for(var i=0;i<depth;i++){
          var cd=_cdEl(tab[c][i]);
          cd.style.width=fcW;cd.style.height=fcH;cd.style.fontSize=fcF;
          if(i>0)cd.style.marginTop=(-peekOverlap)+'px';
          if(i<depth-1)cd.classList.add('gc-peek');
          if(sel&&sel.k==='t'&&sel.c===c&&i>=sel.i)cd.className+=' gc-sel';
          if(colLegal&&i===depth-1)cd.classList.add('gc-legal');
          // Only the row that just landed animates. Everything above it is
          // already on the table and must not re-pop on the next rebuild.
          if(dealing&&i===dealtRows-1)cd.classList.add('cd-deal-in');
          cd.setAttribute('data-c',c);cd.setAttribute('data-g','t,'+c+','+i);
          (function(ci,ii){cd.onclick=function(){tapCard('t,'+ci+','+ii)}})(c,i);
          if(!dealing)cd.style.cursor='pointer';
          colDiv.appendChild(cd);
        }
      }
      tabRow.appendChild(colDiv);
    }
    if(LAND){
      // the same elements and handlers, re-seated: free cells left, foundations right
      var kids=[].slice.call(topRow.children);   // 4 free, the deck spacer, 4 foundations
      gd.removeChild(topRow);
      var sq='display:grid;grid-template-columns:repeat(2,'+fcW+');gap:'+fit.gap+';flex:0 0 auto;padding-top:4px;align-content:start;position:relative';
      var lc=document.createElement('div');lc.style.cssText=sq;
      var rc=document.createElement('div');rc.style.cssText=sq;
      for(var ki=0;ki<4;ki++)lc.appendChild(kids[ki]);
      for(ki=5;ki<9;ki++)rc.appendChild(kids[ki]);
      if(dealing){ kids[4].style.cssText='position:absolute;left:0;right:0;top:100%;height:0'; lc.appendChild(kids[4]); }
      tabRow.style.width='auto';tabRow.style.flex='0 0 auto';tabRow.style.margin='0';
      var row=document.createElement('div');
      row.style.cssText='display:flex;gap:10px;justify-content:center;align-items:flex-start;width:100%';
      row.appendChild(lc);row.appendChild(tabRow);row.appendChild(rc);
      gd.appendChild(row);
    }else gd.appendChild(tabRow);
    if(LK&&!lkH[lkKey]){
      // sized for a fifteen-card column; a deeper one tightens its overlap (below)
      var lh=window._cdLockH(tabRow,fit.raw.h,LAND?0:1,0,15);
      lkH[lkKey]=lh||fit.raw.h;
      if(lh&&lh<fit.raw.h){rn();return;}
    }
    if(window._cdLockSqueeze)window._cdLockSqueeze(tabRow.children,0.2);
    if(_ag)_ag.scrollTop=_scrollY;
  }
  var lkH={};
  // _FCN deals again in the way last chosen
  window._FCN=function(){fresh(kind==='day'?'can':kind);};
  // Leaving must stop the finish, the search and the deal; otherwise their
  // timers keep drawing into a table that belongs to whatever came next.
  if(window._lwRegisterGameCleanup)window._lwRegisterGameCleanup(function(){
    thinkId++;finishId=0;dealing=false;
    if(dealHandle)dealHandle.cancel();
    if(window._cdActiveRn)window._cdActiveRn=null;
  });
  if(resume()){rn();refresh();sm('Your game, as you left it');think();}
  else{
    var st0=P.load(SET)||{};
    // the very first deal of all is one of the gentlest
    if(!st0.k&&!num('lw_freecell_w'))start(D.fc[Math.floor(Math.random()*12)],'can');
    else fresh(st0.k||'can');
  }
}

// a phone may still hold an older _cards.js that cannot fetch the shared files: ask for the new one first
window._gameFns.freecell=function(a){
  if(window._cdNeed){window._cdNeed(a,GFC);return;}
  var s=document.createElement('script');s.src='/games/_cards.js?v=11';
  s.onload=function(){if(window._cdNeed)window._cdNeed(a,GFC);};document.head.appendChild(s);
};
})();
