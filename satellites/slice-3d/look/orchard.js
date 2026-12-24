/* SUPER SLICE'S OWN MODELS on the 3D cartoon kit (look/kit.js): the fruit and how it comes apart, the knife, the crates
   and the golden hour orchard. Drawing only: no collider, score, save or random draw of the game lives here.
   index.html asks LK for a thing and falls back to its older drawing whenever LK.on is false. */
(function(){
"use strict";
var K=window.TK, T=window.THREE; if(!K||!T)return;
var LK={ on:false, ok:false }, P2=Math.PI*2;
function V3(x,y,z){ return new T.Vector3(x,y,z); }
function ex(x){ return Math.exp(-x*x); }
function clamp(x,a,b){ return x<a?a:x>b?b:x; }
function rnd(s){ return function(){ s|=0; s=(s+0x6D2B79F5)|0; var t=Math.imul(s^(s>>>15),1|s); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }
var ORDER=['apple','orange','plum','banana','pineapple','watermelon','lime','kiwi','dragonfruit','starfruit','pomegranate','coconut','pumpkin','turnip','pepper','honeydew','gourd','goldfruit','pinata','blank'];
var LEAF=[105,181,58], LEAFL=[147,207,72], STEM=[138,84,46], STEMG=[92,150,52];
/* what each fruit bleeds: main, light, and how much of it */
var JUICE={ apple:[0xffc94a,0xffe89a,.8], orange:[0xffa21e,0xffd060,1.2], plum:[0xc04a9a,0xff9a5a,.9], banana:[0xffd83c,0xffefa0,.5], pineapple:[0xffd83c,0xfff09a,1], watermelon:[0xff3e54,0xff8a92,1.5], lime:[0x9ae03c,0xdaf79a,1], kiwi:[0x8ed636,0xd6f59a,.9], dragonfruit:[0xff5fa8,0xffffff,1], starfruit:[0xffe23c,0xfff6a8,.9], pomegranate:[0xe01e44,0xff6a7e,1.3], coconut:[0xf4fbff,0xc4dcf4,1], pumpkin:[0xff8a1a,0xffb84a,.9], turnip:[0xd98af0,0xf4d0ff,.7], pepper:[0xf2382e,0xff8a5a,.7], honeydew:[0xffb84a,0xffe08a,1.1], gourd:[0xff7a1e,0xffd84a,1.4], goldfruit:[0xffc628,0xfff2a8,1.3], pinata:[0xff4f8b,0xffd23a,1.2] };
LK.JUICE=JUICE;

/* ================================================================ the fruit: a radius for every direction, plus trimmings */
/* r(x,y,z,lon,th): x y z on the unit sphere, th from the top. S: stretch. tilt: how it stands. gl: shine */
var SHAPE={
 apple:{ r:function(x,y,z,a,t){ return 0.99-0.36*ex(t/0.40)+0.05*ex((t-0.95)/0.5)-0.15*ex((Math.PI-t)/0.36)+0.028*Math.cos(5*a)*Math.max(0,-y); }, S:[1,0.97,1], tilt:[0.30,0,-0.12], gl:0.8, x:function(b){ b.tube([0,0.55,0],[0.05,1.02,0.02],0.05,0.075,7,STEM); b.leaf([0.04,0.86,0.02],[1,0.55,0.35],0.62,0.23,LEAF); } },
 orange:{ r:function(x,y,z,a,t){ return 1-0.05*ex(t/0.2); }, S:[1,0.97,1], tilt:[0.42,0,-0.22], gl:0.55, x:function(b){ b.tube([0,0.9,0],[0,1.02,0],0.07,0.05,6,STEMG); b.leaf([0,0.95,0],[0.9,0.35,0.3],0.55,0.22,LEAF); } },
 plum:{ r:function(x,y,z,a,t){ var g=Math.abs(((a-0.785+Math.PI)%P2+P2)%P2-Math.PI); return 1-0.055*ex(g/0.14)*Math.sin(t)-0.12*ex(t/0.25); }, S:[0.93,1.06,0.93], tilt:[0.22,-0.4,-0.18], gl:0.75, x:function(b){ b.tube([0,0.85,0],[0.06,1.22,0],0.04,0.055,6,STEM); b.leaf([0.03,1.05,0],[-1,0.5,0.3],0.7,0.25,LEAF); } },
 pineapple:{ r:function(x,y,z,a,t){ return 0.93+0.03*Math.cos(a*13)*Math.cos(t*9); }, S:[0.80,0.90,0.80], tilt:[0.12,0,-0.10], gl:0.25, off:-0.18, x:function(b){ var i,n=[8,7,5],L=[0.62,0.78,0.80],up=[0.55,1.25,3]; for(var k=0;k<3;k++)for(i=0;i<n[k];i++){ var a=i/n[k]*P2+k*0.4; b.leaf([Math.cos(a)*0.13,0.76+k*0.05,Math.sin(a)*0.13],[Math.cos(a),up[k],Math.sin(a)],L[k],0.13,k===1?LEAFL:LEAF,{droop:0.42-k*0.16,pow:0.5,line:0.55}); } } },
 watermelon:{ r:function(){ return 1; }, S:[1.04,0.92,0.96], tilt:[0.50,0,-0.30], gl:0.7, x:function(b){ b.tube([0,0.86,0],[0.05,1.08,0.03],0.05,0.06,6,STEMG); b.tube([0.05,1.05,0.03],[0.20,1.13,0.05],0.05,0.035,6,STEMG); } },
 lime:{ r:function(x,y,z,a,t){ return 0.97+0.13*ex(t/0.26)+0.10*ex((Math.PI-t)/0.24); }, S:[0.86,1.02,0.86], tilt:[0,0,1.05], gl:0.6, x:function(b){ b.tube([0,1.08,0],[0,1.18,0],0.06,0.04,6,STEMG); } },
 kiwi:{ r:function(x,y,z,a,t){ return 1-0.03*ex(t/0.2)+0.02*ex((Math.PI-t)/0.16); }, S:[0.86,1.03,0.86], tilt:[0.2,0,-0.85], gl:0.12, x:function(b){ b.tube([0,0.95,0],[0,1.06,0],0.09,0.06,6,[110,70,34]); } },
 dragonfruit:{ r:function(x,y,z,a,t){ return 1; }, S:[0.80,0.98,0.80], tilt:[0.15,0,-0.35], gl:0.35, x:function(b){ var L=[[0.62,5,0],[1.15,6,0.5],[1.7,6,0],[2.2,5,0.5]]; for(var k=0;k<4;k++)for(var i=0;i<L[k][1];i++){ var a=(i+L[k][2])/L[k][1]*P2, th=L[k][0], s=Math.sin(th)*0.76, d=[Math.cos(a)*0.75,0.95,Math.sin(a)*0.75]; b.leaf([Math.cos(a)*s,Math.cos(th)*0.90,Math.sin(a)*s],d,0.50,0.17,k<2?[190,224,84]:[255,120,170],{droop:-0.18,pow:0.45}); } for(i=0;i<6;i++){ a=i/6*P2; b.leaf([Math.cos(a)*0.08,0.86,Math.sin(a)*0.08],[Math.cos(a)*0.35,1,Math.sin(a)*0.35],0.55,0.13,[180,220,80],{droop:-0.1,pow:0.45}); } } },
 starfruit:{ r:function(x,y,z,a,t){ var k=Math.abs(Math.cos(a*2.5)), e=1-Math.max(ex(t/0.22),ex((Math.PI-t)/0.22)); return 0.80+(0.50+0.62*Math.pow(k,1.5)-0.80)*e; }, S:[1,1.06,1], tilt:[0.45,0.2,1.15], gl:0.7, n:60, x:function(b){ b.tube([0,0.95,0],[0,1.12,0],0.07,0.05,6,STEMG); } },
 pomegranate:{ r:function(x,y,z,a,t){ return 0.98+0.09*ex(t/0.24)+0.02*Math.cos(a*6)*Math.sin(t); }, S:[1,0.95,1], tilt:[0.30,0,-0.24], gl:0.6, x:function(b){ b.tube([0,0.90,0],[0,1.14,0],0.19,0.24,9,[214,58,62]); for(var i=0;i<6;i++){ var a=i/6*P2; b.leaf([Math.cos(a)*0.20,1.08,Math.sin(a)*0.20],[Math.cos(a)*0.55,1,Math.sin(a)*0.55],0.30,0.10,[232,96,70],{droop:-0.3,pow:0.4,seg:3}); } } },
 coconut:{ r:function(x,y,z,a,t){ return 0.99+0.012*Math.sin(a*17+t*9); }, S:[1,0.97,1], tilt:[0.75,0,-0.25], gl:0.0, x:function(b){} },
 pumpkin:{ r:function(x,y,z,a,t){ return 1.02-0.105*Math.pow(1-Math.abs(Math.sin(a*4)),1.6)*Math.sin(t)-0.26*ex(t/0.42)-0.14*ex((Math.PI-t)/0.4); }, S:[1.02,0.84,1.02], tilt:[0.24,0.2,-0.08], gl:0.45, n:64, x:function(b){ b.tube([0,0.50,0],[0.03,0.98,0],0.15,0.10,7,[120,140,56]); b.tube([0.03,0.95,0],[0.22,1.20,0.05],0.11,0.13,7,[120,140,56],{cap:[190,196,110]}); b.leaf([0.05,0.72,0.1],[-1,0.25,0.7],0.62,0.30,LEAF); } },
 turnip:{ r:function(x,y,z,a,t){ return 0.92-0.10*ex(t/0.3)+0.30*ex((Math.PI-t)/0.20); }, S:[0.98,0.90,0.98], tilt:[0.16,0,-0.20], gl:0.35, x:function(b){ b.tube([0,-1.0,0],[0.10,-1.38,0.02],0.07,0.02,6,[250,232,210]); var A=[[0,1],[1.6,0.8],[3.1,1],[4.5,0.85],[0.8,0.9]]; for(var i=0;i<5;i++){ var a=A[i][0]; b.leaf([Math.cos(a)*0.08,0.70,Math.sin(a)*0.08],[Math.cos(a)*0.55,1,Math.sin(a)*0.55],0.80*A[i][1],0.20,i%2?LEAFL:LEAF,{pow:1.3,droop:0.2}); } } },
 pepper:{ r:function(x,y,z,a,t){ var lb=Math.abs(Math.sin(a*2)); return 0.93+0.10*lb*Math.sin(t)*(1.1-0.2*y)-0.30*ex(t/0.45)+0.06*lb*ex((Math.PI-t)/0.7)-0.18*ex((Math.PI-t)/0.30); }, S:[0.86,1.06,0.86], tilt:[0.22,0.4,-0.14], gl:0.9, n:56, x:function(b){ b.ball([0,0.70,0],0.24,[70,158,58],{sy:0.42,n:9,k:5}); b.tube([0,0.70,0],[0.03,1.0,0],0.085,0.07,7,[84,170,64]); b.tube([0.03,0.97,0],[0.20,1.20,0.02],0.07,0.09,7,[84,170,64],{cap:[178,216,120]}); } },
 honeydew:{ r:function(x,y,z,a,t){ return 1; }, S:[1.03,0.95,0.98], tilt:[0.5,0,-0.5], gl:0.4, x:function(b){ b.tube([0,0.9,0],[0.03,1.08,0],0.06,0.05,6,[150,150,70]); } },
 gourd:{ r:function(x,y,z,a,t){ return 0.96+0.05*Math.cos(a*6)*Math.sin(t); }, S:[1,0.95,1], tilt:[0.2,0,-0.1], gl:0.4, x:function(b){ b.tube([0,0.85,0],[0.05,1.15,0],0.10,0.07,6,[84,70,60]); for(var i=0;i<16;i++){ var y=0.85-1.75*(i+0.5)/16,a=i*2.4,s=Math.sqrt(1-y*y); b.tube([s*Math.cos(a)*0.86,y*0.84,s*Math.sin(a)*0.86],[s*Math.cos(a)*1.32,y*1.28,s*Math.sin(a)*1.32],0.13,0.015,5,[255,206,120],{cap:[255,120,60]}); } } },
 goldfruit:{ r:function(x,y,z,a,t){ return 0.99-0.32*ex(t/0.40)-0.14*ex((Math.PI-t)/0.36)+0.03*Math.cos(5*a)*Math.max(0,-y); }, S:[1.04,1,1.04], tilt:[0.28,0,-0.1], gl:1, x:function(b){ b.tube([0,0.55,0],[0.05,1.05,0],0.055,0.08,7,[214,140,30]); b.leaf([0.04,0.9,0],[1,0.55,0.3],0.66,0.24,[255,240,150]); b.leaf([0.02,0.9,0],[-0.8,0.6,0.4],0.5,0.2,[255,240,150]); } },
 pinata:{ r:function(x,y,z,a,t){ return 0.74; }, S:[1,1,1], tilt:[0.1,0.15,0], gl:0, x:function(b){ var C=[[255,79,139],[255,210,58],[40,196,184],[255,138,42],[138,90,240]]; for(var i=0;i<5;i++){ var a=i/5*P2+0.314, d=[Math.cos(a),Math.sin(a),0], c=C[i]; for(var k=0;k<4;k++){ var r0=0.56+k*0.17, w0=0.34-k*0.075; b.tube([d[0]*r0,d[1]*r0,0],[d[0]*(r0+0.18),d[1]*(r0+0.18),0],w0,w0-0.07,8,k%2?[255,246,226]:c,{line:0.6}); } for(k=0;k<4;k++)b.leaf([d[0]*1.18,d[1]*1.18,0],[d[0]+0.35*Math.cos(k*1.57),d[1]-0.25,0.5*Math.sin(k*1.57)],0.36,0.05,C[(i+k)%5],{seg:3}); } } }
};
SHAPE.banana={ gl:0.45, bent:true };
var BAN={ c:[0.0,1.15], R:1.28, a0:-2.42, a1:-0.62 };   /* the spine: an arc, its middle at the origin */
function banSpine(t){ var a=BAN.a0+(BAN.a1-BAN.a0)*t; return [BAN.c[0]+BAN.R*Math.cos(a), BAN.c[1]+BAN.R*Math.sin(a), a]; }
function banW(t){ var e=Math.min(t,1-t); return 0.40*Math.sqrt(clamp(1-Math.pow(1-clamp(e/0.42,0,1),2.4),0,1))+0.075; }
function banD(x,y,z){ var a=Math.atan2(y-BAN.c[1],x-BAN.c[0]); if(a>1.6)a-=P2; var t=clamp((a-BAN.a0)/(BAN.a1-BAN.a0),0,1), s=banSpine(t); return Math.sqrt((x-s[0])*(x-s[0])+(y-s[1])*(y-s[1])+z*z)-banW(t); }
var eul=new T.Euler(), FG={};
function cellUV(n,u,v){ var i=ORDER.indexOf(n), c=i%4, r=(i/4)|0; return [(c+0.004+u*0.992)/4, 1-(r+0.006+v*0.988)/5]; }
function matOf(S){ return new T.Matrix4().makeRotationFromEuler(eul.set(S.tilt[0],S.tilt[1],S.tilt[2])); }
function buildFruit(n){
  if(FG[n])return FG[n];
  var S=SHAPE[n]||SHAPE.apple, pos=[], nor=[], uv=[], col=[], ix=[], i, j, NU=S.n||44, NV=S.bent?34:26, M=S.bent?new T.Matrix4():matOf(S), Mi=M.clone().invert(), oy=S.off||0;
  function rad(d){ var t=Math.acos(clamp(d.y,-1,1)), a=Math.atan2(d.x,d.z); return S.r(d.x,d.y,d.z,a,t); }
  var tmp=V3(0,0,0);
  if(!S.bent){
    for(j=0;j<=NV;j++)for(i=0;i<=NU;i++){ var th=j/NV*Math.PI, a=i/NU*P2, s=Math.sin(th); tmp.set(s*Math.sin(a),Math.cos(th),s*Math.cos(a)); var r=rad(tmp); var p=V3(tmp.x*r*S.S[0],tmp.y*r*S.S[1]+oy,tmp.z*r*S.S[2]).applyMatrix4(M); pos.push(p.x,p.y,p.z); var q=cellUV(n,i/NU,j/NV); uv.push(q[0],q[1]); col.push(S.gl,1,0,0); }
  } else {
    for(j=0;j<=NV;j++)for(i=0;i<=NU;i++){ var t=j/NV, sp=banSpine(t), w=banW(t)*(1+0.05*Math.cos(i/NU*P2*5)), an=i/NU*P2, cx=Math.cos(sp[2]), cy=Math.sin(sp[2]); var e=(j===0||j===NV)?0:1; pos.push(sp[0]+cx*Math.cos(an)*w*e, sp[1]+cy*Math.cos(an)*w*e, Math.sin(an)*w*e); q=cellUV(n,i/NU,t); uv.push(q[0],q[1]); col.push(S.gl,1,0,0); }
  }
  for(j=0;j<NV;j++)for(i=0;i<NU;i++){ var a0=j*(NU+1)+i,b0=a0+1,c0=a0+NU+2,d0=a0+NU+1; if(S.bent)ix.push(a0,b0,c0,a0,c0,d0); else { if(j>0)ix.push(a0,c0,b0); if(j<NV-1)ix.push(a0,d0,c0); } }
  /* smooth normals, welded over the seam and the poles */
  var g0=new T.BufferGeometry(); g0.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g0.setIndex(ix); g0.computeVertexNormals(); nor=Array.prototype.slice.call(g0.attributes.normal.array);
  for(j=0;j<=NV;j++){ var x0=j*(NU+1)*3, x1=(j*(NU+1)+NU)*3, nx=[0,0,0]; if(j===0||j===NV){ for(i=0;i<=NU;i++)for(q=0;q<3;q++)nx[q]+=nor[(j*(NU+1)+i)*3+q]; var l=Math.sqrt(nx[0]*nx[0]+nx[1]*nx[1]+nx[2]*nx[2])||1; for(i=0;i<=NU;i++)for(q=0;q<3;q++)nor[(j*(NU+1)+i)*3+q]=nx[q]/l; } else for(q=0;q<3;q++){ var m2=(nor[x0+q]+nor[x1+q])/2; nor[x0+q]=nor[x1+q]=m2; } }
  if(S.bent){ /* the grid runs the other way round here: keep the outside out */ var c1=V3(pos[(NU+1)*10*3]-banSpine(10/NV)[0],pos[(NU+1)*10*3+1]-banSpine(10/NV)[1],pos[(NU+1)*10*3+2]); if(c1.x*nor[(NU+1)*10*3]+c1.y*nor[(NU+1)*10*3+1]+c1.z*nor[(NU+1)*10*3+2]<0){ for(i=0;i<nor.length;i++)nor[i]=-nor[i]; for(i=0;i<ix.length;i+=3){ var sw=ix[i+1]; ix[i+1]=ix[i+2]; ix[i+2]=sw; } } }
  if(S.x){ var B=new K.B(); S.x(B); var N0=pos.length/3; for(i=0;i<B.p.length;i+=3){ p=V3(B.p[i]*1,B.p[i+1]+oy,B.p[i+2]).applyMatrix4(M); pos.push(p.x,p.y,p.z); p=V3(B.n[i],B.n[i+1],B.n[i+2]).normalize().applyMatrix4(M); nor.push(p.x,p.y,p.z); uv.push(0,0); col.push(B.c[i],B.c[i+1],B.c[i+2],1); } for(i=0;i<B.i.length;i++)ix.push(B.i[i]+N0); }
  var hull=nor.slice(); if(S.x){ var W={}, key=[]; for(i=N0;i<pos.length/3;i++){ var kk=pos[i*3].toFixed(3)+','+pos[i*3+1].toFixed(3)+','+pos[i*3+2].toFixed(3); key[i]=kk; var w0=W[kk]||(W[kk]=[0,0,0]); w0[0]+=nor[i*3]; w0[1]+=nor[i*3+1]; w0[2]+=nor[i*3+2]; } for(i=N0;i<pos.length/3;i++){ w0=W[key[i]]; l=Math.sqrt(w0[0]*w0[0]+w0[1]*w0[1]+w0[2]*w0[2]); if(l>1e-3)for(q=0;q<3;q++)hull[i*3+q]=w0[q]/l; } }
  var g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new T.Float32BufferAttribute(nor,3)); g.setAttribute('hull',new T.Float32BufferAttribute(hull,3)); g.setAttribute('uv',new T.Float32BufferAttribute(uv,2)); g.setAttribute('col',new T.Float32BufferAttribute(col,4)); g.setIndex(ix); g.computeBoundingSphere(); g.userData.keep=true;
  /* how far the skin is from the middle in a direction (the cut face needs it) */
  var d=V3(0,0,0); function reach(x,y,z){ if(S.bent){ var t0=0.02, k; for(k=0;k<40;k++){ var h=banD(x*t0,y*t0,z*t0); if(h>-0.006)break; t0+=Math.max(0.012,-h*0.9); } return t0; }
    d.set(x,y,z).applyMatrix4(Mi); if(oy){ var lo=0, hi=1.6, m, dd=V3(0,0,0); for(k=0;k<14;k++){ m=(lo+hi)/2; dd.set(d.x*m/S.S[0],(d.y*m-oy)/S.S[1],d.z*m/S.S[2]); var L=dd.length(); dd.multiplyScalar(1/(L||1)); if(L<rad(dd))lo=m; else hi=m; } return lo; }
    d.set(d.x/S.S[0],d.y/S.S[1],d.z/S.S[2]); var L2=d.length(); d.multiplyScalar(1/L2); return rad(d)/L2; }
  return (FG[n]={ g:g, reach:reach, i:ORDER.indexOf(n) });
}
var VS=['in vec4 col; out vec3 vP; out vec3 vN; out vec2 vU; out vec4 vC;',
'#ifdef CUT','out vec3 vL; flat out vec3 vCL;','#endif',
'uniform float uSq; void main(){ vec3 q=position; vec4 p=modelMatrix*vec4(q,1.); vP=p.xyz; vN=normalize(mat3(modelMatrix)*normal); vU=uv; vC=col;',
'#ifdef CUT','vL=position; vCL=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;','#endif',
'gl_Position=projectionMatrix*viewMatrix*p; }'].join('\n');
var FS=K.LIGHT+K.GLOSS+K.RIM+[
'in vec3 vP; in vec3 vN; in vec2 vU; in vec4 vC; out vec4 o; uniform sampler2D uSkin; uniform float uGlow;',
'#ifdef CUT','in vec3 vL; flat in vec3 vCL; uniform vec3 uCN; uniform float uR[48]; uniform float uCell; uniform sampler2D uIn; uniform mat4 modelMatrix,projectionMatrix;',
'#ifdef BOX','uniform vec4 uBx; uniform vec3 uHf;','#endif','#endif',
'void main(){ vec3 n=normalize(vN);',
'#ifdef CUT',
' float side=dot(uCN,vL); if(side<0.) discard; gl_FragDepth=gl_FragCoord.z;',
' if(!gl_FrontFacing){ vec3 dir=vL-vCL; float t=-dot(uCN,vCL)/dot(uCN,dir); if(t<0.||t>1.0005) discard; /* the cut is not between the eye and this wall */ vec3 q=vCL+dir*t; vec3 e1=normalize(vec3(-uCN.y,uCN.x,0.)); float a=dot(q,e1), b=q.z; vec3 wq=(modelMatrix*vec4(q,1.)).xyz; vec4 cp=projectionMatrix*viewMatrix*vec4(wq,1.); gl_FragDepth=cp.z/cp.w*.5+.5;',
'  vec3 cn=normalize(mat3(modelMatrix)*(-uCN)); vec3 c;',
'#ifdef BOX',
'  vec2 bu=vec2(a/uBx.y,b/uBx.x)+.5; c=texture(uIn,bu).rgb; vec3 be=abs(q)-uHf; if(max(be.x,max(be.y,be.z))>.012) discard; ',
'#else',
'  float ph=(atan(b,a)/6.28318+1.)*48.; int i0=int(floor(ph))%48; float R=mix(uR[i0],uR[(i0+1)%48],fract(ph)); float len=length(vec2(a,b)); float tt=len/R; vec2 iu=vec2(a,b)/max(len,1e-4)*min(tt,1.)/1.03*.5+.5; vec2 cell=vec2(mod(uCell,5.),floor(uCell/5.)); c=texture(uIn,vec2((cell.x+iu.x)/5.,1.-(cell.y+1.-iu.y)/4.)).rgb;',
'  if(tt>1.10){ gl_FragDepth=gl_FragCoord.z; if(vC.a<.5) c=texture(uSkin,vU).rgb*.8; else c=vC.rgb/255.*.82; }',
'#endif',
'  float vis=sunVis(wq,cn); vec3 l=toon(c,cn,wq,1.,vis); l=mix(l,c*1.05,.80); vec3 V=normalize(cameraPosition-wq); float s=dot(reflect(-V,cn),normalize(vec3(-.35,.75,.55)));',
'  l+=vec3(.15,.14,.11)*smoothstep(.975,.982,s+.012*sin(a*9.+b*4.)); l=mix(l,vec3(1.,.98,.90),uGlow); o=vec4(haze(l,wq),1.); return; }',
'#endif',
' vec3 alb; float gk; if(vC.a<.5){ alb=texture(uSkin,vU).rgb; gk=vC.r; } else { alb=vC.rgb/255.; gk=.3; }',
' float vis=mix(.42,1.,sunVis(vP,n)); vec3 c=toon(alb,n,vP,1.,vis); c=mix(c,alb,.10); if(gk>.05) c=gloss(c,n,vP,gk,vis); c=rim(c,alb,n,vP,.9,vis); c=mix(c,alb*1.12+.06,uGlow); o=vec4(haze(c,vP),1.); }'].join('\n').replace('uniform mat4 modelMatrix,projectionMatrix;','uniform mat4 modelMatrix; uniform mat4 projectionMatrix;');
/* the outline of a cut piece stops at the cut */
var CIV='in vec3 hull; out vec3 vP; out vec3 vL; uniform vec2 uRes; uniform float uInk; void main(){ mat4 M=modelMatrix; vec4 p=M*vec4(position,1.); vec4 q=projectionMatrix*viewMatrix*p; vec3 h=normalize(mat3(M)*hull); vec4 e=projectionMatrix*viewMatrix*vec4(p.xyz+h*.05,1.); vec2 d=(e.xy/e.w-q.xy/q.w)*uRes; float l=length(d); d=l>1e-5?d/l:vec2(0.); float px=clamp(uInk*uRes.y*.050/q.w,.6,uRes.y*.0055)*1.15; q.xy+=d*px*2./uRes*q.w; q.z+=.0004*q.w; vP=p.xyz; vL=position; gl_Position=q; }';
var CIF=K.LIGHT+'in vec3 vP; in vec3 vL; out vec4 o; uniform vec3 uInkC,uCN; void main(){ if(dot(uCN,vL)<-1e-4) discard; o=vec4(haze(uInkC,vP),1.); }';
var M={};
function tex(src,cb){ var t=new T.Texture(), im=new Image(); im.onload=function(){ t.image=im; t.needsUpdate=true; cb&&cb(t); }; im.onerror=function(){ LK.bad=true; }; im.src=src; t.anisotropy=4; return t; }
function noRay(){}

LK.init=function(renderer, scene, base, opt){
  if(!K.init(renderer,scene,opt))return false; LK.base=base; var left=3; function got(){ if(--left===0){ LK.ok=true; LK.on=true; try{ renderer.initTexture(M.skin); renderer.initTexture(M.inn); }catch(e){} var q=LK.wait||[]; LK.wait=[]; q.forEach(function(f){ f(); }); } }
  M.skin=tex(base+'fruit-skin.webp'+(opt&&opt.q||''),got); M.inn=tex(base+'fruit-in.webp'+(opt&&opt.q||''),got);
  fetch(base+'props.json'+(opt&&opt.q||'')).then(function(r){ return r.json(); }).then(function(j){ K.load(j); got(); }).catch(function(){ LK.bad=true; });
  var u={uSkin:{value:M.skin},uGlow:{value:0}}; M.whole=K.mat({vs:VS,fs:FS,u:u}); M.gold=K.mat({vs:VS,fs:FS,u:{uSkin:{value:M.skin},uGlow:{value:0.35}}});
  M.cut=K.mat({vs:VS,fs:FS,def:{CUT:1},side:T.DoubleSide,u:{uSkin:{value:M.skin},uIn:{value:M.inn},uGlow:{value:0},uCN:{value:V3(1,0,0)},uR:{value:new Float32Array(48)},uCell:{value:0}}});
  M.box=K.mat({vs:VS,fs:FS,def:{CUT:1,BOX:1},side:T.DoubleSide,u:{uSkin:{value:null},uIn:{value:null},uGlow:{value:0},uCN:{value:V3(1,0,0)},uBx:{value:new T.Vector4(4,4,0,0)},uHf:{value:V3(2,1,2)}}});
  M.fInk=K.mat({vs:CIV,fs:CIF,side:T.BackSide,u:{uCN:{value:V3(0,0,0)}}}); M.cutInk=K.mat({vs:CIV,fs:CIF,side:T.BackSide,u:{uCN:{value:V3(1,0,0)}}});
  return true; };
LK.ready=function(f){ if(LK.ok)f(); else (LK.wait=LK.wait||[]).push(f); };
/* build the shapes on the menu, a few a frame, so no cut or level start ever waits for one */
LK.warm=function(){ var L=ORDER.slice(0,19); (function next(){ var n=L.shift(); if(!n)return; try{ buildFruit(n); }catch(e){} setTimeout(next,12); })(); };

LK.fruit=function(f){ var F=buildFruit(SHAPE[f.n]?f.n:'apple'); var m=new T.Mesh(F.g,f.n==='goldfruit'?M.gold:M.whole); m.scale.setScalar(f.r*1.03); var h=new T.Mesh(F.g,M.fInk); h.raycast=noRay; m.add(h); K.cast(m); m.userData.fr=f.n; var g=new T.Group(); g.add(m); g.userData.body=m; g.userData.ph=Math.random()*6.28; return g; };

/* ================================================================ the cut
   bx,by: the way the blade points (world, z 0). The cut plane holds that direction and the depth axis. */
var RT=new Float32Array(48);
var lane=0;
LK.halves=function(it, bx, by, kvx, kvy, push){ lane=(lane+1)%3;
  var f=it.f, n=SHAPE[f.n]?f.n:'apple', F=buildFruit(n), S=SHAPE[n], rz=0, o=it.mesh; while(o&&o.isObject3D){ rz+=o.rotation?o.rotation.z:0; o=o.parent; }
  var l=Math.sqrt(bx*bx+by*by)||1; bx/=l; by/=l;
  if(S.bent){ var wa=Math.atan2(by,bx); var off=wa-(rz+1.57); off-=Math.round(off/Math.PI)*Math.PI; off=clamp(off,-0.75,0.75); wa=rz+1.57+off; bx=Math.cos(wa); by=Math.sin(wa); }
  var nx=-by, ny=bx; if(nx<0||(Math.abs(nx)<0.05&&ny<0)){ nx=-nx; ny=-ny; }          /* always the right hand piece first */
  var c=Math.cos(-rz), s=Math.sin(-rz), lx=nx*c-ny*s, ly=nx*s+ny*c, R=new Float32Array(48), i;
  var e1x=-ly, e1y=lx; for(i=0;i<48;i++){ var a=i/48*P2, ca=Math.cos(a), sa=Math.sin(a); R[i]=F.reach(e1x*ca,e1y*ca,sa); }
  for(var sd=1;sd>=-1;sd-=2)piece(F.g,F.i,f.r*1.03,it.x,it.y,rz,lx*sd,ly*sd,nx*sd,ny*sd,sd,R,M.cut,null,kvx,kvy,push,f.r);
};
/* a crate or slab cut the same way */
LK.boxHalves=function(w,h,d,x,y,mapOut,mapIn,bx,by,kvx,kvy,push){ var g=LK.slabGeo(w,h,d); var l=Math.sqrt(bx*bx+by*by)||1; bx/=l; by/=l; if(Math.abs(by)<0.35){ by=by<0?-0.35:0.35; bx=(bx<0?-1:1)*Math.sqrt(1-by*by); } var nx=-by, ny=bx; if(nx<0){ nx=-nx; ny=-ny; }
  for(var sd=1;sd>=-1;sd-=2)piece(g,0,1,x,y,0,nx*sd,ny*sd,nx*sd,ny*sd,sd,null,M.box,{o:mapOut,i:mapIn,w:w,h:h,d:d,s:d*1.04,l:Math.max(1.3,Math.min(w/Math.max(0.01,Math.abs(ny)),h/Math.max(0.01,Math.abs(nx))))*1.04},kvx,kvy,push,Math.max(w,h)*0.5); };
var BXG={};
function boxGeo(w,h,d){ var k=w.toFixed(2)+'_'+h.toFixed(2)+'_'+d.toFixed(2); if(BXG[k])return BXG[k]; var g=K.rbox(w,h,d,0.12), P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv, i, c=new Float32Array(P.count*4); for(i=0;i<P.count;i++){ var x=P.getX(i),y=P.getY(i),z=P.getZ(i); if(Math.abs(N.getZ(i))>0.6)U.setXY(i,0.5+x/h,0.5+y/h); else if(Math.abs(N.getY(i))>0.6)U.setXY(i,0.5+x/h,0.5+z/h); else U.setXY(i,0.5+z/h,0.5+y/h); c[i*4]=0.05; } g.setAttribute('col',new T.BufferAttribute(c,4)); g.setAttribute('hull',N); g.userData.keep=true; return (BXG[k]=g); }
LK.boxGeo=boxGeo;
/* the same block with one picture across each whole face */
LK.slabGeo=function(w,h,d){ var k='s'+w+'_'+h+'_'+d; if(BXG[k])return BXG[k]; var g=boxGeo(w,h,d).clone(), P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv, i; for(i=0;i<P.count;i++){ var x=P.getX(i)/w+0.5,y=P.getY(i)/h+0.5,z=P.getZ(i)/d+0.5; if(Math.abs(N.getZ(i))>0.6)U.setXY(i,x,y*0.5); else if(Math.abs(N.getY(i))>0.6)U.setXY(i,x,0.505+z*0.49); else U.setXY(i,z,y*0.5); } g.setAttribute('hull',N); g.userData.keep=true; return (BXG[k]=g); };
/* the stacks' blocks, drawn flat: base tone, lit top edge, shaded foot, a few ink lines; and a plain bold picture inside.
   [side tone, light, dark, chip colour (0..1)] */
var SLAB={ mossy_canyon:['#b9774a','#dfa36a','#8a4f38',[.96,.72,.42]], orchard_loft:['#d28a4c','#f0b878','#9c5a36',[.98,.78,.48]], clockwork_well:['#2f8f8a','#59bdb0','#1f5f66',[.95,.74,.36]], deep_tide:['#c9b07a','#eed9a4','#927a5a',[.98,.70,.66]], ember_kiln:['#c9553a','#ee8658','#8f3432',[.98,.74,.36]], frost_chasm:['#7db8ea','#c4e6ff','#4d82c4',[.86,.95,1]], glowcave:['#7a5a86','#a886b0','#523a68',[.55,.95,.72]], lantern_night:['#d79a5e','#f6c88c','#a0623e',[.98,.80,.52]] };
var SLT={}, INKC='#3a1f36';
LK.slabTex=function(id){ if(SLT[id])return SLT[id]; var S=SLAB[id]||SLAB.mossy_canyon, c=document.createElement('canvas'), g=c.getContext('2d'), i, W=768, H=256; c.width=W; c.height=H*2;
  function box(x,y,w,h,f){ g.fillStyle=f; g.fillRect(x,y,w,h); } function ln(p,w,col){ g.strokeStyle=col||INKC; g.lineWidth=w; g.lineCap=g.lineJoin='round'; g.beginPath(); g.moveTo(p[0],p[1]); for(var k=2;k<p.length;k+=2)g.lineTo(p[k],p[k+1]); g.stroke(); } function disc(x,y,R,f,s){ g.beginPath(); g.arc(x,y,R,0,6.3); g.fillStyle=f; g.fill(); if(s){ g.strokeStyle=INKC; g.lineWidth=s; g.stroke(); } } function poly(p,f,s){ g.beginPath(); g.moveTo(p[0],p[1]); for(var k=2;k<p.length;k+=2)g.lineTo(p[k],p[k+1]); g.closePath(); g.fillStyle=f; g.fill(); if(s){ g.strokeStyle=INKC; g.lineWidth=s; g.lineJoin='round'; g.stroke(); } }
  /* the top face, on the upper half of the sheet */
  var TOP={ mossy_canyon:['#86bf3e','#a6d654','#5f9a34'], frost_chasm:['#dff2ff','#ffffff','#a8d0f0'], ember_kiln:['#e0744a','#f79a66','#a8463a'], deep_tide:['#dcc58c','#f4e2ae','#a88c64'], glowcave:['#8f6a9c','#b592bd','#65497c'], lantern_night:['#ecb87a','#ffdba4','#c08650'], orchard_loft:['#e0a062','#f6c48a','#b8743e'], clockwork_well:['#e6ab44','#ffd070','#a8762e'] }[id]||[S[1],S[1],S[2]], rr=rnd(id.length*77+5), q0;
  box(0,0,W,H,TOP[0]);
  if(id==='orchard_loft'||id==='clockwork_well'){ for(i=1;i<4;i++)ln([0,i*H/4,W,i*H/4],6,TOP[2]); for(i=0;i<9;i++){ q0=[40+rr()*(W-160),(((i%4)+0.35+rr()*0.3)*H/4)]; ln([q0[0],q0[1],q0[0]+50+rr()*60,q0[1]],7,TOP[1]); } }
  else for(i=0;i<26;i++){ q0=[30+rr()*(W-60),24+rr()*(H-48),10+rr()*20]; if(id==='mossy_canyon'){ [-0.6,0,0.6].forEach(function(k){ poly([q0[0]-6+k*14,q0[1],q0[0]+k*26,q0[1]-q0[2]*1.3,q0[0]+6+k*14,q0[1]],i%3?TOP[1]:TOP[2],0); }); if(i%7===0)disc(q0[0]+30,q0[1]-8,7,i%2?'#ffe27a':'#ff9ec0',0); } else { g.fillStyle=i%2?TOP[1]:TOP[2]; g.beginPath(); g.ellipse(q0[0],q0[1],q0[2]*1.7,q0[2]*0.8,0.2,0,6.3); g.fill(); } }
  g.strokeStyle=INKC; g.lineWidth=9; g.strokeRect(0,0,W,H);
  g.save(); g.translate(0,H);
  box(0,0,W,H,S[0]); box(0,0,W,58,S[1]); box(0,H-54,W,54,S[2]);
  if(id==='orchard_loft'){ [88,170].forEach(function(y){ ln([0,y,W,y],7); }); [0,W-74].forEach(function(x){ box(x,0,74,H,S[1]); box(x,H-54,74,54,S[0]); ln([x?x:74,0,x?x:74,H],7); disc(x+37,46,9,INKC); disc(x+37,H-46,9,INKC); }); }
  else if(id==='ember_kiln'){ ln([0,128,W,128],9,'#6f2a30'); [190,480].forEach(function(x){ ln([x,0,x,128],9,'#6f2a30'); }); [80,335,620].forEach(function(x){ ln([x,128,x,H],9,'#6f2a30'); }); }
  else if(id==='clockwork_well'){ box(0,0,W,30,'#f0b84a'); box(0,H-30,W,30,'#b97a34'); box(0,0,40,H,'#f0b84a'); box(W-40,0,40,H,'#d6943c'); g.strokeStyle=INKC; g.lineWidth=7; g.strokeRect(40,30,W-80,H-60); [150,W/2,W-150].forEach(function(x){ disc(x,H/2,58,'#f0b84a',7); disc(x,H/2,34,S[2],6); }); }
  else if(id==='deep_tide'){ ln([0,140,190,118,400,150,W,124],7,'#7a6448'); ln([250,125,280,H],7,'#7a6448'); ln([540,140,520,0],7,'#7a6448'); disc(120,70,26,'#f58a86',6); disc(640,196,32,'#f58a86',6); disc(420,196,20,'#fff0cf',6); }
  else if(id==='frost_chasm'){ [[90,190,190,40],[230,220,330,60],[560,210,680,40]].forEach(function(q){ ln(q,16,'#eefaff'); }); ln([400,60,440,130,410,H-60],6,'#4d82c4'); }
  else if(id==='glowcave'){ [[120,90,44],[300,170,38],[470,84,34],[640,160,46]].forEach(function(q){ disc(q[0],q[1],q[2],S[1],6); }); [[214,70],[396,110],[560,190]].forEach(function(q){ poly([q[0],q[1]-26,q[0]+18,q[1],q[0],q[1]+26,q[0]-18,q[1]],'#62f0b0',6); }); }
  else if(id==='lantern_night'){ poly([0,0,220,0,110,120],S[1],0); poly([W,H,W-240,H,W-120,120],S[2],0); ln([0,0,110,120,220,0],6,'#a0623e'); ln([110,120,384,H,650,120,W,H],6,'#a0623e'); ln([220,0,650,120,W,0],6,'#a0623e'); }
  else { [[0,96,170,84,330,104,520,86,W,98],[0,150,210,162,420,144,W,156]].forEach(function(q){ ln(q,8,'#7a4334'); }); ln([120,196,300,204],7,'#6b3a32'); ln([470,196,610,190],7,'#6b3a32'); g.fillStyle='#86bf3e'; g.beginPath(); g.moveTo(0,0); g.lineTo(W,0); g.lineTo(W,26); for(i=11;i>=0;i--)g.quadraticCurveTo((i+0.5)*W/12,26+(i%3===1?46:i%3?20:32),i*W/12,26); g.closePath(); g.fill(); g.strokeStyle=INKC; g.lineWidth=6; g.stroke(); }
  g.strokeStyle=INKC; g.lineWidth=9; g.strokeRect(0,0,W,H); g.restore();
  var c2=document.createElement('canvas'), N=256; c2.width=c2.height=N; g=c2.getContext('2d');
  function spiral(a,b2,turns,w,arms){ box(0,0,N,N,a); for(var m=0;m<(arms||1);m++){ g.strokeStyle=b2; g.lineWidth=w; g.lineCap='round'; g.beginPath(); for(var q=0;q<=90;q++){ var u=q/90, th=u*turns*6.283+m*6.283/(arms||1), R=u*178; g.lineTo(N/2+Math.cos(th)*R,N/2+Math.sin(th)*R); } g.stroke(); } }
  if(id==='orchard_loft'){ box(0,0,N,N,'#e0355a'); for(i=0;i<7;i++){ g.save(); g.translate(N/2,N/2); g.rotate(i/7*6.283); g.beginPath(); g.arc(70,0,52,-0.5,2.5); g.quadraticCurveTo(66,14,116,-26); g.closePath(); g.fillStyle='#fff0c4'; g.fill(); g.strokeStyle='#a81f45'; g.lineWidth=5; g.stroke(); g.restore(); } }
  else if(id==='ember_kiln')spiral('#ffd277','#c96a2c',3,20); else if(id==='clockwork_well')spiral('#fff0c8','#3fd0a0',3,24); else if(id==='deep_tide')spiral('#ffd2c4','#f5707c',2.6,16); else if(id==='lantern_night')spiral('#ffdb98','#e0457c',0.45,34,6);
  else if(id==='frost_chasm'){ box(0,0,N,N,'#8a7ae0'); [118,92].forEach(function(R,k){ var p=[]; for(i=0;i<12;i++){ var th=i/12*6.283, q=i%2?R*0.62:R; p.push(N/2+Math.cos(th)*q,N/2+Math.sin(th)*q); } poly(p,k?'#ffb98a':'#c8e8ff',0); }); }
  else if(id==='glowcave'){ box(0,0,N,N,'#4a2f66'); disc(N/2,N/2,120,'#ff7ab8'); disc(N/2,N/2,96,'#ffd0e4'); disc(N/2,N/2,80,'#2fd69a'); [[96,100],[150,92],[126,148],[172,150],[84,156]].forEach(function(q){ poly([q[0],q[1]-24,q[0]+16,q[1],q[0],q[1]+24,q[0]-16,q[1]],'#8affd0',0); }); }
  else { box(0,0,N,N,'#ffe2ae'); [[120,'#ffc98a'],[92,'#ffe9c0'],[64,'#ff9d6e'],[38,'#ffd9a8'],[16,'#f2744e']].forEach(function(q){ disc(N/2,N/2,q[0],q[1]); }); }
  function tex(cv,rep){ var x=new T.CanvasTexture(cv); x.anisotropy=4; x.userData={ok:true}; return x; }
  return (SLT[id]={side:tex(c),inside:tex(c2),chip:S[3]}); };
var _q=new T.Quaternion(), _q2=new T.Quaternion(), _a=V3(0,0,0), Z=V3(0,0,1);
function piece(geo,cell,sc,x,y,rz,lx,ly,nx,ny,sd,R,mat,box,kvx,kvy,push,rr){
  var m=new T.Mesh(geo,mat), ink=new T.Mesh(geo,M.cutInk), cn=V3(lx,ly,0); m.scale.setScalar(sc); m.position.set(x,y,0); m.rotation.z=rz; m.raycast=ink.raycast=noRay; m.add(ink); K.cast(m); m.frustumCulled=false;
  m.onBeforeRender=function(r,sn,cm,g,mt){ if(mt!==mat)return; var u=mat.uniforms; u.uCN.value.copy(cn); u.uGlow.value=m.userData.fl||0; if(box){ u.uSkin.value=box.o; u.uIn.value=box.i; u.uBx.value.x=box.s; u.uHf.value.set(box.w/2,box.h/2,box.d/2); u.uBx.value.y=Math.max(box.l,box.s*0.62); } else { u.uR.value=R; u.uCell.value=cell; } mat.uniformsNeedUpdate=true; };
  ink.onBeforeRender=function(r,sn,cm,g,mt){ if(mt!==M.cutInk)return; M.cutInk.uniforms.uCN.value.copy(cn); M.cutInk.uniformsNeedUpdate=true; };
  /* the piece slides off along the cut, rolls its wet face to the camera, then tumbles */
  var big=clamp(rr/1.5,0.7,1.5), sp=(8.6+Math.random()*1.8)*(1.15-0.15*big)*(box?1.35:1), flat=1-Math.abs(nx);
  push({ mesh:m, vx:nx*sp+sd*flat*(box?6.4:4.6)+kvx*0.30, vy:ny*sp*0.75+7.2+Math.random()*1.8+Math.max(-2,kvy*0.10), vr:-(nx+sd*flat*0.8)*(2.2+Math.random()*1.8), life:1.55, lk:{ box:!!box, t:0, hold:0.030, rz:rz, spin:0, ax:V3(-ny*sd*sd,nx,0), turn:0, nx:nx, ny:ny, sc:sc, rr:rr, z:box?0:-lane*1.1, vz:box?1.6:0.9-lane*1.6+(sd>0?0.8:0), hits:0, lean:0.62+Math.random()*0.35 } });
}
/* one drawn frame of a piece. floor: the ground's top, or null in a shaft */
LK.step=function(ch,dt,floor){ var k=ch.lk, m=ch.mesh; k.t+=dt; ch.life-=dt;
  m.userData.fl=k.t<0.075?0.55*(1-k.t/0.075)+0.2:0; if(k.t<0.16){ var kk=dt*13*(1-k.t/0.16); m.position.x+=k.nx*kk*(m.userData.sd||1); m.position.y+=k.ny*kk; } if(k.t<k.hold){ var u=k.t/k.hold; m.position.x+=k.nx*dt*9; m.position.y+=k.ny*dt*9; m.scale.setScalar(k.sc*(1+0.07*Math.sin(u*3.14))); return; }
  var t=k.t-k.hold; ch.vy-=36*dt; m.position.x+=ch.vx*dt; m.position.y+=ch.vy*dt; k.z+=k.vz*dt; m.position.z=k.z; k.spin+=ch.vr*dt;
  if(floor!=null&&ch.vy<0&&m.position.y<floor+k.rr*0.96){ m.position.y=floor+k.rr*0.96; if(k.hits++<2){ ch.vy=-ch.vy*0.36; k.sq=1; } else ch.vy=0; ch.vx*=0.62; k.vz*=0.5; ch.vr*=0.6; }
  var e=1-Math.exp(-t*9); k.turn=e*(Math.PI*0.5-k.lean*0.55);
  /* the axis that swings the cut face (-n) round to +z is n x z... in the plane, square to n */
  _a.set(-k.ny,k.nx,0); _q.setFromAxisAngle(_a,k.turn); _q2.setFromAxisAngle(Z,k.spin); m.quaternion.copy(_q2).multiply(_q).multiply(_q2.setFromAxisAngle(Z,k.rz));   /* stand, open toward you, then tumble flat on: the wet side stays in view */
  var sc=k.sc; if(k.sq>0){ k.sq-=dt*7; sc*=1; m.scale.set(k.sc*(1+0.10*Math.max(0,k.sq)),k.sc*(1-0.14*Math.max(0,k.sq)),k.sc); } else m.scale.setScalar(sc);
  if(ch.life<0.22)m.scale.setScalar(sc*Math.max(0.01,ch.life/0.22)); };

/* juice: a slash of light, a splat behind, a fan of drops thrown the way the blade went */
LK.slash=function(tx,ty,x,y,r,dx,dy,life){ var L=Math.sqrt((x-tx)*(x-tx)+(y-ty)*(y-ty))+r*1.5, h=L/2; K.fx.put({sh:3,x:tx+dx*h,y:ty+dy*h,z:r+0.5,s:h/1.0,a:Math.atan2(dy,dx),st:0,c:[1,0.90,0.62],life:life||0.085}); };
/* tx,ty: the blade's tip; bx,by: from the tip through the fruit. Big drops out both ends of the cut, a splash behind, the
   flesh left clear, a stain on the ground */
LK.juice=function(x,y,r,name,bx,by,vx,vy,few,combo,tx,ty){ var J=JUICE[name]||JUICE.apple, c=K.rgb(J[0]), c2=K.rgb(J[1]), fx=K.fx, i, a=Math.atan2(by,bx), amt=J[2]*(few?0.35:1); combo=combo||0; if(tx==null){ tx=x-bx*(r+1.2); ty=y-by*(r+1.2); }
  LK.slash(tx,ty,x,y,r,bx,by);
  /* the splash itself: one body of liquid (kit shape 1), then drops of three sizes that fall and stain */
  var j, dir, v, sz=r*(2.0+0.45*Math.min(1.5,amt)), a1=a; if(fx.floor!=null&&y-r<fx.floor+1.2)a1=Math.atan2(by*(by<0===bx<0?0.12:0.12),bx);   /* low fruit throws its juice up and along, not into the ground */
  fx.put({sh:1,x:x,y:y,z:r*0.85,s:sz,a:a1,c:c,life:0.34,g:6,vx:vx*0.12,vy:1.5,seed:Math.random()});
  for(j=0;j<(few?1:Math.round(4+4*amt));j++){ dir=a+(j%3===2?Math.PI:0); dir+=(Math.cos(dir)>=0?1:-1)*(Math.random()*1.5-0.1); v=11+Math.random()*9; fx.put({sh:0,x:x+Math.cos(dir)*r*0.8,y:y+Math.sin(dir)*r*0.8,z:r*0.9,s:0.11+Math.random()*Math.random()*0.26+r*0.03,seed:j%2?0.9:0.4,vx:Math.cos(dir)*v+vx*0.3,vy:Math.sin(dir)*v+7,vz:Math.random()*3,g:40,drag:0.985,c:j%2?c2:c,life:0.62+Math.random()*0.3,land:true}); }
  /* a round burst behind the fruit, so its outline is wet for a moment */
  if(!few)for(j=0;j<18;j++){ dir=j/18*P2+Math.random()*0.5; v=(9+Math.random()*13)*(0.55+amt*0.35); fx.put({sh:0,x:x+Math.cos(dir)*r*0.66,y:y+Math.sin(dir)*r*0.66,z:-r*0.7,seed:0.3,s:r*(0.10+Math.random()*Math.random()*0.20),vx:Math.cos(dir)*v,vy:Math.sin(dir)*v+3,g:30,drag:0.93,c:c,life:0.22+Math.random()*0.26}); }
  /* loose drops */
  for(j=0;j<(few?2:Math.round(9+8*amt));j++){ dir=a+(j%3?0:Math.PI)+(Math.random()*2-1)*0.9; v=9+Math.random()*11; fx.put({sh:0,x:x+Math.cos(dir)*r*0.6,y:y+Math.sin(dir)*r*0.6,z:r*0.8,seed:-1,s:0.10+Math.random()*0.11,vx:Math.cos(dir)*v+vx*0.3,vy:Math.sin(dir)*v+7,vz:(Math.random()-0.3)*6,g:38,drag:0.985,c:j%2?c2:c,life:0.7+Math.random()*0.35,land:true}); }
  if(fx.floor!=null&&y-r<fx.floor+1.6&&!few)fx.put({sh:9,x:x+bx*0.3,y:fx.floor+0.035,z:0.35,s:r*1.25*Math.min(1.25,0.7+amt*0.4),c:c,life:2.4,wait:0.05,seed:Math.random()});
  if(!few&&(name==='watermelon'||name==='kiwi'||name==='dragonfruit'||name==='pumpkin'||name==='pomegranate')){ var sc=name==='pumpkin'?[1,0.95,0.8]:name==='pomegranate'?[0.92,0.13,0.27]:[0.18,0.10,0.14]; for(i=0;i<6;i++)fx.put({sh:0,x:x,y:y,z:r*0.6,s:0.13,vx:(Math.random()*2-1)*11+vx*0.3,vy:5+Math.random()*9,vz:Math.random()*5,g:36,c:sc,life:0.7+Math.random()*0.3}); }
  if(name==='pinata'||name==='goldfruit'){ var P=[0xff4f8b,0xffd23a,0x28c4b8,0xff8a2a,0x8a5af0,0xffffff]; for(i=0;i<(few?10:34);i++)fx.put({sh:name==='pinata'?6:2,x:x,y:y,z:r*0.5,s:0.16+Math.random()*0.2,vx:(Math.random()*2-1)*15,vy:4+Math.random()*13,vz:(Math.random()-0.3)*8,g:22,drag:0.97,a:Math.random()*6,rv:(Math.random()-0.5)*18,c:name==='pinata'?K.rgb(P[i%6]):[1,0.86,0.36],life:0.8+Math.random()*0.5,fade:true}); }
  if(combo>=5&&!few)for(i=0;i<Math.min(6,2+combo/5);i++)fx.put({sh:2,x:x+(Math.random()*2-1)*r*1.5,y:y+(Math.random()*2-1)*r*1.5,z:r+0.5,s:0.35+Math.random()*0.35,a:Math.random(),c:[1,0.88,0.45],life:0.32+Math.random()*0.2,wait:Math.random()*0.08}); };
/* a crate split open: the slash, a burst in the colour inside, chips that fly along the cut */
LK.crack=function(x,y,w,col,bx,by,vx,vy,few,tx,ty){ var fx=K.fx, c=K.rgb(col), a=Math.atan2(by,bx), i, n=few?2:4;
  LK.slash(tx,ty,x,y,w*0.42,bx,by,0.075);
  for(i=0;i<n;i++){ var sd=i%2?1:-1, dir=a+(sd<0?Math.PI:0)+(Math.random()*2-1)*0.8, v=5+Math.random()*12, wd=i%3!==0; fx.put({sh:6,x:x+(Math.random()-0.5)*w*0.8,y:y+(Math.random()-0.5)*0.8,z:1.6+Math.random()*1.4,s:wd?0.30+Math.random()*0.16:0.22+Math.random()*0.16,st:wd?0.7:0,vx:Math.cos(dir)*v+vx*0.3,vy:Math.sin(dir)*v+5+vy*0.25,vz:Math.random()*7,g:34,drag:0.985,a:Math.random()*6,rv:(Math.random()-0.5)*18,c:wd?(LK.CHIP||[0.96,0.72,0.42]):c,life:0.5+Math.random()*0.35,fade:true}); } };
/* the blade bites the wall: a ring, a flash, splinters thrown back toward you */
LK.splint=function(x,y,col,few){ var c=K.rgb(col==null?0xffd76a:col), fx=K.fx, i; fx.put({sh:4,x:x-0.1,y:y,z:3.4,s:2.6,c:[1,0.95,0.80],life:0.22}); fx.put({sh:2,x:x-0.2,y:y,z:3.6,s:1.9,a:0.3,c:[1,0.93,0.70],life:0.16}); for(i=0;i<(few?5:14);i++)fx.put({sh:6,x:x-0.2,y:y+(Math.random()-0.5),z:1+Math.random()*2.5,s:0.24+Math.random()*0.22,st:i%2?0.9:0.2,vx:-4-Math.random()*13,vy:-2+Math.random()*13,vz:2+Math.random()*8,g:32,drag:0.98,a:Math.random()*6,rv:(Math.random()-0.5)*16,c:i%3===0?[0.98,0.80,0.52]:c,life:0.6+Math.random()*0.4,fade:true}); LK.dust(x-0.6,y,0xffe6bc,few?2:6); };
/* dry things: chips, dust, sparks */
LK.burst=function(x,y,col,n,kind){ var fx=K.fx, c=K.rgb(col), i; for(i=0;i<n;i++){ var star=kind==='spark', v=star?14:10; fx.put({sh:star?2:kind==='leaf'?7:6,x:x+(Math.random()*2-1)*0.7,y:y+(Math.random()*2-1)*0.5,z:0.8+Math.random()*1.6,s:star?0.18+Math.random()*0.25:0.14+Math.random()*0.18,vx:(Math.random()*2-1)*v,vy:3+Math.random()*9,vz:(Math.random()*2-1)*5,g:star?18:34,drag:0.98,a:Math.random()*6,rv:(Math.random()-0.5)*16,c:i%3===2?c.map(function(q){ return Math.min(1,q*1.25+0.08); }):c,life:0.45+Math.random()*0.35,fade:true}); } };
LK.dust=function(x,y,col,n){ var c=K.rgb(col||0xf4dcae); for(var i=0;i<n;i++){ var s=i%2?1:-1; K.fx.put({sh:5,x:x+s*0.5,y:y+0.2,z:Math.random()*2-0.6,s:0.26+Math.random()*0.28,grow:0.9,vx:s*(1.5+Math.random()*3.5),vy:0.8+Math.random()*1.6,vz:(Math.random()-0.3)*2,drag:0.92,a:Math.random()*0.8,c:c,life:0.34+Math.random()*0.2,fade:true}); } };
LK.ring=function(x,y,s,col){ K.fx.put({sh:4,x:x,y:y,z:0.6,s:s,c:K.rgb(col),life:0.34}); };
LK.star=function(x,y,z,s,col){ K.fx.put({sh:2,x:x,y:y,z:z,s:s,a:0.2,c:K.rgb(col||0xfff0c0),life:0.22}); };

/* ================================================================ the knife: each painted knife given a real body
   The silhouette is read off the painting column by column and lofted: a blade with two ground faces, a round grip. */
var KVS='uniform float uFront; out vec3 vP; out vec3 vN; out vec2 vU; out vec3 vL; void main(){ vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; vN=normalize(mat3(modelMatrix)*normal); vU=uv; vL=position; gl_Position=projectionMatrix*viewMatrix*p; if(uFront>.5) gl_Position.z=gl_Position.z*.08-.90*gl_Position.w; }';
var KFS=K.LIGHT+K.GLOSS+['in vec3 vP; in vec3 vN; in vec2 vU; in vec3 vL; out vec4 o; uniform sampler2D uSkin; uniform float uAng,uGrip,uLen; uniform vec3 uTintK;',
'void main(){ vec4 t=texture(uSkin,vU); if(t.a<.35) discard; vec3 alb=t.rgb/max(t.a,.01); vec3 n=normalize(vN); float vis=sunVis(vP,n); vec3 c=toon(alb,n,vP,1.,mix(vis,1.,.5)); float bl=step(vL.x,uGrip); c=mix(c,alb*1.10+.03*bl,mix(.35,.50,bl)); c=mix(c,(c-.5)*1.08+.56,bl*.6); c=mix(c,c*vec3(.72,.70,.86),(1.-step(0.,vN.z))*.0);',
' /* the gleam: two hard bars of light that run down the blade as it turns past the sun */ float ph=fract(uAng/3.14159+.15); float g=vL.x+vL.y*.75-mix(-uLen*1.5,uGrip+2.4,smoothstep(.05,.62,ph)); float w=fwidth(g); float bar=smoothstep(.42+w,.42-w,abs(g))+smoothstep(.12+w,.12-w,abs(g-.85)); c=mix(c,vec3(1.,.995,.96),clamp(bar,0.,1.)*bl*.80);',
' vec3 V=normalize(cameraPosition-vP); float f=1.-max(dot(n,V),0.); float fw=max(fwidth(f),.02); c+=vec3(.42,.34,.20)*smoothstep(-fw,fw,f-.62)*step(.0,n.x*.6+n.y); o=vec4(haze(c,vP),1.); }'].join('\n');
LK.front={value:1};   /* 1: the knife is drawn over whatever stands before it; 0 once it is stuck in something */
LK.knifeMat=function(t){ return K.mat({vs:KVS,fs:KFS,side:T.DoubleSide,u:{uFront:LK.front,uSkin:{value:t},uAng:{value:0},uGrip:{value:1.5},uLen:{value:6},uTintK:{value:V3(1,1,1)}}}); };
var KG={};
LK.knifeGeo=function(key,img,w,h){ var id=key+w.toFixed(2)+h.toFixed(2); if(KG[id])return KG[id];
  var W=img.width,H=img.height,cv=document.createElement('canvas'); cv.width=W; cv.height=H; var g2=cv.getContext('2d',{willReadFrequently:true}); g2.drawImage(img,0,0); var px=g2.getImageData(0,0,W,H).data, N=84, top=[], bot=[], i, j, y;
  for(i=0;i<=N;i++){ var cx=clamp(Math.round(i/N*(W-1)),1,W-2), a=-1, b=-1; for(y=0;y<H;y++)if(px[(y*W+cx)*4+3]>110){ if(a<0)a=y; b=y; } if(a<0){ a=b=(i?((top[i-1]+bot[i-1])/2):H/2); } top.push(a); bot.push(b); }
  for(i=1;i<N;i++){ if(bot[i]-top[i]<1&&i>2&&i<N-2){ top[i]=(top[i-1]+top[i+1])/2; bot[i]=(bot[i-1]+bot[i+1])/2; } }
  /* the first and last columns close to a point */
  var pos=[],uv=[],ix=[],R=7, grip=0.585; function thick(u){ var bl=0.20, gr=0.50, k=clamp((u-grip+0.02)/0.05,0,1); k=k*k*(3-2*k); var e=clamp((1-u)/0.03,0,1); return (bl+(gr-bl)*k)*(0.55+0.45*Math.sqrt(e))*clamp(u/0.10+0.25,0,1); }
  for(i=0;i<=N;i++){ var u=i/N, X=(u-0.5)*w, yt=(0.5-top[i]/H)*h, yb=(0.5-(bot[i]+1)/H)*h, mid=(yt+yb)/2, hh=(yt-yb)/2*(i===0?0.04:i===1?0.62:i===N?0.55:1), Tk=thick(u), isG=u>grip; for(var side=0;side<2;side++)for(j=0;j<R;j++){ var s=side?(-1+2*j/(R-1)):(1-2*j/(R-1)), z=(isG?Math.sqrt(Math.max(0,1-s*s)):Math.pow(1-Math.pow(Math.abs(s*0.5+0.5-0.30)/(s*0.5+0.5>0.30?0.70:0.30),1.4),1))*Tk*(side?-1:1); if(!isG){ var q=(s+1)/2; /* q 0 at the edge, 1 at the spine */ z=(q<0.34?q/0.34:1-(q-0.34)*0.25)*Tk*(side?-1:1); if(j===0&&!side||j===R-1&&side)z=0.6*Tk*(side?-1:1); }
      pos.push(X,mid+s*hh,z); var ins=Math.min(0.06*hh,0.05), Y=mid+s*(hh-ins); uv.push(clamp(u,0.004,0.996),clamp(0.5+Y/h,0,1)); } }
  var C=R*2; for(i=0;i<N;i++)for(j=0;j<C;j++){ var a0=i*C+j,b0=i*C+(j+1)%C,c0=(i+1)*C+(j+1)%C,d0=(i+1)*C+j; ix.push(a0,b0,c0,a0,c0,d0); }
  var g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new T.Float32BufferAttribute(uv,2)); g.setIndex(ix); g.computeVertexNormals(); var nz=g.attributes.normal, bad=0; for(i=0;i<nz.count;i++){ var jj=i%C; if((jj<R?1:-1)*nz.getZ(i)<-0.2)bad++; } if(bad>nz.count/2){ for(i=0;i<ix.length;i+=3){ var t0=ix[i+1]; ix[i+1]=ix[i+2]; ix[i+2]=t0; } g.setIndex(ix); g.computeVertexNormals(); }
  g.computeBoundingSphere(); g.parameters={width:w,height:h}; g.userData.keep=true; g.userData.grip=(grip-0.5)*w; return (KG[id]=g); };
/* the main colour of a painted trail, for the ribbon behind the blade */
LK.tintOf=function(img){ try{ var c=document.createElement('canvas'); c.width=24; c.height=6; var g=c.getContext('2d'); g.drawImage(img,0,0,24,6); var d=g.getImageData(0,0,24,6).data,r=0,gg=0,b=0,n=0; for(var i=0;i<d.length;i+=4){ var a=d[i+3]/255; r+=d[i]*a; gg+=d[i+1]*a; b+=d[i+2]*a; n+=a; } if(n<1)return null; r/=n*255; gg/=n*255; b/=n*255; var m=Math.max(r,gg,b)||1; return [r/m,gg/m,b/m]; }catch(e){ return null; } };
/* the ribbon: the blade's own path through the last few frames */
var TN=16;
LK.Ribbon=function(){ var n=TN*2, g=new T.BufferGeometry(); this.p=new Float32Array(n*3); this.a=new Float32Array(n*2); g.setAttribute('position',new T.BufferAttribute(this.p,3).setUsage(T.DynamicDrawUsage)); g.setAttribute('uv',new T.BufferAttribute(this.a,2).setUsage(T.DynamicDrawUsage)); var ix=[]; for(var i=0;i<TN-1;i++)ix.push(i*2,i*2+1,i*2+3,i*2,i*2+3,i*2+2); g.setIndex(ix); this.g=g; this.H=[]; this.pow=0;
  this.mt=K.mat({tr:true,dw:false,side:T.DoubleSide,u:{uC:{value:V3(1,0.95,0.8)},uPow:{value:0}},vs:'out vec2 vU; out vec3 vP; void main(){ vU=uv; vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
   fs:K.LIGHT+'in vec2 vU; in vec3 vP; out vec4 o; uniform vec3 uC; uniform float uPow; void main(){ float t=vU.x; float e=1.-vU.y; float edge=1.-t*.92; float w=fwidth(vU.y)*1.2+.01; float body=smoothstep(t*.86-w,t*.86+w,vU.y); float core=smoothstep(.84+t*.14-w,.84+t*.14+w,vU.y)*step(t,.92); float gap=smoothstep(.06,.10,abs(vU.y-.56-.10*t))+step(t,.18); float a=body*(1.-t)*.60*clamp(gap,0.,1.)+core*.95*(1.-t); vec3 c=mix(uC,vec3(1.,.995,.96),clamp(core+(1.-t)*.25,0.,1.)); a*=uPow; if(a<.01) discard; o=vec4(c,a); }'});
  this.m=new T.Mesh(g,this.mt); this.m.frustumCulled=false; this.m.raycast=noRay; this.m.renderOrder=2; };
LK.Ribbon.prototype={ reset:function(){ this.H=[]; this.pow=0; this.m.visible=false; }, step:function(x,y,ang,lo,w,dt,off){ var c=Math.cos(ang), s=Math.sin(ang), tx=x-c*lo, ty=y-s*lo, hx=x-c*lo*0.30, hy=y-s*lo*0.30, H=this.H; var want=off?0:clamp((Math.abs(w)-1.5)/5,0,1); this.pow+=(want-this.pow)*Math.min(1,dt*14); this.t=(this.t||0)+dt;
    /* sample on a fixed clock so the ribbon is one length at any frame rate, bending through the angle between samples */
    H.unshift([tx,ty,hx,hy,this.t]); while(H.length>2&&this.t-H[H.length-1][4]>0.175)H.pop(); this.m.visible=this.pow>0.02&&H.length>2; if(!this.m.visible)return;
    for(var i=0;i<TN;i++){ var tt=this.t-i/(TN-1)*0.165, k=0; while(k<H.length-2&&H[k+1][4]>tt)k++; var A=H[k],B=H[Math.min(k+1,H.length-1)], u=A[4]===B[4]?0:clamp((A[4]-tt)/(A[4]-B[4]),0,1), j=i*6; this.p[j]=A[0]+(B[0]-A[0])*u; this.p[j+1]=A[1]+(B[1]-A[1])*u; this.p[j+2]=-0.12; this.p[j+3]=A[2]+(B[2]-A[2])*u; this.p[j+4]=A[3]+(B[3]-A[3])*u; this.p[j+5]=-0.12; this.a[i*4]=i/(TN-1); this.a[i*4+1]=1; this.a[i*4+2]=i/(TN-1); this.a[i*4+3]=0; }
    this.g.attributes.position.needsUpdate=true; this.g.attributes.uv.needsUpdate=true; this.mt.uniforms.uPow.value=this.pow; } };

/* ================================================================ things made of wood */
var W1=[222,160,96], W2=[200,136,76], W3=[176,112,60], WD=[128,78,44], WT=[236,182,118];
function add(sc,b,ink){ var m=K.make(b.geo(),ink); sc.add(m); return m; }
function wtone(r){ return [W1,W2,W1,WT,W2][(r()*5)|0]; }
/* the crate wall you hop: planks, rails, corner posts and a proud lid whose top is the collider's top + 0.15 */
LK.woodBox=function(sc,x,y,w,h){ var r=rnd((x*97+h*31)|0), b=new K.B(), D=3, i; b.box([w/2,h/2,0],[w/2-0.12,h/2-0.02,D-0.12],WD,{r:0.05,line:0.4});
  var n=Math.max(2,Math.round(w/0.85)), pw=w/n; for(i=0;i<n;i++)b.box([(i+0.5)*pw,h/2,D-0.06],[pw/2-0.03,h/2-0.05,0.09],wtone(r),{r:0.06,line:0.45});
  var nz=6; for(i=0;i<nz;i++)b.box([0.05,h/2,-D+(i+0.5)*D*2/nz],[0.09,h/2-0.05,D/nz-0.03],wtone(r),{r:0.06,line:0.45});
  var rails=[0.32]; for(i=1;i*2.2<h-0.9;i++)rails.push(i*2.2); rails.push(h-0.48); rails.forEach(function(ry){ b.box([w/2,ry,D+0.08],[w/2+0.02,0.17,0.10],W3,{r:0.06}); b.box([-0.08,ry,0],[0.10,0.17,D+0.02],W3,{r:0.06}); });
  for(i=0;i<2;i++)b.box([i?w-0.10:0.10,h/2,D+0.06],[0.17,h/2,0.14],W3,{r:0.06}); b.box([0.0,h/2,-D+0.1],[0.14,h/2,0.17],W3,{r:0.06});
  rails.forEach(function(ry){ for(var k=0;k<2;k++)b.ball([k?w-0.10:0.10,ry,D+0.21],0.075,[96,72,74],{n:6,k:4,line:0,gloss:0.5}); });
  var nt=5; for(i=0;i<nt;i++)b.box([w/2,h-0.0,-D-0.1+(i+0.5)*(2*D+0.3)/nt],[w/2+0.16,0.15,(D+0.15)/nt-0.03],i%2?WT:W1,{r:0.07,line:0.55});
  var m=add(sc,b); m.position.set(x,y,0); return m; };
LK.shelf=function(sc,x,y,w,h,d,o){ o=o||{}; var r=rnd((x*57+y*131)|0), b=new K.B(), n=Math.max(2,Math.round(d/1.15)), i; for(i=0;i<n;i++)b.box([w/2,h/2,-d/2+(i+0.5)*d/n],[w/2,h/2,d/n/2-0.03],wtone(r),{r:0.09,line:0.6}); b.box([0.42,-0.05,0],[0.14,0.14,d/2-0.12],W3,{r:0.05}); b.box([w-0.42,-0.05,0],[0.14,0.14,d/2-0.12],W3,{r:0.05}); var m=add(sc,b); m.position.set(x,y,o.z||0); return m; };
LK.stump=function(sc,x,h){ var m=K.make('stump'); m.position.set(x,0,0); m.scale.set(1.04,h/3+0.041,1.04); m.rotation.y=x; sc.add(m); return m; };
LK.mushroom=function(sc,x,y,s){ var m=K.make('mushroom'); m.position.set(x,y||0,0); m.scale.setScalar(s||1); m.rotation.y=x*1.3; sc.add(m); return m; };
LK.crystal=function(sc,x,y){ var m=K.make('crystal'); m.position.set(x,y,0); m.rotation.y=x; sc.add(m); return m; };
/* the finish flag: checks on a pole, moving in the wind */
LK.flag=function(sc,x,y){ var b=new K.B(), i, j; b.tube([0,-3.2,0],[0,3.2,0],0.17,0.13,8,W3); b.ball([0,3.35,0],0.30,[255,201,58],{n:9,k:7,gloss:0.6}); for(i=0;i<5;i++)for(j=0;j<3;j++)b.box([-0.62-i*0.86,2.55-j*0.80,0.05*Math.sin(i)],[0.44,0.41,0.06],(i+j)%2?[58,31,54]:[255,243,214],{r:0.03,line:0.7,sway:0.35+i*0.22}); var m=add(sc,b); m.position.set(x,y,0); m.layers.disable(1); return m; };
/* gold studs round the best band on the wall */
LK.prize=function(sc,x,y,z,w,h){ var b=new K.B(), s, G1=[255,205,70], o={r:0.12,line:0.9,gloss:0.6}; for(s=-1;s<=1;s+=2){ b.box([0,s*(h/2-0.05),0],[w/2+0.22,0.19,0.16],G1,o); b.box([s*(w/2),0,0],[0.19,h/2-0.1,0.16],G1,o); b.box([-w/2-0.28,s*(h/2-0.05),-5.05],[0.16,0.19,5.1],G1,o); } for(s=-1;s<=1;s+=2)for(var q=-1;q<=1;q+=2)b.ball([s*w/2,q*(h/2-0.05),0.12],0.30,[255,226,120],{n:9,k:7,gloss:0.8}); var m=add(sc,b); m.position.set(x,y,z); return m; };
LK.table=function(sc,x,topY,w){ var b=new K.B(), i; for(i=0;i<2;i++){ var lx=0.9+i*(w-1.8); b.box([lx-0.0,topY/2,2.6],[0.17,topY/2+0.1,0.2],W2,{rx:-0.16,r:0.07}); b.box([lx,topY/2,-1.4],[0.17,topY/2+0.1,0.2],W2,{rx:0.16,r:0.07}); b.box([lx,topY*0.52,0.6],[0.12,0.15,2.0],W3,{r:0.06}); } b.box([w/2,topY*0.52,0.6],[w/2-0.9,0.12,0.12],W3,{r:0.05}); var n=5; for(i=0;i<n;i++)b.box([w/2,topY+0.42,0.8-2.7+(i+0.5)*5.4/n],[w/2,0.38,5.4/n/2-0.03],i%2?WT:W1,{r:0.10,line:0.6}); 
  /* a gingham runner over the edge */ b.box([w/2,topY+0.785,0.8],[1.15,0.03,2.78],[255,250,238],{r:0.02,line:0.4}); for(i=0;i<5;i++)for(var k=0;k<2;k++)b.box([w/2-0.58+k*1.16-0.0,topY+0.80,0.8-2.2+i*1.1],[0.28,0.03,0.27],[238,72,66],{r:0.02,line:0}); b.box([w/2,topY+0.32,3.55],[1.15,0.48,0.04],[255,250,238],{r:0.02,line:0.4}); for(k=0;k<2;k++)b.box([w/2-0.58+k*1.16,topY+0.32,3.58],[0.28,0.47,0.03],[238,72,66],{r:0.02,line:0}); var m=add(sc,b); m.position.x=x; return m; };
function vineLeaves(b,x0,x1,y,z,n,seed){ var r=rnd(seed); for(var i=0;i<n;i++){ var x=x0+(x1-x0)*(i+r()*0.8)/n, a=r()*P2; b.leaf([x,y+r()*0.2,z+(r()-0.5)*0.7],[Math.cos(a),0.35+r()*0.4,Math.abs(Math.sin(a))+0.2],0.75+r()*0.4,0.27,r()<0.5?LEAF:LEAFL,{sway:0.35,seg:4}); if(r()<0.32)b.ball([x+0.2,y+0.35,z+0.35],0.17,[255,150,190],{n:7,k:5,sway:0.35,line:0.5}); } }
LK.arch=function(sc,x,h,span){ var b=new K.B(), i, k; for(i=0;i<2;i++)for(k=0;k<2;k++){ var px=0.65+i*(span-1.3), pz=k?2.6:-2.6; b.box([px,h/2,pz],[0.40,h/2,0.40],[250,240,222],{r:0.10}); b.box([px,0.35,pz],[0.56,0.36,0.56],[236,222,200],{r:0.10}); b.box([px+(i?-0.7:0.7),h-0.9,pz],[0.12,1.0,0.14],[236,222,200],{rz:i?-0.75:0.75,r:0.05}); }
  for(k=0;k<2;k++)b.box([span/2,h+0.12,k?2.6:-2.6],[span/2+0.8,0.26,0.24],[250,240,222],{r:0.09}); for(i=0;i<8;i++)b.box([-0.5+i*(span+1.0)/7,h+0.52,0],[0.17,0.27,3.3],i%2?[250,240,222]:[240,228,206],{r:0.08}); vineLeaves(b,-0.6,span+0.6,h+0.72,1.6,16,x|0); vineLeaves(b,-0.2,span+0.2,h+0.25,2.9,9,(x|0)+5); var m=add(sc,b); m.position.x=x; return m; };
LK.tower=function(sc,x,plats){ var b=new K.B(); b.tube([1.6,-0.2,0],[1.6,11.2,0],0.62,0.46,9,W3,{cap:WT}); plats.forEach(function(p,i){ b.box([p[0]-x+1.6+(i%2?-1.0:1.0)*0.0,p[1]-0.55,0],[0.9,0.12,0.12],W3,{r:0.05,rz:i%2?0.6:-0.6}); }); b.ball([1.6,11.45,0],0.62,[238,72,66],{gloss:0.6}); vineLeaves(b,1.2,2.0,1.0,0.6,4,x|0); var m=add(sc,b); m.position.x=x; plats.forEach(function(p){ LK.shelf(sc,p[0],p[1],3.2,0.55,4.2); }); return m; };
LK.branch=function(sc,x0,x1,y,o){ o=o||{}; var w=x1-x0, b=new K.B(), n=Math.max(2,Math.round(w/3)), i, py=0, r=rnd((x0*13)|0); for(i=0;i<n;i++){ var ny=(i===n-1)?0:(r()-0.5)*0.24; b.tube([i*w/n-0.06,py,0],[(i+1)*w/n+0.06,ny,0],0.40-0.05*i/n,0.36-0.05*i/n,8,i%2?[138,88,54]:[150,97,60],{cap:WT,line:0.9}); py=ny; } if(!o.bare){ vineLeaves(b,0.4,w-0.2,0.30,0.1,Math.round(w*0.9),(x0*7)|0); vineLeaves(b,w-1.5,w+0.7,0.35,0.2,6,(x0*3)|0); } 
  /* it grows out of a tree that stands just behind the path */
  if(o.trunk){ var tx=w+0.9, tz=-3.4; b.tube([tx+0.2,-y-0.1,tz],[tx,-y*0.45,tz],0.95,0.70,10,W3); b.tube([tx,-y*0.45-0.1,tz],[tx-0.1,0.5,tz+0.1],0.72,0.52,10,[150,97,60]); b.tube([tx-0.1,-0.5,tz+0.1],[w-0.5,0.02,-0.1],0.46,0.33,8,[150,97,60]); b.tube([tx-0.1,0.3,tz],[tx+1.3,2.6,tz-0.6],0.46,0.28,8,W3); b.tube([tx-0.1,0.3,tz],[tx-1.6,2.5,tz-0.9],0.40,0.24,8,W3);
    [[0,3.9,-0.6,2.5,LEAF],[-2.4,3.0,-1.1,1.9,LEAFL],[2.3,3.1,-0.9,2.0,LEAF],[-0.6,2.5,1.0,1.5,LEAFL],[1.1,4.7,0.2,1.6,LEAFL]].forEach(function(q){ b.ball([tx+q[0],q[1],tz+q[2]],q[3],q[4],{sy:0.84,n:14,k:9,sway:0.3,line:0.9}); }); vineLeaves(b,tx-3.4,tx+3.2,2.0,tz+1.5,9,(x0*5)|0); }
  var m=add(sc,b); m.position.set(x0,y,0); return m; };
LK.vine=function(sc,x,y0,y1){ var b=new K.B(), L=y1-y0+0.25; b.tube([0,0,0],[0,L,0],0.075,0.075,6,[106,150,62],{line:0.55}); if(L>1.4){ b.leaf([0,L*0.55,0.05],[1,0.4,0.5],0.5,0.18,LEAF,{seg:4}); b.leaf([0,L*0.8,0.05],[-1,0.4,0.5],0.45,0.17,LEAFL,{seg:4}); } var m=add(sc,b); m.position.set(x,y0,0); return m; };
/* a turned stand with a dish: never a fruit on a stick */
LK.pole=function(sc,x,y,r){ var b=new K.B(), top=y-r*0.80; b.tube([0,-0.1,0],[0,top-0.1,0],0.20,0.15,8,W2); b.tube([0,-0.1,0],[0,0.55,0],0.62,0.26,9,W3); if(top>3)b.ball([0,top*0.55,0],0.30,W3,{n:8,k:6}); b.tube([0,top-0.34,0],[0,top,0],r*0.34,r*0.72,12,W1,{cap:[150,96,56]}); var m=add(sc,b); m.position.x=x; return m; };
LK.crumble=function(sc,x,y,w){ var b=new K.B(), i; for(i=0;i<5;i++)b.box([(i%2?0.05:-0.05),0,-3+(i+0.5)*1.2],[w/2,0.43,0.55],i%2?[214,190,150]:[200,172,128],{r:0.07,rz:(i-2)*0.018}); b.box([-0.4,0.02,3.03],[0.05,0.42,0.03],[110,72,48],{r:0.01,rz:0.5,line:0}); b.box([0.5,0.05,3.03],[0.05,0.36,0.03],[110,72,48],{r:0.01,rz:-0.6,line:0}); var m=add(sc,b); m.position.set(x+w/2,y+0.45,0); var c=new K.B(); c.box([0,0,0],[w/2+0.05,0.05,3.05],[236,206,90],{r:0.02,line:0.5}); var m2=add(sc,c); m2.position.set(x+w/2,y+0.86,0); var l=new K.B(); l.tube([0,-0.1,0],[0,y,0],0.34,0.26,8,W3); l.box([0.5,y-0.5,0],[0.1,0.75,0.12],W3,{rz:-0.8}); l.box([-0.5,y-0.5,0],[0.1,0.75,0.12],W3,{rz:0.8}); var m3=add(sc,l); m3.position.x=x+w/2; return [m,m2]; };
LK.thorn=function(sc,x,y){ var m=K.make('thorn'); m.position.set(x,y,0); m.rotation.set(0.3,x,0.2); m.userData.spin=1; sc.add(m); return m; };
LK.wasp=function(){ var g=new T.Group(), b=K.make('wasp'); b.scale.setScalar(0.98); g.add(b); var w=[]; for(var s=-1;s<=1;s+=2){ var m=K.make('wing'); m.position.set(0.0,0.42,s*0.30); m.rotation.x=s*0.6; g.add(m); w.push(m); } g.userData.wings=w; return g; };
LK.plank=function(w,h,d){ var b=new K.B(), i, r=rnd(5); for(i=0;i<3;i++)b.box([0,0,-d/2+(i+0.5)*d/3],[w/2,h/2,d/6-0.03],wtone(r),{r:0.09}); b.box([-w/2+0.4,0,0],[0.12,h/2+0.06,d/2+0.05],[96,72,74],{r:0.04,gloss:0.4}); b.box([w/2-0.4,0,0],[0.12,h/2+0.06,d/2+0.05],[96,72,74],{r:0.04,gloss:0.4}); return K.make(b.geo()); };
LK.rope=function(L,r){ var b=new K.B(); b.tube([0,0,0],[0,-L,0],r||0.10,r||0.10,6,[214,176,112],{line:0.6}); b.ball([0,0,0],0.34,W3,{n:8,k:6}); return K.make(b.geo()); };
LK.pad=function(sc,x,y,frost){ var b=new K.B(), c=frost?[206,238,255]:[74,196,224], c2=frost?[240,252,255]:[255,255,255]; b.ball([0,0.15,0],2,c,{sx:1.2,sy:0.66,sz:1.1,n:20,k:12,gloss:0.8}); b.tube([0,-0.28,0],[0,0.16,0],2.55,2.55,20,c2,{line:0.9}); b.tube([0,-0.55,0],[0,-0.2,0],1.7,2.2,16,W3); for(var i=0;i<6;i++){ var a=i/6*P2; b.ball([Math.cos(a)*2.5,-0.05,Math.sin(a)*2.5],0.26,[255,201,58],{n:8,k:6,gloss:0.6}); } b.ball([0,1.42,0],0.30,[255,201,58],{n:9,k:6,gloss:0.6}); var m=add(sc,b); m.position.set(x,y,0); return m; };

/* ================================================================ the shafts: a wall of big soft stones for each world
   a: three stone tones, b: the dark between them, cap: what lies on a ledge, k: what grows there */
var WALL={
  mossy_canyon:{a:[[214,138,84],[232,160,100],[196,118,74]],b:[104,60,52],cap:[132,190,66],k:'leaf'}, frost_chasm:{a:[[140,172,206],[164,196,226],[118,148,188]],b:[58,74,116],cap:[244,250,255],k:'ice'},
  ember_kiln:{a:[[150,84,68],[170,98,76],[128,68,62]],b:[255,122,40],cap:[92,58,58],k:'ember',glow:1}, glowcave:{a:[[66,120,130],[82,142,148],[52,98,114]],b:[20,44,62],cap:[70,176,150],k:'glow'},
  orchard_loft:{a:[[206,142,86],[224,164,102],[188,122,74]],b:[96,58,44],cap:[132,190,66],k:'vine'}, lantern_night:{a:[[104,84,146],[124,100,168],[86,68,126]],b:[40,28,66],cap:[232,110,146],k:'lamp'},
  deep_tide:{a:[[70,142,150],[90,166,168],[56,118,134]],b:[20,52,72],cap:[248,222,164],k:'coral'}, clockwork_well:{a:[[126,140,124],[148,160,138],[104,118,110]],b:[46,54,56],cap:[214,164,84],k:'brass'} };
LK.WALL=WALL; LK.SEG=25;
function grows(b,k,x,y,z,r,W){ var i;
  if(k==='leaf'||k==='vine'){ for(i=0;i<4;i++)b.leaf([x,y+0.05,z+(r()-0.5)*1.4],[(r()-0.6)*1.2,0.5+r()*0.5,r()*0.9],0.8+r()*0.5,0.26,r()<0.5?LEAF:LEAFL,{seg:4,sway:0.3}); if(r()<0.5)b.ball([x,y+0.3,z+0.6],k==='vine'?0.30:0.18,k==='vine'?[238,72,66]:[255,150,190],{n:8,k:6,gloss:0.5}); }
  else if(k==='ice'){ for(i=0;i<4;i++)b.tube([x-0.1+(r()-0.5)*0.5,y-0.35,z+(i-1.5)*0.8+r()*0.4],[x-0.1,y-1.3-r()*1.3,z+(i-1.5)*0.8],0.20,0.03,7,[206,234,255],{gloss:0.8}); }
  else if(k==='ember'){ for(i=0;i<3;i++)b.box([x+(r()-0.5)*0.6,y+0.14,z+(r()-0.5)*1.8],[0.22+r()*0.2,0.2+r()*0.2,0.24],[255,150,50],{r:0.07,glow:0.9,rz:r()}); }
  else if(k==='glow'){ for(i=0;i<3;i++){ var h=0.5+r()*0.8, zz=z+(i-1)*0.8; b.tube([x,y,zz],[x-0.05,y+h,zz],0.10,0.08,6,[210,250,236]); b.ball([x-0.05,y+h,zz],0.34+r()*0.16,[80,240,206],{sy:0.6,n:10,k:6,glow:0.75}); } }
  else if(k==='lamp'){ b.tube([x-0.2,y-0.2,z],[x-0.2,y-0.8,z],0.04,0.04,5,[70,40,60]); b.ball([x-0.2,y-1.3,z],0.55,[255,196,104],{sy:0.86,n:12,k:8,glow:0.85}); b.box([x-0.2,y-0.84,z],[0.24,0.08,0.24],[150,60,70],{r:0.03}); }
  else if(k==='coral'){ for(i=0;i<4;i++){ var a=r()*6.28,l=0.7+r()*0.8; b.tube([x,y,z],[x+Math.cos(a)*0.5,y+l,z+Math.sin(a)*0.6],0.17,0.11,6,i%2?[255,132,130]:[255,176,96]); b.ball([x+Math.cos(a)*0.5,y+l,z+Math.sin(a)*0.6],0.19,i%2?[255,160,156]:[255,204,130],{n:7,k:5}); } }
  else if(k==='brass'){ var R=0.95; b.tube([x-0.30,y+0.5,z],[x+0.1,y+0.5,z],R*0.8,R*0.8,14,[232,180,84],{gloss:0.5}); for(i=0;i<8;i++){ a=i/8*6.28; b.box([x-0.1,y+0.5+Math.sin(a)*R*0.86,z+Math.cos(a)*R*0.86],[0.2,0.16,0.16],[232,180,84],{r:0.04,rx:-a}); } b.ball([x-0.32,y+0.5,z],0.24,[120,84,60],{n:8,k:6}); } }
/* one stretch, its inner face at x 0, the rock running out to x 30; side -1 is the left wall. y runs from 0 down to -H */
var WG={}, WGL=[];
function wallGeo(id,side,v,H){ var key=id+side+v+'_'+H; if(WG[key])return WG[key]; var W=WALL[id]||WALL.mossy_canyon, r=rnd(v*917+side*31+H*7+id.length*131), b=new K.B(), y=0, out=side, n=0;
  function bx(x,yy,z,hx,hy,hz,c,o){ b.box([out*x,yy,z],[hx,hy,hz],c,o); }
  bx(15.4,-H/2,0,15.0,H/2,6.1,W.b,{r:0.02,line:0,glow:W.glow?0.8:0});
  while(y>-H+0.01){ var h=Math.min(2.4+r()*2.4,H+y); if(H+y-h<1.7)h=H+y; var cy=y-h/2, z=-6.6, cut=0.25+r()*0.5, zs=[-6.6,-6.6+13.2*cut,6.6], i;
    for(i=0;i<2;i++){ var pr=r()*0.34, w=2.6+r()*1.6; bx(w/2-pr,cy,(zs[i]+zs[i+1])/2,w/2,h/2-0.07,(zs[i+1]-zs[i])/2-0.07,W.a[(r()*3)|0],{r:0.32,line:0.9}); if(i===1){ var x=w-pr, m=0; while(x<30){ var ww=Math.min(3.6+r()*3.6+m*0.8,30.5-x), f=Math.min(0.72,0.16+m*0.20), c=W.a[(r()*3)|0]; bx(x+ww/2+0.1,cy+(r()-0.5)*0.3,5.0+r()*0.5,ww/2-0.05,h/2-0.03+(r()*0.3),1.3,[c[0]*0.94*(1-f)+W.b[0]*0.72*f,c[1]*0.92*(1-f)+W.b[1]*0.62*f,c[2]*0.98*(1-f)+(W.b[2]*0.9+22)*f],{r:0.34,line:0.8*(1-f)}); if(m<2&&r()<0.42&&W.k!=='brass'&&W.k!=='ember'){ var yt2=cy+h/2; bx(x+ww/2+0.1,yt2,5.3,ww/2-0.15,0.22,1.25,W.cap,{r:0.18,line:0.8}); for(var u2=0;u2<3;u2++)b.ball([out*(x+ww*(0.2+u2*0.3)),yt2-0.12,6.35],0.42+r()*0.24,W.cap,{sy:0.9+r()*0.7,sz:0.5,n:9,k:6,line:0.8}); grows(b,W.k,out*(x+ww*0.4),yt2+0.2,5.6,r,W); } x+=ww; m++; } } }
    if(n%2===0&&h>2&&y<-1){ var cw=1.5+r(), z0=-5.8+r()*4, z1=z0+4+r()*5; z1=Math.min(z1,6.7); bx(cw-0.38,y+0.02,(z0+z1)/2,cw,0.24,(z1-z0)/2,W.cap,{r:0.2,line:0.9}); if(W.k!=='brass'&&W.k!=='ember')for(i=0;i<4;i++)b.ball([out*-0.10,y-0.10-r()*0.22,z0+0.6+(z1-z0-1.2)*i/3],0.62+r()*0.22,W.cap,{sx:0.62,sy:0.72,n:10,k:7,line:0.8}); grows(b,W.k,out*0.35,y+0.2,z1-0.9-r()*1.4,r,W); }
    y-=h; n++; }
  if(WGL.length>40){ var old=WGL.shift(); if(WG[old]){ WG[old].userData.keep=false; WG[old].dispose(); delete WG[old]; } } var g=b.geo(); g.userData.keep=true; WG[key]=g; WGL.push(key); return g; }
/* a shelf of rock right across the back, where the far picture starts over */
LK.sill=function(sc,id,y,w){ var W=WALL[id]||WALL.mossy_canyon, r=rnd((y*31)|0), b=new K.B(), x=-w/2; while(x<w/2){ var q=2.4+r()*2.6, h=1.3+r()*0.9, c=W.a[(r()*3)|0]; b.box([x+q/2,-h/2+r()*0.3,0],[q/2-0.03,h/2,1.0],[c[0]*0.62,c[1]*0.58,c[2]*0.72],{r:0.3,line:0.5}); b.box([x+q/2,0.10+r()*0.1,0.1],[q/2+0.05,0.12,1.0],[W.cap[0]*0.62,W.cap[1]*0.60,W.cap[2]*0.70],{r:0.1,line:0.4}); x+=q; } var m=K.make(b.geo()); m.layers.disable(1); m.position.set(0,y,-6.0); sc.add(m); return m; };
LK.wall=function(sc,id,side,x,top,H,v){ var m=K.make(wallGeo(id,side,v%4,H)); m.layers.disable(1); m.position.set(x,top,0); sc.add(m); return m; };
/* a ledge of the same stone, its cap level with the collider's top */
LK.ledge=function(sc,id,x,y,w,h,d){ var W=WALL[id]||WALL.mossy_canyon, r=rnd((x*71+y*13)|0), b=new K.B(), n=Math.max(2,Math.round(w/1.7)), i; for(i=0;i<n;i++)b.box([(i+0.5)*w/n,h/2-0.16-r()*0.08,0],[w/n/2-0.02,h/2-0.02+r()*0.1,d/2-0.1-r()*0.2],W.a[(r()*3)|0],{r:0.18});
  b.box([w/2,h-0.10,0],[w/2+0.06,0.10,d/2+0.04],W.cap,{r:0.09}); for(i=0;i<n+1;i++)b.box([0.3+(w-0.6)*i/n,h-0.28-r()*0.12,d/2-0.02],[0.22+r()*0.12,0.20,0.12],W.cap,{r:0.1,line:0.6}); if(W.k==='leaf'||W.k==='vine'||W.k==='glow'||W.k==='coral')grows(b,W.k,w*(0.2+r()*0.6),h-0.02,-d/2+0.6,r,W); var m=add(sc,b); m.position.set(x,y,0); return m; };

/* ================================================================ golden hour: ground, rows of trees, hills and sky */
var GVS='out vec3 vP; out vec3 vN; void main(){ vP=position; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }';
var GFS=K.LIGHT+['in vec3 vP; in vec3 vN; out vec4 o; uniform sampler2D uNoise; uniform float uClimb;',
'void main(){ vec3 n=normalize(vN); vec4 a=texture(uNoise,vP.xz*.017), b=texture(uNoise,vP.xz*.075+.3), c4=texture(uNoise,vP.xz*.21); float k=a.r*.6+b.g*.4; float d=length(vP-cameraPosition); float near=smoothstep(95.,40.,d);',
' vec3 g=vec3(.665,.745,.270); float st=step(.5,fract(vP.x/16.)); g=mix(g,vec3(.710,.785,.295),st*near*step(-9.,vP.z)); g=mix(g,vec3(.775,.805,.325),smoothstep(.535,.545,k)); g=mix(g,vec3(.570,.685,.270),smoothstep(.445,.435,k));',
' /* orchard rows run away up the hill */ float row=abs(fract(vP.z/7.5+(a.g-.5)*.25)-.5); float far=smoothstep(-15.,-18.,vP.z); g=mix(g,mix(g,vec3(.865,.800,.385),.55),smoothstep(.17,.155,row)*far); g=mix(g,vec3(.93,.83,.42),smoothstep(.60,.62,a.b)*far*.55);',
' /* the path */ float w=(b.r-.5)*1.5+(c4.g-.5)*.7; float e=abs(vP.z-.15)-3.05-w; vec3 s=mix(vec3(.945,.795,.545),vec3(.985,.865,.640),smoothstep(.49,.51,b.b+(c4.r-.5)*.2)); float rut=abs(abs(vP.z-.15+(a.b-.5)*1.2)-1.25)-.34-(c4.b-.5)*.5; s=mix(s,s*vec3(.925,.880,.840),smoothstep(.03,-.03,rut)); float pb=c4.a; s=mix(s,vec3(.86,.70,.50),smoothstep(.735,.745,pb)); s=mix(s,vec3(1.,.95,.80),smoothstep(.235,.225,pb));',
' float ew=fwidth(vP.z)*1.2+.02; float edge=smoothstep(.42+ew,.42-ew,e); vec3 col=mix(g,mix(vec3(.80,.64,.40),g*.80,.35),edge); col=mix(col,s,smoothstep(ew,-ew,e)); col=mix(col,g*vec3(.80,.84,.78),smoothstep(.46-ew,.46+ew,e)*smoothstep(.72+ew,.72-ew,e+ (c4.r-.5)*.4));',
' /* fallen petals */ float pt=texture(uNoise,vP.xz*.43+.7).r; float pz=smoothstep(.70,.72,a.a+(b.a-.5)*.3)*near; col=mix(col,vec3(1.,.78,.84),smoothstep(.715,.73,pt)*pz*.9);',
' float vis=sunVis(vP,n); o=vec4(haze(toon(col,n,vP,1.,vis),vP),1.); }'].join('\n');
var HFSk=K.LIGHT+'in vec3 vP; in vec3 vN; out vec4 o; uniform vec3 uTop,uBot; uniform float uY0,uY1; void main(){ float k=smoothstep(uY0,uY1,vP.y); float s=step(.5,fract(vP.x*.02+vP.y*.045)); o=vec4(mix(uBot,uTop,k)*(1.-.035*s),1.); }';
function vno(s){ var r=rnd(s), A=[]; for(var i=0;i<512;i++)A.push(r()); return function(x){ var i=Math.floor(x), f=x-i; f=f*f*(3-2*f); return A[i&511]*(1-f)+A[(i+1)&511]*f; }; }
LK.height=function(x,z,N){ if(z>7.5){ var t=z-7.5; return 0.25-0.055*t-0.004*t*t-(N(x*0.09+z*0.13)-0.5)*Math.min(1,t/5)*0.7; } if(z>-7.6)return 0.25; t=-7.6-z; return 0.25+0.045*t+(N(x*0.045+z*0.02)-0.35)*Math.min(1,t/12)*2.4+Math.pow(t/60,1.5)*(9+13*N(x*0.021+7)); };
LK.ground=function(add,len,seed,x0){ var N=vno(seed), zs=[34,27,21,16,12,9.5,7.5,4.5,1.5,-1.5,-4.5,-7.6,-10,-13,-17,-22,-28,-35,-43,-52,-62,-74,-88], a=x0==null?-70:x0, b=len+210, dx=5, nx=Math.ceil((b-a)/dx), seg=24, out=[], c, i, j; if(!M.ground)M.ground=K.mat({vs:GVS,fs:GFS,u:{uClimb:{value:0}}});
  for(c=0;c<nx;c+=seg){ var n=Math.min(seg,nx-c), p=[], nr=[], ix=[], R=zs.length; for(i=0;i<=n;i++)for(j=0;j<R;j++){ var x=a+(c+i)*dx, z=zs[j], y=LK.height(x,z,N), hx=(LK.height(x+0.6,z,N)-LK.height(x-0.6,z,N))/1.2, hz=(LK.height(x,z+0.6,N)-LK.height(x,z-0.6,N))/1.2, l=Math.sqrt(hx*hx+hz*hz+1); p.push(x,y,z); nr.push(-hx/l,1/l,-hz/l); }
    for(i=0;i<n;i++)for(j=0;j<R-1;j++){ var q=i*R+j; ix.push(q,q+R,q+R+1,q,q+R+1,q+1); } var g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(p,3)); g.setAttribute('normal',new T.Float32BufferAttribute(nr,3)); g.setIndex(ix); g.computeBoundingSphere(); out.push(add(new T.Mesh(g,M.ground))); }
  return { N:N, m:out }; };
/* two far ridges, flat and pale */
LK.ridges=function(add,len){ var C=[[-104,16,9,[0.80,0.70,0.66],[0.98,0.82,0.70],0.013,3],[-122,25,12,[0.80,0.68,0.76],[1.0,0.83,0.74],0.009,9]]; C.forEach(function(c){ var N=vno(c[6]*17), p=[], nr=[], ix=[], a=-190, b=len+460, n=Math.ceil((b-a)/6), i; for(i=0;i<=n;i++){ var x=a+i*6, y=c[1]+(N(x*c[5])-0.4)*c[2]*2+(N(x*c[5]*3.7+5)-0.5)*c[2]*0.5; p.push(x,y,c[0],x,-20,c[0]); nr.push(0,0,1,0,0,1); if(i<n){ var q=i*2; ix.push(q,q+1,q+3,q,q+3,q+2); } } var g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(p,3)); g.setAttribute('normal',new T.Float32BufferAttribute(nr,3)); g.setIndex(ix); var m=add(new T.Mesh(g,K.mat({vs:GVS,fs:HFSk,u:{uTop:{value:V3(c[3][0],c[3][1],c[3][2])},uBot:{value:V3(c[4][0],c[4][1],c[4][2])},uY0:{value:0},uY1:{value:c[1]}}}))); m.raycast=noRay; m.frustumCulled=false; }); };
/* the sky: the game's own painted morning far behind, with crisp clouds drawn in front of it */
var SVS='out vec2 vU; void main(){ vU=(uv-.5)*vec2(980./420.,460./190.)+.5; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }';
var SFS=K.LIGHT+['in vec2 vU; out vec4 o; uniform sampler2D uSky,uNoise; uniform float uHas,uX;',
'float cl(vec2 p,float th,out float up){ float b=1e3; float id=floor(p.x); up=0.; for(int k=-1;k<=1;k++){ float i=id+float(k); vec2 h=fract(sin(vec2(i*127.1,i*311.7)+3.)*43758.5); if(h.x<th) continue; vec2 c=vec2(i+.5+(h.y-.5)*.5,.30+.55*fract(h.x*7.3)); vec2 q=(p-c)/vec2(.40+.16*h.y,.20+.08*h.x); float d=1e3; for(int j=0;j<5;j++){ float fj=float(j); vec2 o2=vec2((fj-2.)*.36,.16*sin(fj*2.1+h.y*6.)-.05*abs(fj-2.)); d=min(d,length((q-o2)*vec2(1.,1.15))-(.42-.07*abs(fj-2.))); } d=max(d,-(q.y+.22)); if(d<b){ b=d; up=q.y; } } return b; }',
'void main(){ vec2 u=vec2(vU.x+uX,vU.y); vec3 g=mix(vec3(1.,.80,.60),vec3(1.,.86,.72),smoothstep(.10,.34,vU.y)); g=mix(g,vec3(.80,.82,.90),smoothstep(.34,.62,vU.y)); g=mix(g,vec3(.50,.70,.92),smoothstep(.58,.95,vU.y)); vec3 c=g; if(uHas>.5){ vec2 su=vec2(abs(fract(u.x*.5)*2.-1.),vU.y); vec3 t=texture(uSky,su).rgb; c=mix(g,t,.42); }',
' vec2 sp=(vU-vec2(.30,.60))*vec2(2.2,1.); float sr=length(sp); c+=vec3(.26,.17,.04)*pow(max(0.,1.-sr*1.5),3.); c=mix(c,vec3(1.,.985,.88),smoothstep(.0402,.0388,sr)); c=mix(c,vec3(1.,.95,.74),smoothstep(.0580,.0565,sr)*.35);',
' for(int L=0;L<2;L++){ float fl=float(L); float up; vec2 p=vec2((u.x*(1.+.35*fl)+fl*.37+uTime*.0009*(1.+fl))*(5.2-fl*1.6),(vU.y-.40-.17*fl)*(3.6-fl*.9)); float d=cl(p,.34,up); float w=fwidth(d); float a=smoothstep(w,-w,d); vec3 lt=mix(vec3(1.,.90,.80),vec3(1.,.985,.94),smoothstep(-.10,-.06,up+.12*sin(p.x*9.))); vec3 cc=mix(vec3(.95,.76,.72),lt,smoothstep(-.18,-.15,up+.05*sin(p.x*14.))); c=mix(c,cc,a*(.90-.15*fl)); }',
' o=vec4(c,1.); }'].join('\n');
LK.sky=function(add){ if(!M.sky)M.sky=K.mat({vs:SVS,fs:SFS,dw:false,u:{uSky:{value:null},uHas:{value:0},uX:{value:0}}}); var m=add(new T.Mesh(new T.PlaneGeometry(980,460),M.sky)); m.renderOrder=-20; m.raycast=noRay; m.frustumCulled=false; return m; };
LK.skyArt=function(t){ if(M.sky){ M.sky.uniforms.uSky.value=t; M.sky.uniforms.uHas.value=1; } };
LK.skyAt=function(m,cam){ m.position.set(cam.position.x+0,46+cam.position.y*0.55,-150); M.sky.uniforms.uX.value=cam.position.x*0.0012; };

LK.orchard=function(scene,len,seed,wallX,busy){ var r=rnd(seed^0x0CA2D), S=new K.Scatter(scene), G=LK.G.N, x, i; function H(x,z){ return LK.height(x,z,G); }
  /* the first row behind the path: the ones you read as trees */
  for(x=-34;x<len+60;x+=9.5+r()*6.5){ var z=-11.5-r()*4.5, s=0.80+r()*0.34, k=['treeA','treeB','treeC','treeA'][(r()*4)|0]; S.add(k,x,H(x,z)-0.1,z,r()*6.28,s); }
  for(var row=0;row<5;row++){ z=-22-row*9.5; for(x=-90+row*3;x<len+200;x+=9.4+r()*4.2+row*0.9){ S.add(r()<0.24?'treeFar2':'treeFar',x,H(x,z)-0.3,z+(r()-0.5)*2.4,r()*6.28,1.05+r()*0.4); } }
  /* a fence that comes and goes, bushes in its gaps */
  for(x=-30;x<len+50;){ var run=2+((r()*4)|0); for(i=0;i<run;i++){ S.add('fence',x+2.2,0.2,-7.5,0,1); x+=4.3; } var gap=3+r()*7; if(r()<0.8)S.add(r()<0.5?'bush':'bushF',x+gap*0.45,0.1,-7.9-r(),r()*6,0.95+r()*0.5); x+=gap; }
  /* the farm's things, behind the play */
  var dn=['crates','ladder','birdhouse','barrel','hay']; i=(r()*5)|0; for(x=9+r()*7;x<len+2;x+=13+r()*11){ S.add(dn[i%5],x,0.22,-5.5-r()*0.6,(r()-0.5)*0.7,dn[i%5]==='ladder'?0.85:0.92); i+=1+((r()*2)|0); }
  /* grass and flowers hug the path on both sides, and fill the slope toward you */
  for(x=-30;x<len+50;x+=0.62+r()*0.55){ z=r()<0.45?-3.7-r()*3.3:3.7+Math.pow(r(),0.8)*12; var y=H(x,z), t=r(); if(t<0.60)S.add('tuft',x,y,z,r()*6.28,0.75+r()*0.65); else if(t<0.80)S.add('daisy',x,y,z,r()*6.28,0.75+r()*0.45); else if(t<0.95)S.add('poppy',x,y,z,r()*6.28,0.75+r()*0.45); else S.add('rock',x,y-0.05,z,r()*6.28,0.35+r()*0.4); }
  /* close to you: loose clumps of flowers and long grass, nothing heavy between you and the fruit */
  for(x=-26;x<len+44;x+=3.2+r()*3.6){ z=8+r()*9; var kk=r()<0.45?'daisy':'poppy', q; for(q=0;q<3+((r()*3)|0);q++){ var fx1=x+(r()-0.5)*2.6, fz=z+(r()-0.5)*1.8; S.add(q%3===2?'tuft':kk,fx1,H(fx1,fz),fz,r()*6.28,0.95+r()*0.5); } }
  S.build({span:150,nocast:{treeFar:0,tuft:1,daisy:1,poppy:1},noink:{tuft:1,treeFar:1,treeFar2:1}}); return S; };
LK.M=M; LK.shape=buildFruit; LK.ORDER=ORDER; LK.SHAPE=SHAPE; LK.rnd=rnd;
window.LK=LK;
})();
