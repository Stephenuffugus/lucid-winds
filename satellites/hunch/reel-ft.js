/* reel-ft.js: the two things every finished look must leave for the owner's ear and phone, as one small drop-in for a single page game.
   No frameworks, ES5, nothing saved, off until asked for.
   1. SOUND REEL: plays every sound once, in order, each named on screen.
        var reel=LWReel({ list:[["A gate",function(){SFX.gate();}], ["A crash",function(){SFX.crash();}]],   // [name, play]
                          label:function(text){ el.textContent=text; },      // where the name is shown (a line in Settings)
                          done:function(){ ... }, gap:1400, soundOn:function(){ return !!P.set.sound; } });
        button.onclick=function(){ reel.on()?reel.stop():reel.play(); };
      Call reel.stop() when the screen is left. Give a looping sound its own stop inside its play function (a setTimeout).
   2. FRAME TIME: milliseconds a frame, the mean and the worst of the last second, in a small quiet line.
        var ft=LWFrameTime({ parent:document.getElementById("app"), on:/[?&]ft=1/.test(location.search) });
        // first line of the game's own requestAnimationFrame callback:  ft.tick(t);
        switchEl.onclick=function(){ ft.set(!ft.on()); };
      It only reads the clock the game already gets; it never says a game is fast. */
function LWReel(o){ var on=false,i=0,tm=0;
  function step(){ if(!on) return; var it=o.list[i]; if(!it){ stop(); if(o.done) o.done(); return; }
    if(o.label) o.label((i+1)+" of "+o.list.length+": "+it[0]); try{ it[1](); }catch(e){} i++; tm=setTimeout(step,o.gap||1400); }
  function stop(){ on=false; clearTimeout(tm); }
  return { on:function(){ return on; }, stop:stop,
    play:function(){ if(o.soundOn&&!o.soundOn()){ if(o.label) o.label("Sound is off. Switch it on first"); return false; } on=true; i=0; step(); return true; } }; }
function LWFrameTime(o){ var on=!!o.on,el=null,n=0,sum=0,max=0,at=0,last=0;
  function show(){ if(!el){ el=document.createElement("div"); el.setAttribute("aria-hidden","true");
      el.style.cssText="position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 58px);transform:translateX(-50%);z-index:30;pointer-events:none;font:600 0.7rem system-ui,sans-serif;color:#fff6dc;background:rgba(20,30,10,.62);padding:3px 9px;border-radius:6px;white-space:nowrap;"+(o.css||"");
      (o.parent||document.body).appendChild(el); } el.style.display=on?"block":"none"; n=0; sum=0; max=0; last=0; }
  return { on:function(){ return on; }, set:function(v){ on=!!v; show(); },
    tick:function(t){ if(!on) return; if(!el) show(); if(last){ var d=t-last; n++; sum+=d; if(d>max) max=d; } last=t;
      if(t-at>1000&&n){ el.textContent=(sum/n).toFixed(1)+" ms a frame, worst "+max.toFixed(0); at=t; n=0; sum=0; max=0; } } }; }
