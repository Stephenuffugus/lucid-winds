// ═══ LUCID WINDS: the patience hands ═══
// Shared by the patience games (Klondike, FreeCell, Spider, Pyramid, Golf,
// Tripeaks): picking a card up with a finger, the shake of a card that cannot
// go, the hint that leans towards its place, the paper sheets (new deal, no
// moves left), and the game kept between visits. ES5, no dependencies; it
// uses LW_TABLE (games/_table.js) when the lamp table is on and does its own
// gliding when it is not.
(function(global){
'use strict';
var doc=document;
function still(){ try{ return global.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } }
function lamp(){ return !!(global._cdLampOn&&global._cdLampOn()); }
function table(){ return lamp()&&global.LW_TABLE&&global.LW_TABLE.from?global.LW_TABLE:null; }
function each(a,f){ for(var i=0;i<a.length;i++)f(a[i],i); }
function plain(r){ return {left:r.left,top:r.top,width:r.width,height:r.height,right:r.right,bottom:r.bottom}; }

// ── the look of what is added here ──
function css(){
  if(doc.getElementById('lw-pat-css'))return;
  var L='html.cd-lamp ', D='/assets/table-kit/', s=doc.createElement('style'); s.id='lw-pat-css';
  s.textContent=''
  +'.lw-hands{touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}'
  +'.lw-press{filter:brightness(1.07) saturate(1.05);scale:1.03}'
  +'.lw-lift{transition:none!important;pointer-events:none;cursor:grabbing}'
  +'.lw-lift{box-shadow:0 2px 3px rgba(20,8,20,.30),8px 20px 16px rgba(20,8,20,.38),14px 36px 36px rgba(20,8,20,.32)!important}'
  +'.lw-no{box-shadow:0 0 0 3px #c9503f,0 0 14px 4px rgba(201,80,63,.6)!important}'
  +'.lw-dot{position:fixed;z-index:9980;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#fffbe6,#ffd04a 52%,#e08f0e);box-shadow:0 0 0 1px rgba(120,66,10,.55),0 0 12px 4px rgba(255,214,110,.75);pointer-events:none}'
  +'.lw-lift.lw-under{box-shadow:0 0 0 .5px rgba(48,32,16,.6),8px 10px 16px rgba(0,0,0,.26)!important}'
  +'.lw-hands .gc-legal{transition:box-shadow .08s linear}'
  +'.lw-nay{animation:lwNay .15s ease-in-out both}@keyframes lwNay{0%,100%{translate:0 0}40%{translate:3px 0;outline:3px solid #d0523f}75%{translate:-2px 0;outline:3px solid rgba(208,82,63,.6)}}'
  +'.gc.lw-over,.lw-over{box-shadow:0 0 0 3px #ffd25e,0 0 20px 7px rgba(255,206,90,.62)!important}'
  +L+'.gc.lw-over{box-shadow:0 0 0 3px #ffd25e,0 0 20px 7px rgba(255,206,90,.62)!important}'
  +'.lw-goal{animation:lwGoal 2.8s ease both}.lw-goal.lw-to{animation:lwTo 2.8s ease both}@keyframes lwTo{0%,100%{outline:3px solid rgba(255,214,110,0);outline-offset:0;box-shadow:0 0 0 0 rgba(255,206,90,0)}8%,48%,88%{outline:3px solid #ffcf4a;outline-offset:0;box-shadow:0 0 0 4px rgba(58,31,11,.4),0 0 18px 9px rgba(255,206,90,.6)}28%,68%{outline:3px solid #ffcf4a;outline-offset:2px;box-shadow:0 0 0 6px rgba(58,31,11,.3),0 0 28px 14px rgba(255,206,90,.45)}}'
  +'@keyframes lwGoal{0%,100%{outline:3px solid rgba(255,210,94,0);filter:drop-shadow(0 0 0 rgba(255,206,90,0))}8%,88%{outline:4px solid #ffcf4a;filter:drop-shadow(0 0 1px #3a1f0b) drop-shadow(0 0 10px rgba(255,206,90,.8))}}'
  +'#fg-ag .gcr .gb svg{width:19px;height:19px;vertical-align:-4px;margin-right:6px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}'
  +'#fg-ag .gcr .gb.lw-ready{animation:lwReady 2.2s ease-in-out infinite}'
  +L+'#fg-ag .gcr .gb.lw-ready{background:linear-gradient(180deg,#f0cf83,#bd8f40)!important;color:#2b1608!important;border-color:#ffe3a4!important;text-shadow:0 1px 0 rgba(255,244,210,.5)!important}'
  +'@keyframes lwReady{50%{filter:brightness(1.12)}}'
  // five controls in two rows upright, one column lying down
  +'@media (orientation:portrait),(min-height:521px){html.shell-locked-fill #fg-ag .gcr.lw-r5{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;max-width:440px!important}#fg-ag .gcr.lw-r5>*{grid-column:span 2}#fg-ag .gcr.lw-r5>:nth-child(n+4){grid-column:span 3}}'
  +'@media (orientation:portrait),(min-height:521px){html.shell-locked-fill #fg-ag .gcr.lw-r4{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;max-width:440px!important}}'
  // the paper sheets
  +'#LWPS{position:fixed;inset:0;z-index:9990;display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;background:rgba(8,12,8,.78);animation:lwFade .2s ease both}'
  +L+'#LWPS{background:radial-gradient(ellipse at 45% 32%,rgba(30,14,5,.42) 0%,rgba(14,6,2,.80) 78%)}'
  +'.lwp{width:100%;max-width:372px;max-height:100%;overflow:auto;box-sizing:border-box;padding:18px 16px 8px;border-radius:16px;background:#fbf4e2;color:#4a3626;font-family:TableSerif,Georgia,"Noto Serif",serif;box-shadow:0 0 0 1px #8f6a2a,0 0 0 5px #fbf4e2,0 0 0 6px #b98a3e,0 18px 44px rgba(0,0,0,.6);animation:lwDrop .34s cubic-bezier(.2,1.1,.35,1) both}'
  +L+'.lwp{background:#fbf4e2 url('+D+'felt.webp) 0 0/128px 128px;background-blend-mode:soft-light}'
  +'.lwp h3{margin:0 0 2px;font:600 1.45rem/1.15 TableSerif,Georgia,serif;color:#5a2a12;text-align:center;letter-spacing:0}'
  +'.lwp p{margin:4px 6px 12px;font-size:.92rem;line-height:1.35;text-align:center;color:#6d543c}'
  +'.lwp button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;box-sizing:border-box}'
  +'.lwp button:active{transform:translateY(1px);filter:brightness(.96)}'
  +'.lwp-seg{display:flex;gap:8px;margin:10px 0 12px}'
  +'.lwp-seg button{flex:1;min-height:48px;border-radius:11px;border:1px solid #b98a3e;background:rgba(185,138,62,.12);color:#6b4c30;font-size:1rem;font-weight:600}'
  +'.lwp-seg button.on{background:linear-gradient(180deg,#6d4326,#432512);color:#ffeccb;border-color:#432512;box-shadow:inset 0 1px 0 rgba(255,226,170,.28)}'
  +'.lwp-row{display:block;width:100%;min-height:58px;margin:0 0 8px;padding:9px 14px;text-align:left;border-radius:12px;border:1px solid #cdb083;background:linear-gradient(180deg,#fffaf0,#f1e4c8);color:#4a2c16;box-shadow:0 2px 0 #cdb083}'
  +'.lwp-row b{display:block;font-size:1.03rem;font-weight:600;line-height:1.2}.lwp-row span{display:block;font-size:.8rem;line-height:1.3;color:#735a41;margin-top:2px}'
  +'.lwp-row.top{background:linear-gradient(180deg,#fbe5a6,#e2b45c 48%,#c08a38);border-color:#8f6a2a;color:#3a1f0b;box-shadow:inset 0 2px 1px #fff6d8,0 3px 0 #7a4d17,0 6px 10px rgba(60,30,8,.3)}.lwp-row.top span{color:#5c3713}'
  +'.lwp p.lwp-note{margin:-4px 6px 10px;font-size:.84rem}'
  +'.lwp-row{position:relative}.lwp-week{position:absolute;right:14px;top:12px;display:flex;gap:4px}.lwp-week i{width:9px;height:9px;border-radius:50%;box-shadow:inset 0 0 0 1.5px #b98a3e}.lwp-week i.on{background:radial-gradient(circle at 35% 30%,#ffe9ab,#c08a2e 70%);box-shadow:0 0 0 1px #8f6a2a}'
  +'.lwp-pins{display:flex;justify-content:center;gap:16px;margin:12px 0 2px;font-size:.8rem;line-height:1.2;color:#8a765f}.lwp-pins>span{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:64px}.lwp-pins i{width:30px;height:30px;border-radius:50%;box-shadow:inset 0 0 0 2px #cdb083,inset 0 2px 5px rgba(90,60,20,.25)}'
  +'.lwp-tot b{font-size:1.7rem;color:#7d3a12;line-height:1.1}.lwp-tot{line-height:1.45}.lwp-all{display:block;margin-top:8px;color:#8a5a12;font-weight:600}'
  +'.lwp-climb{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:5px 3px;margin:14px auto 0;font-size:.8rem;color:#6b4c30}.lwp-climb i{width:14px;height:8px;border-radius:2px;box-shadow:inset 0 0 0 1.5px #b99a68}.lwp-climb i.on{background:linear-gradient(#e9bd5f,#a87423);box-shadow:none}.lwp-climb i.new{animation:lwPin .6s .7s cubic-bezier(.2,1.4,.4,1) both}.lwp-climb em{font-style:normal;flex-basis:100%}'
  +'#LWGE .ge-card button.ge-m{min-height:48px;margin-top:12px;border-radius:12px;border:1.5px solid #a87423;background:rgba(255,250,235,.55);color:#5a2a12;font-size:.92rem;font-weight:600;padding:8px 12px;cursor:pointer}'
  +'.lwp-pins .on{color:#4a3626;font-weight:600}.lwp-pins .on i{background:radial-gradient(circle at 50% 50%,#fff3c8 0 14%,#a87423 15% 20%,transparent 21%),radial-gradient(circle at 34% 28%,#ffefb8 0%,#e3b04a 38%,#a36f22 78%,#7d5216 100%);box-shadow:0 0 0 1.5px #7d5216,0 3px 5px rgba(60,35,5,.4);animation:lwPin .5s cubic-bezier(.2,1.4,.4,1) both}.lwp-pins>span:nth-child(2) i{animation-delay:.18s}.lwp-pins>span:nth-child(3) i{animation-delay:.36s}'
  +'@keyframes lwPin{from{opacity:0;transform:scale(2)}}'
  +'.lwp-end{display:block;width:100%;min-height:48px;border:0;background:none;color:#6b4c30;font-size:.92rem;text-decoration:underline}'
  +'html.lt-sc body #LWGE .ge-card.lost{position:relative;padding:20px 18px 18px!important;width:min(88vw,360px)!important}html.lt-sc body #LWGE .ge-card.lost button.ge-a{width:100%;min-height:58px!important;padding:8px 16px!important;border:0!important;border-radius:29px!important;color:#3a1f0b!important;font-size:1.14rem!important;font-weight:600!important;text-shadow:0 1px 0 rgba(255,240,196,.7);background:linear-gradient(180deg,#ffe08a,#f7b733)!important;box-shadow:0 0 0 2.500px #fff3d8,0 6px 0 1px #8a4f14,0 11px 14px rgba(16,6,28,.35)!important}'
  +'html.lt-sc body #LWGE .ge-card button.ge-m{border:0!important;border-radius:26px!important;min-height:50px;color:#fff3d8!important;background:linear-gradient(180deg,#5a4180,#33204f 70%,#2a1942)!important;box-shadow:0 0 0 2px #1a0c2a,0 4px 7px rgba(12,5,20,.4),inset 0 1.5px 0 rgba(255,236,203,.45)!important}'
  +'html.lt-sc body #LWGE .ge-card button.ge-b{position:absolute!important;z-index:3;left:10px;top:10px;width:48px!important;height:48px!important;min-height:48px!important;margin:0!important;padding:0!important;font-size:0!important;border:2px solid #ffeccb!important;border-radius:50%!important;background:linear-gradient(45deg,transparent 47%,#ffeccb 47% 53%,transparent 53%) 50%/18px 18px no-repeat,linear-gradient(-45deg,transparent 47%,#ffeccb 47% 53%,transparent 53%) 50%/18px 18px no-repeat,radial-gradient(circle at 38% 28%,#4a3566,#24163a 62%,#170c28)!important;box-shadow:0 3px 0 rgba(16,6,28,.55)!important}'
  +'html.lt-sc body #LWGE .ge-card.lost .ge-t{padding:0 44px}'
  +'html.lt-sc .lwp-end{width:auto;margin:6px auto 4px;padding:0 24px;border-radius:24px;color:#fff3d8;font-size:1rem;font-weight:600;text-decoration:none;background:linear-gradient(180deg,#5a4180,#33204f 70%,#2a1942);box-shadow:0 0 0 2px #1a0c2a,0 3px 6px rgba(12,5,20,.35),inset 0 1.5px 0 rgba(255,236,203,.45)}'
  +'@media (orientation:landscape) and (max-height:520px){html body #LWGE .ge-card:has(.lwp-tot){display:grid!important;width:min(92vw,680px)!important;max-height:calc(100vh - 20px);overflow:auto;grid-template-columns:1fr 1fr;grid-template-rows:repeat(6,auto);gap:0 26px;align-content:center;justify-items:center;padding:14px 24px 6px!important}html body #LWGE .ge-card:has(.lwp-tot) .ge-l{grid-column:2;grid-row:1/7;align-self:center;margin:0!important}html body #LWGE .ge-card:has(.lwp-tot) .ge-ic{grid-column:1;width:84px!important;height:72px!important;margin:0!important}html body #LWGE .ge-card:has(.lwp-tot) .ge-t,html body #LWGE .ge-card:has(.lwp-tot) .ge-s,html body #LWGE .ge-card:has(.lwp-tot) button{grid-column:1}html body #LWGE .ge-card:has(.lwp-tot) .ge-t{margin-top:4px!important}}'
  +'@media (orientation:landscape) and (max-height:520px){.lwp{max-width:640px;padding:12px 16px 4px}.lwp-rows{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}.lwp-seg{margin:8px auto 10px;max-width:340px}.lwp p{margin:2px 6px 8px}}'
  +'.lwp p{text-wrap:balance}.lwp-row em{display:none}'
  +'.lwp.lwp-m{max-width:400px;padding:16px 18px 10px;text-align:center}.lwp-m p{margin:4px 6px 14px}.lwp-m .lwp-rows{display:flex;flex-wrap:wrap;justify-content:space-evenly;gap:26px 6px;margin:0 0 6px}html.lt-sc .lwp-m::before{content:"";display:block;height:118px;margin:0 0 4px;background:var(--lt-lost,url('+D+'lost.webp)) 50%/contain no-repeat;animation:lwSag .5s cubic-bezier(.3,1.4,.5,1) both}@keyframes lwSag{from{transform:translateY(-16px) scale(.86);opacity:0}}html.lt-sc .lwp-m .lwp-end{background:none;box-shadow:none;color:#6b3d10;text-decoration:underline;text-underline-offset:4px;margin:0 auto}html.lt-sc:has(.lwp-m) .kl-g,html.lt-sc:has(.lwp-m) #fg-ag>.gu-bar,html.lt-sc:has(.lwp-m) #fg-ag .gm{visibility:hidden!important}@media (orientation:landscape) and (max-height:520px){.lwp.lwp-m{max-width:510px;padding:10px 20px 6px;display:grid;grid-template-columns:170px 1fr;column-gap:16px;align-items:center}html.lt-sc .lwp-m::before{grid-row:1/3;height:112px}.lwp-m .lwp-rows,.lwp-m .lwp-end{grid-column:1/3}.lwp-m .lwp-rows{display:flex;gap:18px 6px}}'
  +'.lwp-m .lwp-row{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:7px;flex:0 1 104px;width:auto;min-height:78px;margin:0;padding:0;border:0;background:none!important;box-shadow:none!important;text-align:center}.lwp-m .lwp-row span{display:none}.lwp-m .lwp-row b{font-size:.95rem;line-height:1.1;white-space:nowrap}'
  +'.lwp-m .lwp-row em{display:flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:50%;background:radial-gradient(circle at 38% 28%,#5b4382,#2f1f4a 60%,#1e1233);box-shadow:0 0 0 2px #fff6e0,0 0 0 4px #2a1942,0 5px 8px 2px rgba(16,6,28,.35)}.lwp-m .lwp-row em svg{width:26px;height:26px;fill:none;stroke:#ffeccb;stroke-width:2.200;stroke-linecap:round;stroke-linejoin:round}'
  +'.lwp-m .lwp-row.top{flex:1 0 100%;display:grid;grid-template-columns:auto auto;justify-content:center;align-content:center;column-gap:14px;row-gap:2px;min-height:66px;padding:8px 16px;border-radius:33px;color:#3a1f0b;background:linear-gradient(180deg,#ffe08a,#f7b733)!important;box-shadow:0 0 0 2.500px #fff3d8,0 6px 0 1px #8a4f14,0 11px 14px rgba(16,6,28,.35)!important}.lwp-m .lwp-row.top span{display:block;grid-column:2;text-align:left;font-size:.86rem;color:#6b3d10;font-weight:600}.lwp-m .lwp-row.top b{grid-column:2;text-align:left;font-size:1.2rem}.lwp-m .lwp-row.top em{grid-row:1/3;width:40px;height:40px;box-shadow:0 0 0 2px #fff3d8}.lwp-m .lwp-row.top em svg{width:22px;height:22px}'
  +'html:not(.cd-lamp) #fg-ag .gcr:has(>:nth-child(4)){display:flex!important;flex-wrap:wrap;gap:8px!important;justify-content:center;max-width:404px!important;margin:6px auto!important}html:not(.cd-lamp) #fg-ag .gcr:has(>:nth-child(4))>.gb{flex:1 1 112px!important;width:auto!important;min-width:0!important;margin:0!important;padding-left:8px!important;padding-right:8px!important}'
  +'.lwp-m .lwp-row:active em{transform:translateY(2px);filter:brightness(1.15)}'
  // THE WIN: the cup on a wooden shelf before the lit cloth, the four kings behind it, the medals below
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot){padding:0!important;display:block!important;overflow:hidden auto;--cup:min(33vh,300px);background:radial-gradient(ellipse 90% 38vh at 50% 17vh,rgba(255,226,130,.80),rgba(255,190,80,.34) 48%,transparent 76%),var(--lt-scu,linear-gradient(#2d6b48,#2d6b48)) 50% 100%/cover!important;animation:lwRise .38s cubic-bezier(.2,.9,.3,1) both}@keyframes lwRise{from{transform:translateY(100%)}}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot)::before{content:"";position:absolute;left:50%;top:calc(var(--cup)*.56);width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;background:repeating-conic-gradient(rgba(255,196,72,.36) 0 9deg,transparent 9deg 22.5deg);-webkit-mask:radial-gradient(circle,#000 0,rgba(0,0,0,.55) 12vmax,transparent 30vmax);mask:radial-gradient(circle,#000 0,rgba(0,0,0,.55) 12vmax,transparent 30vmax);animation:lwRays 60s linear infinite;pointer-events:none}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .ge-card{position:relative;width:100%!important;max-width:none;min-height:100%;box-sizing:border-box;margin:0;padding:12px 18px 14px!important;background:none!important;border-radius:0!important;box-shadow:none!important;animation:none!important;isolation:isolate}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .ge-card::before{content:"";position:absolute;z-index:-1;left:0;right:0;top:var(--cup);bottom:0;background:linear-gradient(180deg,rgba(255,226,170,.20),transparent 90px),linear-gradient(180deg,rgba(44,20,64,.80),rgba(24,10,40,.92));border-top:5px solid #f7c14a;box-shadow:0 -1px 0 #fff3c8,0 -14px 26px rgba(20,6,34,.35)}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .ge-card::after{content:none}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .ge-ic{position:relative;z-index:1;width:calc(var(--cup)*.62)!important;height:calc(var(--cup)*.607)!important;margin:calc(var(--cup)*.393 - 3px) 0 12px!important;filter:drop-shadow(0 10px 9px rgba(20,8,0,.5));transform-origin:50% 100%;animation:lwCup .62s .62s cubic-bezier(.2,1.3,.4,1) both}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .ge-t{color:#ffeccb!important;font-size:clamp(1.6rem,8.2vw,2.15rem)!important;letter-spacing:0!important;margin:6px 0 0!important;text-shadow:0 2px 0 rgba(30,12,2,.7),0 3px 12px rgba(20,8,0,.7)}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .ge-l{color:#f6e2b8!important;width:100%;max-width:440px;margin:4px 0 0!important;text-shadow:0 1px 2px rgba(20,8,0,.8)}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .ge-s{color:#e6cc9c!important;font-style:normal!important;font-size:.86rem!important;margin:8px 0 0!important;text-shadow:0 1px 2px rgba(20,8,0,.8)}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-tot{font-size:1rem;line-height:1.3}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-tot b{font-size:1.5rem;color:#ffd98a}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-all{color:#ffd98a}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-pins{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:10px 0 0;font-size:.95rem;color:#c3b2d6}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-pins>span{min-width:0;gap:3px;text-wrap:balance}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-pins .on{color:#ffeccb}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-pins i{width:clamp(76px,11.2vh,104px);height:calc(clamp(76px,11.2vh,104px)*1.2);border-radius:0;box-shadow:none;background:url('+D+'medal-off.webp) 50%/contain no-repeat}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-pins .on i::before{content:"";position:absolute;inset:0}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-pins .on i::before{background:var(--md) 50%/contain no-repeat;animation:lwMed .42s 1.05s cubic-bezier(.3,1.5,.5,1) both;transform-origin:50% 0}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-pins>span:nth-child(2) i::before{animation-delay:1.23s}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-pins>span:nth-child(3) i::before{animation-delay:1.41s}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-pins>span i{position:relative;overflow:visible;opacity:1}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-climb{color:#f0d7a6}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .rm-sh{margin:10px 0 0}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .rm-sh em{color:#ffe3ae}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) button.ge-a{width:100%;max-width:400px;min-height:60px!important;padding:8px 18px!important;margin:14px 0 0!important;border:0!important;border-radius:32px!important;color:#3a1f0b!important;font-size:1.3rem!important;font-weight:600!important;text-shadow:0 1px 0 rgba(255,240,196,.7);background:linear-gradient(180deg,#ffe08a,#f7b733)!important;box-shadow:0 0 0 2.500px #fff3d8,0 6px 0 1px #8a4f14,0 13px 16px rgba(16,6,28,.45)!important}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) button.ge-m{width:100%;max-width:400px;min-height:50px;margin:12px 0 0;border:0;border-radius:26px;color:#ffeccb;font-size:1.05rem}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) button.ge-b{font-size:0!important;text-decoration:none!important}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-fan{display:block;position:absolute;z-index:0;left:50%;top:calc(var(--cup)*.07);width:0;height:0}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-fan i{position:absolute;left:calc(var(--cup)*-.23);top:0;width:calc(var(--cup)*.46);height:calc(var(--cup)*.644);border-radius:7px;background:#fbf4e2 url('+D+'deck-s.webp) 100% 0/1300% 400% no-repeat;box-shadow:0 1px 1px rgba(8,4,1,.5),3px 7px 12px rgba(8,4,1,.45);transform-origin:50% 122%;animation:lwFan .3s .34s cubic-bezier(.2,1.1,.35,1) both}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-fan i:nth-child(1){--a:-48deg;transform:rotate(-48deg);background-position:83.333% 100%}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-fan i:nth-child(2){--a:-17deg;transform:rotate(-17deg);background-position:91.667% 33.333%}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-fan i:nth-child(3){--a:17deg;transform:rotate(17deg);background-position:100% 0%}'
  +'html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-fan i:nth-child(4){--a:48deg;transform:rotate(48deg);background-position:0% 66.667%}'
  +'html.lt-kings.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-fan i{animation:lwFade .14s .62s both}'
  +'.lwp-fan{display:none}@keyframes lwFan{from{transform:rotate(0);opacity:0}}@keyframes lwRays{to{transform:rotate(360deg)}}@keyframes lwCup{0%{opacity:0;transform:translateY(-60px) scale(.8)}62%{opacity:1;transform:translateY(0) scale(1.05,.93)}100%{transform:none}}@keyframes lwMed{0%{opacity:0;transform:translateY(-26px) rotate(-16deg) scale(1.25)}60%{opacity:1;transform:rotate(7deg)}100%{transform:none}}'
  +'@media (orientation:landscape) and (max-height:520px){html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot){--cup:min(60vh,262px);background:linear-gradient(0deg,rgba(24,10,42,.92) 0,rgba(24,10,42,.72) 22%,rgba(24,10,42,0) 38%),radial-gradient(ellipse 34vw 66vh at 20vw 38vh,rgba(255,226,130,.80),rgba(255,190,80,.34) 48%,transparent 76%),var(--lt-scl,linear-gradient(#2d6b48,#2d6b48)) 50% 100%/cover!important}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot)::before{left:20vw}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .ge-card{display:grid!important;grid-template-columns:40vw 1fr 1fr;grid-template-rows:auto auto 1fr auto auto;gap:0 12px;justify-items:center;align-content:center;padding:4px 18px 14px 0!important;max-height:none;overflow:visible}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .ge-card::before{left:40vw;top:0;border-top:0;border-left:5px solid #d9a950;box-shadow:-1px 0 0 #ffe9ae,inset 2px 0 0 #7a4d17,-14px 0 26px rgba(0,0,0,.35)}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .ge-ic{grid-column:1!important;grid-row:1/4;align-self:end;margin:8px 0 0!important}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .ge-t{grid-column:1!important;grid-row:4;align-self:end;margin:6px 8px 0!important;font-size:1.75rem!important;line-height:1.1!important;padding-left:12px}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .ge-s{grid-column:1!important;grid-row:5;align-self:center;margin:0 0 0 12px!important}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .ge-l{grid-column:2/4!important;grid-row:1/4!important;align-self:center;max-width:480px;margin:0 0 0 12px!important}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) button.ge-a{grid-column:2/4!important;grid-row:4;margin:-4px 0 0 12px!important;max-width:470px;min-height:54px!important}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) button.ge-m{grid-column:2!important;grid-row:5;margin:12px 0 0 12px!important}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) button.ge-m{grid-column:2/4!important;max-width:470px}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-pins{margin-top:4px}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-pins i{width:78px;height:93px}html.lt-kings.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .ge-l{animation:lwFade .3s .42s both}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .rm-sh>span{display:none}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .rm-sh em{margin-top:4px}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-fan{left:20vw;top:calc(var(--cup)*.14)}}'
  +'@media (orientation:portrait) and (min-height:800px){html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot){--dn:2vh;--cup:min(31vh,300px)}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .ge-card::before{top:calc(var(--cup) + var(--dn))}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot)::before{top:calc(var(--cup)*.56 + var(--dn))}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-fan{top:calc(var(--cup)*.07 + var(--dn))}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .ge-ic{margin-top:calc(var(--cup)*.393 - 3px + var(--dn))!important}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .rm-sh{margin-top:12px}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) .lwp-pins{margin-top:10px}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) button.ge-a{margin-top:14px!important;min-height:72px!important}html.cd-lamp body #LWGE:has(.ge-card:not(.lost) .lwp-tot) button.ge-m{margin-top:14px;min-height:52px}}'
  +'@keyframes lwFade{from{opacity:0}}@keyframes lwDrop{from{opacity:0;transform:translateY(-22px) scale(.97)}}'
  +'@media (prefers-reduced-motion:reduce){#LWPS,.lwp,.lwp-pins .on i,.lwp-climb i.new,#fg-ag .gcr .gb.lw-ready,#LWGE:before,#LWGE .ge-ic,#LWGE .lwp-pins i::before,#LWGE .lwp-fan i{animation:none!important}}';
  doc.head.appendChild(s);
}

var ICON={
  undo:'<svg viewBox="0 0 24 24"><path d="M9 7H15a5 5 0 0 1 0 10H8"/><path d="M12 3 8 7l4 4"/></svg>',
  hint:'<svg viewBox="0 0 24 24"><path d="M9.5 18h5M10.5 21h3"/><path d="M8.6 14.4A6 6 0 1 1 15.4 14.4c-.6.5-.9 1-.9 1.6h-5c0-.6-.3-1.1-.9-1.6z"/></svg>',
  end:'<svg viewBox="0 0 24 24"><path d="M5 13l4.5 4.5L19 7"/></svg>',
  deal:'<svg viewBox="0 0 24 24"><rect x="4" y="6" width="10" height="14" rx="2"/><path d="M9 3.5h8.5a2 2 0 0 1 2 2V17"/></svg>',
  again:'<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.200-5.100"/><path d="M19.500 3.500v4.200h-4.200"/></svg>',
  back:'<svg viewBox="0 0 24 24"><path d="M12 6.500L6 12l6 5.500M18.500 6.500L12.500 12l6 5.500"/></svg>',
  style:'<svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="2"/><path d="M12 8.5l2.4 3.5L12 15.5 9.600 12z"/></svg>'
};

// ═══ A FINGER PICKS A CARD UP ═══
// hands(root,{lift,busy,busyTap}): every card that can be held carries data-g.
// lift(g) answers null, or {els:[the cards that come along, first one leading],
// spots:[{el,id,tall}], drop:function(id)}. drop moves the game on and draws it.
// A press that never travels is left alone, so a tap stays a tap.
function hands(root,opt){
  css(); root.classList.add('lw-hands');
  var cur=null, eatUntil=0, owed=[];
  function onWay(q,x,y){ var r=q.getBoundingClientRect(), o=away(q), dx=o[0], dy=o[1]; if(Math.abs(dx)+Math.abs(dy)<3)return false; return x<r.left-dx||x>r.right-dx||y<r.top-dy||y>r.bottom-dy; }
  function find(t,x,y){
    var el=t&&t.closest?t.closest('[data-g]'):null;
    // a hint is on show: a touch on the place the shown card has just risen from still means that card
    if(LEAN&&Date.now()<LEAN.till&&LEAN.el.isConnected){ var lr=LEAN.home; if(x>lr.left&&x<lr.right&&y>lr.top&&y<lr.bottom)return {el:LEAN.el,near:true}; }
    // a card still on its way (the last draw leaving the deck) is not what the finger means
    // when the deck lies right under it: quick taps on the deck must all be draws. Any other
    // card on its way is the card the finger sees, and that is the one it gets
    if(el&&el._lean&&el._lean.isConnected)return {el:el._lean,near:true};   // the hint is showing this one: a touch on it means it
    if(el&&root.contains(el)&&onWay(el,x,y)&&doc.elementsFromPoint){
      var st=doc.elementsFromPoint(x,y), i, q2; for(i=0;i<st.length;i++){ q2=st[i].closest?st[i].closest('[data-g]'):null; if(q2&&q2!==el&&root.contains(q2)&&q2.getAttribute('data-g')==='s')return {el:q2,near:true}; }
    }
    // a card that is just coming to rest here is the top one, though the finger is a moment ahead of it
    if(el&&root.contains(el)&&el.parentNode&&!onWay(el,x,y)){
      var sb=el.nextElementSibling, over=null, o3, r3; for(;sb;sb=sb.nextElementSibling)if(sb.hasAttribute('data-g')){ o3=away(sb); if(Math.abs(o3[0])+Math.abs(o3[1])<3)continue; r3=sb.getBoundingClientRect(); if(x>=r3.left-o3[0]&&x<=r3.right-o3[0]&&y>=r3.top-o3[1]&&y<=r3.bottom-o3[1])over=sb; }
      if(over)return {el:over,near:true};
    }
    if(el&&root.contains(el))return {el:el,near:false};
    // the finger is on the place where a card is about to lie (the next waste card, still leaving the deck)
    var rest=null; each(root.querySelectorAll('[data-g]'),function(q){ var o=away(q); if(Math.abs(o[0])+Math.abs(o[1])<3)return; var r=q.getBoundingClientRect(); if(x>=r.left-o[0]&&x<=r.right-o[0]&&y>=r.top-o[1]&&y<=r.bottom-o[1])rest=q; });
    if(rest)return {el:rest,near:true};
    var best=null, bd=15; each(root.querySelectorAll('[data-g]'),function(q){ var r=q.getBoundingClientRect(), dx=Math.max(r.left-x,0,x-r.right), dy=Math.max(r.top-y,0,y-r.bottom), d=Math.sqrt(dx*dx+dy*dy); if(d<bd){ bd=d; best=q; } });
    return best?{el:best,near:true}:null;
  }
  function down(e){
    eatUntil=0;
    if(cur||(e.button&&e.button!==0)||(e.isPrimary===false))return;
    if(opt.busy&&opt.busy()){ if(opt.busyTap){ opt.busyTap(); eatUntil=Date.now()+900; } return; }   // the touch that lands the deal plays no card
    var h=find(e.target,e.clientX,e.clientY); if(!h)return;
    var L=opt.lift(h.el.getAttribute('data-g'))||null;
    cur={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,L:L,h:h,far:0,on:false,touch:e.pointerType!=='mouse',tilt:0,vx:0};
    if(L)each(L.els,function(q){ q.classList.add('lw-press'); });
  }
  function begin(){
    var L=cur.L, i, r, q, o; cur.on=true; cur.o=[]; cur.sp=[];
    for(i=0;i<L.els.length;i++){ q=L.els[i]; if(q.getAnimations)each(q.getAnimations(),function(a){ a.cancel(); }); q.classList.add('lw-lift'); q.classList.remove('gc-sel','lw-press'); }
    for(i=0;i<L.els.length;i++){ q=L.els[i]; r=plain(q.getBoundingClientRect()); cur.o.push(r); }
    o=cur.o[0];
    each(L.els,function(q,n){ var b=cur.o[n]; q.classList.add('lw-lift'); if(n)q.classList.add('lw-under'); q.setAttribute('data-z',q.style.zIndex||''); q.style.zIndex=String(900+n); q.style.transformOrigin=(o.left+o.width/2-b.left)+'px '+(o.top+o.height/2-b.top)+'px'; });
    var foot=root.getBoundingClientRect().bottom;
    each(root.querySelectorAll('.gc-legal,.gc-sel'),function(q){ q.classList.remove('gc-legal','gc-sel'); });
    each(L.spots,function(s){ var r=plain(s.el.getBoundingClientRect()), aw=away(s.el); r.left-=aw[0]; r.right-=aw[0]; r.top-=aw[1]; r.bottom-=aw[1];   /* where it will lie, not where it is flying */ if(s.tall)r.bottom=Math.max(r.bottom,foot); if(s.top!=null)r.top=s.top; if(!s.quiet)s.el.classList.add('gc-legal'); cur.sp.push({s:s,r:r}); });
    if(!still())each(L.els,function(q){ if(q.animate)q.animate([{scale:'.955',translate:'0px '+(cur.touch?10:0)+'px'},{scale:'1',translate:'0px 0px'}],{duration:100,easing:'cubic-bezier(.2,1.3,.4,1)'}); });
    if(global.LW_TABLE&&LW_TABLE.buzz)LW_TABLE.buzz(6);
    if(opt.play)opt.play('click'); if(opt.grab)opt.grab();
  }
  function place(){
    var dx=cur.x-cur.x0, dy=cur.y-cur.y0-(cur.touch?12:0), t='translate3d('+dx+'px,'+dy+'px,0) rotate('+cur.tilt.toFixed(2)+'deg) scale(1.08)', i, b, best=null, bv=0, c=cur.o[0], L=cur.L;
    cur.dx=dx; cur.dy=dy; for(i=0;i<L.els.length;i++)L.els[i].style.transform=t;
    var l=c.left+dx, tp=c.top+dy, area=c.width*c.height;
    for(i=0;i<cur.sp.length;i++){ b=cur.sp[i].r; var w=Math.min(b.right,l+c.width)-Math.max(b.left,l), h=Math.min(b.bottom,tp+c.height)-Math.max(b.top,tp), v=w>0&&h>0?w*h/area:0; if(cur.x>=b.left&&cur.x<=b.right&&cur.y>=b.top&&cur.y<=b.bottom)v+=0.3; if(v>bv){ bv=v; best=cur.sp[i]; } }
    if(best&&bv<0.2)best=null;
    if(best){ var hw=Math.max(0,c.width-Math.abs(dx))*Math.max(0,c.height-Math.abs(dy))/area; if(hw>bv)best=null; }   // still mostly at home
    if(best!==cur.best){ if(cur.best)(cur.best.s.lit||cur.best.s.el).classList.remove('lw-over'); if(best)(best.s.lit||best.s.el).classList.add('lw-over'); cur.best=best; }
  }
  function sway(){
    if(!cur||!cur.on)return; var want=still()?0:Math.max(-8,Math.min(8,cur.vx*0.6)); cur.vx*=0.8; var was=cur.tilt; cur.tilt+=(want-cur.tilt)*0.25; if(Math.abs(cur.tilt-was)>0.02)place(); global.requestAnimationFrame(sway);
  }
  function move(e){
    if(!cur||e.pointerId!==cur.id)return;
    var d=Math.sqrt(Math.pow(e.clientX-cur.x0,2)+Math.pow(e.clientY-cur.y0,2)); if(d>cur.far)cur.far=d;
    cur.vx=cur.vx*0.5+(e.clientX-cur.x)*0.5; cur.x=e.clientX; cur.y=e.clientY;
    if(!cur.L)return;
    if(cur.L.els[0]&&!cur.L.els[0].isConnected){ drop0(); return; }
    if(!cur.on){ if(d<6)return; begin(); global.requestAnimationFrame(sway); }
    if(e.cancelable)e.preventDefault();
    place();
  }
  function drop0(){ if(cur&&cur.sp)each(cur.sp,function(b){ b.s.el.classList.remove('gc-legal','lw-over'); if(b.s.lit)b.s.lit.classList.remove('lw-over'); }); cur=null; }
  function clean(q){ q.classList.remove('lw-lift','lw-under','lw-press'); q.style.transform=''; q.style.transformOrigin=''; q.style.zIndex=q.getAttribute('data-z')||''; q.removeAttribute('data-z'); }
  function home(c){
    each(c.L.els,function(q){
      var t=q.style.transform;
      if(still()||!q.animate){ clean(q); return; }
      q.style.transform='';
      var wr=c.wrong?190:0, D=Math.min(250,150+c.far*0.2)+wr, at=wr/D, dx=c.dx||0, dy=c.dy||0, up=Math.min(26,Math.abs(dx)*0.12+6), k=[], go='cubic-bezier(.35,.1,.5,1)';
      if(wr)k=[{transform:t},{transform:'translateX(-14px) '+t+' rotate(-4deg)',offset:at*0.2},{transform:'translateX(11px) '+t+' rotate(3deg)',offset:at*0.5},{transform:'translateX(-6px) '+t+' rotate(-2deg)',offset:at*0.78},{transform:t,offset:at,easing:go}];
      else k=[{transform:t,easing:go}];
      k.push({transform:'translate3d('+(dx*0.4)+'px,'+(dy*0.4-up)+'px,0) rotate('+(dx>0?-3:3)+'deg) scale(1.04)',offset:at+(1-at)*0.42,easing:'cubic-bezier(.3,.3,.4,1)'},{transform:'translate3d(0,0,0) rotate(0deg) scale(1)',offset:at+(1-at)*0.82},{transform:'scale(.97)',offset:at+(1-at)*0.9},{transform:'translate3d(0,0,0) rotate(0deg) scale(1)'});
      var a=q.animate(k,{duration:D});
      if(wr){ q.classList.add('lw-no'); setTimeout(function(){ q.classList.remove('lw-no'); },150); }
      a.onfinish=a.oncancel=function(){ clean(q); };
    });
  }
  function up(e){
    if(!cur||e.pointerId!==cur.id)return; var c=cur; if(LEAN&&c.h.el===LEAN.el)LEAN=null;
    if(c.L)each(c.L.els,function(q){ q.classList.remove('lw-press'); });
    if(!c.on){ cur=null; if(e.type==='pointerup'&&c.far<14){
      // the table may have been laid again under the finger: the tap still belongs to that place
      if(!c.h.el.isConnected)c.h.el=root.querySelector('[data-g="'+c.h.el.getAttribute('data-g')+'"]')||c.h.el;
      // answered as the finger lifts, and the page's own late click is swallowed: right after a
      // drag a phone may not send one at all
      owed.push({x:e.clientX,y:e.clientY,t:Date.now()}); c.h.el.click();
    } return; }
    if(e.type==='pointerup'){ cur.x=e.clientX; cur.y=e.clientY; place(); }
    var best=e.type==='pointerup'?c.best:null; drop0();
    if(c.far>14||best)eatUntil=Date.now()+350;
    if(!best){ c.wrong=c.far>40&&e.type==='pointerup'&&!!under(c); if(c.wrong&&global.LW_TABLE&&LW_TABLE.buzz)LW_TABLE.buzz([10,40,10]); home(c); if(c.wrong)nay(under(c)); if(c.far>40&&opt.play)opt.play('click'); if(c.far>40&&opt.miss&&e.type==='pointerup')opt.miss(c.h.el.getAttribute('data-g'),under(c)); return; }
    var map={}, keys=[]; each(c.L.els,function(q,n){ var o=c.o[n], k=q.getAttribute('data-k'), l=o.left+c.dx, t=o.top+c.dy; map[k]={left:l,top:t,width:o.width,height:o.height,right:l+o.width,bottom:t+o.height}; keys.push(k); });
    c.L.drop(best.s.id);
    var T=table();
    if(T){ T.from(map,c.tilt); if(T.buzz)T.buzz(8); }
    else if(!still())each(keys,function(k){ var q=root.querySelector('[data-k="'+k+'"]'); if(!q||!q.animate)return; var r=q.getBoundingClientRect(); q.animate([{transform:'translate('+(map[k].left-r.left)+'px,'+(map[k].top-r.top)+'px)'},{transform:'none'}],{duration:160,easing:'ease-out'}); });
  }
  // the place that would not have it: a red rim and a small knock
  function nay(g){ var q=g&&root.querySelector('[data-g="'+g+'"]'); if(!q||still())return; if(/^[te],?/.test(g)&&q.parentNode&&q.parentNode.lastElementChild.hasAttribute('data-g'))q=q.parentNode.lastElementChild; q.classList.add('lw-nay'); setTimeout(function(){ q.classList.remove('lw-nay'); },150); }
  // the place a missed card was let go over
  function under(c){
    var l=root.querySelectorAll('[data-g]'), i, r, best=null, bv=0, o=c.o[0], x=o.left+c.dx, y=o.top+c.dy, w, h, foot=root.getBoundingClientRect().bottom, g;
    for(i=0;i<l.length;i++){ if(c.L.els.indexOf(l[i])>=0)continue; r=l[i].getBoundingClientRect(); g=l[i].getAttribute('data-g').charAt(0); w=Math.min(r.right,x+o.width)-Math.max(r.left,x); h=Math.min(g==='t'||g==='e'?foot:r.bottom,y+o.height)-Math.max(r.top,y); if(w<=o.width*0.3||h<=o.height*0.2)continue; if(w*h>=bv){ bv=w*h; best=l[i]; } }
    return best?best.getAttribute('data-g'):'';
  }
  // each tap answered here is owed one click by the page. On a busy phone it can come a second
  // late, even after the next touch: it is known by its place, and never counts as another tap
  function eat(e){
    if(!e.isTrusted||!root.contains(e.target))return; var now=Date.now(), i;
    owed=owed.filter(function(o){ return now-o.t<3000; });
    for(i=0;i<owed.length;i++)if(Math.abs(owed[i].x-e.clientX)<18&&Math.abs(owed[i].y-e.clientY)<18){ owed.splice(0,i+1); e.stopPropagation(); e.preventDefault(); return; }
    if(Date.now()<eatUntil&&root.contains(e.target)){ e.stopPropagation(); e.preventDefault(); eatUntil=0; }
  }
  root.addEventListener('pointerdown',down);
  global.addEventListener('pointermove',move,{passive:false}); global.addEventListener('pointerup',up); global.addEventListener('pointercancel',up);
  doc.addEventListener('click',eat,true);
  function off(){ root.removeEventListener('pointerdown',down); global.removeEventListener('pointermove',move,{passive:false}); global.removeEventListener('pointerup',up); global.removeEventListener('pointercancel',up); doc.removeEventListener('click',eat,true); cur=null; close(); }
  if(global._lwRegisterGameCleanup)global._lwRegisterGameCleanup(off);
  return {off:off,held:function(){ return !!(cur&&cur.on); }};
}

// a card that has nowhere to go says no with its shoulders
function shake(els){
  each(els,function(q){ if(!q||!q.animate||still())return; q.animate([{transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(-3px)'},{transform:'translateX(2px)'},{transform:'translateX(0)'}],{duration:260,easing:'ease-out'}); });
}
// a hint: the cards lean over to their place and come back, and the place lights up
// how far a card is from its own place just now (gliding, leaning)
function away(q){
  var c=global.getComputedStyle(q), v=String(c.translate||'').split(' '), dx=parseFloat(v[0])||0, dy=parseFloat(v[1])||0, m=(c.transform||'').match(/^matrix\((.+)\)/);
  if(m){ m=m[1].split(','); dx+=parseFloat(m[4])||0; dy+=parseFloat(m[5])||0; } return [dx,dy];
}
var LEAN=null;
function show(els,to,dy){
  if(!els.length)return; css(); LEAN={el:els[0],to:to,dy:dy||0,till:Date.now()+2900,home:null}; var hr=plain(els[0].getBoundingClientRect()), ho=away(els[0]); LEAN.home={left:hr.left-ho[0],right:hr.right-ho[0],top:hr.top-ho[1],bottom:hr.bottom-ho[1]};
  if(to){ to.classList.remove('lw-goal','lw-to'); void to.offsetWidth; to.classList.add('lw-goal','lw-to'); setTimeout(function(){ to.classList.remove('lw-goal','lw-to'); },2900); }
  each(els,function(q){ q.classList.remove('lw-goal'); void q.offsetWidth; q.classList.add('lw-goal'); setTimeout(function(){ q.classList.remove('lw-goal'); },2900); });   // what moves is lit as well as where it goes
  if(!els[0].animate||still()){ each(els,function(q){ q.classList.add('gc-sel'); setTimeout(function(){ q.classList.remove('gc-sel'); },1600); }); return; }
  var a=els[0].getBoundingClientRect(), b=to?to.getBoundingClientRect():a, x=b.left-a.left, y=to?b.top-a.top+(dy||0):0;
  // the way there is drawn in gold: a tapering trail over an arc from the card to its place
  if(to)for(var i=0;i<8;i++)(function(i){
    var p=doc.createElement('i'), sx=a.left+a.width/2, sy=a.top+Math.min(a.height/2,40), ex=b.left+b.width/2, ey=(dy?b.top+dy:b.top)+Math.min(b.height/2,40), up=Math.min(120,40+Math.sqrt(x*x+y*y)*0.28), f=[], s, u;
    p.className='lw-dot'; p.style.left=sx+'px'; p.style.top=sy+'px';
    for(s=0;s<=8;s++){ u=s/8; f.push({translate:((ex-sx)*u)+'px '+((ey-sy)*u-up*4*u*(1-u))+'px',scale:String((1.1-i*0.1)*(0.75+0.35*Math.sin(u*Math.PI))),opacity:s===0||s===8?0:1-i*0.09}); }
    doc.body.appendChild(p); p.animate(f,{duration:760,delay:140+i*42,iterations:2,iterationDelay:0,easing:'ease-in-out',fill:'both'}); setTimeout(function(){ if(p.parentNode)p.parentNode.removeChild(p); },2100);
  })(i);
  each(els,function(q,n){
    var z=q.style.zIndex; q.style.zIndex=String(800+n); q._lean=els[0];
    var k=to?[{transform:'translateY(0px) scale(1)',easing:'cubic-bezier(.2,.9,.3,1)'},{transform:'translateY(-10px) scale(1.04)',offset:0.1},{transform:'translateY(-8px) scale(1.04)',offset:0.88,easing:'cubic-bezier(.4,0,.2,1)'},{transform:'translateY(0px) scale(1)'}]
            :[{transform:'scale(1)'},{transform:'scale(1.09)',offset:0.25},{transform:'scale(1)',offset:0.5},{transform:'scale(1.09)',offset:0.75},{transform:'scale(1)'}];
    var an=q.animate(k,{duration:to?2600:900}); an.onfinish=an.oncancel=function(){ q.style.zIndex=z; q._lean=null; };
  });
}

// ═══ THE PAPER SHEET ═══
// sheet({title,text,seg:{list:[[id,label]],on,pick},note(),rows:[{t,s or s(),week(),top,go}],end,onEnd})
function close(){ var o=doc.getElementById('LWPS'); if(o)o.parentNode.removeChild(o); }
function sheet(o){
  css(); close();
  var ov=doc.createElement('div'), c=doc.createElement('div'), h, b, box; ov.id='LWPS'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-label',o.title); c.className='lwp'; ov.appendChild(c);
  h=doc.createElement('h3'); h.textContent=o.title; c.appendChild(h);
  if(o.text){ b=doc.createElement('p'); b.textContent=o.text; c.appendChild(b); }
  var late=[], seg; function fill(){ each(late,function(f){ f(); }); }
  if(o.seg){ seg=doc.createElement('div'); seg.className='lwp-seg'; each(o.seg.list,function(x){ var s=doc.createElement('button'); s.type='button'; s.textContent=x[1]; s.id='LWPS-seg-'+x[0]; if(x[0]===o.seg.on)s.className='on'; s.setAttribute('aria-pressed',x[0]===o.seg.on?'true':'false'); s.onclick=function(){ each(seg.children,function(q){ q.className=''; q.setAttribute('aria-pressed','false'); }); s.className='on'; s.setAttribute('aria-pressed','true'); o.seg.pick(x[0]); fill(); }; seg.appendChild(s); }); c.appendChild(seg); }
  if(o.note){ var nt=doc.createElement('p'); nt.className='lwp-note'; c.appendChild(nt); late.push(function(){ nt.textContent=o.note(); }); }
  box=doc.createElement('div'); box.className='lwp-rows'; c.appendChild(box); if(o.mini)c.className='lwp lwp-m';
  each(o.rows,function(x){ var r=doc.createElement('button'), t=doc.createElement('b'), s; r.type='button'; r.className='lwp-row'+(x.top?' top':''); if(x.id)r.id='LWPS-'+x.id; t.textContent=x.t; if(o.mini&&x.ic){ s=doc.createElement('em'); s.innerHTML=ICON[x.ic]; r.appendChild(s); s=null; } r.appendChild(t); if(x.s){ s=doc.createElement('span'); r.appendChild(s); late.push(function(){ s.textContent=typeof x.s==='function'?x.s():x.s; }); } if(x.week){ var wk=doc.createElement('i'); wk.className='lwp-week'; r.appendChild(wk); late.push(function(){ wk.innerHTML=x.week().map(function(d){ return '<i class="'+(d?'on':'')+'"></i>'; }).join(''); }); } r.onclick=function(){ close(); x.go(); }; box.appendChild(r); });
  fill();
  b=doc.createElement('button'); b.type='button'; b.className='lwp-end'; b.id='LWPS-end'; b.textContent=o.end||'Keep playing'; b.onclick=function(){ close(); if(o.onEnd)o.onEnd(); }; c.appendChild(b);
  ov.onclick=function(e){ if(e.target===ov){ close(); if(o.onEnd)o.onEnd(); } };
  doc.body.appendChild(ov); return ov;
}

// ═══ WHAT IS KEPT ═══
function load(k){ try{ return JSON.parse(localStorage.getItem(k)||'null'); }catch(e){ return null; } }
function save(k,v){ try{ if(v==null)localStorage.removeItem(k); else localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }

// ═══ WHICH DEAL ═══  kinds: 'can' a proved deal, 'any' a fresh shuffle, 'day' the deal of the day
var MONTH=['January','February','March','April','May','June','July','August','September','October','November','December'];
function today(){ var d=new Date(); return {key:d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate(),n:Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/864e5),say:d.getDate()+' '+MONTH[d.getMonth()]}; }
function pick(kind,list,wins,not){
  var i, n; if(kind==='day'&&list.length)return list[(today().n*37)%list.length];
  if(kind==='can'&&list.length){ for(n=0;n<9;n++){ i=Math.min(list.length-1,Math.floor((wins||0)*4+Math.random()*24)); if(i>=list.length-24)i=Math.floor(Math.random()*list.length); if(list[i]!==not)return list[i]; } return list[0]; }
  return 1000+Math.floor(Math.random()*998999);
}
// the deal of the day, won: how many days running
function dayWon(id){ var k='lw_pat_day_'+id, r=load(k)||{}, t=today(); if(r.last===t.n)return r.run||1; r.run=r.last===t.n-1?(r.run||0)+1:1; r.last=t.n; r.h=(r.h||[]).concat([t.n]).slice(-7); save(k,r); return r.run; }
function dayInfo(id){ var r=load('lw_pat_day_'+id)||{}, t=today(), w=[], i, h=r.h||(r.last?[r.last]:[]); for(i=6;i>=0;i--)w.push(h.indexOf(t.n-i)>=0); return {week:w,done:r.last===t.n,run:(r.last===t.n||r.last===t.n-1)?(r.run||0):0,say:t.say}; }

// how far up the ladder of proved deals: every win starts the draw four deals further on
function rung(list,wins){ var top=Math.max(1,Math.floor((list.length-24)/4)+1); return {now:Math.min(top,(wins||0)+1),top:top}; }
// the ladder climbs by tables of ten steps, each with its own name
var TABLES=['Pine table','Oak table','Cherry table','Walnut table','Ebony table','Brass table'];
function stepSay(now,top){ var a=Math.floor((now-1)/10); return (TABLES[a]||'Last table')+', step '+(now-a*10)+' of '+Math.min(10,top-a*10); }
function rungSay(list,wins){ var r=rung(list,wins); return stepSay(r.now,r.top)+(r.now<r.top?'. Every win makes the next one harder':'. The hardest there are'); }
// wins in a row; a deal left after it was begun ends the row
function runOf(id){ return (load('lw_pat_row_'+id)||{}).n||0; }
function runWin(id){ var r=load('lw_pat_row_'+id)||{}; r.n=(r.n||0)+1; r.b=Math.max(r.b||0,r.n); save('lw_pat_row_'+id,r); return r.n; }
function runEnd(id){ var r=load('lw_pat_row_'+id); if(r&&r.n){ r.n=0; save('lw_pat_row_'+id,r); } }
// the brass pins of a won deal: [[label, earned]...]; the total is kept
function pins(id,l){ var k='lw_pat_pins_'+id, n=parseInt(load(k),10)||0; each(l,function(p){ if(p[1])n++; }); save(k,n);
  return {all:n,html:'<span class="lwp-fan" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="lwp-pins">'+l.map(function(p,n){ return '<span class="'+(p[1]?'on':'')+'"><i style="--md:url(/assets/table-kit/medal-'+(n===0?'won':n===1?'par':/^(f[0-3]|[coul])$/.test(p[2])?p[2]:p[2]==='t'?'c':'o')+'.webp)"></i>'+p[0]+'</span>'; }).join('')+'</span>'}; }
// the ladder on the win card: a brass rung for each step, the newest one set as you look
function climb(was,now,top){ var h='', i, a=Math.floor((now-1)/10)*10, z=Math.min(top,a+10); for(i=a+1;i<=z;i++)h+='<i class="'+(i<=now?'on':'')+(i===now&&now>was?' new':'')+'"></i>'; return '<span class="lwp-climb">'+h+'<em>'+(TABLES[a/10+1]&&z<top?'Step '+(now-a)+' of 10 to the '+TABLES[a/10+1]:stepSay(now,top))+'</em></span>'; }
function pinsOf(id){ return parseInt(load('lw_pat_pins_'+id),10)||0; }
function clock(s){ s=Math.max(0,Math.floor(s)); var h=Math.floor(s/3600), m=Math.floor(s/60)%60; return (h?h+':'+(m<10?'0':''):'')+m+':'+(s%60<10?'0':'')+s%60; }

// ═══ ONE ROUND ═══ what golf, tripeaks and pyramid share: a numbered deal kept as words,
// undo (also after the last move), a hint that follows a proved line, the end sheets, the rail.
// c = {id,pre,what, lay(no),state(),act(w),read(snap),snap(),rn(),deal(done) -> handle, point(w),
//      left(), status(), line(), extra, noun, tip, G (sounds, pay, records)}
function round(a,c){
  var S=global.LW_SOLVE, D=global.LW_DEALS, g=S[c.id], G=c.G, KEEP='lw_'+c.id+'_game', SET='lw_'+c.id+'_set', W='lw_'+c.id+'_w', B='lw_'+c.id+'_b', X=c.pre;
  var T={deal:0,dealing:false,shuffling:false,over:false}, kind='can', hist=[], log=[], hints=0, lost=false, plan=null, think=0, handle=null;
  function num(k){ try{ return parseInt(localStorage.getItem(k),10)||0; }catch(e){ return 0; } }
  function put(k,v){ try{ localStorage.setItem(k,String(v)); }catch(e){} }
  function list(){ return (D&&D[c.id])||[]; }
  function $(i){ return doc.getElementById(i); }
  function dim(i,off){ var b=$(i); if(b){ b.disabled=!!off; b.style.opacity=off?'0.45':'1'; } }
  G.ms(a,c.status+' \u00b7 Deal <strong id="'+X+'no">0</strong>'); G.mm(a);
  T.box=doc.createElement('div'); T.box.id=X+'gd'; a.appendChild(T.box); css();
  var rail=G.mc(a); rail.classList.add('lw-r4');
  rail.innerHTML=[['hint','Hint','hint','Hint'],['undoBtn','Undo','undo','Undo'],['new','Sheet','deal','New deal'],['style','ToggleStyle','style','Card style']].map(function(b){ return '<button class="gb" type="button" id="'+X+b[0]+'" onclick="_'+X+b[1]+'()" style="min-height:48px;">'+ICON[b[2]]+b[3]+'</button>'; }).join(' ');
  function refresh(){ c.show(T); var e=$(X+'no'); if(e)e.textContent=T.deal; dim(X+'hint',T.dealing||T.over); dim(X+'undoBtn',T.dealing||T.over||!hist.length); }
  function keep(){ save(KEEP,T.over||!log.length?null:{d:T.deal,k:kind,h:hints,x:lost?1:0,l:log.join(' ')}); }
  T.legal=function(w){ return g.moves(c.state()).indexOf(w)>=0; };
  T.can=function(w){ var m=c.moves?c.moves():g.moves(c.state()); return m.indexOf(w)>=0; };
  T.play=function(w){
    if(T.dealing||T.over||!T.can(w))return false;
    if(plan){ if(plan[0]===w){ plan.shift(); if(!plan.length)plan=null; }else plan=null; }
    think++; hist.push(JSON.stringify(c.snap())); c.act(w); log.push(w); G.play('tap'); G.sm(''); if(w!=='d')G.e('progress');
    keep(); c.rn(); refresh();
    if(c.left()===0)win(); else if(!(c.moves?c.moves():g.moves(c.state())).length)stuck();
    return true;
  };
  global['_'+X+'Undo']=function(){
    if(T.dealing||T.over||!hist.length)return; close(); think++; c.read(JSON.parse(hist.pop())); log.pop(); plan=null; G.play('tap'); G.sm(''); keep(); c.rn(); refresh();
  };
  global['_'+X+'ToggleStyle']=function(){ if(typeof global._cdToggleStyle!=='function'){ if(global._toast)global._toast('The card styles are still loading. Try again in a moment.'); return; } global._cdToggleStyle(); c.rn(); };
  global._cdActiveRn=function(){ try{ c.rn(); }catch(e){} };
  if(global._cdLamp)global._cdLamp({id:c.id,cloth:c.cloth});
  function win(){
    T.over=true; save(KEEP,null); refresh(); G.sm(c.won); G.play('win'); G.playWin(); G.e('game_win'); G.sr(c.id,c.record(true));
    var w=num(W)+1, r=kind==='day'?dayWon(c.id):0; put(W,w);
    if(global._lwGameEnd)global._lwGameEnd({won:true,title:c.won,line:c.line(true)+(hints?', '+hints+(hints===1?' hint':' hints'):', no hints'),sub:'Deal '+T.deal+'. '+(r?(r===1?'Deal of the day done':r+' days running'):w===1?'Your first win':w+' wins'),retry:function(){ global['_'+X+'N'](); },retryLabel:'Next deal',viewLabel:'view the table',delay:900});
  }
  function stuck(){
    var n=c.left(), b=num(B), best=!b||n<b; if(best)put(B,n);
    if(!lost){ lost=true; G.e('game_loss'); G.sr(c.id,c.record(false)); keep(); }
    G.sm('No moves left');
    setTimeout(function(){
      if(T.over||T.dealing||!T.box.isConnected||$('LWPS')||(c.moves?c.moves():g.moves(c.state())).length)return;
      G.play('buzz');
      sheet({title:'No moves left',text:c.line(false)+'. '+(best&&b?'Your closest yet.':b&&!best?'Your closest is '+b+'.':''),rows:[
        {id:'undo',t:'Take back a move',s:'The last one, and look again',ic:'undo',top:1,go:global['_'+X+'Undo']},
        {id:'same',t:'Start over',s:'Deal '+T.deal+' from the start',ic:'again',go:function(){ start(T.deal,kind); }},
        {id:'next',t:'New deal',ic:'deal',s:kind==='any'?'A fresh shuffle':'One that can be won',go:function(){ global['_'+X+'N'](); }}
      ],mini:1,end:'Look at the table'});
    },700);
  }
  function say(){ var w=plan[0]; c.point(w); }
  global['_'+X+'Hint']=function(){
    if(T.dealing||T.over)return; hints++; if(plan){ say(); return; } G.sm('Looking');
    var q=S.roads(g,c.state(),160000), me=++think, t0=Date.now();
    (function go(){
      if(me!==think||T.over||T.dealing)return; var r=q.step(1500); if(!r&&Date.now()-t0<3500){ setTimeout(go,8); return; }
      r=r||q.far(); var w=r.way||r.best; if(!w.length)w=g.moves(c.state()).slice(0,1);
      if(!w.length){ G.sm('Nothing can move. Undo a little'); return; }
      plan=w.slice(); say(); if(r.stuck&&T.tell!==T.deal+'.'+log.length){ T.tell=T.deal+'.'+log.length; G.sm('It cannot be cleared from here. This way leaves '+r.left); }
    })();
  };
  function start(no,k){
    if(handle)handle.cancel(); close(); kind=k; save(SET,{k:kind==='day'?'can':kind}); save(KEEP,null);
    T.deal=no; T.over=false; hist=[]; log=[]; hints=0; lost=false; plan=null; think++; T.dealing=true; T.shuffling=true; c.lay(no); refresh(); handle=c.deal(ready);
  }
  function ready(){
    if(!T.dealing)return; T.dealing=false; T.shuffling=false; c.ready(); c.rn(); refresh();
    G.sm(!num(W)?c.tip:kind==='can'?'This deal can be won':kind==='day'?'Deal of the day':'');
  }
  T.skip=function(){ if(!T.dealing)return; if(handle)handle.cancel(); ready(); };
  function fresh(k){ start(pick(k,list(),num(W),T.deal),k); }
  global['_'+X+'N']=function(){ fresh(kind==='day'?'can':kind); };
  global['_'+X+'Sheet']=function(){
    var di=dayInfo(c.id);
    sheet({title:'A new deal',rows:[
      {id:'can',t:'One that can be won',s:rungSay(list(),num(W)),top:1,go:function(){ fresh('can'); }},
      {id:'any',t:'Any deal',s:c.any,go:function(){ fresh('any'); }},
      {id:'day',t:'Deal of the day',s:di.say+(di.done?', won today':', the same cards for everyone')+(di.run>1?'. '+di.run+' days running':''),week:function(){ return di.week; },go:function(){ fresh('day'); }},
      {id:'same',t:'This deal again',s:'Deal '+T.deal+' from the start',go:function(){ start(T.deal,kind); }}
    ]});
  };
  if(global._lwRegisterGameCleanup)global._lwRegisterGameCleanup(function(){ think++; T.dealing=false; if(handle)handle.cancel(); if(global._cdActiveRn)global._cdActiveRn=null; });
  T.begin=function(){
    var k=load(KEEP), w, i, ok=!!(k&&k.d&&k.l);
    if(ok){ kind=k.k||'any'; T.deal=k.d; c.lay(k.d); w=k.l.split(' '); for(i=0;i<w.length&&ok;i++){ if(!T.can(w[i])){ ok=false; break; } hist.push(JSON.stringify(c.snap())); c.act(w[i]); log.push(w[i]); } if(ok&&c.left()===0)ok=false; }
    if(ok){ hints=k.h||0; lost=!!k.x; c.ready(); c.rn(); refresh(); G.sm('Your game, as you left it'); if(!(c.moves?c.moves():g.moves(c.state())).length)stuck(); }
    else{ save(KEEP,null); hist=[]; log=[]; k=load(SET)||{}; if(!k.k&&!num(W)&&list().length)start(list()[Math.floor(Math.random()*12)],'can'); else fresh(k.k||'can'); }
  };
  return T;
}

global.LW_PAT={round:round,hands:hands,shake:shake,show:show,sheet:sheet,close:close,load:load,save:save,pick:pick,rung:rung,climb:climb,rungSay:rungSay,runOf:runOf,runWin:runWin,runEnd:runEnd,pins:pins,pinsOf:pinsOf,clock:clock,stepSay:stepSay,today:today,dayWon:dayWon,dayInfo:dayInfo,icon:ICON,css:css,lamp:lamp,still:still};
})(window);
