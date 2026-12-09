/* The first screen (9 Dec 2026), without a browser: the page's own code runs in node against a pretend page, with pretend
   pointer events and a clock fed by hand. It holds the first turn of the crank, the phone whose sound is shut until the
   finger lifts, the way on to the paper, and that a save from before opens where it did.   node test/first.js */
const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(process.argv[2]||require('path').join(__dirname,'..','index.html'),'utf8');
const blocks=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].filter(m=>!/src=/.test(m[1])).map(m=>m[2]); const code=blocks[blocks.length-1];
function world({save,W=390,H=844,state='running',unlockOnUp=true}={}){
  const els={}, L={win:{},doc:{}}; let raf=null, now=0; const notes=[], timers=[];
  const g2d=new Proxy({},{get:(t,k)=>k in t?t[k]:(k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):()=>{}),set:(t,k,v)=>{t[k]=v;return true}});
  const mk=id=>{ const c=new Set(), ls={}; return {id,style:{},hidden:false,textContent:'',innerHTML:'',width:0,height:0,
    classList:{add:(...a)=>a.forEach(x=>c.add(x)),remove:(...a)=>a.forEach(x=>c.delete(x)),contains:x=>c.has(x),toggle:(x,on)=>{ on===undefined?(c.has(x)?c.delete(x):c.add(x)):on?c.add(x):c.delete(x); }},
    addEventListener:(k,f)=>(ls[k]=ls[k]||[]).push(f), fire(k,e){ (ls[k]||[]).forEach(f=>f.call(this,e||{})); }, click(){ this.fire('click',{target:this}); (L.doc.click||[]).forEach(f=>f({})); },
    getContext:()=>g2d,getBoundingClientRect:()=>({width:W,height:H,left:0,top:0}),setAttribute(){},getAttribute(){return null},appendChild(){},setPointerCapture(){}}; };
  const el=id=>els[id]||(els[id]=mk(id));
  const store=save?{lw_windup_v1:save}:{}; let ctxs=[];
  const param=()=>({value:0,setTargetAtTime(){},setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}});
  class AC{ constructor(){ this.state='suspended'; this.sampleRate=44100; this.destination={}; ctxs.push(this); this.allowed=state==='running'; } get currentTime(){ return now/1000; }
    resume(){ if(this.allowed) this.state='running'; return Promise.resolve(); } }
  for(const k of ['createGain','createBiquadFilter','createOscillator','createBufferSource','createConvolver','createDynamicsCompressor','createWaveShaper','createStereoPanner','createDelay'])
    AC.prototype[k]=function(){ return new Proxy({connect(){return this},disconnect(){},start(){},stop(){}},{get:(t,k)=>k in t?t[k]:(t[k]=param()),set:(t,k,v)=>{t[k]=v;return true}}); };
  AC.prototype.createBuffer=(c,n)=>({getChannelData:()=>new Float32Array(n),length:n});
  const doc={readyState:'complete',hidden:false,referrer:'',documentElement:mk('html'),body:mk('body'),getElementById:el,createElement:()=>mk('x'),addEventListener:(k,f)=>(L.doc[k]=L.doc[k]||[]).push(f)};
  const win={document:doc,location:{search:'',hash:'',href:''},navigator:{},history:{pushState(){},back(){}},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)}},sessionStorage:{getItem:()=>null,setItem(){}},
    performance:{now:()=>now},AudioContext:AC,devicePixelRatio:1,addEventListener:(k,f)=>(L.win[k]=L.win[k]||[]).push(f),requestAnimationFrame:f=>{raf=f;return 1},setTimeout:(f,ms)=>{timers.push({f,at:now+(ms||0)});return timers.length},clearTimeout:i=>{ if(timers[i-1]) timers[i-1].f=null; },console,prompt(){}};
  win.window=win; win.parent={postMessage(){}}; vm.createContext(win); vm.runInContext(code,win);
  const tine0=win.tine; win.tine=function(A,row,when,i){ notes.push({row,t:now,when}); };
  const step=(ms=16)=>{ now+=ms; for(const t of timers) if(t.f&&t.at<=now){ const f=t.f; t.f=null; f(); } const f=raf; raf=null; if(f) f(now); };
  const run=ms=>{ for(let k=0;k<ms;k+=16) step(); };
  const ev=(k,x,y)=>{ const e={pointerId:1,clientX:x,clientY:y,timeStamp:now,preventDefault(){}}; if(k==='pointerup'&&unlockOnUp) ctxs.forEach(c=>c.allowed=true); (L.doc[k]||[]).forEach(f=>f(e)); el('stage').fire(k,e); };
  const turn=(from,rad,ms,lift=true)=>{ const h=win.WINDUP_TEST.layout().hub, at=a=>[h.x+Math.cos(a)*46,h.y+Math.sin(a)*46]; ev('pointerdown',...at(from)); const n=Math.max(1,Math.round(ms/16)); for(let i=1;i<=n;i++){ ev('pointermove',...at(from+rad*i/n)); step(); } if(lift) ev('pointerup',...at(from+rad)); };
  return {win,el,notes,run,turn,ev,store,T:win.WINDUP_TEST,now:()=>now,hint:()=>el('hint').classList.contains('on')?el('hint').textContent:'(none)',save:()=>JSON.parse(store.lw_windup_v1),bar:()=>!el('crankBar').hidden};
}
module.exports=world;
if(require.main!==module) return;
let bad=0; const ok=(c,m)=>{ console.log((c?'ok    ':'FAIL  ')+m); if(!c) bad++; };
let w=world(); w.run(500);
ok(w.T.screen()==='box'&&w.hint()==='Turn the crank.'&&!w.bar()&&w.T.strip().holes.length===4,'a fresh visit: the box, tune one in it, one hint, no buttons under it');
ok(w.save().match.holes.length===0&&w.save().match.on===1,'the tune in the box is not saved as the player\'s holes');
w.run(2500); w.turn(0.96,11,1500);
ok(w.notes.map(n=>n.row).join()==='7,9,11,14','one go round and a half plays its four notes '+w.notes.map(n=>n.row+'@'+n.t));
ok(w.hint()==='Now make it.','then: '+w.hint()); w.run(1700);
ok(w.T.screen()==='punch'&&w.T.strip().holes.length===0&&w.hint()==='(none)'&&!w.save().match.intro,'the paper opens, blank, no hint over it');
const tap=(w,s,r)=>{ const p=w.T.punchXY(s,r); w.ev('pointerdown',p.x,p.y); w.run(40); w.ev('pointerup',p.x,p.y); w.run(40); };
w.T.match().tunes[0].holes.forEach(h=>tap(w,h[0],h[1])); ok(w.T.match().score.done&&w.save().match.won===1,'four taps match tune one');
w=world({state:'shut'}); w.run(1000); w.turn(0.96,7,1200,false); ok(w.notes.length===0&&w.hint()==='Now let go.','sound shut while the first finger is down: nothing is given to it, hint: '+w.hint());
const h=w.T.layout().hub; w.ev('pointerup',h.x+40,h.y); const t0=w.now(); w.run(3500); ok(w.notes.length>=2&&w.notes[0].t-t0<200,'finger up: it plays what was wound, first note after '+(w.notes[0].t-t0)+' ms, '+w.notes.length+' notes, hint: '+w.hint());
w.turn(0.96,6,900); w.run(1700); ok(w.notes.length===4&&w.T.screen()==='punch','turn on: all four, then the paper');
w=world({state:'shut',unlockOnUp:false}); w.run(500); w.turn(0.96,11,1500); w.run(6500); ok(w.T.screen()==='punch','a phone with no sound at all still gets to the paper');
w=world(); w.run(500); w.turn(0.96,-2,600,false); ok(w.hint()==='The other way round.','turned backwards: '+w.hint()); w.ev('pointerup',0,0); w.turn(0.96,0.1,100); ok(w.hint()==='Hold the knob and go round.','a tap on the crank: '+w.hint());
w.turn(0.96,5,800); ok(w.notes.length>=1&&w.hint()==='Keep turning.','let go halfway: '+w.notes.length+' notes, '+w.hint());
let s=w.store.lw_windup_v1, w2=world({save:s}); w2.run(300); ok(w2.T.screen()==='box'&&w2.hint()==='Turn the crank.','left halfway and back: the box again');
w=world(); w.run(12500); ok(w.bar()&&w.hint()==='Turn the crank.','nobody turns it for 12 s: PUNCH and FREE BOX come up'); w.el('btnPunchC').click(); w.run(50); ok(w.T.screen()==='punch'&&w.T.strip().holes.length===0,'PUNCH goes on');
w=world(); w.run(300); w.el('btnMFree').click(); w.run(100); ok(!w.T.match().on&&w.T.strip().name==='Twinkle Twinkle'&&w.save().match.on===0,'FREE BOX leaves to Twinkle');
s=JSON.parse(w.store.lw_windup_v1); s.match={at:0,holes:[],won:0,on:1}; w=world({save:JSON.stringify(s)}); w.run(200); ok(w.T.screen()==='punch','a save from before, on tune one: the paper, as before');
s.match={at:2,holes:[[0,7]],won:2,on:1}; w=world({save:JSON.stringify(s)}); w.run(200); ok(w.T.screen()==='punch'&&w.T.strip().holes.length===1&&w.T.match().at===2,'a save from before, halfway in tune three: the same');
s.match.on=0; s.seen={crankHint:1}; w=world({save:JSON.stringify(s)}); w.run(1200); ok(w.T.screen()==='box'&&!w.T.match().on&&w.hint()==='(none)','a save from before, in the free box: the same');
console.log(bad?bad+' FAILED':'ALL OK'); process.exit(bad?1:0);
