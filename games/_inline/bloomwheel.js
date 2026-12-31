/* ════════════════════════════════════════════════════════════════════
 * Sky Wolf Studio — Bloom Wheel (the /play/bloomwheel.html copy)
 *
 * This copy differs from the hub's own GBW on purpose (since 8 Dec 2026)
 * and must never be overwritten by scripts/extract_inline_games.js.
 *
 * 27 Dec 2026: the drawing is replaced whole. Strokes are kept as a list
 * and laid by a brush with a body (the engine below, window._BWEngine);
 * the wheel turns under a still brush; one tap takes a stroke back.
 * Saves, Sunbeam lines and every window name are as they were.
 * ES5 only.
 * ════════════════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  var G=window._G;
  var _e=G.e, _play=G.play, _playWin=G.playWin, _st=G.st, _xt=G.xt,
      ms=G.ms, mm=G.mm, mc=G.mc, sm=G.sm, sh=G.sh,
      _sr=G.sr, _gr=G.gr, _setDiff=G.setDiff,
      _solEnterFS=G.solEnterFS, _solClearFS=G.solClearFS, _solExitFS=G.solExitFS;
  window._gameFns=window._gameFns||{};

  /* ── THE BRUSH ENGINE ────────────────────────────────────────────────
   * Everything is in plate units: the hub is 0,0 and the plate's edge is 1.
   * A stroke is {k,z,c,n,m,p}: k brush (0 liner, 1 round, 2 petal, 3 dot),
   * z size step, c true colour [r,g,b], n petals, m draw mode, and p a flat
   * list x,y,t,a per touch point: where it lies on the plate, milliseconds
   * since the brush landed, and the wheel's angle at that moment.
   * The same list draws the same plate at any size.                       */
  var E=(function(){
    var E={};
    E.WHITE=[245,241,230];
    E.POTS=[[29,70,166],[226,96,31],[46,139,110],[224,165,44],[85,48,79]];
    E.POTNAMES=['COBALT','RUST','COPPER','HONEY','PLUM'];
    E.MODES=['mandala','freehand','radial','kaleidoscope','horizontal','quad'];
    E.KINDS=['LINER','ROUND','PETAL','DOT'];
    E.SIZES=[0.4,0.6,0.8,1,1.3,1.7,2.2,2.8];
    E.mk=function(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c};
    function hyp(x,y){return Math.sqrt(x*x+y*y)}
    function sst(a,b,x){var t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t)}
    function css(c){return 'rgb('+c[0]+','+c[1]+','+c[2]+')'}
    E.css=css;
    // fresh glaze is the pot's own colour, from the first touch to after the fire
    E.raw=function(c){return c.slice()};
    E.hex=function(h){h=String(h||'').replace('#','');if(h.length===3)h=h.charAt(0)+h.charAt(0)+h.charAt(1)+h.charAt(1)+h.charAt(2)+h.charAt(2);
      var v=parseInt(h,16);if(isNaN(v))return E.POTS[0].slice();return [(v>>16)&255,(v>>8)&255,v&255]};
    // the drifting colour walks round the five pots
    E.drift=function(ph){var t=(((ph%1)+1)%1)*5,i=Math.floor(t),f=t-i,a=E.POTS[i%5],b=E.POTS[(i+1)%5];
      return [Math.round(a[0]+(b[0]-a[0])*f),Math.round(a[1]+(b[1]-a[1])*f),Math.round(a[2]+(b[2]-a[2])*f)]};
    // every repeat of a stroke as a 2 by 2 matrix (x' = m0 x + m1 y, y' = m2 x + m3 y)
    E.copies=function(mode,n){
      var out=[],st=Math.PI*2/n,i;
      function R(a,flip){var c=Math.cos(a),s=Math.sin(a);return flip?[-c,-s,-s,c]:[c,-s,s,c]}
      if(mode==='freehand')out.push([1,0,0,1]);
      else if(mode==='radial'){for(i=0;i<n;i++)out.push(R(st*i,false))}
      else if(mode==='kaleidoscope'){for(i=0;i<n;i++){out.push(R(st*i,false));out.push(R(st*i,true))}}
      else if(mode==='horizontal'){out.push([1,0,0,1]);out.push([-1,0,0,1])}
      else if(mode==='quad'){out.push([1,0,0,1]);out.push([-1,0,0,1]);out.push([1,0,0,-1]);out.push([-1,0,0,-1])}
      else{for(i=0;i<n;i++){out.push(R(st*i,false));if(i%2===0)out.push(R(st*i,true))}}
      return out;
    };
    // one touch point into a stroke; near points are dropped. True when kept.
    E.add=function(s,x,y,t,a){
      var p=s.p,n=p.length;
      if(n>=4){var dx=x-p[n-4],dy=y-p[n-3];if(dx*dx+dy*dy<(s.v?0.000036:0.000144))return false}
      p.push(Math.round(x*1e4)/1e4,Math.round(y*1e4)/1e4,Math.round(t),Math.round(a*1e4)/1e4);return true;
    };
    // THE HAND (v 2, the first wheel's own): a stroke is as wide as its place on the plate, fine at the hub and full at the
    // rim, whatever the speed of the hand; paint already down never moves while the finger is on; only the lifted end closes to
    // a point. The drifting colour is laid as it drifts: d is where in the round of the pots the stroke began, and the
    // colour walks on with time and with the distance from the middle. b and e: a long stroke cut in two joins without a gap.
    // Strokes without a v come from plates kept before, and keep the shape they were painted with.
    function far(x,y){return 0.5+0.8*Math.min(1,hyp(x,y))}
    function phase(s,x,y,t){return s.d+t*0.00002+0.59*hyp(x,y)}
    // the shape one stroke leaves, before its repeats
    E.geom=function(s,R,live){
      var p=s.p,n=Math.floor(p.length/4),k=s.k,z=E.SIZES[s.z]||1,i,j,v2=s.v===2,hue=s.d!=null;
      var g={dots:null,poly:null,poly2:null,xs:null,ys:null,ws:null,pool:[]};
      if(n<1)return g;
      var X=[],Y=[],T=[],HX=[],HY=[],S=[0],L=0;
      for(i=0;i<n;i++){var x=p[i*4],y=p[i*4+1],a=p[i*4+3],c=Math.cos(a),sn=Math.sin(a);
        X.push(x);Y.push(y);T.push(p[i*4+2]);HX.push(x*c-y*sn);HY.push(x*sn+y*c);
        if(i){L+=hyp(x-X[i-1],y-Y[i-1]);S.push(L)}}
      if(k===3){
        // DOT: a round dab where the brush lands and one more every few widths
        var r=0.036*z,gap=r*2.9,d=[X[0],Y[0],v2?r*far(X[0],Y[0]):r],next=gap,dt0=[T[0]];if(v2)gap=next=d[2]*2.9;
        for(i=1;i<n;i++){while(S[i]>=next){var f=(next-S[i-1])/((S[i]-S[i-1])||1);var xd=X[i-1]+(X[i]-X[i-1])*f,yd=Y[i-1]+(Y[i]-Y[i-1])*f,rd=v2?r*far(xd,yd):r;d.push(xd,yd,rd);dt0.push(T[i]);next+=v2?rd*2.9:gap}}
        g.dots=d;if(v2)g.safe=dt0.length;if(hue){g.dh=[];for(i=0;i<dt0.length;i++)g.dh.push(phase(s,d[i*3],d[i*3+1],dt0[i]))}
        return g;
      }
      if(n<2||L<0.02){g.dots=[X[0],Y[0],v2?(k===0?0.013*Math.pow(z,0.8):0.0375*z)*far(X[0],Y[0]):(k===0?0.012:k===1?0.04:0.05)*z];if(hue)g.dh=[phase(s,X[0],Y[0],0)];if(k!==2)return g}
      if(k===2&&L<0.6){
        // PETAL: a short pull leaves one teardrop pointing out from the hub
        var r0=hyp(X[0],Y[0]),r1=hyp(X[n-1],Y[n-1]),th=r0>0.02?Math.atan2(Y[0],X[0]):Math.atan2(Y[n-1],X[n-1]);
        var ri=Math.min(r0,r1),ro=Math.max(r0,r1),mn=0.15*z;
        if(ro-ri<mn){ri=Math.max(0,r0-mn*0.3);ro=ri+mn}
        var len=ro-ri,wp=Math.min(0.1*z,len*0.36),dx2=Math.cos(th),dy2=Math.sin(th),pl=[],pr=[],off=0;
        if(v2){
          // it lies the way the finger pulls it, and a bare touch points out from the hub
          var ff=far((X[0]+X[n-1])/2,(Y[0]+Y[n-1])/2),vx=X[n-1]-X[0],vy=Y[n-1]-Y[0],vl=hyp(vx,vy);mn*=ff;
          var sh=Math.max(0,mn*0.7-vl);vx+=dx2*sh;vy+=dy2*sh;var v3=hyp(vx,vy)||1;dx2=vx/v3;dy2=vy/v3;
          var back=mn*0.3*Math.max(0,1-vl/mn),bx=X[0]-dx2*back,by=Y[0]-dy2*back;len=Math.max(mn,vl+back);wp=Math.min(0.1*z*ff,len*0.36);
          ri=bx*dx2+by*dy2;off=by*dx2-bx*dy2}
        // the steps lie close together at the round head, or it shows corners on a large plate
        for(j=0;j<=28;j++){var u=j*j/784,h=wp*Math.sqrt(u)*Math.pow(1-u,1.1)/0.37,q=ri+len*u;
          pl.push(q*dx2-(off+h)*dy2,q*dy2+(off+h)*dx2);pr.push(q*dx2-(off-h)*dy2,q*dy2+(off-h)*dx2)}
        var poly=pl.slice();for(j=28;j>=0;j--)poly.push(pr[j*2],pr[j*2+1]);
        var e2=Math.min(wp*0.16,0.011),il=[],ir=[];
        for(j=0;j<=28;j++){var u2=j*j/784,h2=Math.max(0,wp*Math.sqrt(u2)*Math.pow(1-u2,1.1)/0.37-e2*0.45),q2=ri+e2*2.2+(len-3.4*e2)*u2;
          il.push(q2*dx2-(off+h2)*dy2,q2*dy2+(off+h2)*dx2);ir.push(q2*dx2-(off-h2)*dy2,q2*dy2+(off-h2)*dx2)}
        g.poly2=il.slice();for(j=28;j>=0;j--)g.poly2.push(ir[j*2],ir[j*2+1]);
        g.pet=[ri,len,wp,dx2,dy2,off];g.dots=null;g.poly=poly;g.pool=[(ri+len*0.3)*dx2-off*dy2,(ri+len*0.3)*dy2+off*dx2,wp*1.1];
        if(hue)g.ph3=[phase(s,ri*dx2-off*dy2,ri*dy2+off*dx2,0),phase(s,(ri+len*0.4)*dx2-off*dy2,(ri+len*0.4)*dy2+off*dx2,T[n-1]/2),phase(s,(ri+len)*dx2-off*dy2,(ri+len)*dy2+off*dx2,T[n-1])];
        return g;
      }
      // the hand's speed across the bench (not across the plate): a still
      // brush on a turning wheel is a slow brush, and lays its full width
      // measured over a short stretch of time, not from one touch to the next,
      // so touches that arrive unevenly cannot make the width flutter
      var SH=[0];if(!v2)for(i=1;i<n;i++)SH.push(SH[i-1]+hyp(HX[i]-HX[i-1],HY[i]-HY[i-1]));
      var V=[],lo=0,hi=0,WIN=90;
      if(!v2)for(i=0;i<n;i++){
        while(lo<i&&T[lo]<T[i]-WIN)lo++;
        if(hi<i)hi=i;while(hi<n-1&&T[hi+1]<=T[i]+WIN)hi++;
        var va=lo,vb=hi;if(vb-va<1){if(va>0)va--;else if(vb<n-1)vb++}
        var dt=(T[vb]-T[va])/1000;if(dt<0.004)dt=0.004;
        V.push((SH[vb]-SH[va])/dt);
      }
      if(!v2)for(j=0;j<2;j++){var V2=V.slice();for(i=0;i<n;i++)V2[i]=(V[i>0?i-1:0]+2*V[i]+V[i<n-1?i+1:n-1])/4;V=V2}
      var Wd=[],B,sum=0;
      if(k===2){B=0.15*z;for(i=0;i<n;i++)Wd.push(Math.max(0.004,B*(v2?far(X[i],Y[i]):1)*Math.pow(Math.sin(Math.PI*Math.pow(S[i]/L,0.8)),0.75)))}
      else{
        B=k===0?0.026*Math.pow(z,0.8):0.075*z;var thin=k===0?0.45:0.7;
        for(i=0;i<n;i++){Wd.push(v2?B*far(X[i],Y[i]):B*(1-thin*sst(0.3,2.8,V[i])));sum+=Wd[i]}
        var wb=sum/n,tl=Math.min(Math.max(3.2*wb,0.06),0.45*L);
        if(v2){var ta=Math.min(1.1*Wd[0],0.3*L),tb=Math.min(1.8*Wd[n-1],0.4*L);
          for(i=0;i<n;i++){if(!s.b&&S[i]<ta)Wd[i]*=0.45+0.55*Math.sqrt(S[i]/ta);if(!live&&!s.e&&L-S[i]<tb)Wd[i]*=0.25+0.75*Math.sqrt((L-S[i])/tb);Wd[i]=Math.max(0.004,Wd[i])}}
        else for(i=0;i<n;i++){var fa=Math.min(1,Math.pow(S[i]/tl,0.85)),fb=Math.min(1,Math.pow((L-S[i])/tl,0.85));Wd[i]=Math.max(0.004,Wd[i]*fa*fb)}
        g.pool=[X[0]+(X[Math.min(n-1,3)]-X[0])*0.5,Y[0]+(Y[Math.min(n-1,3)]-Y[0])*0.5,Math.max(wb*1.6,0.03)];
      }
      // a smooth curve through the touch points
      var xs=[],ys=[],ws=[],ps=hue?[]:null;
      for(i=0;i<n-1;i++){
        if(i===n-3&&v2&&k!==2&&(s.b||L>4*Wd[0]))g.safe=xs.length;   // everything before this stays as it is, however the hand goes on
        var a0=i>0?i-1:0,a3=i<n-2?i+2:n-1,sub=Math.min(8,Math.max(1,Math.ceil((S[i+1]-S[i])*R/3)));
        for(j=0;j<sub;j++){var t=j/sub,t2=t*t,t3=t2*t;
          xs.push(0.5*((2*X[i])+(-X[a0]+X[i+1])*t+(2*X[a0]-5*X[i]+4*X[i+1]-X[a3])*t2+(-X[a0]+3*X[i]-3*X[i+1]+X[a3])*t3));
          ys.push(0.5*((2*Y[i])+(-Y[a0]+Y[i+1])*t+(2*Y[a0]-5*Y[i]+4*Y[i+1]-Y[a3])*t2+(-Y[a0]+3*Y[i]-3*Y[i+1]+Y[a3])*t3));
          ws.push(Wd[i]+(Wd[i+1]-Wd[i])*t);
          if(hue)ps.push(phase(s,xs[xs.length-1],ys[ys.length-1],T[i]+(T[i+1]-T[i])*t))}
      }
      xs.push(X[n-1]);ys.push(Y[n-1]);ws.push(Wd[n-1]);if(hue)ps.push(phase(s,X[n-1],Y[n-1],T[n-1]));
      g.xs=xs;g.ys=ys;g.ws=ws;g.ps=ps;return g;
    };
    // lay one stroke with all its repeats, solid, on a clear layer. A loaded
    // brush: the glaze gathers a little darker along the stroke's edge, and
    // the colour thins by a few parts in a hundred as the brush runs dry.
    E.RIM=0.8;E.DRY=0.04;
    function tone(c,k,l){var f=E.DRY*k/5+(l||0);return 'rgb('+Math.round(c[0]+(E.WHITE[0]-c[0])*f)+','+Math.round(c[1]+(E.WHITE[1]-c[1])*f)+','+Math.round(c[2]+(E.WHITE[2]-c[2])*f)+')'}
    // ph 1: the shape alone; 2: only what the hairs leave in it; nothing: both
    E.lay=function(ctx,s,R,cx,cy,c,live,ph,from){
      from=from||0;   // a finger is down: only the part of the stroke that is new
      var g=E.geom(s,R,live),M=E.copies(s.m,s.n),m,i,j,pass,k,col,hue=s.d!=null;
      var rim=css([Math.round(c[0]*E.RIM),Math.round(c[1]*E.RIM),Math.round(c[2]*E.RIM)]);
      ctx.lineCap='round';ctx.lineJoin='round';
      // the drifting colour in forty steps round the pots; fu is a step's paint, its rim darker
      function step(f){f=f%1;if(f<0)f+=1;return Math.floor(f*40)}
      function fu(q,edge,l){var h=E.drift((q+0.5)/40);return edge?css([Math.round(h[0]*E.RIM),Math.round(h[1]*E.RIM),Math.round(h[2]*E.RIM)]):l?tone(h,0,l):css(h)}
      var deep=hue?'rgba(30,24,34,0.42)':rim;
      // every repeat of a dab has the size it was given, and a kept plate draws the very dabs that were painted: the
      // small unevenness comes from the dab's place in the stroke, never from the repeat before it
      if(g.dots){var nd=g.dots.length/3,dabSeed=Math.round(s.p[0]*10)*7.83+Math.round(s.p[1]*10)*3.77;
        var DH=hue&&g.dh?g.dh.map(step):null;
        for(pass=ph===2?2:0;pass<2;pass++)for(k=0;k<(DH?40:6);k++){
          if(DH){if(DH.indexOf(k)<0)continue}else if(pass===0&&k>0)break;
          ctx.fillStyle=DH?fu(k,!pass):pass?tone(c,k):rim;ctx.beginPath();var any=false;
          for(i=from;i<nd;i++){if(DH?DH[i]!==k:pass&&Math.min(5,Math.floor(i/8))!==k)continue;any=true;
            var dr=g.dots[i*3+2];if(pass)dr-=Math.min(dr*0.16,0.011);dr=Math.max(0.5,dr*R);
            for(j=0;j<M.length;j++){m=M[j];var dx=cx+R*(m[0]*g.dots[i*3]+m[1]*g.dots[i*3+1]),dy=cy+R*(m[2]*g.dots[i*3]+m[3]*g.dots[i*3+1]);var dh=Math.sin(i*12.9898+dabSeed)*43758.5453;dh-=Math.floor(dh);
              if(ctx.ellipse&&dr>1.4){var dq=dr*(0.9+0.2*((dh*7.31)%1));var de=0.1+0.15*dh,da=Math.atan2(dy-cy,dx-cx)+(dh-0.5)*1.5,drx=dq*(1+de),dry=dq*(1-de*0.7);if(pass){var dsh=Math.min(dq*0.12,0.007*R);dx-=Math.cos(da)*dsh;dy-=Math.sin(da)*dsh}ctx.moveTo(dx+drx*Math.cos(da),dy+drx*Math.sin(da));ctx.ellipse(dx,dy,drx,dry,da,0,Math.PI*2)}
              else{ctx.moveTo(dx+dr,dy);ctx.arc(dx,dy,dr,0,Math.PI*2)}}}
          if(any)ctx.fill()}
        if(ph!==2&&ctx.ellipse&&!DH){ctx.fillStyle=tone(c,0,0.08);ctx.beginPath();var anyq=false;
          for(i=from;i<nd;i++){var qr=g.dots[i*3+2]*R;if(qr<3)continue;
            for(j=0;j<M.length;j++){m=M[j];var qx=cx+R*(m[0]*g.dots[i*3]+m[1]*g.dots[i*3+1]),qy=cy+R*(m[2]*g.dots[i*3]+m[3]*g.dots[i*3+1]),qh=Math.sin(i*12.9898+dabSeed)*43758.5453;qh-=Math.floor(qh);
              var qa=Math.atan2(qy-cy,qx-cx)+(qh-0.5)*1.5,qcx=qx+Math.cos(qa)*qr*0.2,qcy=qy+Math.sin(qa)*qr*0.2;
              ctx.moveTo(qcx+qr*0.46*Math.cos(qa),qcy+qr*0.46*Math.sin(qa));ctx.ellipse(qcx,qcy,qr*0.46,qr*0.34,qa,0,Math.PI*2);anyq=true}}
          if(anyq)ctx.fill()}
        if(!live&&ph!==1&&ctx.ellipse){
          // each dab keeps the brush's hairs: two fine streaks fan out to the side it was lifted from
          ctx.save();ctx.globalCompositeOperation='destination-out';ctx.lineCap='round';ctx.globalAlpha=0.11;
          for(i=0;i<nd;i++){var hr=g.dots[i*3+2]*R;if(hr<3.2)continue;ctx.lineWidth=Math.max(0.7,hr*0.1);ctx.beginPath();
            for(j=0;j<M.length;j++){m=M[j];var hx=cx+R*(m[0]*g.dots[i*3]+m[1]*g.dots[i*3+1]),hy=cy+R*(m[2]*g.dots[i*3]+m[3]*g.dots[i*3+1]),hq=Math.sin(i*12.9898+dabSeed)*43758.5453;hq-=Math.floor(hq);
              var ha=Math.atan2(hy-cy,hx-cx)+(hq-0.5)*1.5,hc=Math.cos(ha),hs=Math.sin(ha);
              for(k=-1;k<2;k+=2){var ox=-hs*hr*k,oy=hc*hr*k,o1=k<0?0.05:0.14,o2=k<0?0.3:0.4,f1=k<0?0:0.24,f2=k<0?0.82:0.7;ctx.moveTo(hx+ox*o1+hc*hr*f1,hy+oy*o1+hs*hr*f1);ctx.lineTo(hx+ox*o2+hc*hr*f2,hy+oy*o2+hs*hr*f2)}}
            ctx.stroke()}
          ctx.restore()}}
      if(g.poly){for(j=0;j<M.length;j++){m=M[j];
        for(pass=ph===2?2:0;pass<2;pass++){var pp=pass?g.poly2:g.poly;ctx.fillStyle=pass?tone(c,0):g.ph3?fu(step(g.ph3[1]),true):rim;ctx.beginPath();
          if(pass&&ctx.createLinearGradient){var gp=ctx.createLinearGradient(cx+R*(m[0]*pp[0]+m[1]*pp[1]),cy+R*(m[2]*pp[0]+m[3]*pp[1]),cx+R*(m[0]*pp[56]+m[1]*pp[57]),cy+R*(m[2]*pp[56]+m[3]*pp[57]));
            if(g.ph3){gp.addColorStop(0,fu(step(g.ph3[0])));gp.addColorStop(0.4,fu(step(g.ph3[1])));gp.addColorStop(1,fu(step(g.ph3[2])))}
            else{gp.addColorStop(0,css([Math.round(c[0]*0.93),Math.round(c[1]*0.93),Math.round(c[2]*0.93)]));gp.addColorStop(0.4,css(c));gp.addColorStop(1,css([Math.round(c[0]+(E.WHITE[0]-c[0])*0.14),Math.round(c[1]+(E.WHITE[1]-c[1])*0.14),Math.round(c[2]+(E.WHITE[2]-c[2])*0.14)]))}ctx.fillStyle=gp}
          for(i=0;i<pp.length;i+=2){var px=cx+R*(m[0]*pp[i]+m[1]*pp[i+1]),py=cy+R*(m[2]*pp[i]+m[3]*pp[i+1]);if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py)}
          ctx.closePath();ctx.fill()}}
        if(!live&&ph!==1&&g.pet&&g.pet[2]*R>4){var pt=g.pet,PO=[-0.36,0.04,0.4],pu,pk2;
          ctx.save();ctx.globalCompositeOperation='destination-out';ctx.lineCap='butt';ctx.lineWidth=Math.max(0.7,pt[2]*R*0.09);ctx.globalAlpha=0.12;ctx.beginPath();
          for(j=0;j<M.length;j++){m=M[j];for(pk2=0;pk2<3;pk2++)for(pu=8;pu<=27;pu++){var uu=pu/28,hh=pt[2]*Math.sqrt(uu)*Math.pow(1-uu,1.1)/0.37*PO[pk2]+pt[5],qq=pt[0]+pt[1]*uu,sx1=qq*pt[3]-hh*pt[4],sy1=qq*pt[4]+hh*pt[3],ex=cx+R*(m[0]*sx1+m[1]*sy1),ey=cy+R*(m[2]*sx1+m[3]*sy1);if(pu===8)ctx.moveTo(ex,ey);else ctx.lineTo(ex,ey)}}
          ctx.stroke();
          // and ridges of deeper glaze between the furrows
          ctx.globalCompositeOperation='source-atop';ctx.strokeStyle=deep;ctx.globalAlpha=0.3;ctx.lineWidth=Math.max(0.6,pt[2]*R*0.06);ctx.beginPath();
          for(j=0;j<M.length;j++){m=M[j];for(pk2=0;pk2<2;pk2++)for(pu=6;pu<=26;pu++){var uv=pu/28,hv=pt[2]*Math.sqrt(uv)*Math.pow(1-uv,1.1)/0.37*(pk2?0.22:-0.17)+pt[5],qv=pt[0]+pt[1]*uv,sx2=qv*pt[3]-hv*pt[4],sy2=qv*pt[4]+hv*pt[3],ex2=cx+R*(m[0]*sx2+m[1]*sy2),ey2=cy+R*(m[2]*sx2+m[3]*sy2);if(pu===6)ctx.moveTo(ex2,ey2);else ctx.lineTo(ex2,ey2)}}
          ctx.stroke();ctx.restore()}}
      if(g.xs){
        var xs=g.xs,ys=g.ys,ws=g.ws,ps=g.ps,n=xs.length,i9=0;
        if(s.b){var l9=0;while(i9<n-2&&l9<0.3*ws[0]){i9++;l9+=hyp(xs[i9]-xs[i9-1],ys[i9]-ys[i9-1])}}   // the second half of a cut stroke: no dark end across the join
        for(pass=ph===2?3:live&&ph===1?1:0;pass<(live&&ph===1?2:3);pass++){   // a finger is down: one pass, the wet edge gives the dark line
          var B={},keys=[],q,key,pk,run,w;
          for(j=0;j<M.length;j++){m=M[j];pk='';run=null;
            for(i=pass?from:i9;i<n-1;i++){
              w=(ws[i]+ws[i+1])/2;if(pass&&!(live&&ph===1))w-=2*Math.min(w*0.1,0.013);
              if(pass===2){w*=0.46;if(w<0.012||s.k===0){pk='';continue}}
              q=live?Math.round(w*R):R<300?Math.floor(w*R*4)/4:Math.round(w*R*2)/2;if(q<0.6)q=0.6;   // a small plate counts its widths finer, so it agrees with a large one
              k=ps?step(ps[i]):pass?Math.min(5,Math.floor(6*i/n)):0;key=k+'_'+q;
              if(key!==pk){if(!B[key]){B[key]=[];keys.push([k,q,key])}
                run=[cx+R*(m[0]*xs[i]+m[1]*ys[i]),cy+R*(m[2]*xs[i]+m[3]*ys[i])];B[key].push(run);pk=key}
              run.push(cx+R*(m[0]*xs[i+1]+m[1]*ys[i+1]),cy+R*(m[2]*xs[i+1]+m[3]*ys[i+1]));
            }}
          if(!ps)keys.sort(function(a,b){return a[0]-b[0]});
          for(k=0;k<keys.length;k++){var runs=B[keys[k][2]];ctx.strokeStyle=ps?fu(keys[k][0],!pass,pass===2?0.06:0):pass===2?tone(c,keys[k][0],0.06):pass?tone(c,keys[k][0]):rim;ctx.lineWidth=keys[k][1];ctx.beginPath();
            for(i=0;i<runs.length;i++){run=runs[i];ctx.moveTo(run[0],run[1]);for(j=2;j<run.length;j+=2)ctx.lineTo(run[j],run[j+1])}
            ctx.stroke()}
        }
        if(s.k!==0&&ph!==1){
          // toward its tail the brush runs dry: the hairs part and the plate shows through in fine streaks
          var i0=Math.floor(n*0.68),wm=0,sg,sa,sb,OFF=[-0.3,-0.08,0.17,0.34];
          for(i=0;i<n;i++)if(ws[i]>wm)wm=ws[i];
          if(n-i0>3&&wm>0.021&&wm*R>3){
            // the bristles leave fine ridges of deeper glaze the whole length of the stroke, and furrows between them
            var RID=[-0.25,0.13,0.31],ra2=Math.floor(n*0.05),rb2=live?n-1:Math.floor(n*0.9),hop=live?Math.max(1,Math.round(n/60)):1;
            ctx.save();ctx.globalCompositeOperation='source-atop';ctx.lineCap='butt';var rlw=wm*R*0.05;ctx.lineWidth=Math.max(0.6,rlw);ctx.strokeStyle=deep;ctx.globalAlpha=0.34*Math.min(1,rlw/0.6);ctx.beginPath();
            for(j=0;j<M.length;j++){m=M[j];for(k=0;k<(live?2:3);k++){
              for(i=ra2;i<=rb2;i+=hop){var r1=i<n-1?i+1:i,r2=i>0?i-1:i,ux=xs[r1]-xs[r2],uy=ys[r1]-ys[r2],ul=Math.sqrt(ux*ux+uy*uy)||1,
                RX0=xs[i]-uy/ul*RID[k]*ws[i],RY0=ys[i]+ux/ul*RID[k]*ws[i],rqx=cx+R*(m[0]*RX0+m[1]*RY0),rqy=cy+R*(m[2]*RX0+m[3]*RY0);
                if(i===ra2)ctx.moveTo(rqx,rqy);else ctx.lineTo(rqx,rqy)}}}
            ctx.stroke();ctx.restore();
            var flw=wm*R*0.065,fk=Math.min(1,flw/0.7);ctx.save();ctx.globalCompositeOperation='destination-out';ctx.lineCap='butt';ctx.lineWidth=Math.max(0.7,flw);
            for(sg=-1;sg<(live?0:3);sg++){if(sg<0){sa=Math.floor(n*0.07);sb=live?n-1:i0}else{sa=i0+Math.floor((n-1-i0)*sg/3);sb=sg===2?n-1:i0+Math.floor((n-1-i0)*(sg+1)/3)}
              ctx.globalAlpha=fk*(sg<0?0.1:0.09+0.13*sg);ctx.beginPath();
              for(j=0;j<M.length;j++){m=M[j];for(k=0;k<4;k++){if(sg<=0&&k%2||live&&k)continue;
                for(i=sa;i<=sb;i+=hop){var i1=i<n-1?i+1:i,i2=i>0?i-1:i,tx=xs[i1]-xs[i2],ty=ys[i1]-ys[i2],tl=Math.sqrt(tx*tx+ty*ty)||1,
                  X0=xs[i]-ty/tl*OFF[k]*ws[i],Y0=ys[i]+tx/tl*OFF[k]*ws[i],qx=cx+R*(m[0]*X0+m[1]*Y0),qy=cy+R*(m[2]*X0+m[3]*Y0);
                  if(i===sa)ctx.moveTo(qx,qy);else ctx.lineTo(qx,qy)}}}
              ctx.stroke()}
            ctx.restore();
          }
        }
      }
      return {g:g,M:M};
    };
    // WET PAINT. A brush never leaves a cut edge: the colour runs a hair's breadth into the glaze, unevenly, gathers
    // darker just inside its edge as it dries, and a faint stain creeps out past it. Worked out on small copies of the
    // stroke, always the same size against the plate, so a thumbnail, the bench and the kept picture have the same edge.
    // The unevenness belongs to the plate, not to the stroke, so no two petals of a ring end alike.
    // THE LAW OF THIS PART: the stroke's own paint is never wiped and laid again, no canvas is ever drawn onto itself, and
    // every layer here is the stroke's own colour. Whatever a phone does wrong with a layer, the colour of the pot stays.
    var WT=null;
    function wetKit(){
      var N=360,g=E.mk(N,N),x=g.getContext('2d'),i,a=7;function rn(){a=(a*16807)%2147483647;return a/2147483647}
      for(i=0;i<1500;i++){var qr=2.2+rn()*rn()*9;x.globalAlpha=0.22+0.3*rn();x.beginPath();x.arc(rn()*N,rn()*N,qr,0,7);x.fill()}
      WT={N:N,M:240,L:90,grain:g,a:E.mk(N,N),b:E.mk(240,240),c:E.mk(90,90),e:E.mk(90,90)};
    }
    function wipe(x,w){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.imageSmoothingEnabled=true;try{x.imageSmoothingQuality='high'}catch(e){}x.clearRect(0,0,w,w)}
    E.wet=function(cv,fine){
      if(!WT)wetKit();var n=cv.width,N=WT.N,M=WT.M,L=WT.L,x=cv.getContext('2d'),a=WT.a.getContext('2d'),b=WT.b.getContext('2d'),c=WT.c.getContext('2d'),e=WT.e.getContext('2d');
      // c: the stroke, small and soft; e: the same drawn in to its solid middle
      wipe(c,L);c.drawImage(cv,0,0,L,L);
      x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=true;
      if(!fine){
        wipe(e,L);e.drawImage(WT.c,0,0);e.globalCompositeOperation='destination-in';e.drawImage(WT.c,0,0);e.drawImage(WT.c,0,0);
        // the edge is uneven: small bites out of the rim of the stroke alone, never out of its middle
        wipe(a,N);a.drawImage(WT.grain,0,0);a.globalCompositeOperation='destination-out';a.drawImage(WT.e,0,0,N,N);a.drawImage(WT.e,0,0,N,N);
        x.globalCompositeOperation='destination-out';x.globalAlpha=0.5;x.drawImage(WT.a,0,0,n,n);
        // where it dries it leaves a darker line just inside the edge: its own colour over itself
        wipe(a,N);a.drawImage(cv,0,0,N,N);a.globalCompositeOperation='destination-out';a.drawImage(WT.e,0,0,N,N);a.drawImage(WT.e,0,0,N,N);
        x.globalCompositeOperation='multiply';x.globalAlpha=0.5;x.drawImage(WT.a,0,0,n,n);
        // and a soft uneven run of the same colour under it
        wipe(b,M);b.drawImage(cv,0,0,M,M);b.globalCompositeOperation='destination-out';b.globalAlpha=0.5;b.drawImage(WT.grain,0,0,M,M);
        x.globalCompositeOperation='destination-over';x.globalAlpha=0.6;x.drawImage(WT.b,0,0,n,n);
      }
      x.globalCompositeOperation='destination-over';x.globalAlpha=0.18;x.drawImage(WT.c,0,0,n,n);
      x.restore();
    };
    // where the repeats of one stroke lie over each other, each keeps its own edge: the later one covers the earlier one's
    // line, throws a narrow shade on it and has a darker line of its own. Worked out on a clear layer, kept inside the paint.
    var EC=null;
    E.edges=function(ctx,s,o,R,cx,cy,c){
      var g=o.g,M=o.M,out=[],i,j,m,q,pts,al=1,n=ctx.canvas.width;
      if(M.length<2||s.k===0)return;
      if(g.poly)pts=g.poly;
      else if(g.xs){
        // a band that runs round the hub stays one band, a long scribble stays one line: only pulls have a shape to keep
        var xs=g.xs,ys=g.ys,ws=g.ws,N=xs.length,L=0,lo=9,hi=0,pl=[],pr=[];
        for(i=0;i<N;i++){q=hyp(xs[i],ys[i]);if(q<lo)lo=q;if(q>hi)hi=q;if(i)L+=hyp(xs[i]-xs[i-1],ys[i]-ys[i-1])}
        al=Math.max(0,Math.min(1,((hi-lo)/(L||1)-0.3)/0.2))*Math.max(0,Math.min(1,(2-L)/0.6));if(al<=0)return;
        for(i=0;i<N;i++){var a=i>0?i-1:0,b=i<N-1?i+1:i,ux=xs[b]-xs[a],uy=ys[b]-ys[a],ul=hyp(ux,uy)||1,h=ws[i]/2;pl.push(xs[i]-uy/ul*h,ys[i]+ux/ul*h);pr.push(xs[i]+uy/ul*h,ys[i]-ux/ul*h)}
        pts=pl;for(i=N-1;i>=0;i--)pts.push(pr[i*2],pr[i*2+1]);
      }
      if(pts)for(j=0;j<M.length;j++){m=M[j];q=[];for(i=0;i<pts.length;i+=2)q.push(cx+R*(m[0]*pts[i]+m[1]*pts[i+1]),cy+R*(m[2]*pts[i]+m[3]*pts[i+1]));out.push(q)}
      if(!out.length)return;
      if(!EC||EC.width!==n)EC=E.mk(n,n);
      var x=EC.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,n,n);x.lineJoin='round';
      if(s.d!=null)c=[96,72,84];
      x.strokeStyle=x.fillStyle=css([Math.round(c[0]*0.52),Math.round(c[1]*0.52),Math.round(c[2]*0.56)]);
      for(j=0;j<out.length;j++){q=out[j];x.beginPath();
        for(i=0;i<q.length;i+=2){if(i)x.lineTo(q[i],q[i+1]);else x.moveTo(q[i],q[i+1])}x.closePath();
        x.globalAlpha=0.14;x.lineWidth=0.055*R;x.stroke();x.lineWidth=0.028*R;x.stroke();
        x.globalAlpha=1;x.globalCompositeOperation='destination-out';x.fill();x.globalCompositeOperation='source-over';
        x.globalAlpha=0.5;x.lineWidth=Math.max(0.8,0.012*R);x.stroke()}
      ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=al;ctx.drawImage(EC,0,0);ctx.restore();
    };
    // a stroke as wet paint on its own clear layer: its shape, its edge, then the marks of the hairs
    E.paint=function(ctx,s,R,cx,cy,c,live){
      E.lay(ctx,s,R,cx,cy,c,live,1);
      E.wet(ctx.canvas,s.k===0);
      var o=E.lay(ctx,s,R,cx,cy,c,live,2);if(!live)E.edges(ctx,s,o,R,cx,cy,c);return o;
    };
    // one coat of a stroke onto the plate: colour laid once, so nothing beads,
    // and a second coat over a first one deepens. o = {R,cx,cy,scr,pool,fired}
    E.RAWA=0.96;E.RAWG=0.06;E.FIREA=0.97;
    E.coat=function(bx,s,o){
      var fired=o.fired||s.f,sc=o.scr,sx=sc.getContext('2d'),w=sc.width,h=sc.height,rgb=fired?s.c:E.raw(s.c),col=css(rgb);
      sx.setTransform(1,0,0,1,0,0);sx.globalAlpha=1;sx.globalCompositeOperation='source-over';sx.clearRect(0,0,w,h);
      var r=E.paint(sx,s,o.R,o.cx,o.cy,rgb);
      sx.globalCompositeOperation='destination-in';sx.fillStyle='#000';sx.beginPath();sx.arc(o.cx,o.cy,o.R,0,Math.PI*2);sx.fill();
      sx.globalCompositeOperation='source-over';
      bx.save();bx.setTransform(1,0,0,1,0,0);bx.globalCompositeOperation='source-over';
      bx.globalAlpha=fired?E.FIREA:E.RAWA;bx.drawImage(sc,0,0);
      var pl=r.g.pool;
      if(o.pool&&pl.length&&!s.b){
        // the paint pools a little darker where the brush came down
        var pc=o.pool,px=pc.getContext('2d'),c,m;
        px.setTransform(1,0,0,1,0,0);px.globalAlpha=1;px.globalCompositeOperation='source-over';px.clearRect(0,0,w,h);
        for(c=0;c<r.M.length;c++){m=r.M[c];
          var qx=o.cx+o.R*(m[0]*pl[0]+m[1]*pl[1]),qy=o.cy+o.R*(m[2]*pl[0]+m[3]*pl[1]),qr=Math.max(1,pl[2]*o.R);
          var gr=px.createRadialGradient(qx,qy,0,qx,qy,qr);gr.addColorStop(0,col);gr.addColorStop(1,col.replace('rgb','rgba').replace(')',',0)'));
          px.fillStyle=gr;px.fillRect(qx-qr,qy-qr,qr*2,qr*2)}
        px.globalCompositeOperation='destination-in';px.drawImage(sc,0,0);px.globalCompositeOperation='source-over';
        bx.globalAlpha=0.32;bx.drawImage(pc,0,0);
      }
      bx.restore();
    };
    // THE PAINT IS IN THE GLAZE. What the window does to a painted plate, for a plate of n px: the well's wall
    // nearer the window falls a little into shade and the far wall catches it, two panes and a long soft band lie
    // on the glaze, the raised lip takes a line of light. Kept apart from the paint, so it stays put while the wheel turns.
    E._lc={};
    E.over=function(n){
      var c=E.mk(n,n),x=c.getContext('2d'),h=n/2,g,i;
      for(i=0;i<2;i++){var r0=h*(0.585+0.03*i),r1=h*(0.965-0.03*i);
        g=x.createLinearGradient(h-h*0.7,h-h*0.7,h+h*0.7,h+h*0.7);g.addColorStop(0,'rgba(20,50,62,0.26)');g.addColorStop(0.42,'rgba(20,50,62,0)');g.addColorStop(0.58,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,0.3)');
        x.fillStyle=g;x.beginPath();x.arc(h,h,r1,0,Math.PI*2,false);x.arc(h,h,r0,0,Math.PI*2,true);x.fill()}
      g=x.createLinearGradient(0,0,n,n*0.8);g.addColorStop(0.2,'rgba(255,255,255,0)');g.addColorStop(0.31,'rgba(255,255,255,0.26)');g.addColorStop(0.4,'rgba(255,255,255,0.05)');g.addColorStop(0.47,'rgba(255,255,255,0.15)');g.addColorStop(0.58,'rgba(255,255,255,0)');
      x.fillStyle=g;x.beginPath();x.arc(h,h,h*0.57,0,Math.PI*2);x.fill();
      x.save();x.translate(h-h*0.3,h-h*0.34);x.rotate(-0.5);x.fillStyle='rgba(255,255,255,0.5)';
      x.fillRect(-h*0.1,-h*0.07,h*0.09,h*0.14);x.fillRect(h*0.01,-h*0.07,h*0.09,h*0.14);x.restore();
      x.lineCap='round';x.lineWidth=Math.max(1,h*0.016);x.strokeStyle='rgba(255,255,255,0.55)';x.beginPath();x.arc(h,h,h*0.955,Math.PI*1.08,Math.PI*1.42);x.stroke();
      x.lineWidth=Math.max(1,h*0.012);x.strokeStyle='rgba(255,255,255,0.4)';x.beginPath();x.arc(h,h,h*0.6,Math.PI*0.1,Math.PI*0.42);x.stroke();
      return c;
    };
    // lay the light over paint already on a plate: pl is the paint (any size), drawn at x,y with radius R in the
    // caller's own units, turned by rot. Its upper left edges catch the window, its lower right edges fall in
    // shade, and the glaze's sheen lies across it (g: 1 fired and glossy, less for raw glaze). o.live: the stroke in hand.
    // Both edges are the paint's own colour laid over itself, brighter and deeper: nothing here is filled with white.
    E.light=function(ctx,pl,x,y,R,rot,g,o){
      var n=(o&&o.n)||pl.width,L=E._lc[n],h=n/2,d,ax,bx,k,al=(o&&o.al)||1;
      if(!L){L=E._lc[n]={a:E.mk(n,n),b:E.mk(n,n),o:E.over(n)}}
      ax=L.a.getContext('2d');bx=L.b.getContext('2d');d=Math.max(0.9,1.25*n/Math.max(8,(o&&o.px)||n));
      ax.setTransform(1,0,0,1,0,0);ax.globalCompositeOperation='source-over';ax.globalAlpha=1;ax.clearRect(0,0,n,n);
      ax.translate(h,h);if(rot)ax.rotate(rot);ax.drawImage(pl,-h,-h,n,n);
      if(o&&o.live){ax.globalAlpha=o.la||1;ax.drawImage(o.live,-h,-h,n,n);ax.globalAlpha=1}
      ax.setTransform(1,0,0,1,0,0);
      ctx.save();
      for(k=0;k<2;k++){
        bx.setTransform(1,0,0,1,0,0);bx.globalCompositeOperation='source-over';bx.globalAlpha=1;bx.clearRect(0,0,n,n);bx.drawImage(L.a,0,0);
        bx.globalCompositeOperation='destination-out';var q=k?-d:d;bx.drawImage(L.a,q,q);bx.drawImage(L.a,q,q);bx.drawImage(L.a,q,q);
        ctx.globalCompositeOperation=k?'multiply':'screen';
        ctx.globalAlpha=al*(k?0.34+0.16*g:0.5+0.3*g);ctx.drawImage(L.b,x-R,y-R,R*2,R*2);
      }
      ctx.globalCompositeOperation='source-over';
      // the window's sheen is thin on wet paint and full only on a fired plate
      ax.globalCompositeOperation='source-in';ax.drawImage(L.o,0,0);
      ctx.globalAlpha=al*(0.05+0.45*g);ctx.drawImage(L.a,x-R,y-R,R*2,R*2);
      ctx.restore();
    };
    // A few plates of the workshop's own, painted by this same brush as a still hand, a pulled petal and a dab
    // would paint them: what stands on the wheel before the first touch.
    E.demo=function(v){
      var L=[],clock=0,OM=0.589,P=E.POTS;
      function go(k,z,c,n,dur,fn,spin,md){var s={k:k,z:z,c:P[c],n:n,m:md||'mandala',p:[],f:1},st=Math.max(1,Math.round(dur*40)),i;
        for(i=0;i<=st;i++){var t=i/st*dur,a=spin?(clock+t)*OM:0,q=fn(i/st),cs=Math.cos(-a),sn=Math.sin(-a);E.add(s,q[0]*cs-q[1]*sn,q[0]*sn+q[1]*cs,t*1000,a)}
        clock+=dur+0.5;L.push(s)}
      // a still hand on the turning wheel, a pull out from the hub (bent a little, or set between the petals), a dab
      function ring(k,z,c,r){go(k,z,c,1,10.9,function(){return [r,0]},true)}
      function pull(k,z,c,n,r0,r1,bend,dur,ang){var ca=Math.cos(ang||0),sa=Math.sin(ang||0);go(k,z,c,n,dur||0.55,function(u){var r=r0+(r1-r0)*u,b=bend*Math.sin(u*Math.PI);return [r*ca-b*sa,r*sa+b*ca]},false,bend?'radial':'mandala')}
      function dab(z,c,n,r,ang){go(3,z,c,n,0.1,function(){return [r*Math.cos(ang||0),r*Math.sin(ang||0)]})}
      var h8=Math.PI/8;
      v=((v%4)+4)%4;
      if(v===0){dab(6,3,8,0.001);pull(2,5,0,8,0.11,0.43,0);ring(0,3,2,0.5);pull(1,3,1,8,0.55,0.8,0.13,1,h8);ring(1,1,0,0.885);dab(1,3,8,0.955,h8);pull(2,2,2,8,0.6,0.76,0,0.3)}
      else if(v===1){dab(5,1,12,0.001);ring(0,4,0,0.2);pull(2,4,1,12,0.24,0.56,0);pull(2,1,3,12,0.3,0.44,0,0.3);ring(1,2,2,0.66);dab(2,4,12,0.78,Math.PI/12);ring(0,5,0,0.9)}
      else if(v===2){dab(6,3,4,0.001);pull(2,7,0,4,0.14,0.6,0);pull(2,4,1,4,0.16,0.5,0,0.5,Math.PI/4);ring(0,4,2,0.68);pull(1,2,0,8,0.73,0.9,0.1,1,h8);dab(2,3,8,0.81,0);ring(1,0,0,0.955)}
      else{dab(5,4,8,0.001);ring(1,2,3,0.22);pull(2,6,2,8,0.28,0.64,0);pull(2,2,1,8,0.3,0.56,0,0.4,h8);ring(0,4,4,0.72);dab(2,1,8,0.83,h8);ring(1,1,2,0.93)}
      return L;
    };
    // the whole list onto a clear plate
    E.relay=function(bx,list,o){
      bx.save();bx.setTransform(1,0,0,1,0,0);bx.clearRect(0,0,o.scr.width,o.scr.height);bx.restore();
      for(var i=0;i<list.length;i++)E.coat(bx,list[i],o);
    };
    return E;
  })();
  window._BWEngine=E;

  /* ── THE BENCH ───────────────────────────────────────────────────────
   * One baked picture of the painter's bench (tools/bloomwheel/bench.py),
   * 480 by 1000 design px upright, 1300 by 540 sideways. The
   * controls are the things on it: five pots, the jar of brushes, the wheel's
   * rim, the wooden tags, the sponge bowl, the kiln. TOOLS opens a tray with
   * everything else. The numbers below are the bake's own.                 */
  var ART='/assets/games/bloomwheel/';
  var PIC={bench:'bench-up-a7',bare:'wall-bare-a7',brush:'brushes-a2',newb:'board-new-a7',benchS:'bench-side-b8',newbS:'board-new-side-b8',wall:'wall-up-c2',wallS:'wall-side-c2',words:'rail-words-c2',peel:'peel-a3'};
  // upright: a frame of 480 by 1000 held to the foot of the screen, so the plate, the pots and the tags never leave it; a
  // taller screen shows more wall. The plate is nearly as wide as the screen, the pots lie under its rim
  var DU={side:false,fw:480,fh:1000,cx:240,cy:506,sw:412,sh:745,foot:974,wx:240,pcx:240,pcy:608.9,pr:198,wcy:622.6,wr:221.8,potY:874.2,potR:33,potX:[75.1,152.7,240,327.3,404.9],potYs:[816.6,859.4,874.2,859.4,816.6],
    jar:[22,292,92,164],tools:[39,920,100,54],undo:[155,925,94,50],clear:[272,914,174,60],keep:[262,190,196,216],keep2:null,sign:[126,30,100,300,95],
    wallY:376,nb:[272,250,162,92],kiln:[344,372],mouth:[342.6,368.4],hand:[214,1180],handK:[268,1200],toast:[240,88],sun:[88.2,222.4,33.9],rail:[146,237,45,22],railBox:[122,208,146,66]};
  // sideways (tools/bloomwheel/bench.py, MODE=side): 1300 by 540 with the 915 by 412 screen in its middle. The plate stands
  // as high as the screen; the pots are an arc at its left (potYs), the wall, the rail and the kiln at its right, with the
  // three tags in one row under them. Its wheel runs under the pots and off the screen's foot
  var DS={side:true,fw:1300,fh:540,cx:675,cy:240,sw:915,sh:412,wx:596.8,pcx:595.5,pcy:239,pr:195,wcy:258.6,wr:219.4,potY:261.8,potR:32,potX:[364.4,339,334.8,352,389.3],potYs:[116.1,186.8,261.8,334.9,400.1],brushA:[160,148,176,205,208],
    jar:[218,266,86,160],tools:[782,385,106,57],undo:[899,385,101,57],clear:[1010,385,104,57],keep:[966,90,196,244],keep2:null,
    wallY:0,nb:[968,166,150,80],kiln:[1006,288],mouth:[1005.6,284.6],hand:[515,640],handK:[808,640],toast:[898,190],sun:[269.1,207.1,40.6],rail:[864,143,42,20],railBox:[836,110,134,66]};
  // the wall above the bench, where the kept plates stand (tools/bloomwheel/wall.py): the same two frames, seen straight on.
  // px, py and pr are where its twelve white plates stand; lip is the top of each rail's front lip
  var VU={fw:480,fh:1000,sw:412,sh:860,cx:240,cy:526,px:[101.2,240,378.8],py:[209.4,391.4,573.3,755.3],pr:56.6,lip:[257.8,441.4,624.9,808.4],stack:0};
  var VS={fw:1040,fh:540,sw:910,sh:420,cx:520,cy:270,px:[120.5,239.8,359.1,478.4,597.7,717],py:[179.5,385.8],pr:52.6,lip:[225.6,433.7],stack:799};
  var D=DU,SHELF_KEY='lw_bloomwheel_shelf_v1';
  var KINDNAMES=['Liner brush','Round brush','Petal brush','Dot brush'];
  var MODENAMES={freehand:'FREEHAND',mandala:'MANDALA',radial:'RADIAL',kaleidoscope:'KALEIDOSCOPE',horizontal:'MIRROR',quad:'QUAD'};

  function GBW(a){
    var root,bgC,bgX,canvas,ctx,panel,W=0,H=0,dpr=1,sc=1,vs=1,S=0,pcx=0,pcy=0,plateR=1;
    var LS=0,bufC,bufX,liveC,liveX,scrC,poolC,prevC,prevX,wetC,wetX,tmpC,tmpX,rawC,rawX,viewC,thScr,prevOK=false,wetT=0,bgDirty=true;
    var shelf=[],thumbs={},plateId=0,pending=false,fire=null,flown=false,fly=null,view=null,big=-1,viewDirty=false,viewHits=[],railEl=null,brushEl=null,dipC={},viewT0=0,bigT0=0,bigPl=null,shut=null,arriving=null,dLift=0,dGoal=0,fresh=null,poke=null;
    var symmetry=8,bpm=90,spinOn=true,musicOn=false;
    var rotAngle=0,brushIdx=3,kind=1,pot=0,driftPot=0;
    var drawing=false,strokes=0,startT=Date.now(),colorPh=0;
    var list=[],cur=null,curT0=0,handX=0,handY=0,liveDirty=false,liveOwed=false,liveFrom=0,liveT=0,liveGap=150,trash=null;
    var grab=false,grabR0=0,grabLast=0,grabLastT=0,grabT0=0,grabSum=0,grabVel=0,wv=0,offX=0,offY=0,lastTouch=0;
    var toast='',toastT=0;
    var beatCount=0,aCtx=null,mGain=null,nextBT=0,beatInt=60/bpm,schTimer=null;

    // A first visit: no rules card dismissed and no bloom ever kept. Only then
    // do the ghost petals, the dot and the two spoken hints appear.
    var newHere=false;
    try{newHere=!localStorage.getItem('sws_dir_bloomwheel')&&!(_gr&&_gr().bloomwheel);}catch(e){}
    var ink=0,ready=false,kept=false;
    // before the first touch the wheel carries one of the workshop's own plates, fired, and a tile invites the hand
    var demoOn=true,demoT=0,demoC=null,demoV=0;
    try{demoV=(new Date().getDate()+(_gr&&_gr().bloomwheel?(_gr().bloomwheel.p||0):0))%4}catch(e){}

    if(!document.getElementById('bw-style')){
      var st=document.createElement('style');st.id='bw-style';
      st.textContent='html.bw-on{--shell-bg:#22394a;--shell-panel:#2C4A5A;--shell-line:#44687a;--shell-ink:#F5F1E6;--shell-muted:#c3d0d2;--shell-leaf:#F5F1E6}'
        +'html.bw-on .shell-hdr{background:#22394a}html.bw-on .shell-toast{bottom:auto;top:66px;left:auto;right:10px;transform:none}html.bw-on body{background:#22394a}html.bw-on.shell-locked #fg-ag{padding:0}'
        // sideways the shell keeps a side column for the card tables' buttons: this bench takes the whole width
        +'html.bw-on.shell-locked-fill #fg-ag{display:flex!important;flex-direction:column}html.bw-on.shell-locked-fill #fg-ag>#BWroot{flex:1 1 auto}'
        +'#BWroot{position:relative;width:100%;height:100%;min-height:280px;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;background:#93806a}'
        +'#BWroot canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block}'
        +'#BWroot .bwtray{position:absolute;left:0;right:0;bottom:0;max-height:100%;overflow:auto;box-sizing:border-box;padding:12px 8px 4px;background:repeating-linear-gradient(91deg,rgba(74,42,18,0.13) 0,rgba(74,42,18,0.13) 2px,rgba(255,226,180,0.05) 2px,rgba(255,226,180,0.05) 5px,rgba(74,42,18,0) 5px,rgba(74,42,18,0) 13px),linear-gradient(#8E6038,#A87648 14px,#9C6B40);border-top:6px solid #C08A58;box-shadow:0 -1px 0 #E0B07A,0 -8px 14px rgba(10,20,28,0.45),inset 0 7px 9px rgba(40,20,6,0.5);font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}'
        +'#BWroot .bwtray .bwr{display:flex;gap:8px;justify-content:center;margin:0 auto 8px;max-width:440px}#BWroot .bwtray #BWrp{flex-grow:1.9}#BWroot .bwtray #BWrs{flex-grow:1.25}#BWroot .bwtray #BWmir{flex-grow:1.6}'
        +'#BWroot.bwside #BWtools{left:auto;top:0;width:50%;padding:8px 6px 0;border-top:0;border-left:6px solid #9A6B41;box-shadow:-1px 0 0 #C08A58,-8px 0 14px rgba(10,20,28,0.45)}#BWroot.bwside #BWtools{padding-top:58px;z-index:50}#BWroot.bwside #BWtools .bwr{margin-bottom:8px}#BWroot.bwside #BWtools .bwr:last-child{margin-bottom:2px}'
        +'#BWroot .bwtray .bwt{flex:1 1 0;min-width:48px;min-height:48px;margin:0;padding:0 3px;background:linear-gradient(#FFFDF6,#EDE5D0);border:0;border-radius:5px;box-shadow:inset 0 0 0 3px #FBF8EE,inset 0 0 0 4.5px rgba(29,70,166,0.55),inset 0 -4px 0 rgba(120,96,52,0.16),0 2px 0 rgba(6,14,20,0.55);color:#1D46A6;font:700 0.7rem/1.2 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;letter-spacing:0;white-space:pre-line;cursor:pointer;-webkit-tap-highlight-color:transparent}#BWroot .bwtray .bwt img{display:block;margin:0 auto;max-width:90%;height:auto;pointer-events:none}'
        +'#BWroot .bwtray .bwt.on{background:linear-gradient(#2C5AC4,#173B90);color:#FBF8EE;box-shadow:inset 0 0 0 3px #2450B4,inset 0 0 0 4.5px rgba(251,248,238,0.6),inset 0 -4px 0 rgba(4,14,50,0.3),0 2px 0 rgba(6,14,20,0.55)}'
        +'#BWroot .bwtray .bwi{min-height:64px;padding:42px 2px 4px;background-repeat:no-repeat;background-position:center 3px,0 0;background-size:40px 40px,auto}'
        +'#BWroot .bwtray .bwi.on{color:#1D46A6;background-repeat:no-repeat;background-position:center 3px,0 0;background-size:40px 40px,auto;box-shadow:inset 0 0 0 4px #E0A52C,inset 0 0 0 5.5px rgba(120,80,10,0.55),inset 0 -4px 0 rgba(120,96,52,0.16),0 2px 0 rgba(6,14,20,0.55)}'
        +'#BWroot #BWrail{background:none;border:0;box-shadow:none;overflow:visible;padding:0 8px 9px}#BWroot #BWrail .bwr.one{max-width:284px}#BWroot.bwside #BWrail{padding-bottom:0}#BWroot.bwside #BWrail{left:auto;top:0;display:flex;flex-direction:column;justify-content:center;padding:44px 12px 0}#BWroot.bwside #BWrail .bwr{flex-direction:column;margin:0 0 8px}'
        +'#BWroot .bwtray .bww{flex:1 1 0;height:56px;min-height:56px;border-radius:3px;padding:3px 3px 5px;background-clip:border-box,content-box,border-box;background-repeat:no-repeat;background-size:auto,220.3px 295.3px,auto;box-shadow:inset 2px 2px 0 rgba(255,255,255,0.85),inset -2px -3px 0 rgba(120,96,52,0.17),4px 6px 8px rgba(18,46,58,0.6);transform:rotate(-1.3deg)}#BWroot .bwtray .bww:nth-child(2){transform:rotate(1deg)}#BWroot .bwtray .bww1{background-size:auto,300px 402.1px,auto}#BWroot.bwside #BWrail .bww{flex:0 0 56px}'
        +'#BWroot .bwtray .bwp{flex:0 0 48px;position:relative;border-radius:50%;border:5px solid #F4EFE2;outline:0;box-shadow:inset 0 3px 5px rgba(0,0,0,0.38),0 2px 0 rgba(6,14,20,0.55)}'
        +'#BWroot .bwtray .bwp:after{content:"";position:absolute;left:20%;top:12%;width:38%;height:24%;border-radius:50%;background:rgba(255,255,255,0.34)}'
        +'#BWroot .bwtray .bwp.on{border-color:#E0A52C;box-shadow:inset 0 3px 5px rgba(0,0,0,0.38),0 0 0 2px #FBF8EE,0 2px 0 2px rgba(6,14,20,0.55)}'
        // the brushes: four big tiles, then the eight sizes, each showing its own mark
        +'#BWroot #BWbrushes .bwr{margin-bottom:9px}#BWroot #BWbrushes .bwt{padding:0;overflow:hidden;font-size:0}#BWroot #BWbrushes .bwt canvas{position:static;display:block;margin:0 auto;pointer-events:none}#BWroot #BWbrushes .bwb{padding-bottom:9px}#BWroot #BWbrushes .bwt.on{background:linear-gradient(#FFFDF6,#EDE5D0);box-shadow:inset 0 0 0 4px #E0A52C,inset 0 0 0 5.5px rgba(120,80,10,0.55),inset 0 -4px 0 rgba(120,96,52,0.16),0 2px 0 rgba(6,14,20,0.55)}'
        +'#BWroot.bwside #BWbrushes{left:auto;top:0;width:50%;padding:62px 6px 0;border-top:0;border-left:6px solid #9A6B41;box-shadow:-1px 0 0 #C08A58,-8px 0 14px rgba(10,20,28,0.45);z-index:50}'
        +'@media (max-height:400px){#BWroot.bwside #BWtools{padding-top:56px}#BWroot.bwside #BWtools .bwi{min-height:52px;padding:33px 2px 3px;background-size:31px 31px,auto}#BWroot.bwside #BWtools .bwt{line-height:1.1}}'
        +'@keyframes bwup{from{transform:translateY(60px);opacity:0}}@keyframes bwin{from{transform:translateX(60px);opacity:0}}#BWroot #BWbrushes{animation:bwup .15s ease-out}#BWroot.bwside #BWbrushes{animation-name:bwin}@media (prefers-reduced-motion:reduce){#BWroot #BWbrushes{animation:none}}'
        // the shell's bug key is an emoji some phones do not have: here it is a drawn ladybird
        +'html.bw-on body .shell-hdr #shell-feedback{font-size:0;background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 40 40%27%3E%3Cg stroke=%27%23F5F1E6%27 stroke-width=%272%27 stroke-linecap=%27round%27 fill=%27none%27%3E%3Cpath d=%27M16 11 13 7M24 11l3-4M10 19H6M10 26l-4 3M30 19h4M30 26l4 3%27/%3E%3C/g%3E%3Cpath d=%27M13 15a7 6 0 0 1 14 0z%27 fill=%27%23F5F1E6%27/%3E%3Cpath d=%27M10 23a10 8 0 0 1 9-7v17.5A10 10 0 0 1 10 23zM30 23a10 8 0 0 0-9-7v17.5A10 10 0 0 0 30 23z%27 fill=%27%23E8622A%27/%3E%3Cg fill=%27%2322394a%27%3E%3Ccircle cx=%2715%27 cy=%2722%27 r=%271.7%27/%3E%3Ccircle cx=%2725%27 cy=%2722%27 r=%271.7%27/%3E%3Ccircle cx=%2716%27 cy=%2728%27 r=%271.7%27/%3E%3Ccircle cx=%2724%27 cy=%2728%27 r=%271.7%27/%3E%3C/g%3E%3C/svg%3E");background-repeat:no-repeat;background-position:center;background-size:34px}'
        // lying down every pixel of height is the plate's: the header gives up its strip and its keys lie on the bench
        +'@media (orientation:landscape) and (min-aspect-ratio:6/5){html.bw-on body .shell-hdr,html.bw-on.shell-locked body .shell-hdr{position:absolute;left:0;right:0;top:0;background:none;border:0;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none;pointer-events:none;padding-top:2px;padding-bottom:0;z-index:60;align-items:flex-start}'
        +'html.bw-on body .shell-hdr>*{pointer-events:auto}html.bw-on body .shell-hdr .shell-title{visibility:hidden;pointer-events:none}'
        +'html.bw-on body .shell-hdr .shell-back{box-sizing:border-box;flex:0 0 48px;width:48px;height:48px;padding:0;font-size:0;border:0;border-radius:6px;background:#22394a url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 48 48%27%3E%3Cpath d=%27M35 24H14M22 14.5 12.5 24 22 33.5%27 fill=%27none%27 stroke=%27%23F5F1E6%27 stroke-width=%273.4%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E") center/48px no-repeat;box-shadow:0 2px 5px rgba(6,14,20,0.5)}html.bw-on body .shell-hdr .shell-back *{display:none}'
        +'html.bw-on body .shell-hdr .shell-howto{box-sizing:border-box;width:48px;height:48px;margin:0;border:0;border-radius:6px;background-color:#22394a;box-shadow:0 2px 5px rgba(6,14,20,0.5)}html.bw-on body .shell-hdr{gap:8px}'
        +'html.bw-on body .shell-hdr .shell-wallet{background:#22394a;border-radius:6px;padding:4px 8px;min-height:40px;box-sizing:border-box;box-shadow:0 2px 5px rgba(6,14,20,0.5)}}';
      document.head.appendChild(st);
    }
    document.documentElement.classList.add('bw-on');
    if(window._lwRegisterGameCleanup)window._lwRegisterGameCleanup(function(){document.documentElement.classList.remove('bw-on')});

    root=document.createElement('div');root.id='BWroot';a.appendChild(root);
    bgC=document.createElement('canvas');root.appendChild(bgC);bgX=bgC.getContext('2d');
    canvas=document.createElement('canvas');root.appendChild(canvas);ctx=canvas.getContext('2d');

    // each way round loads only its own pictures
    var img={},NOPIC={ok:false};
    function load(k){if(img[k])return;var o={ok:false,el:new Image()};o.el.onload=function(){o.ok=true;bgDirty=true;viewDirty=true};o.el.src=ART+PIC[k]+'.webp';img[k]=o}
    function bimg(){return img[D.side?'benchS':'bench']||NOPIC}
    function nimg(){return img[D.side?'newbS':'newb']||NOPIC}
    // THE BENCH'S OWN SOUNDS, made on the spot (the beat and its pad are apart and as they were)
    var sndOn=true,sCtx=null,sOut=null,brushG=null,humG=null,humO=null,noiseBuf=null,brushHit=0,brushAmt=0,rip=null,calm=false;
    try{calm=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){}
    function sInit(){
      if(sCtx)return true;
      try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;sCtx=new AC();window._bwSndCtx=sCtx;
        sOut=sCtx.createGain();sOut.gain.value=0.85;sOut.connect(sCtx.destination);
        var n=Math.floor(sCtx.sampleRate*1.5),i,d;noiseBuf=sCtx.createBuffer(1,n,sCtx.sampleRate);d=noiseBuf.getChannelData(0);for(i=0;i<n;i++)d[i]=Math.random()*2-1;
        // the brush on bisque is a soft hiss that follows the hand; the wheel hums when it is pushed
        var bn=sCtx.createBufferSource(),bp=sCtx.createBiquadFilter();bn.buffer=noiseBuf;bn.loop=true;bp.type='bandpass';bp.frequency.value=2600;bp.Q.value=0.7;
        brushG=sCtx.createGain();brushG.gain.value=0;bn.connect(bp);bp.connect(brushG);brushG.connect(sOut);bn.start();
        humO=sCtx.createOscillator();humO.type='triangle';humO.frequency.value=56;humG=sCtx.createGain();humG.gain.value=0;humO.connect(humG);humG.connect(sOut);humO.start();
      }catch(e){sCtx=null}
      return !!sCtx;
    }
    function tone(f,t,dur,v,type){var o=sCtx.createOscillator(),g=sCtx.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+0.006);g.gain.exponentialRampToValueAtTime(0.0005,t+dur);o.connect(g);g.connect(sOut);o.start(t);o.stop(t+dur+0.05)}
    function puff(t,dur,v,f,q,type){var s2=sCtx.createBufferSource(),fl=sCtx.createBiquadFilter(),g=sCtx.createGain();s2.buffer=noiseBuf;fl.type=type||'lowpass';fl.frequency.value=f;fl.Q.value=q||0.7;
      g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+dur*0.4);g.gain.exponentialRampToValueAtTime(0.0005,t+dur);s2.connect(fl);fl.connect(g);g.connect(sOut);s2.start(t,Math.random());s2.stop(t+dur+0.05)}
    var REEL=[['brush','The brush on the plate'],['clink','A pot, tapped'],['jar','Brushes in the jar'],['tag','A wooden tag'],['wipe','The sponge'],['rim','The rim, tapped'],['hum','The wheel, pushed'],['kiln','The kiln breathes'],['ring','A fired plate rings'],['set','A plate set on the rail']];
    function snd(n){
      if(!sndOn||!sInit())return;try{if(sCtx.state==='suspended')sCtx.resume()}catch(e){}
      var t=sCtx.currentTime+0.01;
      if(n==='clink'){tone(1480,t,0.22,0.16);tone(2210,t,0.14,0.08);tone(3350,t+0.004,0.08,0.04);puff(t+0.05,0.16,0.07,900,1.2,'bandpass')}
      else if(n==='jar'){tone(980,t,0.12,0.14,'triangle');tone(1310,t+0.05,0.12,0.11,'triangle')}
      else if(n==='tag'){tone(190,t,0.09,0.2,'triangle');puff(t,0.05,0.1,1800)}
      else if(n==='wipe'){puff(t,0.5,0.34,700,0.8,'bandpass')}
      else if(n==='rim'){tone(660,t,0.08,0.15,'triangle')}
      else if(n==='kiln'){puff(t,2.3,0.3,260,0.6);tone(74,t,2.1,0.12)}
      else if(n==='ring'){tone(1568,t,1.5,0.2);tone(2349,t,1.1,0.1);tone(3136,t,0.7,0.05);tone(4186,t,0.35,0.03)}
      else if(n==='set'){tone(240,t,0.12,0.18,'triangle');tone(1900,t,0.18,0.05)}
      else if(n==='brush'){puff(t,0.9,0.1,2600,0.7,'bandpass')}
      else if(n==='hum'){tone(56,t,1.2,0.14,'triangle')}
    }
    if(!window._bwVis2){window._bwVis2=function(){try{var c=window._bwSndCtx;if(!c)return;if(document.hidden&&c.state==='running')c.suspend();else if(!document.hidden&&c.state==='suspended')c.resume()}catch(e){}};document.addEventListener('visibilitychange',window._bwVis2)}
    // for the ear: every bench sound once, in order, each named as it plays
    window._BWReel=function(){
      sndOn=true;if(!sInit()){say('No sound on this phone');return false}
      panel.style.display='none';drawer();
      for(var i=0;i<=REEL.length;i++)(function(i){setTimeout(function(){if(_a!=='bloomwheel')return;if(i<REEL.length){say((i+1)+' of '+REEL.length+': '+REEL[i][1]);snd(REEL[i][0])}else say('That is every sound')},i*2600)})(i);
      return true;
    };
    window._BWSound=function(){sndOn=!sndOn;lab('BWsnd',sndOn?'SOUND ON':'SOUND OFF',!sndOn);if(!sndOn&&brushG){brushG.gain.value=0;humG.gain.value=0}};
    // for the eye: the time one frame takes, read off his own phone
    var ftOn=false,ftBuf=[],ftTxt='';
    window._BWFrameTime=function(){ftOn=!ftOn;ftBuf=[];ftTxt='';lab('BWft',ftOn?'FRAME TIME ON':'FRAME TIME',ftOn)};

    // THE RAIL: the last twelve kept plates, as stroke lists, in one key of its own
    try{var so=JSON.parse(localStorage.getItem(SHELF_KEY)||'null');
      if(so&&so.v===1&&so.plates)for(var si=0;si<so.plates.length;si++){var sq=so.plates[si];if(sq&&sq.id&&sq.list&&sq.list.length)shelf.push(sq)}
      while(shelf.length>12)shelf.shift();}catch(e){shelf=[]}
    function slim(L){
      // a copy fit to keep: at most 1200 touch points a plate, rounded to a thousandth
      var tot=0,i,j,out=[];for(i=0;i<L.length;i++)tot+=L[i].p.length/4;
      var st=Math.max(1,Math.ceil(tot/1200));
      for(i=0;i<L.length;i++){var s0=L[i],p=s0.p,n=p.length/4,q=[];
        for(j=0;j<n;j++){if(n>8&&j%st&&j!==n-1)continue;q.push(Math.round(p[j*4]*1000)/1000,Math.round(p[j*4+1]*1000)/1000,p[j*4+2],Math.round(p[j*4+3]*1000)/1000)}
        var o0={k:s0.k,z:s0.z,c:s0.c,n:s0.n,m:s0.m,p:q,f:1};if(s0.v)o0.v=s0.v;if(s0.d!=null)o0.d=s0.d;if(s0.b)o0.b=1;if(s0.e)o0.e=1;out.push(o0)}
      return out;
    }
    function shelfSave(){for(var t=0;t<12;t++){try{localStorage.setItem(SHELF_KEY,JSON.stringify({v:1,plates:shelf}));return true}catch(e){if(shelf.length>1)shelf.shift();else return false}}return false}
    function shelfPut(){
      var ent={id:plateId||Date.now(),t:Date.now(),n:symmetry,list:slim(list)};
      if(shelf.length&&shelf[shelf.length-1].id===ent.id)shelf[shelf.length-1]=ent;else shelf.push(ent);
      while(shelf.length>12)shelf.shift();delete thumbs[ent.id];shelfSave();
    }
    function thumbOf(ent){
      var t=thumbs[ent.id];if(t)return t;var R=Math.round(70*dpr);
      if(!thScr||thScr.width!==R*2)thScr=E.mk(R*2,R*2);
      t=E.mk(R*2,R*2);E.relay(t.getContext('2d'),ent.list,{R:R,cx:R,cy:R,scr:thScr,pool:null,fired:true});thumbs[ent.id]=t;return t;
    }
    // a small fired plate standing against the wall: its shade, its lip to the window, the paint, the glaze
    function smallPlate(x,cx0,cy0,r,ent,bi){
      var sx0=cx0+r*0.2,sy0=cy0+r*0.26,g=x.createRadialGradient(sx0,sy0,r*0.62,sx0,sy0,r*1.28),ri=r*0.93;
      g.addColorStop(0,'rgba(24,56,68,0.5)');g.addColorStop(1,'rgba(24,56,68,0)');x.fillStyle=g;x.beginPath();x.arc(sx0,sy0,r*1.28,0,7);x.fill();
      g=x.createLinearGradient(cx0-r,cy0-r,cx0+r,cy0+r);g.addColorStop(0,'#FFFDF6');g.addColorStop(1,'#CBC6B6');
      x.beginPath();x.arc(cx0,cy0,r,0,7);x.fillStyle=g;x.fill();
      g=x.createLinearGradient(cx0-ri,cy0-ri,cx0+ri,cy0+ri);g.addColorStop(0,'#CFCBBD');g.addColorStop(0.5,'#EFEBDD');g.addColorStop(1,'#FFFDF6');
      x.beginPath();x.arc(cx0,cy0,ri,0,7);x.fillStyle=g;x.fill();
      x.beginPath();x.arc(cx0,cy0,ri*0.985,0,7);x.fillStyle='#F7F3E8';x.fill();
      if(ent){x.drawImage(thumbOf(ent),cx0-ri,cy0-ri,ri*2,ri*2);E.light(x,thumbOf(ent),cx0,cy0,ri,0,1,{px:ri*2*dpr})}
      else if(bi!==undefined){backMark(x,cx0,cy0,ri,bi);return}
      x.save();x.beginPath();x.arc(cx0,cy0,ri,0,7);x.clip();
      g=x.createRadialGradient(cx0-ri*0.35,cy0-ri*0.4,ri*0.2,cx0,cy0,ri*1.05);
      g.addColorStop(0,'rgba(255,255,255,0.12)');g.addColorStop(0.6,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(30,60,70,0.2)');
      x.fillStyle=g;x.fillRect(cx0-ri,cy0-ri,ri*2,ri*2);
      x.translate(cx0-ri*0.46,cy0-ri*0.52);x.rotate(-0.5);x.fillStyle='rgba(255,255,255,0.3)';
      x.fillRect(-ri*0.15,-ri*0.1,ri*0.13,ri*0.2);x.fillRect(ri*0.01,-ri*0.1,ri*0.13,ri*0.2);
      x.restore();
    }
    function pegs(x,cx0,y0,r,u){
      for(var k2=-1;k2<=1;k2+=2){var qx=cx0+k2*r*0.5;
        x.fillStyle='rgba(24,56,68,0.38)';x.fillRect(qx-1.8*u+2*u,y0-8*u+2*u,3.6*u,8*u);
        x.fillStyle='#B9976F';x.fillRect(qx-1.8*u,y0-9*u,3.6*u,9.5*u);x.fillStyle='#E6D0AC';x.fillRect(qx-1.8*u,y0-9*u,1.3*u,9.5*u)}
    }
    // the plates on the bench's own rail: the last three, oldest at the left; one place is
    // kept free while a fired plate still stands on the wheel
    function railSlots(){var n=shelf.length-(pending?1:0),a=Math.max(0,n-(pending?2:3)),o=[];for(var i=a;i<n;i++)o.push(shelf[i]);return o}
    function slotXY(i){return [X(D.rail[0]+D.rail[2]*i),Y(D.rail[1]),D.rail[3]*sc]}

    function say(t){toast=t||'';toastT=Date.now();sm(toast)}
    function X(dx){return W/2+(dx-D.cx)*sc}
    function VX(V,a){return W/2+(a-V.cx)*vs}
    function VY(V,b){return H/2+(b-V.cy)*vs}
    function Y(dy){return H/2+(dy-D.cy)*sc-dLift}
    function potY(i){return D.potYs?D.potYs[i]:D.potY}
    // upright the tools drawer would lie over the lower half of the plate: the bench slides up until the wheel clears it
    function drawer(){
      if(!panel||D.side||view||panel.style.display==='none'){dGoal=0;return}
      dGoal=Math.max(0,Math.min(H/2+(D.wcy+D.wr-D.cy)*sc+6-panel.offsetTop,H/2+(D.pcy-D.pr-D.cy)*sc-6));
    }
    function opts(fired){return {R:S/2,cx:S/2,cy:S/2,scr:scrC,pool:poolC,fired:!!fired}}
    function resize(){
      var r=root.getBoundingClientRect();if(!r.width||!r.height)return;
      dpr=Math.min(window.devicePixelRatio||1,2);W=r.width;H=r.height;
      // sideways is a bench of its own, not the upright one made small
      D=(W>H*1.2)?DS:DU;root.className=D.side?'bwside':'';sc=Math.max(Math.min(W/D.sw,H/D.sh),W/D.fw,H/D.fh);/* never smaller than the baked frame, so no bare edge shows */if(D.foot)D.cy=D.foot-H/(2*sc);
      var V0=D.side?VS:VU;vs=Math.max(Math.min(W/V0.sw,H/V0.sh),W/V0.fw,H/V0.fh);if(D.sign)load('bare');
      load('brush');load('peel');load(D.side?'benchS':'bench');load(D.side?'newbS':'newb');if(view){load(D.side?'wallS':'wall');bigPl=null;if(railEl)railTray()}
      bgC.width=canvas.width=Math.round(W*dpr);bgC.height=canvas.height=Math.round(H*dpr);viewC=E.mk(bgC.width,bgC.height);viewDirty=true;
      pcx=X(D.pcx);pcy=Y(D.pcy);plateR=Math.max(4,D.pr*sc);
      var s2=Math.max(8,Math.round(plateR*2*dpr));
      if(s2!==S){S=s2;
        bufC=E.mk(S,S);bufX=bufC.getContext('2d');LS=Math.min(S,720);liveC=E.mk(LS,LS);liveX=liveC.getContext('2d');
        scrC=E.mk(S,S);poolC=E.mk(S,S);prevC=E.mk(S,S);prevX=prevC.getContext('2d');prevOK=false;
        wetC=E.mk(S,S);wetX=wetC.getContext('2d');tmpC=E.mk(S,S);tmpX=tmpC.getContext('2d');wetT=0;rawC=E.mk(S,S);rawX=rawC.getContext('2d');fire=null;demoC=null;E._lc={};
        // a new screen size: the plate is laid again from the list
        E.relay(bufX,list,opts());liveDirty=true}
      drawer();if(!dGoal)dLift=0;pcy=Y(D.pcy);bgDirty=true;if(brushEl)brushMarks();
    }
    // the bench itself: drawn when something on it changes, not every frame
    function potNow(){return (_bwUserColor||pot<0)?driftPot:pot}
    // a brush of the jar with its hairs dipped: the baked picture, the hairs washed over with the paint
    function dipped(k,c){
      var key=k+E.css(c);if(dipC[key])return dipC[key];
      var im=img.brush.el,bw=Math.round(im.width/4),bh=im.height,m=E.mk(bw,bh),x=m.getContext('2d'),w=E.mk(bw,bh),y=w.getContext('2d'),T=(k===2?131:k===3?131:138)*bw/144,u=bw/144,i,d;
      x.drawImage(im,k*bw,0,bw,bh,0,0,bw,bh);y.drawImage(m,0,0);
      y.globalCompositeOperation='source-in';y.fillStyle=E.css(c);y.beginPath();
      for(i=-40;i<=40;i+=2){d=T+u*(2.2*Math.sin(i*0.55)+1.4*Math.sin(i*1.3));y.lineTo(115*u-0.55*d+0.83*i*u,30*u+0.83*d+0.55*i*u)}
      d=T+110*u;y.lineTo(115*u-0.55*d+33*u,30*u+0.83*d+22*u);y.lineTo(115*u-0.55*d-33*u,30*u+0.83*d-22*u);y.closePath();y.fill();
      x.globalAlpha=0.84;x.drawImage(w,0,0);x.globalAlpha=1;
      if(Object.keys(dipC).length>40)dipC={};
      return dipC[key]=m}
    function drawBG(){
      bgDirty=false;if(!W)return;
      bgX.setTransform(dpr,0,0,dpr,0,0);
      bgX.fillStyle='#93806a';bgX.fillRect(0,0,W,H);if(D.wallY){bgX.fillStyle='#c9cec6';bgX.fillRect(0,0,W,Math.max(0,Y(D.wallY)))}
      if(bimg().ok)bgX.drawImage(bimg().el,X(0),Y(0),D.fw*sc,D.fh*sc);
      // a short screen would cut the name on the wall in half: there the wall stands bare
      if(D.sign&&bimg().ok&&img.bare&&img.bare.ok&&Y(D.sign[0])+dLift<0)bgX.drawImage(img.bare.el,X(D.sign[1]),Y(D.sign[2]),D.sign[3]*sc,D.sign[4]*sc);
      if(kept&&(!fire||fire.flip)&&nimg().ok)bgX.drawImage(nimg().el,X(D.nb[0]),Y(D.nb[1]),D.nb[2]*sc,D.nb[3]*sc);
      // the rail: kept plates stand on it; a place not yet filled holds a plate turned to the wall, its number brushed on its foot
      var rs=railSlots(),ri2,rq;
      for(ri2=rs.length;ri2<3;ri2++){rq=slotXY(ri2);smallPlate(bgX,rq[0],rq[1],rq[2],null,Math.min(11,shelf.length-(pending?1:0)+ri2-rs.length))}
      for(ri2=0;ri2<rs.length;ri2++){rq=slotXY(ri2);smallPlate(bgX,rq[0],rq[1],rq[2],rs[ri2])}
      // the colour in hand: its pot wears a ring of gold, and the brush rests across it with that paint on its hairs
      var pn=potNow();
      bgX.lineWidth=5.2*sc;bgX.strokeStyle='rgba(24,16,6,0.4)';bgX.beginPath();bgX.arc(X(D.potX[pn])+1*sc,Y(potY(pn))+1.6*sc,34.2*sc,0,7);bgX.stroke();
      bgX.lineWidth=3.6*sc;bgX.strokeStyle='#E9AE2F';bgX.beginPath();bgX.arc(X(D.potX[pn]),Y(potY(pn)),34.2*sc,0,7);bgX.stroke();
      bgX.lineWidth=1.1*sc;bgX.strokeStyle='#FFF0B8';bgX.beginPath();bgX.arc(X(D.potX[pn]),Y(potY(pn)),34.8*sc,3.3,5.2);bgX.stroke();
      if(img.brush.ok){var db=dipped(kind,_bwUserColor?E.hex(_bwUserColor):E.POTS[pn]);
        bgX.save();bgX.translate(X(D.potX[pn]),Y(potY(pn)));if(D.brushA)bgX.rotate((56.3-D.brushA[pn])*Math.PI/180);bgX.drawImage(db,-16*sc,-72*sc,64*sc,100*sc);bgX.restore()}
    }

    // Audio (the beat and the pad, as they were)
    function initAudio(){
      aCtx=new(window.AudioContext||window.webkitAudioContext)();
      mGain=aCtx.createGain();mGain.gain.value=0.3;mGain.connect(aCtx.destination);
      var p1=aCtx.createOscillator();p1.type='sine';p1.frequency.value=110;
      var p2=aCtx.createOscillator();p2.type='sine';p2.frequency.value=165;
      var p3=aCtx.createOscillator();p3.type='triangle';p3.frequency.value=220;
      var pG=aCtx.createGain();pG.gain.value=0.04;
      p1.connect(pG);p2.connect(pG);p3.connect(pG);pG.connect(mGain);
      var lfo=aCtx.createOscillator();lfo.type='sine';lfo.frequency.value=0.15;
      var lfG=aCtx.createGain();lfG.gain.value=0.02;lfo.connect(lfG);lfG.connect(pG.gain);
      lfo.start();p1.start();p2.start();p3.start();
      beatInt=60/bpm;nextBT=aCtx.currentTime+0.1;scheduleBeat();
      window._bwAudioCtx=aCtx;
    }
    function scheduleBeat(){
      if(!aCtx||!musicOn)return;var now=aCtx.currentTime;
      while(nextBT<now+0.1){
        var bib=beatCount%4;
        if(bib===0||bib===2)playKick(nextBT);
        playHH(nextBT,bib===0?0.15:0.08);
        if(bib===0&&(beatCount%8)<4)playNote(nextBT);
        beatCount++;nextBT+=beatInt;
      }
      schTimer=setTimeout(scheduleBeat,25);
    }
    function playKick(t){var o=aCtx.createOscillator();o.type='sine';o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(40,t+0.12);var g=aCtx.createGain();g.gain.setValueAtTime(0.5,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.25);o.connect(g);g.connect(mGain);o.start(t);o.stop(t+0.3)}
    function playHH(t,v){var bs=aCtx.sampleRate*0.05,buf=aCtx.createBuffer(1,bs,aCtx.sampleRate),d=buf.getChannelData(0);for(var i=0;i<bs;i++)d[i]=Math.random()*2-1;var s=aCtx.createBufferSource();s.buffer=buf;var hp=aCtx.createBiquadFilter();hp.type='highpass';hp.frequency.value=7000;var g=aCtx.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.06);s.connect(hp);hp.connect(g);g.connect(mGain);s.start(t);s.stop(t+0.08)}
    function playNote(t){var notes=[220,261.6,293.7,329.6,392];var o=aCtx.createOscillator();o.type='triangle';o.frequency.value=notes[Math.floor(Math.random()*notes.length)];var g=aCtx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(0.1,t+0.05);g.gain.exponentialRampToValueAtTime(0.001,t+0.6);o.connect(g);g.connect(mGain);o.start(t);o.stop(t+0.7)}

    // Where a touch lies: on the bench (design px) and on the plate (plate
    // units, turned back by the wheel's angle)
    function bench(px2,py2){var r=root.getBoundingClientRect();return{x:(px2-r.left-W/2)/sc+D.cx,y:(py2-r.top-H/2+dLift)/sc+D.cy}}
    // WHERE THE WHEEL STOOD WHEN THE FINGER TOUCHED, not when the last picture was drawn: the picture loop turns the wheel once a
    // frame, and a slow frame would else lay its touches on a plate that stands still. Same speed, same clock and same cap as the
    // loop, so nothing jumps; a held wheel stands where the hand put it.
    var WHEEL_CAP=0.25;
    function touchTime(e){var n=performance.now(),t=e&&e.timeStamp;return t>0&&Math.abs(n-t)<3000?t:n}
    function wheelAt(t){if(grab||!lt)return rotAngle;return rotAngle+(baseSpeed()+wv)*Math.max(-WHEEL_CAP,Math.min(WHEEL_CAP,(t-lt)/1000))}
    function toLocal(px2,py2,ang){if(ang==null)ang=rotAngle;var r=root.getBoundingClientRect();var dx=(px2-r.left-pcx-offX)/plateR,dy=(py2-r.top-pcy-offY)/plateR;var c=Math.cos(-ang),s=Math.sin(-ang);return{x:dx*c-dy*s,y:dx*s+dy*c}}
    function inBox(d,b){return d.x>=b[0]&&d.x<=b[0]+b[2]&&d.y>=b[1]&&d.y<=b[1]+b[3]}
    function curColor(){return _bwUserColor?E.hex(_bwUserColor):pot<0?E.drift(colorPh):E.POTS[pot].slice()}
    var moveT=0;
    function addPoint(ang){
      if(!cur)return;if(ang==null)ang=rotAngle;var p=cur.p,n=p.length,tn=Date.now()-curT0,wn=baseSpeed()+wv;
      // a touch older than the last point laid (the still hand's own, below) never turns the wheel back
      if(n>=4&&(ang-p[n-1])*wn<0&&Math.abs(ang-p[n-1])<=Math.abs(wn)*WHEEL_CAP+1e-4)ang=p[n-1];
      var l=toLocal(handX,handY,ang);
      if(n>=4){
        // a slow frame must not leave a corner: the wheel turned evenly and the hand moved evenly in between
        var a0=p[n-1],da=ang-a0,ns=Math.ceil(Math.abs(da)/0.06);
        if(ns>1&&ns<48){var c0=Math.cos(a0),s0=Math.sin(a0),hx0=p[n-4]*c0-p[n-3]*s0,hy0=p[n-4]*s0+p[n-3]*c0,c1=Math.cos(ang),s1=Math.sin(ang),hx1=l.x*c1-l.y*s1,hy1=l.x*s1+l.y*c1,t0=p[n-2],j,qx=p[n-4],qy=p[n-3];
          for(j=1;j<ns;j++){var f=j/ns,aj=a0+da*f,hx=hx0+(hx1-hx0)*f,hy=hy0+(hy1-hy0)*f,cj=Math.cos(aj),sj=Math.sin(aj),ix=hx*cj+hy*sj,iy=hy*cj-hx*sj;
            if(E.add(cur,ix,iy,t0+(tn-t0)*f,aj)){ink+=Math.sqrt((ix-qx)*(ix-qx)+(iy-qy)*(iy-qy))*D.pr;qx=ix;qy=iy}}
          n=p.length}
      }
      if(E.add(cur,l.x,l.y,tn,ang)){
        var dd0=Math.sqrt((l.x-p[n-4])*(l.x-p[n-4])+(l.y-p[n-3])*(l.y-p[n-3]));ink+=dd0*D.pr;liveDirty=true;brushHit=Date.now();brushAmt=Math.min(1,brushAmt*0.6+dd0*6);
        if(!ready&&ink>D.pr*0.9){ready=true;bgDirty=true;if(newHere||shelf.length<3)say('Ready for the kiln. Tap KEEP THIS BLOOM, or paint on.')}
        if(p.length>=4800)endStroke(true,ang);
      }
    }
    // THE LINE IS UNDER THE FINGER IN THE NEXT PICTURE, whatever the phone: only the new end of the stroke is laid, in the pot's
    // colour. Its wet edge and the marks of the hairs follow a few times a second, and at once when the hand rests.
    function paintLive(){
      var t0=Date.now(),R2=LS/2,k2=!!cur&&cur.k===2,g;
      if(!cur||!liveFrom||k2||t0-liveT>liveGap){if(!cur||liveDirty||!k2||t0-liveT>100){liveX.setTransform(1,0,0,1,0,0);liveX.clearRect(0,0,LS,LS)}}
      if(!cur){liveDirty=liveOwed=false;return}
      if(k2?!liveDirty&&t0-liveT>100:t0-liveT>liveGap){
        g=E.paint(liveX,cur,R2,R2,R2,E.raw(cur.c),true).g;liveT=Date.now();liveGap=Math.max(150,4*(liveT-t0));liveOwed=false;liveFrom=g.safe||0;
      }else if(liveDirty){
        g=E.lay(liveX,cur,R2,R2,R2,E.raw(cur.c),true,1,k2?0:liveFrom).g;liveFrom=g.safe||0;liveOwed=true;if(k2)liveT=t0;
      }
      liveDirty=false;
    }
    // the drifting colour keeps where it stood, so the paint goes on drifting along the stroke
    function newStroke(l){liveFrom=0;liveT=Date.now();liveOwed=false;var dr=pot<0&&!_bwUserColor,q={v:2,k:kind,z:brushIdx,c:dr?E.drift(colorPh+0.59*Math.sqrt(l.x*l.x+l.y*l.y)):curColor(),n:symmetry,m:_bwMirrors[_bwMirrorIdx],p:[]};if(dr)q.d=Math.round(colorPh*1e3)/1e3;curT0=Date.now();return q}
    function beginStroke(l,ang){
      if(fire&&Date.now()-fire.t0>340){pending=false;window._BWClear()}
      if(demoOn){demoOn=false;demoT=Date.now()}
      cur=newStroke(l);
      moves.length=0;E.add(cur,l.x,l.y,0,ang);moveT=Date.now();drawing=true;strokes++;liveDirty=true;trash=null;fire=null;if(!plateId)plateId=curT0;
      ink+=4;if(kept){kept=false;bgDirty=true}
      if(!aCtx&&musicOn)initAudio();
    }
    function endStroke(goOn,ang){
      if(!cur){drawing=false;return}
      if(goOn)cur.e=1;
      if(!cur.b){prevX.globalCompositeOperation='copy';prevX.drawImage(bufC,0,0);prevX.globalCompositeOperation='source-over';prevOK=true}
      E.coat(bufX,cur,opts());list.push(cur);
      // wet paint shines for a few seconds, then dulls to chalk
      if(Date.now()-wetT>3500)wetX.clearRect(0,0,S,S);wetX.drawImage(scrC,0,0);wetT=Date.now();
      var c0=cur.c;cur=null;liveDirty=true;
      if(goOn){var o0=list[list.length-1],l=toLocal(handX,handY,ang);cur=newStroke(l);cur.c=c0;cur.k=o0.k;cur.z=o0.z;cur.n=o0.n;cur.m=o0.m;cur.b=1;if(o0.d!=null&&cur.d==null)cur.d=o0.d;if(o0.d==null)delete cur.d;E.add(cur,l.x,l.y,0,ang)}
      else drawing=false;
    }
    window._BWUndo=function(){
      if(cur)return false;
      if(!list.length){
        if(!trash)return false;
        // UNDO straight after CLEAR brings the wiped plate back
        list=trash.list;strokes=trash.strokes;ink=trash.ink;ready=trash.ready;plateId=trash.id;trash=null;prevOK=false;
        E.relay(bufX,list,opts());bgDirty=true;say('The plate is back');return true;
      }
      while(list.pop().b&&list.length);wetT=0;   // a long stroke cut in parts goes back whole
      if(prevOK){bufX.save();bufX.setTransform(1,0,0,1,0,0);bufX.globalCompositeOperation='copy';bufX.drawImage(prevC,0,0);bufX.restore();prevOK=false}
      else E.relay(bufX,list,opts());
      if(!list.length){ink=0;ready=false}
      kept=false;bgDirty=true;say(list.length?'One stroke taken back':'The plate is clean');return true;
    };
    function gtp(e){var t=e.touches&&e.touches.length?e.touches[0]:(e.changedTouches&&e.changedTouches.length?e.changedTouches[0]:e);return{x:t.clientX,y:t.clientY}}
    function isTouch(e){return !!(e.touches||e.changedTouches)}
    function fingerAngle(p){var r=root.getBoundingClientRect();return Math.atan2(p.y-r.top-Y(D.wcy),p.x-r.left-X(D.wx))}
    function onD(e){
      if(isTouch(e))lastTouch=Date.now();else if(Date.now()-lastTouch<700)return;
      if(e.cancelable)e.preventDefault();
      var p=gtp(e),d=bench(p.x,p.y),i;
      if(view){
        // on the rail a tap takes a plate down to look at it
        if(view==='rail'){var vr=root.getBoundingClientRect();for(i=0;i<viewHits.length;i++){var vh=viewHits[i];if(arriving)break;if((p.x-vr.left-vh.x)*(p.x-vr.left-vh.x)+(p.y-vr.top-vh.y)*(p.y-vr.top-vh.y)<=vh.r*vh.r){if(vh.i<shelf.length)window._BWRailPick(vh.i);else{poke={i:vh.i,t0:Date.now()};snd('rim');say(vh.i===shelf.length?'Your next fired plate stands here.':'Turned to the wall until its turn.')}break}}}
        else if(view==='big')window._BWRailBack();
        return}
      if(_bwDrawingPath){_bwCustomPath=[{x:(d.x-D.pcx)/D.pr,y:(d.y-D.pcy)/D.pr}];return}
      // the brushes are out: a pot still changes the colour under them, any other touch puts them away
      if(brushesOpen()){for(i=0;i<5;i++)if((d.x-D.potX[i])*(d.x-D.potX[i])+(d.y-potY(i))*(d.y-potY(i))<=D.potR*D.potR){window._BWPot(i);snd('clink');brushMarks();return}
        window._BWBrushes(false);snd('jar');return}
      if(cur)endStroke();
      handX=p.x;handY=p.y;var ang=wheelAt(touchTime(e)),l=toLocal(p.x,p.y,ang),rr=Math.sqrt(l.x*l.x+l.y*l.y);
      if(rr<=1.03){beginStroke(l,ang);return}
      // the pots, the jar and the tags lie over the rim, so they are asked first
      for(i=0;i<5;i++)if((d.x-D.potX[i])*(d.x-D.potX[i])+(d.y-potY(i))*(d.y-potY(i))<=D.potR*D.potR){window._BWPot(i);snd('clink');if(!calm)rip={t0:Date.now(),i:i};return}
      if(inBox(d,D.jar)){window._BWBrushes(true);snd('jar');return}
      if(inBox(d,D.tools)){window._BWMore();snd('tag');return}
      if(inBox(d,D.undo)){snd('tag');if(!window._BWUndo())say('Nothing to take back');return}
      if(inBox(d,D.clear)){snd('wipe');if(list.length||cur)window._BWClear();else say('The plate is clean');return}
      var wd=Math.sqrt((d.x-D.wx)*(d.x-D.wx)+(d.y-D.wcy)*(d.y-D.wcy));
      if(wd<=D.wr+8){
        // a touch on the rim takes hold of the wheel: push it round and let go
        grab=true;grabR0=rotAngle;grabLast=fingerAngle(p);grabLastT=grabT0=Date.now();grabVel=0;grabSum=0;return}
      if(inBox(d,D.railBox)){snd('set');if(shelf.length)window._BWRail();else say('Fired plates will stand here.');return}
      if(inBox(d,D.keep)||(D.keep2&&inBox(d,D.keep2))){
        if(kept||ready)window._BWKeep();
        else say(list.length?'Paint a little more, then fire it.':'Paint the plate first.');
      }
    }
    function onM(e){
      if(!isTouch(e)&&Date.now()-lastTouch<700)return;
      var p=gtp(e);
      if(_bwDrawingPath){if(e.cancelable)e.preventDefault();var d=bench(p.x,p.y);if(_bwCustomPath.length)_bwCustomPath.push({x:(d.x-D.pcx)/D.pr,y:(d.y-D.pcy)/D.pr});return}
      if(grab){if(e.cancelable)e.preventDefault();var an=fingerAngle(p),dd=an-grabLast;
        while(dd>Math.PI)dd-=Math.PI*2;while(dd<-Math.PI)dd+=Math.PI*2;
        var now=Date.now(),dt=Math.max(0.008,(now-grabLastT)/1000);grabVel=grabVel*0.6+(dd/dt)*0.4;grabLast=an;grabLastT=now;grabSum+=Math.abs(dd);rotAngle+=dd;return}
      if(!drawing)return;
      if(e.cancelable)e.preventDefault();
      moveT=Date.now();var tt=touchTime(e),q=moves,i;moves=[];
      // the touches the browser folded into this one come first, each at its own time
      for(i=0;i<q.length&&cur;i++)if(q[i].t<tt-0.5){handX=q[i].x;handY=q[i].y;addPoint(wheelAt(q[i].t))}
      handX=p.x;handY=p.y;addPoint(wheelAt(tt));
    }
    // a browser folds the touches of a slow frame into one; it keeps them on the pointer event that comes just before the touch
    var moves=[];
    function onP(e){
      if(!drawing||e.pointerType!=='touch'||!e.isPrimary||!e.getCoalescedEvents)return;
      var c=e.getCoalescedEvents(),i;moves=[];if(c.length>1&&c.length<200)for(i=0;i<c.length;i++)if(c[i].timeStamp>0)moves.push({x:c[i].clientX,y:c[i].clientY,t:touchTime(c[i])});
    }
    function onU(e){
      if(e&&!isTouch(e)&&Date.now()-lastTouch<700)return;
      if(_bwDrawingPath&&_bwCustomPath.length>2){_bwDrawingPath=false;say('Spin path set');return}
      if(grab){grab=false;
        // a tap on the rim, not a push: the next count of petals
        if(grabSum<0.05&&Date.now()-grabT0<350){window._BWS(symmetry===4?8:symmetry===8?12:4);say(symmetry+' petals');snd('rim');return}
        if(Date.now()-grabLastT>120)grabVel=0;wv=Math.max(-14,Math.min(14,grabVel))-baseSpeed();return}
      if(cur)endStroke();drawing=false}
    canvas.addEventListener('mousedown',onD);canvas.addEventListener('mousemove',onM);
    canvas.addEventListener('mouseup',onU);canvas.addEventListener('mouseleave',onU);
    canvas.addEventListener('touchstart',onD,{passive:false});
    canvas.addEventListener('touchmove',onM,{passive:false});
    canvas.addEventListener('pointermove',onP,{passive:true});
    canvas.addEventListener('touchend',onU,{passive:false});
    canvas.addEventListener('touchcancel',onU,{passive:false});

    function baseSpeed(){return spinOn?(Math.PI*2)/(beatInt*16):0}

    function wrapWords(t,maxw,cap){
      var ws=t.split(' '),lines=[],ln='',lw=0,i,j,w,g;
      for(i=0;i<ws.length;i++){w=0;for(j=0;j<ws[i].length;j++){g=FONT[ws[i].charAt(j)];w+=((g?g[0]:0.6)+0.14)*cap}
        if(ln&&lw+0.42*cap+w>maxw){lines.push(ln);ln=ws[i];lw=w}else if(ln){ln+=' '+ws[i];lw+=0.42*cap+w}else{ln=ws[i];lw=w}}
      if(ln)lines.push(ln);return lines.join('\n');
    }
    function drawToast(){
      if(fire)return;
      // (sideways on the wall it hangs under the shell's corner plate, never behind it)
      // a spoken line on a white tile over the wall; before the first touch the tile carries the one invitation
      var ta=(Date.now()-toastT)/1000,on=toast&&ta<3.4,inv=!on&&demoOn&&!view;
      if(!on&&!inv)return;
      var cap=Math.max(11.5,(inv?(D.side?13:15.5):12.5)*Math.max(1,Math.min(sc,1.3))),al=inv?1:(ta>2.9?(3.4-ta)/0.5:Math.min(1,ta/0.15)),onStack=!!view&&D.side,sx0=onStack?VX(VS,VS.stack):0,
        maxw=(onStack?W-sx0-14:(D.side&&!view)?196*sc:Math.min(W-16,440))-(D.side||view?28:46),wp=brushWord(wrapWords((on?toast:'TOUCH THE PLATE TO PAINT').toUpperCase().replace(/[^A-Z0-9 ,.:]/g,''),maxw,cap));
      if(!wp||!wp.c)return;
      var k=cap/42,pw=wp.w*k,ph2=wp.h*k,tw=pw+20,th=ph2+10,tcx=view?(onStack?(sx0+W)/2:W/2):X(D.toast[0]),tx=Math.max(8,Math.min(W-8-tw,tcx-tw/2)),ty=Math.max(6,(D.side&&!view)?Y(D.toast[1]):(view?(onStack?64:34-th/2):10));
      // upright it takes the name sign's place on the wall, never half over it
      if(!D.side&&!view&&Y(D.sign[0])>=0){tw=Math.min(W-16,Math.max(tw,216*sc));th=Math.max(th,62*sc);tx=6*sc;ty=Math.max(4,Y(D.sign[0])-24*sc);var kk=Math.max(k,Math.min(k*1.7,(tw-30)/wp.w,(th-14)/wp.h));pw=wp.w*kk;ph2=wp.h*kk}
      ctx.globalAlpha=al;ctx.save();ctx.shadowColor='rgba(24,56,68,0.55)';ctx.shadowBlur=7;ctx.shadowOffsetX=3;ctx.shadowOffsetY=4;ctx.fillStyle='#FBF8EE';rrect(ctx,tx,ty,tw,th,5);ctx.fill();ctx.restore();
      ctx.strokeStyle='rgba(29,70,166,0.55)';ctx.lineWidth=1.5;rrect(ctx,tx+3.5,ty+3.5,tw-7,th-7,3);ctx.stroke();
      ctx.drawImage(wp.c,tx+(tw-pw)/2,ty+(th-ph2)/2,pw,ph2);ctx.globalAlpha=1;
    }
    // Render loop
    var lt=0,ltRaw=0,_bwRaf=0;
    function _bwKillAudio(){
      if(schTimer){clearTimeout(schTimer);schTimer=null;}
      if(aCtx){try{aCtx.close();}catch(e){}aCtx=null;mGain=null;}
      if(sCtx){try{sCtx.close();}catch(e){}sCtx=null;brushG=null;window._bwSndCtx=null;}
      musicOn=false;
      if(_bwRaf){cancelAnimationFrame(_bwRaf);_bwRaf=0;}
    }
    window._bwKillAudio=_bwKillAudio;
    // Kill audio when browser tab is hidden/minimized — register once only
    if(!window._bwVisHandler){
      window._bwVisHandler=function(){
        try{
          if(document.hidden&&window._bwAudioCtx&&_a==='bloomwheel'&&window._bwAudioCtx.state==='running'){window._bwAudioCtx.suspend();}
          else if(!document.hidden&&window._bwAudioCtx&&_a==='bloomwheel'&&window._bwAudioCtx.state==='suspended'){window._bwAudioCtx.resume();}
        }catch(e){}
      };
      document.addEventListener('visibilitychange',window._bwVisHandler);
    }
    window._bwAudioCtx=aCtx;
    function render(ts){
      if(_a!=='bloomwheel'){_bwKillAudio();return}
      if(!ctx){_bwKillAudio();return}
      if(!S||!W||!H){resize();_bwRaf=requestAnimationFrame(render);return}
      var dt=lt?(ts-lt)/1000:0.016,dw=Math.max(0,Math.min(WHEEL_CAP,dt));lt=ts;if(dt>0.1)dt=0.1;
      if(!grab){
        // the wheel has weight: a push coasts down to its own steady turn
        rotAngle+=(baseSpeed()+wv)*dw;wv*=Math.exp(-dw/1.5);if(Math.abs(wv)<0.002)wv=0;
      }
      if(spinOn){
        _bwPathT+=dt*baseSpeed();
        if(_bwPaths[_bwPathIdx]==='custom'&&_bwCustomPath.length>2){var ci=(_bwPathT*2)%_bwCustomPath.length;var fi=Math.floor(ci);var ff=ci-fi;var p0=_bwCustomPath[fi%_bwCustomPath.length];var p1=_bwCustomPath[(fi+1)%_bwCustomPath.length];
          offX=(p0.x+(p1.x-p0.x)*ff)*plateR*0.22;offY=(p0.y+(p1.y-p0.y)*ff)*plateR*0.22}
      }
      colorPh+=dt*0.02;if(colorPh>1)colorPh-=1;
      var dp=Math.floor(colorPh*5)%5;if(dp!==driftPot){driftPot=dp;if(pot<0&&!_bwUserColor)bgDirty=true}
      // the wheel paints too: a brush held still lays a band as the plate turns
      // (only once the hand has been still a moment, so a moving hand's line stays its own; on slow pictures the moment is two
      // pictures long, for a touch then comes late and the hand is not resting at all)
      if(cur&&drawing&&Date.now()-moveT>Math.max(70,dw*2000))addPoint();
      if(sCtx&&brushG){var st0=sCtx.currentTime,bt=(sndOn&&cur&&drawing&&Date.now()-brushHit<140)?0.03+0.075*brushAmt:0,ht=sndOn?Math.min(0.13,Math.abs(wv)*0.018)+(grab?0.015:0):0;
        try{brushG.gain.setTargetAtTime(bt,st0,0.05);humG.gain.setTargetAtTime(ht,st0,0.12);humO.frequency.setTargetAtTime(50+Math.min(40,Math.abs(wv)*5),st0,0.2)}catch(e){}}
      if(ftOn){ftBuf.push(lt?ts-ltRaw:16.7);if(ftBuf.length>=45){var fs0=0,fm0=0,fi0;for(fi0=0;fi0<ftBuf.length;fi0++){fs0+=ftBuf[fi0];if(ftBuf[fi0]>fm0)fm0=ftBuf[fi0]}ftTxt='frame '+(fs0/ftBuf.length).toFixed(1)+' ms, longest '+fm0.toFixed(1);ftBuf=[]}}
      ltRaw=ts;
      if(fly&&Date.now()-fly.t0>=750){fly=null;pending=false;bgDirty=true;snd('set')}
      if(view){
        // the rail, or one plate taken down: the bench waits behind the wall
        var vn=Date.now(),vfa=calm?1:Math.min(1,(vn-viewT0)/240);
        if(arriving&&(vn-arriving.t0>=1200||!shelf[arriving.i])){fresh={i:arriving.i,t0:vn};arriving=null;viewDirty=true;say('On your rail, and saved as a picture.')}
        if(viewDirty)drawView();
        ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=vfa<1?0.3:1;ctx.drawImage(viewC,0,0);ctx.globalAlpha=1;ctx.setTransform(dpr,0,0,dpr,0,0);
        if(arriving){
          // straight from the kiln: held up a moment, then set down in its place on the rail
          var ae=(vn-arriving.t0)/1000,aq=ae<0.25?0:Math.min(1,(ae-0.25)/0.7),ab=ae>0.95?Math.min(1,(ae-0.95)/0.25):0;if(ab>0&&!arriving.hit){arriving.hit=1;snd('set')}
          drawBig(arriving.i,1-aq*aq*aq*(aq*(6*aq-15)+10),1+0.15*Math.sin(Math.PI*ab)*(1-ab),1-aq*aq,ab>0?0.1*Math.sin(ab*Math.PI*3)*(1-ab):0,ae>0.97?Math.min(1,(ae-0.97)/0.23)*1.15:0)}
        else if(view==='big'&&shelf[big]){var be=calm?1:Math.min(1,(vn-bigT0)/320);drawBig(big,1-(1-be)*(1-be)*(1-be))}
        else{
          // the next place to fill: a honey ring that breathes round its white plate
          var vpr=(D.side?VS:VU).pr*vs,fh=fresh&&viewHits[fresh.i],fq=fresh?(vn-fresh.t0)/2600:1;
          if(fresh&&fq>=1)fresh=null;
          if(fh&&fresh){ctx.beginPath();ctx.arc(fh.x,fh.y,vpr*(1.06+0.5*Math.min(1,fq*2.2)),0,7);ctx.strokeStyle='rgba(224,165,44,'+(0.85*(1-Math.min(1,fq*2.2))).toFixed(3)+')';ctx.lineWidth=3.2*sc;ctx.stroke();
            ctx.beginPath();ctx.arc(fh.x,fh.y,vpr*1.07,0,7);ctx.strokeStyle='rgba(224,165,44,'+(0.95*(1-fq)*(calm?1:0.6+0.4*Math.sin(vn/130))).toFixed(3)+')';ctx.lineWidth=3*sc;ctx.stroke()}
          var ph=poke&&viewHits[poke.i],pq=poke?(vn-poke.t0)/700:1;if(poke&&pq>=1)poke=null;
          if(ph&&poke){ctx.beginPath();ctx.arc(ph.x,ph.y,vpr*(1.02+0.1*pq),0,7);ctx.strokeStyle='rgba(29,70,166,'+(0.7*(1-pq)).toFixed(3)+')';ctx.lineWidth=2.6*sc;ctx.stroke()}
          var nh=viewHits[shelf.length];if(nh&&vfa>=1){var pu=calm?0.5:0.5+0.5*Math.sin(vn/430);ctx.beginPath();ctx.arc(nh.x,nh.y,(D.side?VS:VU).pr*vs*(1.08+0.035*pu),0,7);ctx.strokeStyle='rgba(224,165,44,'+(0.5+0.4*pu)+')';ctx.lineWidth=2*sc;ctx.stroke()}
          // a plate put back goes home to its place
          if(shut){var se=Math.min(1,(vn-shut.t0)/260);if(se>=1||!shelf[shut.i]){shut=null;viewDirty=true}else drawBig(shut.i,(1-se)*(1-se))}
        }
        if(drift)drawDrift();
        drawToast();
        _bwRaf=requestAnimationFrame(render);return}
      if(liveDirty||liveOwed)paintLive();
      if(dLift!==dGoal){dLift=(calm||Math.abs(dGoal-dLift)<0.6)?dGoal:dLift+(dGoal-dLift)*Math.min(1,dt*13);pcy=Y(D.pcy);bgDirty=true}
      if(bgDirty)drawBG();
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
      var step=(Math.PI*2)/symmetry,i,wx=X(D.wx),wy=Y(D.wcy),mr=(D.pr+D.wr)/2*sc+sc;
      // THE FIRING, in five beats: the peel slides in under the plate and lifts it off the wheel, carries it to the kiln's
      // mouth and goes in, the kiln burns bright, the plate comes out glazed and hot and is held
      // up, the wall takes it. The brush is never locked: a stroke ends it.
      var FT=[0.72,1.42,1.82,2.72],ft=fire?(Date.now()-fire.t0)/1000:-1,lift=0,flare=0,kx=X(D.kiln[0]),ky=Y(D.kiln[1]),gone=false,inK=0;
      if(fire){
        if(ft>FT[3]){fire=null;bgDirty=true;arrive()}
        else{var fu=Math.max(0,(ft-0.4)/(FT[0]-0.4)),fv=(fu-0.3)/0.7;
          if(fu<1)lift=fu<0.3?-0.14*(fu/0.3):-0.14+1.14*fv*fv*(3-2*fv);
          else{gone=true;if(!fire.gone){fire.gone=1;fire.rot=Math.atan2(Math.sin(rotAngle),Math.cos(rotAngle))}}
          flare=ft<0.3?ft/0.3:ft<FT[2]+0.25?1:Math.max(0,1-(ft-FT[2]-0.25)/0.4);
          inK=ft<FT[1]-0.1?0:ft<FT[1]?(ft-FT[1]+0.1)/0.1:ft<FT[2]?1:Math.max(0,1-(ft-FT[2])/0.3);
          if(!fire.flip&&ft>FT[2]){fire.flip=1;bgDirty=true}
          if(!fire.rung&&ft>FT[2]){fire.rung=1;snd('ring')}}
      }
      var lk=1+0.06*lift,rawOn=!!fire&&!gone;
      // petal marks on the rim turn with the wheel
      for(i=0;i<symmetry;i++){var ga=step*i+rotAngle,mx=wx+Math.cos(ga)*mr,my=wy+Math.sin(ga)*mr;
        ctx.beginPath();ctx.arc(mx+sc*0.8,my+sc,(i?2.5:3.6)*sc,0,Math.PI*2);ctx.fillStyle='rgba(20,40,46,0.5)';ctx.fill();
        ctx.beginPath();ctx.arc(mx,my,(i?2.5:3.6)*sc,0,Math.PI*2);ctx.fillStyle=i?'#B4975A':'#C8622E';ctx.fill();
        ctx.beginPath();ctx.arc(mx-sc*0.7,my-sc*0.8,(i?0.9:1.3)*sc,0,Math.PI*2);ctx.fillStyle='rgba(255,244,214,0.6)';ctx.fill()}
      if(lift>0.001){
        // lifted a finger's width off the wheel head, its shade widens under it
        var lsx=pcx+11*sc*lift,lsy=pcy+15*sc*lift,lsg=ctx.createRadialGradient(lsx,lsy,plateR*0.92,lsx,lsy,plateR*1.14);
        lsg.addColorStop(0,'rgba(24,52,62,'+(0.5*lift).toFixed(3)+')');lsg.addColorStop(1,'rgba(24,52,62,0)');ctx.fillStyle=lsg;ctx.beginPath();ctx.arc(lsx,lsy,plateR*1.14,0,7);ctx.fill();
      }
      if(fire&&!gone){
        // it comes in from the potter's side, slows, and is under the plate before the plate moves
        var pe=1-Math.min(1,ft/0.42),pd=pe*pe*(D.side?430:640)*sc,pvx=X(D.hand[0])-pcx,pvy=Y(D.hand[1])-pcy,pvl=Math.sqrt(pvx*pvx+pvy*pvy);
        drawPeel(pcx+pvx/pvl*pd,pcy+pvy/pvl*pd,lk,pcx+pvx/pvl*(pvl+pd),pcy+pvy/pvl*(pvl+pd),0);
      }
      ctx.save();
      if(fire||lk!==1){ctx.translate(pcx,pcy);ctx.scale(lk,lk);ctx.translate(-pcx,-pcy)}ctx.beginPath();ctx.arc(pcx,pcy,plateR+0.5,0,7);ctx.clip();/* the pots stand close: nothing of the plate's own square may lie over them */
      // the wheel's own piece of the bench, so the paint can sit in the plate's light
      var bx=D.pcx-D.pr-4,by=D.pcy-D.pr-4,bs=D.pr*2+8,bi=bimg();
      if(bi.ok){var k=bi.el.width/D.fw;ctx.drawImage(bi.el,bx*k,by*k,bs*k,bs*k,X(bx),Y(by),bs*sc,bs*sc)}
      else{ctx.beginPath();ctx.arc(pcx,pcy,plateR,0,Math.PI*2);ctx.fillStyle='#F5F1E6';ctx.fill()}
      var px=pcx+offX,py=pcy+offY;
      ctx.beginPath();ctx.arc(pcx,pcy,plateR,0,Math.PI*2);ctx.clip();
      if(gone){
        // the plate is in the kiln: the wheel's bare iron head shows, turned in rings
        var hg=ctx.createRadialGradient(pcx-plateR*0.3,pcy-plateR*0.36,plateR*0.1,pcx,pcy,plateR*1.05),hr;hg.addColorStop(0,'#62847E');hg.addColorStop(0.7,'#45655F');hg.addColorStop(1,'#2F4A49');
        ctx.fillStyle=hg;ctx.fillRect(pcx-plateR-2,pcy-plateR-2,plateR*2+4,plateR*2+4);ctx.lineWidth=1.3*sc;
        for(hr=1;hr<7;hr++){ctx.beginPath();ctx.arc(pcx,pcy,plateR*0.155*hr,0,7);ctx.strokeStyle=hr%2?'rgba(18,38,38,0.3)':'rgba(196,224,214,0.17)';ctx.stroke()}
        ctx.beginPath();ctx.arc(pcx,pcy,plateR*0.05,0,7);ctx.fillStyle='rgba(18,38,38,0.45)';ctx.fill();
      }
      if(demoOn||demoT){
        // the workshop's own plate, fired and glossy, turns with the wheel until the first touch; then it is lifted away
        var dq=demoOn?1:1-(Date.now()-demoT)/420;
        if(dq<=0){demoT=0;demoC=null}
        else{if(!demoC){demoC=E.mk(S,S);E.relay(demoC.getContext('2d'),E.demo(demoV),opts(true))}
          var dk=1+0.07*(1-dq);
          ctx.save();ctx.globalAlpha=dq;ctx.translate(px,py);ctx.rotate(rotAngle);ctx.globalCompositeOperation='multiply';ctx.drawImage(demoC,-plateR*dk,-plateR*dk,plateR*2*dk,plateR*2*dk);ctx.restore();
          E.light(ctx,demoC,px,py,plateR*dk,rotAngle,1,{px:plateR*2*dpr,al:dq})}
      }
      // the paint, in the plate's own light: still chalk while the plate lifts, and none once it has left for the kiln
      var hf;
      for(hf=gone?2:1;hf<2;hf++){
        ctx.save();
        ctx.translate(px,py);ctx.rotate(rotAngle);ctx.globalCompositeOperation='multiply';
        ctx.drawImage(rawOn?rawC:bufC,-plateR,-plateR,plateR*2,plateR*2);
        if(cur){ctx.globalAlpha=E.RAWA;ctx.drawImage(liveC,-plateR,-plateR,plateR*2,plateR*2);ctx.globalAlpha=1}
        ctx.restore();
        if(list.length||cur)E.light(ctx,rawOn?rawC:bufC,px,py,plateR,rotAngle,(kept&&!rawOn)?1:E.RAWG,{n:kept||fire?0:Math.round(S*0.6),px:plateR*2*dpr,live:cur?liveC:null,la:E.RAWA});
        if(hf&&((kept&&!fire)||demoOn)){
          // fired glaze takes the window: two panes lie on it
          var ga2=1;
          ctx.save();ctx.translate(pcx-plateR*0.46,pcy-plateR*0.52);ctx.rotate(-0.5);ctx.fillStyle='rgba(255,255,255,'+(0.36*ga2).toFixed(3)+')';
          ctx.fillRect(-plateR*0.15,-plateR*0.1,plateR*0.14,plateR*0.2);ctx.fillRect(plateR*0.01,-plateR*0.1,plateR*0.14,plateR*0.2);ctx.restore();
        }
      }
      ctx.restore();
      // wet shine: the window lies across fresh paint and fades as it dries
      var wetAge=(Date.now()-wetT)/3500,fade=cur?1:(wetAge<1?1-wetAge:0);
      if(fade>0){
        tmpX.setTransform(1,0,0,1,0,0);tmpX.globalCompositeOperation='source-over';tmpX.clearRect(0,0,S,S);
        tmpX.translate(S/2,S/2);tmpX.rotate(rotAngle);if(wetAge<1)tmpX.drawImage(wetC,-S/2,-S/2);if(cur)tmpX.drawImage(liveC,-S/2,-S/2,S,S);
        // the shine is the paint's own colour again, brighter: a band of it is kept and lit, nothing is painted white
        tmpX.setTransform(1,0,0,1,0,0);tmpX.globalCompositeOperation='destination-in';
        var sg=tmpX.createLinearGradient(0,0,S,S*0.8);
        sg.addColorStop(0.24,'rgba(0,0,0,0)');sg.addColorStop(0.29,'rgba(0,0,0,0.9)');sg.addColorStop(0.34,'rgba(0,0,0,0)');
        sg.addColorStop(0.36,'rgba(0,0,0,0)');sg.addColorStop(0.38,'rgba(0,0,0,0.6)');sg.addColorStop(0.4,'rgba(0,0,0,0)');
        tmpX.fillStyle=sg;tmpX.fillRect(0,0,S,S);tmpX.globalCompositeOperation='source-over';
        ctx.save();ctx.beginPath();ctx.arc(pcx,pcy,plateR,0,Math.PI*2);ctx.clip();ctx.globalCompositeOperation='screen';ctx.globalAlpha=fade*0.8;ctx.drawImage(tmpC,px-plateR,py-plateR,plateR*2,plateR*2);ctx.restore();
      }
      // the kiln breathes when a plate is ready for it
      if((ready&&!kept)||flare>0){var kr=(86+64*flare+90*inK)*sc,kg=ctx.createRadialGradient(kx,ky,0,kx,ky,kr),ka=flare>0?0.32+0.24*flare+0.1*inK*Math.sin(ft*17):0.3+0.14*Math.sin(ts*0.004);
        kg.addColorStop(0,'rgba(255,179,107,'+ka.toFixed(3)+')');kg.addColorStop(1,'rgba(255,179,107,0)');
        ctx.globalCompositeOperation='lighter';ctx.fillStyle=kg;ctx.fillRect(kx-kr,ky-kr,kr*2,kr*2);
        if(flare>0){var kh=(40+26*inK)*sc,kg2=ctx.createRadialGradient(kx,ky,0,kx,ky,kh);kg2.addColorStop(0,'rgba(255,226,170,'+(0.8*flare).toFixed(3)+')');kg2.addColorStop(0.5,'rgba(255,170,90,'+(0.45*flare).toFixed(3)+')');kg2.addColorStop(1,'rgba(255,150,70,0)');
          ctx.fillStyle=kg2;ctx.fillRect(kx-kh,ky-kh,kh*2,kh*2)}
        ctx.globalCompositeOperation='source-over'}
      // the kiln's light reaches its board too: that is where a ready plate goes
      if(ready&&!kept&&!fire){var bx=X(D.nb[0]+D.nb[2]/2),by=Y(D.nb[1]+D.nb[3]/2),br=D.nb[2]*0.66*sc,bg2=ctx.createRadialGradient(bx,by,0,bx,by,br),ba=0.2+0.12*Math.sin(ts*0.004);
        bg2.addColorStop(0,'rgba(255,196,110,'+ba.toFixed(3)+')');bg2.addColorStop(0.6,'rgba(255,186,100,'+(ba*0.5).toFixed(3)+')');bg2.addColorStop(1,'rgba(255,179,107,0)');
        ctx.fillStyle=bg2;ctx.fillRect(bx-br,by-br,br*2,br*2)}
      // the old sun plate beams at a firing: twelve honey rays reach out past its rim as the glaze takes the light
      if(fire&&ft>FT[2]-0.2){var sb2=Math.min(1,(ft-FT[2]+0.2)/0.3)*Math.max(0,Math.min(1,(FT[3]-0.05-ft)/0.35)),sxx=X(D.sun[0]),syy=Y(D.sun[1]),sr0=D.sun[2]*sc,ri3;
        ctx.fillStyle='rgba(224,165,44,'+(0.92*sb2).toFixed(3)+')';
        for(ri3=0;ri3<12;ri3++){var ra3=ri3*Math.PI/6+0.26+0.1*Math.sin(ft*6),c3=Math.cos(ra3),s3=Math.sin(ra3),rA=sr0*1.12,rB=sr0*(1.26+0.34*sb2+(ri3%2?0.12:0)),hw=sr0*0.1;
          ctx.beginPath();ctx.moveTo(sxx+c3*rA-s3*hw,syy+s3*rA+c3*hw);ctx.quadraticCurveTo(sxx+c3*(rA+rB)/2-s3*hw*1.2,syy+s3*(rA+rB)/2+c3*hw*1.2,sxx+c3*rB,syy+s3*rB);ctx.quadraticCurveTo(sxx+c3*(rA+rB)/2+s3*hw*1.2,syy+s3*(rA+rB)/2-c3*hw*1.2,sxx+c3*rA+s3*hw,syy+s3*rA-c3*hw);ctx.closePath();ctx.fill()}}
      // the brush goes into a pot: a ring runs out across the glaze
      if(rip){var ra=(Date.now()-rip.t0)/550;if(ra>=1)rip=null;else{var rpx=X(D.potX[rip.i]),rpy=Y(potY(rip.i)),rk;
        ctx.save();ctx.beginPath();ctx.arc(rpx,rpy,25*sc,0,7);ctx.clip();ctx.lineWidth=1.6*sc;
        for(rk=0;rk<2;rk++){var rr0=(4+24*Math.max(0,ra-rk*0.22))*sc;ctx.strokeStyle='rgba(255,255,255,'+(0.55*(1-ra)).toFixed(3)+')';ctx.beginPath();ctx.arc(rpx+2*sc,rpy-2*sc,rr0,0,7);ctx.stroke()}
        ctx.restore()}}
      if(ftOn&&ftTxt){ctx.font='600 '+Math.max(12,12*sc)+'px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';ctx.textAlign='left';ctx.textBaseline='top';
        ctx.fillStyle='#F5F1E6';ctx.fillRect(6,H-26,ctx.measureText(ftTxt).width+12,20);ctx.fillStyle='#1D46A6';ctx.fillText(ftTxt,12,H-22)}
      if(fire&&gone){
        var rm=15*sc,mx1=X(D.mouth[0]),my1=Y(D.mouth[1]),h0=[X(D.hand[0]),Y(D.hand[1])],h1=[X(D.handK[0]),Y(D.handK[1])],fx,fy,fr2,fe,hk;
        if(ft<FT[2]){
          // the peel carries it up to the mouth, growing small with the distance, and pushes it in; there it stands in the fire
          fe=Math.min(1,(ft-FT[0])/(FT[1]-FT[0]));var f2=fe*fe*(3-2*fe),fb0=ft>FT[1]?1:0;
          // each step away makes it smaller by the same part, as a thing does that is moved away
          fr2=plateR*1.06*Math.pow(rm/(plateR*1.06),f2);hk=0.4*f2+0.6*(plateR*1.06-fr2)/(plateR*1.06-rm);
          fx=pcx+(mx1-pcx)*hk+(fb0?0.5*sc*Math.sin(ft*41):0);fy=pcy+(my1-pcy)*hk-Math.sin(Math.PI*hk)*plateR*0.12;
          drawPeel(fx,fy,fr2/plateR,h0[0]+(h1[0]-h0[0])*f2,h0[1]+(h1[1]-h0[1])*f2,fb0?Math.min(1,(ft-FT[1])/0.25):0);
          plateOn(ctx,fx,fy,fr2,rawC,fire.rot,E.RAWG);
          ctx.save();ctx.globalCompositeOperation='multiply';ctx.beginPath();ctx.arc(fx,fy,fr2*1.075,0,7);ctx.fillStyle='rgba(255,160,84,'+(0.8*hk*hk).toFixed(3)+')';ctx.fill();
          if(inK>0){var kq=(34+3*Math.sin(ft*23))*sc,kf=ctx.createRadialGradient(mx1,my1+6*sc,0,mx1,my1+6*sc,kq);ctx.globalCompositeOperation='lighter';kf.addColorStop(0,'rgba(255,190,104,'+(0.62*inK).toFixed(3)+')');kf.addColorStop(0.6,'rgba(255,140,60,'+(0.34*inK).toFixed(3)+')');kf.addColorStop(1,'rgba(255,120,40,0)');ctx.fillStyle=kf;ctx.fillRect(mx1-kq,my1+6*sc-kq,kq*2,kq*2)}
          ctx.restore();
        }else if(ft>=FT[2]){
          // out of the fire, glazed: the peel brings it up large into the window's light while the wall comes down behind it
          fe=(ft-FT[2])/(FT[3]-FT[2]);var fb=fe-1,f3=1+2.3*fb*fb*fb+1.3*fb*fb,bq=bigXY(),fw2=Math.min(1,fe/0.5),wa=fw2*fw2*(3-2*fw2);
          if(!fire.vw){fire.vw=1;drawView()}
          // the eye goes up to the wall: it comes down over the bench, its foot in shade
          var wy=Math.round(-(1-wa)*viewC.height),eg;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(viewC,0,wy);
          eg=ctx.createLinearGradient(0,wy+viewC.height,0,wy+viewC.height+30*dpr);eg.addColorStop(0,'rgba(20,48,58,0.55)');eg.addColorStop(1,'rgba(20,48,58,0)');ctx.fillStyle=eg;ctx.fillRect(0,wy+viewC.height,viewC.width,30*dpr);ctx.restore();
          bigShade(bq,wa);
          fx=mx1+(bq[0]-mx1)*f3;fy=my1+(bq[1]-my1)*f3;fr2=rm+(bq[2]-rm)*f3;hk=bigHand(bq);
          drawPeel(fx,fy,fr2/plateR,h1[0]+(hk[0]-h1[0])*f3,h1[1]+(hk[1]-h1[1])*f3,Math.max(0,1-fe*1.7));
          plateOn(ctx,fx,fy,fr2,bufC,fire.rot*(1-wa));
          var hot=Math.max(0,1-fe*1.5);
          if(hot>0){ctx.save();ctx.globalCompositeOperation='multiply';ctx.beginPath();ctx.arc(fx,fy,fr2*1.075,0,7);ctx.fillStyle='rgba(255,170,96,'+(0.36*hot).toFixed(3)+')';ctx.fill();
            ctx.globalCompositeOperation='lighter';var hg2=ctx.createRadialGradient(fx,fy,fr2*0.6,fx,fy,fr2*1.5);hg2.addColorStop(0,'rgba(255,170,90,0)');hg2.addColorStop(0.55,'rgba(255,170,90,'+(0.4*hot).toFixed(3)+')');hg2.addColorStop(1,'rgba(255,170,90,0)');
            ctx.fillStyle=hg2;ctx.beginPath();ctx.arc(fx,fy,fr2*1.5,0,7);ctx.fill();ctx.restore()}
          var gl=(fe-0.35)/0.6;
          if(gl>0&&gl<1){ctx.save();ctx.beginPath();ctx.arc(fx,fy,fr2,0,7);ctx.clip();var gx0=fx-fr2*1.6+gl*fr2*3.2,gg=ctx.createLinearGradient(gx0-fr2*0.35,fy-fr2*0.2,gx0+fr2*0.35,fy+fr2*0.2);
            gg.addColorStop(0,'rgba(255,255,255,0)');gg.addColorStop(0.45,'rgba(255,255,255,0.5)');gg.addColorStop(0.55,'rgba(255,255,255,0.12)');gg.addColorStop(0.7,'rgba(255,255,255,0.4)');gg.addColorStop(1,'rgba(255,255,255,0)');
            ctx.fillStyle=gg;ctx.fillRect(fx-fr2,fy-fr2,fr2*2,fr2*2);ctx.restore()}
        }
      }
      // a kept plate rises to its place on the rail
      if(fly){var fq=(Date.now()-fly.t0)/750,e3=1-Math.pow(1-fq,3),tq=slotXY(fly.slot),fr=plateR+(tq[2]-plateR)*e3;
        if(fq>0.84)fr*=1+0.14*Math.sin(Math.PI*(fq-0.84)/0.16);
        smallPlate(ctx,pcx+(tq[0]-pcx)*e3,pcy+(tq[1]-pcy)*e3-Math.sin(Math.PI*fq)*26*sc,fr,fly.ent)}
      // the spin path being drawn
      if(_bwDrawingPath&&_bwCustomPath.length>1){ctx.beginPath();ctx.moveTo(pcx+_bwCustomPath[0].x*plateR,pcy+_bwCustomPath[0].y*plateR);for(var pi=1;pi<_bwCustomPath.length;pi++)ctx.lineTo(pcx+_bwCustomPath[pi].x*plateR,pcy+_bwCustomPath[pi].y*plateR);ctx.strokeStyle='rgba(226,96,31,0.8)';ctx.lineWidth=2.5*sc;ctx.setLineDash([5*sc,5*sc]);ctx.stroke();ctx.setLineDash([])}
      if(drift)drawDrift();
      drawToast();
      _bwRaf=requestAnimationFrame(render);
    }

    // Controls
    var _bwPaths=['circle','custom'];
    var _bwPathIdx=0,_bwCustomPath=[],_bwDrawingPath=false,_bwPathT=0;
    var _bwUserColor=null; // null = a pot, or the drifting colour when pot is -1
    // Draw modes: mandala is the opening one, so the first stroke repeats round the hub
    var _bwMirrors=E.MODES;
    var _bwMirrorIdx=0;

    // TOOLS: one tray with everything, in plain words on white tiles
    panel=document.createElement('div');panel.id='BWtools';panel.className='bwtray';panel.style.display='none';root.appendChild(panel);
    brushEl=document.createElement('div');brushEl.id='BWbrushes';brushEl.className='bwtray';brushEl.style.display='none';root.appendChild(brushEl);
    railEl=document.createElement('div');railEl.id='BWrail';railEl.className='bwtray';railEl.style.display='none';root.appendChild(railEl);
    // the drawer's words are painted by the game's own brush, as the bench's tags are
    var FONT={A:[0.74,[[0.02,1],[0.36,0]],[[0.36,0],[0.72,1]],[[0.17,0.64],[0.58,0.64]]],
      B:[0.66,[[0.06,0],[0.06,1]],[[0.06,0.03],[0.4,0.03],[0.52,0.24],[0.4,0.47],[0.08,0.49]],[[0.08,0.49],[0.48,0.52],[0.6,0.75],[0.46,0.97],[0.06,0.98]]],
      C:[0.66,[[0.6,0.16],[0.38,0],[0.13,0.18],[0.05,0.5],[0.14,0.84],[0.38,1],[0.62,0.84]]],
      D:[0.7,[[0.06,0],[0.06,1]],[[0.06,0.02],[0.42,0.07],[0.62,0.5],[0.42,0.93],[0.06,0.98]]],
      E:[0.58,[[0.06,0],[0.06,1]],[[0.06,0.03],[0.5,0.03]],[[0.06,0.5],[0.42,0.5]],[[0.06,0.97],[0.52,0.97]]],
      F:[0.56,[[0.06,0],[0.06,1]],[[0.06,0.03],[0.5,0.03]],[[0.06,0.5],[0.4,0.5]]],
      G:[0.7,[[0.6,0.16],[0.38,0],[0.13,0.18],[0.05,0.5],[0.14,0.84],[0.38,1],[0.6,0.86],[0.62,0.56]],[[0.36,0.56],[0.64,0.56]]],
      H:[0.66,[[0.06,0],[0.06,1]],[[0.56,0],[0.56,1]],[[0.06,0.5],[0.56,0.5]]],
      I:[0.2,[[0.08,0],[0.08,1]]],
      K:[0.62,[[0.06,0],[0.06,1]],[[0.52,0.02],[0.08,0.58]],[[0.22,0.44],[0.56,1]]],
      L:[0.54,[[0.06,0],[0.06,1]],[[0.06,0.97],[0.5,0.97]]],
      M:[0.86,[[0.05,1],[0.09,0]],[[0.09,0],[0.41,0.8]],[[0.41,0.8],[0.73,0]],[[0.73,0],[0.77,1]]],
      N:[0.68,[[0.06,1],[0.06,0]],[[0.06,0],[0.58,1]],[[0.58,1],[0.58,0]]],
      O:[0.76,[[0.36,0],[0.11,0.16],[0.04,0.5],[0.11,0.84],[0.36,1],[0.61,0.84],[0.68,0.5],[0.61,0.16],[0.4,0],[0.3,0.03]]],
      P:[0.6,[[0.06,0],[0.06,1]],[[0.06,0.03],[0.42,0.04],[0.55,0.27],[0.42,0.5],[0.08,0.54]]],
      Q:[0.76,[[0.36,0],[0.11,0.16],[0.04,0.5],[0.11,0.84],[0.36,1],[0.61,0.84],[0.68,0.5],[0.61,0.16],[0.4,0],[0.3,0.03]],[[0.42,0.7],[0.7,1.06]]],
      R:[0.64,[[0.06,0],[0.06,1]],[[0.06,0.03],[0.42,0.04],[0.55,0.27],[0.42,0.5],[0.08,0.54]],[[0.27,0.53],[0.58,1]]],
      S:[0.62,[[0.54,0.13],[0.32,0],[0.11,0.13],[0.11,0.35],[0.31,0.5],[0.52,0.66],[0.52,0.88],[0.3,1],[0.07,0.87]]],
      T:[0.64,[[0,0.03],[0.62,0.03]],[[0.31,0.03],[0.31,1]]],
      U:[0.68,[[0.06,0],[0.06,0.7],[0.18,0.95],[0.33,1],[0.48,0.95],[0.6,0.7],[0.6,0]]],
      V:[0.7,[[0.02,0],[0.34,1]],[[0.34,1],[0.66,0]]],
      W:[0.9,[[0.02,0],[0.21,1]],[[0.21,1],[0.43,0.25]],[[0.43,0.25],[0.65,1]],[[0.65,1],[0.85,0]]],
      Z:[0.64,[[0.04,0.03],[0.56,0.03]],[[0.56,0.03],[0.05,0.97]],[[0.05,0.97],[0.6,0.97]]],
      J:[0.52,[[0.42,0],[0.42,0.74],[0.3,0.96],[0.14,0.97],[0.03,0.8]]],
      X:[0.66,[[0.04,0],[0.6,1]],[[0.58,0],[0.04,1]]],
      Y:[0.66,[[0.02,0],[0.32,0.52]],[[0.62,0],[0.32,0.52]],[[0.32,0.5],[0.32,1]]],
      ',':[0.2,[[0.1,0.9],[0.11,1.0],[0.04,1.18]]],'.':[0.2,[[0.08,0.94],[0.1,1.0]]],':':[0.2,[[0.08,0.3],[0.1,0.36]],[[0.08,0.9],[0.1,0.96]]],
      '9':[0.62,[[0.5,0.3],[0.34,0.5],[0.14,0.42],[0.1,0.2],[0.26,0.02],[0.44,0.06],[0.52,0.3],[0.5,0.62],[0.36,0.92],[0.12,0.96]]],
      '0':[0.64,[[0.3,0],[0.1,0.16],[0.05,0.5],[0.1,0.84],[0.3,1],[0.5,0.84],[0.55,0.5],[0.5,0.16],[0.33,0],[0.26,0.03]]],
      '1':[0.42,[[0.08,0.22],[0.3,0]],[[0.3,0],[0.3,1]]],
      '2':[0.62,[[0.07,0.2],[0.28,0],[0.5,0.18],[0.42,0.5],[0.06,0.97]],[[0.06,0.97],[0.56,0.97]]],
      '3':[0.6,[[0.08,0.12],[0.28,0],[0.48,0.12],[0.46,0.36],[0.26,0.48]],[[0.26,0.48],[0.5,0.62],[0.5,0.86],[0.28,1],[0.06,0.88]]],
      '4':[0.66,[[0.42,0],[0.05,0.68]],[[0.05,0.68],[0.6,0.68]],[[0.44,0.3],[0.44,1]]],
      '5':[0.6,[[0.5,0.03],[0.12,0.03]],[[0.12,0.03],[0.09,0.45]],[[0.09,0.45],[0.32,0.38],[0.52,0.55],[0.5,0.84],[0.28,1],[0.06,0.88]]],
      '6':[0.62,[[0.5,0.06],[0.26,0.1],[0.1,0.4],[0.07,0.72],[0.2,0.96],[0.36,0.98],[0.52,0.8],[0.48,0.56],[0.3,0.46],[0.1,0.62]]],
      '7':[0.6,[[0.04,0.03],[0.54,0.03]],[[0.54,0.03],[0.22,1]]],
      '8':[0.62,[[0.3,0.48],[0.1,0.3],[0.14,0.08],[0.3,0],[0.46,0.08],[0.5,0.3],[0.3,0.48],[0.08,0.7],[0.12,0.92],[0.3,1],[0.48,0.92],[0.52,0.7],[0.32,0.5]]]};
    var wordPics={},dressed=false,CREAM=[251,248,238];
    function brushWord(text,cream){
      var key=text+(cream?'|c':'');if(wordPics[key]!==undefined)return wordPics[key];
      var h=42,U=0.2,R=h/U,pad=10,col=cream?CREAM:E.POTS[0],lines=text.split('\n'),rows=[],maxW=0,seed=7,i,j,k,m,ch,g,pen,pts,st,len,steps,t,u,f,a,ff,lean,lift,row,x1,y1,out=null;
      for(i=0;i<text.length;i++)seed=(seed*31+text.charCodeAt(i))>>>0;
      function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
      function q(n){return pts[Math.max(0,Math.min(pts.length-1,n))]}
      function cr(d){var p0=q(a-1)[d],p1=q(a)[d],p2=q(a+1)[d],p3=q(a+2)[d];return 0.5*(2*p1+(p2-p0)*ff+(2*p0-5*p1+4*p2-p3)*ff*ff+(3*p1-p0-3*p2+p3)*ff*ff*ff)}
      for(i=0;i<lines.length;i++){
        row=[];pen=0;
        for(j=0;j<lines[i].length;j++){
          ch=lines[i].charAt(j);if(ch===' '){pen+=0.42;continue}
          g=FONT[ch];if(!g){wordPics[key]=null;return null}
          lean=(rnd()-0.5)*0.05;lift=(rnd()-0.5)*0.05;
          for(k=1;k<g.length;k++){
            pts=g[k];st={k:1,z:0,c:col,n:1,m:'freehand',p:[]};len=0;
            for(m=1;m<pts.length;m++)len+=Math.sqrt((pts[m][0]-pts[m-1][0])*(pts[m][0]-pts[m-1][0])+(pts[m][1]-pts[m-1][1])*(pts[m][1]-pts[m-1][1]));
            steps=Math.max(8,Math.round(len*26));t=0;
            for(m=0;m<=steps;m++){
              u=m/steps;f=u*(pts.length-1);a=Math.min(pts.length-2,Math.floor(f));ff=f-a;x1=cr(0);y1=cr(1);
              t+=1000*(len*U/steps)/(0.5+1.6*u*u);
              E.add(st,(pen+x1+(1-y1)*lean)*U,(y1+lift)*U,t,0);
            }
            row.push(st);
          }
          pen+=g[0]+0.14;
        }
        rows.push({s:row,w:(pen-0.14)*h});maxW=Math.max(maxW,(pen-0.14)*h);
      }
      var sv=E.SIZES[0],rim=E.RIM,dry=E.DRY;
      try{
        var c=E.mk(Math.ceil(maxW)+pad*2,pad*2+lines.length*46+(lines.length-1)*10),x=c.getContext('2d');
        E.SIZES[0]=0.34*1.9;E.RIM=1;E.DRY=0;
        for(i=0;i<rows.length;i++)for(j=0;j<rows[i].s.length;j++)E.lay(x,rows[i].s[j],R,pad+(maxW-rows[i].w)/2,pad+i*56,col,true);
        out={u:c.toDataURL(),w:c.width,h:c.height,c:c};
      }catch(e){out=null}
      E.SIZES[0]=sv;E.RIM=rim;E.DRY=dry;
      wordPics[key]=out;return out;
    }
    // a tile keeps its words for a reader and shows them painted; a word the brush cannot spell stays in plain letters
    function dress(b,txt){
      if(!b||/bwp|bww/.test(b.className))return;
      if(typeof txt!=='string')txt=b._t||b.textContent;b._t=txt;
      var w=brushWord(txt,/ on$/.test(b.className)&&!/bwi/.test(b.className));
      if(!w){b.textContent=txt;return}
      b.setAttribute('aria-label',txt.replace('\n',' '));
      b.innerHTML='<img alt="" draggable="false" src="'+w.u+'" width="'+Math.round(w.w/3.2)+'" height="'+Math.round(w.h/3.2)+'">';
    }
    function dressAll(){dressed=true;var bs=panel.getElementsByTagName('button'),i;for(i=0;i<bs.length;i++){dress(bs[i]);if(/bws/.test(bs[i].className))face(bs[i].id)}}
    function BS(id,txt,fn){return '<button class="bwt bwi bws" id="'+id+'" onclick="'+fn+'">'+txt+'</button>'}
    function B(id,txt,fn,on){return '<button class="bwt'+(on?' on':'')+'" id="'+id+'" onclick="'+fn+'">'+txt+'</button>'}
    // a tile with a picture: the picture is a few strokes laid by the game's own brush
    var TILEBG='linear-gradient(#FFFDF6,#EDE5D0)';
    function icon(L,zoom){var u='',z=zoom||1,c;try{c=E.mk(80,80);c.getContext('2d').drawImage(firedAt(L,Math.round(40*z)),40-Math.round(40*z),40-Math.round(40*z));u=c.toDataURL()}catch(e){}return u}
    function arcP(r,a0,a1,n,ox,oy){var p=[],i,a;for(i=0;i<=n;i++){a=(a0+(a1-a0)*i/n)*Math.PI/180;p.push((ox||0)+r*Math.cos(a),(oy||0)+r*Math.sin(a),i*40,0)}return p}
    function waveP(){var p=[],i,u;for(i=0;i<=24;i++){u=i/24;p.push(-0.26+0.52*u,0.1*Math.sin(u*Math.PI*2),i*(i<14?80:26),0)}return p}
    function kindIcon(k){
      if(k===2)return icon([{k:2,z:6,c:E.POTS[1],n:5,m:'radial',p:[0.2,0,0,0,0.5,0,150,0,0.86,0,300,0]}]);
      if(k===3)return icon([{k:3,z:6,c:E.POTS[2],n:1,m:'freehand',p:arcP(0.62,150,390,30)}]);
      return icon([{k:k,z:k?5:7,c:E.POTS[0],n:1,m:'freehand',p:waveP()}],3);
    }
    function petalIcon(n){return icon([{k:2,z:n>8?2:n>4?3:5,c:E.POTS[0],n:n,m:'radial',p:[0.3,0,0,0,0.6,0,150,0,0.88,0,300,0]},{k:3,z:3,c:E.POTS[3],n:1,m:'freehand',p:[0,0,0,0]}])}
    function sizeIcon(){return icon([{k:3,z:brushIdx,c:E.POTS[0],n:1,m:'freehand',p:[0,0,0,0]}],6)}
    // the other ten tiles: small signs painted with the lettering brush on a 40 by 40 tile. A sign is a list of strokes
    // [pot, thickness, x,y, x,y ...]; the brush runs smoothly through the points
    function ar(cx,cy,r,a0,a1){var o=[],i,a;for(i=0;i<=12;i++){a=(a0+(a1-a0)*i/12)*Math.PI/180;o.push(cx+r*Math.cos(a),cy+r*Math.sin(a))}return o}
    var TURN=[[0,0.8].concat(ar(20,20,15,-20,265)),[0,0.8,13,0.5,19.5,5,14.5,10.5]];
    var SIGNS={
      slow:TURN.concat([[1,1.15,13.5,20,26.5,20]]),
      fast:TURN.concat([[1,1.15,13.5,20,26.5,20],[1,1.15,20,13.5,20,26.5]]),
      stop:TURN.concat([[1,1.15,16.5,14,16.5,26],[1,1.15,24,14,24,26]]),
      go:TURN.concat([[2,1,16,13,16,27],[2,1,16,13.5,27,20],[2,1,16,26.5,27,20]]),
      hub:[[0,0.75].concat(ar(20,20,15,-90,270)),[3,0.9].concat(ar(20,20,6,-60,300)),[1,1.9,19.6,20,20.4,20]],
      drawn:[[3,0.95,4,28,9,14,17,12,20,22,26,30,33,24,35,11],[1,1.9,34.8,10,35.2,10]],
      beat0:[[0,2,11.5,30,14,29],[0,0.8,16.5,29,16.5,6],[0,0.95,16.5,7,24,10,27,17]],
      beat1:[[1,2,8.5,31,11,30],[1,2,25.5,28,28,27],[1,0.8,13.5,30,13.5,8],[1,0.8,30.5,27,30.5,5],[1,1.25,13.5,9,30.5,6]],
      snd1:[[0,0.8,5,15,5,25],[0,0.8,5,15,11,15,18,8],[0,0.8,5,25,11,25,18,32],[0,0.8,18,8,18,32],[2,0.8].concat(ar(18,20,8,-42,42)),[2,0.8].concat(ar(18,20,15,-42,42))],
      snd0:[[0,0.8,5,15,5,25],[0,0.8,5,15,11,15,18,8],[0,0.8,5,25,11,25,18,32],[0,0.8,18,8,18,32],[1,1,25,15,35,25],[1,1,35,15,25,25]],
      save:[[0,0.8,6,7,34,7],[0,0.8,34,7,34,33],[0,0.8,34,33,6,33],[0,0.8,6,33,6,7],[3,1.7,14.5,15,15.5,15],[2,1.1,10,28,17,21,21,26,26,18,30,28]],
      rail:[[0,0.8].concat(ar(8.5,21,5.4,-90,270)),[1,0.8].concat(ar(20,21,5.4,-90,270)),[2,0.8].concat(ar(31.5,21,5.4,-90,270)),[3,1.2,3,31,37,31]],
      close:[[1,1.35,9,9,31,31],[1,1.35,31,9,9,31]]};
    function sign(name){
      var g=SIGNS[name],u='',sv=E.SIZES[0],rim=E.RIM,dry=E.DRY,i,m,n,a,f,ff,t,px,py,ox,oy,len,q,st,steps,R=210;
      function cr(d){function v(k){k=Math.max(0,Math.min(n-1,k));return q[2+k*2+d]}var p0=v(a-1),p1=v(a),p2=v(a+1),p3=v(a+2);return 0.5*(2*p1+(p2-p0)*ff+(2*p0-5*p1+4*p2-p3)*ff*ff+(3*p1-p0-3*p2+p3)*ff*ff*ff)}
      try{
        var c=E.mk(80,80),x=c.getContext('2d');E.RIM=1;E.DRY=0;
        for(i=0;i<g.length;i++){
          q=g[i];n=(q.length-2)/2;len=0;for(m=1;m<n;m++)len+=Math.sqrt(Math.pow(q[2+m*2]-q[m*2],2)+Math.pow(q[3+m*2]-q[1+m*2],2));
          st={k:1,z:0,c:E.POTS[q[0]],n:1,m:'freehand',p:[]};steps=Math.max(8,Math.round(len));t=0;
          for(m=0;m<=steps;m++){f=m/steps*(n-1);a=Math.min(n-2,Math.floor(f));ff=f-a;px=cr(0)*2/R;py=cr(1)*2/R;t+=1000*(len*2/R/steps)/0.7;E.add(st,px,py,t,0)}
          E.SIZES[0]=0.646*q[1];E.lay(x,st,R,0,0,st.c,true);
        }
        u=c.toDataURL();
      }catch(e){}
      E.SIZES[0]=sv;E.RIM=rim;E.DRY=dry;return u;
    }
    // the pattern tile shows the pattern itself: one leaf and one dab, repeated the way the wheel will repeat them
    function patternIcon(){var m=_bwMirrors[_bwMirrorIdx];if(m==='freehand')return icon([{k:2,z:7,c:E.POTS[2],n:1,m:m,p:[-0.6,0.3,0,0,0,0,150,0,0.66,-0.3,300,0]},{k:3,z:5,c:E.POTS[1],n:1,m:m,p:[0.3,0.42,0,0]}]);return icon([{k:2,z:4,c:E.POTS[2],n:symmetry,m:m,p:[0.3,0.08,0,0,0.55,0.2,150,0,0.86,0.12,300,0]},{k:3,z:3,c:E.POTS[1],n:symmetry,m:m,p:[0.5,-0.24,0,0]}])}
    function face(id){
      var b=el(id),u;if(!b||!dressed)return;
      u=id==='BWslow'?sign('slow'):id==='BWfast'?sign('fast'):id==='BWfrz'?sign(spinOn?'stop':'go'):id==='BWpath'?sign(_bwPaths[_bwPathIdx]==='custom'?'drawn':'hub'):id==='BWmus'?sign(musicOn?'beat1':'beat0')
        :id==='BWsnd'?sign(sndOn?'snd1':'snd0'):id==='BWsave'?sign('save'):id==='BWshelf'?sign('rail'):id==='BWclose'?sign('close'):id==='BWmir'?patternIcon():'';
      if(u)b.style.backgroundImage='url('+u+'),'+TILEBG;
    }
    function BI(id,txt,fn,on,pic){return '<button class="bwt bwi'+(on?' on':'')+'" id="'+id+'" onclick="'+fn+'" style="background-image:url('+pic+'),'+TILEBG+'">'+txt+'</button>'}
    var ph='<div class="bwr">';
    for(var pi2=0;pi2<5;pi2++)ph+='<button class="bwt bwp'+(pi2===0?' on':'')+'" id="BWpot'+pi2+'" aria-label="'+E.POTNAMES[pi2]+'" style="background:'+E.css(E.POTS[pi2])+'" onclick="_BWPot('+pi2+')"></button>';
    // the sixth pot holds all five: the colour that drifts
    ph+='<button class="bwt bwp" id="BWpot5" aria-label="Drifting color" style="background:conic-gradient('+E.css(E.POTS[0])+','+E.css(E.POTS[2])+','+E.css(E.POTS[3])+','+E.css(E.POTS[1])+','+E.css(E.POTS[4])+','+E.css(E.POTS[0])+')" onclick="_BWPot(-1)"></button></div>'
      +'<div class="bwr">'+BI('BWk0','LINER','_BWKind(0)',0,kindIcon(0))+BI('BWk1','ROUND','_BWKind(1)',1,kindIcon(1))+BI('BWk2','PETAL','_BWKind(2)',0,kindIcon(2))+BI('BWk3','DOT','_BWKind(3)',0,kindIcon(3))+'</div>'
      +'<div class="bwr">'+BI('BWs4','4 PETALS','_BWS(4)',0,petalIcon(4))+BI('BWs8','8 PETALS','_BWS(8)',1,petalIcon(8))+BI('BWs12','12 PETALS','_BWS(12)',0,petalIcon(12))+BI('BWbr','SIZE 4 OF 8','_BWBrush()',0,sizeIcon())+'</div>'
      +'<div class="bwr">'+BS('BWslow','SLOWER','_BWBpm(-10)')+BS('BWfast','FASTER','_BWBpm(10)')+BS('BWfrz','STOP','_BWFreeze()')+BS('BWpath','HUB PATH','_BWPath()')+BS('BWmus','BEAT OFF','_BWMusic()')+'</div>'
      +'<div class="bwr">'+BS('BWmir','MANDALA','_BWMirror()')+BS('BWsnd','SOUND ON','_BWSound()')+BS('BWsave','SAVE','_BWSave()')+BS('BWshelf','RAIL','_BWRail(true)')+BS('BWclose','CLOSE','_BWMore()')+'</div>'
      // for the owner's ear and eye, behind #reel in the address: every sound once, and the time a frame takes
      +(/reel|frame/.test(String(location.hash))?'<div class="bwr">'+B('BWreel','SOUND REEL','_BWReel()')+B('BWft','FRAME TIME','_BWFrameTime()')+'</div>':'');
    panel.innerHTML=ph;
    function el(id){return document.getElementById(id)}
    function lab(id,main,on){var b=el(id);if(b){if(typeof on==='boolean')b.className=b.className.replace(/ on$/,'')+(on?' on':'');if(dressed)dress(b,main!==null?main:null);else if(main!==null)b.textContent=main;if(main!==null&&/bws/.test(b.className))face(id)}return b}
    function potMarks(){for(var i=0;i<6;i++){var b=el('BWpot'+i),on=!_bwUserColor&&((i<5&&pot===i)||(i===5&&pot<0));if(b)b.className='bwt bwp'+(on?' on':'')}bgDirty=true}
    // THE BRUSHES: a touch on the jar lays them all out, each with the mark it makes in the colour in hand; one tap picks and
    // puts them away. Upright they come up from the foot, sideways they lie on the right half, so the pots stay in reach
    function brushesOpen(){return !!brushEl&&brushEl.style.display!=='none'}
    // one mark, painted by the plate's own brush at the size it has on the plate (a kind whose widest mark is taller than its
    // tile is drawn smaller, all its sizes by the same share)
    function mark(x,k,z,cx,cy,len,room){
      var big=(k===2?0.42:0.24)*plateR,f=Math.min(1,room/big),R2=plateR*dpr*f,L2=len*dpr/R2,n=Math.ceil(len*dpr*1.4),m=E.mk(n,n),p=[],i,q,ox=0,oy=0.6;
      // the fat sizes are pulled shorter, so the whole mark stands inside its tile
      if(k!==2)L2*=Math.max(0.3,1+(8-big*f*E.SIZES[z]/E.SIZES[7])/len);
      // a petal's own mark is the short pull: one teardrop lying across its tile
      if(k===2&&len<=room*1.6){q=Math.min(0.15+0.1*E.SIZES[z],L2);ox=0.3+q/2;oy=0;p.push(0.3,0,0,0,ox,0,60,0,0.3+q,0,120,0)}
      else for(i=0;i<=24;i++){q=i/24;p.push((0.5-q)*L2,0.6+(k===2?0.016:0.03)*Math.sin(q*Math.PI*2)*Math.min(1,L2/0.4),i*12,0)}
      // a row of dots ends where the next one would not fit, so the row is set in the middle of its tile
      if(k===3){var ds=E.geom({k:3,z:z,p:p,v:2},R2).dots,lo=9,hi=-9;for(i=0;i<ds.length;i+=3){lo=Math.min(lo,ds[i]-ds[i+2]);hi=Math.max(hi,ds[i]+ds[i+2])}ox=(lo+hi)/2}
      E.paint(m.getContext('2d'),{k:k,z:z,c:curColor(),n:1,m:'freehand',p:p,v:2},R2,n/2-ox*R2,n/2-oy*R2,E.raw(curColor()));
      x.drawImage(m,cx*dpr-n/2,cy*dpr-n/2)}
    function brushMarks(){
      if(!brushesOpen())return;
      var w=Math.floor(((D.side?W*0.5-18:Math.min(W-16,440))-24)/4),hz=D.side?Math.max(48,Math.min(84,Math.floor((H-246)/2))):62,hk=112,i,c,x,b,sc2=0.54,t=[[15,178],[18,180],[17,183],[30,168]];
      for(i=0;i<4;i++){b=el('BWb'+i);c=b.getElementsByTagName('canvas')[0];c.width=w*dpr;c.height=hk*dpr;c.style.width=w+'px';c.style.height=hk+'px';x=c.getContext('2d');
        mark(x,i,brushIdx,w/2,hk-22,w-(i===2?22:26),34);
        if(img.brush.ok){var bw=img.brush.el.width/4,u2=sc2*144/bw,tx=i===3?30:20;x.drawImage(dipped(i,curColor()),(tx-t[i][0]*sc2)*dpr,(hk-22-t[i][1]*sc2)*dpr,bw*u2*dpr,img.brush.el.height*u2*dpr)}
        b.className='bwt bwb'+(i===kind?' on':'')}
      for(i=0;i<8;i++){b=el('BWz'+i);c=b.getElementsByTagName('canvas')[0];c.width=w*dpr;c.height=hz*dpr;c.style.width=w+'px';c.style.height=hz+'px';
        mark(c.getContext('2d'),kind,i,w/2,hz/2-1,w-24,hz-16);b.className='bwt bwz'+(i===brushIdx?' on':'')}
    }
    window._BWBrushes=function(on){
      if(!brushEl)return;if(on===undefined)on=!brushesOpen();
      if(!on){brushEl.style.display='none';return}
      if(cur)endStroke();panel.style.display='none';drawer();
      if(!brushEl.firstChild){var h='<div class="bwr">',i,w,q=['LINER','ROUND','PETAL','DOT'];
        for(i=0;i<4;i++){w=brushWord(q[i]);h+='<button class="bwt bwb" id="BWb'+i+'" aria-label="'+q[i]+' BRUSH" onclick="_BWPick('+i+')"><canvas></canvas>'+(w?'<img alt="" draggable="false" src="'+w.u+'" width="'+Math.round(w.w/2.7)+'" height="'+Math.round(w.h/2.7)+'">':q[i])+'</button>'}
        for(i=0;i<8;i++)h+=(i%4?'':'</div><div class="bwr">')+'<button class="bwt bwz" id="BWz'+i+'" aria-label="SIZE '+(i+1)+'" onclick="_BWPick(-1,'+i+')"><canvas></canvas></button>';
        brushEl.innerHTML=h+'</div>'}
      brushEl.style.display='';brushMarks();
    };
    window._BWPick=function(k,z){if(k>=0){window._BWKind(k);say(KINDNAMES[kind])}else window._BWBrush(z);snd('jar');window._BWBrushes(false)};
    window._BWPot=function(i){_bwUserColor=null;pot=(i>=0&&i<5)?i:-1;potMarks()};
    // One control, two steps: keep the picture, then start a fresh bloom.
    window._BWKeep=function(){
      if(kept){window._BWClear();say('A fresh plate');return}
      if(window._BWSave()){
        // the fire brings the true colour: the kept plate stays as it came out
        for(var i=0;i<list.length;i++)list[i].f=1;
        // the raw plate is set aside while the kiln's glow crosses it; the plate takes its place on the rail's list
        rawX.save();rawX.setTransform(1,0,0,1,0,0);rawX.globalCompositeOperation='copy';rawX.drawImage(bufC,0,0);rawX.restore();
        prevOK=false;E.relay(bufX,list,opts());wetT=0;
        if(!plateId)plateId=Date.now();shelfPut();pending=true;kept=true;bgDirty=true;load(D.side?'wallS':'wall');
        // the words come last: after the firing, not over it
        if(calm){snd('ring');say('On your rail, and saved as a picture.')}else{fire={t0:Date.now(),rung:0,flip:0,down:0};snd('kiln')}}
    };
    window._BWMore=function(){
      window._BWBrushes(false);
      var show=panel.style.display==='none';
      if(show&&!dressed)dressAll();
      panel.style.display=show?'':'none';drawer();
    };
    window._BWS=function(n){symmetry=n;lab('BWs4',null,n===4);lab('BWs8',null,n===8);lab('BWs12',null,n===12);face('BWmir')};
    window._BWBpm=function(d){bpm=Math.max(50,Math.min(160,bpm+d));beatInt=60/bpm;say(bpm<=50?'As slow as it goes':bpm>=160?'As fast as it goes':(d<0?'Slower':'Faster'))};
    window._BWMusic=function(){musicOn=!musicOn;lab('BWmus',musicOn?'BEAT ON':'BEAT OFF',musicOn);
      if(musicOn){if(!aCtx)initAudio();else{nextBT=aCtx.currentTime+0.1;scheduleBeat()}}
      if(!musicOn&&schTimer)clearTimeout(schTimer);if(mGain)mGain.gain.value=musicOn?0.3:0};
    // _BWBrush still steps through the eight sizes; _BWKind picks the brush
    window._BWBrush=function(n){brushIdx=typeof n==='number'?Math.max(0,Math.min(E.SIZES.length-1,n|0)):(brushIdx+1)%E.SIZES.length;var sb=lab('BWbr','SIZE '+(brushIdx+1)+' OF 8');if(sb)sb.style.backgroundImage='url('+sizeIcon()+'),'+TILEBG};
    window._BWKind=function(k){kind=(typeof k==='number')?((k%4)+4)%4:(kind+1)%4;for(var i=0;i<4;i++)lab('BWk'+i,null,i===kind);bgDirty=true};
    window._BWColor=function(c){_bwUserColor=c;potMarks()};
    window._BWMirror=function(){
      _bwMirrorIdx=(_bwMirrorIdx+1)%_bwMirrors.length;
      lab('BWmir',(MODENAMES[_bwMirrors[_bwMirrorIdx]]||'').replace('KALEIDOSCOPE','KALEIDO').replace('FREEHAND','FREE'),_bwMirrorIdx!==0);
      // the tile says what its pattern does, in plain words
      say({mandala:'Mandala: repeats round the hub, half mirrored',freehand:'Free: one stroke, no repeats',radial:'Radial: repeats round the hub',kaleidoscope:'Kaleidoscope: every repeat has a mirror twin',horizontal:'Mirror: left and right match',quad:'Quad: all four corners match'}[_bwMirrors[_bwMirrorIdx]]||'');
    };
    window._BWPath=function(){
      _bwPathIdx=(_bwPathIdx+1)%_bwPaths.length;_bwPathT=0;
      var p=_bwPaths[_bwPathIdx];
      lab('BWpath',p==='custom'?'MY PATH':'HUB PATH',p==='custom');
      if(p==='custom'){_bwCustomPath=[];_bwDrawingPath=true;panel.style.display='none';drawer();say('Draw a path on the plate for the hub to follow')}
      else{_bwDrawingPath=false;offX=0;offY=0;say('The hub is back in the middle')}
    };
    window._BWFreeze=function(){spinOn=!spinOn;lab('BWfrz',spinOn?'STOP':'GO',!spinOn);say(spinOn?'Spinning':'Frozen, save when you like')};
    window._BWClear=function(){
      // a wiped plate can come back with UNDO, until the next stroke
      trash=(list.length&&!kept)?{list:list,strokes:strokes,ink:ink,ready:ready,id:plateId}:null;
      // a fired plate leaves the wheel for the rail; the blank under it is ready at once
      if(pending){if(kept&&shelf.length&&!calm)fly={t0:Date.now(),ent:shelf[shelf.length-1],slot:Math.min(shelf.length-1,2)};else pending=false}
      fire=null;flown=false;plateId=0;
      list=[];cur=null;drawing=false;prevOK=false;wetT=0;if(bufX){bufX.save();bufX.setTransform(1,0,0,1,0,0);bufX.clearRect(0,0,S,S);bufX.restore()}liveDirty=true;
      rotAngle=0;wv=0;strokes=0;ink=0;ready=false;kept=false;bgDirty=true;_bwCustomPath=[];_bwDrawingPath=false;_bwPathIdx=0;_bwPathT=0;offX=0;offY=0;lab('BWpath','HUB PATH',false);
      say(trash?'Plate wiped. UNDO brings it back.':'Canvas cleared')};
    // The kept picture: the list laid again at 1440 px whatever the phone
    function rrect(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
    // A wall of pale tiles lit from the upper left, the glaze rolling over each edge
    function wallTiles(sx,w,h,T,ox,oy){
      var f=T/360,i,j,g,ni=Math.ceil((w-ox)/T)+1,nj=Math.ceil((h-oy)/T)+1;
      sx.fillStyle='#A9B6B1';sx.fillRect(0,0,w,h);
      for(i=0;i<ni;i++)for(j=0;j<nj;j++){
        var tv=((i*7+j*13)%5-2)*2,x0=ox+i*T+5*f,y0=oy+j*T+5*f,tw=T-10*f;
        g=sx.createLinearGradient(x0,y0,x0+tw,y0+tw);
        g.addColorStop(0,'rgb('+(228+tv)+','+(236+tv)+','+(232+tv)+')');g.addColorStop(1,'rgb('+(208+tv)+','+(220+tv)+','+(217+tv)+')');
        sx.fillStyle=g;rrect(sx,x0,y0,tw,tw,16*f);sx.fill();
        sx.lineWidth=5*f;sx.lineCap='round';
        sx.strokeStyle='rgba(255,255,255,0.6)';sx.beginPath();sx.moveTo(x0+9*f,y0+tw-22*f);sx.lineTo(x0+9*f,y0+20*f);sx.quadraticCurveTo(x0+9*f,y0+9*f,x0+20*f,y0+9*f);sx.lineTo(x0+tw-22*f,y0+9*f);sx.stroke();
        sx.strokeStyle='rgba(52,88,96,0.2)';sx.beginPath();sx.moveTo(x0+tw-9*f,y0+22*f);sx.lineTo(x0+tw-9*f,y0+tw-20*f);sx.quadraticCurveTo(x0+tw-9*f,y0+tw-9*f,x0+tw-20*f,y0+tw-9*f);sx.lineTo(x0+22*f,y0+tw-9*f);sx.stroke();
      }
    }
    // A fired plate hung on that wall: its shade, its lip turned to the light, the well, the paint, the window on the glaze
    // THE PEEL. A long wooden pole with an iron cradle at its end (tools/bloomwheel/bench.py, MODE=peel) slides under the
    // plate and carries it: x, y the middle of the cradle, k its size (1 is the plate on the wheel), hx, hy the hand that
    // holds the pole, off the screen's foot. The far end is the smaller one. hot 0 to 1: the iron takes the fire's colour
    var peelHot=null;
    function drawPeel(x,y,k,hx,hy,hot){
      var im=img.peel||NOPIC;if(!im.ok||k<=0)return;
      var u=k*sc*(D.pr/167),dx=hx-x,dy=hy-y,L=Math.sqrt(dx*dx+dy*dy),s0=250*u,a0=11*u,a1=15*sc,g,q;
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx)-Math.PI/2);
      ctx.shadowColor='rgba(24,40,46,0.42)';ctx.shadowBlur=(4+9*k)*sc*dpr;ctx.shadowOffsetX=(3+8*k)*sc*dpr;ctx.shadowOffsetY=(4+12*k)*sc*dpr;
      if(L>s0){
        ctx.beginPath();ctx.moveTo(-a0,s0);ctx.lineTo(a0,s0);ctx.lineTo(a1,L);ctx.lineTo(-a1,L);ctx.closePath();
        g=ctx.createLinearGradient(-a1,0,a1,0);g.addColorStop(0,'#A8763F');g.addColorStop(0.2,'#E3B878');g.addColorStop(0.42,'#D29F5C');g.addColorStop(0.75,'#9A6731');g.addColorStop(1,'#5E3B1C');ctx.fillStyle=g;ctx.fill();
        ctx.shadowColor='transparent';
        // the grain runs with the pole, and the end nearest the iron is browned by the fire
        ctx.strokeStyle='rgba(84,48,20,0.3)';ctx.lineWidth=Math.max(0.6,1.1*sc);ctx.beginPath();
        for(q=-1;q<=1;q++){ctx.moveTo(a0*(q*0.5+0.12),s0);ctx.lineTo(a1*(q*0.5+0.18),L)}ctx.stroke();
        g=ctx.createLinearGradient(0,s0,0,s0+190*u);g.addColorStop(0,'rgba(52,28,14,0.62)');g.addColorStop(1,'rgba(52,28,14,0)');
        ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-a0,s0);ctx.lineTo(a0,s0);ctx.lineTo(a1,L);ctx.lineTo(-a1,L);ctx.closePath();ctx.fill();
        ctx.shadowColor='rgba(24,40,46,0.42)';
      }
      var ik=im.el.height/560;ctx.drawImage(im.el,0,0,im.el.width,468*ik,-210*u,-209*u,420*u,468*u);
      if(hot>0.01){
        if(!peelHot){peelHot=E.mk(210,280);var hp=peelHot.getContext('2d');hp.drawImage(im.el,0,0,im.el.width,468*ik,0,0,210,234);hp.globalCompositeOperation='source-atop';
          g=hp.createLinearGradient(0,30,0,215);g.addColorStop(0,'rgba(255,176,84,0.95)');g.addColorStop(0.55,'rgba(240,96,36,0.8)');g.addColorStop(1,'rgba(150,40,20,0)');hp.fillStyle=g;hp.fillRect(0,0,210,280)}
        ctx.shadowColor='transparent';ctx.globalAlpha=hot;ctx.drawImage(peelHot,-210*u,-209*u,420*u,560*u)}
      ctx.restore();
    }
    function bigHand(b){return [b[0]+W*0.07,H+90*sc]}
    function plateOn(sx,c,cy,R,pl,rot,gl){
      var f=R/576,g;
      sx.save();sx.shadowColor='rgba(24,56,68,0.55)';sx.shadowBlur=70*f;sx.shadowOffsetX=30*f;sx.shadowOffsetY=42*f;
      sx.beginPath();sx.arc(c,cy,R*1.075,0,Math.PI*2);sx.fillStyle='#EDE8D9';sx.fill();sx.restore();
      g=sx.createLinearGradient(c-R,cy-R,c+R,cy+R);g.addColorStop(0,'#FFFDF6');g.addColorStop(1,'#D6D2C3');
      sx.beginPath();sx.arc(c,cy,R*1.075,0,Math.PI*2);sx.fillStyle=g;sx.fill();
      g=sx.createLinearGradient(c-R,cy-R,c+R,cy+R);g.addColorStop(0,'#CFCBBD');g.addColorStop(0.5,'#EFEBDD');g.addColorStop(1,'#FFFDF6');
      sx.beginPath();sx.arc(c,cy,R*1.014,0,Math.PI*2);sx.fillStyle=g;sx.fill();
      sx.beginPath();sx.arc(c,cy,R,0,Math.PI*2);sx.fillStyle='#F7F3E8';sx.fill();
      if(rot){sx.save();sx.translate(c,cy);sx.rotate(rot);sx.drawImage(pl,-R,-R,R*2,R*2);sx.restore()}else sx.drawImage(pl,c-R,cy-R,R*2,R*2);
      E.light(sx,pl,c,cy,R,rot||0,gl===undefined?1:gl,{px:sx===ctx?R*2*dpr:R*2});
      sx.save();sx.beginPath();sx.arc(c,cy,R,0,Math.PI*2);sx.clip();
      g=sx.createRadialGradient(c-R*0.35,cy-R*0.4,R*0.2,c,cy,R*1.05);
      g.addColorStop(0,'rgba(255,255,255,0.1)');g.addColorStop(0.6,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(30,60,70,0.17)');
      sx.fillStyle=g;sx.fillRect(c-R,cy-R,R*2,R*2);
      sx.translate(c-R*0.46,cy-R*0.52);sx.rotate(-0.5);sx.fillStyle='rgba(255,255,255,0.24)';
      rrect(sx,-R*0.15,-R*0.1,R*0.14,R*0.2,22*f);sx.fill();rrect(sx,R*0.01,-R*0.1,R*0.14,R*0.2,22*f);sx.fill();
      sx.restore();
    }
    function firedAt(L,R){var pl=E.mk(R*2,R*2);E.relay(pl.getContext('2d'),L,{R:R,cx:R,cy:R,scr:E.mk(R*2,R*2),pool:E.mk(R*2,R*2),fired:true});return pl}
    // The kept picture: the fired plate on the wall of tiles, painted again
    // from the stroke list at 1440 px (never a copy of the screen).
    function keptPicture(L){
      var N=1440,sc2=E.mk(N,N),sx=sc2.getContext('2d'),R=Math.round(N*0.4),c=N/2;
      wallTiles(sx,N,N,360,-180,-180);            // a whole tile behind the plate's middle, so no joint runs through the mark
      plateOn(sx,c,c,R,firedAt(L||list,R));
      var mk=brushWord('BLOOM WHEEL, LUCID WINDS');
      if(mk&&mk.c){var mw=520,mh=mw*mk.h/mk.w;sx.globalAlpha=0.8;sx.drawImage(mk.c,c-mw/2,N-46-mh/2,mw,mh);sx.globalAlpha=1}
      delete E._lc[R*2];
      return sc2;
    }
    // THE RAIL, large: the wall above the bench, baked once (tools/bloomwheel/wall.py). Twelve white plates stand on
    // its rails; the page lays only the paint of each kept plate on its plate, so the paint sits in that plate's own
    // light, shine and shadow, behind the rail's lip
    function drawView(){
      viewDirty=false;var V=D.side?VS:VU,u=dpr,vx=viewC.getContext('2d'),wi=img[D.side?'wallS':'wall']||NOPIC,i,cols=V.px.length,r=V.pr*vs*u,rp=r*0.93;
      vx.setTransform(1,0,0,1,0,0);vx.globalCompositeOperation='source-over';vx.fillStyle='#CFDAD6';vx.fillRect(0,0,viewC.width,viewC.height);
      if(wi.ok)vx.drawImage(wi.el,VX(V,0)*u,VY(V,0)*u,V.fw*vs*u,V.fh*vs*u);
      viewHits=[];
      for(i=0;i<12;i++){var c0=VX(V,V.px[i%cols])*u,rw=Math.floor(i/cols),c1=VY(V,V.py[rw])*u;
        viewHits.push({x:c0/u,y:c1/u,r:Math.max(24,V.pr*vs),i:i});
        if(shelf[i]&&wi.ok&&!(arriving&&arriving.i===i)&&!(fire&&i===shelf.length-1)&&i!==big&&!(shut&&shut.i===i)){vx.save();vx.beginPath();vx.rect(c0-r*1.1,c1-r*1.1,r*2.2,VY(V,V.lip[rw])*u-(c1-r*1.1));vx.clip();
          vx.globalCompositeOperation='multiply';vx.drawImage(thumbOf(shelf[i]),c0-rp,c1-rp,rp*2,rp*2);vx.globalCompositeOperation='source-over';E.light(vx,thumbOf(shelf[i]),c0,c1,rp,0,1,{px:rp*2});vx.restore()}
        // a place not yet filled holds a plate turned to the wall: only fired plates show their faces
        else if(!shelf[i]&&wi.ok){vx.save();vx.beginPath();vx.rect(c0-r*1.1,c1-r*1.1,r*2.2,VY(V,V.lip[rw])*u-(c1-r*1.1));vx.clip();backMark(vx,c0,c1,r,i);vx.restore()}}
    }
    // A plate still to earn stands with its face to the wall: each glaze a little its own, the back swelling
    // toward the room, the foot ring of bare clay it stood on in the kiln, and its number brushed inside the ring
    var BACKT=['rgb(246,236,210)','rgb(240,204,186)','rgb(204,222,210)','rgb(204,214,232)','rgb(242,214,158)'];
    function backMark(x,cx0,cy0,r,i){
      var g,fr=r*(0.42+0.06*((i*5)%4)),lw=r*(0.07+0.012*((i*3)%3));
      x.save();x.globalCompositeOperation='multiply';
      x.fillStyle=BACKT[(i*3+1)%5];x.beginPath();x.arc(cx0,cy0,r*0.99,0,7);x.fill();
      g=x.createRadialGradient(cx0-r*0.22,cy0-r*0.26,r*0.1,cx0,cy0,r);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(0.72,'rgba(40,70,84,0.08)');g.addColorStop(1,'rgba(40,70,84,0.3)');
      x.fillStyle=g;x.beginPath();x.arc(cx0,cy0,r*0.99,0,7);x.fill();
      x.strokeStyle='rgb(216,180,146)';x.lineWidth=lw;x.beginPath();x.arc(cx0,cy0,fr,0,7);x.stroke();
      x.restore();
      x.lineCap='round';x.lineWidth=Math.max(0.8,r*0.028);
      x.strokeStyle='rgba(255,255,255,0.75)';x.beginPath();x.arc(cx0,cy0,fr+lw*0.55,Math.PI*0.95,Math.PI*1.55);x.stroke();
      x.strokeStyle='rgba(24,56,68,0.42)';x.beginPath();x.arc(cx0,cy0,fr+lw*0.62,-0.08*Math.PI,Math.PI*0.6);x.stroke();
      x.strokeStyle='rgba(24,56,68,0.3)';x.beginPath();x.arc(cx0,cy0,fr-lw*0.6,Math.PI*0.95,Math.PI*1.55);x.stroke();
      var w=brushWord(String(i+1));
      if(w&&w.c){var hh=Math.min(r*(0.5+0.05*((i*3)%3)),fr*1.15),ww=hh*w.w/w.h;x.save();x.translate(cx0,cy0);x.rotate(((i*37)%7-3)*0.05);x.globalAlpha=0.84;x.globalCompositeOperation='multiply';x.drawImage(w.c,-ww/2,-hh/2,ww,hh);x.restore()}
    }
    // one plate taken down to look at: the wall falls into shade and the plate comes forward from its place (e 0 to 1)
    function bigXY(){var V=D.side?VS:VU,aw=D.side?VX(V,V.stack):W,R=D.side?Math.min(aw*0.4,H*0.36):Math.min(W*0.4,(H-84)*0.38);return [aw/2,D.side?H/2-R*0.03:(H-84)/2+8,R]}
    function bigShade(b,e){var vg=ctx.createRadialGradient(b[0],b[1],b[2]*0.9,b[0],b[1],Math.max(W,H)*0.75);vg.addColorStop(0,'rgba(22,60,74,'+(0.3*e).toFixed(3)+')');vg.addColorStop(1,'rgba(12,38,50,'+(0.66*e).toFixed(3)+')');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H)}
    function drawBig(i,e,k,sh,rot,peel){
      var V=D.side?VS:VU,cols=V.px.length,x0=VX(V,V.px[i%cols]),y0=VY(V,V.py[Math.floor(i/cols)]),r0=V.pr*vs*0.93,b=bigXY(),Rp=Math.round(b[2]*dpr);
      if(!bigPl||bigPl.id!==shelf[i].id||bigPl.R!==Rp)bigPl={id:shelf[i].id,R:Rp,c:firedAt(shelf[i].list,Rp)};
      bigShade(b,sh===undefined?e:sh);
      if(peel!==undefined){var bh=bigHand(b),px2=x0+(b[0]-x0)*e,py2=y0+(b[1]-y0)*e,pvx=bh[0]-px2,pvy=bh[1]-py2,pd=peel*peel;drawPeel(px2+pvx*pd,py2+pvy*pd,(r0+(b[2]-r0)*e)/plateR,bh[0]+pvx*pd,bh[1]+pvy*pd,0)}
      plateOn(ctx,x0+(b[0]-x0)*e,y0+(b[1]-y0)*e,(r0+(b[2]-r0)*e)*(k||1),bigPl.c,rot||0);
    }
    // the firing is over: the wall takes the plate
    function arrive(){
      if(cur)endStroke();drawing=false;grab=false;panel.style.display='none';window._BWBrushes(false);drawer();
      flown=true;view='rail';big=-1;shut=null;viewDirty=true;viewT0=Date.now()-1000;arriving={i:shelf.length-1,t0:Date.now()};toast='';load(D.side?'wallS':'wall');railTray();
    }
    function WB(id,row,one,name,fn){return '<button class="bwt bww'+(one?' bww1':'')+'" id="'+id+'" aria-label="'+name+'" onclick="'+fn+'" style="background-image:radial-gradient(circle at 11px 50%,#C9D2D0 0,#8E9A9A 2.2px,rgba(30,52,60,0.55) 3.1px,rgba(30,52,60,0) 4.2px),url('+ART+PIC.words+'.webp),'+TILEBG+';background-position:0 0,50% '+((one?-5.5:3.4)-row*(one?67:49.2)).toFixed(1)+'px,0 0"></button>'}
    function railTray(){
      railEl.innerHTML='<div class="bwr'+((view==='big'||(kept&&!flown))?'':' one')+'">'+(view==='big'?WB('BWrs',1,0,'SAVE IMAGE','_BWRailSave()')+WB('BWrp',2,0,'PAINT LIKE THIS','_BWRailLike()')+WB('BWrk',3,0,'BACK','_BWRailBack()'):(kept&&flown)?WB('BWrn',5,0,'NEW BLOOM','_BWRailNew()'):kept?WB('BWrn',5,0,'NEW BLOOM','_BWRailNew()')+WB('BWrk',4,0,'BACK TO THE BENCH','_BWRail(false)'):(D.side?WB('BWrk',4,0,'BACK TO THE BENCH','_BWRail(false)'):WB('BWrk',0,1,'BACK TO THE BENCH','_BWRail(false)')))+'</div>';
      railEl.style.width=D.side?Math.max(120,Math.floor(W-VX(VS,VS.stack)))+'px':'';railEl.style.display='';
    }
    // The rail's own controls pay nothing and call no Sunbeam line
    window._BWRail=function(on){
      if(on===false||(view&&on!==true)){view=null;big=-1;shut=null;arriving=null;fresh=null;poke=null;railEl.style.display='none';bgDirty=true;if(kept&&flown){pending=false;window._BWClear();say('A fresh plate')}return}
      if(fire){fire=null;flown=true}
      if(cur)endStroke();drawing=false;grab=false;panel.style.display='none';window._BWBrushes(false);drawer();view='rail';big=-1;shut=null;arriving=null;viewDirty=true;viewT0=Date.now();load(D.side?'wallS':'wall');railTray();snd('tag');
      say(shelf.length?'Your fired plates. Tap one to take it down.':'Fired plates will stand here.');
    };
    window._BWRailPick=function(i){if(i>=0&&i<shelf.length){view='big';big=i;bigT0=Date.now();shut=null;fresh=null;viewDirty=true;railTray();toast='';snd('clink')}};
    window._BWRailBack=function(){if(view==='big'&&!calm)shut={i:big,t0:Date.now()};view='rail';big=-1;viewDirty=true;railTray();snd('set')};
    // a fresh plate straight from the wall: the same step as the kiln's board when it says NEW BLOOM
    window._BWRailNew=function(){window._BWRail(false);if(kept){window._BWClear();say('A fresh plate')}};
    window._BWRailSave=function(){
      var ent=shelf[big];if(!ent)return false;
      var lk=document.createElement('a');lk.download='bloom-wheel-'+Date.now()+'.png';lk.href=keptPicture(ent.list).toDataURL('image/png');lk.click();
      say('Saved again');return true;
    };
    window._BWRailLike=function(){
      var ent=shelf[big];if(!ent)return false;var s0=ent.list[0],had=list.length&&!kept,i;
      window._BWRail(false);window._BWClear();window._BWS(ent.n===4||ent.n===12?ent.n:8);window._BWKind(s0.k);
      for(i=0;i<5;i++)if(E.POTS[i][0]===s0.c[0]&&E.POTS[i][1]===s0.c[1]&&E.POTS[i][2]===s0.c[2])window._BWPot(i);
      say(had?'A fresh plate. UNDO brings the old one back.':'A fresh plate, '+symmetry+' petals');return true;
    };
    // A kept plate is cheered by the workshop's own petals: a few dabs and petals of the plate's own colours, laid by
    // the same brush, drift down over the bench. The shell's shower is made of picture characters, which a phone may not
    // have (it then shows an empty box), so on this page the shell is told the cheer has been taken care of.
    var drift=null;
    function driftArt(){
      var cs=[],i,c,seen={},a=[];
      for(i=0;i<list.length&&cs.length<4;i++){c=list[i].c;if(c&&!seen[c.join()]){seen[c.join()]=1;cs.push(c)}}
      if(!cs.length)cs=[E.POTS[0],E.POTS[1]];
      for(i=0;i<4;i++)a.push(firedAt([i===2?{k:3,z:7,c:cs[i%cs.length],n:1,m:'freehand',p:[0,0,0,0]}:{k:2,z:7,c:cs[i%cs.length],n:1,m:'freehand',p:[-0.7,0.06*(i-1),0,0,-0.1,0,140,0,0.72,0.05*i,300,0]}],Math.round(26*sc*dpr)));
      return a;
    }
    function cheer(){if(!calm&&ctx&&sc)drift={t0:Date.now(),a:driftArt()};return true}
    (function(){
      var T=window.LW_TABLE,was=T&&T.win,mine=function(){return _a==='bloomwheel'?cheer():(was?was.apply(T,arguments):false)};
      if(!T)T=window.LW_TABLE={};
      T.win=mine;
    })();
    function drawDrift(){
      var q=(Date.now()-drift.t0)/2600,i,u,x,y,w,a,s0,im;if(q>=1||q<0){drift=null;return}
      for(i=0;i<16;i++){
        u=(q*1.25-(i*7%16)*0.016);if(u<=0||u>=1)continue;
        im=drift.a[i%4];s0=(0.62+0.38*((i*5%7)/6))*im.width/dpr;
        x=W*((i*0.618+0.09)%1)+Math.sin(u*5+i*1.7)*22*sc;y=-20*sc+(H*(0.62+0.36*((i*3%8)/7)))*(0.35*u+0.65*u*u)*1.05;
        w=0.45+0.55*Math.abs(Math.cos(u*6+i));a=Math.min(1,(1-u)*4);
        ctx.save();ctx.translate(x,y);ctx.rotate(i*2.1+u*(i%2?2.4:-2.1));ctx.scale(1,w);ctx.globalAlpha=a;ctx.drawImage(im,-s0/2,-s0/2,s0,s0);ctx.restore();
      }
    }
    // Track whether this session has already minted a hash so save can't
    // be tap-farmed for unlimited Sunbeams. Same pattern as pixelgarden.
    var _bwWonThisSession=false;
    window._BWSave=function(){
      if(strokes<=0||!list.length){say('Draw something first');return;}
      var g=window._lwArtSaveGate&&window._lwArtSaveGate('bloomwheel');
      if(g&&!g.allow){say('Save again in '+g.secs+'s');return;}
      var pic=keptPicture(list);
      var lk=document.createElement('a');lk.download='bloom-wheel-'+Date.now()+'.png';lk.href=pic.toDataURL('image/png');lk.click();
      _playWin();say('Mandala saved');
      if(g&&g.firstWin){_e('game_win');_sr('bloomwheel',{w:true,s:Math.round((Date.now()-startT)/1000)});}
      else _e('milestone');
      return true;
    };
    // for the checks in tools/bloomwheel: where every control is, and how the plate stands
    // the wall's twelve places, for the tools: where each is on the bench's canvas
    window._BWPlaces=function(){return view?viewHits.slice():[]};
    window._BWBoxes=function(){
      var r=root.getBoundingClientRect(),o=[],i;
      function add(n,b){o.push({name:n,x:r.left+X(b[0]),y:r.top+Y(b[1]),w:b[2]*sc,h:b[3]*sc})}
      for(i=0;i<5;i++)add('pot '+E.POTNAMES[i],[D.potX[i]-D.potR,potY(i)-D.potR,D.potR*2,D.potR*2]);
      add('jar of brushes',D.jar);add('TOOLS',D.tools);add('UNDO',D.undo);add('CLEAR',D.clear);add('KEEP THIS BLOOM',D.keep);
      add('the rail',D.railBox);add('plate',[D.pcx-D.pr,D.pcy-D.pr,D.pr*2,D.pr*2]);
      return o;
    };
    window._BWState=function(){return {strokes:list.length,points:cur?cur.p.length/4:0,ink:Math.round(ink),ready:ready,kept:kept,kind:kind,size:brushIdx,brushes:brushesOpen(),pot:pot,petals:symmetry,angle:rotAngle,push:wv,w:W,h:H,scale:sc,art:bimg().ok&&!!img.brush&&img.brush.ok&&nimg().ok,side:D.side,firing:!!fire,rising:!!fly,arriving:!!arriving,lifted:Math.round(dLift),view:view,rail:shelf.length,waiting:pending}};

    // Hash earning — 1 per 60 seconds of active drawing (track interval so we can clear on teardown)
    if(window._bwHashInt){try{clearInterval(window._bwHashInt);}catch(e){}}
    window._bwHashInt=setInterval(function(){if(_a==='bloomwheel'&&strokes>0)_e('progress');else if(_a!=='bloomwheel'){try{clearInterval(window._bwHashInt);window._bwHashInt=null;}catch(e){}}},60000);

    // Resize handler — only register once across multiple entries
    if(window._bwResize){try{window.removeEventListener('resize',window._bwResize);window.removeEventListener('lw-lock-resize',window._bwResize);}catch(e){}}
    window._bwResize=resize;
    resize();window.addEventListener('resize',window._bwResize);window.addEventListener('lw-lock-resize',window._bwResize);
    if(window.ResizeObserver){try{var ro=new ResizeObserver(function(){resize()});ro.observe(root);if(window._lwRegisterGameCleanup)window._lwRegisterGameCleanup(function(){ro.disconnect()})}catch(e){}}
    requestAnimationFrame(render);
  }

  window._gameFns['bloomwheel']=GBW;
})();
