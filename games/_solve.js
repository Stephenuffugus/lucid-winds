// ═══ LUCID WINDS: the patience brain ═══
// Pure rules and search for the six patience games. No page, no DOM: the same
// file runs in the game (hint, "is there a way on", finish) and in node
// (games/tools/patience-deals.js, which proves the lists in _deals.js).
//
// A card is a number: suit * 13 + rank. Suits 0 spade, 1 heart, 2 diamond,
// 3 club. Ranks 0 ace to 12 king.
(function(root){
'use strict';

function rank(c){ return c%13; }
function suit(c){ return (c/13)|0; }
function red(c){ var s=(c/13)|0; return s===1||s===2; }
function fits(c,on){ return red(c)!==red(on)&&c%13===on%13-1; }   // c may lie on `on`

// ── a deal has a number, and the number always lays the same cards ──
function mul(a,b){ var ah=(a>>>16)&0xffff, al=a&0xffff; return ((al*b)+(((ah*b)&0xffff)<<16))|0; }
function rng(seed){
  var a=(seed>>>0)||1;
  return function(){
    a=(a+0x6D2B79F5)|0; var t=mul(a^(a>>>15),1|(a&0xffff)|((a>>>16)<<16));
    t=(t+mul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296;
  };
}
function deck(seed){
  var r=rng(seed), d=[], i, j, t; for(i=0;i<52;i++)d.push(i);
  for(i=0;i<8;i++)r();
  for(i=51;i>0;i--){ j=Math.floor(r()*(i+1)); t=d[i]; d[i]=d[j]; d[j]=t; }
  return d;
}

// ── a small heap: lowest p first ──
function Heap(){ this.a=[]; }
Heap.prototype.push=function(x){ var a=this.a, i=a.length, p; a.push(x); while(i>0){ p=(i-1)>>1; if(a[p].p<=x.p)break; a[i]=a[p]; i=p; } a[i]=x; };
Heap.prototype.pop=function(){
  var a=this.a, top=a[0], x=a.pop(), n=a.length, i=0, c; if(!n)return top;
  for(;;){ c=i*2+1; if(c>=n)break; if(c+1<n&&a[c+1].p<a[c].p)c++; if(a[c].p>=x.p)break; a[i]=a[c]; i=c; } a[i]=x; return top;
};

// ═══ KLONDIKE ═══
// state: t[7] columns bottom to top, d[7] how many of each lie face down,
// k the stock and waste as one row in the order they are turned, w how many of
// k are on the waste, f[4] cards on each top pile, u how many at the end of k
// have never been turned over (a hint may not know them).
function klDeal(seed){
  var d=deck(seed), t=[], n=[], c, i; for(c=0;c<7;c++){ t[c]=[]; n[c]=c; for(i=0;i<=c;i++)t[c].push(d.pop()); }
  d.reverse(); return {t:t,d:n,k:d,w:0,f:[0,0,0,0],u:24};
}
function klCopy(s){ var t=[], c; for(c=0;c<7;c++)t[c]=s.t[c]; return {t:t,d:s.d.slice(),k:s.k,w:s.w,f:s.f.slice(),u:s.u}; }
function klKey(s,dc){
  var a=[], c, i, x, col; for(c=0;c<7;c++){ col=s.t[c]; x=String.fromCharCode(33+s.d[c]); for(i=s.d[c];i<col.length;i++)x+=String.fromCharCode(48+col[i]); a.push(x); }
  a.sort(); return a.join('~')+(dc===1?'':'/'+s.w)+'/'+s.f.join('.');
}
function klWon(s){ return s.f[0]+s.f[1]+s.f[2]+s.f[3]===52; }
function klSafe(s,c){   // nothing left on the table could still want this card under it
  var r=rank(c), o=red(c)?[0,3]:[1,2], m=red(c)?(suit(c)===1?2:1):(suit(c)===0?3:0);
  return r<2||(s.f[o[0]]>=r&&s.f[o[1]]>=r&&s.f[m]>=r-1);
}
// which stock cards can be brought to the top of the waste, and in how many taps of the deck
function klReach(s,dc){
  var out=[], n=s.k.length, seen={}, p, taps=0;
  if(!n)return out;
  if(s.w>0){ out.push({j:s.w-1,n:0}); seen[s.w-1]=1; }
  p=s.w; while(p<n){ p=Math.min(n,p+dc); taps++; if(!seen[p-1]){ seen[p-1]=1; out.push({j:p-1,n:taps}); } }
  taps++; p=0; while(p<n){ p=Math.min(n,p+dc); taps++; if(!seen[p-1]){ seen[p-1]=1; out.push({j:p-1,n:taps}); } }
  return out;
}
// every move from s. m: {k kind, c from column, i index, to, s suit, n taps of the deck first, flip}
function klMoves(s,dc,fair){
  var out=[], c, i, x, col, to, tc, empty, usedEmpty, m;
  for(c=0;c<7;c++){
    col=s.t[c]; if(!col.length)continue; x=col[col.length-1];
    if(rank(x)===s.f[suit(x)]){
      m={k:'tf',c:c,s:suit(x),n:0,flip:s.d[c]>0&&col.length-1===s.d[c]};
      if(klSafe(s,x))return [m];
      out.push(m);
    }
  }
  for(c=0;c<7;c++){
    col=s.t[c];
    for(i=s.d[c];i<col.length;i++){
      x=col[i]; usedEmpty=0;
      for(to=0;to<7;to++){
        if(to===c)continue; tc=s.t[to];
        if(!tc.length){ if(usedEmpty||rank(x)!==12||i===0)continue; usedEmpty=1; }
        else if(!fits(x,tc[tc.length-1]))continue;
        out.push({k:'tt',c:c,i:i,to:to,n:0,flip:i===s.d[c]&&i>0,part:i>s.d[c]});
      }
    }
  }
  var rs=klReach(s,dc), lim=fair?s.k.length-s.u:s.k.length;
  for(i=0;i<rs.length;i++){
    if(rs[i].j>=lim)continue; x=s.k[rs[i].j];
    if(rank(x)===s.f[suit(x)])out.push({k:'wf',j:rs[i].j,n:rs[i].n,s:suit(x)});
    usedEmpty=0;
    for(to=0;to<7;to++){
      tc=s.t[to]; if(!tc.length){ if(usedEmpty||rank(x)!==12)continue; usedEmpty=1; } else if(!fits(x,tc[tc.length-1]))continue;
      out.push({k:'wt',j:rs[i].j,n:rs[i].n,to:to});
    }
  }
  for(i=0;i<4;i++){
    if(s.f[i]<3)continue; x=i*13+s.f[i]-1; empty=0;
    for(to=0;to<7;to++){ tc=s.t[to]; if(!tc.length){ if(empty||rank(x)!==12)continue; empty=1; } else if(!fits(x,tc[tc.length-1]))continue; out.push({k:'ft',s:i,to:to,n:0}); }
  }
  return out;
}
function klApply(s,m){
  var o=klCopy(s), c, run, x;
  if(m.k==='tf'){ c=o.t[m.c]; o.t[m.c]=c.slice(0,-1); o.f[m.s]++; }
  else if(m.k==='tt'){ c=o.t[m.c]; run=c.slice(m.i); o.t[m.c]=c.slice(0,m.i); o.t[m.to]=o.t[m.to].concat(run); }
  else if(m.k==='ft'){ o.f[m.s]--; o.t[m.to]=o.t[m.to].concat([m.s*13+o.f[m.s]]); }
  else { x=o.k[m.j]; o.k=o.k.slice(0,m.j).concat(o.k.slice(m.j+1)); o.w=m.j; if(o.k.length-o.u<m.j)o.u=o.k.length-m.j; if(o.u<0)o.u=0; if(m.k==='wf')o.f[m.s]++; else o.t[m.to]=o.t[m.to].concat([x]); }
  if(m.c!=null){ c=m.c; if(o.d[c]>0&&o.d[c]>=o.t[c].length)o.d[c]=o.t[c].length-1; if(o.d[c]<0)o.d[c]=0; }
  return o;
}

// Is there a way on? Knows only what the player has seen: face up cards, and
// the stock cards that have been turned over. Ends at the first thing that
// tells the player something new: a face down card turned, an unseen stock
// card, or the win. Answers {way:[moves]}, {stuck:true} when every road has
// been tried, or {capped:true} when it ran out of its allowance (say nothing).
function klSearch(s0,dc,cap){
  var h=new Heap(), seen={}, n=0, hidden=0, c;
  for(c=0;c<7;c++)hidden+=s0.d[c];
  h.push({p:0,g:0,s:s0,m:null,up:null}); seen[klKey(s0,dc)]=0;
  function trail(x){ var a=[]; while(x&&x.m){ a.push(x.m); x=x.up; } return a.reverse(); }
  return { step:function(max){
    var x, ms, i, m, o, g, key, lim=n+max;
    while(h.a.length){
      if(n>=cap)return {capped:true,nodes:n};
      if(n>=lim)return null;
      x=h.pop();
      if(x.goal)return {way:trail(x),nodes:n};
      if(x.g>seen[x.key||klKey(x.s,dc)])continue;
      n++;
      if(x.s.u>0)h.push({p:x.g+2.6,g:x.g+2.6,goal:1,m:{k:'draw',n:1},up:x});
      ms=klMoves(x.s,dc,true);
      for(i=0;i<ms.length;i++){
        m=ms[i]; g=x.g+1+m.n*0.12+(m.k==='ft'?1.4:0)+(m.part?0.6:0);
        if(m.k==='tf'&&ms.length===1)g=x.g+0.1;
        if(m.flip){ h.push({p:g,g:g,goal:1,m:m,up:x}); continue; }
        o=klApply(x.s,m);
        if(klWon(o)){ h.push({p:g,g:g,goal:1,m:m,up:x}); continue; }
        if(!hidden&&(m.k==='tf'||m.k==='wf')){ g=x.g+0.2+m.n*0.02; }
        key=klKey(o,dc); if(seen[key]!=null&&seen[key]<=g)continue; seen[key]=g;
        h.push({p:g,g:g,s:o,m:m,up:x,key:key});
      }
    }
    return {stuck:true,nodes:n};
  } };
}

// When sending home whatever can go home wins the game by itself (backs turn up on the
// way, the deck comes too), the rest is only fetching. Plays it
// out by the rules, three at a time in Draw 3, and gives the list, or null.
function klFinish(s0,dc){
  var s=s0, out=[], c, i, g, x, rs, best, m;
  for(g=0;g<60&&!klWon(s);g++){
    best=null;
    for(c=0;c<7;c++){ if(!s.t[c].length)continue; x=s.t[c][s.t[c].length-1]; if(rank(x)===s.f[suit(x)]&&(!best||rank(x)<best.r))best={r:rank(x),m:{k:'tf',c:c,s:suit(x),n:0}}; }
    if(!best){ rs=klReach(s,dc); for(i=0;i<rs.length;i++){ x=s.k[rs[i].j]; if(rank(x)===s.f[suit(x)]&&(!best||rs[i].n<best.m.n))best={r:rank(x),m:{k:'wf',j:rs[i].j,n:rs[i].n,s:suit(x)}}; } }
    if(!best)return null;
    m=best.m; out.push(m); s=klApply(s,m);
  }
  return klWon(s)?out:null;
}

// Whole deals, every card known: proves the lists in node, and gives a hint a line that
// really ends in a win. step(max) like klSearch.
function klSolve(s0,dc,cap){ var r=klLine(s0,dc,cap).step(cap+1); return r&&r.capped?null:r; }
function klLine(s0,dc,cap){
  var h=new Heap(), seen={}, n=0, x, ms, i, o, key, g;
  function score(s){ var v=0, c, j, col; for(c=0;c<7;c++){ v+=s.d[c]*6+(s.d[c]?1.5:0); col=s.t[c]; for(j=0;j<s.d[c];j++)if(rank(col[j])<3)v+=2; } v+=s.k.length*1.1; v-=(s.f[0]+s.f[1]+s.f[2]+s.f[3])*1.6; var lo=Math.min(s.f[0],s.f[1],s.f[2],s.f[3]); v-=lo*1.5; return v; }
  h.push({p:0,g:0,s:s0,m:null,up:null}); seen[klKey(s0,dc)]=1;
  return {step:function(max){ var lim=n+max;
  while(h.a.length){
    if(n>=cap)return {capped:true,nodes:n};
    if(n>=lim)return null;
    x=h.pop(); n++;
    if(klWon(x.s)){ var a=[]; while(x&&x.m){ a.push(x.m); x=x.up; } return {way:a.reverse(),nodes:n}; }
    ms=klMoves(x.s,dc,false);
    for(i=0;i<ms.length;i++){
      o=klApply(x.s,ms[i]); key=klKey(o,dc); if(seen[key])continue; seen[key]=1;
      g=x.g+1+ms[i].n*0.15; h.push({p:score(o)+g*0.35,g:g,s:o,m:ms[i],up:x});
    }
  }
  return {none:true,nodes:n};
  }};
}

// ═══ FREECELL ═══  t[8] columns, c the free cells (-1 empty), f[4] top piles
function fcDeal(seed){
  var d=deck(seed), t=[], i; for(i=0;i<8;i++)t.push([]);
  for(i=0;i<52;i++)t[i%8].push(d.pop());
  return {t:t,c:[-1,-1,-1,-1],f:[0,0,0,0]};
}
function fcKey(s){
  var a=[], i, j, x, c=s.c.slice().sort(function(p,q){return q-p;}); for(i=0;i<8;i++){ x=''; for(j=0;j<s.t[i].length;j++)x+=String.fromCharCode(48+s.t[i][j]); a.push(x); }
  a.sort(); return a.join('~')+'/'+c.join('.');
}
function fcWon(s){ return s.f[0]+s.f[1]+s.f[2]+s.f[3]===52; }
function fcSafe(s,c){ var r=rank(c), o=red(c)?[0,3]:[1,2]; return r<2||(s.f[o[0]]>=r&&s.f[o[1]]>=r); }
function fcRun(col){ var i=col.length-1; while(i>0&&fits(col[i],col[i-1]))i--; return i; }   // where the run at the foot begins
function fcCap(s,toEmpty){ var e=0, c=0, i; for(i=0;i<4;i++)if(s.c[i]<0)c++; for(i=0;i<8;i++)if(!s.t[i].length)e++; if(toEmpty)e--; return (c+1)*Math.pow(2,Math.max(0,e)); }
function fcMoves(s){
  var out=[], i, j, x, col, to, tc, st, e, cell=-1, cap0=fcCap(s,false), cap1=fcCap(s,true), n;
  for(i=0;i<8;i++){ col=s.t[i]; if(!col.length)continue; x=col[col.length-1]; if(rank(x)===s.f[suit(x)]){ if(fcSafe(s,x))return [{k:'tf',c:i,s:suit(x)}]; out.push({k:'tf',c:i,s:suit(x)}); } }
  for(i=0;i<4;i++){ x=s.c[i]; if(x<0){ if(cell<0)cell=i; continue; } if(rank(x)===s.f[suit(x)]){ if(fcSafe(s,x))return [{k:'cf',c:i,s:suit(x)}]; out.push({k:'cf',c:i,s:suit(x)}); } }
  for(i=0;i<8;i++){
    col=s.t[i]; if(!col.length)continue; st=fcRun(col); e=0;
    for(to=0;to<8;to++){
      if(to===i)continue; tc=s.t[to];
      if(!tc.length){ if(e)continue; e=1; for(j=st;j<col.length;j++){ n=col.length-j; if(j===0||n>cap1)continue; out.push({k:'tt',c:i,i:j,to:to}); } }
      else for(j=st;j<col.length;j++){ if(!fits(col[j],tc[tc.length-1]))continue; if(col.length-j<=cap0)out.push({k:'tt',c:i,i:j,to:to}); break; }
    }
    if(cell>=0)out.push({k:'tc',c:i,to:cell});
  }
  for(i=0;i<4;i++){ x=s.c[i]; if(x<0)continue; e=0; for(to=0;to<8;to++){ tc=s.t[to]; if(!tc.length){ if(e)continue; e=1; } else if(!fits(x,tc[tc.length-1]))continue; out.push({k:'ct',c:i,to:to}); } }
  return out;
}
function fcApply(s,m){
  var o={t:s.t.slice(),c:s.c.slice(),f:s.f.slice()}, col, run;
  if(m.k==='tf'){ o.t[m.c]=o.t[m.c].slice(0,-1); o.f[m.s]++; }
  else if(m.k==='cf'){ o.c[m.c]=-1; o.f[m.s]++; }
  else if(m.k==='tt'){ col=o.t[m.c]; run=col.slice(m.i); o.t[m.c]=col.slice(0,m.i); o.t[m.to]=o.t[m.to].concat(run); }
  else if(m.k==='tc'){ col=o.t[m.c]; o.c[m.to]=col[col.length-1]; o.t[m.c]=col.slice(0,-1); }
  else { o.t[m.to]=o.t[m.to].concat([o.c[m.c]]); o.c[m.c]=-1; }
  return o;
}
// Every card is face up, so a hint may look all the way to the end.
function fcScore(s){
  var v=0, i, j, col, lo; for(i=0;i<8;i++){ col=s.t[i]; if(!col.length){ v-=3; continue; } lo=99; for(j=0;j<col.length;j++){ if(rank(col[j])>lo)v+=1.6; if(rank(col[j])<lo)lo=rank(col[j]); if(j&&!fits(col[j],col[j-1]))v+=1; } }
  for(i=0;i<4;i++)if(s.c[i]>=0)v+=1.8; return v+(52-s.f[0]-s.f[1]-s.f[2]-s.f[3])*2.2;
}
function fcSearch(s0,cap){
  var h=new Heap(), seen={}, n=0; h.push({p:0,g:0,s:s0,m:null,up:null}); seen[fcKey(s0)]=1;
  return { step:function(max){
    var x, ms, i, o, key, g, a, lim=n+max;
    while(h.a.length){
      if(n>=cap)return {capped:true,nodes:n};
      if(n>=lim)return null;
      x=h.pop(); n++;
      if(fcWon(x.s)){ a=[]; while(x&&x.m){ a.push(x.m); x=x.up; } return {way:a.reverse(),nodes:n}; }
      ms=fcMoves(x.s);
      for(i=0;i<ms.length;i++){ o=fcApply(x.s,ms[i]); key=fcKey(o); if(seen[key])continue; seen[key]=1; g=x.g+1; h.push({p:fcScore(o)+g*0.5,g:g,s:o,m:ms[i],up:x}); }
    }
    return {stuck:true,nodes:n};
  } };
}

// ═══ SPIDER ═══
// state: t[10] columns, d[10] how many lie face down in each, k the stock (the
// next row comes off the end), n runs finished. Moves: {k:'tt',c,i,to} and {k:'d'}.
function spDeal(seed,suits){
  var r=rng(seed*4+suits), d=[], i, j, x, c, t=[], dn=[];
  for(i=0;i<104;i++)d.push((((i/13)|0)%suits)*13+i%13);
  for(i=0;i<8;i++)r();
  for(i=103;i>0;i--){ j=Math.floor(r()*(i+1)); x=d[i]; d[i]=d[j]; d[j]=x; }
  for(c=0;c<10;c++){ t[c]=[]; dn[c]=c<4?5:4; for(i=0;i<=dn[c];i++)t[c].push(d.pop()); }
  return {t:t,d:dn,k:d,n:0};
}
function spHead(t,d){ var i=t.length-1; while(i>d&&t[i-1]===t[i]+1&&t[i]%13!==12)i--; return i; }  // where the same suit run at the foot begins
function spTidy(o,c){   // a whole king to ace run leaves the table, and the card under it turns over
  var t=o.t[c], h=t.length-13;
  if(h>=o.d[c]&&t[h]%13===12&&spHead(t,o.d[c])<=h){ o.t[c]=t.slice(0,h); o.n++; }
  if(o.t[c].length&&o.d[c]>=o.t[c].length)o.d[c]=o.t[c].length-1;
}
function spApply(s,m){
  var o={t:s.t.slice(),d:s.d.slice(),k:s.k,n:s.n}, c;
  if(m.k==='d'){ o.k=s.k.slice(); for(c=0;c<10&&o.k.length;c++)o.t[c]=o.t[c].concat([o.k.pop()]); for(c=0;c<10;c++)spTidy(o,c); return o; }
  o.t[m.to]=s.t[m.to].concat(s.t[m.c].slice(m.i)); o.t[m.c]=s.t[m.c].slice(0,m.i); spTidy(o,m.c); spTidy(o,m.to); return o;
}
// a new row needs a card in every column, unless there are too few left to fill them
function spCanDeal(s){ var c, n=0, e=0; if(!s.k.length)return false; for(c=0;c<10;c++){ n+=s.t[c].length; if(!s.t[c].length)e++; } return !e||n<10; }
function spMoves(s){
  var a=[], c, i, h, to, t, x, bare;
  for(c=0;c<10;c++){ t=s.t[c]; if(!t.length)continue; h=spHead(t,s.d[c]);
    for(i=h;i<t.length;i++){ x=t[i]; bare=false;
      for(to=0;to<10;to++){ if(to===c)continue;
        if(!s.t[to].length){ if(bare||(i===0&&!s.d[c]))continue; bare=true; a.push({k:'tt',c:c,i:i,to:to}); }
        else if(s.t[to][s.t[to].length-1]%13===x%13+1)a.push({k:'tt',c:c,i:i,to:to}); } } }
  return a;
}
function spKey(s){ var a=[], c; for(c=0;c<10;c++)a.push(s.d[c]+':'+s.t[c].join(',')); a.sort(); return s.k.length+'|'+a.join('|'); }
function spWorth(s){
  var v=s.n*260, c, i, t, d, on;
  for(c=0;c<10;c++){ t=s.t[c]; d=s.d[c]; if(!t.length){ v+=34; continue; } v-=d*(18+d);
    on=1; for(i=t.length-1;i>d;i--){ if(t[i-1]===t[i]+1&&t[i]%13!==12){ v+=7+on; on++; } else { v-=t[i-1]%13===t[i]%13+1?3:9+(t[i-1]%13<t[i]%13?4:0); on=1; } }
    if(!d&&t[0]%13===12)v+=10; }
  return v;
}
// Row by row: from the best few hundred tables, find the tidiest that can be
// reached before the next row is dealt, deal it onto those, and go on. It finds
// a way for most deals; finding none proves nothing.
function spSearch(s,wide){
  var lay=[{s:s,v:spWorth(s)}], pool=lay.slice(), seen={}, deep=0, n=0, best=spWorth(s), dull=0, far=null; seen[spKey(s)]=1; wide=wide||150;
  function trail(x){ var a=[]; while(x&&x.m){ a.push(x.m); x=x.up; } return a.reverse(); }
  return {step:function(max){
    var lim=n+max, nx, i, j, ms, o, k, y;
    while(n<lim){
      nx=[];
      for(i=0;i<lay.length;i++){ ms=spMoves(lay[i].s); n++;
        for(j=0;j<ms.length;j++){ o=spApply(lay[i].s,ms[j]); k=spKey(o); if(seen[k])continue; seen[k]=1; y={s:o,v:spWorth(o),m:ms[j],up:lay[i]}; if(o.n>=8)return {way:trail(y),nodes:n}; nx.push(y); } }
      nx.sort(function(a,b){ return b.v-a.v; }); if(nx.length>wide)nx.length=wide;
      for(i=0;i<nx.length;i++)if(spCanDeal(nx[i].s))pool.push(nx[i]);
      pool.sort(function(a,b){ return b.v-a.v; }); if(pool.length>wide)pool.length=wide;
      if(nx.length&&nx[0].v>best){ best=nx[0].v; dull=0; } else dull++;
      lay=nx; deep++; if(!far&&deep>8)far=pool[0]&&pool[0].up?pool[0]:null;
      if(!lay.length||dull>22||deep>150){
        nx=[]; for(i=0;i<pool.length;i++)if(spCanDeal(pool[i].s)){ o=spApply(pool[i].s,{k:'d'}); y={s:o,v:spWorth(o),m:{k:'d'},up:pool[i]}; if(o.n>=8)return {way:trail(y),nodes:n}; nx.push(y); }
        if(!nx.length)return {none:true,nodes:n,far:far?trail(far):[]};
        nx.sort(function(a,b){ return b.v-a.v; }); lay=nx; pool=nx.slice(); seen={}; for(i=0;i<nx.length;i++)seen[spKey(nx[i].s)]=1; best=nx[0].v; dull=0; deep=0;
      }
    }
    return null;
  }, far:function(){ return far?trail(far):pool[0].up?trail(pool[0]):[]; } };   // the tidiest table seen so far, when no whole way was found
}
// is there still anything to gain without a new row? Every table that can be
// reached is looked at: a card turned over, a run finished or a column emptied
// is a gain. {stuck:true} only when all of them have been tried.
function spAlive(s,cap){
  var q=[s], i=0, seen={}, e0=0, c, h0; seen[spKey(s)]=1; for(c=0;c<10;c++)if(!s.t[c].length)e0++;
  function hid(x){ var a=0,b; for(b=0;b<10;b++)a+=x.d[b]; return a; }
  h0=hid(s);
  return {step:function(max){
    var lim=i+max, ms, j, o, k, e;
    for(;i<q.length;i++){ if(i>=cap)return {capped:true}; if(i>=lim)return null; ms=spMoves(q[i]);
      for(j=0;j<ms.length;j++){ o=spApply(q[i],ms[j]); e=0; for(c=0;c<10;c++)if(!o.t[c].length)e++; if(o.n>s.n||hid(o)<h0||e>e0)return {ok:true}; k=spKey(o); if(!seen[k]){ seen[k]=1; q.push(o); } } }
    return {stuck:true};
  } };
}

// ═══ GOLF, TRIPEAKS AND PYRAMID ═══ one search for all three. A move is a short word:
// 'd' the next card off the deck, 'cN' the end card of column N (golf), 'pN' card N
// (tripeaks), 'kN' or 'kw' a king alone, 'xN.M' a pair, 'wN' card N with the waste (pyramid).
function golfDeal(seed){ var d=deck(seed), t=[], c; for(c=0;c<7;c++)t[c]=d.splice(0,5); return {t:t,w:[d.shift()],k:d.reverse()}; }
var golf={ deal:golfDeal,
  left:function(s){ var n=0,c; for(c=0;c<7;c++)n+=s.t[c].length; return n; },
  moves:function(s){ var o=[],c,x,w=s.w[s.w.length-1]%13; for(c=0;c<7;c++){ x=s.t[c]; if(x.length&&Math.abs(x[x.length-1]%13-w)===1)o.push('c'+c); } if(s.k.length)o.push('d'); return o; },
  apply:function(s,m){ var t=s.t.slice(),k=s.k.slice(),w=s.w.slice(),c; if(m==='d')w.push(k.pop()); else{ c=+m.slice(1); t[c]=t[c].slice(); w.push(t[c].pop()); } return {t:t,k:k,w:w}; },
  key:function(s){ var a='',c; for(c=0;c<7;c++)a+=s.t[c].length; return a+'.'+s.k.length+'.'+s.w[s.w.length-1]%13; } };
// tripeaks: cards 0 to 17 are the peaks (six each, top first), 18 to 27 the foot
function tpOver(i){ if(i>=18)return null; var pk=(i/6)|0, p=i%6; if(p===0)return [i+1,i+2]; if(p===1)return [i+2,i+3]; if(p===2)return [i+2,i+3]; return [18+pk*3+p-3,19+pk*3+p-3]; }
function pyOver(i){ var r=0; while((r+1)*(r+2)/2<=i)r++; if(r===6)return null; return [i+r+1,i+r+2]; }
function peakDeal(seed,up){ var d=deck(seed), p=d.splice(0,28); return {p:p,o:0,w:up?[d.shift()]:[],k:d.reverse()}; }
function open28(s,i,over){ if(s.o&(1<<i))return false; var v=over(i); return !v||!!((s.o&(1<<v[0]))&&(s.o&(1<<v[1]))); }
function left28(s){ var n=0,i; for(i=0;i<28;i++)if(!(s.o&(1<<i)))n++; return n; }
var peaks={ deal:function(n){ return peakDeal(n,true); }, left:left28, free:function(s,i){ return open28(s,i,tpOver); }, over:tpOver,
  moves:function(s){ var o=[],i,d,w=s.w[s.w.length-1]%13; for(i=0;i<28;i++)if(open28(s,i,tpOver)){ d=Math.abs(s.p[i]%13-w); if(d===1||d===12)o.push('p'+i); } if(s.k.length)o.push('d'); return o; },
  apply:function(s,m){ var k=s.k.slice(),w=s.w.slice(),o=s.o,i; if(m==='d')w.push(k.pop()); else{ i=+m.slice(1); o|=1<<i; w.push(s.p[i]); } return {p:s.p,o:o,k:k,w:w}; },
  key:function(s){ return s.o+'.'+s.k.length+'.'+s.w[s.w.length-1]%13; } };
var pyr={ deal:function(n){ return peakDeal(n,false); }, left:left28, free:function(s,i){ return open28(s,i,pyOver); }, over:pyOver,
  moves:function(s){ var o=[],e=[],i,j,w=s.w.length?s.w[s.w.length-1]%13:-1; for(i=0;i<28;i++)if(open28(s,i,pyOver))e.push(i);
    for(i=0;i<e.length;i++)if(s.p[e[i]]%13===12)return ['k'+e[i]]; if(w===12)return ['kw'];   // a king on show is never worth keeping
    for(i=0;i<e.length;i++){ for(j=i+1;j<e.length;j++)if(s.p[e[i]]%13+s.p[e[j]]%13===11)o.push('x'+e[i]+'.'+e[j]); if(w>=0&&s.p[e[i]]%13+w===11)o.push('w'+e[i]); }
    if(s.k.length)o.push('d'); return o; },
  apply:function(s,m){ var k=s.k.slice(),w=s.w.slice(),o=s.o,x; if(m==='d')w.push(k.pop()); else if(m==='kw')w.pop(); else if(m.charAt(0)==='k')o|=1<<+m.slice(1); else if(m.charAt(0)==='w'){ o|=1<<+m.slice(1); w.pop(); } else{ x=m.slice(1).split('.'); o|=(1<<+x[0])|(1<<+x[1]); } return {p:s.p,o:o,k:k,w:w}; },
  key:function(s){ return s.o+'.'+s.k.length+'.'+s.w.join(); },
  // a card whose every partner is gone, or lies above it, can never leave: no road goes on from there
  lost:function(s){ var has={},i,j,r,t,c,ok; for(i=0;i<s.k.length;i++)has[s.k[i]]=1; for(i=0;i<s.w.length;i++)has[s.w[i]]=1;
    for(i=0;i<28;i++){ if(s.o&(1<<i))continue; r=s.p[i]%13; if(r===12)continue; ok=false; for(t=0;t<4&&!ok;t++)if(has[t*13+11-r])ok=true; for(j=0;j<28&&!ok;j++)if(!(s.o&(1<<j))&&s.p[j]%13===11-r&&!under(i,j)&&!under(j,i))ok=true; if(!ok)return true; }
    return false; } };
function under(a,b){ var v=pyOver(a); if(!v)return false; return v[0]===b||v[1]===b||under(v[0],b)||under(v[1],b); }   // does b lie on a
// step(n) gives null while it looks, then {way} or {stuck,best} (every road tried: best leaves the fewest) or {capped,best}
function roads(g,s0,cap){
  var seen={}, st=[{s:s0,up:null,m:''}], n=0, best=st[0], bl=g.left(s0);
  function line(x){ var a=[]; while(x&&x.up){ a.push(x.m); x=x.up; } return a.reverse(); }
  return {step:function(max){ var lim=n+max, x, ms, i, o, k, l;
    while(st.length){ if(n>=cap)return {capped:true,best:line(best),left:bl,nodes:n}; if(n>=lim)return null; x=st.pop(); n++; l=g.left(x.s); if(l<bl){ bl=l; best=x; } if(!l)return {way:line(x),nodes:n};
      ms=g.moves(x.s); for(i=ms.length-1;i>=0;i--){ o=g.apply(x.s,ms[i]); k=g.key(o); if(seen[k])continue; seen[k]=1; if(g.lost&&bl<28&&g.lost(o)&&g.left(o)>=bl)continue; st.push({s:o,up:x,m:ms[i]}); } }
    return {stuck:true,best:line(best),left:bl,nodes:n}; },
    far:function(){ return {capped:true,best:line(best),left:bl}; }};
}

var api={rank:rank,suit:suit,red:red,fits:fits,rng:rng,deck:deck,
  kl:{deal:klDeal,moves:klMoves,apply:klApply,won:klWon,reach:klReach,search:klSearch,finish:klFinish,solve:klSolve,line:klLine,key:klKey},
  fc:{deal:fcDeal,moves:fcMoves,apply:fcApply,won:fcWon,search:fcSearch,cap:fcCap,run:fcRun,key:fcKey},
  golf:golf,tripeaks:peaks,pyramid:pyr,roads:roads,
  sp:{deal:spDeal,moves:spMoves,apply:spApply,search:spSearch,alive:spAlive,canDeal:spCanDeal,head:spHead,key:spKey,worth:spWorth}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
root.LW_SOLVE=api;
})(typeof window!=='undefined'?window:this);
