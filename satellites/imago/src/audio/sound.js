// The sound: Web Audio voices that play the orders score.js plans. Stand-in synthesised voices; the owner directs the music.
// Nothing sounds before the first touch; a remembered mute; everything stops while the page is hidden. Sound never
// changes the game: this file reads the state and the events and writes nothing back.
import { plan, motifOf, knockHits, hz, midiOf, KNOCK, MELODIC, MAX_MELODIC } from './score.js';

const MUTE_KEY = 'imago.mute.v1';
export const MUTE = 48; // the touch target, px
const LOOK = 0.3;       // knock taps are scheduled this far ahead (s)
const KNOCKERS = 3;     // the guests the picture shows knocking

// ---- the voices: small patches. Each takes (ac, out, t, f, dur, gain) and returns its end time ----
function env(ac, t, a, peak, d, out) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setTargetAtTime(0, t + a, d / 4);
  g.connect(out); return g;
}
let noiseBuf = null;
function noise(ac) {
  if (!noiseBuf || noiseBuf.sampleRate !== ac.sampleRate) {
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); let s = 12345;
    for (let i = 0; i < d.length; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; d[i] = (s / 4294967296) * 2 - 1; }
  }
  const n = ac.createBufferSource(); n.buffer = noiseBuf; n.loop = true; return n;
}
function osc(ac, type, f, t, stop) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(stop); return o; }
export const VOICES = {
  // Tuber: a low thump (two octaves down, a quick pitch fall)
  tuber(ac, out, t, f, dur, gain) {
    const ff = f / 4, end = t + 0.45, g = env(ac, t, 0.004, gain, 0.35, out);
    const o = osc(ac, 'sine', ff * 2.2, t, end); o.frequency.exponentialRampToValueAtTime(ff, t + 0.07); o.connect(g);
    return end;
  },
  // Fish: wet glass, a short bright ping an octave up with a pitch drop and a glassy partial
  fish(ac, out, t, f, dur, gain) {
    const ff = f * 2, end = t + 0.6, g = env(ac, t, 0.002, gain, 0.4, out), g2 = env(ac, t, 0.002, gain * 0.3, 0.15, out);
    const o = osc(ac, 'sine', ff * 1.06, t, end); o.frequency.exponentialRampToValueAtTime(ff * 0.94, t + 0.18); o.connect(g);
    const p = osc(ac, 'sine', ff * 2.76, t, end); p.frequency.exponentialRampToValueAtTime(ff * 2.6, t + 0.18); p.connect(g2);
    return end;
  },
  // Plant: a bowed note sliding up (filtered saw, slow bow, a little vibrato)
  plant(ac, out, t, f, dur, gain) {
    const d = Math.max(0.5, dur), end = t + d + 0.4, lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = f * 3; lp.Q.value = 0.7;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain * 0.5, t + 0.15); g.gain.setValueAtTime(gain * 0.5, t + d); g.gain.setTargetAtTime(0, t + d, 0.1);
    lp.connect(g); g.connect(out);
    const o = osc(ac, 'sawtooth', f * 0.89, t, end); o.frequency.exponentialRampToValueAtTime(f, t + 0.22); o.connect(lp);
    const v = osc(ac, 'sine', 5.5, t, end), vg = ac.createGain(); vg.gain.value = f * 0.006; v.connect(vg); vg.connect(o.frequency);
    return end;
  },
  // Walker: woodblock steps, three of them
  walker(ac, out, t, f, dur, gain) {
    const ff = f * 2;
    for (let i = 0; i < 3; i++) {
      const s = t + i * 0.16, g = env(ac, s, 0.001, gain * (i ? 0.7 : 1), 0.06, out);
      const o = osc(ac, 'triangle', ff, s, s + 0.12); o.connect(g);
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff * 2.5; bp.Q.value = 6;
      const n = noise(ac); n.connect(bp); const ng = env(ac, s, 0.001, gain * 0.5, 0.02, out); bp.connect(ng); n.start(s); n.stop(s + 0.05);
    }
    return t + 0.6;
  },
  // Egg: a bell (inharmonic partials, a long ring)
  egg(ac, out, t, f, dur, gain) {
    const end = t + 1.8;
    [[1, 1, 1.4], [2.0, 0.5, 0.9], [2.76, 0.35, 0.6], [5.4, 0.15, 0.3]].forEach(([r, a, d]) => {
      const g = env(ac, t, 0.002, gain * a * 0.6, d, out); osc(ac, 'sine', f * r, t, end).connect(g);
    });
    return end;
  },
  // Bone: a breathy flute (noise through a narrow band-pass, a little tone under it)
  bone(ac, out, t, f, dur, gain) {
    const d = Math.max(0.4, dur), end = t + d + 0.3;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.08); g.gain.setValueAtTime(gain, t + d); g.gain.setTargetAtTime(0, t + d, 0.08); g.connect(out);
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 30;
    const n = noise(ac); n.connect(bp); const ng = ac.createGain(); ng.gain.value = 4; bp.connect(ng); ng.connect(g); n.start(t); n.stop(end);
    const s = ac.createGain(); s.gain.value = 0.25; osc(ac, 'sine', f, t, end).connect(s); s.connect(g);
    return end;
  },
  // a knock at the glass: a dry tap with the motif's pitch in it
  tap(ac, out, t, f, dur, gain) {
    const end = t + 0.12, g = env(ac, t, 0.001, gain, 0.05, out);
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 4; bp.Q.value = 5;
    const n = noise(ac); n.connect(bp); bp.connect(g); n.start(t); n.stop(t + 0.03);
    const g2 = env(ac, t, 0.001, gain * 0.5, 0.08, out); osc(ac, 'sine', f * 2, t, end).connect(g2);
    return end;
  },
  // crossing the sill: the motif rising, in a soft glass voice
  motif(ac, out, t, f, dur, gain) {
    const end = t + 0.7, g = env(ac, t, 0.005, gain, 0.5, out);
    osc(ac, 'triangle', f, t, end).connect(g);
    return end;
  },
  thud(ac, out, t, f, dur, gain) {
    const ff = hz(f), end = t + 0.35, g = env(ac, t, 0.003, gain, 0.2, out);
    const o = osc(ac, 'sine', ff * 2, t, end); o.frequency.exponentialRampToValueAtTime(ff, t + 0.06); o.connect(g);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 400; const n = noise(ac); n.connect(lp);
    lp.connect(env(ac, t, 0.002, gain * 0.4, 0.05, out)); n.start(t); n.stop(t + 0.08);
    return end;
  },
  tick(ac, out, t, f, dur, gain) {
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3000;
    const n = noise(ac); n.connect(hp); hp.connect(env(ac, t, 0.001, gain, 0.02, out)); n.start(t); n.stop(t + 0.04);
    return t + 0.05;
  },
  chord(ac, out, t, f, dur, gain) {
    const end = t + dur + 3, g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 1.2); g.gain.setValueAtTime(gain, t + dur); g.gain.setTargetAtTime(0, t + dur, 0.8); g.connect(out);
    osc(ac, 'triangle', f, t, end).connect(g); osc(ac, 'sine', f * 1.003, t, end).connect(g);
    return end;
  },
};
export const BANDS = { tuber: [30, 220], fish: [500, 4000], plant: [200, 1400], walker: [400, 3000], egg: [500, 6000], bone: [250, 1000], tap: [450, 6000] };

// the graph: voices -> (melodic | drones, which duck) -> master gain -> limiter -> soft clip (peak <= 0.88) -> out
export function buildGraph(ac) {
  const master = ac.createGain(); master.gain.value = 0.7;
  const lim = ac.createDynamicsCompressor();
  lim.threshold.value = -8; lim.knee.value = 4; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.15;
  const clip = ac.createWaveShaper(); const c = new Float32Array(1025);
  for (let i = 0; i < c.length; i++) { const x = (i / 512) - 1; c[i] = 0.88 * Math.tanh(1.2 * x) / Math.tanh(1.2); }
  clip.curve = c;
  const mel = ac.createGain(), drones = ac.createGain(), out = ac.createGain();
  mel.connect(master); drones.connect(master); master.connect(lim); lim.connect(clip); clip.connect(out); out.connect(ac.destination);
  return { ac, master, mel, drones, out };
}
// play one order on a graph at audio time t; returns the end time (drones excluded)
export function playOrder(G, o, t, live) {
  const ac = G.ac;
  if (o.voice === 'drone') {
    if (live.drones.has(o.key)) return t;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.gain, t + 1.5);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320; lp.connect(g); g.connect(G.drones);
    const f = hz(o.note), a = osc(ac, 'sawtooth', f, t, t + 3600), b = osc(ac, 'sawtooth', f * 1.004, t, t + 3600), s = osc(ac, 'sine', f / 2, t, t + 3600);
    a.connect(lp); b.connect(lp); s.connect(g);
    live.drones.set(o.key, { g, oscs: [a, b, s] });
    return t;
  }
  if (o.voice === 'resolve' || o.voice === 'hush') {
    const keys = o.voice === 'hush' ? [...live.drones.keys()] : [o.key];
    for (const k of keys) {
      const d = live.drones.get(k); if (!d) continue;
      live.drones.delete(k);
      if (o.voice === 'resolve') for (const x of d.oscs) { const f0 = x.frequency.value; x.frequency.setValueAtTime(f0, t); x.frequency.exponentialRampToValueAtTime(f0 * hz(o.note) / hz(38), t + 0.6); }
      d.g.gain.cancelScheduledValues(t); d.g.gain.setValueAtTime(d.g.gain.value, t); d.g.gain.setTargetAtTime(0, t + (o.voice === 'resolve' ? 0.5 : 0), 0.35);
      for (const x of d.oscs) x.stop(t + 3);
    }
    return t;
  }
  const v = VOICES[o.voice]; if (!v) return t;
  const melodic = MELODIC.indexOf(o.voice) >= 0;
  if (melodic) {
    live.mel = live.mel.filter((e) => e > t);
    if (live.mel.length >= MAX_MELODIC) { live.dropped++; return t; } // never more than six melodic voices sounding at once
  }
  const f = o.voice === 'thud' ? o.note : hz(o.note);
  const end = v(ac, melodic ? G.mel : G.mel, t, f, o.dur, o.gain);
  if (melodic) live.mel.push(end);
  if (o.voice === 'tap') { // drones duck under knocks
    const dg = G.drones.gain; dg.cancelScheduledValues(t); dg.setTargetAtTime(0.3, t, 0.01); dg.setTargetAtTime(1, t + 0.25, 0.15);
  }
  return end;
}

function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; } return null; }

export function makeSound(opts = {}) {
  const AC = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;
  if (opts.log === undefined && typeof location !== 'undefined') opts.log = /[?&]soundlog/.test(location.search);
  let G = null, mem = { notes: {} }, S = null, L = null;
  let muted = store(MUTE_KEY) === '1';
  const live = { drones: new Map(), mel: [], dropped: 0 };
  const knocked = new Set(); // guest:cycle:beat already scheduled
  const dbg = { orders: 0, taps: [], firstSoundAt: -1, log: [] };
  const audible = () => G && !muted && G.ac.state === 'running' && !(typeof document !== 'undefined' && document.hidden);
  // perf ms -> audio s, through the output's own clock when the browser offers it
  function toAudio(ms) {
    const ac = G.ac;
    if (ac.getOutputTimestamp) { const ts = ac.getOutputTimestamp(); if (ts && ts.performanceTime > 0) return ts.contextTime + (ms - ts.performanceTime) / 1000; }
    return ac.currentTime + (ms - performance.now()) / 1000 + (ac.outputLatency || ac.baseLatency || 0);
  }
  function play(o, t) {
    if (dbg.firstSoundAt < 0) dbg.firstSoundAt = t;
    playOrder(G, o, t, live); dbg.orders++;
    if (opts.log) dbg.log.push({ voice: o.voice, note: o.note, t, dur: o.dur, gain: o.gain, key: o.key });
  }
  function start() {
    if (!AC) return;
    if (!G) { try { G = buildGraph(new AC({ latencyHint: 'interactive' })); } catch (_) { G = null; return; } }
    G.master.gain.value = muted ? 0 : 0.7;
    if (!muted && G.ac.state !== 'running' && !document.hidden) G.ac.resume().catch(() => {});
  }
  function setMuted(m) {
    muted = m; store(MUTE_KEY, m ? '1' : '0');
    if (!G) return;
    G.master.gain.cancelScheduledValues(0); G.master.gain.value = m ? 0 : 0.7; // set at once: a suspended context never reaches a scheduled value
    if (m) G.ac.suspend().catch(() => {}); else start();
  }
  function muteRect(Lx) { const l = Lx || L; return l ? { x: l.W - MUTE, y: l.footY + (l.H - l.footY - MUTE) / 2, w: MUTE, h: MUTE } : null; }
  const api = {
    // the first touch anywhere wakes the sound; a touch on the speaker mutes or unmutes and goes no further
    attach(target, getS, getL) {
      target.addEventListener('pointerdown', (e) => {
        S = getS(); L = getL();
        const r = muteRect(L);
        let x = e.clientX, y = e.clientY;
        const c = opts.canvas; if (c) { const b = c.getBoundingClientRect(); x -= b.left; y -= b.top; }
        if (r && S && !S.over && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
          e.stopPropagation(); e.preventDefault(); setMuted(!muted); if (!muted) start(); return;
        }
        start();
      }, true);
      // a touch's user activation comes on its release on some phones: try again there
      for (const ev of ['pointerup', 'touchend']) target.addEventListener(ev, () => { if (G && !muted && G.ac.state !== 'running') start(); }, true);
      document.addEventListener('visibilitychange', () => {
        if (!G) return;
        if (document.hidden) { G.ac.suspend().catch(() => {}); knocked.clear(); }
        else if (!muted) G.ac.resume().catch(() => {});
      });
      window.addEventListener('pagehide', () => { if (G) G.ac.suspend().catch(() => {}); });
    },
    // each tick: its events become orders. The memory of notes is kept even when nothing can be heard, so a chain stays a tune.
    feed(St, events, now) {
      S = St;
      const r = plan(events, St, St.tick, mem); mem = r.mem;
      if (!audible()) return;
      const t0 = Math.max(G.ac.currentTime + 0.005, toAudio(now));
      for (const o of r.orders) play(o, t0 + o.at);
    },
    // each frame: the guests the picture shows knocking knock with their motifs, on the picture's beats
    frame(St, now, Lx) {
      S = St; if (Lx) L = Lx;
      if (!audible()) return;
      const ids = St.over ? [] : St.guests.slice(0, KNOCKERS);
      for (const id of ids) {
        const t = St.things[id]; if (!t) continue;
        const m = motifOf(t), hits = knockHits(t.knock), shift = (t.id * KNOCK.SHIFT) % KNOCK.CYCLE;
        // picture: beat = knockLean(knock, (now + id*977) % 3600); hit k at perf time c*3600 + hits[k] - shift
        const c0 = Math.floor((now + shift) / KNOCK.CYCLE);
        for (let c = c0; c <= c0 + 1; c++) for (let k = 0; k < hits.length; k++) {
          const at = c * KNOCK.CYCLE + hits[k] - shift;
          if (at < now || at > now + LOOK * 1000) continue;
          const key = id + ':' + c + ':' + k; if (knocked.has(key)) continue;
          knocked.add(key);
          const ta = toAudio(at);
          if (ta < G.ac.currentTime) continue;
          play({ voice: 'tap', note: m[k].note, dur: m[k].dur, gain: m[k].long ? 0.32 : 0.24 }, ta);
          dbg.taps.push({ id, k, perf: at, audio: ta });
        }
      }
      if (knocked.size > 400) knocked.clear();
    },
    // the speaker in the bottom strip's right end; hidden while the Again button shows
    draw(ctx, St, Lx) {
      if (St.over || !Lx) return;
      L = Lx;
      const r = muteRect(Lx), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      ctx.save();
      ctx.strokeStyle = 'rgba(242,229,199,0.55)'; ctx.fillStyle = 'rgba(242,229,199,0.55)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 9, cy - 3.5); ctx.lineTo(cx - 5, cy - 3.5); ctx.lineTo(cx, cy - 8); ctx.lineTo(cx, cy + 8); ctx.lineTo(cx - 5, cy + 3.5); ctx.lineTo(cx - 9, cy + 3.5); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      if (muted) { ctx.moveTo(cx + 4, cy - 4); ctx.lineTo(cx + 11, cy + 4); ctx.moveTo(cx + 11, cy - 4); ctx.lineTo(cx + 4, cy + 4); }
      else { ctx.arc(cx + 1, cy, 5, -0.9, 0.9); ctx.moveTo(cx + 4.6, cy - 7.6); ctx.arc(cx + 1, cy, 9, -0.9, 0.9); }
      ctx.stroke(); ctx.restore();
    },
    muted: () => muted, setMuted, muteRect, debug: dbg, live, graph: () => G,
  };
  return api;
}
