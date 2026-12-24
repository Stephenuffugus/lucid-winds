/* ══════════════════════════════════════════════════════════════════════════
   GARDEN KIT  the painted-garden look for 2D canvas games (Sky Wolf Studio).
   A sunlit slope you look down: painted sky, turf and path drawn in perspective,
   standing sprites from one atlas, laid shadows, wind, haze and petals.
   Plain ES5, no libraries, no network beyond the files you hand it.
   See LOOK.md for the recipe. Nothing in here knows about any one game.
   ════════════════════════════════════════════════════════════════════════ */
(function(){
"use strict";
var TAU=Math.PI*2;
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function lerp(a,b,t){return a+(b-a)*t;}
function smooth(t){t=clamp(t,0,1);return t*t*(3-2*t);}
function hash(ix,iy){var h=(Math.imul(ix|0,73856093)^Math.imul(iy|0,19349663))>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return ((h^(h>>>16))>>>0)/4294967296;}
function mk(w,h){var c=document.createElement("canvas");c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c;}

/* a picture that may still be loading */
function pic(src,cb){var im=new Image(),o={im:im,ok:false};im.onload=function(){o.ok=true;if(cb)cb(o);};im.onerror=function(){o.bad=true;};im.src=src;return o;}

/* ---- the view: one straight slope, scale 1 at the hero's feet ----
   A point dz ahead of the hero is drawn at s = D/(D+dz). At s=1 one world unit is
   one CSS pixel, so a game tuned flat keeps its sideways feel exactly. */
function View(){this.W=0;this.H=0;this.dpr=1;this.D=420;this.far=1000;this.py=0;this.brow=0;this.hz=0;this.Hc=0;this.vx=0;this.pos=0;this.camh=0;this.lift=0;this.sx=0;this.sy=0;this.roll=null;}
View.prototype.frame=function(W,H,dpr,pyK,browK){this.W=W;this.H=H;this.dpr=dpr;this.py=H*pyK;this.brow=H*browK;this.solve();};
View.prototype.solve=function(){var sf=this.D/(this.D+this.far);this.Hc=(this.py-this.brow)/(1-sf);this.hz=this.py-this.Hc;};
View.prototype.s=function(wy){return this.D/Math.max(40,this.D+(wy-this.pos));};
View.prototype.h=function(wy){var z=wy-this.pos,r=this.roll?this.roll(wy)-this.camh:0,q=z-560;return r-(q>0?q*q/3600:0);};
View.prototype.X=function(wx,s){return this.W/2+this.vx*(1-s)+wx*s+this.sx;};
/* the crown of the hill: far ground bows down toward the sides, so the skyline is a curve and not a ruler */
View.prototype.bow=function(x,s){var u=(x-this.W/2)/(this.W/2);return u*u*this.H*0.030*clamp((0.80-s)/0.5,0,1);};
View.prototype.Y=function(wy,s,x){return (x==null?0:this.bow(x,s))+this.hz+(this.Hc-this.h(wy)+this.lift)*s-this.lift*0.55+this.sy;};

/* ---- turf: a tiling painting drawn as thin slices, with ready-made smaller copies
   so the distance stays calm instead of shimmering ---- */
var TU=512, TP=1024, PAD=48;   // one tile is 512 world units = 1024 painted pixels
function Land(){this.sky=null;this.turf=[];this.way=[];this.ready=false;}
function buildTurf(img,tint,wide){
  var out=[],base=mk(TP,TP),b=base.getContext("2d");b.drawImage(img,0,0,TP,TP);if(tint)tint(b,TP,TP);
  var CW=2048;
  // copy 0 carries twice the rows: close to the camera the slope stretches the picture downward, and thin slices of a short picture show as steps
  for(var k=0;k<3;k++){var n=1<<k,ry=k?1:2,t=TP/n,th=t*ry,HH=TP*ry,pd=PAD*ry,c=mk(CW,HH+pd),g=c.getContext("2d");g.imageSmoothingQuality="high";
    for(var j=0;j*th<HH+pd;j++)for(var i=0;i*t<CW;i++){g.save();if(i&1){g.translate((i+1)*t,j*th);g.scale(-1,1);}else g.translate(i*t,j*th);g.drawImage(base,0,0,t,th);g.restore();}
    out.push({c:c,u:(CW/TP)*TU*n,v:TU*n,h:HH,pd:pd});}
  return out;
}
function buildWay(img,tint){var out=[];for(var k=0;k<3;k++){var n=1<<k,w=512/n,h=TP/n*(k?1:2),p=Math.ceil(PAD/n)*(k?1:2),c=mk(w,h+p),g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(img,0,0,w,h);g.drawImage(img,0,h,w,h);if(tint){g.globalCompositeOperation="source-atop";tint(g,w,h+p,true);}out.push({c:c,w:w,h:h});}return out;}

/* landAt(wy) -> index, lands[], pathAt(wy)->{c,w} or null. Drawn near to far is wrong for hills, so far to near. */
var ZS=[];
function drawGround(g,v,lands,landAt,mixAt,pathAt,step){
  var dpr=v.dpr,W=v.W,z,s,i,n=0;
  // choose the slices: even steps down the screen
  var zNear=v.D*v.Hc/Math.max(1,(v.H+30-v.hz))-v.D; zNear=Math.max(zNear,-v.D*0.72);
  z=zNear;var zEnd=v.far*1.02;ZS.length=0;
  while(z<zEnd&&n<400){ZS[n++]=z;var q=v.D+z;z+=Math.max(1.5,(step*(0.62+0.9*(v.D/q)))*q*q/(v.Hc*v.D));}
  ZS[n++]=zEnd;
  g.save();g.setTransform(1,0,0,1,0,0);
  for(i=n-2;i>=0;i--){
    var w0=v.pos+ZS[i],w1=v.pos+ZS[i+1],s0=v.D/(v.D+ZS[i]),s1=v.D/(v.D+ZS[i+1]);
    var y0=Math.round(v.Y(w0,s0)*dpr),y1=Math.round(v.Y(w1,s1)*dpr);if(i===0)y0=Math.ceil(v.H*dpr);
    if(y0<=y1)continue; if(y1>v.H*dpr)continue;
    s=(s0+s1)/2;var wm=(w0+w1)/2,L=landAt(wm);
    slice(g,v,lands[L],w0,w1,s,y0,y1);
    var m=mixAt?mixAt(wm):null;
    if(m&&m.a>0.01){g.globalAlpha=m.a;slice(g,v,lands[m.i],w0,w1,s,y0,y1);g.globalAlpha=1;}
    var p=pathAt?pathAt(wm):null;
    if(p){path(g,v,lands[L],p,w0,w1,s,y0,y1);if(m&&m.a>0.01){g.globalAlpha=m.a;path(g,v,lands[m.i],p,w0,w1,s,y0,y1);g.globalAlpha=1;}}
  }
  g.restore();
}
function slice(g,v,land,w0,w1,s,y0,y1){
  if(!land||!land.turf.length)return;
  var off=v.vx*(1-s)+v.sx,wl=(-v.W/2-off)/s,wr=(v.W/2-off)/s,need=2*Math.max(Math.abs(wl),Math.abs(wr)),k=0;
  while(k<land.turf.length-1&&land.turf[k].u<need)k++;
  // far slices squash the picture downward, so step to a calmer copy there too
  var t=land.turf[k],px=t.c.width/t.u;while(k<land.turf.length-1&&(w1-w0)*px>(y0-y1)*2.6){k++;t=land.turf[k];px=t.c.width/t.u;}
  var sx=(wl+t.u/2)*px,sw=(wr-wl)*px,vv=t.h/t.v;
  if(sx<0)sx=0;if(sx+sw>t.c.width)sw=t.c.width-sx;
  var f=w1/t.v;f-=Math.floor(f);var sy=(1-f)*t.h;if(sy>=t.h)sy-=t.h;var sh=Math.min((w1-w0)*vv,t.h+t.pd-sy);
  g.drawImage(t.c,sx,sy,sw,Math.max(0.5,sh),0,y1,Math.ceil(v.W*v.dpr),y0-y1);
}
function path(g,v,land,p,w0,w1,s,y0,y1){
  if(!land||!land.way.length)return;
  var k=0;while(k<2&&(w1-w0)*2/(1<<k)>(y0-y1)*1.6)k++;
  var t=land.way[k],f=w1/TU;f-=Math.floor(f);var sy=(1-f)*t.h;if(sy>=t.h)sy-=t.h;var sh=Math.max(0.5,Math.min((w1-w0)/TU*t.h,t.c.height-sy));
  var x=v.X(p.c,s),w=p.w*s;g.drawImage(t.c,0,sy,t.w,sh,(x-w/2)*v.dpr,y1,w*v.dpr,y0-y1);
}

/* ---- the same ground drawn by the graphics chip: one mesh, true perspective, smooth at any size.
   new Ground(canvas) or null when the phone has no WebGL; the slices above are the understudy. ---- */
var VS="attribute vec4 p;attribute vec4 q;attribute vec3 r;varying vec4 a;varying vec3 b;void main(){a=q;b=r;gl_Position=p;}";
var FS="precision highp float;varying vec4 a;varying vec3 b;uniform sampler2D tA,tB,yA,yB;uniform vec3 hA,hB,mul,c0,c1,c2,c3,c4;uniform vec4 k;uniform vec4 m;uniform vec4 lamp;uniform float nc;"+
"vec3 turf(sampler2D t,vec2 u,float bl){vec3 c=texture2D(t,u).rgb*.4+(texture2D(t,u+vec2(0.,bl)).rgb+texture2D(t,u-vec2(0.,bl)).rgb)*.2+(texture2D(t,u+vec2(0.,bl*.5)).rgb+texture2D(t,u-vec2(0.,bl*.5)).rgb)*.1;"+
"vec3 g=texture2D(t,u*.125+.31,4.5).rgb;vec3 w=texture2D(t,vec2(.5),9.).rgb;return c*clamp(1.+(dot(g-w,vec3(.6))*1.5),.72,1.32);}"+
"vec3 land(sampler2D t,sampler2D y,vec2 u,float bl,float sh){vec3 c=turf(t,u,bl);float d=(a.x-a.z)/a.w+.5+(c.g-.4)*.05;if(d>0.&&d<1.){vec4 w=texture2D(y,vec2(d,u.y))*.5+(texture2D(y,vec2(d,u.y+bl))+texture2D(y,vec2(d,u.y-bl)))*.25;c=mix(c,w.rgb/max(w.a,.01),clamp(w.a*1.12,0.,1.));}return c;}"+
"void main(){vec2 u=vec2(a.x,-a.y)/512.;float z=b.x;float bl=k.x*clamp(1.-(z+40.)/420.,0.,1.);vec3 c=land(tA,yA,u,bl,1.);vec3 h=hA;"+
"if(m.y>.5){float n=texture2D(tA,u*.5).g*90.+sin(a.x*.045)*14.;float f=smoothstep(-26.,26.,a.y-m.x+n-40.);f*=1.-smoothstep(420.,960.,z)*.85;if(f>0.){c=mix(c,land(tB,yB,u,bl,1.),f);h=mix(h,hB,f);}}"+
"c*=mul;float cl=sin(a.x*.0052+k.y*.13+sin(a.y*.004602+k.y*.05)*1.7)*sin(a.y*.006136-k.y*.11+a.x*.0021);c*=1.+k.z*(smoothstep(-.15,.75,cl)*-.32+.08);"+
"float ao=smoothstep(-34.,26.,abs(a.x)-m.z);c*=1.-.50*ao;"+
"if(b.z>.003){float d=a.x-b.y,e=abs(d);float run=exp(-(e-13.)*(e-13.)/9.);float bed=smoothstep(22.,6.,e);c*=1.-b.z*(.34*run+.13*bed);"+
"float t=clamp(d/24.+.5,0.,1.)*(nc-1.);vec3 q=c0;q=mix(q,c1,clamp(t,0.,1.));q=mix(q,c2,clamp(t-1.,0.,1.));q=mix(q,c3,clamp(t-2.,0.,1.));q=mix(q,c4,clamp(t-3.,0.,1.));float gl=(nc>1.?smoothstep(15.,8.,e):exp(-d*d/52.))*b.z*k.w;gl*=smoothstep(-175.,-10.,z);c=mix(c,q,gl*.15)+q*gl*.07;}"+
"vec2 l=(vec2(a.x-lamp.x,(a.y-lamp.y)*.9))/lamp.z;c+=c*vec3(1.6,1.5,.9)*lamp.w*exp(-dot(l,l));"+
"float f=smoothstep(240.,1000.,z);c=mix(c,h,f*m.w);float o=1.-smoothstep(900.,1010.,z);gl_FragColor=vec4(c*o,o);}";
var SV="attribute vec2 p;varying vec2 u;void main(){u=p;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}";
var SF="precision highp float;varying vec2 u;uniform sampler2D sA,sB;uniform vec4 rA,rB;uniform vec3 mist;uniform vec4 mix_;void main(){vec4 c=texture2D(sA,(u-rA.xy)/rA.zw);if(mix_.x>.001)c=mix(c,texture2D(sB,(u-rB.xy)/rB.zw),mix_.x);float g=min(1.,mix_.y*1.15)*(.62+.30*smoothstep(0.,mix_.z,u.y));gl_FragColor=vec4(mix(c.rgb,mist,g),1.);}";
function Ground(cv){var gl=null;try{gl=cv.getContext("webgl",{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:"high-performance"});}catch(e){}
  if(!gl)return null;this.gl=gl;this.cv=cv;this.N=72;this.M=8;this.lost=false;var me=this;
  cv.addEventListener("webglcontextlost",function(e){if(e&&e.preventDefault)e.preventDefault();me.lost=true;});cv.addEventListener("webglcontextrestored",function(){me.setup();me.lost=false;if(me.onback)me.onback();});
  if(!this.setup())return null;}
Ground.prototype.setup=function(){var gl=this.gl;function pr(v,f){function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&window.console)console.warn(gl.getShaderInfoLog(o));return o;}var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);p.u={};p.ok=gl.getProgramParameter(p,gl.LINK_STATUS);return p;}
  this.g=pr(VS,FS);this.k=pr(SV,SF);if(!this.g.ok||!this.k.ok)return false;
  var N=this.N,M=this.M,ix=new Uint16Array((N-1)*(M-1)*6),n=0,i,j;for(i=0;i<N-1;i++)for(j=0;j<M-1;j++){var a=i*M+j;ix[n++]=a;ix[n++]=a+1;ix[n++]=a+M;ix[n++]=a+1;ix[n++]=a+M+1;ix[n++]=a+M;}this.ni=n;
  this.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);this.vb=gl.createBuffer();this.va=new Float32Array(N*M*11);
  this.qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);this.an=gl.getExtension("EXT_texture_filter_anisotropic");return true;};
Ground.prototype.tex=function(im,kind){var gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,kind==="way"?1:0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
  var P=gl.TEXTURE_2D;if(kind==="sky"){gl.texParameteri(P,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(P,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(P,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);}
  else{gl.generateMipmap(P);gl.texParameteri(P,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(P,gl.TEXTURE_WRAP_S,kind==="way"?gl.CLAMP_TO_EDGE:gl.MIRRORED_REPEAT);gl.texParameteri(P,gl.TEXTURE_WRAP_T,gl.REPEAT);if(this.an)gl.texParameterf(P,this.an.TEXTURE_MAX_ANISOTROPY_EXT,6);}
  gl.texParameteri(P,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t;};
function U(gl,p,n){return n in p.u?p.u[n]:(p.u[n]=gl.getUniformLocation(p,n));}
function bindT(gl,p,n,i,t){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(U(gl,p,n),i);}
/* o: {rA,rB,a (0..1),mist,mistA,brow} rects are x,y,w,h as parts of the screen */
Ground.prototype.sky=function(A,B,o){var gl=this.gl,p=this.k;gl.viewport(0,0,this.cv.width,this.cv.height);gl.disable(gl.BLEND);gl.useProgram(p);bindT(gl,p,"sA",0,A);bindT(gl,p,"sB",1,B||A);gl.uniform4fv(U(gl,p,"rA"),o.rA);gl.uniform4fv(U(gl,p,"rB"),o.rB||o.rA);gl.uniform3fv(U(gl,p,"mist"),o.mist);gl.uniform4f(U(gl,p,"mix_"),o.a,o.mistA,o.brow,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,this.qb);for(var i=0;i<3;i++)if(i)gl.disableVertexAttribArray(i);var l=gl.getAttribLocation(p,"p");gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
/* pathAt(wy)->{c,w}; trailAt(wy)->{x,k} */
Ground.prototype.draw=function(v,L,L2,o,pathAt,trailAt){var gl=this.gl,p=this.g,N=this.N,M=this.M,a=this.va,n=0,W=v.W,H=v.H,i,j,base=Math.floor(v.pos/4096)*4096;
  var s0=(H+24-v.hz)/v.Hc,zn=Math.max(v.D/s0-v.D,-v.D*0.8),s1=v.D/(v.D+1015);s0=v.D/(v.D+zn);
  for(i=0;i<N;i++){var s=s0+(s1-s0)*(1-Math.pow(1-i/(N-1),1.25)),z=v.D/s-v.D,wy=v.pos+z,pc=pathAt?pathAt(wy):null,t=z<30&&trailAt?trailAt(wy):null,cx=pc?pc.c:0,cw=pc?pc.w:1,pw=1/s;
    for(j=0;j<M;j++){var X=-14+(W+28)*j/(M-1),Y=v.Y(wy,s,X);
      a[n++]=(X/W*2-1)*pw;a[n++]=(1-Y/H*2)*pw;a[n++]=0;a[n++]=pw;a[n++]=(X-W/2-v.vx*(1-s)-v.sx)/s;a[n++]=wy-base;a[n++]=cx;a[n++]=cw;a[n++]=z;a[n++]=t?t.x:0;a[n++]=t?t.k:0;}}
  gl.useProgram(p);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  bindT(gl,p,"tA",0,L.gT);bindT(gl,p,"yA",1,L.gW);bindT(gl,p,"tB",2,(L2||L).gT);bindT(gl,p,"yB",3,(L2||L).gW);
  gl.uniform3fv(U(gl,p,"hA"),o.hA);gl.uniform3fv(U(gl,p,"hB"),o.hB||o.hA);gl.uniform3fv(U(gl,p,"mul"),o.mul);for(i=0;i<5;i++)gl.uniform3fv(U(gl,p,"c"+i),o.cols[Math.min(i,o.cols.length-1)]);gl.uniform1f(U(gl,p,"nc"),o.cols.length);
  gl.uniform4f(U(gl,p,"k"),o.blur,o.t,o.clouds,o.glow);gl.uniform4f(U(gl,p,"m"),L2?o.bound-base:0,L2?1:0,o.edge,o.haze);gl.uniform4f(U(gl,p,"lamp"),o.lamp[0],o.lamp[1]-base,o.lamp[2],o.lamp[3]);
  gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferData(gl.ARRAY_BUFFER,a,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ib);
  var q=[["p",4,0],["q",4,16],["r",3,32]];for(i=0;i<3;i++){var l=gl.getAttribLocation(p,q[i][0]);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,q[i][1],gl.FLOAT,false,44,q[i][2]);}
  gl.drawElements(gl.TRIANGLES,this.ni,gl.UNSIGNED_SHORT,0);};

/* ---- sprites from one atlas: table[name]=[x,y,w,h,anchorX,anchorY] ---- */
function Atlas(img,table){this.img=img;this.t=table;}
Atlas.prototype.draw=function(g,v,n,x,y,w,o){var r=this.t[n];if(!r)return;var h=w*r[3]/r[2],d=v.dpr,im=(o&&o.img)||this.img;
  if(!o){g.drawImage(im,r[0],r[1],r[2],r[3],x-w*r[4],y-h*r[5],w,h);return;}
  var a=o.rot||0,k=o.skew||0,fx=(o.flip?-1:1)*(o.sx==null?1:o.sx),fy=o.sy==null?1:o.sy;
  if(o.alpha!=null)g.globalAlpha=o.alpha;
  var c=Math.cos(a),s=Math.sin(a);
  g.setTransform(d*c*fx,d*s*fx,d*(-s*fy+k*c),d*(c*fy+k*s),d*x,d*y);
  g.drawImage(im,r[0],r[1],r[2],r[3],-w*r[4],-h*r[5],w,h);
  g.setTransform(d,0,0,d,0,0);if(o.alpha!=null)g.globalAlpha=1;};
/* wind: how far the top of a plant leans right now */
function wind(t,x,y){return Math.sin(t*1.7+x*0.011+y*0.006)*0.055+Math.sin(t*3.9+x*0.05)*0.02;}

window.GardenKit={View:View,Ground:function(cv){var g=new Ground(cv);return g&&g.gl&&g.ni?g:null;},Atlas:Atlas,pic:pic,mk:mk,buildTurf:buildTurf,buildWay:buildWay,drawGround:drawGround,wind:wind,hash:hash,clamp:clamp,lerp:lerp,smooth:smooth,TAU:TAU};
})();
