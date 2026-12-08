// The window in the new look (docs/ART.md): every form is a signed distance field, marched per pixel.
// The plain is the simulation's 7 by 8 board at 8 metres a cell: x from -28 to 28, z from 0 (the sill) to 64 (the far row).
// What stands in each cell comes in as a small table of numbers (a 56 by 4 texture, read with CA, CB, CC, CD below);
// everything that moves comes in as a short list of movers.
// A becoming is a blend of two forms, so nothing pops.
export const VERT = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
export const CAM = { ro: [0, 30, -40], pitch: -0.2356, focal: 2.675 }; // the same numbers as in main() below
const SRC = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec4 uPhase;
// The cells' table. It is a texture and not four arrays of uniforms because WebGL promises only 224 uniform slots to a fragment
// program, and four arrays of 56 beside the movers would need more than the weakest phones have.
//   row 0 (CA): form code, the form it is changing from, how far along (1 done), its eye's seed
//   row 1 (CB): size, a count (a nest's eggs), what lies on the ground (1 Doormat, 2 Previous Version, 3 Salt, 4 Chalk Line), that one's seed
//   row 2 (CC): a husk (1 a signpost, 2 a streetlamp, 3 an arch; 0 none), where in the cell it stands (x, z), the cell's own small light
//   row 3 (CD): wet (0 or 1), the way a gust bends what stands here (x, z, times its life), spare
//   (row 2's husk 4 is a weathervane: the fraction on its code is where its arrow points, a turn from 0 to 1; husk 6 a sundial, 7 a well, the fraction how many Things are down it, tenths)
//   row 3's .w (night six): 1 a walking Creditor's reach (it ages what it passes), 2 an Appetite's next bite
uniform highp sampler2D uCells;
#define CA(i) texelFetch(uCells,ivec2(i,0),0)
#define CB(i) texelFetch(uCells,ivec2(i,1),0)
#define CC(i) texelFetch(uCells,ivec2(i,2),0)
#define CD(i) texelFetch(uCells,ivec2(i,3),0)
uniform vec4 uMovA[24]; uniform vec4 uMovB[24]; uniform vec4 uMovC[24]; uniform int uMovN;
uniform vec4 uRing[4]; uniform vec4 uAim;
uniform vec4 uLight[6]; // pools of light on the plain: x, z, shape (1 the lamp's three by three, 2 a whole row, 3 one cell, 4 a cell and the four beside), strength
uniform vec4 uHand;     // yesterday's hand: the cell it reaches for (x, z), how far along (0 to 1, then it lifts away), strength (0 off)
uniform vec4 uRain[2];  // rain on the three by three round a cell: x, z, strength (0 off), spare
uniform vec4 uTide[2];  // The Tide, a puddle three cells wide with a face: x, z, how many Things it still carries, 1 while it is there
uniform vec4 uHand2;    // where on the picture the sky above that cell is (x, in the picture's own units); the rest is spare
uniform vec4 uVP;    // the rectangle being drawn, in buffer pixels: the whole window, or the round close shot
uniform vec4 uPort;  // the close shot of a guest at the glass: on, body form, eye seed, glance (0 at you, 1 down at the sack)
uniform vec4 uPort2; // knock lean, seconds since it came, leg length, grow (0 to 1)
uniform vec4 uBake;  // a piece for the table (uPort.x is 2): kind, count (what an Usher or a Moth Choir carries, a nest's eggs, a streetlamp), leg length, half the frame's height in metres
uniform vec4 uBake2; // the frame's middle height, how steeply it is looked down on, solid (a Moth Choir in light), spare
uniform vec4 uClock;   // night six: the clock's row (z), how far along (0 to 1), what (0 a wind, 1 a Bent clock's sorry, 2 a Bent wind going back), strength
uniform vec4 uGust[4]; // night five: a gust's line in the air: its first cell (x, z), dir + 4 * whose (0 the breath, 1 a Weather, 2 a Weather's tell), life (0 to 1)
out vec4 fragColor;
#define PI 3.14159265
float hash1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash1(i),hash1(i+vec2(1,0)),f.x),mix(hash1(i+vec2(0,1)),hash1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vnoise(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sdCap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}
float sdEll(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/max(k1,1e-4);}
float sdBox(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float sdCyl(vec3 p,float h,float r){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float sdTorus(vec3 p,float R,float r){return length(vec2(length(p.xy)-R,p.z))-r;}

// ---------- the light: dusk, then the night, then dawn ----------
vec3 SUN,SUNC,AMB;
void light(){
  float n=uPhase.x,d=uPhase.y;
  vec3 dir=mix(vec3(.86,.19,-.47),vec3(-.58,.36,-.73),n);
  dir=mix(dir,vec3(-.8,.2,-.3),d);
  SUN=normalize(dir);
  SUNC=mix(vec3(1.55,1.02,.58),vec3(.46,.62,1.1),n);
  SUNC=mix(SUNC,vec3(1.5,.98,.72),d);
  AMB=mix(vec3(.15,.25,.36),vec3(.075,.125,.27),n);
  AMB=mix(AMB,vec3(.3,.27,.3),d);
}
vec3 house(vec3 p,vec3 n){vec3 l=vec3(0.,11.,-10.)-p;float dl=length(l);l/=dl;
  return vec3(1.7,1.05,.42)*max(dot(n,l),0.)/(1.+dl*dl/520.)*uPhase.x*(1.-uPhase.y);}
// ---------- the forms: local space, y = 0 is the ground, -z faces the window ----------
vec3 eyeOf(float c){c=floor(c+.01);
  if(c>22.5){                                  // night five, Wind's forms
    if(c<23.5)return vec3(.8,2.95,-.96);       // Rolling Spud: on its face, above the axle
    if(c<24.5)return vec3(1.85,.98,-.3);       // Flying Fish: a fish's
    if(c<25.5)return vec3(.95,2.05,-.2);       // Forwarding Addresses: by the seal
    if(c<26.5)return vec3(0.,2.,-.45);         // Tumbler: in the middle of the knot
    if(c<27.5)return vec3(0.,2.05,-.38);       // Runaway Button: in the middle of its face, between the holes
    return vec3(0.,2.42,-1.3);}                // The Whistling Finger: a Bone's
  if(c>21.5)return vec3(.12,5.15,-.32);        // Fish in a Coat: the one whose head is out of the collar
  if(c>20.5)return vec3(1.3,.85,-1.1);         // Lifeboat Egg: on its bow
  if(c>19.5)return vec3(1.72,2.5,-.62);        // Coral: on a knob
  if(c>18.5)return vec3(-.15,2.15,-1.95);      // Potato's Breath: where a potato's is
  if(c>17.5)return vec3(.1,3.42,-.62);         // Bloom: in its middle
  if(c>16.5)return vec3(0.,.78,2.3);          // Welcome Tongue: on its bulb
  if(c>15.5)return vec3(1.05,1.08,-1.25);     // The Apology: on a knuckle
  if(c>14.5)return vec3(0.,.95,-1.22);        // Yolk Sun: on its shell
  if(c>13.5)return vec3(2.4,6.47,-.39);       // Lantern Fish, afloat
  if(c<1.5)return vec3(-.15,2.15,-1.95);     // Tuber
  if(c<2.5)return vec3(1.85,.98,-.3);        // Fish
  if(c<3.5)return vec3(1.55,.95,-.55);       // Plant
  if(c<5.5)return vec3(0.,1.95,-1.12);       // Egg
  if(c<6.5)return vec3(0.,2.42,-1.3);        // Bone
  if(c<10.5)return vec3(-.15,1.65,-1.95);    // Potato Vine
  if(c<11.5)return vec3(1.55,.62,-1.05);     // Nest
  if(c<12.5)return vec3(0.,2.95,-.1);        // Rib Fence
  return vec3(0.,3.,-1.);
}
vec3 watchEye(int i){ // the Watcher is a potato with all its eyes open: five more, set on its skin
  if(i==0)return vec3(-1.44,2.7,-1.02);if(i==1)return vec3(1.24,3.1,-1.47);if(i==2)return vec3(2.55,1.47,-.84);
  if(i==3)return vec3(-1.76,1.02,-.9);return vec3(.46,.76,-1.78);}
float fTuber(vec3 q){q.y-=1.75;q.xz*=rot(.5);float d=sdEll(q,vec3(2.7,1.8,2.1));
  d=smin(d,length(q-vec3(1.5,.6,.4))-1.2,.85);d=smin(d,length(q-vec3(-1.6,-.15,.5))-1.35,.9);return d;}
float fFish(vec3 q){vec3 f=q-vec3(.15,.78,0.);float d=sdEll(f,vec3(2.2,.72,.5));
  d=smin(d,sdEll(f-vec3(-2.42,.04,0.),vec3(.6,.86,.07)),.24);d=smin(d,sdEll(f-vec3(.1,.76,0.),vec3(1.,.4,.06)),.16);return d;}
float fPlant(vec3 q){q.x+=.45;float d=sdEll(q-vec3(1.44,.74,0.),vec3(.9,.74,.84));
  d=smin(d,sdCap(q,vec3(1.44,1.24,0.),vec3(1.12,3.56,0.),.17,.1),.28);
  vec3 a=q-vec3(1.12,3.56,0.);vec3 l1=a;l1.xy*=rot(-.6);l1.xz*=rot(.5);vec3 l2=a;l2.xy*=rot(.78);l2.xz*=rot(-.35);
  d=smin(d,sdEll(l1-vec3(1.6,0.,0.),vec3(1.64,.1,.7)),.14);d=smin(d,sdEll(l2-vec3(-1.48,0.,0.),vec3(1.52,.1,.64)),.14);
  vec3 tl=q-vec3(-1.,.4,0.);tl.xy*=rot(-.22);d=smin(d,sdEll(tl,vec3(1.56,.1,.6)),.24);return d;}
float fEgg(vec3 q){q.y-=1.42;float k=q.y>0.?1.9:1.42;return sdEll(q,vec3(1.18,k,1.18));}
float fBone(vec3 q){float d=1e9;
  for(int i=0;i<3;i++){float fi=float(i);vec3 r=q-vec3(0.,0.,(fi-1.)*1.25);float R=1.75-abs(fi-1.)*.2;
    float t=sdTorus(vec3(r.x,r.y*.82,r.z),R,.15);t=max(t,-(r.y+.1));d=min(d,t);}
  return smin(d,sdCap(q,vec3(0.,2.12,-1.6),vec3(0.,2.1,1.6),.2,.2),.3);}
float fVine(vec3 q){float d=fTuber(q+vec3(0.,.55,0.));
  for(int i=0;i<3;i++){float fi=float(i);vec3 r=q-vec3(-1.5+fi*1.5,.0,.6-fi*.5);r.xz*=rot(fi*1.1);
    float t=sdTorus(vec3(r.x,r.y,r.z),1.25,.11);t=max(t,-r.y);d=smin(d,t,.2);
    d=smin(d,sdEll(r-vec3(1.25,.45,0.),vec3(.2,.5,.42)),.12);}
  return d;}
float fNest(vec3 q,float eggs){vec3 r=q-vec3(0.,.55,0.);
  float d=length(vec2(length(r.xz)-1.75,r.y*1.25))-.55;d+=.06*sin(atan(r.z,r.x)*17.+r.y*9.);
  for(int i=0;i<3;i++){if(float(i)>=eggs)break;float a=float(i)*2.1+.4;d=min(d,sdEll(r-vec3(cos(a)*.62,.2,sin(a)*.62),vec3(.48,.64,.48)));}
  return d*.85;}
float fFence(vec3 q){float d=1e9;
  for(int i=0;i<3;i++){vec3 r=q-vec3((float(i)-1.)*2.66,0.,0.);float t=sdTorus(vec3(r.x,r.y*.42,r.z),1.15,.15);t=max(t,-(r.y+.1));d=min(d,t);}
  return smin(d,sdCap(q,vec3(-4.,2.78,0.),vec3(4.,2.78,0.),.17,.17),.3);}
float fTree(vec3 q){float d=sdCap(q,vec3(0.),vec3(.16,4.5,0.),.27,.13);d=min(d,sdCap(q,vec3(0.,.05,0.),vec3(0.,.4,0.),.5,.28));
  float cr=sdEll(q-vec3(.2,5.3,0.),vec3(1.5,.95,1.4));cr=smin(cr,sdEll(q-vec3(-.75,5.95,.2),vec3(.85,.62,.8)),.35);
  return smin(d,cr,.35);}
float fYolk(vec3 q){ // Yolk Sun: a cracked shell, and the yolk risen out of it
  vec3 s=q-vec3(0.,1.15,0.);
  float sh=abs(sdEll(s,vec3(1.25,1.3,1.25)))-.07;
  sh=max(sh,s.y-.3-.2*sin(atan(s.z,s.x)*7.));
  return min(sh,length(q-vec3(0.,3.7+.12*sin(uTime*1.3),0.))-.95);}
float fApology(vec3 q){ // The Apology: two hands clasped on the ground, terribly sorry
  vec3 a=vec3(abs(q.x),q.y,q.z);
  float d=sdEll(a-vec3(.72,.78,0.),vec3(1.1,.8,1.45));
  d=smin(d,sdEll(a-vec3(1.9,.5,.25),vec3(.95,.5,1.05)),.45);
  for(int i=0;i<4;i++){float fi=float(i);vec3 f=q-vec3(0.,1.36,-1.05+fi*.68);f.xy*=rot(mod(fi,2.)<.5?.52:-.52);d=smin(d,sdEll(f,vec3(.78,.23,.25)),.1);}
  return smin(d,sdEll(a-vec3(.2,1.12,1.6),vec3(.26,.28,.55)),.14);}
float fTongue(vec3 q){ // Welcome Tongue: a leaf rolled out like a tongue, toward the house
  float d=sdEll(q-vec3(0.,.55,2.9),vec3(.75,.6,.7));
  d=smin(d,sdBox(q-vec3(0.,.1,-.2),vec3(1.15,.03,3.))-.09,.25);
  return min(d,sdCap(q,vec3(-1.1,.47,-3.35),vec3(1.1,.47,-3.35),.46,.46));}
float fBloom(vec3 q){ // Bloom: one great flower on a short stem
  float d=sdCap(q,vec3(0.),vec3(.1,2.6,0.),.2,.14);
  vec3 h=q-vec3(.1,3.05,0.);
  d=smin(d,sdEll(h,vec3(.78,.5,.78)),.2);
  float an=atan(h.z,h.x),r=length(h.xz),a6=mod(an+PI/6.,PI/3.)-PI/6.;
  vec3 pq=vec3(r*cos(a6),h.y-.26*(r-.6),r*sin(a6));
  return smin(d,sdEll(pq-vec3(1.6,0.,0.),vec3(1.05,.14,.52)),.14);}
float fCoral(vec3 q){ // Coral: a few fat branches, each ending in a knob
  float d=1e9;
  for(int i=0;i<4;i++){float fi=float(i),a=fi*1.7+.4;vec3 b0=vec3(cos(a)*.5,0.,sin(a)*.5),b1=vec3(cos(a)*1.9,2.3+.5*sin(fi*2.3),sin(a)*1.9);
    d=smin(d,sdCap(q,b0,b1,.42,.3),.3);d=smin(d,length(q-b1)-.5,.2);}
  return d;}
float fBoat(vec3 q,float aux){ // Lifeboat Egg: half a shell on its side for a hull, a twig for a mast, a leaf for a sail; whoever it carries looks over the side
  vec3 h=q-vec3(0.,1.05,0.);
  float sh=abs(sdEll(h,vec3(2.35,1.25,1.3)))-.07;
  sh=max(sh,h.y-.18-.1*sin(atan(h.z,h.x)*9.));
  float d=min(sh,sdCap(q,vec3(.25,.3,0.),vec3(.25,4.1,0.),.08,.05));
  d=min(d,sdEll(q-vec3(1.08,2.75,0.),vec3(.8,1.08,.07)));
  if(aux>.5)d=min(d,length(q-vec3(-1.05,1.55,0.))-.56);
  return d;}
float coatFishD(vec3 q,float n){ // the fish of a Fish in a Coat: one stands on its tail with its head out of the collar; each of the others shows a tail at a cuff
  vec3 h=q-vec3(0.,4.75,0.);
  float d=sdEll(h,vec3(.5,1.05,.36));
  d=smin(d,sdEll(h-vec3(0.,.2,.34),vec3(.08,.5,.3)),.1);
  if(n>1.5){vec3 t=q-vec3(2.5,1.55,0.);t.xy*=rot(.5);d=min(d,sdEll(t,vec3(.52,.85,.1)));}
  if(n>2.5){vec3 t=q-vec3(-2.5,1.55,0.);t.xy*=rot(-.5);d=min(d,sdEll(t,vec3(.52,.85,.1)));}
  return d;}
float fCoat(vec3 q,float n){ // Fish in a Coat: a raincoat standing by itself, buttoned to the neck
  vec3 c=q;c.z*=1.25;
  float d=sdCap(c,vec3(0.,.9,0.),vec3(0.,3.3,0.),1.45,.82)/1.25;
  d=max(d,.22-q.y);
  for(int i=0;i<2;i++){float sg=i==0?-1.:1.;d=smin(d,sdCap(q,vec3(sg*.72,3.35,0.),vec3(sg*2.1,2.15,0.),.36,.3),.18);}
  d=smin(d,length(vec2(length(q.xz)-.62,q.y-3.98))-.2,.15);
  return min(d,coatFishD(q,n));}
// ---------- night five: what Wind makes ----------
float fSpud(vec3 q){ // Rolling Spud: a potato squashed round into a wheel, a groove round its hub; it rolls on its edge
  vec3 w=q-vec3(0.,2.15,0.);float d=sdEll(w,vec3(2.15,2.15,1.12));
  d+=.06*sin(w.x*2.3+1.)*sin(w.y*2.1)*sin(w.z*3.);
  d=max(d,-(length(vec2(length(w.xy)-1.35,w.z+1.12))-.16));   // the groove on its face
  float rr=length(w.xy);d+=.11*smoothstep(1.6,2.05,rr)*smoothstep(.2,.6,sin(atan(w.y,w.x)*11.));   // a tread round its edge, like a tyre
  return min(d,sdCap(w,vec3(0.,0.,-1.7),vec3(0.,0.,1.7),.2,.2));}  // and a twig through its middle for an axle
float wingsD(vec3 q){ // a Flying Fish's two wings: its side fins grown wide, held up like a dragonfly's
  float d=1e9;
  for(int i=0;i<2;i++){float sg=i==0?-1.:1.;vec3 w=q-vec3(.35,1.15,sg*.35);w.yz*=rot(sg*.28);w.xz*=rot(sg*.4);
    d=min(d,sdEll(w-vec3(-.35,0.,sg*1.95),vec3(1.35,.05,2.)));}
  return d;}
float fFlyFish(vec3 q){return min(fFish(q),wingsD(q));}
float fEnvelope(vec3 q){ // Forwarding Addresses: a letter standing up, sealed, with a seedling looking out of its top
  float d=sdBox(q-vec3(0.,1.35,0.),vec3(1.75,1.2,.1))-.05;
  d=min(d,sdCap(q,vec3(-.3,2.4,0.),vec3(-.4,3.5,0.),.08,.06));
  d=min(d,sdEll(q-vec3(-.95,3.55,0.),vec3(.6,.1,.3)));d=min(d,sdEll(q-vec3(.15,3.75,0.),vec3(.55,.1,.28)));
  return d;}
float fTumbler(vec3 q){ // Tumbler: a Walker curled up into a ball of its own legs, rolling like a tumbleweed
  vec3 w=q-vec3(0.,2.,0.);float d=1e9;
  for(int i=0;i<4;i++){float fi=float(i);vec3 r=w;r.xz*=rot(fi*.8);r.yz*=rot(.6+fi*.9);d=min(d,sdTorus(r,1.75,.11));}
  d=min(d,length(w)-.72);
  for(int i=0;i<3;i++){float a=float(i)*2.1+.3;d=min(d,sdEll(w-vec3(cos(a)*1.9,sin(a)*1.9,.3),vec3(.3,.12,.2)));}   // a foot here and there
  return d;}
float fButton(vec3 q){ // Runaway Button: a great sewing button standing on its edge, four holes, a raised rim
  vec3 w=q-vec3(0.,2.05,0.);
  float d=sdCyl(w.xzy,.32,2.02)-.06;
  d=smin(d,min(sdTorus(w-vec3(0.,0.,-.36),1.72,.16),sdTorus(w-vec3(0.,0.,.36),1.72,.16)),.08);   // the raised rim, both faces
  for(int i=0;i<4;i++){vec2 h=vec2(i<2?-.62:.62,mod(float(i),2.)<.5?-.62:.62);d=max(d,-(length(w.xy-h)-.3));}
  return d;}
float fWhistle(vec3 q){ // The Whistling Finger: a Bone that has grown one long finger, crooked at the tip, as if to whistle
  float d=fBone(q);
  vec3 a=vec3(0.,2.1,-1.6),b=vec3(.1,4.6,-1.7),c=vec3(.15,6.,-2.3),e=vec3(.1,6.25,-3.05);
  float f=min(sdCap(q,a,b,.42,.36),sdCap(q,b,c,.36,.3));f=min(f,sdCap(q,c,e,.3,.26));
  f=smin(f,length(q-b)-.46,.12);f=smin(f,length(q-c)-.38,.1);
  return smin(d,f,.3);}
vec3 bellyOf(float c){ // a point on the skin of the side that faces the glass when the Thing stands at rest
  if(c<1.5)return vec3(.6,1.62,-2.1);    // Tuber
  if(c<2.5)return vec3(-.2,.78,-.5);     // Fish
  if(c<3.5)return vec3(.7,.6,-.84);      // Plant: its bulb
  if(c<5.5)return vec3(0.,1.05,-1.12);   // Egg
  return vec3(0.,1.66,-1.2);             // Bone: slung under the near end of the spine
}
// The Spare Room keeps a drawer in its belly (.25 on the form code: pulled out, it is empty; .4: pushed home, it holds someone).
float drawerD(float c,vec3 q,float body,float dr){
  vec3 A=bellyOf(c);float s=c<1.5?1.5:c<2.5?.7:c<3.5?.78:1.;vec3 o=(q-A)/s;
  float d=1e9;
  if(c<5.5)d=max(body-.05,max(max(abs(o.x)-.46,abs(o.y)-.27),o.z-.5)*s);  // a raised panel that follows the skin
  if(dr<.32||c>5.5){float bx=sdBox(o-vec3(0.,0.,.05),vec3(.43,.24,.62))-.03;d=min(d,min(bx,length(o-vec3(0.,0.,-.66))-.09)*s);}
  return d;
}
float F(float c,vec3 q,float aux){
  float d;float dr=fract(c+.01);c=floor(c+.01);
  if(c>22.5){if(c<23.5)d=fSpud(q);else if(c<24.5)d=fFlyFish(q);else if(c<25.5)d=fEnvelope(q);else if(c<26.5)d=fTumbler(q);else if(c<27.5)d=fButton(q);else d=fWhistle(q);}else
  if(c>21.5)d=fCoat(q,aux);else if(c>20.5)d=fBoat(q,aux);else
  if(c>19.5)d=fCoral(q);else if(c>18.5)d=fTuber(q);else if(c>17.5)d=fBloom(q);else
  if(c>16.5)d=fTongue(q);else if(c>15.5)d=fApology(q);else if(c>14.5)d=fYolk(q);else
  if(c>13.5){d=min(fFish((q-vec3(0.,5.2,0.))/1.3)*1.3,sdCap(q,vec3(0.),vec3(0.,4.7,0.),.035,.03));}else
  if(c<1.5)d=fTuber(q);else if(c<2.5)d=fFish(q);else if(c<3.5)d=fPlant(q);else if(c<5.5)d=fEgg(q);
  else if(c<6.5)d=fBone(q);else if(c<10.5)d=fVine(q);else if(c<11.5)d=fNest(q,aux);else if(c<12.5)d=fFence(q);else if(c<13.5)d=fTree(q);
  d=smin(d,length(q-eyeOf(c))-.2,.1);
  if(dr>.55&&c<1.5){for(int i=0;i<5;i++)d=smin(d,length(q-watchEye(i))-(.24+.03*float(i)),.1);}
  if(dr>.1&&dr<.5&&c<6.5)d=min(d,drawerD(c,q,d,dr));
  return d;
}
float mothsD(vec3 q,float n,float solid,out float part){ // The Moth Choir: moths about what they carry; small and thin in the dark
  float d=1e9;part=0.;float sc=mix(.45,1.,solid);
  for(int i=0;i<7;i++){float fi=float(i);
    vec3 c=vec3(sin(uTime*(.7+.13*fi)+fi*2.1)*2.9,7.2+sin(uTime*(.9+.11*fi)+fi*1.3)*2.7,cos(uTime*(.6+.17*fi)+fi*.9)*2.9);
    vec3 m=(q-c)/sc;m.xz*=rot(fi*1.9+uTime*.4);
    float b=sdEll(m,vec3(.2,.2,.55));
    vec3 w=vec3(abs(m.x),m.y,m.z);w.xy*=rot(.6*sin(uTime*13.+fi*2.));
    b=min(b,sdEll(w-vec3(.66,0.,-.05),vec3(.68,.06,.46)));
    d=min(d,b*sc*.8);}
  if(solid>.5){for(int i=0;i<4;i++){if(float(i)>=n)break;float fi=float(i);
    vec3 e=q-vec3(sin(fi*1.7+uTime*.5)*1.15,5.9+fi*1.3,cos(fi*1.7+uTime*.5)*1.15);
    float ed=sdEll(e,vec3(.62,.84,.62));if(ed<d){d=ed;part=1.;}}}
  return d;}
// ---------- what the last map() call found nearest ----------
float gA,gB,gK,gSeed,gAux,gKind;vec3 gQ;float gS,gD; // gD: distance to the nearest real surface (a cell wall is not one)
vec2 legs(vec3 q,float hipX,float L,float ph,float walk,float tr){ // returns distance of two stilt legs under a body; forward is +x. tr: it wears trousers (the Trouser Fish), and .y is 1 where the cloth is nearest
  float d=1e9,ct=1e9;
  for(int s=0;s<2;s++){float sg=s==0?-1.:1.;
    float ps=fract(ph+(s==0?0.:.5)),off=0.,lift=0.;
    if(walk>.5){if(ps<.6)off=.85-1.7*(ps/.6);else{float u=(ps-.6)/.4;off=-.85+1.7*u;lift=.6*sin(PI*u);}}
    vec3 hip=vec3(hipX,L,sg*.3),foot=vec3(hipX+off,lift+.07,sg*.54);
    vec3 hf=foot-hip;float LL=max(.6,length(hf)*.52),dl=min(length(hf),2.*LL-.01);vec3 dir=normalize(hf);
    vec3 mid=hip+dir*dl*.5,fw=vec3(1.,.1,0.),n=normalize(fw-dir*dot(fw,dir));
    vec3 knee=mid+n*sqrt(max(LL*LL-dl*dl*.25,0.));
    float l=min(sdCap(q,hip,knee,.11,.076),sdCap(q,knee,foot,.076,.054));
    l=smin(l,length(q-knee)-.13,.08);l=min(l,sdEll(q-(foot+vec3(.14,-.02,0.)),vec3(.3,.06,.18)));
    d=min(d,l);
    if(tr>.5){ct=min(ct,sdCap(q,hip+vec3(0.,.1,0.),knee,.33,.27));ct=min(ct,sdCap(q,knee,mix(knee,foot,.78),.27,.21));}}
  if(tr>.5){ct=smin(ct,sdEll(q-vec3(hipX+.1,L+.14,0.),vec3(.66,.38,.68)),.2);if(ct<d)return vec2(ct,1.);}
  return vec2(d,0.);
}
float usher(vec3 p,float ph,float n,out float part){
  float H=9.4+.13*sin(ph*4.*PI);vec3 hc=vec3(0.,H,0.);float d=1e9;part=0.;
  for(int s=0;s<2;s++){float sg=s==0?-1.:1.;
    float ps=fract(ph+(s==0?0.:.5)),off,lift=0.;
    if(ps<.6)off=-1.8+3.6*(ps/.6);else{float u=(ps-.6)/.4;off=1.8-3.6*u;lift=1.25*sin(PI*u);}
    vec3 hip=hc+vec3(sg*.5,-.1,0.),foot=vec3(sg*.72,lift+.1,off);
    vec3 hf=foot-hip;float L=5.15,dl=min(length(hf),2.*L-.02);vec3 dir=normalize(hf);
    vec3 mid=hip+dir*dl*.5,fw=vec3(0.,.15,-1.),nn=normalize(fw-dir*dot(fw,dir));
    vec3 knee=mid+nn*sqrt(max(L*L-dl*dl*.25,0.));
    float l=min(sdCap(p,hip,knee,.2,.115),sdCap(p,knee,foot,.115,.06));
    l=smin(l,length(p-knee)-.19,.12);l=smin(l,sdEll(p-(foot+vec3(0.,-.03,-.16)),vec3(.26,.085,.42)),.08);
    d=min(d,l);}
  vec3 q=p-hc;q.xy*=rot(.045*sin(ph*2.*PI));
  // one bulge for each Thing it still carries
  float top=.95;float b=sdEll(q-vec3(0.,.95,0.),vec3(1.22,1.18,1.02));
  if(n>1.5){b=smin(b,sdEll(q-vec3(.14,2.5,.06),vec3(1.02,.98,.9)),.42);top=2.5;}
  if(n>2.5){b=smin(b,sdEll(q-vec3(-.1,3.8,0.),vec3(.8,.82,.72)),.38);top=3.8;}
  if(n>3.5){b=smin(b,sdEll(q-vec3(.08,4.95,0.),vec3(.7,.72,.64)),.34);top=4.95;}
  b=smin(b,sdCap(q,vec3(-.03,top+.7,0.),vec3(0.,top+1.3,-.12),.17,.13),.3);
  b=smin(b,length(q-vec3(0.,top+1.62,-.16))-.43,.1);
  b=smin(b,sdCap(q,vec3(0.,top+1.58,-.45),vec3(0.,top+1.4,-1.35),.1,.018),.09);
  b=smin(b,sdCap(q,vec3(.8,top-.05,0.),vec3(1.15,top-1.05,-1.3),.14,.065),.22);
  d=smin(d,b,.16);
  float cap=sdCyl(q-vec3(0.,top+2.06,-.14),.11,.31);
  float sw=.25*sin(ph*2.*PI+1.);
  cap=min(cap,sdCap(q,vec3(.42,.35,.72),vec3(.3+sw*.3,-2.9,1.05+sw),.24,.03));
  cap=min(cap,sdCap(q,vec3(-.42,.35,.72),vec3(-.34+sw*.25,-2.5,1.2+sw*.8),.24,.03));
  if(cap<d){d=cap;part=1.;}
  float lan=length(q-vec3(1.15,top-1.6,-1.35))-.23;
  if(lan<d){d=lan;part=2.;}
  return d;
}
float fingerD(vec3 p,out float part){ // a fingertip the size of a hill, come down from the room: its pad rests at y = 0
  part=0.;float d=sdCap(p,vec3(0.,3.5,0.),vec3(0.,90.,2.),3.5,4.2);
  float nail=max(sdEll(p-vec3(0.,6.,-2.9),vec3(2.35,3.3,1.3)),d-.14);
  if(nail<d){d=nail;part=1.;}
  return d;}
float twin(vec3 p,float ph,float n,float side,out float part){ // half of one tall thin person, cut down the middle: one leg, one arm, half a head
  float hp=abs(sin(ph*2.*PI));float H=7.6+.5*hp;
  p.xz*=rot(-side*.5);                      // turned a little, so the face it was cut along shows to the window
  vec3 q=p-vec3(0.,H,0.);
  float b=sdEll(q-vec3(0.,1.7,0.),vec3(1.05,2.1,.72));
  b=smin(b,length(q-vec3(0.,4.75,-.05))-.82,.35);
  if(n>.5)b=smin(b,sdEll(q-vec3(side*.45,.55,-.5),vec3(.72,.7,.62)),.3);
  if(n>1.5)b=smin(b,sdEll(q-vec3(side*.4,2.,-.45),vec3(.6,.58,.5)),.26);
  vec3 sh=vec3(side*.95,3.1,0.),hand=sh+vec3(side*1.5,-1.3-.3*hp,-.9);
  b=smin(b,sdCap(q,sh,hand,.2,.13),.18);
  if(n>2.5)b=smin(b,sdEll(q-hand-vec3(side*.3,-.55,0.),vec3(.72,.68,.62)),.2);   // what it has picked up
  float cut=-q.x*side,d=max(b,cut);part=cut>b?1.:0.;
  vec3 hip=vec3(side*.32,-.2,0.),foot=vec3(side*.32,-H+1.1*hp+.1,-.7*sin(ph*2.*PI));
  vec3 knee=(hip+foot)*.5+vec3(0.,0.,-.95);
  float l=min(sdCap(q,hip,knee,.2,.12),sdCap(q,knee,foot,.12,.07));
  l=smin(l,length(q-knee)-.2,.12);l=smin(l,sdEll(q-(foot+vec3(0.,-.03,-.16)),vec3(.26,.085,.42)),.08);
  if(l<d){d=l;part=0.;}
  return d;}
float tideD(vec3 p,float n,out float part){ // what shows above The Tide's water: its two eyes, and the backs of what it carries
  part=0.;float d=1e9;
  for(int i=0;i<4;i++){if(float(i)>=n)break;float fi=float(i);vec3 c=vec3(-7.2+fi*4.8,-.1,1.3+.5*sin(fi*2.1));
    d=min(d,sdEll(p-c,vec3(1.5,.85+.15*sin(uTime*1.3+fi),.9)));}
  for(int i=0;i<2;i++){float sx=i==0?-1.:1.;float e=length(p-vec3(sx*2.5,.8+.14*sin(uTime*1.7+sx),-.7))-1.05;if(e<d){d=e;part=1.;}}
  return d;}
float vaneD(vec3 p,float turn,out float part);
float sundialD(vec3 p,out float part);
float wellD(vec3 p,float n,out float part);
float doorD(vec3 p,out float part);
float huskD(vec3 p,float lampPost,out float part){part=0.;
  if(lampPost>6.75)return doorD(p,part);       // a door (night seven): what an emptied Landlord leaves
  if(lampPost>5.5)return wellD(p,floor(fract(lampPost)*10.+.5),part); // a well (night six): what an Appetite leaves
  if(lampPost>4.5)return sundialD(p,part);                            // a sundial (night six): what a Creditor leaves
  if(lampPost>2.5)return vaneD(p,fract(lampPost),part); // a weathervane (night five)
  if(lampPost>1.5){ // an arch: what an emptied twin leaves, bent over until its head meets the ground
    float d=max(sdTorus(p,3.3,.42),-p.y);
    d=smin(d,length(p-vec3(3.3,.55,0.))-.7,.3);
    return min(d,sdEll(p-vec3(-3.3,.1,-.2),vec3(.5,.14,.7)));}
  if(lampPost>.5){ // a streetlamp: what a Moth Choir leaves standing
    float d=sdCap(p,vec3(0.),vec3(0.,8.2,0.),.16,.09);d=min(d,sdCap(p,vec3(0.,.12,0.),vec3(0.,.5,0.),.42,.2));
    d=smin(d,sdCap(p,vec3(0.,8.2,0.),vec3(1.15,8.85,0.),.08,.07),.2);
    float hd=sdEll(p-vec3(1.3,8.5,0.),vec3(.5,.62,.5));if(hd<d){d=hd;part=2.;}
    return d;}
  float d=sdCap(p,vec3(-.9,0.,.3),vec3(0.,7.2,0.),.12,.09);d=min(d,sdCap(p,vec3(.9,0.,-.3),vec3(0.,7.2,0.),.12,.09));
  vec3 q=p-vec3(0.,7.6,0.);float bx=sdBox(q,vec3(.75,.5,.6))-.05;bx=max(bx,-sdBox(q-vec3(0.,.12,-.2),vec3(.62,.42,.6)));
  d=min(d,bx);
  float fl=sdBox(p-vec3(.95,8.6,0.),vec3(.7,.3,.03));fl=min(fl,sdCap(p,vec3(0.,8.,0.),vec3(.25,9.,0.),.05,.05));
  if(fl<d){d=fl;part=1.;}
  return d;
}
float weatherD(vec3 p,float ph,float n,float puff,out float part){ // The Weather: a cloud on stilts with a face; it puffs its cheeks before it blows
  float H=7.4+.15*sin(ph*4.*PI);vec3 hc=vec3(0.,H,0.);float d=1e9;part=4.;
  for(int s=0;s<2;s++){float sg=s==0?-1.:1.;
    float ps=fract(ph+(s==0?0.:.5)),off,lift=0.;
    if(ps<.6)off=-1.6+3.2*(ps/.6);else{float u=(ps-.6)/.4;off=1.6-3.2*u;lift=1.1*sin(PI*u);}
    vec3 hip=hc+vec3(sg*.75,.2,0.),foot=vec3(sg*.85,lift+.1,off);
    vec3 hf=foot-hip;float L=4.05,dl=min(length(hf),2.*L-.02);vec3 dir=normalize(hf);
    vec3 mid=hip+dir*dl*.5,fw=vec3(0.,.15,-1.),nn=normalize(fw-dir*dot(fw,dir));
    vec3 knee=mid+nn*sqrt(max(L*L-dl*dl*.25,0.));
    float l=min(sdCap(p,hip,knee,.17,.1),sdCap(p,knee,foot,.1,.055));
    l=smin(l,sdEll(p-(foot+vec3(0.,-.03,-.16)),vec3(.24,.08,.4)),.08);
    d=min(d,l);}
  float SC=1.35,dleg=d;d=1e9;vec3 q=(p-hc)/SC;q.yz*=rot(-.22*puff);   // the top is drawn at 1.35; it leans back to draw its breath
  float k=1.+.22*puff;
  float b=length(q-vec3(0.,2.1,0.))-1.75*k;
  b=smin(b,length(q-vec3(-1.6*k,1.5,.25))-1.2*k,.6);b=smin(b,length(q-vec3(1.6*k,1.55,.2))-1.25*k,.6);
  b=smin(b,length(q-vec3(-.75,3.35*k-.4,.45))-1.05*k,.55);b=smin(b,length(q-vec3(.9,3.2*k-.4,.5))-.95*k,.55);
  b=smin(b,length(q-vec3(0.,1.25,.9))-1.25,.6);
  b+=.05*sin(q.x*5.+q.y*3.)*sin(q.z*4.);
  if(b<d){d=b;part=0.;}
  float ch=1e9;for(int s=0;s<2;s++){float sg=s==0?-1.:1.;ch=min(ch,length(q-vec3(sg*1.,1.65,-1.5*k))-(.42+.42*puff));}
  if(ch<d){d=ch;part=1.;}
  vec3 m=q-vec3(0.,1.35,-1.82*k-.18*puff);float lip=length(vec2(length(m.xy)-(.2+.16*puff),m.z))-.14;
  if(lip<d){d=lip;part=1.;}
  float ey=1e9;for(int s=0;s<2;s++){float sg=s==0?-1.:1.;ey=min(ey,sdEll(q-vec3(sg*.52,2.35,-1.62*k),vec3(.17,.24-.14*puff,.12)));}
  if(ey<d){d=ey;part=2.;}
  // what it carries hangs under it as raindrops
  for(int i=0;i<4;i++){if(float(i)>=n)break;float fi=float(i);vec3 r=q-vec3((fi-1.5)*.95,.0-.25*mod(fi,2.),.2);
    float dd=sdEll(r,vec3(.38,.5,.38));dd=smin(dd,sdCap(r,vec3(0.,.2,0.),vec3(0.,.95,0.),.25,.02),.15);if(dd<d){d=dd;part=3.;}}
  // a small vane on its head, pointing the way it blows: toward the house
  vec3 v=q-vec3(.25,4.05*k-.4,.4);
  float pole=sdCap(v,vec3(0.),vec3(0.,1.3,0.),.06,.05);
  float arr=min(sdCap(v,vec3(0.,1.3,.6),vec3(0.,1.3,-.55),.06,.06),sdEll(v-vec3(0.,1.3,-.7),vec3(.05,.24,.28)));
  arr=min(arr,sdBox(v-vec3(0.,1.3,.65),vec3(.03,.24,.18)));
  pole=min(pole,arr);if(pole<d){d=pole;part=5.;}
  d*=SC;if(dleg<d){part=4.;return dleg;}
  return d;}
// ---------- night six: The Creditor, The Appetite, and what they leave ----------
float creditorD(vec3 p,float ph,float n,out float part){ // The Creditor walks backwards toward the house, so the window sees its back: a long green coat, a bowler hat,
  // and strapped on its back like a pack a long-case clock, its pendulum swinging in the trunk and one weight on a chain for each Thing it carries
  float H=5.3+.1*sin(ph*4.*PI);float d=1e9;part=5.;
  for(int s=0;s<2;s++){float sg=s==0?-1.:1.;
    float ps=fract(ph+(s==0?0.:.5)),off,lift=0.;
    if(ps<.6)off=-1.4+2.8*(ps/.6);else{float u=(ps-.6)/.4;off=1.4-2.8*u;lift=.8*sin(PI*u);}
    vec3 hip=vec3(sg*.5,H,0.),foot=vec3(sg*.62,lift+.1,off);
    vec3 hf=foot-hip;float L=2.75,dl=min(length(hf),2.*L-.02);vec3 dir=normalize(hf);
    vec3 mid=hip+dir*dl*.5,fw=vec3(0.,.15,1.),nn=normalize(fw-dir*dot(fw,dir));   // its knees bend away from the house: it is walking backwards
    vec3 knee=mid+nn*sqrt(max(L*L-dl*dl*.25,0.));
    float l=min(sdCap(p,hip,knee,.24,.17),sdCap(p,knee,foot,.17,.12));
    l=smin(l,sdEll(p-(foot+vec3(0.,.02,.24)),vec3(.3,.14,.55)),.1);
    d=min(d,l);}
  vec3 c=p;c.x-=.06*sin(ph*2.*PI)*(p.y-3.);
  float coat=sdCap(c,vec3(0.,3.4,0.),vec3(0.,7.5,0.),1.5,.95);
  coat=max(coat,2.75-c.y);
  coat=smin(coat,sdEll(c-vec3(0.,7.8,0.),vec3(1.4,.55,.8)),.4);
  coat=smin(coat,sdCap(c,vec3(-1.25,7.6,0.),vec3(-1.5,4.7,.15),.32,.26),.2);
  coat=smin(coat,sdCap(c,vec3(1.25,7.6,0.),vec3(1.5,4.7,.15),.32,.26),.2);
  if(coat<d){d=coat;part=0.;}
  float hd=length(c-vec3(0.,9.25,.15))-.75;hd=smin(hd,sdCap(c,vec3(0.,7.9,.1),vec3(0.,8.8,.12),.34,.3),.2);
  if(hd<d){d=hd;part=6.;}
  float hat=min(sdEll(c-vec3(0.,9.85,.15),vec3(.8,.58,.8)),sdCyl(c-vec3(0.,9.6,.15),.04,1.2)-.03);   // a bowler
  if(hat<d){d=hat;part=9.;}
  float lg=sdBox(c-vec3(-1.78,5.6,.25),vec3(.17,.78,.58))-.04;   // its ledger, under its arm
  if(lg<d){d=lg;part=7.;}
  // the clock on its back: a trunk with a glass door, a hood with the dial, an arched top
  vec3 k=c-vec3(0.,0.,-1.3);
  float cs=sdBox(k-vec3(0.,5.6,0.),vec3(.7,2.,.38))-.05;
  float hood=sdBox(k-vec3(0.,8.3,0.),vec3(.88,.75,.46))-.05;
  hood=min(hood,max(sdCyl(k.xzy-vec3(0.,0.,9.05),.46,.88),9.-k.y));
  cs=min(cs,hood);
  cs=max(cs,-sdBox(k-vec3(0.,5.5,-.45),vec3(.45,1.4,.3)));       // the trunk's window
  cs=min(cs,sdBox(k-vec3(0.,3.55,0.),vec3(.8,.12,.48)));              // a foot to the case
  if(cs<d){d=cs;part=1.;}
  float dial=sdCyl((k-vec3(0.,8.35,-.5)).xzy,.05,.66);
  if(dial<d){d=dial;part=2.;}
  float sw=.32*sin(uTime*2.6);vec3 pk=k-vec3(0.,6.85,-.1);pk.xy*=rot(sw);
  float pe=min(sdCap(pk,vec3(0.),vec3(0.,-2.3,0.),.05,.05),sdCyl((pk-vec3(0.,-2.45,0.)).xzy,.06,.3));
  if(pe<d){d=pe;part=3.;}
  for(int i=0;i<4;i++){if(float(i)>=n)break;float fi=float(i),x=(fi<.5?-.3:fi<1.5?.3:fi<2.5?-.16:.16),y=6.1-.45*fi;
    float w=min(sdCyl(k-vec3(x,y,-.12),.3,.1)-.02,sdCap(k,vec3(x,y,-.12),vec3(x,6.9,-.12),.018,.018));
    if(w<d){d=w;part=4.;}}
  float st=1e9;for(int s=0;s<2;s++){float sg=s==0?-1.:1.;st=min(st,sdCap(c,vec3(sg*.55,7.9,-.95),vec3(sg*.62,8.25,0.),.1,.1));}
  if(st<d){d=st;part=8.;}
  return d;}
float appetiteD(vec3 p,float ph,float n,float inv,out float part){ // The Appetite: a great round mouth on two short legs, its mouth to the house, chewing as it walks; its belly swells
  // with each Thing it has eaten. Turned inside out (inv, 0 to 1) its red lining shows, its teeth point out, and it sinks into the well it becomes
  float sc=1.-.5*inv;p.y+=inv*inv*3.5;p/=sc;
  float d=1e9;part=4.;
  float H=2.6+.2*abs(sin(ph*2.*PI));
  if(inv<.5)for(int s=0;s<2;s++){float sg=s==0?-1.:1.;
    float ps=fract(ph+(s==0?0.:.5)),off,lift=0.;
    if(ps<.6)off=-1.1+2.2*(ps/.6);else{float u=(ps-.6)/.4;off=1.1-2.2*u;lift=.6*sin(PI*u);}
    vec3 hip=vec3(sg*1.05,H+.4,0.),foot=vec3(sg*1.2,lift+.1,off);
    vec3 hf=foot-hip;float L=1.65,dl=min(length(hf),2.*L-.02);vec3 dir=normalize(hf);
    vec3 mid=hip+dir*dl*.5,fw=vec3(0.,.15,-1.),nn=normalize(fw-dir*dot(fw,dir));
    vec3 knee=mid+nn*sqrt(max(L*L-dl*dl*.25,0.));
    float l=min(sdCap(p,hip,knee,.42,.32),sdCap(p,knee,foot,.32,.26));
    l=smin(l,sdEll(p-(foot+vec3(0.,.04,-.3)),vec3(.5,.22,.75)),.12);
    d=min(d,l);}
  float nn2=min(n,4.);
  vec3 C=vec3(0.,H+3.,0.),R=vec3(3.+.2*nn2,2.75+.08*nn2,2.6+.18*nn2);R.y*=1.-.35*inv;
  vec3 b=p-C;
  float body=sdEll(b,R);
  body+=.07*sin(b.x*2.3)*sin(b.y*2.1+1.)*sin(b.z*1.9);
  for(int i=0;i<4;i++){if(float(i)>=nn2)break;float a=float(i)*1.9+.7;body=smin(body,sdEll(b-vec3(cos(a)*2.1,-1.3+.5*float(i),1.1+sin(a)*.9),vec3(1.05,.95,1.)),.7);}   // what it has eaten, bulging
  float o=(.28+.55*abs(sin(ph*2.*PI+.6)))*(1.-inv);                    // it chews as it walks
  vec3 m=b-vec3(0.,-.25,-R.z+.25);
  float cut=sdEll(m,vec3(2.1,.12+o,1.6));
  float lip=length(vec2(length(m.xy/vec2(2.2,.3+o))-1.,m.z/1.6))*.85-.26;
  if(inv<.99){body=smin(max(body,-cut),lip,.2);}
  float bp=inv>.99?0.:-cut>body-.02?3.:lip<body+.03?1.:0.;if(body<d){d=body;part=bp;}
  if(inv<.99)for(int i=0;i<5;i++){float x=(float(i)-2.)*.72*(1.-.12*abs(float(i)-2.));
    float tu=sdCap(m,vec3(x,o+.2,-.18),vec3(x,o-.55,-.3),.24,.03);
    float tl=sdCap(m,vec3(x+.36,-o-.2,-.12),vec3(x+.36,-o+.5,-.24),.22,.03);
    float t=min(tu,tl);if(t<d){d=t;part=2.;}}
  if(inv>.05)for(int i=0;i<8;i++){float a=float(i)*.785+.3;vec3 dr=vec3(cos(a),0.,sin(a));   // inside out: its teeth all round the outside
    float t=sdCap(b,dr*R.x*.92,dr*(R.x+.95*inv),.3*inv,.02);if(t<d){d=t;part=2.;}}
  float tg=sdEll(b-vec3(0.,-.7,-R.z+1.1),vec3(1.1,.35,1.2));if(tg<d&&inv<.99){d=tg;part=10.;}
  for(int s=0;s<2;s++){float sg=s==0?-1.:1.;                          // two small eyes on stalks
    vec3 e0=C+vec3(sg*.9,R.y-.45,-.4),e1=e0+vec3(sg*.35,1.05,-.25);
    float stalk=sdCap(p,e0,e1,.16,.12);if(stalk<d){d=stalk;part=6.;}
    float ey=length(p-e1)-.42;if(ey<d){d=ey;part=5.;}}
  return d*sc;}
float sundialD(vec3 p,out float part){ // a Creditor's husk: a sundial on a stone post; its gnomon casts the real sun's shadow
  part=10.;
  float d=sdCyl(p-vec3(0.,.22,0.),.22,1.2)-.05;
  d=smin(d,sdCap(p,vec3(0.,.4,0.),vec3(0.,2.45,0.),.52,.4),.25);
  d=smin(d,sdCyl(p-vec3(0.,2.5,0.),.1,.75),.2);
  float pl=sdCyl(p-vec3(0.,2.72,0.),.1,1.75)-.04;if(pl<d){d=pl;part=11.;}
  vec3 g=p-vec3(0.,2.85,0.);g.xz*=rot(.9);
  float gn=max(max(abs(g.z)-.07,max(-1.15-g.x,-g.y)),(g.y-1.45*(1.05-g.x)/2.2)*.8);
  if(gn<d){d=gn;part=12.;}
  return d;}
float wellD(vec3 p,float n,out float part){ // an Appetite's husk: a well of stones, a frame with a rope and a bucket; what has dropped in floats on the dark water
  part=13.;float r=length(p.xz),an=atan(p.z,p.x);
  float d=max(abs(r-2.05)-.42,abs(p.y-.7)-.7)-.06;
  d+=.07*smoothstep(.3,.7,vnoise(vec2(an*5.,p.y*3.2)));
  float w=max(r-1.65,abs(p.y-.62)-.04);if(w<d){d=w;part=14.;}
  float fr=min(sdCap(p,vec3(-2.05,1.,0.),vec3(-2.05,4.3,0.),.15,.12),sdCap(p,vec3(2.05,1.,0.),vec3(2.05,4.3,0.),.15,.12));
  fr=min(fr,sdCap(p,vec3(-2.4,4.35,0.),vec3(2.4,4.35,0.),.17,.17));
  if(fr<d){d=fr;part=15.;}
  float rp=sdCap(p,vec3(.35,4.3,0.),vec3(.35,2.85,0.),.045,.045);
  rp=min(rp,max(sdCyl(p-vec3(.35,2.5,0.),.36,.4),-sdCyl(p-vec3(.35,2.75,0.),.36,.32)));
  if(rp<d){d=rp;part=16.;}
  for(int i=0;i<4;i++){if(float(i)>=n)break;float a=float(i)*2.3+.5;
    float e=sdEll(p-vec3(cos(a)*.85,.66+.06*sin(uTime*1.5+float(i)),sin(a)*.85),vec3(.42,.32,.42));if(e<d){d=e;part=17.;}}
  return d;}
float vaneD(vec3 p,float turn,out float part){ // a Weather's husk: a weathervane whose arrow points at where the next visitor enters
  float d=sdCap(p,vec3(0.),vec3(0.,7.4,0.),.13,.08);d=min(d,sdCap(p,vec3(0.,.12,0.),vec3(0.,.45,0.),.5,.25));part=0.;
  d=min(d,sdCap(p,vec3(-1.,6.,0.),vec3(1.,6.,0.),.05,.05));d=min(d,sdCap(p,vec3(0.,6.,-1.),vec3(0.,6.,1.),.05,.05));
  float cl=length(p-vec3(0.,.9,0.))-.75;cl=smin(cl,length(p-vec3(.6,.7,.2))-.5,.3);cl=smin(cl,length(p-vec3(-.55,.65,-.1))-.5,.3);   // the last of its cloud, caught on the post
  if(cl<d){d=cl;part=7.;}
  vec3 q=p-vec3(0.,7.6,0.);q.xz*=rot(turn*2.*PI);
  float sh=sdCap(q,vec3(-2.,0.,0.),vec3(1.7,0.,0.),.09,.09);
  float head=max(length(q.yz)-(2.6-q.x)*.5,1.55-q.x)*.8;
  if(sh<d){d=sh;part=0.;}
  if(head<d){d=head;part=6.;}
  float tail=max(sdBox(q-vec3(-2.1,0.,0.),vec3(.5,.65,.05)),abs(q.y)-.25-(-q.x-1.6)*.9);
  if(tail<d){d=tail;part=1.;}
  return d;}
// ---------- night seven: The Landlord, the table it sits on, and the door it leaves ----------
float landlordD(vec3 p,float ph,float n,float sit,out float part){ // As wide as the plain: a terrace of seven house fronts on ten short legs,
  // its front (with a shut door in the middle and two eyes over it) to the house. Sitting, it rests on a long table, its legs hanging
  // over the table's near edge. Its windows (lit for each Thing still inside) are the material's: matOf, kind 12.
  float base=sit>.5?2.75:2.3,d,y0=base+4.4;part=0.;
  float body=sdBox(p-vec3(0.,base+2.2,0.),vec3(27.6,2.2,1.7))-.1;
  body=max(body,-sdBox(p-vec3(0.,base+1.2,-1.85),vec3(1.25,1.3,.3)));           // the front door, set into the wall
  float hi=clamp(floor((p.x+28.)/8.),0.,6.),hx=p.x-(hi*8.-24.);
  float gab=max(max(abs(p.z)-1.55,y0-.1-p.y),(abs(hx)*2.2+(p.y-y0)*3.9-8.58)/4.48);   // seven gables, one over each column
  d=min(body,gab);if(gab<body)part=1.;
  float k=clamp(floor((p.x+28.)/5.6),0.,9.),lx=k*5.6-25.2,a=(ph+k*.5)*2.*PI;
  vec3 hip=vec3(lx,base+.2,0.),foot=sit>.5?vec3(lx,base-1.7,-3.):vec3(lx,.15+.45*max(cos(a),0.),.85*sin(a));
  float lg=sit>.5?min(sdCap(p,hip,vec3(lx,base+.15,-2.6),.3,.26),sdCap(p,vec3(lx,base+.15,-2.6),foot,.26,.2)):sdCap(p,hip,foot,.32,.22);
  lg=smin(lg,sdEll(p-(foot+vec3(0.,-.02,-.25)),vec3(.36,.15,.52)),.12);
  if(lg<d){d=lg;part=2.;}
  float ey=1e9;for(int s=0;s<2;s++){float sg=s==0?-1.:1.;ey=min(ey,length(p-vec3(sg*1.6,base+3.45,-1.45))-.85);}
  if(ey<d){d=ey;part=4.;}
  if(sit>.5){ // the table: a long top on four pairs of legs
    vec3 tq=vec3(abs(p.x),p.y,abs(p.z));
    float tb=sdBox(p-vec3(0.,2.42,0.),vec3(27.8,.22,2.75))-.06;
    tb=min(tb,min(sdBox(tq-vec3(26.9,1.1,2.35),vec3(.28,1.12,.28)),sdBox(tq-vec3(9.2,1.1,2.35),vec3(.28,1.12,.28))));
    if(tb<d){d=tb;part=3.;}}
  return d;}
float doorD(vec3 p,out float part){ // its husk: one house front of its terrace left standing (plum walls, a slate gable, a round gold window),
  // the doorway all gold light, the door swung right back, and the light lying on the sand toward the house. Nothing else on the
  // plain is dark with gold inside it, or has a roof: the Rib Fences' bones are pale and thin (8 Dec). It fills its square, no more.
  float d=sdBox(p-vec3(0.,3.,.5),vec3(2.6,3.,.45));part=20.;
  d=max(d,-sdBox(p-vec3(0.,2.5,.5),vec3(1.55,2.6,.9)));                          // the wall, with the doorway cut through it
  float rf=max(max(abs(p.z-.5)-.75,5.85-p.y),(abs(p.x)+p.y-9.1)*.7071);if(rf<d){d=rf;part=24.;}   // the gable
  float lt=sdBox(p-vec3(0.,2.5,.6),vec3(1.56,2.55,.05));if(lt<d){d=lt;part=22.;}   // the doorway is all light
  vec2 h=p.xz-vec2(-1.75,-.05),u=vec2(-.5,-.866);vec3 q=vec3(dot(h,u),p.y,dot(h,vec2(.866,-.5)));   // the door, swung back past the light
  float lf=sdBox(q-vec3(1.4,2.5,0.),vec3(1.4,2.45,.1));if(lf<d){d=lf;part=21.;}
  float kn=length(q-vec3(2.4,2.5,.2))-.2;if(kn<d){d=kn;part=23.;}
  float k=max(abs(p.x)-1.55+.24*p.z,max(p.y-.07,abs(p.z+2.75)-2.75))*.95;if(k<d){d=k;part=25.;}   // the light on the sand, wider as it goes
  return d;}
//@map
float map(vec3 p){
  float d=1e9;
  // movers
  for(int i=0;i<24;i++){if(i>=uMovN)break;
    vec4 A=uMovA[i],B=uMovB[i],C=uMovC[i];float s=A.w;
    float kind=B.x;float R,hh;
    if(kind<1.5){R=4.5*s;hh=(C.z+5.6)*s;}else if(kind<2.5){R=2.9*s;hh=17.8*s;}else if(kind<3.5){R=(B.y>1.5?4.3:2.1)*s;hh=9.8*s;}else if(kind<4.5){R=4.*s;hh=4.6*s;}else if(kind<5.5){R=4.6*s;hh=11.4*s;}else if(kind<6.5){R=4.6*s;hh=100.;}else if(kind<7.5){R=3.6*s;hh=14.2*s;}else if(kind<8.5){R=10.*s;hh=2.4*s;}else if(kind<9.5){R=5.8*s;hh=17.6*s;}else if(kind<10.5){R=3.2*s;hh=11.9*s;}else{R=4.4*s;hh=10.6*s;}
    vec3 rel=p-A.xyz;float bd=kind>11.5?max(max(abs(rel.x)-28.8,abs(rel.z)-(B.z>.5?3.9:2.5)),rel.y-9.5):max(length(rel.xz)-R,rel.y-hh);   // the Landlord is a long box, not a round one
    if(bd>.6){d=min(d,bd);continue;}
    vec3 q=(p-A.xyz)/s;float dd,part=0.;
    if(kind<1.5){ // a body on legs, facing where it goes
      q.xz*=rot(C.w);
      float fb=floor(B.y+.01);float hipX=fb>2.5&&fb<3.5?.99:0.;
      vec3 b=q-vec3(0.,C.z,0.);
      if(fb<1.5||fb>4.5)b.xz=vec2(b.z,-b.x); // a Tuber, an Egg and a Bone carry their eye on the side: turn the body so the eye leads (the legs keep striding forward)
      float bodyA=F(B.y,b,0.);
      float body=B.w>0.&&B.w<1.?mix(bodyA,F(B.z,b,0.),B.w):bodyA;
      vec2 lr=C.z>.05?legs(q,hipX,C.z,C.y,step(.001,abs(C.y)),step(.75,fract(B.y+.01))):vec2(1e9,0.);float lg=lr.x;
      dd=smin(body,lg,.12);part=lg<body?3.+lr.y:0.;
      dd*=s*.85;
      if(dd<d){d=dd;gKind=1.;gA=B.y;gB=B.z;gK=B.w;gSeed=C.x;gQ=b;gS=s;gAux=part;}
    }else if(kind<2.5){
      dd=usher(q,C.y,B.y,part)*s;
      if(dd<d){d=dd;gKind=2.;gAux=part;gQ=q;gSeed=C.x;}
    }else if(kind<3.5){
      dd=huskD(q,B.y,part)*s;
      if(dd<d){d=dd;gKind=3.;gAux=part;gQ=q;}
    }else if(kind>11.5){ // The Landlord (night seven); B.y the Things still inside, B.z sitting at the table
      dd=landlordD(q,C.y,B.y,B.z,part)*s;
      if(dd<d){d=dd;gKind=12.;gA=B.y;gK=B.z;gAux=part;gQ=q;gSeed=C.x;gS=s;}
    }else if(kind>10.5){ // The Appetite (night six); B.z how far it has turned inside out
      dd=appetiteD(q,C.y,B.y,B.z,part)*s;
      if(dd<d){d=dd;gKind=11.;gAux=part;gQ=q;gK=B.z;gSeed=C.x;}
    }else if(kind>9.5){ // The Creditor (night six)
      dd=creditorD(q,C.y,B.y,part)*s;
      if(dd<d){d=dd;gKind=10.;gAux=part;gQ=q;gSeed=C.x;}
    }else if(kind>8.5){ // The Weather (night five)
      dd=weatherD(q,C.y,B.y,B.z,part)*s;
      if(dd<d){d=dd;gKind=9.;gAux=part;gQ=q;gK=B.z;gSeed=C.x;}
    }else if(kind>7.5){
      dd=tideD(q,B.y,part)*s;
      if(dd<d){d=dd;gKind=8.;gAux=part;gQ=q;}
    }else if(kind>6.5){
      dd=twin(q,C.y,B.y,B.z,part)*s;
      if(dd<d){d=dd;gKind=7.;gAux=part;gQ=q;gSeed=C.x;}
    }else if(kind>5.5){
      dd=fingerD(q,part)*s;
      if(dd<d){d=dd;gKind=6.;gAux=part;gQ=q;}
    }else if(kind>4.5){
      dd=mothsD(q,B.y,B.z,part)*s;
      if(dd<d){d=dd;gKind=5.;gAux=part;gQ=q;gK=B.z;gSeed=C.x;}
    }else{
      q.xz*=rot(C.z);q.y-=B.z;q.xy*=rot(C.y);q.y+=B.z;   // what a gust moves faces the way it goes and rolls about its middle (B.z its height); a throw has neither
      dd=F(B.y,q,0.)*s*.85;
      if(dd<d){d=dd;gKind=1.;gA=B.y;gB=B.y;gK=0.;gSeed=C.x;gQ=q;gS=s;gAux=C.w>.5?6.:0.;}
    }
  }
  // resting Things, one cell at a time
  gD=d;
  if(p.y>10.)return min(d,p.y-9.5);
  if(p.x<-28.||p.x>28.||p.z<0.||p.z>64.){
    vec3 c=vec3(clamp(p.x,-28.,28.),min(p.y,9.5),clamp(p.z,0.,64.));return min(d,length(p-c)+.08);}
  vec2 ci=floor(vec2(p.x+28.,p.z)/8.);ci=clamp(ci,vec2(0.),vec2(6.,7.));
  int idx=int(ci.y)*7+int(ci.x);
  vec4 A=CA(idx),B=CB(idx);
  vec3 q=p-vec3((ci.x+.5)*8.-28.,0.,(ci.y+.5)*8.);
  vec2 e=4.-abs(q.xz);float wall=min(e.x,e.y)+.2;
  if(A.x>.5){
    float s=B.x;vec3 l=q/s;
    vec2 bw=CD(idx).yz;if(bw.x!=0.||bw.y!=0.)l.xz-=bw*.16*max(l.y,0.);   // a gust on this square bends what stands here downwind
    float fa=F(A.x,l,B.y);
    float dd=A.z>0.&&A.z<1.?mix(F(A.y,l,B.y),fa,A.z):fa;
    // while it changes it runs like something poured
    float pour=A.z>0.&&A.z<1.?sin(A.z*PI):0.;
    dd+=.07*pour*sin(l.x*4.+uTime*5.)*sin(l.y*5.-uTime*4.)*sin(l.z*4.5+uTime*3.)-.05*pour;
    dd*=s*.85;
    if(dd<d){d=dd;gKind=0.;gA=A.x;gB=A.y;gK=A.z;gSeed=A.w;gQ=l;gS=s;gAux=B.y;}
  }
  // a husk stands in its cell for the rest of the week: it is part of the land, not one of the movers
  vec4 Cc=CC(idx);
  if(Cc.x>.5){vec3 hq=q-vec3(Cc.y,0.,Cc.z);float hp;float hd=huskD(hq,Cc.x-1.,hp);if(hd<d){d=hd;gKind=3.;gAux=hp;gQ=hq;}}
  gD=d;
  return min(d,wall);
}
vec3 calcN(vec3 p,float t){vec2 e=vec2(1.,-1.)*.0007*max(t,6.);
  return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
float shadow(vec3 ro,vec3 rd){float res=1.,t=.2;
  for(int i=0;i<44;i++){vec3 p=ro+rd*t;float h=map(p);
    // a cell wall is not a thing: only real surfaces darken
    res=min(res,12.*gD/t);
    t+=clamp(h,.14,7.);if(res<.01||t>100.||p.y>22.)break;}
  return clamp(res,0.,1.);}
// ---------- light that falls from the room above, and yesterday's hand ----------
float lightMask(vec4 L,vec2 x){vec2 d=abs(x-L.xy);float m;
  if(L.z<1.5)m=max(d.x,d.y)-12.;
  else if(L.z<2.5)m=max(abs(x.x)-28.,d.y-4.);
  else if(L.z<3.5)m=max(d.x,d.y)-4.;
  else m=min(max(d.x-4.,d.y-12.),max(d.x-12.,d.y-4.));
  return smoothstep(.9,-1.3,m);}
vec3 pools(vec3 p,vec3 n){vec3 c=vec3(0.);
  for(int i=0;i<6;i++){vec4 L=uLight[i];if(L.z<.5||L.z>4.5)continue;
    float m=lightMask(L,p.xz);if(m<.002)continue;
    vec3 l=normalize(vec3(L.x,34.,L.y)-p);
    c+=vec3(1.7,1.32,.72)*L.w*m*(.3+.7*max(dot(n,l),0.));}
  // a streetlamp or a Yolk Sun lights its own cell
  if(p.x>-28.&&p.x<28.&&p.z>0.&&p.z<64.){vec2 ci=clamp(floor(vec2(p.x+28.,p.z)/8.),vec2(0.),vec2(6.,7.));float k=CC(int(ci.y)*7+int(ci.x)).w;
    if(k>.01){vec2 cc=(ci+.5)*8.-vec2(28.,0.);vec2 dd=abs(p.xz-cc);float m=smoothstep(.9,-1.3,max(dd.x,dd.y)-4.);
      vec3 l=normalize(vec3(cc.x,9.,cc.y)-p);c+=vec3(1.7,1.32,.72)*k*m*(.3+.7*max(dot(n,l),0.));}}
  return c;}
float sdSeg2(vec2 p,vec2 a,vec2 b,float r){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float sdTap2(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}
float handD(vec2 q,float sp){ // a hand seen from below: q.x runs along the reach (fingertips at +x), q.y across; sp opens the fingers (0 to 1)
  float d=length(max(abs(q-vec2(-7.,0.))-vec2(5.,6.),0.))-2.7;
  for(int i=0;i<4;i++){float fi=float(i)-1.5,a=fi*(.09+.2*sp);
    vec2 k=vec2(-1.,fi*3.9);float len=abs(fi)>1.?14.5:17.5;if(i==2)len=18.6;
    float bend=a+(fi<0.?.16:-.13)*(1.-.5*sp);                   // each finger curls a little toward the middle
    vec2 j=k+vec2(cos(a),sin(a))*len*.56,tip=j+vec2(cos(bend),sin(bend))*len*.44;
    d=min(d,min(sdTap2(q,k,j,1.9,1.62),sdTap2(q,j,tip,1.62,1.18)));
    d=min(d,length(q-j)-1.78);}                                  // the knuckle
  float ta=-(.8+.4*sp);vec2 t0=vec2(-9.5,-6.4),t1=t0+vec2(cos(ta),sin(ta))*6.;
  d=min(d,min(sdTap2(q,t0,t1,2.3,1.9),sdTap2(q,t1,t1+vec2(cos(ta+.35),sin(ta+.35))*5.,1.9,1.4)));
  return min(d,sdSeg2(q,vec2(-15.,.3),vec2(-190.,9.),5.5));}
float handOpen(){return smoothstep(.42,.8,uHand.z);}
float handShade(vec2 x){ // how dark yesterday's hand makes this spot of ground
  if(uHand.w<.01)return 0.;
  float p=uHand.z,e=smoothstep(0.,1.,clamp(p,0.,1.));
  vec2 u=normalize(vec2(1.,-.3)),v=vec2(-u.y,u.x); // it reaches in from the far left, across the plain, so the fingers lie the long way of the picture
  vec2 c=uHand.xy-u*(96.*(1.-e)+2.);
  vec2 r=x-c;vec2 q=vec2(dot(r,u),dot(r,v)/1.45); // drawn deep, because a low window squeezes the far rows together
  float lift=smoothstep(1.,1.4,p);
  float pen=mix(3.4,.9,e)+lift*8.;
  float m=smoothstep(pen,-pen,handD(q,handOpen()));
  return m*uHand.w*smoothstep(0.,.12,p)*(1.-lift);}
float handLight(){ // for those two seconds the room above lights the plain, and the hand is what is missing from the light
  float p=uHand.z;return uHand.w*smoothstep(0.,.2,p)*(1.-smoothstep(1.,1.4,p));}
float skyHand(vec2 uv){ // the sky is the underside of their hand: its fingers come down into the top of the picture
  if(uHand.w<.01)return 0.;
  float p=uHand.z,e=smoothstep(0.,.6,clamp(p,0.,1.)),lift=smoothstep(1.,1.4,p);  // it is in its place a moment before it lets go
  vec2 o=vec2(uHand2.x-.95*(1.-e),1.12+.5*(1.-e)+.7*lift);   // where the knuckles are
  vec2 s=(uv-o)/.0245;vec2 q=vec2(-s.y,s.x);q.xy*=rot(-.5*(1.-e));
  float d=handD(q+vec2(-1.,0.),handOpen());
  return smoothstep(.5,-.5,d)*uHand.w*smoothstep(0.,.1,p);}
//@sky
// ---------- the sky ----------
vec3 sky(vec3 rd){
  float y=max(rd.y,0.),n=uPhase.x,dw=uPhase.y;
  float az=dot(normalize(rd.xz+1e-4),normalize(vec2(.86,-.47)));
  vec3 hor=mix(vec3(.96,.62,.34),vec3(1.2,.74,.33),smoothstep(-.2,1.,az));
  vec3 c=mix(hor,vec3(.17,.46,.5),smoothstep(0.,.3,pow(y,.75)));
  c=mix(c,vec3(.02,.06,.2),smoothstep(.1,.72,y));
  // night: indigo with a pale band low down
  vec3 nc=mix(vec3(.2,.3,.44),vec3(.035,.07,.2),smoothstep(0.,.22,pow(y,.7)));
  nc=mix(nc,vec3(.012,.02,.075),smoothstep(.14,.6,y));
  vec2 sp=rd.xz/(y+.12)*38.;vec2 si=floor(sp);float st=hash1(si);
  float star=step(.965,st)*smoothstep(.34,.0,length(fract(sp)-.5-.3*(vec2(hash1(si+3.),hash1(si+7.))-.5)));
  nc+=vec3(.9,.9,1.)*star*(.5+.5*sin(uTime*2.+st*40.))*smoothstep(.02,.15,y);
  c=mix(c,nc,n);
  // dawn: rose low, pale blue above
  vec3 dc=mix(vec3(1.15,.72,.55),vec3(.5,.62,.78),smoothstep(0.,.34,pow(y,.8)));
  c=mix(c,dc,dw);
  // long clouds
  vec2 cp=rd.xz/(y+.09);
  float cl=fbm(cp*vec2(.45,1.5)+vec2(uTime*.006,3.))*.9+fbm(cp*vec2(1.4,4.2)+7.)*.25;
  float band=smoothstep(.03,.14,y)*(1.-smoothstep(.3,.55,y));
  float k=smoothstep(.5,.72,cl)*band;
  vec3 cc=mix(vec3(.98,.5,.33),vec3(.36,.3,.42),smoothstep(.06,.4,y));
  cc=mix(cc,vec3(.16,.2,.32),n);cc=mix(cc,vec3(1.1,.75,.7),dw);
  c=mix(c,cc,k*.8);
  // the egg that is the moon
  vec3 md=normalize(vec3(.3,.085,.95));
  vec3 mr=normalize(cross(md,vec3(0.,1.,0.))),mu=cross(mr,md);
  vec2 mq=vec2(dot(rd,mr),dot(rd,mu))/dot(rd,md);mq*=rot(.35);
  float my=mq.y>0.?1.42:1.08;float me=length(mq/vec2(.034,.034*my));
  float mm=smoothstep(1.03,.96,me)*step(0.,dot(rd,md));
  vec3 mc=mix(vec3(1.05,1.,.88),vec3(.72,.72,.7),smoothstep(-.3,.9,mq.x/.034+mq.y/.045*.4));
  c=mix(c,mc*(.75+.45*n),mm*.95);
  c+=vec3(.8,.82,.9)*.07*n*exp(-me*me*.1)*step(0.,dot(rd,md));
  return c;
}
//@ground
// ---------- the ground ----------
float gWet; // how wet the ground just shaded is: it holds the sky
// ---------- night five: a gust's line ----------
vec2 gDir(float d){return d<.5?vec2(0.,-1.):d<1.5?vec2(0.,1.):d<2.5?vec2(-1.,0.):vec2(1.,0.);}
// a gust's line as (along, across, length): from half a square behind its first square to the board's edge
vec3 gLine(vec4 G,vec2 x){vec2 u=gDir(mod(floor(G.z+.01),4.)),a=G.xy-u*4.;
  float len=u.x>.5?28.-a.x:u.x<-.5?a.x+28.:u.y>.5?64.-a.y:a.y;
  return vec3(dot(x-a,u),dot(x-a,vec2(-u.y,u.x)),len);}
// on the ground: chevrons that run the way it blows, and sand lifted off in streaks.
// The breath's are cream, a Weather's slate blue; a Weather's tell is its column ahead, blinking.
vec3 gustGround(vec2 x,vec3 a){
  for(int i=0;i<4;i++){vec4 G=uGust[i];if(G.w<.01)continue;
    vec3 L=gLine(G,x);if(L.x<0.||L.x>L.z||abs(L.y)>4.)continue;
    float who=floor(floor(G.z+.01)/4.);
    float edge=smoothstep(4.,3.,abs(L.y))*smoothstep(0.,1.5,L.x)*smoothstep(0.,2.,L.z-L.x);
    float f=fract((L.x-1.1*abs(L.y))/6.-uTime*(who>.5?.9:1.6));
    float chev=smoothstep(.0,.06,f)*smoothstep(.26,.14,f)*smoothstep(3.2,2.2,abs(L.y));
    vec3 tint=who<.5?vec3(1.,.9,.7):vec3(.62,.74,.9);
    if(who>1.5){a=mix(a,vec3(.92,.42,.3),chev*edge*.55*(.5+.5*sin(uTime*14.))*G.w);continue;}   // the tell
    float sand=fbm(vec2(L.x*.35-uTime*(who>.5?5.:9.),L.y*2.2));
    a=mix(a,a*1.18+vec3(.08,.06,.03),smoothstep(.5,.8,sand)*edge*G.w*.8);
    a=mix(a,tint,chev*edge*(who<.5?.85:.62)*G.w);}
  return a;}
// night six: a wound row ages. A band of warm light sweeps along it; a Bent clock holds the row in shadow for its sorry (a red edge
// that trembles and does not start), then a shadow runs back along it the other way.
vec3 clockWash(vec3 p,vec3 col){
  float dz=abs(p.z-uClock.x);if(dz>4.4||abs(p.x)>29.)return col;
  float inr=smoothstep(4.4,3.5,dz)*uClock.w,m=uClock.z;
  if(m<.5){float X=-36.+72.*uClock.y,b=exp(-pow((p.x-X+2.)/5.5,2.)),tr=smoothstep(X+1.,X-30.,p.x)*step(p.x,X)*(1.-uClock.y);
    float hand=smoothstep(1.2,.3,abs(p.x-X-1.8));                     // its leading edge is a clock hand's shadow
    return mix(col*(1.+2.2*b*inr+.35*tr*inr)+vec3(1.1,.75,.3)*(b*.5+tr*.08)*inr,col*.35,hand*inr*.8);}
  if(m<1.5){float edge=exp(-pow((p.x-28.)/3.2,2.))*(.55+.45*sin(uTime*22.));
    return mix(col*(1.-.68*inr*smoothstep(0.,.3,uClock.y)),vec3(1.,.3,.16),edge*.75*inr);}
  float X=36.-72.*uClock.y,b=exp(-pow((p.x-X)/6.,2.)),tr=smoothstep(X-1.,X+30.,p.x)*step(X,p.x)*(1.-uClock.y);
  float rim=smoothstep(1.4,.3,abs(p.x-X+3.));
  return mix(col*(1.-.75*b*inr-.3*tr*inr),vec3(1.,.28,.15),rim*.7*inr);}
vec3 ground(vec3 p,float t,out vec3 n){
  vec2 x=p.xz;gWet=0.;
  float big=fbm(x*.035),fine=fbm(x*1.2);
  vec3 a=mix(vec3(.66,.47,.27),vec3(.83,.66,.42),big);
  a*=.88+.24*fine*exp(-t*.012);
  float rp=sin(x.y*1.6+3.*vnoise(x*.2)+x.x*.2)*.5+.5;
  float near=exp(-t*.014);
  n=normalize(vec3(.04*cos(x.y*1.6+3.*vnoise(x*.2))*near,1.,.09*cos(x.y*1.6+3.*vnoise(x*.2)+x.x*.2)*near));
  a*=1.-.1*rp*near;
  vec2 g=vec2(x.x+28.,x.y)/8.;
  if(g.x>-.02&&g.x<7.02&&g.y>-.02&&g.y<8.02){
    // the table's seven by eight, ruled faintly into the land
    vec2 f=abs(fract(g+.5)-.5)*8.;float w=.05+t*.0014;
    float ln=1.-smoothstep(w,w*2.2,min(f.x,f.y));a*=1.-.22*ln;
    vec2 ci=clamp(floor(g),vec2(0.),vec2(6.,7.));int idx=int(ci.y)*7+int(ci.x);
    vec4 B=CB(idx);
    {float wet=CD(idx).x;
     if(wet>.01){ // wet ground: darker, with slow rings on it
       vec2 q=(fract(g)-.5)*8.;float inn=1.-smoothstep(3.2,4.3,max(abs(q.x),abs(q.y))-.7*vnoise(x*.7));
       float rip=sin(length(q-vec2(1.2,-.8))*4.5-uTime*4.)*.5+.5;
       a=mix(a,a*vec3(.5,.54,.6)*(.9+.1*rip),wet*inn*.9);gWet=wet*inn;}}   // wet sand is the same sand, darker; the sky it holds is added where the ground is lit
    {float mk=CD(idx).w;   // night six
     if(mk>.5){vec2 q=(fract(g)-.5)*8.;
       if(mk<1.5){ // a Creditor's reach: the ground goes old, paler and brown, with an hour ring
         float r=length(q),an=atan(q.x,-q.y);
         float tk=smoothstep(.3,.12,abs(fract(an/(2.*PI)*12.+.5)-.5)*r*.52)*smoothstep(.55,.2,abs(r-2.9));
         float ring=smoothstep(.22,.08,abs(r-3.45));
         a=mix(a,vec3(dot(a,vec3(.33)))*vec3(.95,.9,.78),.6*fract(mk));a=mix(a,vec3(.16,.27,.2),max(tk,ring)*.85*fract(mk));}
       else{ // an Appetite's next bite: two rows of red teeth marks, opening and shutting
         float zg=abs(fract(q.x/1.3)-.5)*1.3,op=1.2+.5*sin(uTime*5.);
         float tooth=max(smoothstep(.17,.05,abs(q.y-(op+.6-zg))),smoothstep(.17,.05,abs(q.y+(op+.6-zg))))*step(abs(q.x),3.25);
         a=mix(a,vec3(.82,.18,.13),tooth*.9);a=mix(a,a*.7,step(abs(q.y),op+.6-zg)*step(abs(q.x),3.25)*.5);}}}
    if(B.z>.5&&B.z<1.5){ // Yesterday's Doormat lies here: a mat with an hour ring and two hands
      vec2 q=(fract(g)-.5)*8.;float m=max(abs(q.x),abs(q.y));
      float inside=1.-smoothstep(3.3,3.42,m);
      vec3 mat_=mix(vec3(.80,.62,.25),vec3(.9,.76,.4),fbm(q*1.2+ci*3.));
      mat_*=.93+.07*sin(q.x*14.)*sin(q.y*14.);
      float r=length(q),an=atan(q.x,-q.y);
      float ring=smoothstep(.14,.05,abs(r-2.5));
      float tk=smoothstep(.22,.08,abs(fract(an/(2.*PI)*12.+.5)-.5)*r*.52)*smoothstep(.5,.34,abs(r-2.08));
      float h1=an-(-uTime*.02+.9+B.w*6.),h2=an-(-uTime*.24+2.4+B.w*9.);
      float hand1=smoothstep(.12,.05,abs(sin(h1)*r))*step(0.,cos(h1))*smoothstep(1.5,1.38,r);
      float hand2=smoothstep(.09,.035,abs(sin(h2)*r))*step(0.,cos(h2))*smoothstep(2.15,2.02,r);
      mat_=mix(mat_,vec3(.13,.09,.08),max(max(ring,tk),max(hand1,hand2))*.9);
      mat_=mix(mat_,vec3(.52,.2,.13),smoothstep(3.02,3.14,m));
      a=mix(a,mat_,inside);
    }else if(B.z>3.5){ // a Chalk Line: one dry white stroke across the square
      vec2 q=(fract(g)-.5)*8.;float ln=smoothstep(.34,.16,abs(q.y-.5+.25*sin(q.x*.8+ci.y)))*(.55+.45*vnoise(q*3.+ci*7.));
      a=mix(a,vec3(.93,.92,.88),ln*.85);
    }else if(B.z>2.5){ // Salt: a white crust with a few crystals that catch the light
      vec2 q=(fract(g)-.5)*8.;
      float crust=.75+.25*fbm(x*1.3);float gr=step(.86,hash1(floor(x*3.)));
      a=mix(a,vec3(.9,.9,.93)*crust+vec3(.25,.25,.3)*gr,.9*(1.-smoothstep(3.6,4.,max(abs(q.x),abs(q.y)))*.25));
    }else if(B.z>1.5){
      vec2 q=(fract(g)-.5)*8.;float m=max(abs(q.x),abs(q.y));
      float inside=1.-smoothstep(3.2,3.35,m);
      vec3 st=vec3(.82,.78,.7)*(.9+.12*fbm(q*.9+ci*5.));
      float fishL=smoothstep(.16,.06,abs(length((q-vec2(-.9,.9))/vec2(1.5,.55))-1.));
      float plantL=smoothstep(.16,.06,abs(length(q-vec2(1.2,-.3))-.75))+smoothstep(.14,.05,abs(q.x-1.2))*step(-.3,-q.y+0.)*step(q.y,-.3+0.)*0.+smoothstep(.14,.05,abs(q.x-1.2))*step(.45,q.y)*step(q.y,2.3);
      float legsL=smoothstep(.12,.05,abs(abs(q.x+1.3)-.35))*step(-2.6,q.y)*step(q.y,-.8);
      float eyeL=smoothstep(.12,.05,abs(length(q-vec2(1.2,-.3))-.28));
      st*=1.-.42*clamp(fishL+plantL+legsL+eyeL,0.,1.);
      st*=.92+.1*smoothstep(3.2,2.6,m);
      a=mix(a,st,inside);
    }
  }
  for(int i=0;i<2;i++){vec4 T=uTide[i];if(T.w<.5)continue; // The Tide: a puddle three cells wide, with a mouth
    vec2 q=x-T.xy;float m=length(q/vec2(11.3,3.4))-1.+.07*sin(q.x*1.3+uTime*2.)+.05*sin(q.y*3.-uTime*1.5);
    float inn=smoothstep(.06,-.06,m);
    vec3 wc=mix(vec3(.1,.24,.3),vec3(.2,.4,.46),.5+.5*sin(q.x*.9+uTime*1.2+q.y));
    float mouth=smoothstep(.34,.16,abs(q.y+2.-.5*cos(q.x*.75)))*step(abs(q.x),2.2);
    a=mix(a,mix(wc,vec3(.03,.05,.07),mouth),inn);a=mix(a,a*.55,smoothstep(.22,.0,abs(m))*.6);gWet=max(gWet,inn*(1.-mouth));}
  // where the thumb is aiming
  if(uAim.z>.5){vec2 q=x-uAim.xy,aq=abs(q);float m=max(aq.x,aq.y);
    float rim=smoothstep(.22,.08,abs(m-3.8));float fill=1.-smoothstep(3.7,3.8,m);
    // what it will cover when it lands (uAim.w): 1 a plus of five, 2 three by three, 3 the whole row; never past the board's edge
    float mf=uAim.w<.5?1e3:uAim.w<1.5?min(max(aq.x-8.,aq.y),max(aq.x,aq.y-8.)):uAim.w<2.5?m-8.:aq.y;
    float onb=step(-28.,x.x)*step(x.x,28.)*step(0.,x.y)*step(x.y,64.);
    float ffill=(1.-smoothstep(3.7,3.8,mf))*onb,frim=smoothstep(.2,.07,abs(mf-3.8))*onb;
    a=mix(a,a*vec3(1.2,1.02,.94)+vec3(.06,.015,0.),ffill*.3);a=mix(a,vec3(.95,.45,.3),frim*.55);
    a=mix(a,vec3(.95,.33,.2),rim*.9);a=mix(a,a*vec3(1.25,1.05,.95)+vec3(.08,.02,0.),fill*.35*(.7+.3*sin(uTime*6.)));}
  if(uGust[0].w>.01)a=gustGround(x,a);   // night five: a gust (the list is packed, so the first entry says if there is any)
  // small stones with long shadows
  vec2 cs=x/2.6;vec2 ci2=floor(cs),cf=fract(cs)-.5;float hh=hash1(ci2);
  if(hh>.6&&t<140.){vec2 o=(vec2(hash1(ci2+3.1),hash1(ci2+7.7))-.5)*.35;float r=.07+.16*hash1(ci2+1.3)*hash1(ci2+5.9);
    vec2 d=(cf-o)*2.6;float st=smoothstep(r,r*.7,length(d));
    vec2 sd=normalize(-SUN.xz);float pr=clamp(dot(d,sd),0.,r*5.5);float sh=smoothstep(r*.9,r*.4,length(d-sd*pr))*(1.-pr/(r*6.));
    a=mix(a,a*.45,sh*.8*(1.-st));a=mix(a,vec3(.5,.4,.3)*(.7+.6*hh),st);}
  return a;
}
//@mats
// ---------- what things are made of ----------
vec3 trouserCol(vec3 q){float st=smoothstep(-.3,.3,sin((q.x*.9+q.z)*17.));return mix(vec3(.9,.86,.76),vec3(.13,.36,.4),st)*(.92+.1*vnoise(q.xy*9.));} // the Trouser Fish's striped trousers
vec3 irisOf(float seed){float h=seed*12.;
  vec3 c=h<1.?vec3(.8,.24,.13):h<2.?vec3(.9,.7,.18):h<3.?vec3(.16,.5,.48):h<4.?vec3(.5,.36,.62):h<5.?vec3(.2,.32,.7):h<6.?vec3(.86,.45,.6):
    h<7.?vec3(.32,.6,.25):h<8.?vec3(.95,.5,.15):h<9.?vec3(.1,.1,.12):h<10.?vec3(.7,.75,.8):h<11.?vec3(.55,.2,.45):vec3(.75,.6,.4);
  return c;}
void formMat(float c,vec3 q,vec3 n,float aux,out vec3 alb,out float spec,out float gloss,out float sss){
  spec=.12;gloss=18.;sss=.2;float dr=fract(c+.01);c=floor(c+.01);
  if(c>13.5&&c<14.5){q=(q-vec3(0.,5.2,0.))/1.3;c=2.;} // a Lantern Fish wears a fish's skin
  if(c>22.5){ // night five: Wind's forms keep their family's skin, with what is new on them
    if(c<23.5){vec3 w=q-vec3(0.,2.15,0.);if(length(w.xy)<.26){alb=vec3(.4,.28,.17);return;}c=1.;}               // Rolling Spud: a potato still, a twig for an axle
    else if(c<24.5){if(wingsD(q)<.07){alb=mix(vec3(.93,.95,.92),vec3(.25,.6,.58),.3+.3*sin(q.x*7.+abs(q.z)*4.));spec=.8;gloss=70.;sss=.9;return;}c=2.;}   // Flying Fish: pale wings with teal veins
    else if(c<25.5){if(q.y>2.5){alb=mix(vec3(.16,.42,.26),vec3(.36,.62,.34),smoothstep(2.5,3.8,q.y));spec=.35;gloss=34.;sss=.6;return;}   // Forwarding Addresses: the seedling
      alb=vec3(.94,.89,.78)*(.94+.08*vnoise(q.xy*6.));spec=.1;gloss=12.;sss=.3;
      float fl=abs(q.y-(2.5-abs(q.x)*.62));if(fl<.07&&q.y>1.3)alb*=.62;                                  // the flap
      if(length(q.xy-vec2(0.,1.45))<.34&&q.z<0.){alb=vec3(.72,.16,.1);spec=.5;gloss=40.;}               // a red seal
      if(abs(q.z)<.2&&abs(q.y-.65)<.04&&abs(q.x)<1.1)alb*=.6;return;}                                 // a line of the address
    else if(c<26.5){vec3 w=q-vec3(0.,2.,0.);if(length(w)<.9){alb=vec3(.80,.76,.62);sss=.4;}else{alb=mix(vec3(.12,.09,.08),vec3(.45,.35,.24),.5+.5*sin(atan(w.y,w.x)*5.));spec=.4;gloss=40.;}return;}   // Tumbler: dark legs round a pale knot
    else if(c<27.5){vec3 w=q-vec3(0.,2.05,0.);alb=vec3(.95,.64,.14);spec=.9;gloss=80.;sss=.2;   // Runaway Button: yolk-yellow, glossy
      if(length(w.xy)>1.55&&abs(w.z)<.55)alb*=.8;return;}
    else{if(length(q-vec3(.1,6.25,-3.05))<.42&&q.z<-2.85){alb=vec3(.95,.8,.76);spec=.9;gloss=90.;return;}
      if(q.y>2.45&&q.z<-1.15){alb=vec3(.84,.6,.5);spec=.25;gloss=22.;sss=.6;return;}c=6.;}   // The Whistling Finger: a Bone with one finger of skin, a pink nail
  }
  if(c>14.5){
    if(c<15.5){if(q.y>2.5){alb=vec3(1.,.72,.14);spec=.6;gloss=60.;sss=.8;}else{alb=vec3(.95,.93,.88);spec=.45;gloss=60.;sss=.6;}}   // Yolk Sun
    else if(c<16.5){alb=mix(vec3(.60,.42,.24),vec3(.75,.58,.36),fbm(q.xy*.65+q.z*.35));alb*=.86+.2*smoothstep(.45,.6,vnoise(q.xy*4.5+q.z*2.5));sss=.35;}   // The Apology keeps its potato skin
    else if(c>21.5){   // Fish in a Coat: a yellow raincoat, and fish wherever fish show
      if(coatFishD(q,aux)<.07){alb=mix(vec3(.82,.86,.84),vec3(.12,.37,.38),smoothstep(-.25,.3,q.z));spec=.85;gloss=70.;sss=.15;}
      else{alb=vec3(.97,.74,.15)*(.9+.12*vnoise(q.xy*3.+q.z));spec=.75;gloss=46.;sss=.3;
        if(q.z<0.&&abs(q.x)<.035&&q.y<3.8)alb*=.72;
        for(int i=0;i<3;i++)if(q.z<0.&&length(q.xy-vec2(.24,1.25+float(i)*.85))<.13)alb=vec3(.14,.11,.1);}}
    else if(c>20.5){   // Lifeboat Egg: shell, a twig, a leaf, and a passenger's head
      if(aux>.5&&length(q-vec3(-1.05,1.55,0.))<.63){alb=vec3(.84,.72,.6);if(length(q-vec3(-.95,1.68,-.52))<.13)alb=vec3(.05,.04,.05);sss=.5;}
      else if(q.x>.36&&q.y>1.6&&abs(q.z)<.22){alb=mix(vec3(.16,.44,.3),vec3(.42,.68,.4),smoothstep(1.8,3.7,q.y));alb*=.85+.15*smoothstep(.02,.06,abs(q.x-1.08-(q.y-2.75)*.15));spec=.35;gloss=26.;sss=.7;}
      else if(abs(q.x-.25)<.14&&abs(q.z)<.14&&q.y>1.25){alb=vec3(.4,.28,.17);}
      else{alb=mix(vec3(.95,.93,.88),vec3(.78,.7,.56),smoothstep(.3,.9,n.y)*step(q.y,1.3));spec=.45;gloss=60.;sss=.6;}}
    else if(c>19.5){alb=vec3(.93,.45,.36)*(.85+.25*vnoise(q.xy*7.+q.z*5.));spec=.3;gloss=24.;sss=.5;}   // Coral
    else if(c>18.5){alb=mix(vec3(.60,.42,.24),vec3(.75,.58,.36),fbm(q.xy*.65+q.z*.35));sss=.35;if(length(q.xy-vec2(.55,1.7))<.2&&q.z<0.||length(q.xy-vec2(1.15,1.75))<.2&&q.z<0.)alb=vec3(.06,.04,.04);}   // Potato's Breath: two nostrils
    else if(c>17.5){vec3 h=q-vec3(.1,3.05,0.);float r=length(h.xz);alb=q.y<2.5?vec3(.2,.48,.3):mix(vec3(.98,.78,.2),vec3(.93,.45,.52),smoothstep(.7,.95,r));spec=.4;gloss=30.;sss=.7;}   // Bloom
    else{float tg=smoothstep(2.3,1.9,q.z);alb=mix(mix(vec3(.80,.76,.62),vec3(.62,.5,.36),fbm(q.xy*3.+q.z*2.)),mix(vec3(.16,.42,.3),vec3(.86,.36,.36),smoothstep(-.2,.12,n.y)),tg);spec=.5;gloss=40.;sss=.5;}   // Welcome Tongue: green beneath, tongue-red above
    return;}
  if(dr>.1&&dr<.5&&c<6.5){
    vec3 A=bellyOf(c);float s=c<1.5?1.5:c<2.5?.7:c<3.5?.78:1.;vec3 o=(q-A)/s;
    bool open=dr<.32||c>5.5;
    if(open&&length(o-vec3(0.,0.,-.66))<.12){alb=vec3(.86,.64,.24);spec=.9;gloss=70.;sss=0.;return;}  // the brass knob
    float e=max(abs(o.x)-.46,abs(o.y)-.27);
    bool onBox=open&&sdBox(o-vec3(0.,0.,.05),vec3(.43,.24,.62))<.07;
    bool onPanel=c<5.5&&e<0.&&o.z<.5;
    if(onBox||onPanel){
      float g=fbm(vec2(o.x*2.5,o.y*22.)+c*7.);
      alb=mix(vec3(.34,.19,.09),vec3(.6,.38,.19),g);
      if(onBox){
        if(n.y>.7&&max(abs(o.x)-.33,abs(o.z-.05)-.5)<0.){alb=vec3(.03,.022,.028);spec=0.;gloss=4.;sss=0.;return;}  // the hollow, seen from above
        else if(o.z<-.55&&max(abs(o.x)-.33,abs(o.y)-.14)>0.)alb*=.72;                   // the front's frame
      }else{
        alb*=.3+.7*smoothstep(0.,-.07,e);                                              // a dark seam round the panel
        if(length(o.xy-vec2(0.,-.02))<.06)alb=vec3(.9,.68,.26);                        // a brass keyhole plate
        if(length(o.xy-vec2(0.,-.02))<.025)alb=vec3(.03);
      }
      spec=.35;gloss=34.;sss=0.;return;
    }
  }
  if(c<1.5||(c>9.5&&c<10.5)){ // potato skin; a vine keeps it and grows green
    alb=mix(vec3(.60,.42,.24),vec3(.75,.58,.36),fbm(q.xy*.65+q.z*.35));alb*=.86+.2*smoothstep(.45,.6,vnoise(q.xy*4.5+q.z*2.5));sss=.35;
    if(c>9.5){float lf=smoothstep(.06,.2,fTuber(q+vec3(0.,.55,0.)));alb=mix(alb,mix(vec3(.16,.42,.26),vec3(.36,.62,.34),smoothstep(0.,1.6,q.y)),lf);spec=mix(spec,.35,lf);gloss=mix(gloss,34.,lf);}
  }else if(c<2.5){float back=smoothstep(-.2,.7,q.y-.66);
    vec2 sc=vec2(q.x*4.5,q.y*6.5);sc.x+=.5*mod(floor(sc.y),2.);vec2 sf=fract(sc)-vec2(.5,.2);
    float arc=smoothstep(.5,.42,length(sf))*smoothstep(.3,.4,length(sf));
    alb=mix(vec3(.82,.86,.84),vec3(.12,.37,.38),back);alb+=vec3(.5,.25,.3)*arc*.16;alb*=.92+.1*arc;spec=.85;gloss=70.;sss=.15;
  }else if(c<3.5){vec2 sc=vec2(q.x*4.5,q.y*6.5);sc.x+=.5*mod(floor(sc.y),2.);vec2 sf=fract(sc)-vec2(.5,.2);
    float arc=smoothstep(.5,.42,length(sf))*smoothstep(.3,.4,length(sf));
    float bulbk=smoothstep(1.9,1.2,q.y)*smoothstep(.4,1.,q.x+.6);
    vec3 leafc=mix(vec3(.09,.33,.29),vec3(.26,.56,.44),smoothstep(-.3,.7,n.y));leafc+=vec3(.25,.3,.2)*arc*.12;
    vec3 bulbc=mix(vec3(.80,.76,.62),vec3(.62,.5,.36),fbm(q.xy*3.+q.z*2.));
    alb=mix(leafc,bulbc,bulbk);spec=.45;gloss=36.;sss=.5;
  }else if(c<5.5){alb=vec3(.95,.93,.88);spec=.45;gloss=60.;sss=.6;
  }else if(c<6.5||(c>11.5&&c<12.5)){alb=vec3(.86,.82,.72)*(.9+.14*fbm(q.xy*1.5+q.z));spec=.3;gloss=30.;sss=.3;
  }else if(c<11.5){float tw=fbm(vec2(atan(q.z,q.x)*6.,q.y*8.));alb=mix(vec3(.3,.2,.12),vec3(.55,.4,.24),tw);
    if(length(q.xz)<1.25&&q.y>.5)alb=vec3(.95,.93,.88);spec=.2;gloss=20.;
  }else{alb=mix(vec3(.3,.2,.13),mix(vec3(.1,.33,.27),vec3(.3,.56,.4),smoothstep(-.2,.8,n.y)),smoothstep(4.05,4.4,q.y));sss=.4;}
}
void eyeMat(float c,vec3 q,float seed,vec3 lookFrom,inout vec3 alb,inout float spec,inout float gloss,inout float sss){
  float wf=fract(c+.01);c=floor(c+.01);vec3 E=eyeOf(c);
  if(wf>.55&&c<1.5){for(int i=0;i<5;i++){vec3 e=watchEye(i);if(length(q-e)<length(q-E))E=e;}}
  float de=length(q-E);
  if(de>.3)return;
  vec3 look=normalize(lookFrom-E);
  vec3 pp=E+look*.19;float dp=length(q-pp);
  vec3 eye=vec3(.95,.93,.87);
  eye=mix(eye,irisOf(seed),smoothstep(.15,.132,dp));
  eye=mix(eye,vec3(.03,.02,.03),smoothstep(.08,.066,dp));
  float lid=step(.955,fract(uTime*.21+seed*7.3));
  float rim=smoothstep(.21,.24,de)*(1.-smoothstep(.27,.3,de));
  float inside=1.-smoothstep(.2,.225,de);
  vec3 skin=alb;
  alb=mix(skin,mix(eye,skin*.8,lid),inside);alb=mix(alb,skin*.4,rim);
  if(lid<.5&&inside>.5){spec=1.1;gloss=140.;sss=0.;}
}
//@portrait
// ---------- the close shot: a guest at the glass, lit by your own window ----------
float portTurn(){float c=floor(uPort.y+.01);return c>1.5&&c<3.5?.55:1.5708;}
float mapP(vec3 p){
  vec3 q=p;q.xz*=rot(portTurn());
  float code=uPort.y,L=uPort2.z;
  float fc=floor(code+.01);float hipX=fc>2.5&&fc<3.5?.99:0.;
  vec3 b=q-vec3(0.,L,0.);b.xy*=rot(-uPort2.x*.13);
  float body=F(code,b,0.);
  vec2 lr=legs(q,hipX,L,0.,0.,step(.75,fract(code+.01)));float lg=lr.x;
  gQ=b;gAux=lg<body?3.+lr.y:0.;
  return smin(body,lg,.12)*.85;
}
void portrait(vec2 uv){
  float r=length(uv);
  if(r>1.)discard;
  float code=uPort.y,L=uPort2.z;
  vec3 E=eyeOf(code);
  float pa=portTurn(),pc=cos(pa),ps=sin(pa);
  vec3 ew=vec3(pc*E.x+ps*E.z,L+E.y,-ps*E.x+pc*E.z);
  vec3 ro=ew+normalize(vec3(ew.x*.9,.1,-1.))*5.6;
  vec3 tg=vec3(ew.x*.6,L+E.y*.9+.35,0.);
  vec3 fw=normalize(tg-ro),rt=normalize(cross(vec3(0.,1.,0.),fw)),up=cross(fw,rt);
  vec3 rd=normalize(uv.x*rt+uv.y*up+2.1*fw);
  float t=2.;bool hit=false;
  for(int i=0;i<72;i++){float h=mapP(ro+rd*t);if(h<.004){hit=true;break;}t+=h;if(t>26.)break;}
  vec3 col;
  if(hit){
    vec3 p=ro+rd*t;mapP(p);vec3 q=gQ;float aux=gAux;
    vec2 e=vec2(1.,-1.)*.004;
    vec3 n=normalize(e.xyy*mapP(p+e.xyy)+e.yyx*mapP(p+e.yyx)+e.yxy*mapP(p+e.yxy)+e.xxx*mapP(p+e.xxx));
    vec3 alb;float spec,gloss,sss;
    if(aux>3.5){alb=trouserCol(q);spec=.15;gloss=14.;sss=.25;}
    else if(aux>2.5){alb=mix(vec3(.1,.08,.08),vec3(.5,.4,.28),smoothstep(-2.4,-.1,q.y));spec=.4;gloss=40.;sss=0.;}
    else{formMat(code,q,n,0.,alb,spec,gloss,sss);
      vec3 camL=vec3(pc*ro.x-ps*ro.z,ro.y-L,ps*ro.x+pc*ro.z);
      camL=mix(camL,E+vec3(3.,-9.,2.),uPort.w);
      eyeMat(code,q,uPort.z,camL,alb,spec,gloss,sss);}
    vec3 kl=normalize(ro+vec3(1.5,3.5,0.)-p);                       // the light of your room
    float kd=clamp((dot(n,kl)+sss*.5)/(1.+sss*.5),0.,1.);
    vec3 warm=mix(vec3(1.5,1.02,.6),vec3(1.75,1.08,.5),uPhase.x);
    col=alb*(warm*kd*1.25+AMB*1.3+SUNC*max(dot(n,SUN),0.)*.5);
    col+=SUNC*.55*pow(1.-max(dot(n,-rd),0.),2.5)*smoothstep(-.2,.6,dot(n,normalize(vec3(-.4,.3,.85))));  // the night behind it
    col+=warm*pow(max(dot(n,normalize(kl-rd)),0.),gloss)*spec;
  }else{
    col=rd.y>-.02?sky(rd):mix(vec3(.3,.28,.3),vec3(.12,.16,.3),uPhase.x)*(1.+.5*smoothstep(-.5,-.02,rd.y));
    col=mix(col,vec3(.9,.6,.3)*.35,smoothstep(-.02,-.5,rd.y)*.5*uPhase.x);
  }
  col=col/(1.+col*.55)*1.28;
  col=pow(clamp(col,0.,1.),vec3(.4545));
  col=mix(col,col*col*(3.-2.*col),.42);
  col*=1.-.35*smoothstep(.55,.95,r);
  // the glass, and the frame of the peephole
  col+=vec3(.5,.6,.7)*.06*smoothstep(.02,0.,abs(uv.x+uv.y*.6-.35))+vec3(.5,.6,.7)*.04*smoothstep(.015,0.,abs(uv.x+uv.y*.6-.5));
  float rim=smoothstep(.915,.93,r);
  vec3 wood=vec3(.2,.13,.07)+vec3(.62,.46,.2)*smoothstep(.99,.955,r)*smoothstep(.925,.95,r);
  col=mix(col,wood,rim);
  fragColor=vec4(col,1.);
}
//@matof
// ---------- what a hit is made of: the window and the table's pieces wear the same skins ----------
void matOf(float kind,float fa,float fb,float fk,float seed,float aux,float sc,vec3 q,vec3 n,vec3 lookFrom,out vec3 alb,out vec3 emi,out float spec,out float gloss,out float sss){
  alb=vec3(.7);emi=vec3(0.);spec=.2;gloss=20.;sss=.2;
#ifdef KIND
#if KIND==9
  { // the room's own things (only the table's pieces know them)
    if(aux<.5){float wv=sin(q.x*46.+q.z*14.)*sin(q.y*46.);alb=mix(vec3(.38,.29,.18),vec3(.56,.45,.29),.5+.3*wv)*(.8+.3*fbm(q.xy*1.2+q.z));
      float st=smoothstep(.08,.04,abs(q.y-3.05))+smoothstep(.2,.15,abs(q.y-2.55));alb=mix(alb,vec3(.6,.17,.1),clamp(st,0.,1.)*.75);   // two red stripes, as on a grain sack
      if(q.y>6.45&&length(q.xz-vec2(.07*q.y,0.))<.95)alb*=.22;spec=.05;gloss=8.;sss=.35;
      if(uBake2.z>.5&&q.z<0.&&max(abs(q.x+.7),abs(q.y-1.7))<.75){alb=vec3(.62,.2,.12)*(.9+.1*sin(q.x*30.));if(max(abs(q.x+.7),abs(q.y-1.7))>.62&&fract((q.x+q.y)*6.)<.5)alb=vec3(.9,.85,.7);}}   // Bent: a red patch sewn on
    else if(aux<1.5){alb=vec3(.86,.78,.58);spec=.1;gloss=10.;}
    else if(aux<2.5){vec3 l=(q-vec3(.05+.07*q.y,5.85,-.1))/.33;alb=mix(vec3(.60,.42,.24),vec3(.75,.58,.36),fbm(l.xy*.65+l.z*.35));alb*=.86+.2*smoothstep(.45,.6,vnoise(l.xy*4.5+l.z*2.5));sss=.35;
      vec3 E=vec3(-.2,2.5,-1.86);if(uBake2.z>.5){vec3 E2=vec3(1.1,2.85,-1.5),E3=vec3(-1.4,1.3,-1.4);if(length(l-E2)<length(l-E))E=E2;if(length(l-E3)<length(l-E))E=E3;}float de=length(l-E);   /* Bent: its eyes all open */if(de<.42){alb=vec3(.95,.93,.87);if(length(l-E-vec3(.05,.1,-.1))<.26)alb=vec3(.16,.5,.48);if(length(l-E-vec3(.05,.1,-.14))<.13)alb=vec3(.03);spec=1.;gloss=120.;}else if(de<.5)alb*=.45;}
    else if(aux<3.5){alb=vec3(.56,.4,.15);spec=.9;gloss=50.;sss=0.;}
    else if(aux<4.5){float lit=uBake.z;bool inner=dot(n.xz,q.xz)<0.;alb=mix(vec3(.6,.54,.4),vec3(.84,.7,.44),lit);alb*=.86+.14*sin(atan(q.z,q.x)*40.);emi=lit*(inner?vec3(1.5,1.1,.5):vec3(.42,.27,.1))*(.86+.14*sin(atan(q.z,q.x)*40.));spec=.15;gloss=14.;sss=.7;}
    else if(aux<5.5){float lit=uBake.z;alb=vec3(.92,.9,.84);emi=lit*vec3(3.,2.3,1.1);spec=.9;gloss=90.;}
    else if(aux<6.5){bool wet=uBake.z>.03&&q.y<.4+uBake.z*3.7&&q.y>.3;alb=wet?vec3(.1,.38,.56):vec3(.9,.96,1.);spec=1.3;gloss=120.;sss=.4;}
    else if(aux<7.5){alb=vec3(.12,.44,.62);spec=1.2;gloss=110.;sss=.5;}
    else if(aux<8.5){alb=vec3(.92,.87,.76)*(.92+.1*vnoise(q.xy*5.+q.z*3.));spec=.1;gloss=10.;
      if(q.z<-1.2&&abs(q.y-1.12)<.5){
        if(abs(q.x)<.5){if(uBake.z>.5){alb=vec3(1.,.86,.4);emi=vec3(2.4,1.7,.6);}else{alb=abs(q.y-1.12)<.05||abs(q.x)<.04?vec3(.86,.64,.22):vec3(.07,.06,.09);spec=.8;gloss=80.;}}
        else if(abs(q.x)<.86){alb=uBake.z>.5?vec3(.3,.2,.11):alb;}}}
    else if(aux<9.5){alb=vec3(.64,.15,.09)*(.84+.16*step(.5,fract(q.z*2.3+.2)))*(.9+.1*vnoise(q.xz*9.));spec=.3;gloss=24.;}
    else if(aux<10.5){alb=vec3(.52,.28,.2);}
    else if(aux<11.5){alb=vec3(.96,.92,.84)*(.94+.08*vnoise(q.xy*3.+q.z));spec=.15;gloss=16.;sss=.6;}   // the breath's face and its cloud
    else if(aux<12.5){alb=vec3(.9,.38,.34);spec=.35;gloss=30.;sss=.5;}                                 // cheeks and lips
    else if(aux<13.5){alb=vec3(.06,.05,.06);}                                                            // eyes shut tight
    else if(aux<14.5){alb=vec3(.72,.86,.96);emi=vec3(.18,.24,.3);spec=.6;gloss=50.;sss=.4;}                         // the wind it blows
    else if(aux<15.5){alb=vec3(.16,.45,.44)*(.9+.12*vnoise(q.xy*4.));spec=.9;gloss=70.;}                      // the clock: teal enamel
    else if(aux<16.5){vec3 c=q;if(uBake2.z>.5)c.xy*=rot(.2);c.yz*=rot(-.55);vec2 dq=c.xy-vec2(0.,2.45);float r=length(dq),an=atan(dq.x,dq.y);
      alb=vec3(.95,.91,.8);spec=.6;gloss=60.;
      float tk=smoothstep(.13,.05,abs(fract(an/(2.*PI)*12.+.5)-.5)*r*.52)*smoothstep(1.2,1.3,r)*smoothstep(1.6,1.5,r);
      float t=uBake.z*(uBake2.z>.5?-1.:1.)*2.*PI,a1=an-t,a2=an-t/12.-2.;
      float h1=smoothstep(.1,.05,abs(sin(a1)*r))*step(0.,cos(a1))*step(r,1.3),h2=smoothstep(.14,.07,abs(sin(a2)*r))*step(0.,cos(a2))*step(r,.85);
      vec3 hc=uBake2.z>.5?vec3(.82,.22,.12):vec3(.1,.08,.08);
      alb=mix(alb,vec3(.1,.08,.08),max(tk,h2));alb=mix(alb,hc,h1);if(r<.14)alb=hc;
      if(uBake2.z>.5){float ar=smoothstep(.1,.04,abs(r-1.05))*step(.35,an)*step(an,1.9);alb=mix(alb,vec3(.82,.22,.12),ar);}}   // Bent: a red arrow round the face, backwards
    else if(aux<17.5){alb=vec3(.92,.7,.28);spec=1.2;gloss=90.;}                                              // its bells
    else if(aux<18.5){alb=vec3(.14,.11,.1);spec=.4;gloss=30.;}
    else if(aux<19.5){alb=vec3(.86,.94,.95);spec=1.4;gloss=120.;sss=.2;}                                     // the jar's glass
    else{alb=vec3(.75,.55,.2)*(.85+.2*vnoise(q.xz*6.));spec=1.;gloss=70.;}                                 // its lid
    return;
  }
#endif
#endif
    if(kind<1.5){
      if(kind>.5&&aux>2.5&&aux<3.5){alb=mix(vec3(.1,.08,.08),vec3(.5,.4,.28),smoothstep(-2.4,-.1,q.y));spec=.4;gloss=40.;sss=0.;}
      else if(kind>.5&&aux>3.5&&aux<4.5){alb=trouserCol(q);spec=.15;gloss=14.;sss=.25;}
      else{
        formMat(fa,q,n,aux,alb,spec,gloss,sss);
        if(fk>0.&&fk<1.){vec3 a2;float s2,g2,ss2;formMat(fb,q,n,aux,a2,s2,g2,ss2);
          if(kind<.5){alb=mix(a2,alb,fk);spec=mix(s2,spec,fk);gloss=mix(g2,gloss,fk);sss=mix(ss2,sss,fk);}
          else{alb=mix(alb,a2,fk);spec=mix(spec,s2,fk);gloss=mix(gloss,g2,fk);sss=mix(sss,ss2,fk);}}
        eyeMat(fa,q,seed,lookFrom,alb,spec,gloss,sss);
        if(fa>13.5&&fa<14.5&&q.y>4.2)emi=alb*.55+vec3(.2,.13,.03);
        if(fa>14.5&&fa<15.5&&q.y>2.5)emi=vec3(1.9,1.25,.3);            // the yolk is a small sun
        if(aux>5.5)emi=alb*vec3(.5,.56,.72)+vec3(.1,.12,.2);   // what falls from yesterday carries its own pale light
      }
    }else if(kind<2.5){
      if(aux<.5){alb=vec3(.68,.58,.76)*(.9+.14*fbm(q.xy*2.+q.z));spec=.35;gloss=38.;sss=.25;}
      else if(aux<1.5){alb=vec3(.74,.17,.10);spec=.3;gloss=26.;}
      else{alb=vec3(1.,.8,.3);emi=vec3(2.6,1.7,.5);}
    }else if(kind>11.5){ // The Landlord: plum walls, slate roofs, twelve windows (lit gold for each Thing inside, dark for each laid), a brown door, white eyes, dark legs, a wooden table
      if(aux<.5){alb=vec3(.3,.12,.21)*(.85+.22*fbm(q.xy*.9+q.z));spec=.12;gloss=12.;sss=.05; // 5 Dec: redder, in the dusk light (.34,.16,.3) read as the lilac of an Usher
        float hi=clamp(floor((q.x+28.)/8.),0.,6.),hx=q.x-(hi*8.-24.),yb=q.y-(fk>.5?2.75:2.3);
        if(n.z<-.6){
          if(hi>2.5&&hi<3.5){if(abs(hx)<1.3&&yb<2.55){alb=vec3(.48,.29,.18)*(.85+.2*fbm(vec2(hx*4.,yb*.5)));spec=.3;gloss=30.;if(length(vec2(hx-.85,yb-1.25))<.16){alb=vec3(.95,.75,.3);spec=1.;gloss=80.;}}}
          else{float row=yb>2.3?0.:1.,wy=row<.5?3.25:1.45,j=hi<3.?hi:hi-1.,i=j+6.*row;
            vec2 w=vec2(abs(hx),abs(yb-wy));
            if(w.x<1.75&&w.y<.82){bool on=i<fa-.5;
              if(w.x>1.5||w.y>.62)alb=vec3(.88,.8,.66);
              else{alb=on?vec3(1.,.7,.26):vec3(.1,.08,.12);if(on)emi=vec3(1.4,.8,.2)*(.9+.1*sin(uTime*1.3+i));spec=on?.2:1.;gloss=on?10.:90.;if(w.x<.05||w.y<.04)alb=vec3(.88,.8,.66)*(on?1.:.5);}}}}}
      else if(aux<1.5){alb=abs(n.z)>.7?vec3(.3,.12,.21)*(.85+.22*fbm(q.xy*.9)):vec3(.2,.17,.23)*(.8+.3*step(.5,fract(q.y*2.2)));spec=.25;gloss=24.;}
      else if(aux<2.5){alb=vec3(.2,.14,.17);spec=.2;gloss=18.;}
      else if(aux<3.5){alb=mix(vec3(.4,.26,.14),vec3(.6,.42,.24),fbm(vec2(q.x*.35,q.z*3.)));spec=.35;gloss=30.;}
      else{vec3 e=normalize(q-vec3(q.x<0.?-1.6:1.6,(fk>.5?2.75:2.3)+3.45,-1.45));alb=dot(e,normalize(vec3(0.,-.25,-1.)))>.8?vec3(.05,.04,.06):vec3(.96,.94,.88);spec=1.;gloss=100.;}
    }else if(kind>10.5){ // The Appetite: red flesh, darker lips, bone teeth, a dark mouth and a pink tongue; inside out, its pale lining
      if(aux<.5){alb=mix(vec3(.78,.25,.18)*(.85+.25*fbm(q.xy*1.3+q.z)),vec3(.95,.68,.64)*(.9+.15*sin(q.x*6.+q.y*5.)),fk);spec=mix(.35,.6,fk);gloss=30.;sss=.55;}
      else if(aux<1.5){alb=vec3(.55,.09,.1);spec=.7;gloss=50.;sss=.4;}
      else if(aux<2.5){alb=vec3(.97,.95,.88);spec=.9;gloss=70.;sss=.2;}
      else if(aux<3.5){alb=vec3(.16,.03,.05);spec=.2;gloss=20.;}
      else if(aux<4.5){alb=vec3(.42,.14,.12);spec=.3;gloss=24.;sss=.3;}
      else if(aux<5.5){alb=dot(n,normalize(vec3(0.,-.2,-1.)))>.82?vec3(.04,.03,.05):vec3(.96,.94,.88);spec=1.;gloss=110.;}
      else if(aux<6.5){alb=vec3(.7,.22,.17);sss=.5;}
      else{alb=vec3(.93,.45,.5);spec=.6;gloss=40.;sss=.6;}
    }else if(kind>9.5){ // The Creditor: a green coat, a black bowler, a wooden clock with a bone dial and a brass pendulum, bone weights, a red ledger
      if(aux<.5){alb=vec3(.2,.34,.25)*(.85+.22*fbm(q.xy*2.+q.z));spec=.12;gloss=12.;sss=.2;}
      else if(aux<1.5){alb=mix(vec3(.36,.2,.09),vec3(.6,.37,.17),fbm(vec2(q.x*3.,q.y*.4)+q.z));spec=.45;gloss=40.;
        if(q.z<-1.72&&abs(q.y-5.5)<1.45&&abs(q.x)<.5)alb=vec3(.06,.05,.05);}   // inside the trunk's window: dark
      else if(aux<2.5){vec2 dq=vec2(q.x,q.y-8.35)*1.18;float r=length(dq),an=atan(dq.x,dq.y);alb=vec3(.94,.9,.78);spec=.3;gloss=30.;
        float tk=smoothstep(.12,.05,abs(fract(an/(2.*PI)*12.+.5)-.5)*r*1.2)*smoothstep(.5,.6,r)*smoothstep(.74,.66,r);
        float a1=an-uTime*1.7,a2=an-uTime*.14;
        float h1=smoothstep(.07,.03,abs(sin(a1)*r))*step(0.,cos(a1))*step(r,.62),h2=smoothstep(.09,.04,abs(sin(a2)*r))*step(0.,cos(a2))*step(r,.42);
        alb=mix(alb,vec3(.1,.08,.08),max(max(tk,h1),h2));alb=mix(alb,vec3(.6,.42,.18),smoothstep(.7,.76,r));}
      else if(aux<3.5){alb=vec3(.95,.72,.25);spec=1.2;gloss=90.;emi=vec3(.25,.16,.04);}
      else if(aux<4.5){alb=vec3(.9,.86,.76);spec=.5;gloss=50.;sss=.3;}
      else if(aux<5.5){alb=vec3(.13,.14,.16);spec=.2;gloss=18.;}
      else if(aux<6.5){alb=q.z<.2&&q.y>8.75?vec3(.16,.11,.08):vec3(.82,.66,.54);spec=.2;gloss=20.;sss=.5;}   // the back of its head: hair
      else if(aux<7.5){alb=vec3(.62,.14,.09);spec=.3;gloss=24.;}
      else if(aux<8.5){alb=vec3(.3,.2,.12);}
      else{alb=vec3(.08,.07,.08);spec=.5;gloss=50.;}
    }else if(kind>8.5){ // The Weather: a cloud that darkens as it draws its breath, red cheeks, raindrops for what it carries, a gold vane
      if(aux<.5){alb=mix(vec3(.74,.79,.87),vec3(.38,.43,.55),fk)*(.86+.2*fbm(q.xy*1.6+q.z))*mix(.8,1.06,smoothstep(1.,2.6,q.y));spec=.1;gloss=10.;sss=.7;}
      else if(aux<1.5){alb=vec3(.9,.36,.32);spec=.3;gloss=24.;sss=.5;}
      else if(aux<2.5){alb=vec3(.05,.04,.06);spec=.6;gloss=60.;}
      else if(aux<3.5){alb=vec3(.62,.8,.92);spec=1.3;gloss=110.;sss=.4;}
      else if(aux<4.5){alb=vec3(.3,.33,.4);spec=.3;gloss=30.;}
      else{alb=vec3(.95,.7,.2);spec=.9;gloss=60.;}
    }else if(kind>7.5){ // The Tide: its eyes look at the house; what it carries shows as wet backs
      if(aux>.5){float sx=q.x<0.?-1.:1.;vec3 ec=vec3(sx*2.5,.8,-.7);vec3 en=normalize(q-ec);alb=dot(en,normalize(vec3(-sx*.25,.15,-1.)))>.86?vec3(.04,.04,.06):vec3(.95,.95,.92);spec=.9;gloss=90.;sss=.2;}
      else{alb=vec3(.2,.42,.44)*(.8+.3*fbm(q.xz*1.5));spec=.9;gloss=70.;sss=.2;}
    }else if(kind>6.5){ // a twin: an Usher's lilac, and where it was cut from its other half it is red, like the inside of a fruit
      if(aux>.5){alb=vec3(.8,.2,.13)*(.9+.2*fbm(q.yz*3.));spec=.5;gloss=50.;}
      else{alb=vec3(.66,.56,.74)*(.9+.14*fbm(q.xy*2.+q.z));spec=.35;gloss=38.;sss=.25;}
    }else if(kind>5.5){ // the finger: skin with its print, and a nail
      if(aux>.5){alb=vec3(.95,.82,.76);spec=.9;gloss=90.;sss=.3;}
      else{float pr=sin(length(q.xy-vec2(0.,4.2))*7.+atan(q.y-4.2,q.x)*2.);alb=vec3(.84,.6,.5)*(.95+.05*pr*smoothstep(-.5,-2.5,q.z));spec=.25;gloss=22.;sss=.6;}
    }else if(kind>4.5){
      if(aux>.5){alb=vec3(.96,.94,.88);spec=.4;gloss=44.;sss=.5;}
      else{alb=mix(vec3(.2,.19,.26),vec3(.9,.86,.96),fk);spec=.1;gloss=10.;sss=.6;emi=vec3(.26,.22,.34)*fk;}
    }else if(aux>9.5){ // night six's husks: a sundial (10 stone, 11 its plate, 12 the gnomon), a well (13 stones, 14 water, 15 wood, 16 rope and bucket, 17 what is down it); night seven's door (20 wall, 21 the door, 22 light, 23 its knob, 24 the gable, 25 the light on the sand)
      if(aux>19.5){ // the door: the Landlord's own plum, slate and brown round a light as gold as its windows (pale bone white until 8 Dec)
        vec3 gold=vec3(1.6,.66,.1);
        if(aux<20.5){alb=vec3(.3,.12,.21)*(.85+.22*fbm(q.xy*.9+q.z));spec=.12;gloss=12.;}
        else if(aux<21.5){alb=vec3(.48,.29,.18)*(.85+.2*fbm(vec2((q.x+q.z)*3.,q.y*.6)));spec=.3;gloss=30.;}
        else if(aux<22.5){alb=vec3(.5,.28,.06);emi=gold;}
        else if(aux<23.5){alb=vec3(.95,.75,.3);spec=1.1;gloss=80.;}
        else if(aux<24.5){alb=n.z<-.6&&abs(q.x)+q.y<8.55?vec3(.3,.12,.21):vec3(.2,.17,.23)*(.8+.3*step(.5,fract(q.y*2.2)));spec=.25;gloss=24.;if(n.z<-.6&&length(q.xy-vec2(0.,6.85))<.65){alb=vec3(.5,.28,.06);emi=gold;}}
        else{float f=clamp(-q.z/5.5,0.,1.);alb=mix(vec3(.8,.5,.16),vec3(.8,.58,.34),f);emi=gold*.75*(1.-f)*(1.-f);}}
      else if(aux<10.5){alb=vec3(.66,.6,.52)*(.8+.3*fbm(q.xy*1.5+q.z));spec=.15;gloss=14.;}
      else if(aux<11.5){float r=length(q.xz),an=atan(q.x,-q.z);alb=vec3(.92,.86,.72)*(.92+.08*vnoise(q.xz*3.));spec=.4;gloss=40.;
        float tk=smoothstep(.1,.04,abs(fract(an/(2.*PI)*12.+.5)-.5)*r*.52)*smoothstep(1.1,1.25,r)*smoothstep(1.62,1.5,r);
        alb=mix(alb,vec3(.15,.11,.09),tk*.9);alb=mix(alb,vec3(.15,.11,.09),smoothstep(.06,.02,abs(r-1.05))*.7);
        if(abs(an)<.1&&r>1.1)alb=vec3(.82,.25,.15);}
      else if(aux<12.5){alb=vec3(.85,.62,.24);spec=1.1;gloss=80.;}
      else if(aux<13.5){float an=atan(q.z,q.x);vec2 st=vec2(an*5.,q.y*3.2);alb=vec3(.62,.58,.52)*(.7+.35*hash1(floor(st+vec2(0.,floor(q.y*3.2)*.5))));
        alb*=.55+.45*smoothstep(.0,.12,min(abs(fract(st.x+.5*floor(st.y))-.5),abs(fract(st.y)-.5)));spec=.1;gloss=10.;}
      else if(aux<14.5){alb=vec3(.03,.1,.13);spec=1.4;gloss=120.;emi=vec3(.02,.07,.08)*(.6+.4*sin(length(q.xz)*6.-uTime*2.));}
      else if(aux<15.5){alb=mix(vec3(.3,.2,.12),vec3(.52,.36,.2),fbm(vec2(q.x*.6,q.y*6.)+q.z));spec=.15;gloss=12.;}
      else if(aux<16.5){alb=vec3(.58,.46,.3);spec=.2;gloss=16.;}
      else{alb=vec3(.95,.93,.88);spec=.6;gloss=60.;sss=.5;emi=vec3(.06,.1,.1);}
    }else{
      if(aux<.5){alb=vec3(.6,.55,.62)*(.85+.2*fbm(q.xy*2.));spec=.2;gloss=20.;}else if(aux>6.5){alb=vec3(.8,.83,.88)*(.9+.12*fbm(q.xy*2.));sss=.6;}else if(aux>5.5){alb=vec3(.95,.7,.2);spec=.9;gloss=60.;}else if(aux>1.5){alb=vec3(1.,.92,.7);emi=vec3(2.3,1.75,.8);}else{alb=vec3(.7,.2,.12);}
    }
}
//@bake
// ---------- the table's pieces: each form drawn once, small, lit by the room, and kept as a picture ----------
#if KIND==9
// The room's own things, for the table's edge, modelled at one and a half times life so their pictures are sharp:
// uBake.y: 1 the sack, 2 the lamp, 3 the glass, 4 the model house. uBake.z: lit, how full, the window open. uBake2.z: Bent.
float propD(vec3 p,out float part){
  float sel=uBake.y,d=1e9;part=0.;
  if(sel<1.5){ // the sack: burlap, lumpy with potatoes, rolled open at the neck, tied with twine, and one potato looking out
    vec3 s=p;s.x-=.07*p.y*smoothstep(2.5,6.5,p.y);                      // it slouches a little to one side
    float b=sdEll(s-vec3(0.,2.3,0.),vec3(2.45,2.6,2.15));
    b+=.13*sin(s.x*2.1+1.)*sin(s.y*2.4)*sin(s.z*2.2+.5);
    b=max(b,-p.y);
    b=smin(b,sdCap(s,vec3(0.,4.3,0.),vec3(0.,5.8,0.),.95,.76),.8);       // gathered in to a neck
    float an=atan(s.z,s.x);
    b=smin(b,length(vec2(length(s.xz)-1.12-.1*sin(an*7.),s.y-6.55))-.3,.45);   // and open again in a ruffle
    b=max(b,-(length(s-vec3(0.,7.05,0.))-.92));
    d=b*.8;
    float tw=length(vec2(length(s.xz)-.92,s.y-5.05))-.1;
    for(int i=0;i<2;i++){float sg=i==0?-1.:1.;vec3 k=s-vec3(sg*.42,4.88,-1.02);k.xy*=rot(sg*.5);tw=min(tw,sdTorus(k,.32,.07));}
    if(tw<d){d=tw;part=1.;}
    float po=fTuber((s-vec3(.05,5.85,-.1))/.33)*.33;
    if(po<d){d=po;part=2.;}
  }else if(sel<2.5){ // the lamp: a brass foot and stem, a paper shade open at the top, a pull chain
    vec3 q=p;if(uBake2.z>.5)q.xy*=rot(-.24*smoothstep(.6,5.,q.y));
    d=min(sdCyl(q-vec3(0.,.24,0.),.17,1.2)-.07,sdCap(q,vec3(0.,.3,0.),vec3(0.,4.75,0.),.16,.12));part=3.;
    float ch=min(sdCap(q,vec3(.8,4.45,-.8),vec3(.8,3.3,-.8),.04,.04),length(q-vec3(.8,3.22,-.8))-.12);d=min(d,ch);
    float r=mix(2.3,1.1,clamp((q.y-4.35)/1.95,0.,1.));
    float sh=max(abs(length(q.xz)-r)-.07,abs(q.y-5.325)-.975)*.7;
    if(sh<d){d=sh;part=4.;}
    float bu=length(q-vec3(0.,5.2,0.))-.55;if(bu<d){d=bu;part=5.;}
  }else if(sel<3.5){ // the glass: a tumbler with a thick foot, and as much water as it has
    vec3 q=p;if(uBake2.z>.5)q.xy*=rot(.2);
    float r=mix(1.25,1.62,clamp(q.y/4.6,0.,1.));
    float outer=max(length(q.xz)-r,abs(q.y-2.3)-2.3);
    float inner=max(length(q.xz)-(r-.15),.42-q.y);
    d=max(outer,-inner)*.8;part=6.;
    if(uBake.z>.03){float w=max(length(q.xz)-(r-.16),max(q.y-(.4+uBake.z*3.7),.4-q.y))*.8;if(w<d){d=w;part=7.;}}
  }else if(sel>6.5){ // the jar (night six): a glass jar with a brass lid; what it keeps is drawn behind its glass by the table
    d=(sdCyl(p-vec3(0.,2.05,0.),1.75,1.35)-.28)*.9;part=19.;
    d=smin(d,sdCyl(p-vec3(0.,4.15,0.),.22,1.12),.25);
    float lid=sdCyl(p-vec3(0.,4.62,0.),.3,1.3)-.06;lid+=.03*smoothstep(.2,.8,sin(atan(p.z,p.x)*28.));
    if(lid<d){d=lid;part=20.;}
  }else if(sel>5.5){ // the clock (night six): an alarm clock on two feet, two bells on its head; Bent, it leans and its hands run backwards in red
    vec3 q=p;if(uBake2.z>.5)q.xy*=rot(.2);q.yz*=rot(-.55);
    vec3 c=q-vec3(0.,2.45,0.);
    d=sdCyl(c.xzy,.55,1.9)-.15;part=15.;
    float face=sdCyl((c-vec3(0.,0.,-.74)).xzy,.04,1.68);if(face<d){d=face;part=16.;}
    float bl=1e9;for(int i=0;i<2;i++){float sg=i==0?-1.:1.;vec3 b=c-vec3(sg*1.15,1.95,0.);b.xy*=rot(sg*-.5);bl=min(bl,max(length(b)-.78,-b.y-.05));}
    bl=min(bl,sdCap(c,vec3(0.,1.95,0.),vec3(0.,2.75,0.),.1,.1));bl=min(bl,length(c-vec3(0.,2.8,0.))-.22);
    if(bl<d){d=bl;part=17.;}
    float ft=min(sdCap(q,vec3(-1.1,.05,0.),vec3(-1.3,.9,0.),.18,.14),sdCap(q,vec3(1.1,.05,0.),vec3(1.3,.9,0.),.18,.14));
    if(ft<d){d=ft;part=18.;}
  }else if(sel>4.5){ // the breath (night five): a round face with puffed cheeks on a small cloud, blowing three streaks of wind; Bent, both ways
    vec3 q=p;if(uBake2.z>.5)q.xy*=rot(.18);
    vec3 C=vec3(0.,2.45,0.),F=normalize(vec3(.75,0.,-.66)),S=vec3(F.z,0.,-F.x),Y=vec3(0.,1.,0.);
    float fc=length(q-C)-1.8;
    fc=smin(fc,length(q-vec3(-.7,.7,.15))-.85,.5);fc=smin(fc,length(q-vec3(.75,.65,-.1))-.8,.5);fc=smin(fc,length(q-vec3(0.,.55,.7))-.75,.5);
    d=fc;part=11.;
    float ck=min(length(q-(C+F*1.25+S*.95-Y*.35))-.62,length(q-(C+F*1.25-S*.95-Y*.35))-.62);
    vec3 M=C+F*1.78-Y*.5,m=q-M;float ax=dot(m,F);float lip=length(vec2(length(m-F*ax)-.22,ax))-.13;
    ck=min(ck,lip);if(ck<d){d=ck;part=12.;}
    float ey=min(length(q-(C+F*1.62+S*.55+Y*.5))-.15,length(q-(C+F*1.62-S*.55+Y*.5))-.15);
    if(ey<d){d=ey;part=13.;}
    vec3 qs=q;if(uBake2.z>.5)qs.x=abs(qs.x);
    float st=1e9;for(int i=0;i<3;i++){float k=float(i)-1.;vec3 a=M+F*.45+Y*k*.42,b=a+vec3(2.5,.3*k,-.15+.1*k);vec3 mm=mix(a,b,.55)+vec3(0.,.22,0.);
      st=min(st,min(sdCap(qs,a,mm,.12,.1),sdCap(qs,mm,b,.1,.05)));}
    if(st<d){d=st;part=14.;}
  }else{ // the model house on the sill: walls, a gable to the room, a red roof, one window
    float w=sdBox(p-vec3(0.,1.,0.),vec3(1.45,1.,1.25));
    w=min(w,max(max(abs(p.x)*.64+(p.y-3.2)*.77,abs(p.z)-1.25),1.95-p.y));
    d=w;part=8.;
    float rf=max(max(abs(abs(p.x)*.64+(p.y-3.36)*.77)-.09,abs(p.z)-1.6),1.72-p.y);
    if(rf<d){d=rf;part=9.;}
    float chm=sdBox(p-vec3(.95,3.,.45),vec3(.2,.55,.2));if(chm<d){d=chm;part=10.;}
  }
  return d;
}
#endif
float mapB(vec3 p){ // KIND is fixed when the program is built: each kind of piece has a small program of its own
  float part=0.,d;
#if KIND==0
  d=F(uPort.y,p,uBake.y)*.85;gKind=0.;gAux=uBake.y;gQ=p;
#elif KIND==1
  float L=uBake.z,code=uPort.y;float fc=floor(code+.01);float hipX=fc>2.5&&fc<3.5?.99:0.;
  vec3 pr=p;pr.xz*=rot(.62);                                   // turned a little, so both legs show
  vec3 b=pr-vec3(0.,L,0.);vec2 lr=legs(pr,hipX,L,0.,0.,step(.75,fract(code+.01)));float body=F(code,b,0.),lg=lr.x*.8-.035;   // and a toy's legs are a little stouter
  d=smin(body,lg,.12)*.85;gKind=1.;gQ=b;gAux=lg<body?3.+lr.y:0.;
#elif KIND==2
  d=usher(p,.13,uBake.y,part);gKind=2.;gAux=part;gQ=p;
#elif KIND==3
  d=huskD(p,uBake.y,part);gKind=3.;gAux=part;gQ=p;
#elif KIND==5
  d=mothsD(p,uBake.y,uBake2.z,part);gKind=5.;gAux=part;gQ=p;gK=uBake2.z;
#elif KIND==6
  d=fingerD(p,part);gKind=6.;gAux=part;gQ=p;
#elif KIND==9
  vec3 pp=p/1.5;d=propD(pp,part)*1.5;gKind=9.;gAux=part;gQ=pp;
#elif KIND==11
  d=creditorD(p,.13,uBake.y,part);gKind=10.;gAux=part;gQ=p;
#elif KIND==12
  d=appetiteD(p,.2,uBake.y,0.,part);gKind=11.;gAux=part;gQ=p;gK=0.;
#elif KIND==10
  d=weatherD(p,.13,uBake.y,uBake2.z,part);gKind=9.;gAux=part;gQ=p;gK=uBake2.z;
#elif KIND==8
  d=tideD(p,uBake.y,part);gKind=8.;gAux=part;gQ=p;
  {float w=sdEll(p,vec3(11.3,.14,3.4));if(w<d){d=w;part=0.;gAux=0.;}}   // on the table the puddle is part of the piece
#else
  d=twin(p,.12,uBake.y,uBake2.z>.5?1.:-1.,part);gKind=7.;gAux=part;gQ=p;
#endif
  return d;
}
void bake(vec2 uv){
  float el=uBake2.y,H=uBake.w;
  vec3 d=vec3(0.,-sin(el),cos(el)),up=vec3(0.,cos(el),sin(el));
  vec3 ro=vec3(0.,uBake2.x,0.)+uv.x*H*vec3(1.,0.,0.)+uv.y*H*up-d*40.;
  float px=2.*H/uVP.w;
  float t=0.,md=1e9,tm=0.;bool hit=false;
  for(int i=0;i<110;i++){float h=mapB(ro+d*t);if(h<md){md=h;tm=t;}if(h<.003){hit=true;break;}t+=h*.9;if(t>80.)break;}
  float a=hit?1.:clamp(1.-md/px,0.,1.);
  if(a<=.004){fragColor=vec4(0.);return;}
  vec3 p=ro+d*(hit?t:tm);mapB(p);
  float kind=gKind,aux=gAux,fk=gK;vec3 q=gQ;
  vec2 e=vec2(1.,-1.)*.006;
  vec3 n=normalize(e.xyy*mapB(p+e.xyy)+e.yyx*mapB(p+e.yyx)+e.yxy*mapB(p+e.yxy)+e.xxx*mapB(p+e.xxx));
  vec3 alb,emi;float spec,gloss,sss;
  matOf(kind,uPort.y,uPort.y,kind>4.5?fk:0.,uPort.z,aux,1.,q,n,-d*30.+vec3(0.,4.,0.),alb,emi,spec,gloss,sss);
  if(kind>.5&&kind<1.5&&aux>2.5&&aux<3.5)alb=mix(alb,vec3(.86,.78,.64),.75);   // on a dark board the stilts are pale wood
#if KIND==9
  if(aux>18.5&&aux<19.5){float fr=pow(1.-max(dot(n,-d),0.),1.6);a*=mix(.1,.9,fr);if(q.y<.35)a=max(a,.55);}   // the jar is glass: what it keeps shows through
  if(aux>5.5&&aux<6.5){bool wet=uBake.z>.03&&q.y<.4+uBake.z*3.7&&q.y>.3;float fr=pow(1.-max(dot(n,-d),0.),1.5);a*=wet?.92:q.y>4.42?.95:q.y<.42?.6:mix(.13,.9,fr);}   // glass: the table shows through it, except at its edges, its lip, its foot, and where water stands behind
#endif
  // the room's light: a warm lamp over the player's left shoulder, the window's blue from the far side, the tabletop's bounce
  vec3 kl=normalize(vec3(-.5,.78,-.42)),fl=normalize(vec3(.7,.25,.6));
  float kd=clamp((dot(n,kl)+sss*.5)/(1.+sss*.5),0.,1.);
  float ao=.5+.5*smoothstep(0.,2.2,p.y);
  vec3 col=alb*(vec3(1.62,1.2,.8)*kd+vec3(.2,.3,.5)*max(dot(n,fl),0.)*.8+vec3(.4,.34,.28)*ao+vec3(.42,.3,.16)*clamp(-n.y*.6+.4,0.,1.)*.6);
  col+=vec3(1.4,1.1,.8)*pow(max(dot(n,normalize(kl-d)),0.),gloss)*spec;
  col+=vec3(.5,.6,.85)*.3*pow(1.-max(dot(n,-d),0.),3.)*smoothstep(-.3,.5,n.y+n.z*.5);
  col+=emi*.8;
  col=col/(1.+col*.55)*1.28;
  col=pow(clamp(col,0.,1.),vec3(.4545));
  col=mix(col,col*col*(3.-2.*col),.42);
  col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.15);
  fragColor=vec4(col*a,a);
}
//@main
// a gust in the air: streaks along its line, seen where the ray crosses a few sheets laid along it (three flat, two upright).
// The breath's are long warm swooshes; a Weather's are cold, broken, with rain in them.
vec3 gustAir(vec3 ro,vec3 rd,float dist){
  vec3 c=vec3(0.);
  for(int i=0;i<4;i++){vec4 G=uGust[i];if(G.w<.01)continue;
    float who=floor(floor(G.z+.01)/4.);if(who>1.5)continue;
    vec2 u=gDir(mod(floor(G.z+.01),4.)),v=vec2(-u.y,u.x);
    vec3 tint=who<.5?vec3(1.5,1.3,.95):vec3(.6,.76,1.05);   // the breath's is warm and bright, a Weather's cold
    for(int k=0;k<5;k++){
      float t;vec3 P;float lane;
      if(k<3){float y=k==0?1.1:k==1?2.9:4.9;if(abs(rd.y)<1e-3)continue;t=(y-ro.y)/rd.y;P=ro+rd*t;lane=dot(P.xz-G.xy,v);}
      else{float cv=k==3?-1.9:1.9;float dv=dot(rd.xz,v);if(abs(dv)<1e-3)continue;t=(cv-dot(ro.xz-G.xy,v))/dv;P=ro+rd*t;lane=P.y-.4;}
      if(t<0.||t>dist)continue;
      vec3 L=gLine(G,P.xz);if(L.x<0.||L.x>L.z||abs(L.y)>3.6||P.y<0.||P.y>6.)continue;
      float li=floor(lane/1.1),h=hash1(vec2(li,float(k)*7.+G.z));
      if(h<.35)continue;
      float across=abs(fract(lane/1.1)-.5)*1.1;
      float wid=(.05+t*.0012)*(who<.5?1.7:.8);
      float f=fract(L.x/(who<.5?11.:6.)-uTime*(who<.5?2.2:1.5)*(.8+.4*h)+h*9.);
      float dash=who<.5?smoothstep(.35,.92,f)*smoothstep(1.,.95,f):smoothstep(.55,.8,f)*smoothstep(.95,.85,f);
      float wave=who<.5?.25*sin(L.x*.5+h*6.-uTime*6.):0.;
      float line=smoothstep(wid*2.,wid*.5,abs(across-.55+wave));
      float fade=smoothstep(0.,2.,L.x)*smoothstep(0.,3.,L.z-L.x)*smoothstep(3.6,2.4,abs(L.y));
      c+=tint*dash*line*fade*G.w*.75;
      if(who>.5){float rf=fract(P.y*.9+uTime*3.+h*5.);c+=vec3(.55,.7,.95)*step(.82,hash1(floor(P.xz*2.3)+float(k)))*smoothstep(.0,.1,rf)*smoothstep(.25,.1,rf)*fade*G.w*.35;}}}   // rain in a Weather's gust
  return c;}
void main(){
  light();
  vec2 uv=((gl_FragCoord.xy-uVP.xy)*2.-uVP.zw)/uVP.w;
  if(uPhase.z!=0.)uv=rot(uPhase.z)*uv*(1.-.12*abs(uPhase.z));   // night seven: the room turns (the Landlord sat at the table)
  vec3 ro=vec3(0.,30.,-40.);
  vec3 fw=vec3(0.,-.2334,.9724),rt=vec3(1.,0.,0.),up=cross(fw,rt);
  vec3 rd=normalize(uv.x*rt+uv.y*up+2.675*fw);
  float tg=rd.y<0.?-ro.y/rd.y:1e5;
  // where anything can be: the board's low box and each mover's sphere
  float tmin=1e5,tmax=0.;
  {vec3 inv=1./rd,t0=(vec3(-28.4,0.,-.4)-ro)*inv,t1=(vec3(28.4,9.6,max(64.4,uPhase.w))-ro)*inv;vec3 a=min(t0,t1),b=max(t0,t1);
    float tn=max(max(a.x,a.y),a.z),tf=min(min(b.x,b.y),b.z);if(tf>max(tn,0.)){tmin=min(tmin,max(tn,0.));tmax=max(tmax,tf);}}
  for(int i=0;i<24;i++){if(i>=uMovN)break;vec4 A=uMovA[i],B=uMovB[i],C=uMovC[i];float s=A.w,R,cy;
    if(B.x<1.5){R=(C.z*.5+3.9)*s;cy=(C.z*.5+2.2)*s;}else if(B.x<2.5){R=9.9*s;cy=7.8*s;}else if(B.x<3.5){R=5.4*s;cy=4.6*s;}else if(B.x<4.5){R=3.9*s;cy=1.9*s;}else if(B.x<5.5){R=6.6*s;cy=6.8*s;}else if(B.x<6.5){R=52.;cy=47.;}else if(B.x<7.5){R=8.2*s;cy=7.*s;}else if(B.x<8.5){R=10.4*s;cy=.6*s;}else if(B.x<9.5){R=9.6*s;cy=8.2*s;}else if(B.x<10.5){R=7.*s;cy=5.9*s;}else if(B.x<11.5){R=6.5*s;cy=5.2*s;}else{R=0.;cy=0.;}   // the Landlord stands inside the board's box
    vec3 oc=ro-(A.xyz+vec3(0.,cy,0.));float b=dot(oc,rd),c=dot(oc,oc)-R*R,dsc=b*b-c;
    if(dsc>0.){float sq=sqrt(dsc);float ta=-b-sq,tb=-b+sq;if(tb>0.){tmin=min(tmin,max(ta,0.));tmax=max(tmax,tb);}}}
  float lim=min(tmax,tg),t=tmin;bool hit=false;float h=0.;
  if(tmin<lim){for(int i=0;i<104;i++){h=map(ro+rd*t);if(gD<.0011*t){hit=true;break;}t+=max(h*.9,.03);if(t>lim)break;}}
  vec3 col;float dist;
  vec3 haze=mix(mix(vec3(.93,.62,.36),vec3(.16,.22,.36),uPhase.x),vec3(1.05,.7,.56),uPhase.y);
  if(hit){
    vec3 p=ro+rd*t;map(p);
    float kind=gKind,fa=gA,fb=gB,fk=gK,seed=gSeed,aux=gAux,sc=gS;vec3 q=gQ;
    vec3 n=calcN(p,t);
    vec3 alb,emi;float spec,gloss,sss;
    matOf(kind,fa,fb,fk,seed,aux,sc,q,n,vec3(0.,6.,-30.)/max(sc,.2),alb,emi,spec,gloss,sss);
    float sh=shadow(p+n*.05,SUN);
    float nl=dot(n,SUN);float dif=clamp((nl+sss*.5)/(1.+sss*.5),0.,1.);
    float ao=.55+.45*smoothstep(0.,2.4,p.y);
    vec3 skyc=mix(AMB*.8,AMB*1.5,n.y*.5+.5);
    vec3 bounce=vec3(.5,.34,.18)*clamp(-n.y*.6+.45,0.,1.)*.5*(1.-.6*uPhase.x);
    float hsd=handShade(p.xz),hs=1.-.6*hsd;
    vec3 upl=vec3(.5,.58,.85)*.5*handLight()*(1.-hsd/max(uHand.w,.01))*(.35+.65*max(n.y,0.));
    col=alb*((SUNC*dif*sh+skyc*ao+bounce*ao)*hs+house(p,n)*1.2+pools(p,n)*hs+upl);
    for(int i=0;i<24;i++){if(i>=uMovN)break;if(uMovB[i].x>1.5&&uMovB[i].x<2.5){vec3 lp=uMovA[i].xyz+vec3(1.15,9.4+uMovB[i].y*1.35-2.2,-1.35)*uMovA[i].w;vec3 l=lp-p;float dl=length(l);l/=dl;
      col+=alb*vec3(2.4,1.5,.45)*max(dot(n,l),0.)/(1.+.3*dl*dl)*1.6;}}
    vec3 hv=normalize(SUN-rd);
    col+=SUNC*pow(max(dot(n,hv),0.),gloss)*spec*sh+sky(reflect(rd,n))*pow(1.-max(dot(n,-rd),0.),4.)*spec*.5;
    col+=alb*SUNC*sss*.2*pow(clamp(1.-abs(dot(n,rd)),0.,1.),2.)*sh;
    col+=emi;dist=t;
    if(uClock.w>.01)col=clockWash(p,col);
  }else if(rd.y<0.){
    vec3 p=ro+rd*tg;vec3 n;
    vec3 alb=ground(p,tg,n);
    float sh=shadow(p+vec3(0.,.04,0.),SUN);
    float nl=max(dot(n,SUN),0.);
    alb=mix(alb,vec3(.7,.69,.7)*(.8+.4*dot(alb,vec3(.33))),.22*uPhase.x*(1.-uPhase.y));
    float hsd=handShade(p.xz),hs=1.-.74*hsd;
    vec3 upl=vec3(.5,.58,.85)*.62*handLight()*(1.-hsd/max(uHand.w,.01));
    col=alb*((SUNC*nl*sh*mix(3.4,1.35,uPhase.x*(1.-uPhase.y))+AMB*1.05)*hs+house(p,n)*2.4*mix(1.,hs,.8)+pools(p,n)*1.2*hs+upl);
    for(int i=0;i<24;i++){if(i>=uMovN)break;if(uMovB[i].x>1.5&&uMovB[i].x<2.5){vec3 lp=uMovA[i].xyz+vec3(1.15,9.4+uMovB[i].y*1.35-2.2,-1.35)*uMovA[i].w;vec3 l=lp-p;float dl=length(l);
      col+=alb*vec3(2.4,1.5,.45)*max(l.y/dl,0.)/(1.+.012*dl*dl)*1.3;}}
    col=mix(col,sky(reflect(rd,vec3(0.,1.,0.)))*.75+SUNC*.25*pow(max(dot(reflect(rd,vec3(0.,1.,0.)),SUN),0.),60.)*sh,gWet*.4);   // wet ground holds the sky
    for(int i=0;i<4;i++){vec4 r=uRing[i];if(r.z>0.&&r.z<1.){float rr=length(p.xz-r.xy);float ring=smoothstep(1.1,0.,abs(rr-(1.6+r.z*5.5)))*(1.-r.z);
      col=mix(col,r.w>.5?vec3(1.,.9,.7):vec3(1.,.55,.35),ring*.5);}}
    if(uClock.w>.01)col=clockWash(p,col);
    dist=tg;
  }else{col=sky(rd);dist=1e5;
    {float hk=skyHand(uv);if(hk>.001){vec3 under=mix(vec3(.2,.12,.16),vec3(.012,.016,.045),uPhase.x);under=mix(under,vec3(.3,.2,.24),uPhase.y);
      under+=vec3(.5,.3,.16)*.1*smoothstep(.95,.66,uv.y)*(1.-uPhase.y);                 // the plain's own glow on the fingertips
      col=mix(col,under,hk*.93);}
     col*=1.-.16*handLight();}
    // far away: a napkin folded into a mountain range, and a spoon standing in the sand
    float a=atan(rd.x,rd.z);
    float env=smoothstep(-.44,-.34,a)*(1.-smoothstep(-.14,-.05,a));
    float f1=abs(fract(a*9.+.3)-.5)*2.,f2=abs(fract(a*23.+.1)-.5)*2.;
    float hgt=(.012+.034*f1+.011*f2)*env;
    vec3 dim=mix(vec3(1.),vec3(.34,.42,.7),uPhase.x*(1.-uPhase.y));
    if(rd.y<hgt){float lit=step(0.,(fract(a*9.+.3)-.5));float l2=step(0.,(fract(a*23.+.1)-.5));
      vec3 cf=mix(vec3(.42,.36,.5),vec3(1.05,.8,.58),lit*.75+l2*.25)*dim;
      cf*=.82+.18*smoothstep(0.,hgt,rd.y);col=mix(cf,haze,.5);}
    {vec2 q=vec2(a-.1,rd.y);float sp=max(abs(q.x)-.0035,q.y-.06);
      sp=min(sp,length((q-vec2(0.,.078))/vec2(.017,.024))-1.);
      if(sp<0.)col=mix(vec3(.7,.72,.76)*dim*(1.-.5*smoothstep(-.4,.4,q.x/.017)),haze,.45);}
  }
  if(dist<9e4){float f=1.-exp(-dist*.0032);col=mix(col,haze*.92,f*f*.9+f*.04);}
  if(uGust[0].w>.01)col+=gustAir(ro,rd,dist)*(.55+.45*(1.-uPhase.x*.5));   // night five: the gusts blowing now
  for(int i=0;i<24;i++){if(i>=uMovN)break;if(uMovB[i].x>1.5&&uMovB[i].x<2.5){vec3 lp=uMovA[i].xyz+vec3(1.15,9.4+uMovB[i].y*1.35-2.2,-1.35)*uMovA[i].w;vec3 oc=lp-ro;float tc=dot(oc,rd);
    if(tc>0.&&tc<dist){float d2=dot(oc,oc)-tc*tc;col+=vec3(1.5,.9,.3)*.5*exp(-d2*1.4)+vec3(1.2,.6,.2)*.05*exp(-d2*.08);}}}
  for(int i=0;i<24;i++){if(i>=uMovN)break;if(uMovB[i].x>3.5&&uMovB[i].x<4.5&&uMovC[i].w>.5){ // yesterday's throw, falling: a pale light with a tail above it
    vec3 lp=uMovA[i].xyz+vec3(0.,2.2*uMovA[i].w,0.);vec3 oc=lp-ro;float tc=dot(oc,rd);
    if(tc>0.&&tc<dist+3.){float d2=dot(oc,oc)-tc*tc;col+=vec3(.75,.85,1.15)*(.5*exp(-d2*.5)+.1*exp(-d2*.04));}
    vec2 o2=ro.xz-lp.xz;float l2=dot(rd.xz,rd.xz),t2=-dot(o2,rd.xz)/l2;
    if(t2>0.&&t2<dist+3.){vec2 c2=o2+rd.xz*t2;float yy=ro.y+rd.y*t2-lp.y;
      col+=vec3(.7,.8,1.1)*.42*exp(-dot(c2,c2)*1.1)*smoothstep(-.5,1.5,yy)*smoothstep(26.,2.,yy);}}}
  for(int i=0;i<2;i++){vec4 R=uRain[i];if(R.z<.01)continue; // rain: thin bright strokes in the air over its three by three
    vec3 inv=1./(rd+vec3(1e-5)),t0=(vec3(R.x-12.,0.,R.y-12.)-ro)*inv,t1=(vec3(R.x+12.,46.,R.y+12.)-ro)*inv;vec3 lo=min(t0,t1),hi=max(t0,t1);
    float tn=max(max(lo.x,lo.y),max(lo.z,0.)),tf=min(min(hi.x,hi.y),min(hi.z,dist));
    if(tf>tn){float sx=floor(gl_FragCoord.x/2.),hs=hash1(vec2(sx,3.));
      float sp=fract(hs*7.+gl_FragCoord.y/(uRes.y*.3)+uTime*(2.4+hs));
      float st=smoothstep(0.,.05,sp)*smoothstep(.2,.05,sp)*step(.45,hash1(vec2(sx,17.)));
      col+=vec3(.62,.72,.9)*R.z*(.32*st+.03)*min(1.,(tf-tn)/14.);}}
  for(int i=0;i<6;i++){vec4 L=uLight[i];if(L.z<4.5)continue; // Potato's Breath: a low round cloud over its three by three (how much of it the ray crosses: no edges)
    vec3 rr=vec3(14.,5.2,14.),o=(ro-vec3(L.x,2.6,L.y))/rr,dd=rd/rr;
    float qa=dot(dd,dd),qb=dot(o,dd),qc=dot(o,o)-1.,disc=qb*qb-qa*qc;
    if(disc>0.){float sq=sqrt(disc),tn=max((-qb-sq)/qa,0.),tf=min((-qb+sq)/qa,dist);
      if(tf>tn){vec3 pm=ro+rd*(tn+tf)*.5;float puff=.55+.45*fbm(pm.xz*.28+vec2(uTime*.15,pm.y*.2));
        col=mix(col,vec3(.9,.91,.94)*(.4+.6*dot(SUNC,vec3(.33))+AMB*1.2),(1.-exp(-(tf-tn)*.1*puff))*L.w*.92);}}}
  for(int i=0;i<6;i++){vec4 L=uLight[i];if(L.z<.5||L.z>2.5)continue; // the lamp is yours: its beam comes down from the room above
    float amt=0.;
    if(L.z<1.5){vec2 o2=ro.xz-L.xy;float l2=dot(rd.xz,rd.xz),tc=-dot(o2,rd.xz)/l2;
      if(tc>0.){vec2 c2=o2+rd.xz*tc;float yc=ro.y+rd.y*tc;
        amt=17.*exp(-dot(c2,c2)/70.)/sqrt(l2)*smoothstep(-9.,9.,dist-tc)*mix(1.,.22,smoothstep(6.,34.,yc));}}
    else{float tz=(L.y-ro.z)/rd.z;
      if(tz>0.){vec3 pc=ro+rd*tz;amt=9.*smoothstep(33.,24.,abs(pc.x))/abs(rd.z)*smoothstep(-4.,4.,dist-tz)*mix(1.,.22,smoothstep(6.,34.,pc.y));}}
    col+=vec3(1.,.82,.5)*L.w*amt*.0058*(.3+.7*uPhase.x)*(1.-.7*uPhase.y);}
  col=col/(1.+col*.55)*1.28;
  col=pow(col,vec3(.95,1.,1.07));
  col*=1.-.2*dot(uv*vec2(.5,.55),uv*vec2(.5,.55));
  col=pow(clamp(col,0.,1.),vec3(.4545));
  col=mix(col,col*col*(3.-2.*col),.42);
  col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.2);
  col+=(hash1(gl_FragCoord.xy+fract(uTime)*71.)-.5)*.02;
  fragColor=vec4(col,1.);
}`;
// Three programs from the one text. A phone's graphics chip takes a branch on a uniform as a branch, but a software renderer (and
// a careless driver) runs every path for every pixel: with the close shot and the pieces inside the window's own program, the
// window paid for all three on every pixel (measured 3 Dec 2026: four times slower). So each gets a program of its own.
const PART = {}; { const bits = SRC.split(/\/\/@(\w+)\n/); PART.head = bits[0]; for (let i = 1; i < bits.length; i += 2) PART[bits[i]] = bits[i + 1]; }
const UV = 'vec2 uv=((gl_FragCoord.xy-uVP.xy)*2.-uVP.zw)/uVP.w;';
export const FRAG = PART.head + PART.map + PART.sky + PART.ground + PART.mats + PART.matof + PART.main;                       // the window
export const FRAG_PORT = PART.head + PART.sky + PART.mats + PART.portrait + 'void main(){light();' + UV + 'portrait(uv);}';   // a guest in a peephole
export const fragBake = (kind) => (PART.head + PART.mats + PART.matof + PART.bake + 'void main(){' + UV + 'bake(uv);}').replace('precision highp float;', 'precision highp float;\n#define KIND ' + (kind | 0)); // a piece for the table, one program for each kind of piece
