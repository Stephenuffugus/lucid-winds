/* mouse.js: the field mouse, drawn live. One round body made of soft shapes, traced for every point of a small canvas in the light of the
   garden (same sun, same slant). The page asks for a pose; nothing here knows the rules. ES5 + WebGL1. window.MT_MOUSE */
(function(){
"use strict";
var EL=52*Math.PI/180, CE=Math.cos(EL), SE=Math.sin(EL);
var VS='attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}';
var FS=['precision highp float;varying vec2 v;',
'uniform float uS,uPx,uLid,uSun,uFl;uniform vec3 uC,uSq;uniform vec3 oB,oH,oL,oR,oE,oF1,oF2,oP1,oP2,oS1,oS2,uGz;uniform mat3 mB,mH,mL,mR,mE,mF1,mF2;uniform vec3 uT[9];uniform vec4 uK[4];uniform float uBerry;',
'const vec3 SUN=vec3(.8140,.3624,.4540);',
'float ell(vec3 p,vec3 r){float k=length(p/r);return k<.0001?-min(r.x,min(r.y,r.z)):k*(k-1.)/length(p/(r*r));}',
'float cap(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r,s,h);}',
'float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}',
'float sM(float a,float b,float k){return -sm(-a,-b,k);}',
'float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}',
'float no(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}',
/* parts */
'float dBody(vec3 p){vec3 q=(p-oB)*mB;float d=sm(ell(q-vec3(0.,-.01,.21),vec3(.265,.245,.255)),ell(q-vec3(0.,.02,.47),vec3(.175,.165,.19)),.20);',
' d=sm(d,ell(q-vec3(.185,.09,.11),vec3(.105,.17,.155)),.06);d=sm(d,ell(q-vec3(-.185,.09,.11),vec3(.105,.17,.155)),.06);',
' d=sm(d,cap(p,oS1,oP1,.062,.040),.04);d=sm(d,cap(p,oS2,oP2,.062,.040),.04);return d;}',
'float dHead(vec3 p){vec3 q=(p-oH)*mH;float d=ell(q-vec3(0.,0.,.17),vec3(.262,.245,.225));d=sm(d,cap(q,vec3(0.,.14,.115),vec3(0.,.335,.085),.125,.052),.11);',
' d=sm(d,ell(q-vec3(.125,.13,.075),vec3(.115,.105,.09)),.07);d=sm(d,ell(q-vec3(-.125,.13,.075),vec3(.115,.105,.09)),.07);',
' d=sM(d,-(length(vec3(abs(q.x),q.y,q.z)-vec3(.146,.206,.222))-.066),.02);return d;}',
'float ear(vec3 q){float r=length((q.xz-vec2(0.,.226))/vec2(.252,.268));float bow=.075*r*r;float d=(r-1.)*.235;float t=abs(q.y-bow)-(.026+.014*smoothstep(.70,.95,r));float w=length(max(vec2(d,t),0.))+min(max(d,t),0.)-.018;return sm(w,cap(q,vec3(0.,-.01,-.03),vec3(0.,0.,.06),.055,.05),.05);}',
'float dEar(vec3 p){return min(ear((p-oL)*mL),ear((p-oR)*mR));}',
'float dEye(vec3 p){vec3 q=(p-oH)*mH;q.x=abs(q.x);return length(q-vec3(.146,.200,.222))-.070;}',
'float dNose(vec3 p){vec3 q=(p-oH)*mH;return ell(q-vec3(0.,.392,.098),vec3(.040,.030,.030));}',
'float foot(vec3 q){float d=ell(q-vec3(0.,.07,.03),vec3(.060,.135,.036));d=sm(d,length(q-vec3(.040,.185,.026))-.026,.03);d=sm(d,length(q-vec3(0.,.205,.026))-.027,.03);return sm(d,length(q-vec3(-.040,.185,.026))-.026,.03);}',
'float dSkin(vec3 p){float d=min(foot((p-oF1)*mF1),foot((p-oF2)*mF2));d=min(d,min(length(p-oP1)-.052,length(p-oP2)-.052));return min(d,dNose(p));}',
'float dTail(vec3 p){float d=1e3;for(int i=0;i<8;i++){float f=float(i);d=min(d,cap(p,uT[i],uT[i+1],mix(.040,.014,f/8.),mix(.040,.014,(f+1.)/8.)));}return d;}',
'float dBerry(vec3 p){vec3 q=(p-oE)*mE/uBerry;float k=1.+.42*clamp(q.z/.16,-1.,1.);float d=ell(vec3(q.xy/k,q.z),vec3(.112,.112,.150))*.8*uBerry;return d;}',
'float dLeaf(vec3 p){vec3 q=(p-oE)*mE/uBerry;float a=atan(q.y,q.x);float r=length(q.xy);float s=.075+.065*cos(a*5.);float z=.150-.10*r*r/.02*.10+.02*sin(r*20.);float d=max(r-s,abs(q.z-z)-.010);return uBerry*min(d*.6,cap(q,vec3(0.,0.,.14),vec3(.02,0.,.20),.012,.010));}',
'float map(vec3 p){float d=min(dBody(p),dHead(p));d=min(d,dEar(p));d=min(d,dSkin(p));d=min(d,dTail(p));d=min(d,dEye(p));if(uBerry>.2)d=min(d,min(dBerry(p),dLeaf(p)));return d;}',
'vec3 nor(vec3 p){vec2 e=vec2(.0035,-.0035);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}',
'float shade(vec3 p){float s=1.,t=.05;for(int i=0;i<13;i++){float d=map(p+SUN*t);s=min(s,9.*d/t);t+=clamp(d,.03,.14);if(s<.02||t>1.5)break;}return clamp(s,0.,1.);}',
'float balls(vec3 p){float s=1.;for(int i=0;i<4;i++){if(uK[i].w<=0.)continue;vec3 o=uK[i].xyz-p;float b=dot(o,SUN);if(b<0.)continue;float d=sqrt(max(dot(o,o)-b*b,0.));s*=smoothstep(uK[i].w*.80,uK[i].w*1.12,d);}return s;}',
'void main(){vec3 up=vec3(0.,'+SE.toFixed(6)+','+CE.toFixed(6)+'),bk=vec3(0.,'+(-CE).toFixed(6)+','+SE.toFixed(6)+');',
' vec2 xy=v*uS;vec3 ro=uC+vec3(xy.x,0.,0.)+up*xy.y+bk*2.4,rd=-bk;float t=0.,mn=1e3,tm=0.;float d=0.;bool hit=false;',
' for(int i=0;i<84;i++){vec3 p=ro+rd*t;if(p.z<-.02)break;p=(p-uC)/uSq+uC;d=map(p)*min(uSq.x,uSq.z);if(d<mn){mn=d;tm=t;}if(d<.0022){hit=true;break;}t+=d*.86;if(t>4.8)break;}',
' if(!hit&&mn>uPx*1.6){gl_FragColor=vec4(0.);return;}',
' float al=hit?1.:1.-smoothstep(0.,uPx*1.6,mn);vec3 p=ro+rd*(hit?t:tm);vec3 wp=p;p=(p-uC)/uSq+uC;vec3 n=nor(p);n=normalize(n/uSq);',
' float b=dBody(p),h=dHead(p),e=dEar(p),s=dSkin(p),tl=dTail(p),ey=dEye(p),be=1e3,lf=1e3;if(uBerry>.2){be=dBerry(p);lf=dLeaf(p);}',
' float m=min(min(min(b,h),min(e,s)),min(min(tl,ey),min(be,lf)));vec3 c;float fur=0.,gl=.04,sss=0.;vec3 q;',
' vec3 FA=vec3(.560,.270,.100),FD=vec3(.300,.125,.048),WH=vec3(1.02,.94,.82),PK=vec3(.880,.360,.290);',
' if(m==ey){q=(p-oH)*mH;float sd=q.x<0.?-1.:1.;vec3 c0=vec3(.146*sd,.200,.222);vec3 z=normalize(q-c0);',
'  float lid=z.z*.92+z.y*.25; if(lid>1.05-uLid*1.7||(-lid>1.12-max(uLid-.55,0.)*1.9)){c=FA*.92;fur=.5;}',
'  else{c=vec3(.016,.010,.010);vec3 g=normalize(uGz*vec3(1.,1.,1.));float ir=dot(z,g);c=mix(c,vec3(.085,.038,.018),smoothstep(.55,.95,-dot(z,normalize(vec3(-.35,-.4,.8)))));gl=0.;',
'   vec3 k1=normalize(g+vec3(.36,.0,.42)),k2=normalize(g+vec3(-.34,0.,-.36));float a1=smoothstep(.925,.955,dot(z,k1)),a2=smoothstep(.972,.988,dot(z,k2));c=mix(c,vec3(1.),a1);c=mix(c,vec3(.55,.68,.76),a2*.8);gl=-1.;}}',
' else if(m==be){q=(p-oE)*mE;float a=atan(q.y,q.x);float rw=q.z*26.;float al2=a*4.77+3.14159*mod(floor(rw),2.)*.5*2./2.;vec2 g=vec2(fract(a*1.59+.5*mod(floor(rw),2.))-.5,fract(rw)-.5);float sd=length(g*vec2(1.,.75));c=mix(vec3(.80,.028,.022),vec3(.93,.10,.045),smoothstep(.02,.15,q.z)*.6);c*=mix(.62,1.,smoothstep(.13,.27,sd));c=mix(vec3(.95,.66,.22),c,smoothstep(.10,.16,sd));gl=.55;sss=.25;}',
' else if(m==lf){c=vec3(.150,.360,.075);gl=.15;sss=.3;}',
' else if(m==tl){c=mix(PK*.92,FA*1.05,.32);float rg=0.;gl=.10;sss=.25;}',
' else if(m==s){c=PK*1.04;gl=.14;sss=.35;if(dNose(p)<.003){c=vec3(.80,.215,.205);gl=.6;}}',
' else if(m==e){vec3 ql=(p-oL)*mL,qr=(p-oR)*mR;float l=ear(ql),r=ear(qr);q=l<r?ql:qr;vec3 nl=l<r?n*mL:n*mR;float rr=length((q.xz-vec2(0.,.226))/vec2(.252,.268));float inn=smoothstep(.15,.45,nl.y)*(1.-smoothstep(.80,.93,rr));c=mix(FA*.96,PK*1.02,inn);c=mix(c,PK*.70,inn*(1.-smoothstep(.0,.62,rr))*.75);sss=.95;fur=1.-inn;gl=.03;}',
' else if(m==h){q=(p-oH)*mH;float w=smoothstep(.075,.015,q.z-.22*max(q.y-.12,0.)+(no(p*46.)-.5)*.05);w=max(w,(1.-smoothstep(.055,.085,length(vec3(abs(q.x),q.y,q.z)-vec3(.146,.20,.222))-.004))*.0);c=mix(FA,WH,w);float st=exp(-q.x*q.x*150.)*smoothstep(.14,.30,q.z)*smoothstep(.22,-.1,q.y);c=mix(c,FD,st*.55);c=mix(c,PK*.95,.42*exp(-pow(length(vec3(abs(q.x)-.19,q.y-.18,q.z-.085))*13.,2.)));c=mix(c,FD,.55*smoothstep(.030,.004,abs(length(vec3(abs(q.x),q.y,q.z)-vec3(.146,.200,.222))-.077)));fur=1.;}',
' else{q=(p-oB)*mB;float w=smoothstep(.02,.10,q.y-.02-.35*max(abs(q.x)-.10,0.)+(no(p*46.)-.5)*.06)*smoothstep(.27,.17,abs(q.x));c=mix(FA,WH,w);float st=exp(-q.x*q.x*60.)*smoothstep(.02,-.15,q.y);c=mix(c,FD,st*.5);fur=1.;}',
' if(fur>0.){vec3 f=(m==h)?(p-oH)*mH:(p-oB)*mB;float a=no(f*vec3(78.,78.,20.)),a2=no(f*vec3(34.,34.,13.)+7.);c*=mix(1.,.72+.36*a+.20*a2,fur);n=normalize(n+fur*.30*(vec3(a,no(f*vec3(70.,70.,22.)+3.),a2)-.5));}',
' float ao=1.;ao*=clamp(.35+.65*map(p+n*.07)/.07,0.,1.);ao*=clamp(.45+.55*map(p+n*.18)/.18,0.,1.);ao*=.62+.38*smoothstep(0.,.32,wp.z);',
' float L=dot(n,SUN);float sh=balls(wp)*uSun;float cs=sh>.02?shade(p+n*.012):0.;float df=clamp((L+.18)/1.18,0.,1.)*sh*mix(cs,1.,.08);',
' vec3 sun=vec3(1.62,1.20,.76)*1.62,sky=vec3(.50,.62,.74),bn=vec3(.60,.50,.37);',
' vec3 li=sun*df+(sky*(.55+.45*n.z)+bn*(.5-.5*n.z)*.9)*ao*.74;vec3 col=c*li;',
' float back=clamp(-dot(n,SUN)*.7+.45,0.,1.);col+=c*vec3(1.35,.42,.26)*sss*back*sh*mix(cs,1.,.75)*.95;',
' vec3 V=bk,H=normalize(SUN+V);float sp=pow(max(dot(n,H),0.),gl>.3?70.:22.);col+=sun*sp*max(gl,0.)*sh*cs;float fr=pow(1.-max(dot(n,V),0.),3.);col+=(sky*.30+sun*.42*sh*max(L+.3,0.))*fr*(.25+.75*fur)*.8*ao;',
' if(gl<-.5){col=c*1.02+sky*fr*.30;}',
' col+=uFl*vec3(.25);col=col/(1.+.18*dot(col,vec3(.33)));col=pow(clamp(col,0.,1.),vec3(1./2.2));gl_FragColor=vec4(col*al,al);}'].join('\n');
/* ---- small vector help: rows are the local axes, [x,y,z] */
function norm(a){ var l=Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2])||1; return [a[0]/l,a[1]/l,a[2]/l]; }
function crs(a,b){ return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]; }
function mul(A,B){ var o=[],i,j; for(i=0;i<3;i++)for(j=0;j<3;j++)o.push(A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j]); return o; }
function RX(a){ var c=Math.cos(a),s=Math.sin(a); return [1,0,0,0,c,-s,0,s,c]; }
function RY(a){ var c=Math.cos(a),s=Math.sin(a); return [c,0,s,0,1,0,-s,0,c]; }
function RZ(a){ var c=Math.cos(a),s=Math.sin(a); return [c,-s,0,s,c,0,0,0,1]; }
function ap(M,v){ return [M[0]*v[0]+M[1]*v[1]+M[2]*v[2],M[3]*v[0]+M[4]*v[1]+M[5]*v[2],M[6]*v[0]+M[7]*v[1]+M[8]*v[2]]; }
function add(a,b){ return [a[0]+b[0],a[1]+b[1],a[2]+b[2]]; }
function mix(a,b,t){ return a+(b-a)*t; }
/* ---- a pose: everything the page can ask for. Angles in radians, lengths in stones. face: 0 = looks up the picture (away), PI = at you */
var POSE={face:0, z:0, pitch:.10, roll:0, hy:0, hp:0, hr:0, earL:0, earR:0, earB:0, lid:0, gx:0, gz:0, arm:0, berry:1, eat:0, shrug:0, sq:1, gait:0, stride:0, tail:0, tw:0, wave:0, sit:1, t:0};
function pose(o){ var p={},k; for(k in POSE)p[k]=POSE[k]; for(k in o)p[k]=o[k]; return p; }
function lerp(a,b,t){ var p={},k; for(k in POSE)p[k]=mix(a[k],b[k],t); return p; }
/* all the points and frames of a pose: used by the drawing, the shadow and the whiskers */
function rig(P){
  var F=RZ(-P.face), B=mul(F,mul(RX(-P.pitch),RY(P.roll))), hipz=mix(.13,.03,P.sit)+P.z, oB=[0,0,hipz], g={}, i;
  var bob=Math.abs(Math.sin(P.gait))*.05*P.stride; oB[2]+=bob;
  var neck=add(oB,ap(B,[0,.035,.595])); var H=mul(F,mul(RZ(-P.hy),mul(RX(-(P.pitch*.35+P.hp)),RY(P.hr))));
  g.B=B; g.oB=oB; g.H=H; g.oH=add(neck,ap(H,[0,0,-.035]));
  function ear(s,a){ var M=mul(H,mul(RY(s*(.46+a*.30)),mul(RZ(-s*(.34-a*.55)),RX(.42+P.earB*.85)))); return M; }
  g.L=ear(1,P.earR); g.R=ear(-1,P.earL); g.oL=add(g.oH,ap(H,[.168,-.045,.312])); g.oR=add(g.oH,ap(H,[-.168,-.045,.312]));
  function foot(s){ var ph=P.gait+(s>0?0:Math.PI), y=.10*P.sit+Math.sin(ph)*.24*P.stride-.02, zz=Math.max(0,Math.cos(ph))*.15*P.stride+Math.max(0,P.z-.02)+(P.z>.05?.02:0); return [ap(F,[s*mix(.13,.17,P.sit),y,0]).map(function(v,i){return i===2?zz:v;}),mul(F,mul(RZ(-s*mix(.05,.30,P.sit)),RX((P.z>.05?-.7:0)+Math.sin(ph)*-.5*P.stride)))]; }
  var f=foot(1); g.oF1=f[0]; g.F1=f[1]; f=foot(-1); g.oF2=f[0]; g.F2=f[1];
  g.oS1=add(oB,ap(B,[.135,.07,.47])); g.oS2=add(oB,ap(B,[-.135,.07,.47]));
  /* the strawberry: hugged (0), held high (1), at the mouth (eat) */
  var hug=add(oB,ap(B,[0,.285,.33])), high=add(g.oH,ap(F,[0,.20,.62])), mouth=add(g.oH,ap(H,[0,.42,-.035]));
  var e=[0,1,2].map(function(i){ return mix(mix(hug[i],high[i],P.arm),mouth[i],P.eat); }); g.oE=e; g.E=mul(F,mul(RX(mix(-.35,.10,P.arm)-P.eat*.9),RY(.22+Math.sin(P.t*3)*.05)));
  var g1=[.105,.012,-.02], g2=[-.105,.012,-.02]; g.oP1=add(e,ap(g.E,g1)); g.oP2=add(e,ap(g.E,g2));
  if(P.shrug>0){ var a1=add(oB,ap(B,[.36,.20,.50])), a2=add(oB,ap(B,[-.36,.20,.50])); g.oP1=g.oP1.map(function(v,i){return mix(v,a1[i],P.shrug);}); g.oP2=g.oP2.map(function(v,i){return mix(v,a2[i],P.shrug);}); }
  if(P.wave>0){ var w=add(oB,ap(B,[.30,.10,.86+.05*Math.sin(P.t*14)])); w[0]+=.07*Math.sin(P.t*14); g.oP1=g.oP1.map(function(v,i){return mix(v,w[i],P.wave);}); }
  /* the tail: 0 = lies in a soft S, 1 = straight up with a hook, -1 = low and stiff behind */
  g.T=[]; var root=add(oB,ap(B,[0,-.215,.085])), T=P.tail, x=0,y=0,z=0, ang=0, pit, sg=.138; g.T.push(root); var cur=root;
  for(i=0;i<8;i++){ var u=i/7; var side=T>0?mix(.42*Math.sin(u*4.2+.6)+.20,.10*Math.sin(u*5+P.t*2.2),T):mix(.42*Math.sin(u*4.2+.6)+.20,.06*Math.sin(P.t*21+u*3),-T); side+=P.tw*Math.sin(P.t*9-u*2.6)*(.25+u*.9);
    pit=T>0?mix(-.18+.10*u,(u<.72?1.05:1.05-2.6*(u-.72)*2.2),T):mix(-.18+.10*u,.02,-T); var a=side*1.6, L=ap(F,[Math.sin(a)*Math.cos(pit),-Math.cos(a)*Math.cos(pit),Math.sin(pit)]); cur=add(cur,[L[0]*sg,L[1]*sg,L[2]*sg]); if(cur[2]<.035+P.z*.4)cur[2]=.035+P.z*.4; g.T.push(cur); }
  g.sq=[1/Math.sqrt(P.sq),1/Math.sqrt(P.sq),P.sq]; g.P=P; return g;
}
function proj(g,p){ var x=p[0]*g.sq[0], y=p[1]*g.sq[1], z=p[2]*g.sq[2]; return [x,y*SE+z*CE]; }   /* to stones on the picture, y up, from the mouse's own ground point */
function Mouse(px){
  var cv=document.createElement('canvas'), gl, i; cv.width=cv.height=px||256; this.cv=cv; this.S=1.32; this.ok=false; this.mid=.50;
  try{ gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'}); }catch(e){}
  if(!gl)return; this.gl=gl; var me=this;
  function sh(t,s){ var o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){ me.err=gl.getShaderInfoLog(o); } return o; }
  function build(){ var pr=gl.createProgram(); gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS)); gl.bindAttribLocation(pr,0,'a'); gl.linkProgram(pr); me.ok=!!gl.getProgramParameter(pr,gl.LINK_STATUS); if(!me.ok)return; gl.useProgram(pr);
    var b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0); me.U={}; var n=gl.getProgramParameter(pr,gl.ACTIVE_UNIFORMS); for(i=0;i<n;i++){ var q=gl.getActiveUniform(pr,i).name.replace('[0]',''); me.U[q]=gl.getUniformLocation(pr,q); } }
  build(); cv.addEventListener('webglcontextlost',function(e){ e.preventDefault(); me.ok=false; }); cv.addEventListener('webglcontextrestored',build);
}
Mouse.prototype.size=function(px){ px=Math.round(px); if(Math.abs(px-this.cv.width)>7){ this.cv.width=this.cv.height=px; } };
/* balls: hedges near the mouse as [x,y,z,r] in the mouse's own space, so their shadow falls over it; sun 0..1 */
Mouse.prototype.draw=function(g,balls,sun,flash){
  if(!this.ok)return false; var gl=this.gl,U=this.U,i,k=new Float32Array(16),T=new Float32Array(27),P=g.P; gl.viewport(0,0,this.cv.width,this.cv.height);
  function v3(n,a){ if(U[n])gl.uniform3f(U[n],a[0],a[1],a[2]); } function m3(n,M){ if(U[n])gl.uniformMatrix3fv(U[n],false,[M[0],M[3],M[6],M[1],M[4],M[7],M[2],M[5],M[8]]); }
  for(i=0;i<9;i++){ T[i*3]=g.T[i][0]; T[i*3+1]=g.T[i][1]; T[i*3+2]=g.T[i][2]; } for(i=0;i<4&&balls&&i<balls.length;i++){ k[i*4]=balls[i][0]; k[i*4+1]=balls[i][1]; k[i*4+2]=balls[i][2]; k[i*4+3]=balls[i][3]; }
  gl.uniform1f(U.uS,this.S); gl.uniform1f(U.uPx,2*this.S/this.cv.width); gl.uniform1f(U.uLid,P.lid); gl.uniform1f(U.uSun,sun==null?1:sun); gl.uniform1f(U.uFl,flash||0); gl.uniform1f(U.uBerry,P.berry);
  v3('uC',[0,0,this.mid/CE]); v3('uSq',g.sq); v3('oB',g.oB); v3('oH',g.oH); v3('oL',g.oL); v3('oR',g.oR); v3('oE',g.oE); v3('oF1',g.oF1); v3('oF2',g.oF2); v3('oP1',g.oP1); v3('oP2',g.oP2); v3('oS1',g.oS1); v3('oS2',g.oS2);
  v3('uGz',norm([P.gx,.8,P.gz])); m3('mB',g.B); m3('mH',g.H); m3('mL',g.L); m3('mR',g.R); m3('mE',g.E); m3('mF1',g.F1); m3('mF2',g.F2); gl.uniform3fv(U.uT,T); gl.uniform4fv(U.uK,k);
  gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES,0,3); return true;
};
/* whiskers: thin lines over the drawn mouse; x is a 2D canvas whose origin is the mouse's ground point and whose unit is one stone, y up */
function whiskers(x,g,twitch){ var s,i,H=g.H,vis; x.lineCap='round'; for(s=-1;s<=1;s+=2)for(i=0;i<3;i++){ var a=add(g.oH,ap(H,[s*.075,.27,.075+.014*i])), b=add(g.oH,ap(H,[s*(.20+.02*i),.30-.02*i,.05+.055*i+twitch*.02])), c=add(g.oH,ap(H,[s*(.355+.01*i),.235-.05*i,.0+.10*i+twitch*.045]));
    vis=ap(H,[s*.8,.6,.1]); if(vis[1]*-CE+vis[2]*SE<-.12)continue; a=proj(g,a); b=proj(g,b); c=proj(g,c); x.strokeStyle='rgba(74,44,28,.62)'; x.lineWidth=.0125; x.beginPath(); x.moveTo(a[0],a[1]); x.quadraticCurveTo(b[0],b[1],c[0],c[1]); x.stroke(); } }
/* round shapes that throw the mouse's shadow: [x,y,z,r] */
function solids(g){ var o=[],i,q=g.sq; function s(p,r){ o.push([p[0]*q[0],p[1]*q[1],p[2]*q[2],r]); } s(add(g.oB,ap(g.B,[0,0,.2])),.25); s(add(g.oB,ap(g.B,[0,.02,.46])),.18); s(add(g.oH,ap(g.H,[0,0,.16])),.24); s(add(g.oH,ap(g.H,[0,.27,.1])),.08); s(add(g.oL,ap(g.L,[0,0,.2])),.19); s(add(g.oR,ap(g.R,[0,0,.2])),.19); s(add(g.oB,ap(g.B,[0,0,.33])),.215); s(add(g.oB,ap(g.B,[0,0,.05])),.24); s(add(g.oL,ap(g.L,[0,0,.04])),.09); s(add(g.oR,ap(g.R,[0,0,.04])),.09); s(g.oE,.12); s(g.oF1,.07); s(g.oF2,.07); for(i=1;i<9;i++)s(g.T[i],.036); for(i=1;i<8;i++)s([0,1,2].map(function(k){return (g.T[i][k]+g.T[i+1][k])/2;}),.034); return o; }
window.MT_MOUSE={Mouse:Mouse,pose:pose,lerp:lerp,rig:rig,proj:proj,whiskers:whiskers,solids:solids,EL:EL,SUN:[.8140,.3624,.4540]};
})();
