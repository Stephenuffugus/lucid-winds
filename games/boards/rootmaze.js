// Root Maze on the game table: carved walnut tiles with pale inlaid paths, brass arrows, enamel charms. A skin only: see games/_boards.js.
// games/rootmaze.js keeps its canvas and its rules; it asks this file to paint each tile, arrow and pawn.
(function(){
'use strict';
var K=window.LW_BOARDS; if(!K)return; var H=K.H, D=K.D, P=H+'#RMpan ', im={}, last=null, API;
['maze-tiles','maze-pawns','maze-arrows','table'].forEach(function(n){ var i=new Image(); i.onload=function(){ i.ok=1; again(); }; i.src=D+n+'.webp'; im[n]=i; });
var q=0; function again(){ if(q)return; q=setTimeout(function(){ q=0; if(API.redraw)API.redraw(); },30); }
// which picture of the strip a tile is: its four openings, north east south west
var IDX={'1010':0,'0101':1,'1100':2,'0110':3,'0011':4,'1001':5,'1110':6,'0111':7,'1011':8,'1101':9};
// ── the eighteen charms: cloisonne, coloured glass between gold wires ─────
function R(n,d,f,o){ var s='', i; for(i=0;i<n;i++)s+=p(d,f," transform='rotate("+(i*360/n+(o||0)).toFixed(1)+" 24 24)'"); return s; }
function p(d,f,x){ return "<path d='"+d+"' fill='"+f+"'"+(x||'')+"/>"; }
function c(x,y,r,f){ return "<circle cx='"+x+"' cy='"+y+"' r='"+r+"' fill='"+f+"'/>"; }
var G='#4fae4c', DG='#2a7a3c', ST="M23 24h2v14h-2z";
var CH={
  '🌻':['#275a9a',R(12,'M24 19C21 14.500 21.500 10.500 24 8c2.500 2.500 3 6.500 0 11z','#ffc928')+c(24,24,6,'#6b3a16')],
  '🌹':['#f0dfb8',p('M23 28h2v11h-2z',DG)+p('M24 35c-6 1.500-9-1-9.500-5 4.500-.500 8 1 9.500 5zM25 34c4.500 1 8-1 8.500-4.500-4-.500-7 1-8.500 4.500z',G)+p('M14.500 17.500C14 26 18 31 24 31s10-5 9.500-13.500C31 19 29 18 28 15.500c-1.500-3-6.500-3-8 0-1 2.500-3 3.500-5.500 2z','#c8202c')+p('M24 27c-4 0-5.500-3-5-6.500C20.500 17 22 15 24 15s3.500 2 5 5.500c.500 3.500-1 6.500-5 6.500z','#e8434a')+p('M24 23.500c-2 0-2.500-1.500-2-3 .800-1.500 3.200-1.500 4 0 .500 1.500 0 3-2 3z','#a01420')],
  '🌷':['#1b6f74',p('M23 26h2v13h-2z',G)+p('M23 38c-5-1-8-5-8-10 5 1 8 5 8 10zM25 38c5-1 8-5 8-10-5 1-8 5-8 10z',G)+p('M15.500 11.500c3 .500 4.500 2 5.500 4l3-5.500 3 5.500c1-2 2.500-3.500 5.500-4C34 21 31 28 24 28s-10-7-8.500-16.500z','#f2759a')+p('M24 10c4 5 4 13 0 18-4-5-4-13 0-18z','#ff9db8')],
  '🍄':['#2d7547',p('M20 25h8c-.500 4 .500 8 2 11.500-1.500 2-10.500 2-12 0 1.500-3.500 2.500-7.500 2-11.500z','#fff0cf')+p('M10 25C10 16 16 10 24 10s14 6 14 15c0 2-28 2-28 0z','#d6281f')+c(18,19,2.6,'#fff6e2')+c(26,15,2.2,'#fff6e2')+c(31.500,21,2.300,'#fff6e2')],
  '🪻':['#f3dc8e',p('M23 26h2v13h-2z',DG)+p('M23.500 39c-6-2-8.500-7-8-13 5 2 8 7 8 13zM24.500 39c6-2 8.500-7 8-13-5 2-8 7-8 13z',G)+[[24,10],[20.500,13.500],[27.500,13.500],[24,16],[19,18.500],[29,18.500],[24,21],[20,23.500],[28,23.500],[24,26.500]].map(function(a){ return c(a[0],a[1],2.900,'#7a4cc0'); }).join('')],
  '🌵':['#e58a35',p('M20 38V14a4 4 0 0 1 8 0v24z',DG)+p('M20 30h-3a5.500 5.500 0 0 1-5.500-5.500V20a2.200 2.200 0 0 1 4.500 0v4c0 1 .700 1.700 1.500 1.700H20zM28 27h2.500c.900 0 1.500-.700 1.500-1.500V18a2.200 2.200 0 0 1 4.500 0v8a5.300 5.300 0 0 1-5.300 5.300H28z',DG)+c(24,10,2.600,'#f25f8c')],
  '🎋':['#f5e8c8',p('M16.500 38V11h4v27zM27 38V9h4v29z',G)+p('M16 20h5v1.500h-5zM16 29h5v1.500h-5zM26.500 17h5v1.500h-5zM26.500 26h5v1.500h-5z','#d8b04c')+p('M21 15c5-3 7-1 7.500 0-2.500 2.500-5 2.500-7.500 0zM31 22c4-3.500 7-2.500 8-1-2 3-5 3.500-8 1zM16.500 24c-4-3-6.500-2-7.500-.500 2 2.800 5 3 7.500.500z',DG)],
  '🍀':['#17345a',p('M24.500 24c2 4 4 8 8 13l-2.500 1.500c-3.500-5-5.500-9.500-7-14z',DG)+R(4,'M24 24C18 20 16.500 15.500 18.500 13c2-2.300 4.500-1.500 5.500.800 1-2.300 3.500-3.100 5.500-.800 2 2.500.500 7-5.500 11z','#57bd52',45)],
  '🌸':['#6c3a93',R(5,'M24 23C18.500 19.500 18 13 21.500 9.500L24 12l2.500-2.500C30 13 29.500 19.500 24 23z','#ffb3cc')+c(24,24,3.300,'#ffd54a')],
  '🪴':['#7fbad6',p('M24 26C16 25 13 19 14 12c7 1 10.500 6 10 14zM24 26c7-1.500 10-7 9.500-13.500C27 14 23.500 18.500 24 26z',G)+p('M24 26c-3-6-2.500-12 0-17 2.500 5 3 11 0 17z',DG)+p('M16.500 27h15l-2 11h-11z','#cf6a35')+p('M15 25h18v4H15z','#e08048')],
  '🌺':['#1b5539',R(5,'M24 24C16.500 21 15.500 13 20 9c2.500 1.500 5.500 1.500 8 0 4.500 4 3.500 12-4 15z','#f0503c')+c(24,24,3,'#8e1420')+p('M24.500 23l6-6.500 1 1-6 6.500z','#ffd54a')+c(31.500,16,2.200,'#ffd54a')],
  '🍁':['#f6e2ac',p('M24 8l3 6.500 4.500-2.200-1 7 6.500-1-2.700 5 2.700 2.700-7.500 2.700.300 2.200-4.500-.800.200 6.900h-3l.200-6.900-4.500.800.300-2.200-7.500-2.700 2.700-2.700-2.700-5 6.500 1-1-7 4.500 2.200z','#dc4a1c')+p('M23.500 32V17h1v15z','#ffb45a')],
  '🌾':['#97282b',p('M23.300 40V20h1.400v20z','#d99a2b')+[[13,0],[18.500,1],[24,2]].map(function(a){ var y=a[0]; return p('M24 '+(y+8)+'c-6 0-8-3.500-8-7 5 0 8 2.500 8 7zM24 '+(y+8)+'c6 0 8-3.500 8-7-5 0-8 2.500-8 7z','#ffd25a'); }).join('')+p('M24 16c-3-3-3-6.500 0-9 3 2.500 3 6 0 9z','#ffd25a')],
  '🪷':['#177f92',p('M24 32C12 33 8 27 8 21c5-.500 10 2 16 11zM24 32c12 1 16-5 16-11-5-.500-10 2-16 11z','#ff9fc0')+p('M24 32C15 29 13 21 15.500 14.500 21 17 24 23 24 32zM24 32c9-3 11-11 8.500-17.500C27 17 24 23 24 32z','#ffc4d8')+p('M24 32c-5-7-5-15 0-21 5 6 5 14 0 21z','#ffe4ee')+p('M14 34h20c-3 4-17 4-20 0z',G)],
  '🌿':['#f0b3a4',p('M23.200 40V10h1.600v30z',DG)+[14,20.500,27].map(function(y){ return p('M24 '+(y+8)+'c-7 .500-10-3-10-7.500 6 0 10 2.500 10 7.500zM24 '+(y+8)+'c7 .500 10-3 10-7.500-6 0-10 2.500-10 7.500z',DG); }).join('')+p('M24 15c-3-2.500-3-5.500 0-8 3 2.500 3 5.500 0 8z',G)],
  '🌱':['#6a3d20',p('M22.800 38V24h2.400v14z','#8fd45a')+p('M24 26C14 27 9.500 22 9 14.500 18 14 23.500 18 24 26zM24 24c0-9 5.500-13 15-13 0 8.500-5.500 13.500-15 13z','#9be05e')],
  '🌳':['#a8d2e8',p('M21.500 26h5l1 12.500h-7z','#7a4520')+c(16.500,21,6.500,DG)+c(31.500,21,6.500,DG)+c(24,16,8,G)+c(24,23.500,5.500,G)],
  '🌲':['#edf1ee',p('M22 32h4v7h-4z','#7a4520')+p('M24 20l11 13H13z','#1d6a3e')+p('M24 14l9 11.500H15z','#26804a')+p('M24 7.500l7 10H17z','#34985a')]
};
function svg(t){ var a=CH[t]; if(!a)return ''; return "<svg xmlns='http://www.w3.org/2000/svg' width='144' height='144' viewBox='0 0 48 48'><defs><linearGradient id='b' x1='.1' y1='0' x2='.9' y2='1'><stop offset='0' stop-color='#fff2c6'/><stop offset='.45' stop-color='#dba94e'/><stop offset='1' stop-color='#7d5519'/></linearGradient><radialGradient id='s' cx='.32' cy='.24' r='.85'><stop offset='0' stop-color='#fff' stop-opacity='.42'/><stop offset='.35' stop-color='#fff' stop-opacity='.06'/><stop offset='1' stop-color='#000' stop-opacity='.28'/></radialGradient></defs>"
  +"<circle cx='24' cy='24' r='23' fill='url(#b)'/><circle cx='24' cy='24' r='20.200' fill='"+a[0]+"' stroke='#5a3a10' stroke-width='.800'/><g stroke='#f6d68c' stroke-width='1' stroke-linejoin='round'>"+a[1]+"</g><circle cx='24' cy='24' r='20' fill='url(#s)'/><path d='M9.500 19C11.500 12 17 7.800 23 7.200' fill='none' stroke='#fff' stroke-opacity='.75' stroke-width='1.600' stroke-linecap='round'/></svg>"; }
var uri={}, charm={}; function src(t){ return uri[t]||(uri[t]='data:image/svg+xml,'+encodeURIComponent(svg(t)).replace(/'/g,'%27')); }
function pic(t){ var i=charm[t]; if(!i&&CH[t]){ i=charm[t]=new Image(); i.onload=function(){ i.ok=1; again(); }; i.src=src(t); } return i&&i.ok?i:null; }
function img(t,k){ return CH[t]?'<img class="rm-ch '+k+'" alt="'+t+'" src="'+src(t)+'">':'<span class="rm-ok">✓</span>'; }
function rr(x,a,b,w,h,r){ x.beginPath(); x.moveTo(a+r,b); x.arcTo(a+w,b,a+w,b+h,r); x.arcTo(a+w,b+h,a,b+h,r); x.arcTo(a,b+h,a,b,r); x.arcTo(a,b,a+w,b,r); x.closePath(); }
API=window.LW_RMAZE={
  redraw:null,
  size:function(n,pan){
    var w=pan&&pan.querySelector('.RMboardWrap'), a=w&&w.clientWidth||Math.min(innerWidth-12,460), h=w&&w.clientHeight||a, m=Math.min(a,h,640), pad=Math.round(Math.max(26,Math.min(38,m*0.085))), cell=Math.max(20,Math.floor((m-pad*2)/n));
    last={n:n,cell:cell,pad:pad,px:n*cell+pad*2,m:m}; return last;
  },
  dims:function(){ return last; },
  // the walnut frame and the dark bed the tiles slide in
  ground:function(x,n,s,d){
    var w=n*s+d*2, t=im.table, g; x.save(); x.clearRect(0,0,w,w); rr(x,0,0,w,w,10); x.clip(); x.fillStyle='#54301a'; x.fillRect(0,0,w,w);
    if(t.ok){ x.drawImage(t,60,8,520,130,0,0,w,d); x.drawImage(t,200,300,520,130,0,w-d,w,d); x.save(); x.translate(0,w); x.rotate(-Math.PI/2); x.drawImage(t,40,440,520,130,d,0,w-d*2,d); x.drawImage(t,300,590,520,130,d,w-d,w-d*2,d); x.restore(); }
    x.fillStyle='rgba(38,14,2,.46)'; x.fillRect(0,0,w,w);
    g=x.createLinearGradient(0,0,w,w); g.addColorStop(0,'rgba(255,206,140,.20)'); g.addColorStop(0.5,'rgba(255,200,130,.04)'); g.addColorStop(1,'rgba(10,2,0,.34)'); x.fillStyle=g; x.fillRect(0,0,w,w);
    x.strokeStyle='rgba(255,226,170,.42)'; x.lineWidth=1.5; rr(x,0.8,0.8,w-1.6,w-1.6,9.500); x.stroke();
    x.strokeStyle='#d9a94f'; x.lineWidth=2; x.strokeRect(d-3,d-3,n*s+6,n*s+6); x.fillStyle='#1c0d05'; x.fillRect(d-2,d-2,n*s+4,n*s+4); x.restore();
  },
  tile:function(x,a,b,s,t,o,moving){
    var i=IDX[t.conn.map(function(v){ return v?1:0; }).join('')]||0, m=im['maze-tiles'], h, r;
    if(m.ok)x.drawImage(m,(i+(t.fixed?10:0))*160,0,160,160,a,b,s,s); else { x.fillStyle=t.fixed?'#4a2a16':'#7d4b2c'; x.fillRect(a+1,b+1,s-2,s-2); }
    if(t.treasure){ h=pic(t.treasure); r=s*0.64; if(h){ x.save(); x.shadowColor='rgba(25,8,0,.75)'; x.shadowBlur=s*0.09*(window.devicePixelRatio||1); x.shadowOffsetX=s*0.035*(window.devicePixelRatio||1); x.shadowOffsetY=s*0.06*(window.devicePixelRatio||1); x.drawImage(h,a+(s-r)/2,b+(s-r)/2-s*0.01,r,r); x.restore(); } }
    if(o.reachable){ x.save(); x.lineWidth=Math.max(2.5,s*0.05); x.strokeStyle='rgba(60,25,0,.75)'; rr(x,a+s*0.045,b+s*0.045,s*0.91,s*0.90,s*0.10); x.stroke(); x.lineWidth=Math.max(1.8,s*0.034); x.strokeStyle='#ffe08a'; x.stroke(); x.restore(); }
    else if(moving&&'reachable' in o){ x.fillStyle='rgba(22,9,2,.44)'; x.fillRect(a,b,s,s); }
  },
  arrows:function(x,n,s,d,live){
    var m=im['maze-arrows'], r=Math.min(d*1.18,s*0.86), w=n*s+d*2, i, c, e=[[0,0],[0,0]]; if(!m.ok)return; x.save(); x.globalAlpha=live?1:0.35; x.shadowColor='rgba(15,4,0,.7)'; x.shadowBlur=3*(window.devicePixelRatio||1); x.shadowOffsetX=1*(window.devicePixelRatio||1); x.shadowOffsetY=2*(window.devicePixelRatio||1);
    function put(k,cx,cy){ x.save(); x.shadowColor='transparent'; x.fillStyle='rgba(14,5,0,.42)'; var u=k%2?d*0.36:s*0.36, v=k%2?s*0.36:d*0.36; rr(x,cx-u,cy-v,u*2,v*2,6); x.fill(); x.strokeStyle='rgba(226,180,92,.38)'; x.lineWidth=1; x.stroke(); x.restore(); x.drawImage(m,k*96,0,96,96,cx-r/2,cy-r/2,r,r); }
    for(i=1;i<n;i+=2){ c=d+i*s+s/2; put(2,c,d/2-1); put(0,c,w-d/2+1); put(1,d/2-1,c); put(3,w-d/2+1,c); } x.restore();
  },
  pawn:function(x,cx,cy,s,k){ var m=im['maze-pawns'], w=s*0.80; if(m.ok)x.drawImage(m,k*160,0,160,192,cx-w*0.47,cy-w*0.86,w,w*1.2); },
  quest:function(cur,next,a,n,b,m){
    return '<div class="RMquestCell"><span class="RMquestLbl">Find</span>'+img(cur,'rm-cur')+(next.length?'<span class="RMquestLbl rm-then">then</span>'+next.map(function(t){ return img(t,'rm-nx'); }).join(''):'')+'</div>'
      +'<div class="RMquestCell rm-tally"><span><i class="rm-pw"></i>You <b>'+a+'/'+n+'</b></span><span><i class="rm-pw rm-pm"></i>Mirror <b>'+b+'/'+m+'</b></span></div>';
  }
};
function fit(ag){ var pan=ag.querySelector('#RMpan'), w=pan&&pan.querySelector('.RMboardWrap'); if(!w||!last||!API.redraw)return; if(Math.abs(Math.min(w.clientWidth,w.clientHeight,640)-last.m)>1)again(); }
var PLATE='background:linear-gradient(180deg,#6d4326 0%,#54301a 48%,#432512 100%)!important;border:1px solid #b98a3e!important;color:#ffeccb!important;box-shadow:inset 0 1px 0 rgba(255,226,170,.28),inset 0 -2px 3px rgba(0,0,0,.28),0 2px 5px rgba(0,0,0,.45)!important;text-shadow:0 1px 1px rgba(0,0,0,.6);';
var F='font-family:TableSerif,Georgia,serif!important;font-weight:600!important;letter-spacing:.01em!important;', WELL='border:0!important;border-radius:12px!important;background:rgba(18,8,2,.50)!important;box-shadow:inset 0 0 0 1px rgba(240,204,124,.28);';
K.add('rootmaze',{
  lock:{fill:true}, room:'#RMpan',
  dress:fit, reg:{ sound:'wood' },
  css:'html.cd-lamp.shell-locked-fill #fg-ag{display:flex!important}'
  +H+'#RMpan{display:grid!important;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto auto auto minmax(0,1fr) auto;max-width:640px!important;margin:0 auto!important;gap:7px 10px;justify-content:stretch!important;align-items:stretch!important;animation:none!important;'+F+'}'
  +H+'#RMpan>*{grid-column:1/-1}'+P+'.RMspareRow{grid-column:1!important;grid-row:5}'+P+'.RMctrls{grid-column:2!important;grid-row:5;align-self:center;min-width:104px}'
  +P+'.RMtop{flex:none;margin:2px 0 0!important;padding:3px 10px!important;'+WELL+F+'}'+P+'.RMtopCell{display:flex;gap:7px;align-items:baseline;justify-content:center;white-space:nowrap}'+P+'.RMtopCell:nth-child(2) .RMtopLbl{display:none}'
  +P+'.RMtopLbl,'+P+'.RMquestLbl{'+F+'font-size:13px!important;color:#f3dcb4!important;text-transform:lowercase}'+P+'.RMtopLbl{display:inline-block}'+P+'.RMtopLbl::first-letter{text-transform:uppercase}'+P+'.RMtopVal{'+F+'font-size:15px!important;color:#ffe2a6!important;margin:0!important}'
  +P+'.RMquest{flex:none;margin:0!important;padding:3px 12px 3px 14px!important;min-height:54px;'+WELL+F+'}'+P+'.RMquestLbl{font-size:15px!important;text-transform:none!important;color:#ffeccb!important}'
  +P+'.RMquestCell{gap:7px!important}'+P+'.rm-ch{display:block;filter:drop-shadow(1px 2px 2px rgba(0,0,0,.6))}'+P+'.rm-cur{width:48px;height:48px}'+P+'.rm-nx{width:30px;height:30px}'+P+'.rm-then{font-size:13px!important;color:#f3dcb4!important;margin-left:3px}'+P+'.rm-ok{font-size:30px;color:#ffe2a6}'
  +P+'.rm-tally{flex-direction:column;align-items:flex-start!important;gap:1px!important;font-size:14px;color:#ffeccb}'+P+'.rm-tally span{display:flex;align-items:center;gap:5px;white-space:nowrap}'+P+'.rm-tally b{color:#ffe2a6}'+P+'.rm-pw{width:20px;height:24px;margin:-2px 0;background:url('+D+'maze-pawns.webp) 0 0/200% 100% no-repeat}'+P+'.rm-pm{background-position:100% 0}'
  +P+'.RMstatus{flex:none;margin:0!important;padding:0!important;background:none!important;'+F+'font-size:16px!important;line-height:22px;color:#fff0d2!important;text-shadow:0 1px 2px rgba(0,0,0,.75);text-transform:lowercase}'+P+'.RMstatus::first-letter{text-transform:uppercase}'
  +P+'.RMboardWrap{flex:1 1 0;min-height:0;padding:0!important;align-items:center}'+P+'#RMboard{border-radius:10px!important;box-shadow:9px 14px 22px rgba(0,0,0,.55),2px 3px 5px rgba(0,0,0,.5)}'
  // the spare tile on its own square of felt
  +P+'.RMspareRow{flex:none;padding:0!important;gap:10px!important;flex-wrap:nowrap!important;justify-content:flex-start!important}'+P+'.RMspareLbl{'+F+'font-size:14px!important;color:#ffeccb!important;text-shadow:0 1px 2px rgba(0,0,0,.75);text-transform:lowercase}'+P+'.RMspareLbl::first-letter{text-transform:uppercase}'
  +P+'#RMspare{border:0!important;border-radius:0!important;box-sizing:content-box;width:62px!important;height:62px!important;padding:9px!important;border-radius:10px!important;background:#274c37 url('+D+'felt.webp) 0 0/128px 128px!important;background-blend-mode:soft-light!important;box-shadow:inset 0 3px 8px rgba(0,0,0,.6),0 0 0 3px #4a2a16,0 0 0 4px #b98a3e,0 4px 9px 3px rgba(0,0,0,.4)}'
  +P+'.RMbtn{'+PLATE+F+'font-size:15px!important;border-radius:11px!important;min-height:48px!important;padding:0 18px!important}'+P+'.RMspareRow .RMbtn{min-width:104px;padding:0 12px!important}'+P+'.RMbtn{white-space:nowrap}'+P+'.RMbtn.primary{background:linear-gradient(180deg,#3f8a55,#276138)!important;border-color:#1b4a29!important;color:#fff7e2!important}'
  +P+'.RMctrls{flex:none;padding:0!important}'
  +P+'.RMdiffPick{grid-row:1/-1;margin:auto;padding:12px!important;gap:10px!important;animation:none!important}'+P+'.RMdiffTitle{'+F+'font-size:28px!important;color:#ffeccb!important;text-shadow:0 2px 4px rgba(0,0,0,.6)}'+P+'.RMdiffSub{'+F+'font-size:15px!important;color:#fbeed6!important;text-shadow:0 1px 2px rgba(0,0,0,.7);max-width:340px!important}'+P+'.RMdiffBtns{max-width:330px!important}'+P+'.RMdiffBtn{'+PLATE+'padding:9px 16px!important;text-align:left}'+P+'.RMdlv{'+F+'font-size:17px!important;color:#ffe2a6!important}'+P+'.RMdsub{'+F+'font-size:14px!important;color:#fbeed6!important}'
  +P+'.RMend{position:absolute;left:50%;top:46%;translate:-50% -50%;z-index:30;width:min(86vw,320px);box-sizing:border-box;max-width:none!important;margin:0!important;border:0!important;border-radius:16px!important;animation:none!important;background:#fbf4e2 url('+D+'felt.webp) 0 0/128px 128px!important;background-blend-mode:soft-light!important;box-shadow:0 0 0 1px #8f6a2a,0 0 0 5px #fbf4e2,0 0 0 6px #b98a3e,0 18px 44px 6px rgba(0,0,0,.65)!important}'
  +P+'.RMendTitle{'+F+'font-size:25px!important;color:#5a2a12!important}'+P+'.RMendStats{'+F+'font-size:16px!important;color:#4a3626!important;line-height:1.5}'+P+'.RMend br{display:none}'+P+'.RMendStats br{display:inline}'+P+'.RMend .RMbtn{width:100%;margin-top:8px}'
  +'@media (orientation:landscape) and (max-height:520px){'+H+'#RMpan{max-width:none!important;display:grid!important;grid-template-columns:178px minmax(0,1fr) 178px;grid-template-rows:auto auto auto 1fr;gap:8px 12px;align-content:stretch}'+P+'.RMboardWrap{grid-column:2;grid-row:1/-1;height:100%}'+P+'.RMtop{grid-column:1;grid-row:1;grid-template-columns:1fr!important}'+P+'.RMtopCell{justify-content:flex-start}'+P+'.RMquest{grid-column:1;grid-row:2;flex-direction:column;align-items:flex-start!important;gap:4px!important;padding:5px 10px 7px!important;min-height:112px;box-sizing:border-box}'+P+'.rm-then{display:none}'+P+'.RMtop{gap:0!important}'+P+'.RMtopCell{line-height:21px}'+P+'.RMstatus{grid-column:1;grid-row:3;text-align:left}'
  +P+'.RMspareRow{grid-column:3!important;grid-row:1/4;flex-direction:column}'+P+'.RMspareRow .RMbtn{width:100%}'+P+'.RMctrls{grid-column:3!important;grid-row:4;align-self:end}'+P+'.RMdiffPick{grid-column:1/-1;grid-row:1/-1;gap:6px!important}'+P+'.RMdiffBtns{flex-direction:row!important;max-width:800px!important;margin-top:4px!important}'+P+'.RMdiffBtn{flex:1}'+P+'.RMdiffSub{max-width:640px!important}}'
});
})();
