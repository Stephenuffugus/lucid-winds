/* reel-ft.js: ?reel=1 plays every sound once, each named; ?ft=1 shows milliseconds a frame. Off unless asked for, saves nothing. */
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
