/* alley-sounds.js: every sound in the alley is made on the phone, nothing is downloaded. */
/* zz.js: small made sounds for a one-file game. The sound maker is ZzFX Micro v1.4.0, MIT License, Copyright (c) 2019 Frank Force
   (github.com/KilledByAPixel/ZzFX, commit 7e0cd48; LICENSE beside this file: keep this note in the game). Changed for this studio
   (29 Dec 2026): it opens no sound engine of its own (the original does so while the page loads, before a touch), it plays through
   the GAME'S engine and volume, and every sound is made once and kept, so a hit costs nothing.
   var Z = ZZ(function(){ return actx; }, function(){ return masterGain; });       // the game's own context and its own volume node
   Z.def('pock', [1.2,0,190,.001,.01,.06,0,1.6,-6,0,0,0,0,.3], 4);                 // name, 20 ZzFX numbers, how many varied copies
   Z.play('pock', {vol:.9, rate:1.05, pan:-.2});                                   // rate up a little on a streak; pan early left, late right
   The 20 numbers: volume, randomness, frequency, attack, sustain, release, shape (0 sine 1 triangle 2 saw 3 tan 4 noise 5 square),
   shapeCurve, slide, deltaSlide, pitchJump, pitchJumpTime, repeatTime, noise, modulation, bitCrush, delay, sustainVolume, decay,
   tremolo, filter (minus = low pass). Good for ticks, pocks, thuds, coins, scrapes; NOT for voices, engines or anything his own
   songs or a recorded sound already does well. Check loudness with kit/sfx-meter or kit/ears; he judges the sound on his phone. */
function ZZ(getCtx, getOut) {
  var bank = {};
  function make(p) {
    var d = [1, .05, 220, 0, 0, .1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], q = d.map(function (v, i) { return p[i] == null ? v : p[i]; });
    var R = 44100, PI2 = Math.PI * 2, abs = Math.abs, sign = function (v) { return v < 0 ? -1 : 1; };
    var volume = q[0] * .3, shape = q[6], curve = q[7], slide = q[8] * 500 * PI2 / R / R, startSlide = slide;
    var freq = q[2] * (1 + q[1] * 2 * Math.random() - q[1]) * PI2 / R, startFreq = freq;
    var attack = q[3] * R + 9, sustain = q[4] * R, release = q[5] * R, dSlide = q[9] * 500 * PI2 / Math.pow(R, 3);
    var pj = q[10] * PI2 / R, pjT = q[11] * R, rep = q[12] * R | 0, noise = q[13], mod = q[14] * PI2 / R, crushN = q[15] * 100 | 0;
    var delay = q[16] * R, susV = q[17], decay = q[18] * R, trem = q[19], filter = q[20];
    var w = PI2 * abs(filter) * 2 / R, cos = Math.cos(w), al = Math.sin(w) / 4, a0 = 1 + al, a1 = -2 * cos / a0, a2 = (1 - al) / a0;
    var b0 = (1 + sign(filter) * cos) / 2 / a0, b1 = -(sign(filter) + cos) / a0, x2 = 0, x1 = 0, y2 = 0, y1 = 0, s = 0, t = 0, m = 0, r = 0, crush = 0, jump = 1;
    var n = attack + decay + sustain + release + delay | 0, b = new Float32Array(n), i, f, y;
    for (i = 0; i < n; b[i++] = s * volume) {
      if (!crushN || !(++crush % crushN)) {
        s = shape ? shape > 1 ? shape > 2 ? shape > 3 ? shape > 4 ? (t / PI2 % 1 < curve / 2) * 2 - 1 : Math.sin(t * t * t) : Math.max(Math.min(Math.tan(t), 1), -1)
          : 1 - (2 * t / PI2 % 2 + 2) % 2 : 1 - 4 * abs(Math.round(t / PI2) - t / PI2) : Math.sin(t);
        s = (rep ? 1 - trem + trem * Math.sin(PI2 * i / rep) : 1) * (shape > 4 ? s : sign(s) * Math.pow(abs(s), curve)) *
          (i < attack ? i / attack : i < attack + decay ? 1 - (i - attack) / decay * (1 - susV) : i < attack + decay + sustain ? susV : i < n - delay ? (n - i - delay) / release * susV : 0);
        if (delay) s = s / 2 + (delay > i ? 0 : (i < n - delay ? 1 : (n - i) / delay) * b[i - delay | 0] / 2 / volume);
        if (filter) { y = b0 * s + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = s; y2 = y1; y1 = y; s = y; }
      }
      slide += dSlide; freq += slide; f = freq * Math.cos(mod * m++); t += f + f * noise * (i * i * PI2 % 2 - 1);
      if (jump && ++jump > pjT) { freq += pj; startFreq += pj; jump = 0; }
      if (rep && !(++r % rep)) { freq = startFreq; slide = startSlide; jump = jump || 1; }
    }
    return b;
  }
  return {
    make: make, bank: bank,
    def: function (name, p, copies) { var k = [], i; for (i = 0; i < (copies || 1); i++) k.push(make(p)); bank[name] = { raw: k, buf: [], last: -1 }; },
    play: function (name, o) {
      var c = getCtx(), e = bank[name], i, src, g, node; if (!c || !e || c.state === 'suspended') return null; o = o || {};
      i = Math.random() * e.raw.length | 0; if (i === e.last && e.raw.length > 1) i = (i + 1) % e.raw.length; e.last = i;
      if (!e.buf[i]) { e.buf[i] = c.createBuffer(1, e.raw[i].length, 44100); e.buf[i].getChannelData(0).set(e.raw[i]); }
      src = c.createBufferSource(); src.buffer = e.buf[i]; src.playbackRate.value = o.rate || 1;
      g = c.createGain(); g.gain.value = o.vol == null ? 1 : o.vol; src.connect(g); node = g;
      if (o.pan && c.createStereoPanner) { node = c.createStereoPanner(); node.pan.value = o.pan; g.connect(node); }
      node.connect(getOut ? getOut() : c.destination); src.start(o.at || 0); return src;
    }
  };
}


/* the sound reel and the frame time line */
function LWReel(o){ var on=false,i=0,tm=0;
  function step(){ if(!on) return; var it=o.list[i]; if(!it){ stop(); if(o.done) o.done(); return; }
    if(o.label) o.label((i+1)+" of "+o.list.length+": "+it[0]); try{ it[1](); }catch(e){} i++; tm=setTimeout(step,o.gap||1400); }
  function stop(){ on=false; clearTimeout(tm); }
  return { on:function(){ return on; }, stop:stop,
    play:function(){ if(o.soundOn&&!o.soundOn()){ if(o.label) o.label("Sound is off. Switch it on first"); return false; } on=true; i=0; step(); return true; } }; }
function LWFrameTime(o){ var on=!!o.on,el=null,n=0,sum=0,max=0,at=0,last=0;
  function show(){ if(!el){ el=document.createElement("div"); el.setAttribute("aria-hidden","true");
      el.style.cssText="position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 58px);transform:translateX(-50%);z-index:30;pointer-events:none;font:600 0.8rem 'Barlow Condensed',sans-serif;color:#fff6dc;background:rgba(20,30,10,.62);padding:3px 9px;border-radius:6px;white-space:nowrap;"+(o.css||"");
      (o.parent||document.body).appendChild(el); } el.style.display=on?"block":"none"; n=0; sum=0; max=0; last=0; }
  return { on:function(){ return on; }, set:function(v){ on=!!v; show(); },
    tick:function(t){ if(!on) return; if(!el) show(); if(last){ var d=t-last; n++; sum+=d; if(d>max) max=d; } last=t;
      if(t-at>1000&&n){ el.textContent=(sum/n).toFixed(1)+" ms a frame, worst "+max.toFixed(0); at=t; n=0; sum=0; max=0; } } }; }

/* ---------- the alley's own sounds: one per material, three copies of each so nothing repeats like a machine ----------
   order: volume, randomness, frequency, attack, sustain, release, shape, curve, slide, deltaSlide, pitchJump, jumpTime, repeat, noise, modulation, crush, delay, sustainVolume, decay, tremolo, filter */
window.LB_SOUNDS=(function(){
  var S=window.LB_SFX, Z=ZZ(function(){ return S.ctxRef(); },function(){ return S.master()||S.ctxRef().destination; }), bed=null, D={
    lid:[.9,.06,118,.004,.05,.42,1,1.6,0,0,0,0,0,.9,0,0,.05,.35,.09,0,-2600], bin:[1.1,.05,84,.002,.03,.34,1,1.9,0,0,0,0,0,.6,0,0,.04,.3,.06,0,-1900],
    tin:[.75,.07,690,.001,.008,.16,1,1.7,-1.2,0,0,0,0,.18,0,0,.012,.35,.03,0,900], glass:[.55,.04,1520,.001,.01,.22,0,1.1,0,0,410,.02,0,.02,0,0,.02,.3,.04],
    rubber:[1.05,.06,92,.004,.03,.13,0,1.4,-1.6,0,0,0,0,.35,0,0,0,.4,.05,0,-700], cloth:[.6,.08,170,.006,.02,.12,4,.5,0,0,0,0,0,3,0,0,0,.3,.05,0,-1300],
    fork:[.6,.05,1180,.001,.012,.34,1,1.4,0,0,310,.03,0,.03,0,0,.03,.3,.05,0,700], pan:[1,.04,262,.002,.05,.6,1,1.7,0,0,86,.03,0,.05,6,0,.05,.35,.1],
    paper:[.5,.1,420,.004,.02,.09,4,.35,0,0,0,0,0,6,0,0,0,.3,.04,0,-2600], stone:[1,.07,74,.001,.015,.12,4,1.2,-1,0,0,0,0,2,0,0,0,.35,.04,0,-900],
    clock:[.6,.04,980,.001,.02,.3,1,1.2,0,0,-180,.05,.052,.02,0,0,.02,.35,.06,.4], duck:[.55,.05,610,.012,.05,.12,2,1.4,7,-.6,0,0,0,.03,12,0,0,.6,.03,0,-3200],
    cap:[.5,.08,2100,.001,.004,.07,1,1.5,-3,0,0,0,0,.05,0,0,.02,.3,.02], cork:[.8,.06,330,.001,.006,.07,0,1.2,-4,0,0,0,0,.1,0,0,0,.4,.02,0,-1600],
    lift:[.4,.08,240,.006,.01,.07,1,1,3,0,0,0,0,.2,0,0,0,.5,.02,0,-2400], toss:[.42,.08,300,.02,.02,.12,4,.4,-1,0,0,0,0,4,0,0,0,.5,.04,0,-1800],
    find:[.75,0,523.25,.002,.04,.26,1,1.1,0,0,261.6,.055,0,0,0,0,.045,.5,.05], sock:[.8,.04,210,.001,.012,.1,1,1.6,-2,0,0,0,0,.25,0,0,0,.4,.03,0,-2200],
    sweep:[.6,.05,210,.05,.12,.3,4,.3,-.4,0,0,0,0,5,0,0,0,.6,.08,0,-2100], shake:[.7,.05,390,.004,.4,.18,1,1.6,0,0,60,.03,.048,.5,0,0,.02,.5,.04,.6,-3400],
    hello:[.6,.03,460,.02,.05,.12,1,.8,9,-.5,120,.07,0,0,10,0,.02,.7,.03], keep:[.75,0,392,.003,.05,.4,1,1.1,0,0,196,.09,0,0,0,0,.09,.5,.08],
    tick:[.32,.15,1700,.001,.003,.03,1,1.6,-6,0,0,0,0,.1,0,0,0,.4,.01], lamp:[.35,.02,100,.03,.3,.12,3,.5,0,0,0,0,.034,.3,0,0,0,.6,.05,.5,-1500], scuttle:[.35,.1,900,.001,.05,.05,1,1.6,-2,0,0,0,.03,.3,0,0,0,.4,.02,.7]
  }, names=Object.keys(D), at={};
  /* the banks are worked out one a frame after the page is up, so nothing waits on them */
  var todo=names.slice(); (function one(){ var n=todo.shift(); if(!n) return; Z.def(n,D[n],3); setTimeout(one,12); })();
  function rain(on){
    var c=S.ctxRef(); if(!on||!S.on()){ if(bed){ try{ bed.g.gain.setTargetAtTime(0,bed.c.currentTime,.15); bed.s.stop(bed.c.currentTime+.9); }catch(e){} bed=null; } return; }
    if(bed||!c||c.state==='suspended') return;
    var n=c.sampleRate*3, b=c.createBuffer(1,n,c.sampleRate), d=b.getChannelData(0), i, y=0, f=400;
    for(i=0;i<n;i++){ y=y*.72+(Math.random()*2-1)*.28; d[i]=y*.5; if(Math.random()<.0009) d[i]+=(Math.random()-.5)*1.1; }
    for(i=0;i<f;i++) d[i]=d[i]*(i/f)+d[n-f+i]*(1-i/f);
    var s=c.createBufferSource(), q=c.createBiquadFilter(), g=c.createGain(); s.buffer=b; s.loop=true; s.loopEnd=(n-f)/c.sampleRate; q.type='lowpass'; q.frequency.value=2600; g.gain.value=0; g.gain.setTargetAtTime(.085,c.currentTime,.8);
    s.connect(q); q.connect(g); g.connect(S.master()); s.start(); bed={s:s,g:g,c:c};
  }
  function play(n,v,r,p){ if(!S.on()||!D[n]) return; var t=Date.now(); if(at[n]&&t-at[n]<38) return; at[n]=t; if(!S.unlock()) return; Z.play(n,{vol:v,rate:(r||1)*(n==='find'||n==='keep'?1:.94+Math.random()*.12),pan:p||0}); }
  document.addEventListener('visibilitychange',function(){ var c=S.ctxRef(); if(!c) return; try{ if(document.hidden) c.suspend(); else c.resume(); }catch(e){} });
  var L=[['Lid lifts','lid'],['Bin rattles','bin'],['Tin','tin'],['Glass','glass'],['Boot','rubber'],['Lampshade','cloth'],['Fork','fork'],['Frying pan','pan'],['Paper','paper'],['Brick','stone'],['Alarm clock','clock'],['Rubber duck','duck'],['Bottle cap','cap'],['Cork','cork'],['Lift','lift'],['Toss','toss'],['A find','find'],['Into the tray','sock'],['Sweep','sweep'],['The bug shakes','shake'],['The bug says hello','hello'],['Kept','keep'],['A small step','tick'],['The lamp buzzes','lamp'],['Bugs scuttle','scuttle']];
  return { play:play, rain:rain, names:names, defs:D, make:Z.make, list:function(){ return L.map(function(l){ return [l[0],function(){ at[l[1]]=0; play(l[1],1,1,0); }]; }).concat([['Rain',function(){ rain(true); }]],Object.keys(S.cues).map(function(k){ return ['Old jobs: '+k,function(){ S.play(k); }]; })); } };
})();
