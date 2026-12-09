#!/usr/bin/env node
/* THE COACH GATE (HANDOFF-OPUS-SEP15 lane A2.1).
 *
 *   node test/coach.mjs
 *
 * The first quest coach teaches four things at the moment each matters: what a
 * target is, what a Push costs, why a die turns over, what Strain does. The
 * ladder (which beat on which screen) is asserted in `sim.js --test`. This gate
 * holds the PAGE's half, which the sim cannot see, by playing through real taps:
 *
 *   1. A fresh account plays a whole Depth I quest. Every beat the coach
 *      shows is shown ONCE (the page's own log and the lines on the glass
 *      agree), on the screen the ladder names, with the words DATA holds, and
 *      the save remembers it. Every beat whose moment came in that quest was
 *      shown; a beat whose moment never came is named, so a content change that
 *      stops dealing it turns this red rather than quietly shrinking it.
 *   2. The page RELOADS into that save and plays on: nothing is said again.
 *   3. A save from before the coach (the four flags absent, written as a
 *      fixture and reloaded into, never set on a live page) hears the target
 *      again on its next check.
 *   4. HOW IT GOES on the Hall, then SHOW ME AGAIN, by real taps: the four are
 *      unseen in the save and the target comes back on the next check.
 *   5. `?test=1`: a whole quest and not one line, and no flag written.
 *
 * 8 Dec 2026, a goal in sight. On an account this build makes, until its first quest
 * ends, the target beat is the GOAL line (the stage, the way down, the boss, the number
 * to reach): still one beat, one flag, said once. The first roll screen names the same
 * goal, lights the trait the first gate asks for and holds the other three dim until
 * the roll, and every pre roll of that quest lights the one it tests. A save from before
 * this hears the old target line and sees none of it.
 *
 * 8 Dec 2026, the first check sooner. Walks 1 to 5 ask the harness for the road that
 * build's accounts are on. Walk 6 is a real first visit on this one: BEGIN, ROLL, GO DOWN,
 * ROLL is the first check, with one line on it and no PUSH; leaving after the roll, or at
 * the check, comes back to the same place; the six rules never open by themselves; the
 * first board is stage 2's; and back at the Hall a Calling can be changed until the next
 * quest starts.
 *
 * ⛔ Nothing here sets a flag. The only ways a flag moves are the coach showing
 * a line, SHOW ME AGAIN being tapped, and a fixture reloaded into.
 */
import { serve, open, reporter, tap, waitScreen } from './harness.mjs';

const SEED = 2;
const { base, close } = await serve();
const { fails, say } = reporter();

/* what the glass shows: the current screen, and the coach line on it if one is visible */
const look = page => page.evaluate(() => {
  const s = window.MD_DEV.screen();
  const host = document.querySelector('#scr-' + s + ' .coachline');
  let text = null;
  if (host && !host.hidden) {
    const r = host.getBoundingClientRect();
    if (r.height > 1 && r.width > 1) text = host.textContent;
  }
  const lines = (window.MD_DEV.data().lines || {}).coach || {};
  let kind = null, filled = true, goal = false;
  /* a line may be a template ("{tn} is the target"): it matches when every
     placeholder was filled with a number, and a brace left on the glass is a fault */
  for (const k of Object.keys(lines)) {
    const rx = new RegExp('^' + lines[k].replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(boss|name)\}/g, '(.+)').replace(/\{\w+\}/g, '(\\d+)') + '$');
    if (text !== null && rx.test(text)) kind = k;
  }
  /* the goal line IS the target beat, in a first account's words */
  if (kind === 'goal') { kind = 'tn'; goal = true; }
  /* and a first descent says Push and Strain in words that say what Strain is */
  let plain = false;
  if (/New$|Press$/.test(kind || '')) { kind = kind.replace(/New$|Press$/, ''); plain = true; }
  if (text !== null && /[{}]/.test(text)) filled = false;
  let tn = null;
  if (kind === 'tn') {
    const q = window.MD_DEV.quest();
    const r = q && (q.held ? q.held.res : null);
    const shown = document.querySelector('#scr-' + s + ' .prerollcard .total, #scr-' + s + ' .resultcard .total');
    const m = shown ? /(\d+)\s*$/.exec(shown.textContent.trim()) : null;
    tn = { said: Number(((goal ? /Reach (\d+)/ : /^(\d+)/).exec(text) || [])[1]), card: m ? Number(m[1]) : null };
  }
  let gap = null;
  const card = document.querySelector('#scr-' + s + ' .prerollcard, #scr-' + s + ' .resultcard');
  if (text !== null && card && host) gap = card.getBoundingClientRect().top - host.getBoundingClientRect().bottom;
  /* which of the four dice on this card are lit and which wait */
  const row = document.querySelectorAll('#scr-' + s + ' .prerollcard .dietile');
  const dice = { n: row.length, lit: 0, wait: 0 };
  row.forEach(e => { if (e.classList.contains('lit')) dice.lit++; if (e.classList.contains('wait')) dice.wait++; });
  return { screen: s, text: text, kind: kind, filled: filled, tn: tn, gap: gap, goal: goal, plain: plain, dice: dice,
    stage: window.MD_DEV.quest() ? window.MD_DEV.quest().stageIndex + 1 : 0, words: document.querySelector('#scr-' + s).innerText.replace(/\s+/g, ' ') };
});

async function createThree(page) {
  for (let i = 0; i < 3; i++) {
    await waitScreen(page, 'creation');
    await tap(page, '#btnRoll');
    await page.waitForFunction(() => document.querySelectorAll('#creCallings .card').length > 0, { timeout: 20000 });
    await tap(page, '#creCallings .card');
    await page.waitForFunction(() => { const b = document.getElementById('btnKeep'); return !!b && !b.hidden; }, { timeout: 20000 });
    await tap(page, '#btnKeep');
  }
  await page.waitForFunction(() => ['how', 'hall'].indexOf(window.MD_DEV.screen()) >= 0, { timeout: 20000 });
  if (await page.evaluate(() => window.MD_DEV.screen()) === 'how') await tap(page, '#btnGotIt');
  await waitScreen(page, 'hall');
}

async function deployAll(page) {
  await tap(page, '#btnDeploy');
  await waitScreen(page, 'deploy');
  const picks = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('#deployList .rostrow').forEach((r, i) => { if (r.classList.contains('pickable')) out.push(i + 1); });
    return out;
  });
  for (const i of picks.slice(0, 3)) await tap(page, `#deployList .rostrow:nth-child(${i})`);
  await tap(page, '#btnGo');
  await page.waitForFunction(() => !!window.MD_DEV.quest(), { timeout: 20000 });
}

/* Plays until the Hall (or until `until` says stop), tapping what the engine's
   own policy would, and records what the coach said on every screen it landed
   on, plus the moments at which each beat was due, read off the glass and the
   quest before any tap. */
async function play(page, until) {
  const seen = [], moments = { push: 0, surge: 0, strain: 0, check: 0 };
  let turns = 0, stuck = 0, last = '';
  while (turns++ < 900) {
    const L = await look(page);
    const s = L.screen;
    if (s === 'hall' || s === 'title') break;
    const sig = await page.evaluate(() => {
      const q = window.MD_DEV.quest();
      return q ? [q.stageIndex, q.step, q.cursor, q.round, q.results.length, (q.drops || []).length, !!q.held, window.MD_DEV.screen()].join('|') : 'none';
    });
    if (sig === last) stuck++; else { stuck = 0; last = sig; }
    if (stuck > 6) { say(false, 'the walk stopped moving on ' + s + ' at ' + sig); break; }
    seen.push(L);
    if (until && until(L, seen)) break;

    if (s === 'quest') {
      const plan = await page.evaluate(() => {
        const state = window.MD_DEV.state(), q = window.MD_DEV.quest();
        const stage = window.MD.SIM.currentStage(state);
        const p = window.MD.SIM.policy.assign(state);
        const alive = id => { const c = state.roster.filter(r => r.id === id)[0]; return !!c && c.alive; };
        const living = q.party.filter(alive);
        const used = {}, out = [];
        stage.slots.forEach(function (sl, i) {
          if (sl.done) return;
          const wantN = sl.shape === 'relay' ? 2 : 1;
          const chars = (p.slots[i] && p.slots[i].chars) ? p.slots[i].chars.slice() : [];
          while (chars.length < wantN) {
            const spare = living.filter(id => chars.indexOf(id) < 0).sort((a, b) => (used[a] || 0) - (used[b] || 0))[0];
            if (spare == null) break;
            chars.push(spare);
          }
          chars.forEach(function (id) { used[id] = (used[id] || 0) + 1; out.push({ slot: i, pc: q.party.indexOf(id) }); });
        });
        return out;
      });
      for (const t of plan) {
        await tap(page, `#qParty .pc:nth-child(${t.pc + 1})`);
        await tap(page, `#qChallenges .chal:nth-child(${t.slot + 1})`);
      }
      await tap(page, '#btnResolve');
      continue;
    }
    if (s === 'preroll') {
      moments.check++;
      if (await page.evaluate(() => !!document.getElementById('chipPush'))) moments.push++;
      await tap(page, '#btnRollCheck');
      continue;
    }
    if (s === 'result') {
      moments.check++;
      const info = await page.evaluate(() => {
        const q = window.MD_DEV.quest();
        const r = q && (q.held ? q.held.res : (q.results.length ? q.results[q.results.length - 1] : null));
        return { surged: !!(r && r.roll && r.roll.surged) };
      });
      if (info.surged) moments.surge++;
      await tap(page, '#btnContinue');
      continue;
    }
    if (s === 'sheet') {
      if (await page.evaluate(() => {
        const st = window.MD_DEV.state(), q = st && st.quest;
        return !!q && q.party.some(id => { const c = st.roster.filter(r => r.id === id)[0]; return c && c.alive && c.strain > 0; });
      })) moments.strain++;
      await tap(page, '#btnSheetNext');
      continue;
    }
    if (s === 'death') { await tap(page, '#btnDeathOn'); continue; }
    if (s === 'drop') { await tap(page, '#btnSalvage'); continue; }
    if (s === 'boss') {
      const plan = await page.evaluate(() => {
        const q = window.MD_DEV.quest();
        const p = window.MD.SIM.policy.boss(window.MD_DEV.state());
        return Object.keys(p.targets).map(id => ({ pc: q.party.indexOf(id), asp: p.targets[id] }));
      });
      for (const t of plan) {
        await tap(page, `#bossParty .pc:nth-child(${t.pc + 1})`);
        await tap(page, `#bossAspects .asp:nth-child(${t.asp + 1})`);
      }
      await tap(page, '#btnBossResolve');
      continue;
    }
    if (s === 'trait') { await tap(page, '#trCards .card'); await tap(page, '#btnTraitKeep'); continue; }
    if (s === 'how') { await tap(page, '#btnGotIt'); continue; }
    say(false, 'the walk landed on a screen it does not know: ' + s);
    break;
  }
  return { seen, moments };
}

const WHERE = { tn: ['preroll', 'result'], push: ['preroll'], surge: ['result'], strain: ['sheet'] };
const shown = walk => walk.seen.filter(L => L.text);

/* the first roll screen: what it says and which dice are lit */
const roll = page => page.evaluate(() => {
  const on = id => { const e = document.getElementById(id); return !!e && !e.hidden && e.getBoundingClientRect().height > 1; };
  const n = c => document.querySelectorAll('#creDice .dietile.' + c).length;
  const need = document.querySelector('#creDice .need');
  return { goal: on('creGoal') ? document.getElementById('creGoal').textContent : '', test: on('creTest') ? document.getElementById('creTest').textContent : '',
    shaft: on('creShaft'), lit: n('lit'), wait: n('wait'), need: need ? need.firstChild.textContent : '' };
});

/* ---- 1. a fresh account, a whole quest ------------------------------------ */
{
  const { browser, page, errors } = await open(base, { width: 375, height: 667 });
  await page.evaluate(n => window.MD_DEV.seed(n), SEED);
  await tap(page, '#btnBegin');
  await waitScreen(page, 'creation');
  const r0 = await roll(page);
  say(/^Go down 6 stages and beat The\s.+\. You are at the top\.$/.test(r0.goal) && r0.shaft, 'the first roll screen names the goal and draws the way down: ' + JSON.stringify(r0.goal));
  say(r0.lit === 1 && r0.wait === 3 && !!r0.need && r0.test.indexOf('Reach ' + r0.need) > 0,
    'one trait lit with the number to reach beside it, three waiting (' + r0.lit + ', ' + r0.need + ', ' + r0.wait + ')');
  await createThree(page);
  await deployAll(page);
  const w = await play(page);
  const dev = await page.evaluate(() => window.MD_DEV.coach());
  const lines = await page.evaluate(() => window.MD_DEV.data().lines.coach || {});
  const glass = shown(w);

  const pres = w.seen.filter(L => L.screen === 'preroll');
  say(pres.length > 0 && pres.every(L => L.dice.n === 4 && L.dice.lit === 1 && L.dice.wait === 3),
    'every pre roll of a first quest lights one die of four (' + pres.length + ' of them)');
  say(dev.first === false, 'and that ends with the first quest');
  say(dev.off === false, 'the coach is on without ?test=1');
  say(glass.every(L => L.filled), 'no coach line on the glass carries an unfilled brace');
  const tnLine = glass.filter(L => L.kind === 'tn')[0];
  say(!!tnLine && tnLine.tn && tnLine.tn.said === tnLine.tn.card,
    'the target line names the target on its own card (' + (tnLine && tnLine.tn ? 'said ' + tnLine.tn.said + ', the card says ' + tnLine.tn.card : 'no target line') + ')');
  say(!!tnLine && tnLine.goal && /^Stage 1 of 6 on the way down to beat The\s/.test(tnLine.text),
    'and on a first account it says what the descent is for and how deep this is: ' + JSON.stringify(tnLine && tnLine.text));
  /* the line sits directly over its card, so the eye ties the two: at 412 wide the
     first draft put the veil's whole spacer, about 400 CSS px, between them */
  const cardBound = glass.filter(L => L.gap !== null);
  say(cardBound.length > 0 && cardBound.every(L => L.gap >= 0 && L.gap <= 24),
    'every pre roll and result line sits 0 to 24 px above its card ('
    + cardBound.map(L => L.kind + ' ' + (L.gap == null ? '?' : L.gap.toFixed(0))).join(', ') + ')');
  say(glass.every(L => !!L.kind), 'every coach line on the glass is one of DATA\'s coach lines'
    + (glass.some(L => !L.kind) ? ': ' + glass.filter(L => !L.kind).map(L => JSON.stringify(L.text)).join(', ') : ''));
  say(dev.beats.every(k => typeof lines[k] === 'string' && lines[k].length > 20),
    'DATA holds a real line for each of the ' + dev.beats.length + ' beats');

  for (const k of dev.beats) {
    const onGlass = glass.filter(L => L.kind === k);
    const inLog = dev.log.filter(e => e.kind === k);
    say(inLog.length <= 1 && onGlass.length === inLog.length,
      k + ': shown ' + onGlass.length + ' time(s) on the glass and ' + inLog.length + ' in the page\'s log, and never more than once');
    if (onGlass.length) {
      say(WHERE[k].indexOf(onGlass[0].screen) >= 0 || (k === 'strain' && onGlass[0].screen === 'sheet'),
        k + ': on the ' + onGlass[0].screen + ' screen, which is where the ladder puts it (' + WHERE[k].join(' or ') + ')');
      say(dev.seen[k] === 1, k + ': the save remembers it (seen.' + k + ' = ' + JSON.stringify(dev.seen[k]) + ')');
    }
  }
  /* a beat whose moment came must have been shown; a moment that never came is named */
  const came = { tn: w.moments.check > 0, push: w.moments.push > 0, surge: w.moments.surge > 0, strain: w.moments.strain > 0 };
  for (const k of dev.beats) {
    say(!came[k] || dev.log.some(e => e.kind === k),
      k + ': its moment came ' + (came[k] ? 'in this quest and it was taught' : 'NEVER in this quest'));
  }
  say(dev.beats.every(k => came[k]), 'seed ' + SEED + ' reaches all four moments in one Depth I quest (checks '
    + w.moments.check + ', pre rolls with a Push ' + w.moments.push + ', surges ' + w.moments.surge + ', strained sheets ' + w.moments.strain + ')');
  say(errors.length === 0, 'no console or page error on the fresh walk' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));

  /* ---- 2. reload into that save and play on: nothing again ----------------- */
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => !!window.MD_DEV && window.MD_DEV.ready === true && window.MD_DEV.screen() === 'title', { timeout: 30000 });
  await tap(page, '#btnBegin');
  await waitScreen(page, 'hall');
  await deployAll(page);
  let checks = 0;
  const w2 = await play(page, (L) => { if (L.screen === 'result') checks++; return checks >= 6; });
  const dev2 = await page.evaluate(() => window.MD_DEV.coach());
  say(checks >= 3, 'the second quest after the reload played ' + checks + ' checks (at least three, or this proves nothing)');
  say(shown(w2).length === 0 && dev2.log.length === 0,
    'after a reload into the same save the coach says nothing (' + shown(w2).map(L => L.kind).join(', ') + ')');
  say(w2.seen.every(L => L.dice.n === 0), 'and a second quest has the card as it was, one big die');

  /* ---- 3. a save from before the coach, as a fixture, reloaded into --------- */
  const old = await page.evaluate(() => {
    const s = window.MD_DEV.save();
    s.seen = { how: 1, legacies: (s.seen && s.seen.legacies) || [] };
    return s;
  });
  await page.evaluate(s => window.MD_DEV.fixture(s), old).catch(() => {});
  await page.waitForFunction(() => !!window.MD_DEV && window.MD_DEV.ready === true && window.MD_DEV.screen() === 'title', { timeout: 30000 });
  await tap(page, '#btnBegin');
  await page.waitForFunction(() => ['hall', 'quest', 'preroll', 'result', 'sheet', 'boss', 'drop', 'death', 'trait'].indexOf(window.MD_DEV.screen()) >= 0, { timeout: 20000 });
  if (await page.evaluate(() => window.MD_DEV.screen()) === 'hall') await deployAll(page);
  const w3 = await play(page, (L) => !!L.text);
  const firstOld = shown(w3)[0];
  say(!!firstOld && (firstOld.kind === 'tn' || firstOld.kind === 'surge'),
    'a save from before the coach hears it on its next check (' + (firstOld ? firstOld.kind + ' on ' + firstOld.screen : 'nothing was said') + ')');
  say(!!firstOld && !firstOld.goal && firstOld.dice.n === 0, 'in the old words and on the old card: ' + JSON.stringify(firstOld && firstOld.text));
  await browser.close();
}

/* ---- 4. HOW IT GOES, then SHOW ME AGAIN, by real taps ----------------------- */
{
  const { browser, page, errors } = await open(base, { width: 375, height: 667 });
  await page.evaluate(n => window.MD_DEV.seed(n), SEED);
  await tap(page, '#btnBegin');
  await createThree(page);
  await deployAll(page);
  await play(page);                                        /* a whole quest: the flags are set by playing */
  const before = await page.evaluate(() => window.MD_DEV.coach().seen);
  await waitScreen(page, 'hall');
  await page.evaluate(() => { const b = document.querySelector('#scr-hall .body'); b.scrollTop = b.scrollHeight; });
  await tap(page, '#btnHallHow');
  await waitScreen(page, 'how');
  await tap(page, '#btnCoachAgain');
  await waitScreen(page, 'hall');
  const after = await page.evaluate(() => window.MD_DEV.coach().seen);
  say(before.tn === 1 && ['tn', 'push', 'surge', 'strain'].every(k => after[k] === 0),
    'SHOW ME AGAIN turns the four flags from ' + JSON.stringify([before.tn, before.push, before.surge, before.strain])
    + ' to ' + JSON.stringify([after.tn, after.push, after.surge, after.strain]));
  await deployAll(page);
  const w4 = await play(page, (L) => !!L.text);
  const again = shown(w4)[0];
  say(!!again && (again.kind === 'tn' || again.kind === 'surge'), 'and the first check after it teaches again ('
    + (again ? again.kind + ' on ' + again.screen : 'nothing was said') + ')');
  say(errors.length === 0, 'no console or page error on the replay walk' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  await browser.close();
}

/* ---- 5. ?test=1: a whole quest and not one line ----------------------------- */
{
  const { browser, page, errors } = await open(base, { width: 375, height: 667, query: 'test=1' });
  await page.evaluate(n => window.MD_DEV.seed(n), SEED);
  await tap(page, '#btnBegin');
  await createThree(page);
  await deployAll(page);
  const w = await play(page);
  const dev = await page.evaluate(() => window.MD_DEV.coach());
  say(dev.off === true && dev.first === false, 'the coach knows it is off at ?test=1, and the goal with it');
  say(w.moments.check > 5, 'the ?test=1 walk played a real quest (' + w.moments.check + ' checks)');
  say(shown(w).length === 0 && dev.log.length === 0, 'at ?test=1 not one coach line in a whole quest ('
    + shown(w).map(L => L.kind + '@' + L.screen).join(', ') + ')');
  say(['tn', 'push', 'surge', 'strain'].every(k => !dev.seen[k]), 'and no flag written ' + JSON.stringify(dev.seen));
  say(errors.length === 0, 'no console or page error at ?test=1' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  await browser.close();
}

/* ---- 6. a real first visit: four taps to the first check -------------------- */
{
  const { browser, page, errors } = await open(base, { width: 375, height: 667, road: 'new' });
  const dev = () => page.evaluate(() => window.MD_DEV.coach());
  const who = () => page.evaluate(() => window.MD_DEV.state().roster.map(c => c.name + ' ' + JSON.stringify(c.stats)));
  const down = () => page.waitForFunction(() => { const b = document.getElementById('btnRoll'); return !b.hidden && b.textContent === 'GO DOWN'; }, { timeout: 20000 });
  const back = async () => {
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => !!window.MD_DEV && window.MD_DEV.ready === true && window.MD_DEV.screen() === 'title', { timeout: 30000 });
    await tap(page, '#btnBegin');
  };
  let taps = 0;
  const T = async sel => { taps++; await tap(page, sel); };
  await page.evaluate(n => window.MD_DEV.seed(n), 9);   /* after the REROLL, an account the engine's policy brings home whole, so the Hall's part runs */
  await T('#btnBegin');
  await waitScreen(page, 'creation');
  const a0 = await roll(page);
  say(/^Go down 6 stages and beat The\s/.test(a0.goal) && a0.shaft && /Reach 3 to pass/.test(a0.test) && a0.lit === 0,
    'a first visit: the goal, the way down, and the number to reach before a die is thrown: ' + JSON.stringify(a0.test));
  await T('#btnRoll');
  await down();
  const a1 = await roll(page), hero = (await who())[0];
  say(a1.lit === 1 && a1.need === '3' && /It (always )?reaches 3|always reaches 3/.test(a1.test), 'after it the best die is lit with the 3 beside it: ' + JSON.stringify(a1.test));
  const btn = await page.evaluate(() => ['btnRoll', 'btnReroll'].map(id => { const r = document.getElementById(id).getBoundingClientRect(); return { w: r.width, h: r.height, t: r.top }; }));
  say(btn.every(b => b.w >= 48 && b.h >= 48) && btn[1].t + btn[1].h <= btn[0].t, 'GO DOWN and the REROLL over it are both a thumb wide ('
    + btn.map(b => b.w.toFixed(0) + 'x' + b.h.toFixed(0)).join(', ') + ')');
  await back();
  await waitScreen(page, 'creation');
  await down();
  say((await who()).join() === hero, 'somebody who leaves after the roll comes back to the same person and GO DOWN');
  /* the one REROLL: somebody else, and still two more to come (it used to cost one of the three) */
  await tap(page, '#btnReroll');
  await page.waitForFunction(() => document.getElementById('btnRoll').hidden, { timeout: 5000 });
  await down();
  const again = await who();
  say(again.length === 1 && again[0] !== hero && await page.evaluate(() => window.MD_DEV.account().freeRolls === 2 && document.getElementById('btnReroll').hidden),
    'one REROLL gives somebody else, once, and costs nobody');
  await T('#btnRoll');
  await waitScreen(page, 'preroll');
  const c1 = await look(page), noPush = () => page.evaluate(() => !document.getElementById('chipPush') && !/PUSH|Strain|failure/.test(document.getElementById('scr-preroll').innerText));
  say(c1.kind === 'tn' && c1.goal && c1.tn.said === 3 && c1.dice.lit === 1 && await noPush(), 'the first check: one line, the number, and no PUSH or Strain yet: ' + JSON.stringify(c1.text));
  const three = await who();
  say(three.length === 3 && three[0] === again[0], 'two more went down with the one who was rolled');
  await back();
  await waitScreen(page, 'preroll');
  const c2 = await look(page);
  say(c2.text === c1.text && await noPush() && (await who()).join() === three.join(), 'somebody who leaves at the first check comes back to it, and to its line');
  await T('#btnRollCheck');
  await waitScreen(page, 'result');
  say(taps === 4, 'the first check is answered on tap ' + taps);
  const w = await play(page);
  const g = shown(w), pres = w.seen.filter(L => L.screen === 'preroll');
  say(!w.seen.some(L => L.screen === 'how'), 'the six rules never open by themselves');
  say(pres.length > 0 && pres[0].kind === 'push' && pres[0].plain, 'PUSH is said on the second check, with what Strain is: ' + JSON.stringify(pres[0] && pres[0].text));
  say(['push', 'surge', 'strain'].every(k => g.filter(L => L.kind === k).length <= 1) && g.filter(L => L.kind === 'strain').every(L => L.plain) && g.every(L => L.filled && L.kind),
    'every beat once, each one of DATA\'s lines (' + g.map(L => L.kind).join(', ') + ')');
  const sheet = w.seen.filter(L => L.screen === 'sheet')[0], board = w.seen.filter(L => L.screen === 'quest')[0];
  const order = w.seen.map(L => L.screen), at = s => order.indexOf(s);
  say(at('sheet') > 0 && (at('drop') < 0 || at('sheet') < at('drop')) && at('sheet') < at('quest'), 'the first sheet comes before the first relic and the first board');
  say(!!sheet && /Now you choose who does what/.test(sheet.words) && !/times in 100/.test(sheet.words), 'the first sheet hands over the choice and has no lesson on it');
  say(!!board && board.stage === 2 && /Tap a person\./.test(board.words), 'the first board is stage 2\'s and says what to tap');
  const bossAt = w.seen.filter(L => L.screen === 'boss')[0];
  say(!bossAt || /Every Aspect left standing hits back/.test(bossAt.words), 'the boss says what an Aspect does (' + (bossAt ? 'met' : 'NOT met in this walk') + ')');
  await waitScreen(page, 'hall');
  const left = await page.evaluate(() => window.MD_DEV.state().roster.length);
  say((await dev()).road === 3, 'the first quest over, the mark says so (' + left + ' alive)');
  if (left) {
    say(await page.evaluate(() => /Callings were picked for you/.test(document.getElementById('hallNote').textContent)), 'and the Hall says the Callings can be changed');
    const was = await page.evaluate(() => window.MD_DEV.state().roster[0].calling);
    await page.evaluate(() => document.querySelector('#hallCompany .pc').scrollIntoView({ block: 'center' }));
    await tap(page, '#hallCompany .pc');
    await waitScreen(page, 'character');
    await page.evaluate(() => document.querySelector('#chBody .pick:not(.on)').scrollIntoView({ block: 'center' }));
    const picks = await page.evaluate(() => [document.querySelectorAll('#chBody .pick').length, document.querySelectorAll('#chBody .pick.on').length]);
    await tap(page, '#chBody .pick:not(.on)');
    const now = await page.evaluate(() => window.MD_DEV.save().roster[0].calling);
    say(picks[0] === 3 && picks[1] === 1 && now !== was, 'a tap on the person, then on a Calling, changes it in the save (' + was + ' to ' + now + ')');
    await tap(page, '#btnCharBack');
    await waitScreen(page, 'roster');
    await tap(page, '#btnRosterBack');
    await waitScreen(page, 'hall');
    if (!await page.evaluate(() => document.getElementById('btnDeploy').disabled)) {
      await deployAll(page);
      say((await dev()).road === 0, 'and the next quest closes that door');
    }
  }
  say(errors.length === 0, 'no console or page error on a first visit' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  await browser.close();
}

close();
console.log(fails.length ? '\nCOACH FAILED: ' + fails.length : '\nCOACH OK');
process.exit(fails.length ? 1 : 0);
