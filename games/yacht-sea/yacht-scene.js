/* Yacht-Sea: the ship, the sea and the dice, drawn with WebGL 2.
 * The ship is one panorama baked in Blender from the player's own eye, in two
 * passes (sun light and sky light), so this file can turn the day from morning
 * to evening, slide the sail's shade over the deck and turn the camera freely.
 * Sky, sea, flags, birds and the dice are drawn live around it. */
(function () {
  'use strict';
  var D = window.YSDice, H = D.H, EYE = [0, 0, 0.84], BE = 0.62, S = BE / 0.84, SUN = [0.3778, 0.5200, 0.7660], RAD = Math.PI / 180, RR = 0.150;
  var LIB = '#version 300 es\nprecision highp float;precision highp int;\n' +
    'uniform mat3 uDM[5];uniform vec3 uDP[5];uniform vec4 uRing[5];uniform float uT,uSway,uSunAmt;uniform vec3 uSunC,uSkyC;uniform float uTop;\n' +
    'const vec3 EY=vec3(0.,0.,' + EYE[2].toFixed(3) + ');const float SC=' + S.toFixed(5) + ';const vec3 L=vec3(0.3778,0.5200,0.7660);const float HH=' + H.toFixed(4) + ';\n' +
    'float shade(vec3 P){vec2 q=P.xy-L.xy*(P.z/L.z);float e=q.x*.80-q.y*.34+.50+uSway*.30+sin(q.y*3.+uT*.7)*.03;float m=mix(.20,1.,smoothstep(-.07,.07,e));' +
    'float r=abs(q.x*.86+q.y*.42-.62-uSway*.26);m*=1.-.5*(1.-smoothstep(.006,.016,r));return m;}\n' +
    'vec2 shcast(vec3 P,int me){float sh=1.,ao=1.;for(int i=0;i<5;i++){if(i==me)continue;vec3 v=P-uDP[i];if(dot(v,v)>1.2)continue;vec3 o=uDM[i]*v;' +
    'vec3 d=uDM[i]*L;d=mix(d,vec3(1e-3),vec3(lessThan(abs(d),vec3(1e-3))));vec3 m=1./d,n=m*o,k=abs(m)*HH*.97;vec3 a=-n-k,b=-n+k;float tn=max(max(a.x,a.y),a.z),tf=min(min(b.x,b.y),b.z);' +
    'float w=.016+.10*max(tn,0.);if(tf>0.)sh*=1.-smoothstep(-w,w,tf-tn-.01);vec3 q=max(abs(o)-HH,0.);ao*=1.-.62*exp(-length(q)*17.);}return vec2(sh,ao);}\n' +
    'vec2 rings(vec3 P){float sh=1.,ao=1.;for(int i=0;i<5;i++){if(uRing[i].w<.01)continue;vec2 c=uRing[i].xy;float z=uRing[i].z;vec2 q=P.xy+L.xy/L.z*(z+.02-P.z)-c;float d=abs(length(q)-' + RR.toFixed(3) + '*uRing[i].w);' +
    'sh*=1.-(1.-smoothstep(.012,.024+z*.1,d))*step(P.z,z+.02);d=abs(length(P.xy-c)-' + RR.toFixed(3) + '*uRing[i].w);ao*=1.-.5*exp(-d*45.)*exp(-z*20.);}return vec2(sh,ao);}\n' +
    'vec3 tone(vec3 c){c=c/(1.+max(c-.62,0.)*.62);return pow(max(c,0.),vec3(1./2.2));}\n';
  var VQ = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,1.,1.);}';
  var FQ = LIB + 'uniform sampler2D uSun,uSky,uMsk,uCloud,uSight,uNoise;uniform vec4 uC;uniform vec2 uV;uniform mat3 uR,uW;uniform vec3 uZen,uHor,uDeep,uCL,uCS;uniform vec4 uS[4];uniform vec3 uHb;uniform float uHaze,uDusk;out vec4 o;\n' +
    'vec3 sky(vec3 d){float h=max(d.z,0.);vec3 c=mix(uHor,uZen,1.-exp(-h*3.4));float s=max(dot(d,L),0.);return c+uSunC*(pow(s,7.)*.07+pow(s,70.)*.16);}\n' +
    'void main(){vec2 px=vec2(gl_FragCoord.x,uV.y-gl_FragCoord.y);vec3 c=vec3((px.x-uC.x)/uC.z,(uC.y-px.y)/uC.z,1.);vec3 d=normalize(uR*c);' +
    'vec3 w=normalize(uW*d);vec3 bg;float az=atan(w.x,w.y),el=asin(clamp(w.z,-1.,1.));float pxa=1./uC.z;' +
    /* sky and clouds */
    'vec3 sk=sky(vec3(w.xy,max(w.z,0.)));vec2 cu=vec2(az/2.269+.52+uT*.0011,1.-(el+.012)/.80);vec4 cl=textureLod(uCloud,cu,log2(max(pxa*1536./2.269,1.)));float ca=cl.g*smoothstep(0.,.06,cu.y)*step(cu.y,1.);' +
    'vec3 cc=mix(uCS,uCL,smoothstep(.12,.72,cl.r));cc=mix(cc,uHor*1.04,.55*exp(-max(el,0.)*7.));sk=mix(sk,cc,ca*.94);' +
    /* sea */
    'float dz=min(w.z,-.0012);float t=2.7/(-dz);vec2 p=w.xy/max(length(w.xy),.2)*t;vec2 pp=p+vec2(0.,uT*1.15);vec2 g=vec2(0.);' +
    'vec4 n1=texture(uNoise,pp*vec2(.030,.045)+uT*vec2(.004,-.006)),n2=texture(uNoise,pp*vec2(.10,.15)+uT*vec2(-.010,.012)),n3=texture(uNoise,pp*vec2(.37,.52)+uT*vec2(.03,-.02));' +
    'g=(n1.rg-.5)*.62+(n2.rg-.5)*.75+(n3.gb-.5)*.62;float fr=exp(-t*.012);vec3 N=normalize(vec3(-g*(.42+.5*fr),1.));vec3 r=reflect(w,N);r.z=abs(r.z)+.02;' +
    'float fs=.03+.80*pow(1.-max(dot(N,-w),0.),4.2);fs=min(fs,.62);vec3 sea=uDeep*(.72+1.5*n1.b*n2.r+.35*g.y);sea=mix(sea,sky(normalize(r))*.92,fs);' +
    'float gl=pow(max(dot(normalize(r),normalize(vec3(L.xy,L.z*.62))),0.),90.);sea+=uSunC*gl*1.5;float cr=smoothstep(.655,.74,n2.g*.62+n1.g*.42)*smoothstep(.40,.62,n3.r);sea=mix(sea,vec3(.93,.97,1.)*(uSunC*.42+uSkyC*.50),cr*.8*smoothstep(1.,4.,t));' +
    'sea=mix(uHor*.90,sea,clamp(exp(-t*.0042)*1.04,0.,1.)*(1.-uHaze));bg=mix(sea,sk,smoothstep(-pxa*.8,pxa*.8,w.z));' +
    /* far sails and land */
    'for(int i=1;i<4;i++){vec4 s=uS[i];float x=(az-s.x)/s.y;if(x<0.||x>1.)continue;float hh=s.y*222./(s.w*2048.);float y=(el+.0035)/hh;if(y<0.||y>1.)continue;vec4 q=textureLod(uSight,vec2(s.z+x*s.w,(1.-y)*222./544.),max(log2(pxa*s.w*2048./s.y),0.));' +
    'vec3 k=pow(q.rgb/max(q.a,.01),vec3(2.2))*(uSunC*.62+uSkyC*.5);bg=mix(bg,mix(k,uHor,.26),q.a);}' +
    /* the harbour: small and hazy at breakfast, home by evening. It lies in the water, and its windows wake at dusk */
    'float hx=(az-uHb.x)/uHb.y,hy=(el+.0025)/(uHb.y*.140625);if(hx>0.&&hx<1.&&hy<.93&&hy>-.80){bool wet=hy<0.;float lod=max(log2(pxa*2048./uHb.y),0.);vec2 hu=wet?vec2(hx+g.x*.022,-hy*1.15+g.y*.10):vec2(hx,hy);vec4 q=textureLod(uSight,vec2(hu.x,(256.+(1.-max(hu.y,0.))*288.)/544.),lod+(wet?1.5:0.));' +
    'vec3 qc=q.rgb/max(q.a,.01);float wl=smoothstep(.62,.80,qc.r-qc.b);vec3 k=pow(qc,vec3(2.2))*(uSunC*.62+uSkyC*.5);k=mix(k,mix(vec3(.05,.10,.17),vec3(1.5,.80,.20),uDusk),wl);k=mix(k,uHor,uHb.z*(1.-wl*uDusk*.7));bg=mix(bg,k,q.a*(wet?.50*smoothstep(-.80,-.02,hy):1.));}' +
    /* the lamp of the light, once the sun is low */
    'vec2 lp=vec2((hx-.8967)*uHb.y,(hy-.715)*uHb.y*.140625)/uHb.y;bg+=vec3(1.3,.80,.34)*uDusk*(exp(-dot(lp,lp)*9000.)*.55+exp(-length(lp)*46.)*.30);' +
    /* the ship */
    'float ya=atan(d.x,d.y)/RAD_,pi=asin(clamp(d.z,-1.,1.))/RAD_;float fl=smoothstep(7.,20.,pi);ya+=fl*sin(pi*.34+uT*1.7)*.16*(1.+uSway);pi+=fl*sin(ya*.21+uT*1.25)*.14;' +
    /* under the player's own feet the planks are mirrored on, so the deck never ends */
    'vec3 dm=d;if(d.z<-.3){vec2 hp=d.xy*(.62/-d.z);if(hp.y<.36){hp.y=.72-hp.y;dm=normalize(vec3(hp,-.62));ya=atan(dm.x,dm.y)/RAD_;pi=asin(dm.z)/RAD_;}}' +
    'if(pi<0.)ya=clamp(ya,-61.8,61.8);vec2 u=vec2((ya+62.)/124.,(66.-pi)/148.);u.y=min(u.y,.9985);vec4 mk=texture(uMsk,u);float a=(u.x<0.||u.x>1.||u.y<0.)?0.:mk.r;vec3 col=bg;' +
    'if(a>.002){vec3 s2=texture(uSun,u).rgb,k2=texture(uSky,u).rgb;s2*=s2*1.5;k2*=k2*1.5;float dp=mk.g*mk.g*8.;vec3 P=EY+d*dp/SC;float pl=.62/max(-dm.z,.02);bool deck=d.z<-.05&&abs(pl-dp)<.05+pl*.05;if(deck)P=EY+d*(EY.z/-d.z);' +
    'float m=P.y<1.95&&P.z<.6?mix(shade(P),1.,smoothstep(1.0,1.9,P.y)):1.;vec2 cs=vec2(1.),rg=vec2(1.);if(P.y<1.9&&P.z<.4){cs=shcast(P,-1);if(deck)rg=rings(P);}' +
    'col=bg*(1.-a)+s2*uSunC*uSunAmt*m*cs.x*rg.x+k2*uSkyC*cs.y*rg.y;vec3 lq=P-vec3(-.366,2.57,.33);col+=(k2+.02)*vec3(1.6,.78,.26)*uDusk*(.9*exp(-dot(lq,lq)*5.)+3.*exp(-dot(lq,lq)*160.));}' +
    'vec2 vq=(px-vec2(uC.x,uC.y))/uV.x;col*=1.-.10*dot(vq,vq);o=vec4(tone(col),1.);}';
  FQ = FQ.replace(/RAD_/g, '0.01745329');
  var VM = 'uniform vec4 uC;uniform vec2 uV;uniform mat3 uR;uniform float uEz;vec4 proj(vec3 p){vec3 v=transpose(uR)*(p-vec3(0.,0.,uEz));return vec4((uC.x/uV.x*2.-1.)*v.z+2.*uC.z/uV.x*v.x,(1.-uC.y/uV.y*2.)*v.z+2.*uC.z/uV.y*v.y,(v.z*1.004-.0801),v.z);}\n';
  var VD = '#version 300 es\nprecision highp float;' + VM + 'in vec3 p;in vec3 n;in vec3 t;uniform mat3 uM;uniform vec3 uP;out vec3 vP,vN,vU,vL;void main(){vec3 w=uM*p+uP;vP=w;vN=uM*n;vU=t;vL=p;gl_Position=proj(w);}';
  var FD = LIB + 'uniform sampler2D uTex;uniform int uMe;uniform float uGloss,uHold;in vec3 vP,vN,vU,vL;out vec4 o;void main(){vec3 N=normalize(vN),V=normalize(EY-vP);float f=floor(vU.z+.5);vec2 uv=clamp(vU.xy,.012,.988);uv=(uv+vec2(mod(f,3.),floor(f/3.)))/vec2(3.,2.);' +
    'vec3 al=texture(uTex,uv).rgb;al*=al;vec2 cs=shcast(vP+N*.004,uMe);float sm=shade(vP)*cs.x;float nl=max(dot(N,L),0.);float dk=smoothstep(0.,.16,vP.z);' +
    'vec3 am=mix(vec3(.62,.36,.17)*(uSunC*.34*uSunAmt+uSkyC*.22),uSkyC*.74,N.z*.5+.5)*mix(.72,1.,smoothstep(.2,.9,N.z))*mix(.55,1.,dk)*mix(.6,1.,cs.y);vec3 q=abs(vL)/HH;float e=max(min(q.x,q.y),max(min(q.y,q.z),min(q.x,q.z)));' +
    'vec3 c=al*(uSunC*uSunAmt*nl*sm*1.16+am);vec3 hv=normalize(L+V);float sp=pow(max(dot(N,hv),0.),70.)*nl;float fr=.035+.5*pow(1.-max(dot(N,V),0.),5.);' +
    'c+=uSunC*sp*sm*uGloss*1.5*mix(.07,1.,smoothstep(.80,.95,e))+mix(vec3(.5,.36,.2),uSkyC,clamp(reflect(-V,N).z*.8+.5,0.,1.))*fr*uGloss*.7*(.35+.65*smoothstep(.75,.95,e));c+=al*smoothstep(.86,.99,e)*.07;o=vec4(tone(c),1.);}';
  var VR = '#version 300 es\nprecision highp float;' + VM + 'in vec2 p;uniform vec4 uQ;uniform float uA;out vec3 vP,vN;out vec2 vA;void main(){float a=p.x+uA,b=p.y;float R=' + RR.toFixed(3) + '*uQ.w,r=.0205;vec3 n=vec3(cos(a)*cos(b),sin(a)*cos(b),sin(b));vec3 w=vec3(uQ.xy,uQ.z+r)+vec3(cos(a),sin(a),0.)*R+n*r;vP=w;vN=n;vA=vec2(p.x,b);gl_Position=proj(w);}';
  var FR = LIB + 'uniform float uAlpha;in vec3 vP,vN;in vec2 vA;out vec4 o;void main(){vec3 N=normalize(vN);float s=vA.x*13.+vA.y*1.0;float k=fract(s*1.);float g=abs(k-.5)*2.;vec3 T=normalize(vec3(-N.y,N.x,0.)+1e-4);N=normalize(N+T*(k-.5)*1.1);float w=min(abs(fract(vA.x/2.0944)-.5)*2.0944,1.);bool nv=w<.17;' +
    'vec3 al=nv?vec3(.035,.085,.24):vec3(.93,.84,.64);if(nv){float z=fract(vA.x*46.);al*=.7+.6*abs(z-.5);N=normalize(vN);}else al*=1.-.55*smoothstep(.72,1.,g);vec2 cs=shcast(vP+N*.004,-1);float nl=max(dot(N,L),0.);vec3 c=al*(uSunC*uSunAmt*nl*shade(vP)*mix(cs.x,1.,.15)*1.15+mix(vec3(.55,.33,.17)*.6,uSkyC*.8,N.z*.5+.5)*mix(.45,1.,smoothstep(-.6,.6,vN.z)));o=vec4(tone(c),1.)*uAlpha;}';
  var VC = '#version 300 es\nprecision highp float;' + VM + 'in vec3 p;in vec4 c;out vec4 vC;void main(){vC=c;gl_Position=proj(p);}';
  var FC = '#version 300 es\nprecision highp float;in vec4 vC;out vec4 o;void main(){vec3 c=vC.rgb;c=c/(1.+max(c-.62,0.)*.62);o=vec4(pow(max(c,0.),vec3(1./2.2))*vC.a,vC.a);}';

  /* One voyage, one day: morning, noon, the long afternoon, evening. */
  var DAY = [
    { zen: [.145, .33, .57], hor: [1.0, .83, .66], sun: [1.12, .87, .62], sky: [.56, .67, .92], deep: [.014, .120, .190], cl: [1.06, .90, .75], cs: [.56, .57, .72] },
    { zen: [.075, .30, .66], hor: [.70, .84, .90], sun: [1.10, 1.02, .88], sky: [.58, .74, 1.0], deep: [.010, .165, .235], cl: [1.0, 1.0, .97], cs: [.52, .64, .84] },
    { zen: [.095, .26, .55], hor: [1.0, .80, .55], sun: [1.24, .89, .56], sky: [.58, .65, .90], deep: [.014, .120, .200], cl: [1.08, .88, .64], cs: [.52, .52, .70] },
    { zen: [.105, .15, .38], hor: [1.0, .53, .27], sun: [1.20, .62, .30], sky: [.54, .48, .76], deep: [.028, .070, .160], cl: [1.05, .58, .36], cs: [.38, .30, .50] }
  ];
  function mixDay(t) { t = Math.max(0, Math.min(1, t)) * 3; var n = Math.min(2, Math.floor(t)), a = DAY[n], b = DAY[n + 1], u = t - n, o = {}, k; for (k in a) o[k] = [0, 1, 2].map(function (i) { return a[k][i] + (b[k][i] - a[k][i]) * u; }); return o; }

  function Scene(cv, base, onReady) {
    var gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }), self = this;
    if (!gl) { this.ok = false; return; }
    this.ok = true; this.ready = false; this.t = 0; this.tod = 0.02; this.voy = 0; this.flags = 0; this.calm = 1; this.sway = 0;
    this.cam = { xc: 206, yc: 220, f: 260, pitch: -24, yaw: 0 };
    this.dice = D.still([1, 2, 3, 4, 5]).map(function (o) { return { p: o.p, q: o.q }; });
    this.rings = [0, 1, 2, 3, 4].map(function () { return { on: 0, z: 0, a: 0, s: 1 }; });
    var W = 1, HT = 1, dpr = 1, scale = 1;
    function prog(v, f) {
      var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('shader ' + gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('link ' + gl.getProgramInfoLog(p));
      var U = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0, i; for (i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i).name; U[a.replace('[0]', '')] = gl.getUniformLocation(p, a); } p.U = U; return p;
    }
    var PQ, PD, PR, PC, vaoQ, vaoD, vaoR, vaoC, bufC, nD, nR, TX = {}, dyn = new Float32Array(7 * 6000), dn = 0;
    function vao(p, list, idx) { var v = gl.createVertexArray(); gl.bindVertexArray(v); list.forEach(function (l) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(l[1]), gl.STATIC_DRAW); var a = gl.getAttribLocation(p, l[0]); if (a >= 0) { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, l[2], gl.FLOAT, false, 0, 0); } }); if (idx) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW); } gl.bindVertexArray(null); return v; }
    function build() {
      PQ = prog(VQ, FQ); PD = prog(VD, FD); PR = prog(VR, FR); PC = prog(VC, FC);
      vaoQ = vao(PQ, [['p', [-1, -1, 3, -1, -1, 3], 2]]);
      var P = [], N = [], T = [], I = [], g = [-1, -.975, -.93, -.875, -.82, 0, .82, .875, .93, .975, 1], m = g.length, v, i, j, k;
      for (v = 1; v < 7; v++) {
        var A = D.AX[v], up = Math.abs(A[2]) > .5 ? [0, 1, 0] : [0, 0, 1], X = [up[1] * A[2] - up[2] * A[1], up[2] * A[0] - up[0] * A[2], up[0] * A[1] - up[1] * A[0]], s = P.length / 3;
        for (j = 0; j < m; j++) for (i = 0; i < m; i++) {
          var c = [0, 1, 2].map(function (q) { return A[q] + X[q] * g[i] + up[q] * g[j]; }), inn = c.map(function (x) { return Math.max(-.82, Math.min(.82, x)); }), n = [c[0] - inn[0], c[1] - inn[1], c[2] - inn[2]], l = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]);
          for (k = 0; k < 3; k++) { n[k] /= l; P.push((inn[k] + n[k] * .18) * H); N.push(n[k]); } T.push(g[i] * .5 + .5, .5 - g[j] * .5, v - 1);
          if (i && j) { var a = s + j * m + i, b = a - 1, d = a - m, e = d - 1; I.push(e, d, a, e, a, b); }
        }
      }
      nD = I.length; vaoD = vao(PD, [['p', P, 3], ['n', N, 3], ['t', T, 3]], I);
      var rp = [], ri = [], RA = 72, RB = 10; for (i = 0; i <= RA; i++) for (j = 0; j <= RB; j++) { rp.push(i / RA * 6.28319, j / RB * 6.28319); if (i && j) { var z = i * (RB + 1) + j; ri.push(z - RB - 2, z - RB - 1, z, z - RB - 2, z, z - 1); } }
      nR = ri.length; vaoR = vao(PR, [['p', rp, 2]], ri);
      vaoC = gl.createVertexArray(); gl.bindVertexArray(vaoC); bufC = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufC); gl.bufferData(gl.ARRAY_BUFFER, dyn.byteLength, gl.DYNAMIC_DRAW);
      var ap = gl.getAttribLocation(PC, 'p'), ac = gl.getAttribLocation(PC, 'c'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(ac); gl.vertexAttribPointer(ac, 4, gl.FLOAT, false, 28, 12); gl.bindVertexArray(null);
    }
    var IMG = {}, need = { sun: 'ship-sun.webp', sky: 'ship-sky.webp', msk: 'ship-mask.webp', cloud: 'clouds.webp', sight: 'sights.webp', noise: 'noise.webp' }, left = 0, key;
    function upload(k) {
      var im = IMG[k]; if (!im) return; var t = TX[k] || gl.createTexture(); TX[k] = t; gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, k === 'sight'); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      var w = k === 'noise' ? gl.REPEAT : k === 'cloud' ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, k === 'noise' ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    }
    function load(k, src, cb) { var im = new Image(); im.decoding = 'async'; im.onload = function () { IMG[k] = im; try { upload(k); } catch (e) {} cb && cb(); }; im.onerror = function () { cb && cb(true); }; im.src = src; }
    build();
    for (key in need) { left++; load(key, base + need[key] + (key === 'sight' ? '?v=2' : '?v=1'), function (bad) { if (bad) self.failed = true; if (!--left) { self.ready = !self.failed; onReady && onReady(self.ready); } }); }
    this.setStyle = function (k, cb) { load('dice', base + 'dice-' + k + '.webp?v=2', cb); self.gloss = k === 'dark' ? 1.1 : 1; };
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); self.lost = true; });
    cv.addEventListener('webglcontextrestored', function () { TX = {}; build(); for (var k in IMG) upload(k); self.lost = false; });
    this.resize = function (w, h) { W = w; HT = h; dpr = Math.min(window.devicePixelRatio || 1, 2.25) * scale; var cw = Math.round(w * dpr), ch = Math.round(h * dpr); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; } };
    this.setScale = function (s) { scale = s; self.resize(W, HT); };
    this.getScale = function () { return scale; };
    function basis() { var p = self.cam.pitch * RAD, y = (self.cam.yaw || 0) * RAD, cp = Math.cos(p), sp = Math.sin(p), cy = Math.cos(y), sy = Math.sin(y); return [cy, -sy, 0, -sp * sy, -sp * cy, cp, cp * sy, cp * cy, sp]; }
    this.project = function (p) { var R = basis(), x = p[0], y = p[1], z = p[2] - EYE[2], c = self.cam, vz = R[6] * x + R[7] * y + R[8] * z; return { x: c.xc + c.f * (R[0] * x + R[1] * y + R[2] * z) / vz, y: c.yc - c.f * (R[3] * x + R[4] * y + R[5] * z) / vz, s: c.f / vz }; };
    function v3(p, c, a) { if (dn > dyn.length - 7) return; dyn[dn++] = p[0]; dyn[dn++] = p[1]; dyn[dn++] = p[2]; dyn[dn++] = c[0]; dyn[dn++] = c[1]; dyn[dn++] = c[2]; dyn[dn++] = a === undefined ? 1 : a; }
    function tri(a, b, c, k, al) { v3(a, k, al); v3(b, k, al); v3(c, k, al); }
    var FL = [[[.80, .06, .04], [.95, .9, .78], 0], [[.03, .10, .36], [.95, .9, .78], 1], [[.95, .62, .06], [.03, .10, .36], 2], [[.95, .9, .78], [.80, .06, .04], 3], [[.03, .10, .36], [.95, .62, .06], 0], [[.80, .06, .04], [.95, .62, .06], 1], [[.95, .9, .78], [.03, .10, .36], 2], [[.95, .62, .06], [.80, .06, .04], 3]];
    function lineAt(u, k) { var x = -1.75 + 3.5 * u, s = 4 * u * (1 - u); return [x, 2.05 + .1 * k, 1.20 + .1 * k - s * (.23 + .02 * Math.sin(self.t * 1.3 + k)) + self.sway * .02 * (u - .5)]; }
    function drawFlags(day) {
      var a = self.flags; if (a <= 0.001) return; var i, j, n = 11, li = [0, 1, 2].map(function (q) { return day.sun[q] * .62 + day.sky[q] * .42; });
      for (i = 0; i < 40; i++) { var p = lineAt(i / 40, 0), q = lineAt((i + 1) / 40, 0), th = .006; tri(p, q, [q[0], q[1], q[2] - th], [.30, .22, .12]); tri(p, [q[0], q[1], q[2] - th], [p[0], p[1], p[2] - th], [.30, .22, .12]); }
      for (i = 0; i < n; i++) {
        var u = (i + .75) / (n + .5) - (1 - a) * 1.15; if (u < 0) continue; var f = FL[i % 8], b = lineAt(u, 0), wd = .205, hg = .165, NX = 6, NY = 6, G = [], x, y;
        for (y = 0; y <= NY; y++) for (x = 0; x <= NX; x++) { var fx = x / NX, fy = y / NY, ph = self.t * 5.2 + i * 1.7 - fx * 3 - fy * 1.3, am = .020 * fy + .008; G.push([b[0] + (fx - .5) * wd + Math.sin(ph) * am * .5 * fy, b[1] - .01 + Math.sin(ph) * am * 1.6, b[2] - .004 - fy * hg + Math.cos(ph) * .006 * fy, Math.cos(ph)]); }
        for (y = 0; y < NY; y++) for (x = 0; x < NX; x++) {
          var cx = (x + .5) / NX, cy = (y + .5) / NY, two = f[2] === 0 ? cx > .34 && cx < .67 : f[2] === 1 ? (cx < .5) !== (cy < .5) : f[2] === 2 ? cy > .34 && cy < .67 : (cx > .18 && cx < .82 && cy > .18 && cy < .82), A = G[y * 7 + x], B = G[y * 7 + x + 1], C2 = G[y * 7 + x + 8], D2 = G[y * 7 + x + 7], sh = .82 + .30 * A[3] * (.35 + cy), k = f[two ? 1 : 0].map(function (q, z) { return q * li[z] * sh * 1.12; });
          tri(A, B, C2, k); tri(A, C2, D2, k);
        }
      }
    }
    var gulls = [0, 1, 2].map(function (i) { return { a: i * 2.1, r: 5.4 + i * 1.6, h: 1.9 + i * .55, s: .16 + .03 * i, f: 5.5 + i }; });
    function drawGulls(day) {
      gulls.forEach(function (g, i) {
        var a = Math.sin(self.t * g.s * .55 + g.a) * .62 - .12 + i * .16, v = Math.cos(self.t * g.s * .55 + g.a) >= 0 ? 1 : -1, x = Math.sin(a) * g.r, y = Math.cos(a) * g.r, z = .62 + g.h + Math.sin(self.t * .5 + g.a) * .18, gl_ = Math.max(0, Math.sin(self.t * .37 + g.a)), fp = Math.sin(self.t * g.f) * (.10 + .20 * gl_) + .10, S = .30;
        var c = [0, 1, 2].map(function (q) { return .30 * day.sun[q] + .52 * day.sky[q]; }), l = c.map(function (q) { return q * 1.45; }), t = [.10, .12, .16];
        var b0 = [x - v * .16 * S * 2, y, z], b1 = [x + v * .20 * S * 2, y, z + .01], bm = [x, y, z - .045], bt = [x + v * .02, y, z + .035]; tri(b0, bt, b1, l); tri(b0, b1, bm, c);
        [-1, 1].forEach(function (s) { var e = [x - v * .02 + s * S * .62, y - s * .1, z + .06 + fp * .55], w = [x - v * .13 + s * S * 1.35, y - s * .15, z + .02 + fp * 1.1], k = s * v > 0 ? l : c, e2 = [e[0] - v * .10, e[1], e[2] - .012], w1 = [e[0] + (w[0] - e[0]) * .66, e[1], e[2] + (w[2] - e[2]) * .66]; tri([x + v * .07, y, z + .02], [x - v * .07, y, z + .015], e, k); tri(e, [x - v * .07, y, z + .015], e2, k); tri(e, e2, w1, k); tri(e2, w1, w, t); });
      });
    }
    var drops = [];
    this.spray = function (n) { for (var i = 0; i < n; i++) { var s = i % 2 ? 1 : -1; drops.push({ p: [s * (.95 + Math.random() * .5), 2.2 + Math.random() * .5, .30], v: [-s * (Math.random() * .8 - .2), -.35 - Math.random() * .5, 1.5 + Math.random() * 1.6], l: 0, m: .8 + Math.random() * .6, r: .007 + Math.random() * .019 }); } };
    function drawDrops(day, dt) {
      var c = [0, 1, 2].map(function (q) { return .55 * day.sun[q] + .42 * day.sky[q]; });
      drops = drops.filter(function (d) { d.l += dt; d.v[2] -= 3.4 * dt; for (var i = 0; i < 3; i++) d.p[i] += d.v[i] * dt; return d.l < d.m && d.p[2] > -.2; });
      drops.forEach(function (d) { var r = d.r * (1 + d.l * .8), p = d.p, al = .85 * Math.min(1, (d.m - d.l) * 3), i, pv = null; for (i = 0; i <= 6; i++) { var a = i * 1.0472, q = [p[0] + Math.cos(a) * r, p[1], p[2] + Math.sin(a) * r * 1.25]; if (pv) tri(p, pv, q, c, al); pv = q; } });
    }
    function setU(P, day) {
      var U = P.U; gl.useProgram(P); gl.uniform4f(U.uC, self.cam.xc * dpr, self.cam.yc * dpr, self.cam.f * dpr, 0); gl.uniform2f(U.uV, cv.width, cv.height); gl.uniformMatrix3fv(U.uR, false, basis()); if (U.uEz) gl.uniform1f(U.uEz, P === PC ? BE : EYE[2]);
      if (U.uDM) gl.uniformMatrix3fv(U.uDM, false, iM); if (U.uDP) gl.uniform3fv(U.uDP, dP); if (U.uRing) gl.uniform4fv(U.uRing, rG); if (U.uT) gl.uniform1f(U.uT, self.t); if (U.uSway) gl.uniform1f(U.uSway, self.sway); if (U.uSunAmt) gl.uniform1f(U.uSunAmt, self.sunAmt); if (U.uSunC) gl.uniform3fv(U.uSunC, day.sun); if (U.uSkyC) gl.uniform3fv(U.uSkyC, day.sky);
    }
    var iM = new Float32Array(45), dP = new Float32Array(15), rG = new Float32Array(20), CELL = [[0, 0], [.366, .268], [.730, .096], [.864, .098]];
    function tex(P, n, k, u) { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, TX[k] || null); gl.uniform1i(P.U[n], u); }
    this.render = function (dt) {
      if (self.lost || !self.ready || gl.isContextLost()) return; self.t += dt; var t = self.t, day = mixDay(self.tod), i, j, k;
      var roll = (Math.sin(t * .62) * 2.0 + Math.sin(t * .37 + 1) * .8) * self.calm, pit = (Math.sin(t * .47 + .6) * 1.25 + Math.sin(t * .81) * .35) * self.calm; self.sway = Math.sin(t * .62 - .25) * self.calm;
      self.sunAmt = .94 + .08 * Math.sin(t * .21) + .05 * Math.sin(t * .47 + 1.2);
      var cr = Math.cos(roll * RAD), sr = Math.sin(roll * RAD), cp = Math.cos(pit * RAD), sp = Math.sin(pit * RAD);
      for (i = 0; i < 5; i++) { var d = self.dice[i], m = D.qmat(d.q); for (j = 0; j < 3; j++) { dP[i * 3 + j] = d.p[j]; for (k = 0; k < 3; k++) iM[i * 9 + j * 3 + k] = m[k * 3 + j]; } var g = self.rings[i]; rG[i * 4] = d.p[0]; rG[i * 4 + 1] = d.p[1]; rG[i * 4 + 2] = g.z; rG[i * 4 + 3] = g.on ? g.s : 0; }
      gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
      setU(PQ, day); gl.uniformMatrix3fv(PQ.U.uW, false, [cr, -sr * sp, -sr * cp, 0, cp, -sp, sr, cr * sp, cr * cp].map(Number)); gl.uniform3fv(PQ.U.uZen, day.zen); gl.uniform3fv(PQ.U.uHor, day.hor); gl.uniform3fv(PQ.U.uDeep, day.deep); gl.uniform3fv(PQ.U.uCL, day.cl); gl.uniform3fv(PQ.U.uCS, day.cs); gl.uniform1f(PQ.U.uHaze, 0);
      var SS = []; for (i = 0; i < 4; i++) { var wA = [0, .30, .11, .10][i], sp2 = [.0016, .0012, -.006, .0045][i], az = ((([0, .62 + self.voy * .55, .22, -.30][i] + t * sp2) + 1.4) % 2.8 + 2.8) % 2.8 - 1.4; SS.push(az, wA, CELL[i][0], CELL[i][1]); } gl.uniform4fv(PQ.U.uS, SS);
      /* the harbour grows as a thing does that is sailed up to: slowly, then all at once */
      var vy = self.voy, hw = .30 / (1 - .755 * Math.min(vy, 1)) + Math.max(0, vy - 1) * .85, hc = -.36 * Math.pow(1 - Math.min(1, vy), 1.3) + .02; gl.uniform3f(PQ.U.uHb, hc - hw * .5, hw, .34 - .26 * Math.min(1, vy)); gl.uniform1f(PQ.U.uDusk, Math.max(0, Math.min(1, (self.tod - .66) / .30)));
      tex(PQ, 'uSun', 'sun', 0); tex(PQ, 'uSky', 'sky', 1); tex(PQ, 'uMsk', 'msk', 2); tex(PQ, 'uCloud', 'cloud', 3); tex(PQ, 'uSight', 'sight', 4); tex(PQ, 'uNoise', 'noise', 5);
      gl.bindVertexArray(vaoQ); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      dn = 0; drawGulls(day); drawFlags(day); drawDrops(day, dt);
      if (dn) { setU(PC, day); gl.bindVertexArray(vaoC); gl.bindBuffer(gl.ARRAY_BUFFER, bufC); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn.subarray(0, dn)); gl.drawArrays(gl.TRIANGLES, 0, dn / 7); }
      if (TX.dice) { setU(PD, day); tex(PD, 'uTex', 'dice', 0); gl.uniform1f(PD.U.uGloss, self.gloss || 1); gl.bindVertexArray(vaoD); for (i = 0; i < 5; i++) { if (self.dice[i].hide) continue; gl.uniform1i(PD.U.uMe, i); gl.uniformMatrix3fv(PD.U.uM, false, D.qmat(self.dice[i].q)); gl.uniform3fv(PD.U.uP, self.dice[i].p); gl.drawElements(gl.TRIANGLES, nD, gl.UNSIGNED_SHORT, 0); } }
      setU(PR, day); gl.bindVertexArray(vaoR); for (i = 0; i < 5; i++) { var r = self.rings[i]; if (!r.on) continue; gl.uniform4f(PR.U.uQ, self.dice[i].p[0], self.dice[i].p[1], r.z, r.s); gl.uniform1f(PR.U.uA, r.a); gl.uniform1f(PR.U.uAlpha, r.on); gl.drawElements(gl.TRIANGLES, nR, gl.UNSIGNED_SHORT, 0); }
      gl.bindVertexArray(null);
    };
  }
  window.YSScene = Scene;
})();
