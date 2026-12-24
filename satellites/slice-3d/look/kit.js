/* THE 3D CARTOON KIT (Dec 2026). Plain script, needs only the THREE already on the page (r147) and WebGL2.
   One lighting recipe for every surface: two flat tones with a hard edge, warm light, cool shade, ink lines, one real
   sun shadow, no full screen passes. LOOK.md says how another game picks it up.
     TK.init(renderer, scene, {quality:0..3, auto:true})      once, after the renderer exists
     TK.mood({...})                                           light, shade and haze colours for a place
     TK.lambert({color,map,emissive...})                      a MeshLambertMaterial lit by the recipe
     TK.prop / TK.propInk                                     the packed props (vertex colour, sway, gloss, glow, line)
     TK.ink(mesh, weight)                                     an outline as a child of any smooth mesh
     TK.cast(obj)                                             it throws a shadow
     TK.fx                                                    drops, splats, stars, rings: one draw
     TK.frame(dt, camera, focus)                              once a frame, before renderer.render                    */
(function(){
"use strict";
if(typeof THREE==='undefined')return;
var T=THREE, K={ on:false, q:0, auto:false, calls:0, tris:0 };
function V3(x,y,z){ return new T.Vector3(x,y,z); }
var U=K.U={ uSun:{value:V3(-0.52,0.66,0.54).normalize()}, uLit:{value:V3(1.07,1.0,0.88)}, uShU:{value:V3(0.60,0.60,0.86)}, uShD:{value:V3(0.55,0.42,0.62)},
  uFogC:{value:V3(0.98,0.80,0.68)}, uFogP:{value:V3(46,150,0.85)}, uShT:{value:null}, uCam:{value:V3(0,0,0)}, uShM:{value:new T.Matrix4()}, uShO:{value:0}, uShS:{value:1/1024},
  uTime:{value:0}, uRes:{value:new T.Vector2(540,960)}, uInk:{value:1}, uInkC:{value:V3(0.20,0.10,0.19)}, uNoise:{value:null}, uWind:{value:1} };
var LIGHT=K.LIGHT=[
'uniform vec3 uSun,uLit,uShU,uShD,uFogC,uFogP; uniform sampler2DShadow uShT; uniform mat4 uShM; uniform float uShO,uShS,uTime; uniform vec3 uCam;',
'float sunVis(vec3 p, vec3 n){ if(uShO<.01) return 1.; vec4 a=uShM*vec4(p+n*.09,1.); vec3 c=a.xyz*.5+.5; vec2 e=abs(c.xy-.5); if(e.x>.498||e.y>.498||c.z>.999) return 1.; c.z-=.0022;',
'  float t=uShS*.8; float v=(texture(uShT,c+vec3(t,t*.4,0.))+texture(uShT,c+vec3(-t*.4,t,0.))+texture(uShT,c+vec3(-t,-t*.4,0.))+texture(uShT,c+vec3(t*.4,-t,0.)))*.25; v=smoothstep(.28,.72,v);',
'  v=mix(v,1.,smoothstep(.44,.495,max(e.x,e.y))); return mix(1.,v,uShO); }',
'vec3 shadeTint(vec3 n){ return mix(uShD,uShU,n.y*.5+.5); }',
'vec3 toon(vec3 alb, vec3 n, vec3 p, float ao, float vis){ float nl=dot(n,uSun); float w=max(fwidth(nl),.012); float b=smoothstep(-w,w,nl-.08)*vis;',
'  vec3 sh=alb*shadeTint(n); sh+=max(min(alb.r,alb.g)-alb.b,0.)*vec3(.16,.03,-.03); sh=mix(sh,sh*vec3(.74,.64,.80),smoothstep(.78,.30,ao));',
'  vec3 li=alb*uLit*mix(.84,1.,smoothstep(.25,.7,ao)); li+=(vec3(1.,.95,.78)-li)*.13*smoothstep(-w,w,nl-.80); return mix(sh,li,b); }',
'vec3 haze(vec3 c, vec3 p){ float d=length(p-uCam); float f=smoothstep(uFogP.x,uFogP.y,d)*uFogP.z; return mix(c,uFogC,f); }'].join('\n');
var PREC='precision highp float; precision highp int; precision highp sampler2DShadow;\n';
K.uni=function(more){ var o={}, k; for(k in U)o[k]=U[k]; if(more)for(k in more)o[k]=more[k]; return o; };
K.mat=function(o){ var m=new T.ShaderMaterial({ glslVersion:T.GLSL3, uniforms:K.uni(o.u), vertexShader:PREC+o.vs, fragmentShader:PREC+o.fs, side:o.side==null?T.FrontSide:o.side, transparent:!!o.tr, depthWrite:o.dw!==false, depthTest:o.dt!==false, defines:o.def||{} }); m.color=new T.Color(1,1,1); m.emissive=new T.Color(0,0,0);   /* unused by the shader: for game code that expects them */
  m.extensions.derivatives=true; if(o.po){ m.polygonOffset=true; m.polygonOffsetFactor=o.po; m.polygonOffsetUnits=o.po; } return m; };

/* ---- any flat or textured surface: a Lambert material (so .color, .map, .emissive, .opacity work as ever), its light replaced ---- */
function patch(sh){
  for(var k in U)sh.uniforms[k]=U[k];
  sh.vertexShader='varying vec3 vWP;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vec4 wpT=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wpT=instanceMatrix*wpT;\n#endif\n vWP=(modelMatrix*wpT).xyz;');
  sh.fragmentShader='precision highp sampler2DShadow;\nvarying vec3 vWP;\n'+LIGHT+'\n'+sh.fragmentShader
    .replace(/vec3 outgoingLight = [^;]+;/,'vec3 wN=inverseTransformDirection(normal,viewMatrix); vec3 outgoingLight=toon(diffuseColor.rgb,wN,vWP,1.,sunVis(vWP,wN))+totalEmissiveRadiance;')
    .replace('#include <fog_fragment>','gl_FragColor.rgb=haze(gl_FragColor.rgb,vWP);');
}
K.lambert=function(p){ var m=new T.MeshLambertMaterial(p); if(!K.on)return m; m.onBeforeCompile=patch; m.customProgramCacheKey=function(){ return 'tk1'; }; return m; };

/* ---- packed props ---- */
var PVS=[
'in vec3 nrm; in vec4 col; in vec4 prm; out vec3 vP; out vec3 vN; out vec4 vC; out vec4 vM; uniform float uTime,uWind;',
'#ifdef HULL','in vec3 hull; uniform vec2 uRes; uniform float uInk;','#endif',
'#ifdef USE_INSTANCING_COLOR','#endif',
'void main(){ vec4 p=vec4(position,1.); vec3 n=nrm; mat4 M=modelMatrix;',
'#ifdef USE_INSTANCING','M=modelMatrix*instanceMatrix;','#endif',
' p=M*p; n=normalize(mat3(M)*n); vec3 c=col.rgb;',
'#ifdef USE_INSTANCING_COLOR',' c*=instanceColor;','#endif',
' if(prm.y>0.){ float k=prm.y*uWind; p.x+=k*(sin(uTime*1.9+p.x*.45+p.y*.5)*.09+sin(uTime*1.1+p.x*.11)*.10); p.z+=k*cos(uTime*1.5+p.z*.5+p.y*.6)*.07; }',
' vP=p.xyz; vN=n; vC=vec4(c,col.a); vM=prm; vec4 q=projectionMatrix*viewMatrix*p;',
'#ifdef HULL',' vec3 h=normalize(mat3(M)*hull); vec4 e=projectionMatrix*viewMatrix*vec4(p.xyz+h*.05,1.); vec2 d=(e.xy/e.w-q.xy/q.w)*uRes; float l=length(d); d=l>1e-5?d/l:vec2(0.);',
' float px=clamp(uInk*uRes.y*.050/q.w,.6,uRes.y*.0055)*prm.w; q.xy+=d*px*2./uRes*q.w; q.z+=.0004*q.w;','#endif',
' gl_Position=q; }'].join('\n');
var GLOSS='vec3 gloss(vec3 c, vec3 n, vec3 p, float k, float vis){ vec3 V=normalize(cameraPosition-p); vec3 R=reflect(-V,n); float w=max(fwidth(R.y),.01); float sky=smoothstep(-w,w,R.y-.34-.06*sin(R.x*5.)); c=mix(c,c*.86+vec3(1.,.90,.74)*.17,sky*k*.55); float s=dot(n,normalize(uSun+V)); float g=max(fwidth(s),.002); return mix(c,vec3(1.,.985,.93),smoothstep(-g,g,s-mix(.9975,.986,k))*mix(.30,1.,vis)*smoothstep(.05,.3,k)); }\n';
K.GLOSS=GLOSS;
var RIM='vec3 rim(vec3 c, vec3 alb, vec3 n, vec3 p, float k, float vis){ vec3 V=normalize(cameraPosition-p); float f=1.-max(dot(n,V),0.); float g=max(fwidth(f),.02); float side=smoothstep(.15,.45,dot(n,normalize(vec3(.75,.45,-.55)))); return c+(alb*vec3(.55,.42,.22)+vec3(.20,.14,.05))*smoothstep(-g,g,f-.58)*side*k; }\n';
K.RIM=RIM;
var PFS=LIGHT+GLOSS+RIM+[
'in vec3 vP; in vec3 vN; in vec4 vC; in vec4 vM; out vec4 o; uniform vec4 uFlash;',
'void main(){ vec3 n=normalize(vN); float vis=sunVis(vP,n); vec3 c=toon(vC.rgb,n,vP,vC.a,vis); if(vM.x>.05) c=gloss(c,n,vP,vM.x,vis); c=rim(c,vC.rgb,n,vP,.55,vis); c=mix(c,vC.rgb*1.06,vM.z); c=mix(c,uFlash.rgb,uFlash.a); o=vec4(haze(c,vP),1.); }'].join('\n');
var HFS=LIGHT+'in vec3 vP; in vec3 vN; in vec4 vC; in vec4 vM; out vec4 o; uniform vec3 uInkC; void main(){ if(vM.w<.02) discard; vec3 c=mix(uInkC,vC.rgb*vec3(.40,.27,.36),.42); o=vec4(haze(c,vP),1.); }';
K.makeMats=function(){ var F={uFlash:{value:new T.Vector4(1,1,1,0)}}; K.prop=K.mat({vs:PVS,fs:PFS,u:F}); K.propInk=K.mat({vs:PVS,fs:HFS,def:{HULL:1},side:T.BackSide}); K.propIn=K.mat({vs:PVS,fs:PFS,u:F}); K.propInkIn=K.mat({vs:PVS,fs:HFS,def:{HULL:1},side:T.BackSide}); };
function A(a,n,norm){ return new T.BufferAttribute(a,n,!!norm); }
K.lib={};
/* props.json: 24 bytes a vertex (position i16, normal i8, hull i8, colour u8 + shade, prm u8) */
K.load=function(j){ var s=atob(j.data), n=s.length, u=new Uint8Array(n), i, k; for(i=0;i<n;i++)u[i]=s.charCodeAt(i);
  for(k in j.meta){ var e=j.meta[k], N=e.n, d=new DataView(u.buffer,e.vo,N*24), p=new Float32Array(N*3), nn=new Int8Array(N*4), h=new Int8Array(N*4), c=new Uint8Array(N*4), m=new Uint8Array(N*4), q;
    for(i=0;i<N;i++){ var o=i*24; for(q=0;q<3;q++){ p[i*3+q]=d.getInt16(o+q*2,true)/e.Q; nn[i*4+q]=d.getInt8(o+6+q); h[i*4+q]=d.getInt8(o+9+q); } for(q=0;q<4;q++){ c[i*4+q]=d.getUint8(o+12+q); m[i*4+q]=d.getUint8(o+16+q); } }
    var ib=u.buffer.slice(e.io,e.io+e.ni*(e.big?4:2)); K.lib[k]=K.geo(p,nn,c,m,h,e.big?new Uint32Array(ib):new Uint16Array(ib)); } };
K.geo=function(p,n,c,m,h,ix){ var g=new T.BufferGeometry(); g.setAttribute('position',A(p,3)); g.setAttribute('nrm',A(n,4,true)); g.setAttribute('col',A(c,4,true)); g.setAttribute('prm',A(m,4,true)); g.setAttribute('hull',A(h,4,true)); g.setIndex(A(ix,1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g; };
function noRay(){}
/* a prop as one mesh with its outline */
K.make=function(geo, ink){ var g=typeof geo==='string'?K.lib[geo]:geo; if(!g)return null; if(typeof geo==='string')g.userData.keep=true;
  var m=new T.Mesh(g,K.prop); if(ink!==false){ var h=new T.Mesh(g,K.propInk); h.raycast=noRay; h.userData.ink=true; m.add(h); } K.cast(m); return m; };
K.cast=function(m){ m.layers.enable(1); return m; };

/* ---- a small builder: rounded boxes, tubes, balls and leaves joined into one prop mesh at run time ---- */
function hex(h){ return typeof h==='number'?[(h>>16)&255,(h>>8)&255,h&255]:h; }
K.B=function(){ this.p=[]; this.n=[]; this.c=[]; this.m=[]; this.i=[]; };
K.B.prototype={
  v:function(p,n,c,pr){ this.p.push(p[0],p[1],p[2]); this.n.push(n[0],n[1],n[2]); this.c.push(c[0],c[1],c[2]); this.m.push(pr[0],pr[1],pr[2],pr[3]); return this.p.length/3-1; },
  box:function(c,h,col,o){ o=o||{}; col=hex(col); var b=Math.min(o.r==null?0.09:o.r,h[0]*0.48,h[1]*0.48,h[2]*0.48), yaw=o.yaw||0, rz=o.rz||0, rx=o.rx||0, tap=o.tap||1, pr=[o.gloss||0,o.sway||0,o.glow||0,o.line==null?0.8:o.line], me=this, i, j;
    function rot(p){ var a,s; if(rx){ a=Math.cos(rx); s=Math.sin(rx); p=[p[0],p[1]*a-p[2]*s,p[1]*s+p[2]*a]; } if(rz){ a=Math.cos(rz); s=Math.sin(rz); p=[p[0]*a-p[1]*s,p[0]*s+p[1]*a,p[2]]; } if(yaw){ a=Math.cos(yaw); s=Math.sin(yaw); p=[p[0]*a+p[2]*s,p[1],-p[0]*s+p[2]*a]; } return p; }
    function cl(x,m){ return x<-m?-m:x>m?m:x; }
    var S=[[],[],[]]; for(i=0;i<3;i++)S[i]=[-h[i],-h[i]+b,h[i]-b,h[i]];
    function vert(q,fn){ var k=q[1]>0?tap:1, inn=[cl(q[0],h[0]-b),cl(q[1],h[1]-b),cl(q[2],h[2]-b)], d=[q[0]-inn[0],q[1]-inn[1],q[2]-inn[2]], l=Math.sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])||1; d=[d[0]/l,d[1]/l,d[2]/l];
      var p=rot([(inn[0]+d[0]*b)*k,inn[1]+d[1]*b,(inn[2]+d[2]*b)*k]), n=rot(d); return me.v([p[0]+c[0],p[1]+c[1],p[2]+c[2]],n,col,pr); }
    var F=[[0,1,2,1],[1,0,2,-1],[1,2,0,1],[2,1,0,-1],[2,0,1,1],[0,2,1,-1]];
    for(var f=0;f<6;f++){ var a=F[f][0],e=F[f][1],w=F[f][2],s=F[f][3], id=[]; for(i=0;i<4;i++)for(j=0;j<4;j++){ var q=[0,0,0]; q[a]=S[a][i]; q[e]=S[e][j]; q[w]=s*h[w]; id.push(vert(q)); }
      for(i=0;i<3;i++)for(j=0;j<3;j++){ var A0=id[i*4+j],B0=id[(i+1)*4+j],C0=id[(i+1)*4+j+1],D0=id[i*4+j+1]; me.i.push(A0,B0,C0,A0,C0,D0); } }
    return this; },
  tube:function(a,b,ra,rb,n,col,o){ o=o||{}; col=hex(col); var pr=[o.gloss||0,o.sway||0,o.glow||0,o.line==null?0.8:o.line], d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], L=Math.sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])||1, w=[d[0]/L,d[1]/L,d[2]/L], u=Math.abs(w[1])<0.9?[w[2],0,-w[0]]:[1,0,0], l=Math.sqrt(u[0]*u[0]+u[1]*u[1]+u[2]*u[2]); u=[u[0]/l,u[1]/l,u[2]/l]; var v=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]], i, k, R=[[],[]], e=Math.min(ra,rb,0.12)*0.6, st=[[a,ra-e,-1,0],[a,ra,0,e],[b,rb,0,-e],[b,rb-e,1,0]], ids=[], me=this;
    for(k=0;k<4;k++){ ids[k]=[]; for(i=0;i<n;i++){ var t=i/n*6.28318, x=Math.cos(t), y=Math.sin(t), rr=st[k][1], ax=st[k][2], of=st[k][3], nn=[0,1,2].map(function(q){ return (u[q]*x+v[q]*y)*(ax?0.7:1)+w[q]*ax*0.7; }); ids[k].push(me.v([0,1,2].map(function(q){ return st[k][0][q]+(u[q]*x+v[q]*y)*rr+w[q]*of; }),nn,col,pr)); } }
    for(k=0;k<3;k++)for(i=0;i<n;i++){ var j=(i+1)%n; me.i.push(ids[k][i],ids[k][j],ids[k+1][j],ids[k][i],ids[k+1][j],ids[k+1][i]); }
    if(o.cap!==false){ var cc=hex(o.cap||col), c0=me.v(a,[-w[0],-w[1],-w[2]],cc,pr), c1=me.v(b,w,cc,pr), r0=[], r1=[]; for(i=0;i<n;i++){ var P0=me.p.slice(ids[0][i]*3,ids[0][i]*3+3), P1=me.p.slice(ids[3][i]*3,ids[3][i]*3+3); r0.push(me.v(P0,[-w[0],-w[1],-w[2]],cc,pr)); r1.push(me.v(P1,w,cc,pr)); } for(i=0;i<n;i++){ j=(i+1)%n; me.i.push(c0,r0[j],r0[i],c1,r1[i],r1[j]); } }
    return this; },
  ball:function(c,r,col,o){ o=o||{}; col=hex(col); var n=o.n||10,k=o.k||7,pr=[o.gloss||0,o.sway||0,o.glow||0,o.line==null?0.8:o.line],i,j,id=[], sx=o.sx||1, sy=o.sy||1, sz=o.sz||1; for(j=0;j<=k;j++)for(i=0;i<n;i++){ var a=i/n*6.28318+j*0.3,b=-1.5708+j/k*3.14159,q=[Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a)], nn=[q[0]/sx,q[1]/sy,q[2]/sz], l=Math.sqrt(nn[0]*nn[0]+nn[1]*nn[1]+nn[2]*nn[2]); id.push(this.v([c[0]+q[0]*r*sx,c[1]+q[1]*r*sy,c[2]+q[2]*r*sz],[nn[0]/l,nn[1]/l,nn[2]/l],col,pr)); }
    for(j=0;j<k;j++)for(i=0;i<n;i++){ var a0=id[j*n+i],b0=id[j*n+(i+1)%n],c0=id[(j+1)*n+(i+1)%n],d0=id[(j+1)*n+i]; if(j>0)this.i.push(a0,c0,b0); if(j<k-1)this.i.push(a0,d0,c0); } return this; },
  /* a thick little leaf: closed, so it can be cut */
  leaf:function(c,d,len,w,col,o){ o=o||{}; col=hex(col); var l=Math.sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]); d=[d[0]/l,d[1]/l,d[2]/l]; var u=[d[2],0,-d[0]], ul=Math.sqrt(u[0]*u[0]+u[2]*u[2]); u=ul<0.01?[1,0,0]:[u[0]/ul,0,u[2]/ul]; var n=[u[1]*d[2]-u[2]*d[1],u[2]*d[0]-u[0]*d[2],u[0]*d[1]-u[1]*d[0]], N=o.seg||6, row=[], pr=[0.35,o.sway||0,0,o.line==null?0.6:o.line], dr=o.droop==null?0.25:o.droop, th=o.th||0.16, dk=[col[0]*0.8|0,col[1]*0.8|0,col[2]*0.8|0], me=this;
    function at(t,s,k){ return [0,1,2].map(function(i){ return c[i]+d[i]*len*t+u[i]*w*s+n[i]*w*k-(i===1?len*dr*t*t:0); }); }
    for(var i=0;i<=N;i++){ var t=i/N, ww=Math.sin(3.14159*Math.pow(t*0.97+0.03,o.pow||0.7)); if(i===N)ww=0.02; row.push([at(t,-ww,th),at(t,0,th*0.3),at(t,ww,th),at(t,0,-th*2.4*ww)]); }
    for(i=0;i<N;i++)for(var k=0;k<4;k++){ var nn=k<2?[n[0]+(k?1:-1)*u[0]*0.35,n[1]+(k?1:-1)*u[1]*0.35,n[2]+(k?1:-1)*u[2]*0.35]:[-n[0],-n[1],-n[2]], cc=k<2?(k?col:[Math.min(255,col[0]*1.12)|0,Math.min(255,col[1]*1.10)|0,col[2]]):dk, q=[row[i][k],row[i][(k+1)%4],row[i+1][(k+1)%4],row[i+1][k]].map(function(p){ return me.v(p,nn,cc,pr); }); me.i.push(q[0],q[1],q[2],q[0],q[2],q[3]); } return this; },
  geo:function(){ var N=this.p.length/3, n=new Int8Array(N*4), h=new Int8Array(N*4), c=new Uint8Array(N*4), m=new Uint8Array(N*4), i, k, W={};
    /* outline directions welded by place, so a hard edge never splits its line */
    var key=[]; for(i=0;i<N;i++){ var kk=Math.round(this.p[i*3]*500)+','+Math.round(this.p[i*3+1]*500)+','+Math.round(this.p[i*3+2]*500); key.push(kk); var w=W[kk]||(W[kk]=[0,0,0]); w[0]+=this.n[i*3]; w[1]+=this.n[i*3+1]; w[2]+=this.n[i*3+2]; }
    for(i=0;i<N;i++){ var x=this.n[i*3],y=this.n[i*3+1],z=this.n[i*3+2],l=Math.sqrt(x*x+y*y+z*z)||1, g=W[key[i]], gl=Math.sqrt(g[0]*g[0]+g[1]*g[1]+g[2]*g[2]); if(gl<1e-4){ g=[x,y,z]; gl=l; } n[i*4]=x/l*127; n[i*4+1]=y/l*127; n[i*4+2]=z/l*127; for(k=0;k<3;k++){ h[i*4+k]=g[k]/gl*127; c[i*4+k]=this.c[i*3+k]; } c[i*4+3]=255; for(k=0;k<4;k++)m[i*4+k]=Math.max(0,Math.min(255,this.m[i*4+k]*255)); }
    return K.geo(new Float32Array(this.p),n,c,m,h,N>65535?new Uint32Array(this.i):new Uint16Array(this.i)); }
};
/* a rounded box that keeps BoxGeometry's parameters (colliders and tests read them); smooth normals, so TK.ink fits it */
K.rbox=function(w,h,d,r){ var b=new K.B(); b.box([0,0,0],[w/2,h/2,d/2],0xffffff,{r:r==null?0.14:r}); var g=new T.BufferGeometry(), P=new Float32Array(b.p), N=new Float32Array(b.n), uv=new Float32Array(P.length/3*2); g.setAttribute('position',A(P,3)); g.setAttribute('normal',A(N,3)); g.setAttribute('uv',A(uv,2)); g.setIndex(b.i); g.type='BoxGeometry'; g.parameters={width:w,height:h,depth:d}; g.userData.r=r; g.computeBoundingSphere(); return g; };
/* a stack of planks as one plain geometry with BoxGeometry's parameters; uv follows the grain */
K.planks=function(w,h,d,n,r){ var b=new K.B(), i, g=new T.BufferGeometry(); for(i=0;i<n;i++)b.box([0,-h/2+(i+0.5)*h/n,0],[w/2-(i%2?0.05:0),h/n/2-0.035,d/2-(i%2?0.05:0)],0xffffff,{r:r||0.16}); var P=new Float32Array(b.p), N=new Float32Array(b.n), uv=new Float32Array(P.length/3*2); for(i=0;i<P.length/3;i++){ var x=P[i*3],y=P[i*3+1],z=P[i*3+2], k=Math.floor((y+h/2)/h*n); uv[i*2]=(Math.abs(N[i*3])>0.6?z:x)/6+k*0.37; uv[i*2+1]=(Math.abs(N[i*3+1])>0.6?z:y)/6+k*0.21; } g.setAttribute('position',A(P,3)); g.setAttribute('normal',A(N,3)); g.setAttribute('uv',A(uv,2)); g.setIndex(b.i); g.type='BoxGeometry'; g.parameters={width:w,height:h,depth:d}; g.userData.r=1; g.computeBoundingSphere(); return g; };
/* drawn wood grain, pale, to multiply any colour */
K.grain=function(){ if(K._gr)return K._gr; var c=document.createElement('canvas'); c.width=c.height=256; var g=c.getContext('2d'), i, x; g.fillStyle='#fff'; g.fillRect(0,0,256,256); for(i=0;i<26;i++){ var y=i*10+((i*37)%7), a=(i*53%10)/10; g.strokeStyle='rgba(90,40,60,'+(0.10+0.12*a)+')'; g.lineWidth=1.5+a*3; g.beginPath(); for(x=0;x<=256;x+=16)g.lineTo(x,y+Math.sin(x/256*6.283*(1+i%2)+i)*3); g.stroke(); } [[70,64],[190,170]].forEach(function(k){ for(i=3;i>0;i--){ g.strokeStyle='rgba(90,40,60,.22)'; g.lineWidth=2.5; g.beginPath(); g.ellipse(k[0],k[1],i*7,i*4,0,0,6.3); g.stroke(); } }); var t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=4; return (K._gr=t); };
/* a painted picture drawn flatter: fewer steps of light, softened, sunk into the haze. For far backdrops */
K.flat=function(m, amt, mix, col){ var cu={value:col?V3(col[0],col[1],col[2]):U.uFogC.value}; m.onBeforeCompile=function(sh){ sh.uniforms.uFar=cu; sh.fragmentShader='uniform vec3 uFar;\n'+sh.fragmentShader.replace('#include <map_fragment>','vec4 tx=texture2D(map,vUv,'+(amt||1.6).toFixed(1)+'); float lm=dot(tx.rgb,vec3(.3,.59,.11)); float ql=(floor(lm*7.)+smoothstep(.35,.65,fract(lm*7.)))/7.+.04; tx.rgb*=ql/max(lm,.02); tx.rgb=mix(tx.rgb,uFar,'+(mix||0).toFixed(2)+'); diffuseColor*=tx;'); }; m.customProgramCacheKey=function(){ return 'tkflat'+amt+'_'+mix; }; return m; };
/* the outline for plain geometries (their own normals) */
var IVS='out vec3 vP; uniform vec2 uRes; uniform float uInk; uniform float uW,uFront; void main(){ mat4 M=modelMatrix; vec4 p=M*vec4(position,1.); vec4 q=projectionMatrix*viewMatrix*p; vec3 h=normalize(mat3(M)*normal); vec4 e=projectionMatrix*viewMatrix*vec4(p.xyz+h*.05,1.); vec2 d=(e.xy/e.w-q.xy/q.w)*uRes; float l=length(d); d=l>1e-5?d/l:vec2(0.); float px=clamp(uInk*uRes.y*.050/q.w,.6,uRes.y*.0055)*uW; q.xy+=d*px*2./uRes*q.w; q.z+=.0004*uW*q.w; vP=p.xyz; if(uFront>.5) q.z=q.z*.08-.90*q.w; gl_Position=q; }';
var IFS=LIGHT+'in vec3 vP; out vec4 o; uniform vec3 uCol; uniform vec3 uInkC; void main(){ vec3 k=haze(uCol.x<0.?uInkC:uCol,vP); o=vec4(haze(k,vP),1.); }';
var inkM={}; K.inkMat=function(w,col,front){ var k=w.toFixed(2)+(col||'')+(front?'f':''); return inkM[k]||(inkM[k]=K.mat({vs:IVS,fs:IFS,side:T.BackSide,u:{uW:{value:w},uCol:{value:col?V3(col[0],col[1],col[2]):V3(-1,0,0)},uFront:front||{value:0}}})); };
/* col: a rim of another colour; front: a shared {value} that lifts it over everything (the thing you steer) */
K.ink=function(m, w, col, front){ if(!K.on)return m; var h=new T.Mesh(m.geometry,K.inkMat(w||1,col,front)); h.raycast=noRay; h.userData.ink=true; m.add(h); return m; };

/* ---- props by the hundred: one instanced draw a kind, only the stretch of the course the camera can see ---- */
K.Scatter=function(scene){ this.scene=scene; this.k={}; this.at=null; };
K.Scatter.prototype={ add:function(kind,x,y,z,ry,s,opt){ var e=this.k[kind]||(this.k[kind]={L:[]}); var m=new T.Matrix4(), q=new T.Quaternion().setFromEuler(new T.Euler(opt&&opt.rx||0,ry||0,opt&&opt.rz||0)), S=s&&s.length?V3(s[0],s[1],s[2]):V3(s||1,s||1,s||1); m.compose(V3(x,y,z),q,S); e.L.push({x:x,z:z,m:m,t:opt&&opt.tint}); },
  build:function(o){ var n=0,k,i; for(k in this.k){ var e=this.k[k], g=K.lib[k]; if(!g){ continue; } e.L.sort(function(a,b){ return a.x-b.x; }); var span=(o&&o.span)||95, max=1; for(i=0;i<e.L.length;i++){ var j=i; while(j<e.L.length&&e.L[j].x-e.L[i].x<=span)j++; max=Math.max(max,j-i); }
      g.userData.keep=true; e.mesh=new T.InstancedMesh(g,K.propIn,max); e.mesh.frustumCulled=false; e.mesh.raycast=noRay; e.cast=!(o&&o.nocast&&o.nocast[k]); if(e.cast)K.cast(e.mesh); this.scene.add(e.mesh); n++;
      if(!(o&&o.noink&&o.noink[k])){ e.ink=new T.InstancedMesh(g,K.propInkIn,max); e.ink.frustumCulled=false; e.ink.raycast=noRay; e.ink.instanceMatrix=e.mesh.instanceMatrix; this.scene.add(e.ink); } e.mesh.count=0; if(e.ink)e.ink.count=0; } this.at=null; return this; },
  /* call each frame: refills only when the view has moved a few units */
  view:function(x0,x1,far){ if(this.at&&Math.abs(this.at[0]-x0)<3&&Math.abs(this.at[1]-x1)<3)return; this.at=[x0,x1]; for(var k in this.k){ var e=this.k[k]; if(!e.mesh)continue; var n=0, L=e.L; for(var i=0;i<L.length;i++){ var a=L[i], ex=Math.max(4,-a.z*(far||0.45)); if(a.x<x0-ex-4||a.x>x1+ex+4)continue; if(n<e.mesh.instanceMatrix.count)e.mesh.setMatrixAt(n++,a.m); } e.mesh.count=n; if(e.ink)e.ink.count=n; e.mesh.instanceMatrix.needsUpdate=true; } },
  drop:function(){ for(var k in this.k){ var e=this.k[k]; if(e.mesh){ this.scene.remove(e.mesh); e.mesh.dispose(); } if(e.ink){ this.scene.remove(e.ink); e.ink.dispose(); } } this.k={}; } };

/* ---- one sun shadow ---- */
var sh=null;
function shInit(size){ if(sh){ sh.rt.depthTexture.dispose(); sh.rt.dispose(); } var rt=new T.WebGLRenderTarget(size,size,{minFilter:T.NearestFilter,magFilter:T.NearestFilter}); rt.depthTexture=new T.DepthTexture(size,size,T.UnsignedIntType); rt.depthTexture.format=T.DepthFormat; rt.depthTexture.minFilter=rt.depthTexture.magFilter=T.LinearFilter;
  sh={ rt:rt, size:size, cam:(sh&&sh.cam)||new T.OrthographicCamera(-20,20,20,-20,1,160), mat:(sh&&sh.mat)||new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false}), cmp:false }; sh.cam.layers.set(1); U.uShT.value=rt.depthTexture; U.uShS.value=1/size; }
var _m=new T.Matrix4(), _v=V3(0,0,0);
K.shadow=function(r,scene,cx,cy,cz,hw,hh){ if(!sh||(K.q>=3&&sh.cmp)){ U.uShO.value=0; return; }   /* on the last step one small map is still drawn once: a shadow sampler with no map bound makes the whole draw fail */ var c=sh.cam, s=U.uSun.value; hh=hh||hw; if(c.right!==hw||c.top!==hh){ c.left=-hw; c.right=hw; c.top=hh; c.bottom=-hh; c.updateProjectionMatrix(); }
  c.up.set(0,1,0); c.position.set(cx+s.x*80,cy+s.y*80,cz+s.z*80); c.lookAt(cx,cy,cz); c.updateMatrixWorld();
  /* hold the map still on its own grid, so edges never crawl */
  var tx=2*hw/sh.size, ty=2*hh/sh.size; _v.set(cx,cy,cz).applyMatrix4(c.matrixWorldInverse); var ox=_v.x, rx=V3(c.matrixWorld.elements[0],c.matrixWorld.elements[1],c.matrixWorld.elements[2]), ry=V3(c.matrixWorld.elements[4],c.matrixWorld.elements[5],c.matrixWorld.elements[6]), a=c.position.dot(rx), b=c.position.dot(ry); c.position.addScaledVector(rx,Math.round(a/tx)*tx-a).addScaledVector(ry,Math.round(b/ty)*ty-b); c.updateMatrixWorld();
  var ov=scene.overrideMaterial, bg=scene.background, rt=r.getRenderTarget(); scene.overrideMaterial=sh.mat; scene.background=null; U.uShT.value=null; r.setRenderTarget(sh.rt); r.clear(); r.render(scene,c); r.setRenderTarget(rt); scene.overrideMaterial=ov; scene.background=bg; U.uShT.value=sh.rt.depthTexture;
  if(!sh.cmp){ var p=r.properties.get(sh.rt.depthTexture), gl=r.getContext(); if(p&&p.__webglTexture){ r.state.bindTexture(gl.TEXTURE_2D,p.__webglTexture); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR); r.state.unbindTexture(); sh.cmp=true; } }
  U.uShM.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse); U.uShO.value=K.q>=3?0:K.shOp==null?1:K.shOp; };

/* ---- drops, splats, stars: camera facing, one instanced draw, no textures ---- */
var DROP='float dropD(vec2 q,float s){ if(s>.001) return length(q)-.86; float t=clamp((q.x+1.)*.5,0.,1.); float hw=.72*sqrt(max(0.,1.-pow(abs(t-.62)/(t>.62?.38:.62),2.)))*mix(.55,1.,smoothstep(0.,.7,t)); return abs(q.y)-hw; }\n';
var FXN=380;
function FX(){ var g=new T.InstancedBufferGeometry(); g.setAttribute('position',A(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)); g.setIndex([0,1,2,0,2,3]); this.a=new Float32Array(FXN*4); this.b=new Float32Array(FXN*4); this.d=new Float32Array(FXN*4); var me=this; ['i0','i1','i2'].forEach(function(n,k){ var at=new T.InstancedBufferAttribute([me.a,me.b,me.d][k],4); at.setUsage(T.DynamicDrawUsage); g.setAttribute(n,at); });
  g.instanceCount=0; this.g=g; this.L=[]; this.floor=null; this.m=new T.Mesh(g,K.mat({ vs:FVS, fs:FFS, tr:true, dw:false })); this.m.frustumCulled=false; this.m.raycast=noRay; this.m.renderOrder=12;
  /* liquid: every drop's dark edge is laid down first, then every drop's colour, so drops that touch run into one shape */
  this.m2=new T.Mesh(g,K.mat({ vs:FVS, fs:'in vec2 vQ; in vec4 vC; flat in vec3 vS; in vec3 vP; out vec4 o; '+LIGHT+DROP+'void main(){ if(vS.x>.5||vS.y<0.) discard; float d=dropD(vQ,vS.y), w=fwidth(d), a=smoothstep(w,-w,d); if(a<.02) discard; o=vec4(haze(vC.rgb*vec3(.50,.32,.42),vP),a); }', tr:true, dw:false })); this.m2.frustumCulled=false; this.m2.raycast=noRay; this.m2.renderOrder=11; this.m2.visible=false; }
/* i0 xyz size | i1 rgb life(1..0) | i2 shape, angle, stretch, seed */
var FVS='in vec4 i0; in vec4 i1; in vec4 i2; out vec2 vQ; out vec4 vC; flat out vec3 vS; out vec3 vP; void main(){ vQ=position.xy; vC=i1; vS=i2.xwy; vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); vec2 q=position.xy; q.x*=1.+i2.z; q.y/=1.+i2.z*.35; if(i2.x>8.5){ vP=i0.xyz+vec3(q.x,0.,q.y)*i0.w; } else { float ra=(i2.x>.5&&i2.x<1.5)?0.:i2.y; float c=cos(ra),s=sin(ra); q=vec2(q.x*c-q.y*s,q.x*s+q.y*c)*i0.w; vP=i0.xyz+rt*q.x+up*q.y; } gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }';
var FFS=LIGHT+[DROP+'in vec2 vQ; in vec4 vC; flat in vec3 vS; in vec3 vP; out vec4 o; float h1(float x){ return fract(sin(x*91.7+vS.y*37.1)*4731.3); }',
'void main(){ float r=length(vQ), a=0., w=fwidth(r)*1.2; vec3 c=vC.rgb; float L=vC.a; float sh=vS.x; vec3 dk=c*vec3(.60,.42,.50);',
' if(sh<.5){ /* a drop, without its edge (that went down first): one glint */ float d=dropD(vQ,vS.y)+(vS.y>.001?.17:.15); w=fwidth(d); a=smoothstep(w,-w,d); if(vS.y>.001){ c=mix(c,vec3(1.,.98,.93),smoothstep(w,-w,length((vQ-vec2(-.28,.30))*vec2(1.,1.25))-.13)*step(.80,vS.y)); } else { c=mix(c,c*vec3(.86,.74,.82),smoothstep(-w,w,-vQ.y-.16)); c=mix(c,vec3(1.,.98,.93),smoothstep(w,-w,length((vQ-vec2(.30,.24))*vec2(1.,1.5))-.15)); } }',
' else if(sh<1.5){ /* a splash, one body of liquid: a torn sheet of pointed streaks thrown from both ends of a cut (vS.z its angle), webbed at the root, tearing into drops as it thins */ float t=1.-L, e=1.-pow(1.-t,4.), A=vS.z; vec2 ct=vec2(cos(A),sin(A)); float D=9., k=.085*(1.-t*.7); for(float i=0.;i<13.;i+=1.){ float sd=i<8.5?1.:-1.; float n=sd>0.?(i+.5)/9.:(i-8.5)/4.; float up=mix(-.12,1.75,n)+.30*(h1(i)-.5); float b=A+(sd<0.?3.14159:0.); b+=(cos(b)>=0.?1.:-1.)*up; vec2 dr=vec2(cos(b),sin(b)); vec2 o0=ct*sd*.36*(1.-n*.7); float hh=h1(i+4.), len=mix(.16,.62,hh*hh)*(1.15-.35*n)*e; float dropd=.34*t*t*mix(.6,1.2,h1(i+7.)); vec2 p1=o0+dr*len-vec2(0.,dropd); vec2 p0=o0+dr*len*smoothstep(.05,.75,t)*.86-vec2(0.,dropd*.8); vec2 ab=p1-p0; float u=clamp(dot(vQ-p0,ab)/max(dot(ab,ab),1e-4),0.,1.); float w0=.082*(1.-t)*(1.-t)*mix(.7,1.2,h1(i+2.)), w1=mix(.010,.046,h1(i+9.))*(1.-t*t*.8); float wd=mix(w0,w1,sqrt(u))-.05*t*u*(1.-u)*2.; float d=length(vQ-p0-ab*u)-wd; float q=max(k-abs(D-d),0.)/k; D=min(D,d)-q*q*k*.25; } w=fwidth(D); a=smoothstep(w,-w,D); vec2 gr=normalize(vec2(dFdx(D),dFdy(D))+1e-6); float li=dot(gr,normalize(vec2(-.55,.83))); c=mix(c,vec3(1.,.97,.93),smoothstep(.35,.8,li)*smoothstep(-.050,-.012,D)*.55); c=mix(c,c*vec3(.72,.50,.60),smoothstep(-.012-w,-.012+w,D)); a*=.94; }',
' else if(sh<1.6){ /* old burst: rays that reach out and break up */ float an=atan(vQ.y,vQ.x); float n=11.; float k=an/6.28318*n; float id=floor(k+.5); float f=abs(k-id)*2.; id=mod(id,n); float len=mix(.55,1.,h1(id)); float t=1.-L; float R=mix(.30,.52,min(1.,t*3.)); float ray=R+(len*min(1.,.35+t*2.2)-R)*pow(max(0.,1.-f*1.08),1.5); float inn=smoothstep(.30,1.,t)*1.02; float d=max(r-ray,inn-r-.18*h1(id+3.)); float bl=length(vec2(cos((id+.0)/n*6.28318),sin(id/n*6.28318))*(len*.94)*min(1.,.4+t*2.4)-vQ)-.075*L; d=min(d,bl); w=fwidth(d); a=smoothstep(w,-w,d); c=mix(c,vec3(1.,.99,.94),smoothstep(w,-w,r-R*.62*(1.-t*1.6))*.75); c=mix(c,dk,smoothstep(-.035-w,-.035+w,d)*.75); }',
' else if(sh<2.5){ /* four point star */ vec2 q=abs(vQ); float k=q.x*q.y*9.+r; w=fwidth(k); a=smoothstep(.72*L+w,.72*L-w,k); c=mix(vec3(1.),c,smoothstep(.12,.30,k)); }',
' else if(sh<3.5){ /* the slash: a white sliver that thins out */ float t=1.-L; float hw=(1.-vQ.x*vQ.x)*mix(.13,.0,t); float d=abs(vQ.y)-hw; w=fwidth(d); a=smoothstep(w,-w,d)*step(vQ.x,-1.+min(1.,t*5.)*2.); c=mix(vec3(1.),c,smoothstep(hw*.35,hw*.95,abs(vQ.y))); }',
' else if(sh<4.5){ /* ring */ float t=1.-L; float R=mix(.35,.93,1.-pow(1.-t,3.)); float d=abs(r-R)-.11*L; a=smoothstep(w,-w,d); }',
' else if(sh<5.5){ /* puff */ float d=min(min(length(vQ-vec2(-.30,-.18))-.52,length(vQ-vec2(.34,-.22))-.46),length(vQ-vec2(.04,.26))-.56); w=fwidth(d); a=smoothstep(w,-w,d); float k=min(min(length(vQ-vec2(-.24,-.04))-.42,length(vQ-vec2(.38,-.08))-.34),length(vQ-vec2(.08,.36))-.46); c=mix(c*vec3(.84,.78,.88),c,smoothstep(w,-w,k)); }',
' else if(sh<6.5){ /* chip: a small hard slab */ vec2 q=abs(vQ)-vec2(.72,.42); float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.12; w=fwidth(d); a=smoothstep(w,-w,d); c=mix(mix(c,c*1.2+.06,step(0.,vQ.y)),dk,smoothstep(-.16-w,-.16+w,d)); }',
' else if(sh<7.5){ /* petal or leaf */ float d=length(vec2(vQ.x*.95,vQ.y*(1.7+.7*vQ.x)))-.82; w=fwidth(d); a=smoothstep(w,-w,d); c=mix(c,c*vec3(.84,.74,.80),step(vQ.y,0.)); }',
' else if(sh<8.5){ a=smoothstep(1.,0.,r); a=a*a*L; }',
' else { /* a wet splat lying on the ground */ float an=atan(vQ.y,vQ.x); float R=.62+.16*sin(an*3.+vS.y*9.)+.12*sin(an*7.+vS.y*23.); float d=r-R*min(1.,(1.-L)*14.); w=fwidth(d); a=smoothstep(w,-w,d)*smoothstep(0.,.25,L)*.92; float vis=sunVis(vP,vec3(0.,1.,0.)); c=mix(c*shadeTint(vec3(0.,1.,0.)),c,vis); c=mix(c,mix(c,vec3(1.),.65),smoothstep(w,-w,length(vQ-vec2(-.16,-.22))-.13)); }',
' if(a<.02) discard; o=vec4(haze(c,vP),a); }'].join('\n');
FX.prototype={
  put:function(o){ if(this.L.length>=FXN)this.L.shift(); o.t=0; this.L.push(o); return o; },
  step:function(dt){ var L=this.L, i, n=0; for(i=L.length-1;i>=0;i--){ var p=L[i]; if(p.wait>0){ p.wait-=dt; continue; } p.t+=dt; if(p.t>=p.life){ L.splice(i,1); continue; } if(p.g){ p.vy-=p.g*dt; } if(p.drag){ var k=Math.pow(p.drag,dt*60); p.vx*=k; p.vy*=k; p.vz*=k; } p.x+=(p.vx||0)*dt; p.y+=(p.vy||0)*dt; p.z+=(p.vz||0)*dt; if(p.rv)p.a+=p.rv*dt;
      if(p.land&&this.floor!=null&&p.y<this.floor+0.05&&p.vy<0){ if(p.s>0.16&&Math.abs(p.z)<9){ p.sh=9; p.y=this.floor+0.03+((i%7)*0.004); p.vx=p.vy=p.vz=0; p.g=0; p.land=false; p.t=0; p.life=1.5; p.s*=2.1; p.st=0; p.g2=0; } else { L.splice(i,1); } } }
    for(i=0;i<L.length&&n<FXN;i++){ p=L[i]; if(p.wait>0)continue; var u=p.t/p.life, s=p.s*(p.grow?(1+p.grow*(1-Math.pow(1-u,3))):1), st=p.st||0, an=p.a||0; if(p.sh===0){ var sp=Math.sqrt(p.vx*p.vx+p.vy*p.vy); if(p.seed>0.001){ an=Math.atan2(p.vy,p.vx); st=Math.min(0.30,sp*0.014); if(p.seed>=0.8)an=st=0; } else { an=Math.atan2(p.vy,p.vx); st=Math.min(0.85,sp*0.042); } s*=u>0.55?Math.sqrt((1-u)/0.45):1; } else if(p.fade)s*=u>0.7?(1-u)/0.3:1;
      this.a[n*4]=p.x; this.a[n*4+1]=p.y; this.a[n*4+2]=p.z; this.a[n*4+3]=s; this.b[n*4]=p.c[0]; this.b[n*4+1]=p.c[1]; this.b[n*4+2]=p.c[2]; this.b[n*4+3]=1-u; this.d[n*4]=p.sh; this.d[n*4+1]=an; this.d[n*4+2]=st; this.d[n*4+3]=p.seed||0; n++; }
    this.g.instanceCount=n; this.m.visible=this.m2.visible=n>0; if(n){ var at=this.g.attributes; at.i0.needsUpdate=at.i1.needsUpdate=at.i2.needsUpdate=true; at.i0.updateRange.count=at.i1.updateRange.count=at.i2.updateRange.count=n*4; } },
  clear:function(){ this.L=[]; this.g.instanceCount=0; } };
K.rgb=function(h){ return [((h>>16)&255)/255,((h>>8)&255)/255,(h&255)/255]; };

/* a small tiling noise every ground pattern reads (4 independent fields) */
function noiseTex(){ var N=128, d=new Uint8Array(N*N*4), ch, x, y; function field(seed,f){ var s=seed, R=[]; for(var i=0;i<f*f;i++){ s=(Math.imul(s,1103515245)+12345)&0x7fffffff; R.push(s/0x7fffffff); } return function(u,v){ u*=f; v*=f; var a=Math.floor(u),b=Math.floor(v),p=u-a,q=v-b; p=p*p*(3-2*p); q=q*q*(3-2*q); function g(i,j){ return R[((j%f+f)%f)*f+((i%f+f)%f)]; } return (g(a,b)*(1-p)+g(a+1,b)*p)*(1-q)+(g(a,b+1)*(1-p)+g(a+1,b+1)*p)*q; }; }
  for(ch=0;ch<4;ch++){ var A1=field(11+ch*7,5+ch),B1=field(31+ch*5,11+ch*2),C1=field(71+ch*3,23+ch); for(y=0;y<N;y++)for(x=0;x<N;x++)d[(y*N+x)*4+ch]=255*(A1(x/N,y/N)*0.55+B1(x/N,y/N)*0.3+C1(x/N,y/N)*0.15); }
  var t=new T.DataTexture(d,N,N,T.RGBAFormat); t.wrapS=t.wrapT=T.RepeatWrapping; t.minFilter=T.LinearMipmapLinearFilter; t.magFilter=T.LinearFilter; t.generateMipmaps=true; t.needsUpdate=true; return t; }

/* ---- sharpness that looks after itself ---- */
var QDPR=[2.4,1.8,1.35,1.0], QPX=[2.3e6,1.5e6,1.0e6,0.62e6], slow=0, seen=0;
K.dpr=function(cssScale,w,h){ var want=Math.min(QDPR[K.q],(window.devicePixelRatio||1))*cssScale, cap=Math.sqrt(QPX[K.q]/(w*h)); return Math.max(0.5,Math.min(want,cap)); };
K.tick=function(dt){ if(!K.auto||document.hidden)return; if(dt>0.2){ slow=0; return; } seen++; if(seen<40)return; slow+=((dt>0.0215)?dt:-dt*0.6); if(slow<0)slow=0; if(slow>1.4&&K.q<3){ slow=0; seen=0; K.setQ(K.q+1); } };
K.setQ=function(q){ K.q=Math.max(0,Math.min(3,q)); try{ sessionStorage.setItem('tk_q',String(K.q)); }catch(e){} if(K.on){ var s=[1536,1024,768,64][K.q]; if(!sh||(K.q<3&&sh.size!==s))shInit(s); } if(K.onQ)K.onQ(K.q); };
K.mood=function(m){ function S(k,v){ if(v)U[k].value.set(v[0],v[1],v[2]); } S('uLit',m.lit); S('uShU',m.up); S('uShD',m.down); S('uFogC',m.fog); S('uInkC',m.ink); if(m.range)U.uFogP.value.set(m.range[0],m.range[1],m.range[2]); if(m.sun){ S('uSun',m.sun); U.uSun.value.normalize(); } K.shOp=m.shadow==null?1:m.shadow; };
K.init=function(r, scene, o){ o=o||{}; if(!r||!r.capabilities||!r.capabilities.isWebGL2)return false; K.r=r; K.scene=scene; K.on=true; K.auto=!!o.auto; var q=o.quality; if(q==null){ q=0; try{ q=+(sessionStorage.getItem('tk_q')||0)||0; }catch(e){} } K.makeMats(); U.uNoise.value=noiseTex(); K.setQ(q); K.fx=new FX(); scene.add(K.fx.m); scene.add(K.fx.m2); r.info.autoReset=false; return true; };
K.frame=function(dt){ U.uTime.value=(U.uTime.value+dt)%3600; if(K.fx)K.fx.step(dt); K.r.info.reset(); };
/* the eye, for the haze: a Lambert material is never told where the camera is */
K.eye=function(cam){ U.uCam.value.setFromMatrixPosition(cam.matrixWorld); };
K.size=function(w,h){ U.uRes.value.set(w,h); };
window.TK=K;
})();
