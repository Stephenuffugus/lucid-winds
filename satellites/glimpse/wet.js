/* Wet paint for the field book: a flat shape on its own square clear canvas becomes a wash with a soft uneven edge, a pooled
   darker line where it dries and a faint stain past it. wetEdge(canvas, rimColour). */
var E={mk:function(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}};
    var WT=null;
    function wetKit(){
      var N=360,g=E.mk(N,N),x=g.getContext('2d'),i,a=7;function rn(){a=(a*16807)%2147483647;return a/2147483647}
      for(i=0;i<1500;i++){var qr=2.2+rn()*rn()*9;x.globalAlpha=0.22+0.3*rn();x.beginPath();x.arc(rn()*N,rn()*N,qr,0,7);x.fill()}
      WT={N:N,M:240,L:90,D:540,grain:g,a:E.mk(N,N),b:E.mk(240,240),c:E.mk(90,90),d:E.mk(540,540)};
    }
    function wipe(x,w){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.imageSmoothingEnabled=true;try{x.imageSmoothingQuality='high'}catch(e){}x.clearRect(0,0,w,w)}
    E.wet=function(cv,rim,fine){
      if(!WT)wetKit();var n=cv.width,N=WT.N,M=WT.M,L=WT.L,x=cv.getContext('2d'),a=WT.a.getContext('2d'),b=WT.b.getContext('2d'),c=WT.c.getContext('2d'),d=WT.d.getContext('2d'),Q=WT.D,i;
      wipe(a,N);a.drawImage(cv,0,0,N,N);
      wipe(c,L);c.drawImage(WT.a,0,0,L,L);
      x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=true;
      if(!fine){
        a.globalCompositeOperation='destination-out';a.globalAlpha=0.62;a.drawImage(WT.grain,0,0);
        // the unevenness is the edge's alone: the stroke's middle is laid whole again
        c.globalCompositeOperation='destination-in';c.drawImage(WT.c,0,0);c.drawImage(WT.c,0,0);a.globalCompositeOperation='source-over';a.globalAlpha=1;a.drawImage(WT.c,0,0,N,N);
        wipe(c,L);c.drawImage(cv,0,0,L,L);
        wipe(b,M);b.drawImage(WT.a,0,0,M,M);b.globalCompositeOperation='destination-in';b.drawImage(WT.b,0,0);
        // enlarged as the mean of six copies set round a small circle, so the soft edge has no steps in it
        wipe(d,Q);for(i=0;i<6;i++){d.globalAlpha=1/(i+1);d.drawImage(WT.b,Math.cos(i*Math.PI/3)*2,Math.sin(i*Math.PI/3)*2,Q,Q)}
        x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,n,n);
        for(i=0;i<5;i++)x.drawImage(WT.d,0,0,n,n);
        // where it dries it leaves a darker line just inside the edge
        wipe(a,N);for(i=0;i<3;i++)a.drawImage(WT.d,0,0,N,N);
        a.globalCompositeOperation='destination-out';c.globalCompositeOperation='destination-in';c.drawImage(WT.c,0,0);c.drawImage(WT.c,0,0);a.drawImage(WT.c,0,0,N,N);a.drawImage(WT.c,0,0,N,N);
        a.globalCompositeOperation='source-in';a.fillStyle=rim;a.fillRect(0,0,N,N);
        x.globalCompositeOperation='source-atop';x.globalAlpha=0.6;x.drawImage(WT.a,0,0,n,n);
        wipe(c,L);c.drawImage(WT.d,0,0,L,L);
      }
      x.globalCompositeOperation='destination-over';x.globalAlpha=0.2;x.drawImage(WT.c,0,0,n,n);
      x.restore();
    };
export const wetEdge = E.wet;
