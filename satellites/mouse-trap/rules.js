/* rules.js: the garden's rules, shared by the page and by the node players in tools/. ES5, no page needed. */
(function(root){
"use strict";
var N=11, EMPTY=0, HEDGE=1;
var COUNT={easy:24,medium:18,hard:8,zen:30,daily:13,empty:0};
function idx(r,c){ return r*N+c; }
function isBorder(r,c){ return r===0||c===0||r===N-1||c===N-1; }
function neighbors(r,c){
  var d=(r&1)?[[0,-1],[0,1],[-1,0],[-1,1],[1,0],[1,1]]:[[0,-1],[0,1],[-1,-1],[-1,0],[1,-1],[1,0]], o=[], i, a, b;
  for(i=0;i<6;i++){ a=r+d[i][0]; b=c+d[i][1]; if(a>=0&&b>=0&&a<N&&b<N)o.push([a,b]); }
  return o;
}
var NB=[], BORD=[]; (function(){ for(var r=0;r<N;r++)for(var c=0;c<N;c++){ NB.push(neighbors(r,c).map(function(p){return idx(p[0],p[1]);})); BORD.push(isBorder(r,c)); } })();
function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
/* distance of every stone to the nearest way out */
function dist(b){
  var d=new Array(N*N), q=[], h=0, i, k, n, u; for(i=0;i<N*N;i++)d[i]=Infinity;
  for(i=0;i<N*N;i++)if(BORD[i]&&b[i]!==HEDGE){ d[i]=0; q.push(i); }
  while(h<q.length){ u=q[h++]; n=NB[u]; for(k=0;k<n.length;k++)if(b[n[k]]!==HEDGE&&d[n[k]]===Infinity){ d[n[k]]=d[u]+1; q.push(n[k]); } }
  return d;
}
/* where the mouse goes next: the first neighbour with the shortest way; -1 = shut in */
function step(b,m,d){ d=d||dist(b); if(d[m]===Infinity)return -1; var n=NB[m],best=-1,bd=Infinity,k; for(k=0;k<n.length;k++)if(b[n[k]]!==HEDGE&&d[n[k]]<bd){ bd=d[n[k]]; best=n[k]; } return best; }
/* fewest hedges that would close every way out (and which); 99 when the mouse stands beside nothing that can be closed */
function cut(b,m){
  var V=N*N, flow={}, F=0, prev, q, h, i, k, u, s, t, seen, end;
  /* vertex split: node v in = v, out = v+V. through[v] = the path that leaves v, from[v] = the one that enters */
  var nxt=new Int16Array(V).fill(-1), prv=new Int16Array(V).fill(-1);
  if(BORD[m])return {n:99,cells:[]};
  while(true){
    prev=new Int16Array(2*V).fill(-2); q=[m+V]; prev[m+V]=-1; h=0; end=-1;
    while(h<q.length&&end<0){ u=q[h++];
      if(u>=V){ s=u-V; for(k=0;k<NB[s].length;k++){ t=NB[s][k]; if(t===m||b[t]===HEDGE||prev[t]!==-2||nxt[s]===t)continue; prev[t]=u; q.push(t); }
        if(s!==m&&prv[s]>=0&&prev[s]===-2){ prev[s]=u; q.push(s); } }
      else { s=u; if(prv[s]<0){ if(prev[s+V]===-2){ prev[s+V]=u; if(BORD[s]){ end=s+V; } else q.push(s+V); } }
        else { t=prv[s]; if(t!==m&&prev[t+V]===-2){ prev[t+V]=u; q.push(t+V); } } }
    }
    if(end<0)break; F++; if(F>9)return {n:99,cells:[]};
    var path=[]; u=end; while(u!==-1){ path.push(u); u=prev[u]; } path.reverse();
    var add=[], del=[]; for(i=0;i+1<path.length;i++){ var a=path[i],z=path[i+1]; if(a>=V&&z<V&&a-V!==z)add.push([a-V,z]); else if(a<V&&z>=V&&a!==z-V)del.push([z-V,a]); }
    for(i=0;i<del.length;i++){ if(nxt[del[i][0]]===del[i][1])nxt[del[i][0]]=-1; if(prv[del[i][1]]===del[i][0])prv[del[i][1]]=-1; }
    for(i=0;i<add.length;i++){ if(add[i][0]!==m)nxt[add[i][0]]=add[i][1]; prv[add[i][1]]=add[i][0]; }
  }
  var cells=[]; for(i=0;i<V;i++)if(prev[i]!==-2&&prev[i+V]===-2&&i!==m&&b[i]!==HEDGE)cells.push(i);
  return {n:F,cells:cells};
}
/* ---------- looking ahead: is there still a stone that holds the mouse? The mouse has no dice, so a line of hedges can be tried out
   to its end in the game's own rules. Best lines first. Returns the hedges in order, or null when none was found. ---------- */
function plan(board,m,opt){
  opt=opt||{}; var W=opt.width||10, D=opt.depth||16, best=null, beam=[{b:board.slice(),m:m,line:[]}], dep, i, k, out, seen, st;
  for(dep=0;dep<D;dep++){ out=[]; seen={};
    for(i=0;i<beam.length;i++){ st=beam[i]; var d=dist(st.b), cand={}, c=cut(st.b,st.m), list=[], p, j;
      if(BORD[st.m])continue; if(d[st.m]===Infinity)return st.line;
      for(k=0;k<c.cells.length;k++)cand[c.cells[k]]=1;
      p=st.m; for(j=0;j<12;j++){ p=step(st.b,p,d); if(p<0)break; cand[p]=1; if(BORD[p])break; }
      for(k=0;k<NB[st.m].length;k++)if(st.b[NB[st.m][k]]!==HEDGE)cand[NB[st.m][k]]=1;
      if(dep<2)for(k=0;k<N*N;k++)if(BORD[k]&&st.b[k]!==HEDGE&&d[k]===0){ list=NB[k]; for(j=0;j<list.length;j++)if(st.b[list[j]]!==HEDGE&&d[st.m]<=2){ cand[k]=1; break; } }
      for(k in cand){ k=+k; if(k===st.m||st.b[k]===HEDGE)continue; var nb=st.b.slice(); nb[k]=HEDGE; var nd=dist(nb), nm=step(nb,st.m,nd), L=st.line.concat(k);
        if(nm<0)return L; if(BORD[nm])continue;
        var key=nm+':'+nb.join(''); if(seen[key])continue; seen[key]=1; var q=cut(nb,nm); out.push({b:nb,m:nm,line:L,s:q.n*2.1-nd[nm]*1.0-(q.n<=1?3:0)}); }
    }
    if(!out.length)return null; out.sort(function(a,b){return a.s-b.s;}); beam=out.slice(0,W);
  }
  return null;
}
/* the start garden of a mode: the same places and the same order of dice as always */
function garden(mode,seed){
  var rng=mulberry32(seed), b=[], clear={}, m=idx(5,5), i, r, c, k, want=COUNT[mode]!=null?COUNT[mode]:14, placed=0, guard=0;
  for(i=0;i<N*N;i++)b[i]=EMPTY; clear[m]=1; for(i=0;i<NB[m].length;i++)clear[NB[m][i]]=1;
  while(placed<want&&guard<4000){ guard++; r=Math.floor(rng()*N); c=Math.floor(rng()*N); k=idx(r,c); if(clear[k]||b[k]===HEDGE)continue; b[k]=HEDGE; placed++; }
  guard=0; while(dist(b)[m]===Infinity&&guard<200){ guard++; r=Math.floor(rng()*N); c=Math.floor(rng()*N); if(b[idx(r,c)]===HEDGE)b[idx(r,c)]=EMPTY; }
  return b;
}
var API={garden:garden,N:N,EMPTY:EMPTY,HEDGE:HEDGE,COUNT:COUNT,idx:idx,isBorder:isBorder,neighbors:neighbors,NB:NB,BORD:BORD,mulberry32:mulberry32,dist:dist,step:step,cut:cut,plan:plan};
root.MT_RULES=API; if(typeof module!=='undefined')module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
