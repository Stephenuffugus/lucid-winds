/* online-off.js: NOT LOADED BY THE PAGE. This is the old online part of Hunch, kept word for word and switched off on 29 Dec 2026: the guess and
   the judge that asked an outside service, the shared leaderboard with its name box, and the report button. Nothing here runs. The game now
   guesses inside the page (guess.js, guess.bin) and a drawing never leaves the phone. */

/* ---------------- daily leaderboard ---------------- */
// Client mirror of the server filter — instant feedback only; the server is authoritative.
const CLIENT_BAD=['nigger','nigga','faggot','retard','cunt','fuck','shit','bitch','dick','cock','pussy','whore','slut','rape','nazi','hitler','kys','tranny','chink','spic','kike','coon','pedo','molest'];
function normNameC(s){return String(s||'').toLowerCase().replace(/[\s._\-*+~`'"]+/g,'').replace(/[4@]/g,'a').replace(/3/g,'e').replace(/[1!|]/g,'i').replace(/0/g,'o').replace(/[5$]/g,'s').replace(/7/g,'t').replace(/8/g,'b').replace(/9/g,'g').replace(/(.)\1{2,}/g,'$1$1');}
function nameProblem(raw){
  const s=(raw||'').trim();
  if(s.length<1)return 'Enter a name.';
  if(s.length>14)return 'Max 14 characters.';
  if(!/^[\p{L}\p{N} _.!?'\-]+$/u.test(s))return 'Letters, numbers and basic marks only.';
  if(CLIENT_BAD.some(w=>normNameC(s).includes(w)))return 'Pick a cleaner name.';
  return '';
}
let _nameResolve=null;
function ensureName(){
  return new Promise(res=>{
    const cur=(DB.playerName||'').trim();
    if(cur && !nameProblem(cur)){res(cur);return;}
    _nameResolve=res;
    const inp=$('nameInput');$('nameErr').textContent='';inp.value=cur;
    $('ovName').classList.remove('hide');setTimeout(()=>inp.focus(),50);
  });
}
function closeName(val){$('ovName').classList.add('hide');const r=_nameResolve;_nameResolve=null;if(r)r(val);}
$('nameSave').onclick=()=>{
  const v=$('nameInput').value.trim();const p=nameProblem(v);
  if(p){$('nameErr').textContent=p;return;}
  DB.playerName=v;persist();closeName(v);
};
$('nameInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('nameSave').onclick();});
$('ovName').onclick=e=>{if(e.target===$('ovName'))closeName(null);};

async function fetchBoard(day){
  const r=await fetch(API_BASE+'/api/leaderboard?day='+encodeURIComponent(day)+'&id='+encodeURIComponent(DB.deviceId));
  if(!r.ok)throw new Error('board_'+r.status);return r.json();
}
let _lastBoardData=null;
function localHidden(name){return DB.blocked.includes(normNameC(name));}
function renderBoard(data){
  _lastBoardData=data;
  const box=$('boardList');const all=(data&&data.board)||[];
  const youRank=data&&data.you?data.you.rank:null;
  const list=all.filter(r=>!localHidden(r.name));
  if(!all.length){box.innerHTML=`<div class="empty">No scores yet today — be the first. Play the Daily and submit.</div>`;return;}
  if(!list.length){box.innerHTML=`<div class="empty">Every entry is hidden by your filters.</div>`;return;}
  box.innerHTML=list.map(r=>{
    const mine=youRank&&r.rank===youRank;
    const medal=r.rank===1?'🥇':r.rank===2?'🥈':r.rank===3?'🥉':r.rank;
    const rep=mine?'':`<button class="rep" data-n="${escapeHtml(r.name)}" title="Hide & report">⚐</button>`;
    return `<div class="brow${mine?' you':''} top${r.rank<=3?r.rank:0}"><div class="rk">${medal}</div><div class="nm">${escapeHtml(r.name)}</div><div class="sc">${r.score}</div>${rep}</div>`;
  }).join('');
}
async function reportEntry(name){
  if(!name)return;
  if(!confirm(`Hide "${name}" and report it?\nYou won't see it again, and repeated reports remove it for everyone.`))return;
  const n=normNameC(name);if(!DB.blocked.includes(n)){DB.blocked.push(n);persist();}
  renderBoard(_lastBoardData);toast('Hidden & reported');
  try{await fetch(API_BASE+'/api/leaderboard',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action:'report',name,day:todayKey(),id:DB.deviceId})});}catch(e){}
}
async function openBoard(day){
  $('boardList').innerHTML=`<div class="empty">Loading…</div>`;$('ovBoard').classList.remove('hide');
  try{renderBoard(await fetchBoard(day||todayKey()));}
  catch(e){$('boardList').innerHTML=`<div class="empty">Couldn't load the leaderboard. Check your connection and try again.</div>`;}
}
$('btnBoard').onclick=()=>openBoard(todayKey());
$('ovBoardX').onclick=()=>$('ovBoard').classList.add('hide');
$('ovBoard').onclick=e=>{if(e.target===$('ovBoard'))$('ovBoard').classList.add('hide');};
$('boardList').addEventListener('click',e=>{const b=e.target.closest('.rep');if(b)reportEntry(b.dataset.n);});

async function submitToBoard(points,day){
  const name=await ensureName();
  if(!name)return; // cancelled
  $('boardList').innerHTML=`<div class="empty">Submitting…</div>`;$('ovBoard').classList.remove('hide');
  try{
    const r=await fetch(API_BASE+'/api/leaderboard',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({name,score:Math.round(points),day:day||todayKey(),id:DB.deviceId})});
    const data=await r.json().catch(()=>({}));
    if(!r.ok){
      if(data.error==='bad_name'){DB.playerName='';persist();$('boardList').innerHTML=`<div class="empty">That name was rejected by the filter. Tap 🏆 again to choose another.</div>`;return;}
      if(data.error==='leaderboard_unconfigured'){$('boardList').innerHTML=`<div class="empty">Leaderboard isn't switched on yet — coming soon.</div>`;return;}
      throw new Error(data.error||'submit_failed');
    }
    renderBoard({board:data.board,you:data.rank?{rank:data.rank}:null});
    if(data.rank)toast(`You're #${data.rank} today!`);
  }catch(e){$('boardList').innerHTML=`<div class="empty">Couldn't submit. Check your connection and try again.</div>`;}
}


/* UGC moderation: report an AI guess. Required by App Store (1.2) & Play (GenAI/UGC). */
$('bReport').onclick=()=>{
  if(!lastResult)return;
  try{fetch(API_BASE+'/api/report',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({target:lastResult.target,guess:lastResult.guess,ts:Date.now()})}).catch(()=>{});}catch(e){}
  toast('Reported, thanks, we’ll review it');
};

/* ---------------- AI calls ---------------- */
// API base. The three functions in api/ are Vercel serverless, so they only
// exist on the Vercel deployment. Same origin is right there and under
// `vercel dev`. Anywhere else this page is served from, the Sky Wolf arcade
// serves a copy of it at lucidwinds.com/satellites/hunch/, it has to call
// Vercel across origins, which all three functions already allow with
// Access-Control-Allow-Origin: *. Without this the calls would resolve against
// the host's own /api and quietly hit something else entirely.
// The native wrapper still wins by setting window.HUNCH_API_BASE itself.
const API_BASE = (typeof window!=='undefined' && window.HUNCH_API_BASE) || (function(){
  var h = (typeof location!=='undefined' && location.hostname) || '';
  if (!h || /(^|\.)vercel\.app$/.test(h) || h === 'localhost' || h === '127.0.0.1') return '';
  return 'https://hunch-mauve.vercel.app';
})();
async function callClaude(messages,system,temperature,model,max_tokens){
  // hard timeout so the "thinking" screen can never hang forever on a stalled network
  const ctrl=new AbortController();
  const timer=setTimeout(()=>ctrl.abort(),28000);
  let resp;
  try{
    resp=await fetch(API_BASE+"/api/claude",{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({messages,system,temperature,model:model||CFG.MODEL_GUESS,max_tokens}),
      signal:ctrl.signal
    });
  }catch(e){throw new Error(e&&e.name==='AbortError'?'timed out, slow connection':'network error');}
  finally{clearTimeout(timer);}
  if(!resp.ok)throw new Error("status "+resp.status);
  const data=await resp.json();
  return data.text||"";
}
function parseJSON(txt){const clean=(txt||'').replace(/```json/gi,'').replace(/```/g,'').trim();return JSON.parse(clean);}

async function aiGuess(b64){
  const system=buildGuessSystem();
  const messages=[{role:"user",content:[
    {type:"image",source:{type:"base64",media_type:"image/png",data:b64}},
    {type:"text",text:"Study this drawing carefully. First describe what you actually see, then give 3 sincere guesses grounded in that, then one witty aside. JSON only."}
  ]}];
  const txt=await callClaude(messages,system,0.4,CFG.MODEL_GUESS,CFG.MAXTOK_GUESS);
  try{const j=parseJSON(txt);if(!Array.isArray(j.guesses)||!j.guesses.length)throw 0;return j;}
  catch(e){return {observation:"",guesses:[(txt||'').slice(0,40)||'the machine blinked'],quip:"I can't make this one out, respect, though."};}
}
async function aiJudge(target,guesses){
  const system="You judge a drawing-guessing game. Given the SECRET concept the player drew and the guesser's guesses, score how well the guesser captured the concept. Scoring: an essentially identical or unmistakable guess = 100 (do NOT cap a dead-on guess at 95, a spot-on read earns a full 100); right concept worded differently = 88-98; right idea / strong synonym = 70-87; adjacent or partial = 45-69; vaguely related = 20-44; way off = 0-19. Be fair but a little generous for abstract concepts. Reply with ONLY raw JSON: {\"score\":<int 0-100>,\"verdict\":\"<3-5 word verdict>\"}.";
  const messages=[{role:"user",content:[{type:"text",text:`SECRET concept the player was drawing: "${target}".\nThe guesser's guesses (best first): ${JSON.stringify(guesses||[])}.\nScore how well the guesses captured the secret concept. JSON only.`}]}];
  const txt=await callClaude(messages,system,0.2,CFG.MODEL_JUDGE,CFG.MAXTOK_JUDGE);
  try{const j=parseJSON(txt);return {score:Math.max(0,Math.min(100,j.score|0)),verdict:j.verdict||', '};}
  catch(e){return {score:0,verdict:'judge glitched'};}
}

/* ---------------- daily tag + boot ---------------- */
(function initDailyTag(){
  if(DB.daily&&DB.daily.date===todayKey()&&DB.daily.done){$('dailyTag').textContent=`done today · streak ${DB.dailyStreak} 🔥 · tap for recap`;}
  else if(DB.dailyStreak>0){$('dailyTag').textContent=`5 rounds · daily streak ${DB.dailyStreak} 🔥`;}
})();

