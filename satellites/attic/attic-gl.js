/* THE ATTIC: the light and the things. A small WebGL drawer with no library.
   Every find is a real slab with a front, an edge and a back, lit by one lamp.
   The printed face is always the picture object-render.js makes from the hash. */
(function (root) {
  'use strict';
  var gl = null, cv = null, P = {}, MESH = {}, WHITE = null, VW = 1, VH = 1;

  var NOISE = 'float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}'
    + 'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}'
    + 'float fb(vec2 p){return ns(p)*.5+ns(p*2.1+3.7)*.27+ns(p*4.3+9.1)*.15+ns(p*9.+1.3)*.08;}';
  var HEAD = 'precision highp float;';

  /* ── the finds ── */
  var VS_M = 'attribute vec3 p;attribute vec3 n;attribute vec2 t;attribute float k;uniform mat4 cam;uniform mat3 rot;uniform vec3 pos,scl;uniform vec4 bend;uniform vec2 half_;'
    + 'varying vec3 W,N;varying vec2 T,L;varying float K;void main(){vec3 q=p,m=n;vec2 h=q.xy/half_;'
    /* bend.x = a bow along the height, bend.y = the lower right corner lifts, bend.z = lower edge lifts */
    + 'float c=max(0.,(h.x-h.y)*.5-.05);float e=max(0.,-h.y-.1);'
    + 'q.z+=bend.x*(h.y*h.y-.3)+bend.y*c*c+bend.z*e*e;'
    + 'vec2 g=vec2(bend.y*2.*c*.5,-bend.y*2.*c*.5+bend.x*2.*h.y-bend.z*2.*e)/half_;'
    + 'm=normalize(vec3(m.x-(m.z*g.x),m.y-(m.z*g.y),m.z+dot(m.xy,g)));'
    + 'W=rot*(q*scl)+pos;N=rot*m;T=t;L=h;K=k;gl_Position=cam*vec4(W,1.);}';
  var FS_M = HEAD + 'varying vec3 W,N;varying vec2 T,L;varying float K;uniform float spin;uniform sampler2D face,dust;uniform vec3 lamp,eye,lampc,amb,edge,cold;uniform vec4 look;uniform vec4 fx;uniform vec3 up_;uniform mat3 rot;uniform float fade,rad;' + NOISE
    /* look: gloss, page edge, metal, sealed. fx: dust on, seed, tilt, flat dust */
    + 'void main(){vec3 n=normalize(N),V=normalize(eye-W),Ld=lamp-W;float d=length(Ld);Ld/=d;float k=K;vec3 c=texture2D(face,T).rgb;float gloss=look.x,met=look.z,al=1.;'
    + 'float du=0.;'
    + 'if(k<.5){float g=ns(T*900.)*.5+ns(T*310.)*.5;c*=.95+.1*g;'
    + ' if(look.w>.5){float w=fb(T*vec2(9.,5.)+fx.y);n=normalize(n+rot*vec3((w-.5)*.5,(fb(T*7.+4.)-.5)*.35,0.));}'
    + ' du=texture2D(dust,vec2(L.x*.5+.5,L.y*.5+.5)).r*fx.x;'
    + ' if(fx.w>0.)du=max(du,fx.w*(.35+.65*fb(T*14.+fx.y)));'
    + ' if(du>.015){vec2 s=vec2(1./96.,0.);vec2 uv=L*.5+.5;float a=texture2D(dust,uv+s.xy).r-texture2D(dust,uv-s.xy).r,b=texture2D(dust,uv+s.yx).r-texture2D(dust,uv-s.yx).r;'
    + '  float fz=fb(T*46.+fx.y),f2=ns(T*210.+7.);vec2 fg=vec2(ns(T*70.+.6)-ns(T*70.-.6),ns(T*70.+vec2(9.,.6))-ns(T*70.+vec2(9.,-.6)));'
    + '  n=normalize(n+rot*vec3(-(a*fx.x*2.6+fg.x*.5*du),-(b*fx.x*2.6+fg.y*.5*du),0.));'
    + '  vec3 fl=mix(vec3(.36,.32,.28),vec3(.66,.61,.54),fz*.75+f2*.25);float o=smoothstep(.02,.62,du*(.72+.56*fz));c=mix(c,fl,o*.96);gloss*=1.-o;met*=1.-o;}}'
    + 'else if(k<1.5){c=mix(c*.8,edge,look.y);if(look.y>.5)c*=.72+.4*step(.45,fract(T.x*0.+dot(W-W,W)+(L.y*0.)+fract((K-1.)*40.)))*.6+.2*ns(vec2(L.x+L.y,1.)*60.);gloss*=.6;}'
    + 'else if(k<2.5){c=c*.45+vec3(.05,.035,.025);gloss*=.3;}'
    + 'else if(k<3.5){vec2 q=T;float r=length(q);c=vec3(.018,.016,.018);vec2 qs=vec2(q.x*cos(spin)-q.y*sin(spin),q.x*sin(spin)+q.y*cos(spin));if(r<.34){c=mix(edge,vec3(.9,.82,.66),step(.29,r)*.5);float tl=step(.07,abs(qs.y))*step(abs(qs.y),.21)*step(.45,fract(qs.y*19.))*step(abs(qs.x),.19-abs(qs.y)*.4+.05*sin(floor(qs.y*19.)*5.));c=mix(c,vec3(.9,.82,.66),tl*.75);c=mix(c,vec3(.92,.8,.5),step(abs(qs.y),.045)*step(.08,qs.x)*step(qs.x,.25));if(r<.03)c=vec3(.02);gloss=.2;}else{float a=atan(q.y,q.x);vec3 h=normalize(Ld+V);float an=pow(abs(dot(normalize(vec2(-q.y,q.x)),normalize(h.xy+1e-4))),60.);float gr=.6+.4*sin(r*260.)+.22*sin(atan(qs.y,qs.x)*2.+r*9.);c+=vec3(.5,.42,.32)*an*gr*.55;gloss=.35;}}'
    + 'else if(k<4.5){c=vec3(.62,.44,.2);met=1.;gloss=.8;}'
    + 'else if(k<5.5){c=vec3(.03,.026,.024);gloss=.5;}'
    + 'else{al=.10;c=vec3(.8);gloss=1.6;}'
    + 'float nl=max(0.,dot(n,Ld));float q2=d/rad;float at=1./(1.+q2*q2*q2);vec3 h=normalize(Ld+V);float nh=max(0.,dot(n,h));'
    + 'float sp=pow(nh,mix(14.,90.,clamp(gloss,0.,1.)))*gloss;vec3 lin=c*c;'
    + 'vec3 o=lin*(amb*(.55+.45*dot(n,up_))+lampc*at*(nl*.92+.08));'
    + 'o+=mix(vec3(1.),lin*2.4,met)*lampc*at*sp*(.35+met*.9);'
    + 'o+=cold*pow(1.-max(0.,dot(n,V)),2.)*max(0.,-n.x)*(k<.5?.4:1.);o+=cold*lin*max(0.,-n.x)*.5;'
    /* the wrap: one long streak that slides as the thing turns */
    + 'if(look.w>.5&&k<.5){float s=L.x*.8+L.y*.42+fx.z+(fb(T*6.)-.5)*.16;float st=exp(-s*s*160.)+.35*exp(-pow(s-.22,2.)*900.);o+=lampc*at*st*.8;o+=lampc*at*pow(max(0.,ns(T*vec2(26.,60.)+fx.y)-.72),2.)*3.*sp;}'
    + 'if(k>5.5){float r=pow(1.-max(0.,dot(n,V)),2.);float du6=smoothstep(.02,.4,max(fx.w,texture2D(dust,clamp(L.xy*.5+.5,0.,1.)).r*fx.x));float hl=pow(nh,46.)*.6*(1.-du6);al=(.05+.3*r)*(1.-du6*.7)+hl*.95;o=lampc*at*(hl*2.+r*.25)+vec3(.05)*r;gl_FragColor=vec4(sqrt(o)*fade*al,al*fade);return;}'
    + 'gl_FragColor=vec4(sqrt(max(o,0.))*fade,fade);}';

  /* ── the lump: whatever it is, balled up in thirty years of attic dust. Several skins of
     fluff over one lumpy body, so its edge is soft and nobody can read what is inside. In the
     hand the finger's dust field opens windows in it (dus on) and the thing looks out ── */
  var VS_L = 'attribute vec3 p;attribute vec3 n;attribute vec2 t;uniform mat4 cam;uniform mat3 rot;uniform vec3 pos,scl;uniform vec2 dh;uniform float lay;varying vec3 W,N,O;varying vec2 L,A;void main(){vec3 q=p*(1.+lay*.05);W=rot*(q*scl)+pos;N=rot*normalize(n/scl);O=p;A=t;L=p.xy*scl.xy/dh;gl_Position=cam*vec4(W,1.);}';
  var FS_L = HEAD + 'varying vec3 W,N,O;varying vec2 L,A;uniform sampler2D dust;uniform vec3 lamp,eye,lampc,amb,cold,up_;uniform mat3 rot;uniform float fade,rad,lay,dus,seed;'
    + 'float h3(vec3 p){p=fract(p*.3183+vec3(.11,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}'
    + 'float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1.,0.,0.)),f.x),mix(h3(i+vec3(0.,1.,0.)),h3(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h3(i+vec3(0.,0.,1.)),h3(i+vec3(1.,0.,1.)),f.x),mix(h3(i+vec3(0.,1.,1.)),h3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}'
    + 'void main(){vec3 Q=O+seed;float w1=vn(Q*4.2),fi=vn(Q*vec3(15.,27.,15.)+w1*5.),fj=vn(Q*vec3(62.,40.,54.)-w1*6.);float f=fi*.6+fj*.4;'
    /* the skins thin out where they turn away from the eye, so the edge is a haze of fluff and not a stair of cut lines */
    + 'float al=1.;if(lay>0.){float gz=abs(dot(normalize(N),normalize(eye-W)));al=smoothstep(.0,.16,f-.25-lay*.34)*smoothstep(.10,.66,gz);if(al<.04)discard;}'
    /* only the near half is wiped away: the far half stays, a nest of fluff the find lies in, until the last of it goes */
    + 'if(dus>.5){float du=texture2D(dust,clamp(L*.5+.5,.01,.99)).r;du=max(du,(dus-1.)*smoothstep(.30,-.12,O.z+.22*(vn(Q*5.)-.5)));float th=.23+.20*(vn(Q*13.)-.5)+.10*(f-.5)+lay*.10;if(du<th)discard;}'
    + 'float bk=gl_FrontFacing?1.:.50;vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),V=normalize(eye-W),D=lamp-W;float d=length(D);D/=d;'
    + 'n=normalize(n+rot*(vec3(vn(Q*19.+3.),vn(Q*19.+9.),vn(Q*19.+15.))-.5)*.85);'
    + 'float m=vn(Q*7.5);vec3 c=mix(vec3(.47,.40,.325),vec3(.93,.85,.71),clamp(A.x*.50+(m-.5)*.8+(f-.5)*.9+.10,0.,1.));'
    /* cobweb strands, and a hair or two */
    + 'float we=smoothstep(.018,.0,abs(vn(Q*3.3+vec3(7.,1.,3.))-.5))+smoothstep(.016,.0,abs(vn(Q*4.6+vec3(1.,8.,2.))-.52));c=mix(c,vec3(.88,.86,.82),min(1.,we)*.6);'
    + 'float ha=smoothstep(.014,.0,abs(vn(Q*2.6+vec3(31.,5.,9.))-.47))*step(.52,vn(Q*1.7+4.));c=mix(c,vec3(.16,.11,.08),ha*.8);'
    + 'c*=(.62+.38*A.x)*(.80+.28*lay)*bk;vec3 lin=c*c;float q2=d/rad,at=1./(1.+q2*q2*q2);float nl=max(0.,(dot(n,D)+.30)/1.30);nl*=nl*.4+.6;'
    + 'float rm=pow(1.-max(0.,dot(normalize(N),V)),3.);'
    + 'vec3 o=lin*(amb*(.55+.45*dot(n,up_))+lampc*at*(nl*.95+.03))+lin*lampc*at*rm*1.0+(gl_FrontFacing?1.:0.)*(cold*rm*max(0.,-n.x)*.5+cold*lin*max(0.,-n.x)*.4);'
    + 'gl_FragColor=vec4(sqrt(max(o,0.))*fade*al,fade*al);}';

  /* ── a baked surface under the finger's lamp: colour, which way it faces, how high it stands ── */
  var VS_C = 'attribute vec4 p;uniform mat4 cam;uniform vec4 uvr;uniform mat3 rot;uniform vec3 pos,piv;varying vec2 T;varying vec3 W;void main(){T=mix(uvr.xy,uvr.zw,p.zw);W=rot*(vec3(p.xy,0.)-piv)+piv+pos;gl_Position=cam*vec4(W,1.);}';
  var FS_C = HEAD + 'varying vec2 T;varying vec3 W;uniform sampler2D look,bend,deep;uniform vec3 lamp,lampc,amb,cold;uniform vec4 par;uniform vec2 px;uniform float fade,flat_;uniform mat3 rot;' + NOISE
    /* par: rad, alpha from look, shadow steps on (2: steps scattered, so a wide shadow on the bare floor has no stairs), height scale */
    + 'void main(){vec4 a=texture2D(look,T);if(par.y>.5&&a.a<.02)discard;vec3 c=par.y>.5?a.rgb/max(a.a,.02):a.rgb;vec3 n=normalize(texture2D(bend,T).xyz*2.-1.);n=normalize(rot*n);'
    + 'float h=(texture2D(deep,T).r*260.-200.)*par.w;vec3 Q=W+vec3(0.,0.,h);vec3 L=lamp-Q;float d=length(L);L/=d;'
    + 'float sh=1.;if(par.z>.5){vec3 v=lamp-Q;float oc=0.,jj=par.z>1.5?fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.95:0.;for(int i=1;i<9;i++){float s=(float(i)+jj)*.052;vec3 r=Q+v*s;float hh=texture2D(deep,T+v.xy*s*px).r*260.-200.;oc=max(oc,clamp((hh-r.z-3.)*.05,0.,1.)*(1.-s*1.2));}sh=1.-oc*.82;}'
    + 'float q=d/par.x;float at=1./(1.+q*q*q);float nl=max(0.,dot(n,L));vec3 H=normalize(L+vec3(0.,0.,1.));float sp=pow(max(0.,dot(n,H)),26.)*.16;vec3 l=c*c;'
    + 'vec3 o=l*amb+(l*(nl*.95+.05)+vec3(sp)*l*3.)*lampc*at*sh+l*cold*max(0.,-n.x);'
    + 'float al=par.y>.5?a.a:1.;gl_FragColor=vec4(sqrt(max(o,0.))*al*fade,al*fade);}';

  /* ── the baked room: two bakes with the bulb left and right, mixed as it swings ── */
  var VS_R = 'attribute vec4 p;uniform mat4 cam;varying vec2 T;void main(){T=p.zw;gl_Position=cam*vec4(p.xy,0.,1.);}';
  var FS_R = HEAD + 'varying vec2 T;uniform sampler2D a,b;uniform vec4 par,cat;uniform vec2 size;void main(){vec2 t=T;vec2 e=(t-cat.xy)*size;float g=exp(-dot(e,e)/(cat.z*cat.z));t.y+=(t.y-cat.y-.02)*-cat.w*g;'
    + 'vec3 c=mix(texture2D(a,t).rgb,texture2D(b,t).rgb,par.x);c=c*1.5/(1.+.5*c);c*=par.y;float v=length((T-.5)*vec2(1.,.9));c*=1.-par.z*smoothstep(.35,.8,v);gl_FragColor=vec4(c,1.);}';

  /* ── loose bits: soft shadows, motes, straw, fluff, stubs ── */
  var VS_S = 'attribute vec2 p;attribute vec2 t;attribute vec4 c;attribute float k;uniform vec2 v;varying vec2 T;varying vec4 C;varying float K;void main(){T=t;C=c;K=k;gl_Position=vec4(p.x/v.x*2.-1.,1.-p.y/v.y*2.,0.,1.);}';
  var FS_S = HEAD + 'varying vec2 T;varying vec4 C;varying float K;uniform sampler2D tex;' + NOISE + 'void main(){vec2 q=T*2.-1.;float a=1.;vec3 c=C.rgb;'
    + 'if(K<.5){a=1.-smoothstep(0.,1.,length(q));a*=a;}'
    + 'else if(K<1.5){vec2 e=1.-abs(q);a=smoothstep(0.,.32,e.x)*smoothstep(0.,.32,e.y);}'
    + 'else if(K<2.5){a=smoothstep(0.,.5,1.-abs(q.y));c*=.75+.5*T.y;}'
    + 'else if(K<3.5){float r=length(q);float f=fb(T*5.+C.xy*30.);a=smoothstep(1.,.35,r+(f-.5)*.9)*(.6+.4*f);c*=.75+.5*f;}'
    + 'else if(K<4.5){vec4 s=texture2D(tex,T);gl_FragColor=vec4(s.rgb*C.rgb,s.a)*C.a;return;}'
    + 'else{float n=step(abs(q.x),.94)*step(abs(q.y),.88);float bite=smoothstep(.12,.16,length((q-vec2(-1.,0.))*vec2(2.4,1.)))*smoothstep(.12,.16,length((q-vec2(1.,0.))*vec2(2.4,1.)));a=bite;float ln=smoothstep(.03,.0,abs(abs(q.y)-.68))*step(abs(q.x),.78)+smoothstep(.02,.0,abs(q.x+.5))*step(.4,fract(q.y*4.));c*=1.-.55*ln;c*=.9+.2*ns(T*30.);}'
    + 'a*=C.a;gl_FragColor=vec4(c*a,a);}';

  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  function prog(vs, fs, attrs) {
    var p = gl.createProgram(), i, n, inf, u = {}; gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    for (i = 0; i < attrs.length; i++) gl.bindAttribLocation(p, i, attrs[i]);
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (i = 0; i < n; i++) { inf = gl.getActiveUniform(p, i); u[inf.name.replace('[0]', '')] = gl.getUniformLocation(p, inf.name); }
    return { p: p, u: u, n: attrs.length };
  }
  var CUR = -1;
  function attrs(n) { var i; for (i = 0; i < 4; i++) { if (i < n) gl.enableVertexAttribArray(i); else gl.disableVertexAttribArray(i); } }

  function tex(src, o) {
    var t = gl.createTexture(); o = o || {}; gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(o.px || [0, 0, 0, 0]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (o.mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      if (P.aniso) gl.texParameterf(gl.TEXTURE_2D, P.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
    else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t;
  }
  function bind(u, t, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t || WHITE); gl.uniform1i(u, i); }

  /* ── shapes ───────────────────────────────────────────────────────── */
  function Builder(bx, by, w, h) { this.v = []; this.i = []; this.b = [bx, by, w, h]; }
  Builder.prototype.add = function (x, y, z, nx, ny, nz, k, u, v) {
    var b = this.b; if (u === undefined) { u = (b[0] + b[2] / 2 + Math.max(-b[2] / 2 + 1.5, Math.min(b[2] / 2 - 1.5, x))) / 300; v = (b[1] + b[3] / 2 - Math.max(-b[3] / 2 + 1.5, Math.min(b[3] / 2 - 1.5, y))) / 300; }
    this.v.push(x, y, z, nx, ny, nz, u, v, k); return this.v.length / 9 - 1;
  };
  Builder.prototype.quad = function (a, b, c, d) { this.i.push(a, b, c, a, c, d); };
  function outline(w, h, r) {
    var o = [], c = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]], i, j, a, n = 5, e = 7, p, q;
    for (i = 0; i < 4; i++) { for (j = 0; j <= n; j++) { a = (c[i][2] + j / n) * Math.PI / 2; o.push([c[i][0] + Math.cos(a) * r, c[i][1] + Math.sin(a) * r, Math.cos(a), Math.sin(a)]); }
      p = o[o.length - 1]; q = c[(i + 1) % 4]; a = (q[2]) * Math.PI / 2; var tx = q[0] + Math.cos(a) * r, ty = q[1] + Math.sin(a) * r;
      for (j = 1; j < e; j++) o.push([p[0] + (tx - p[0]) * j / e, p[1] + (ty - p[1]) * j / e, p[2], p[3]]); }
    return o;
  }
  /* a slab: a front of rings so it can bow, a soft edge, a side and a back */
  Builder.prototype.slab = function (w, h, d, r, bev, sideK, ox, oy, oz, kf) {
    var o = outline(w, h, r), n = o.length, RI = 7, i, j, a, rows = [], self = this; ox = ox || 0; oy = oy || 0; oz = oz || 0; kf = kf || 0;
    function row(f) { var s = [], q; for (q = 0; q < n; q++) s.push(f(o[q], q)); rows.push(s); }
    for (j = 0; j <= RI; j++) (function (t) { row(function (p) { return self.add((p[0] - p[2] * bev) * t + ox, (p[1] - p[3] * bev) * t + oy, d / 2 + oz, 0, 0, 1, kf); }); })(Math.max(.001, j / RI));
    for (j = 1; j <= 3; j++) (function (a) { row(function (p) { return self.add(p[0] - p[2] * bev * (1 - Math.sin(a)) + ox, p[1] - p[3] * bev * (1 - Math.sin(a)) + oy, d / 2 - bev * (1 - Math.cos(a)) + oz, p[2] * Math.sin(a), p[3] * Math.sin(a), Math.cos(a), kf); }); })(j / 3 * Math.PI / 2);
    var st = 6; for (j = 0; j <= st; j++) (function (t, jj) { row(function (p) { return self.add(p[0] + ox, p[1] + oy, d / 2 - bev - (d - 2 * bev) * t + oz, p[2], p[3], 0, sideK + (sideK === 1 ? (jj % 2) * .0124 : 0)); }); })(j / st, j);
    row(function (p) { return self.add(p[0] - p[2] * bev + ox, p[1] - p[3] * bev + oy, -d / 2 + oz, p[2] * .5, p[3] * .5, -.85, 2); });
    row(function (p) { return self.add(p[0] * .001 + ox, p[1] * .001 + oy, -d / 2 + oz, 0, 0, -1, 2); });
    for (j = 0; j < rows.length - 1; j++) for (i = 0; i < n; i++) { a = (i + 1) % n; this.quad(rows[j][i], rows[j + 1][i], rows[j + 1][a], rows[j][a]); }
    return this;
  };
  Builder.prototype.disc = function (r, ox, oy, oz, k) {
    var i, n = 72, c = this.add(ox, oy, oz, 0, 0, 1, k, 0, 0), a, p = null, f = null, q, s;
    for (i = 0; i <= n; i++) { a = i / n * Math.PI * 2; q = this.add(ox + Math.cos(a) * r, oy + Math.sin(a) * r, oz, 0, 0, 1, k, Math.cos(a), Math.sin(a));
      s = this.add(ox + Math.cos(a) * r, oy + Math.sin(a) * r, oz - 3, Math.cos(a), Math.sin(a), 0, 5); if (p !== null) { this.i.push(c, p, q); this.quad(p, f, s, q); } p = q; f = s; }
    return this;
  };
  Builder.prototype.dome = function (rx, ry, hz, ox, oy, oz, k) {
    var i, j, n = 36, m = 9, rows = [], s, a, b; for (j = 0; j <= m; j++) { s = []; b = j / m * Math.PI / 2; for (i = 0; i < n; i++) { a = i / n * Math.PI * 2; var x = Math.cos(a) * Math.cos(b), y = Math.sin(a) * Math.cos(b), z = Math.sin(b), l = Math.sqrt(x * x / rx / rx + y * y / ry / ry + z * z / hz / hz); s.push(this.add(ox + x * rx, oy + y * ry, oz + z * hz, x / rx / l, y / ry / l, z / hz / l, k)); } rows.push(s); }
    for (j = 0; j < m; j++) for (i = 0; i < n; i++) { a = (i + 1) % n; this.quad(rows[j][i], rows[j][a], rows[j + 1][a], rows[j + 1][i]); } return this;
  };
  Builder.prototype.tube = function (pts, r, k) {
    var i, j, n = 10, rows = [], s, a, p, q, dx, dy, l; for (i = 0; i < pts.length; i++) { p = pts[Math.max(0, i - 1)]; q = pts[Math.min(pts.length - 1, i + 1)]; dx = q[0] - p[0]; dy = q[1] - p[1]; l = Math.sqrt(dx * dx + dy * dy) || 1; s = [];
      for (j = 0; j < n; j++) { a = j / n * Math.PI * 2; var nx = -dy / l * Math.cos(a), ny = dx / l * Math.cos(a), nz = Math.sin(a); s.push(this.add(pts[i][0] + nx * r, pts[i][1] + ny * r, pts[i][2] + nz * r, nx, ny, nz, k)); } rows.push(s); }
    for (i = 0; i < rows.length - 1; i++) for (j = 0; j < n; j++) { a = (j + 1) % n; this.quad(rows[i][j], rows[i][a], rows[i + 1][a], rows[i + 1][j]); } return this;
  };
  Builder.prototype.done = function () {
    var m = { n: this.i.length, w: this.b[2], h: this.b[3], b: this.b }; m.v = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.v), gl.STATIC_DRAW);
    m.i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(this.i), gl.STATIC_DRAW); return m;
  };
  /* where each kind sits in the 300 by 300 picture, how thick it is, and what it is made of */
  var KIND = {
    RECORD: { r: [0, 0, 300, 300], d: 7, rad: 2, look: [.35, 0, 0], disc: 1 },
    VHS: { r: [62, 12, 176, 272], d: 42, rad: 6, look: [.75, 0, 0] },
    TOY: { r: [56, 10, 188, 278], d: 5, rad: 8, look: [.5, 0, 0], dome: 1 },
    GAME: { r: [12, 62, 276, 180], d: 44, rad: 4, look: [.4, 0, 0], lid: 1 },
    CEREAL: { r: [66, 8, 168, 282], d: 46, rad: 3, look: [.35, 0, 0] },
    COMIC: { r: [59, 9, 182, 282], d: 5, rad: 1.5, look: [.55, 1, 0], soft: 1 },
    PAPERBACK: { r: [66, 11, 169, 278], d: 25, rad: 2, look: [.4, 1, 0], soft: .4 },
    ZINE: { r: [61, 12, 178, 276], d: 4, rad: 1, look: [.12, 1, 0], soft: .8, staple: 1 },
    HANDHELD: { r: [64, 16, 172, 268], d: 34, rad: 16, look: [.7, 0, 0] },
    LUNCHBOX: { r: [27, 66, 246, 178], d: 66, rad: 14, look: [.6, 0, .45], handle: 1 },
    /* the round kinds: built by the workbench, this is only the room each may take */
    KEYCHAIN: { r: [88, 12, 124, 262], d: 70, rad: 9, look: [.6, 0, 0], solid: 1, dy: 6 },
    MASK: { r: [42, 14, 216, 262], d: 150, rad: 40, look: [.4, 0, 0], solid: 1 },
    WINDUP: { r: [44, 24, 212, 246], d: 110, rad: 9, look: [.6, 0, .4], solid: 1 },
    FIGURE: { r: [84, 12, 132, 268], d: 90, rad: 9, look: [.5, 0, 0], solid: 1 },
    CARTRIDGE: { r: [46, 14, 208, 268], d: 50, rad: 9, look: [.5, 0, 0], solid: 1 },
    PROP: { r: [56, 26, 188, 250], d: 130, rad: 9, look: [.5, 0, .3], solid: 1 },
    /* anything whose dust is still on, wherever it lies */
    LUMP: { r: [32, 47, 236, 206], d: 150, rad: 60, look: [0, 0, 0], lump: 1 }
  };
  function mesh(cls) {
    if (MESH[cls]) return MESH[cls];
    var k = KIND[cls], r = k.r, b = new Builder(r[0], r[1], r[2], r[3]), w = r[2], h = r[3], parts = {};
    if (k.disc) parts.disc = new Builder(0, 0, 300, 300).disc(143, 0, 0, 0, 3).done();
    if (k.lid) { b.slab(w - 8, h - 8, k.d - 6, 3, 1.5, 1, 0, 0, -3, 0); b.slab(w, h, k.d * .62, k.rad, 2.5, 1, 0, 0, k.d * .19 + .5, 0); }
    else b.slab(w, h, k.d, k.rad, cls === 'LUNCHBOX' ? 10 : cls === 'HANDHELD' ? 8 : Math.min(3, k.d * .4), 1);
    if (k.handle) { b.tube([[-52, h / 2 - 4, 0], [-50, h / 2 + 14, 0], [-38, h / 2 + 24, 0], [0, h / 2 + 27, 0], [38, h / 2 + 24, 0], [50, h / 2 + 14, 0], [52, h / 2 - 4, 0]], 6, 5);
      b.slab(34, 26, 9, 4, 2, 4, 0, -h / 2 + 12, k.d / 2 + 2, 4); }
    if (k.staple) { b.tube([[-w / 2 + 3, 72, 3], [-w / 2 + 3, 46, 3]], 1.4, 4); b.tube([[-w / 2 + 3, -46, 3], [-w / 2 + 3, -72, 3]], 1.4, 4); }
    var m = b.done(); if (k.dome) parts.dome = new Builder(r[0], r[1], w, h).dome(58, 76, 46, 0, h / 2 - (170 - 0), k.d / 2, 6).done();
    m.parts = parts; m.k = k; MESH[cls] = m; return m;
  }

  /* six faces of a cube blown up to a ball, pushed out of shape by its own number */
  var LUMPS = {};
  function lumpMesh(seed) {
    var id = Math.floor(seed * 7) % 9; if (LUMPS[id]) return LUMPS[id];
    var N = 17, f, i, j, a, b, v = [], q = [], key = {}, map = [], P3 = [], ix = [], k, l, s = id * 13.7 + 1.3;
    function hs(x, y, z) { var t = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + s) * 43758.5453; return t - Math.floor(t); }
    function mixv(p, r, t) { return p + (r - p) * t; }
    function vn(x, y, z) { var X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = x - X, w = y - Y, t = z - Z; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); t = t * t * (3 - 2 * t);
      return mixv(mixv(mixv(hs(X, Y, Z), hs(X + 1, Y, Z), u), mixv(hs(X, Y + 1, Z), hs(X + 1, Y + 1, Z), u), w), mixv(mixv(hs(X, Y, Z + 1), hs(X + 1, Y, Z + 1), u), mixv(hs(X, Y + 1, Z + 1), hs(X + 1, Y + 1, Z + 1), u), w), t); }
    for (f = 0; f < 6; f++) for (j = 0; j <= N; j++) for (i = 0; i <= N; i++) {
      a = Math.tan((i / N * 2 - 1) * .7854); b = Math.tan((j / N * 2 - 1) * .7854); q = f === 0 ? [a, b, 1] : f === 1 ? [-a, b, -1] : f === 2 ? [1, b, -a] : f === 3 ? [-1, b, a] : f === 4 ? [a, 1, -b] : [a, -1, b];
      k = q.map(function (e) { return Math.round(e * 9000); }).join(); if (key[k] === undefined) {
        l = Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2]); q = [q[0] / l, q[1] / l, q[2] / l];
        /* fuller than a ball, so what it holds is covered to the corners */
        var pw = 3.1, e = Math.pow(Math.pow(Math.abs(q[0]), pw) + Math.pow(Math.abs(q[1]), pw) + Math.pow(Math.abs(q[2]), pw), -1 / pw), n1 = vn(q[0] * 1.6 + 5, q[1] * 1.6 + 5, q[2] * 1.6 + 5) - .5, n2 = vn(q[0] * 3.9 + 9, q[1] * 3.9 + 9, q[2] * 3.9 + 9) - .5, n3 = vn(q[0] * 8 + 9, q[1] * 8 + 9, q[2] * 8 + 9) - .5, r = e * (1 + n1 * .20 + n2 * .17 + n3 * .06);
        key[k] = P3.length; P3.push([q[0] * r, q[1] * r, q[2] * r, 0, 0, 0, Math.max(0, Math.min(1, .55 + n2 * 1.5 + n3 * .9))]); }
      map.push(key[k]); }
    for (f = 0; f < 6; f++) for (j = 0; j < N; j++) for (i = 0; i < N; i++) { a = f * (N + 1) * (N + 1) + j * (N + 1) + i; ix.push(map[a], map[a + 1], map[a + N + 2], map[a], map[a + N + 2], map[a + N + 1]); }
    for (i = 0; i < ix.length; i += 3) { a = P3[ix[i]]; b = P3[ix[i + 1]]; f = P3[ix[i + 2]]; var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = f[0] - a[0], wy = f[1] - a[1], wz = f[2] - a[2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; for (j = 0; j < 3; j++) { l = P3[ix[i + j]]; l[3] += nx; l[4] += ny; l[5] += nz; } }
    for (i = 0; i < P3.length; i++) { a = P3[i]; l = Math.sqrt(a[3] * a[3] + a[4] * a[4] + a[5] * a[5]) || 1; v.push(a[0], a[1], a[2], a[3] / l, a[4] / l, a[5] / l, a[6], 0); }
    var m = { n: ix.length }; m.v = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); m.i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    LUMPS[id] = m; return m;
  }

  /* ── maths ── */
  function rotM(rx, ry, rz) {
    var a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
    /* Rx * Ry * Rz, columns first */
    return [c * e, a * f + b * d * e, b * f - a * d * e, -c * f, a * e - b * d * f, b * e + a * d * f, d, -b * c, a * c];
  }
  function mul3(A, B) { var o = [], i, j; for (j = 0; j < 3; j++) for (i = 0; i < 3; i++) o[j * 3 + i] = A[i] * B[j * 3] + A[3 + i] * B[j * 3 + 1] + A[6 + i] * B[j * 3 + 2]; return o; }
  function mul4(A, B) { var o = [], i, j; for (j = 0; j < 4; j++) for (i = 0; i < 4; i++) o[j * 4 + i] = A[i] * B[j * 4] + A[4 + i] * B[j * 4 + 1] + A[8 + i] * B[j * 4 + 2] + A[12 + i] * B[j * 4 + 3]; return o; }
  /* a camera like the one that baked the picture: fov is for the whole frame height */
  function look(eye, to, up, fov, asp) {
    var f = [to[0] - eye[0], to[1] - eye[1], to[2] - eye[2]], l = Math.sqrt(f[0] * f[0] + f[1] * f[1] + f[2] * f[2]), D = l; f = [f[0] / l, f[1] / l, f[2] / l];
    var s = [f[1] * up[2] - f[2] * up[1], f[2] * up[0] - f[0] * up[2], f[0] * up[1] - f[1] * up[0]]; l = Math.sqrt(s[0] * s[0] + s[1] * s[1] + s[2] * s[2]); s = [s[0] / l, s[1] / l, s[2] / l];
    var u = [s[1] * f[2] - s[2] * f[1], s[2] * f[0] - s[0] * f[2], s[0] * f[1] - s[1] * f[0]], d = function (a) { return -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]); };
    var V = [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, d(s), d(u), -d(f), 1], t = 1 / Math.tan(fov * Math.PI / 360), n = .02 * D, r = 40 * D;
    return mul4([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0], V);
  }
  function put(M, x, y, z) { var w = M[3] * x + M[7] * y + M[11] * z + M[15]; return [(M[0] * x + M[4] * y + M[8] * z + M[12]) / w, (M[1] * x + M[5] * y + M[9] * z + M[13]) / w, w]; }

  /* ── drawing ── */
  var QB, SB, SV = [], DUSTNONE;
  function use(p) { if (CUR !== p) { gl.useProgram(p.p); CUR = p; } }
  function begin(w, h) { VW = w; VH = h; gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(.03, .02, .025, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); CUR = -1; }
  function quadBuf(x0, y0, x1, y1) { gl.bindBuffer(gl.ARRAY_BUFFER, QB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([x0, y1, 0, 0, x1, y1, 1, 0, x0, y0, 0, 1, x1, y0, 1, 1]), gl.STREAM_DRAW); attrs(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0); }

  function room(cam, a, b, mix, gain, vig, w, h, cat) {
    use(P.r); quadBuf(-w / 2, -h / 2, w / 2, h / 2); gl.uniformMatrix4fv(P.r.u.cam, false, cam); bind(P.r.u.a, a, 0); bind(P.r.u.b, b, 1); gl.uniform4f(P.r.u.par, mix, gain, vig, 0); gl.uniform4fv(P.r.u.cat, cat || [9, 9, .1, 0]); gl.uniform2f(P.r.u.size, w, h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  /* o: cam, t:[look,bend,deep], rect:[x0,y0,x1,y1], uv:[u0,v0,u1,v1], lamp, lampc, amb, cold, rad, alpha, shadow, hs, rot, pos, piv, fade */
  var I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function baked(o) {
    var u = P.c.u, r = o.rect, uv = o.uv || [0, 0, 1, 1]; use(P.c); quadBuf(r[0], r[1], r[2], r[3]); gl.uniformMatrix4fv(u.cam, false, o.cam); gl.uniform4fv(u.uvr, uv);
    gl.uniformMatrix3fv(u.rot, false, o.rot || I3); gl.uniform3fv(u.pos, o.pos || [0, 0, 0]); gl.uniform3fv(u.piv, o.piv || [0, 0, 0]);
    bind(u.look, o.t[0], 0); bind(u.bend, o.t[1], 1); bind(u.deep, o.t[2], 2); gl.uniform3fv(u.lamp, o.lamp); gl.uniform3fv(u.lampc, o.lampc); gl.uniform3fv(u.amb, o.amb); gl.uniform3fv(u.cold, o.cold);
    gl.uniform4f(u.par, o.rad, o.alpha ? 1 : 0, +o.shadow || 0, o.hs === undefined ? 1 : o.hs); gl.uniform2f(u.px, (uv[2] - uv[0]) / (r[2] - r[0]), -(uv[3] - uv[1]) / (r[3] - r[1])); gl.uniform1f(u.fade, o.fade === undefined ? 1 : o.fade); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function drawMesh(m) { gl.bindBuffer(gl.ARRAY_BUFFER, m.v); attrs(4); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 36, 24); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 36, 32); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); }
  /* o: cam, cls, face, dust, pos, rot(3x3), s(scale), lamp, eye, lampc, amb, cold, rad, up, bend[3], slide, sealed, tilt, seed, haze, fade */
  function find(o) {
    var m = mesh(o.cls), k = m.k, u = P.m.u, s = o.s, R = o.rot; use(P.m); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.frontFace(gl.CCW); if (o.clearDepth !== false) gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(u.cam, false, o.cam); gl.uniformMatrix3fv(u.rot, false, R); gl.uniform3fv(u.pos, o.pos); gl.uniform3f(u.scl, s, s, s); gl.uniform2f(u.half_, m.w / 2, m.h / 2);
    bind(u.face, o.face || DUSTNONE, 0); bind(u.dust, o.dust || DUSTNONE, 1); gl.uniform3fv(u.lamp, o.lamp); gl.uniform3fv(u.eye, o.eye); gl.uniform3fv(u.lampc, o.lampc); gl.uniform3fv(u.amb, o.amb); gl.uniform3fv(u.cold, o.cold); gl.uniform1f(u.rad, o.rad);
    gl.uniform3fv(u.up_, o.up || [0, 0, 1]); gl.uniform1f(u.fade, o.fade === undefined ? 1 : o.fade);
    var ec = o.ec || [.87, .79, .62]; gl.uniform3fv(u.edge, ec); gl.uniform1f(u.spin, o.spin || 0); gl.uniform4f(u.fx, o.dust ? 1 : 0, o.seed || 0, o.tilt || 0, o.haze || 0);
    var b = o.bend || [0, 0, 0];
    if (k.disc) { gl.uniform4f(u.look, .4, 0, 0, 0); gl.uniform4f(u.bend, 0, 0, 0, 0); gl.uniform3fv(u.edge, o.label || [.65, .2, .14]); var sl = (o.slide || 0) * s; gl.uniform3f(u.pos, o.pos[0] + R[0] * sl, o.pos[1] + R[1] * sl, o.pos[2] + R[2] * sl); drawMesh(m.parts.disc); gl.uniform3fv(u.pos, o.pos); gl.uniform3fv(u.edge, ec); }
    gl.uniform4f(u.look, o.sealed ? 1 : k.look[0] * (o.gloss === undefined ? 1 : o.gloss), k.look[1], k.look[2], o.sealed ? 1 : 0); gl.uniform4f(u.bend, b[0], b[1], b[2], 0); drawMesh(m);
    if (m.parts.dome) { gl.depthMask(false); drawMesh(m.parts.dome); gl.depthMask(true); }
    gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST);
  }
  /* o: as find, with half (its three half sizes in the world), dh (what one dust field covers), dust, skins, keep (do not clear depth) */
  function lump(o) {
    var m = lumpMesh(o.seed || 0), u = P.l.u, i, n = o.skins || 5; use(P.l); gl.enable(gl.DEPTH_TEST); if (!o.dust) { gl.enable(gl.CULL_FACE); gl.frontFace(gl.CCW); } if (!o.keep) gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(u.cam, false, o.cam); gl.uniformMatrix3fv(u.rot, false, o.rot); gl.uniform3fv(u.pos, o.pos); gl.uniform3fv(u.scl, o.half); gl.uniform2fv(u.dh, o.dh || [1, 1]); bind(u.dust, o.dust || DUSTNONE, 0);
    gl.uniform3fv(u.lamp, o.lamp); gl.uniform3fv(u.eye, o.eye); gl.uniform3fv(u.lampc, o.lampc); gl.uniform3fv(u.amb, o.amb); gl.uniform3fv(u.cold, o.cold); gl.uniform1f(u.rad, o.rad); gl.uniform3fv(u.up_, o.up || [0, 0, 1]); gl.uniform1f(u.fade, o.fade === undefined ? 1 : o.fade); gl.uniform1f(u.dus, o.dust ? 1 + (o.nest || 0) : 0); gl.uniform1f(u.seed, (o.seed || 0) % 11);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.v); attrs(3); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i);
    for (i = 0; i < n; i++) { gl.uniform1f(u.lay, i / Math.max(1, n - 1)); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); }
    gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST);
  }
  /* loose bits are gathered in screen points and drawn together. k: 0 soft dot, 1 soft slab, 2 straw, 3 fluff, 4 picture, 5 ticket stub */
  function bit(k, x, y, w, h, a, r, g, b, al) {
    var c = Math.cos(a), s = Math.sin(a), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]], o = [0, 1, 2, 0, 2, 3], i, p, X, Y;
    for (i = 0; i < 6; i++) { p = q[o[i]]; X = p[0] * w / 2; Y = p[1] * h / 2; SV.push(x + X * c - Y * s, y + X * s + Y * c, p[0] * .5 + .5, p[1] * .5 + .5, r, g, b, al, k); }
  }
  /* a soft slab through four screen corners */
  function bit4(k, p, r, g, b, al) { var o = [0, 1, 2, 0, 2, 3], t = [[0, 0], [1, 0], [1, 1], [0, 1]], i, q; for (i = 0; i < 6; i++) { q = o[i]; SV.push(p[q][0], p[q][1], t[q][0], t[q][1], r, g, b, al, k); } }
  function flush(add, tx) {
    if (!SV.length) return; use(P.s); gl.bindBuffer(gl.ARRAY_BUFFER, SB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(SV), gl.STREAM_DRAW); attrs(4);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 36, 8); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 36, 16); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 36, 32);
    gl.uniform2f(P.s.u.v, VW, VH); bind(P.s.u.tex, tx, 0); if (add) gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.TRIANGLES, 0, SV.length / 9); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); SV = [];
  }

  /* ── the round things (attic-things.js builds them) ──
     k.x is what a part is made of: 0 matt plastic, 1 shiny plastic, 2 metal, 3 rubber, 4 fur and cloth,
     5 painted tin, 6 print, 7 a lit screen (its picture is in the print), 10 a lamp or an eye that glows in its own paint, 8 clear plastic and glass, 9 a dark hole. k.y is the joint it hangs on */
  var VS_T = 'attribute vec3 p;attribute vec3 n;attribute vec4 c;attribute vec2 k;uniform mat4 cam,bn[6];uniform mat3 rot;uniform vec3 pos;uniform float s;varying vec3 W,N,O;varying vec4 C;varying float M;'
    + 'void main(){mat4 b=bn[int(k.y+.5)];vec4 q=b*vec4(p,1.);W=rot*(q.xyz*s)+pos;N=rot*(mat3(b[0].xyz,b[1].xyz,b[2].xyz)*n);O=p;C=c;M=k.x;gl_Position=cam*vec4(W,1.);}';
  var FS_T = HEAD + 'varying vec3 W,N,O;varying vec4 C;varying float M;uniform sampler2D lab;uniform vec3 lamp,eye,lampc,amb,cold,up_;uniform mat3 rot;uniform float fade,rad,seed,haze,wear,glow,time;'
    + 'float h3(vec3 p){p=fract(p*.3183+vec3(.11,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}'
    + 'float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1.,0.,0.)),f.x),mix(h3(i+vec3(0.,1.,0.)),h3(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h3(i+vec3(0.,0.,1.)),h3(i+vec3(1.,0.,1.)),f.x),mix(h3(i+vec3(0.,1.,1.)),h3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}'
    + 'void main(){vec3 V=normalize(eye-W),D=lamp-W;float d=length(D);D/=d;vec3 n=normalize(N);if(dot(n,V)<0.)n=normalize(n-V*dot(n,V)*1.02);'
    + 'float gls=.3,met=0.,soft=0.,lit=0.,fur=0.,ao=C.a;vec3 c=C.rgb,Q=O+seed*13.;float b=vn(Q*.27),a=vn(Q*.075+vec3(b,-b,b)*.8),e=vn(Q*1.1+vec3(b)*2.);'
    + 'if(M<.5){gls=.30;}else if(M<1.5){gls=.85;}else if(M<2.5){met=1.;gls=.8;n=normalize(n+rot*(vec3(vn(Q*.5),vn(Q*.5+7.),vn(Q*.5+13.))-.5)*.13);}'
    + 'else if(M<3.5){soft=1.;gls=.34;n=normalize(n+rot*(vec3(vn(Q*.55),vn(Q*.55+7.),vn(Q*.55+13.))-.5)*.30+rot*(vec3(e,vn(Q*1.1+7.),vn(Q*1.1+13.))-.5)*.22);c*=.86+.28*a;c=mix(c,c*c*1.05,(1.-ao)*.6);}'
    + 'else if(M<4.5){fur=1.;gls=0.;float fi=vn(Q*vec3(1.5,.32,1.5));n=normalize(n+rot*(vec3(vn(Q*vec3(1.2,.25,1.2)),fi,vn(Q*vec3(1.2,.25,1.2)+9.))-.5)*.95);c*=.62+.7*fi;}'
    + 'else if(M<5.5){gls=.7;}'
    + 'else if(M<6.5||(M<7.5&&C.b>.001)){vec4 t=texture2D(lab,C.xy);if(M<6.5){c=C.b>.5?t.rgb:vec3(.80,.73,.6);gls=.42;}else{c=mix(vec3(.05,.06,.05),t.rgb,glow);lit=glow;gls=.8;}}'
    + 'else if(M<7.5){lit=glow;gls=.8;c=vec3(.10,.09,.07);}else if(M<8.5){gls=1.2;}else if(M<9.5){c=C.rgb*.35;gls=.05;}else{lit=glow;gls=1.;c=C.rgb*mix(.5,1.,glow);}'
    /* years in a loft: scuffs on the proud places, grime in the corners */
    + 'if(M<6.5&&M!=4.){float ed=smoothstep(.70,1.,ao)*smoothstep(.62-.16*wear,.70,b*.55+e*.45);if(M>4.5&&M<5.5){float rb=ed*wear*1.4;c=mix(c,mix(vec3(.55,.50,.44),vec3(.36,.17,.08),a),min(rb,.9));met=max(met,rb*.5);}else if(met<.5)c=mix(c,c*.55+vec3(.30,.27,.22),min(1.,ed*(.16+wear*.7))*(1.-soft*.6));else c=mix(c,vec3(.27,.13,.07),smoothstep(.46,.86,a*.6+b*.25+e*.15)*wear*.9);'
    + 'c*=mix(1.,.80+.30*a,.5+wear*.5);}c=mix(c,vec3(.23,.17,.12),(1.-ao)*(1.-ao)*(.34+.3*wear)*(1.-lit));'
    /* what dust is left on it */
    + 'if(haze>0.){float up=clamp(dot(n,up_)*.5+.5,0.,1.);float h=smoothstep(.30,.95,haze*(.55+.75*up)*(.55+.9*b*.6+.5*a*.6)*1.35);c=mix(c,vec3(.60,.555,.49),h*.93);gls*=1.-h;met*=1.-h;lit*=1.-h;}'
    + 'vec3 lin=c*c,T=normalize(D+V),R=reflect(-V,n);float q2=d/rad,at=1./(1.+q2*q2*q2),wr=mix(.10,.34,max(soft,fur)),nl=clamp((dot(n,D)+wr)/(1.+wr),0.,1.);nl*=mix(1.,.45+.55*ao,.8);float fr=pow(1.-max(0.,dot(n,V)),4.);'
    + 'vec3 o=lin*(amb*(.55+.45*dot(n,up_))*(.35+.65*ao)+lampc*at*(nl*.92+.05*ao));'
    + 'o+=lin*lampc*at*(soft*vec3(.16,.06,.03)*pow(clamp(1.-abs(dot(n,D)),0.,1.),2.)+fur*fr*.5);'
    /* the room in a shiny thing: the bulb, the warm boards, the cold window */
    + 'vec3 en=mix(vec3(.020,.012,.012),vec3(.30,.185,.095),smoothstep(-.35,.85,R.y))*(.7+.5*vn(R*3.));en+=cold*9.*smoothstep(.45,.9,-R.x)*smoothstep(.75,.2,abs(R.y-.15));en*=lampc*.36*(.25+.75*ao);'
    + 'vec3 sc=mix(vec3(1.),lin*1.7,met);float ex=mix(26.,150.,min(gls,1.)),sp=pow(max(0.,dot(n,T)),ex)*gls;o=mix(o,o*.30,met);'
    + 'o+=lampc*at*sp*sc*(.42+met*1.1)*(.3+.7*ao)*(1.-fur);o+=en*sc*(met*1.35+(1.-met)*gls*(.055+.75*fr));'
    + 'o+=cold*fr*max(0.,-n.x)*.9+cold*lin*max(0.,-n.x)*.5;'
    + 'if(lit>0.){vec3 t=C.b>.001?c*c:C.rgb;if(M>9.5)t*=.35+.75*max(0.,n.z);o+=t*lit*(C.b>.001?1.25:1.6);}'
    + 'gl_FragColor=vec4(sqrt(max(o,0.))*fade,fade);}';
  var IDM = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], BN = new Float32Array(96);
  /* a built thing goes to the drawer once; give(old) hands its memory back */
  function put3(b) { var g = { n: b.n, v: gl.createBuffer(), i: gl.createBuffer() }; gl.bindBuffer(gl.ARRAY_BUFFER, g.v); gl.bufferData(gl.ARRAY_BUFFER, b.v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, b.i, gl.STATIC_DRAW); return g; }
  function give(g) { if (g) { gl.deleteBuffer(g.v); gl.deleteBuffer(g.i); } }
  /* o: as find(), and mesh (from put3), bones (up to six 4x4), print (a texture), wear 0 to 1, glow 0 to 1 */
  function thing(o) {
    var u = P.t.u, i, j, m = o.mesh; use(P.t); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.frontFace(gl.CCW); if (o.clearDepth !== false) gl.clear(gl.DEPTH_BUFFER_BIT);
    for (i = 0; i < 6; i++) for (j = 0; j < 16; j++) BN[i * 16 + j] = ((o.bones && o.bones[i]) || IDM)[j];
    gl.uniformMatrix4fv(u.cam, false, o.cam); gl.uniformMatrix4fv(u.bn, false, BN); gl.uniformMatrix3fv(u.rot, false, o.rot); gl.uniform3fv(u.pos, o.pos); gl.uniform1f(u.s, o.s); bind(u.lab, o.print || DUSTNONE, 0);
    gl.uniform3fv(u.lamp, o.lamp); gl.uniform3fv(u.eye, o.eye); gl.uniform3fv(u.lampc, o.lampc); gl.uniform3fv(u.amb, o.amb); gl.uniform3fv(u.cold, o.cold); gl.uniform1f(u.rad, o.rad); gl.uniform3fv(u.up_, o.up || [0, 0, 1]); gl.uniform1f(u.fade, o.fade === undefined ? 1 : o.fade);
    gl.uniform1f(u.seed, o.seed || 0); gl.uniform1f(u.haze, o.haze || 0); gl.uniform1f(u.wear, o.wear || 0); gl.uniform1f(u.glow, o.glow || 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.v); attrs(4); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 48, 12); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 48, 24); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 48, 40);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST);
  }
  function init(canvas) {
    cv = canvas; var o = { alpha: false, antialias: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' };
    try { gl = cv.getContext('webgl', o) || cv.getContext('experimental-webgl', o); } catch (e) { gl = null; }
    if (!gl) return false;
    P.aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    P.m = prog(VS_M, FS_M, ['p', 'n', 't', 'k']); P.l = prog(VS_L, FS_L, ['p', 'n', 't']); P.t = prog(VS_T, FS_T, ['p', 'n', 'c', 'k']); P.c = prog(VS_C, FS_C, ['p']); P.r = prog(VS_R, FS_R, ['p']); P.s = prog(VS_S, FS_S, ['p', 't', 'c', 'k']);
    QB = gl.createBuffer(); SB = gl.createBuffer(); WHITE = tex(null, { px: [255, 255, 255, 255] }); DUSTNONE = tex(null, { px: [0, 0, 0, 255] }); MESH = {}; LUMPS = {}; return true;
  }

  /* ── the dust: a little field of heights that a finger pushes about ── */
  function Dust(cls, seed) {
    var N = 96, i, x, y, k = KIND[cls].r, a = this.h = new Float32Array(N * N); this.N = N; this.px = new Uint8Array(N * N * 4); this.w = k[2]; this.ht = k[3]; this.t = null; this.dirty = true; this.left = 1; this.fall = [];
    function hs(p, q) { var s = Math.sin(p * 127.1 + q * 311.7 + seed * 74.7) * 43758.5453; return s - Math.floor(s); }
    function ns(p, q) { var X = Math.floor(p), Y = Math.floor(q), f = p - X, g = q - Y; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (hs(X, Y) * (1 - f) + hs(X + 1, Y) * f) * (1 - g) + (hs(X, Y + 1) * (1 - f) + hs(X + 1, Y + 1) * f) * g; }
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) { i = y * N + x; a[i] = .42 + .30 * ns(x * .07, y * .07) + .22 * ns(x * .22, y * .22) + .10 * hs(x, y); }
    this.sum = this.total(); this.full = this.sum;
  }
  Dust.prototype.total = function () { var s = 0, i; for (i = 0; i < this.h.length; i++) s += Math.min(.5, this.h[i]); return s; };
  /* one move of the finger, in the face's own points, centre 0, y up. What is scraped up piles ahead of it; off the edge it falls */
  Dust.prototype.push = function (x0, y0, x1, y1, R) {
    var N = this.N, h = this.h, w = this.w, H = this.ht, dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy), st = Math.max(1, Math.ceil(L / (R * .35))), s, X, Y, i, x, y, got, cx = w / N, cy = H / N, ux = L > .5 ? dx / L : 0, uy = L > .5 ? dy / L : 0, d, f, t, moved = 0;
    if (L > .5) { this.ux = ux; this.uy = uy; }
    for (s = 1; s <= st; s++) {
      X = x0 + dx * s / st; Y = y0 + dy * s / st; got = this.load || 0;
      var a0 = Math.max(0, Math.floor((X - R + w / 2) / cx)), a1 = Math.min(N - 1, Math.ceil((X + R + w / 2) / cx)), b0 = Math.max(0, Math.floor((Y - R + H / 2) / cy)), b1 = Math.min(N - 1, Math.ceil((Y + R + H / 2) / cy));
      for (y = b0; y <= b1; y++) for (x = a0; x <= a1; x++) { d = Math.sqrt(Math.pow((x + .5) * cx - w / 2 - X, 2) + Math.pow((y + .5) * cy - H / 2 - Y, 2)) / R; if (d > 1) continue; i = y * N + x; f = (1 - d * d); f = Math.min(1, f * 1.5) * .8; t = h[i] * f; h[i] -= t; got += t * .5; moved += t; }
      /* the pile rides ahead of the finger and leaves a low bank on both sides */
      var ax = X + ux * R * 1.12, ay = Y + uy * R * 1.12, Rr = R * .62, drop = got * .22, n = 0; this.load = Math.min(60, got - drop);
      a0 = Math.max(0, Math.floor((ax - Rr + w / 2) / cx)); a1 = Math.min(N - 1, Math.ceil((ax + Rr + w / 2) / cx)); b0 = Math.max(0, Math.floor((ay - Rr + H / 2) / cy)); b1 = Math.min(N - 1, Math.ceil((ay + Rr + H / 2) / cy));
      for (y = b0; y <= b1; y++) for (x = a0; x <= a1; x++) { d = Math.sqrt(Math.pow((x + .5) * cx - w / 2 - ax, 2) + Math.pow((y + .5) * cy - H / 2 - ay, 2)) / Rr; if (d < 1) n++; }
      if (n > 3) for (y = b0; y <= b1; y++) for (x = a0; x <= a1; x++) { d = Math.sqrt(Math.pow((x + .5) * cx - w / 2 - ax, 2) + Math.pow((y + .5) * cy - H / 2 - ay, 2)) / Rr; if (d < 1) { i = y * N + x; h[i] = Math.min(1.15, h[i] + drop * (1 - d) * 3 / n); } }
      if ((Math.abs(ax) > w / 2 - 4 || Math.abs(ay) > H / 2 - 4) && this.load > 2) { this.fall.push([ax, ay, ux, uy, Math.min(1, this.load / 18)]); this.load *= .35; }
    }
    this.dirty = true; this.sum = this.total(); this.left = this.sum / this.full; return moved;
  };
  Dust.prototype.lift = function () { this.load = 0; };
  Dust.prototype.puff = function (k) { var i, h = this.h; for (i = 0; i < h.length; i++) h[i] *= k; this.dirty = true; };
  Dust.prototype.tex = function () {
    if (!this.dirty && this.t) return this.t; var i, h = this.h, p = this.px, v; for (i = 0; i < h.length; i++) { v = Math.max(0, Math.min(255, h[i] * 220)); p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = v; p[i * 4 + 3] = 255; }
    if (!this.t) this.t = tex(null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.N, this.N, 0, gl.RGBA, gl.UNSIGNED_BYTE, p); this.dirty = false; return this.t;
  };
  Dust.prototype.free = function () { if (this.t) gl.deleteTexture(this.t); this.t = null; };

  root.ATTIC_GL = { init: init, begin: begin, tex: tex, room: room, baked: baked, find: find, lump: lump, thing: thing, put3: put3, give: give, bit: bit, bit4: bit4, flush: flush, rotM: rotM, mul3: mul3, mul4: mul4, look: look, put: put, KIND: KIND, Dust: Dust,
    drop: function (t) { if (t) gl.deleteTexture(t); }, lost: function () { return !gl || gl.isContextLost(); }, gl: function () { return gl; } };
})(window);
