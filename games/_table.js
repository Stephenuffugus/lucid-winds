// ═══════════════════════════════════════════════════════════════════════════
// THE GAME TABLE (24 Dec 2026): one walnut table, one warm lamp, for every card
// and board game under /play/. Built on the 22 Nov card table.
//
//   LW_TABLE.register({id, cloth, redraw})   card games (through window._cdLamp)
//   LW_TABLE.register({id, kind:'board'})    board games (through games/_boards.js):
//                                            the board lies on the bare walnut
//
// What lives here: the table and the light, the motion (cards and pieces travel
// from where they were to where they are, whatever the game rebuilt), the sound
// of wood, card and stone, and the win. What does not: any rule, score or save.
// Games are never asked to animate. They redraw as they always did and
// this file compares the table before and after.
//
// ON BY DEFAULT. The Style sheet still offers Plain; the choice is remembered in
// localStorage lw_card_table ('lamp' | 'plain'). ?table=lamp / ?table=plain wins
// for one visit.
//
// ⛔ LAYOUT IS NOT OURS. Every game keeps its own locked-screen layout
// (play/shell.js LOCK_BOX). The cloth follows the game's rails, measured.
//
// Slow phones: every picture is baked and drawn once (assets/table-kit/). Nothing
// moves while the table is idle: no motes, no flicker, no running timers. Motion
// is transform and opacity only. Reduced motion: things simply arrive.
// ES5 only.
// ═══════════════════════════════════════════════════════════════════════════
(function(global){
'use strict';
var KEY='lw_card_table';
var D='assets/table-kit/';
// The pack's twelve cloths (STYLE.md). The table never changes, only the cloth.
var CLOTH={
  moss:'#2d6b48', slate:'#2f5479', loden:'#1f6350', ochre:'#8c6424',
  heather:'#5c4268', fairway:'#437338', oxblood:'#7a2f2d', forest:'#235a39',
  rose:'#8b3a47', indigo:'#2f4482', juniper:'#3a6557', umber:'#735538'
};
// THE LAMP: one warm lamp just off the top left of the screen. Everything that
// is lit or shadowed asks this point.
var LAMP_X=0.16, LAMP_Y=-0.06, LEN=1;   // a game's room may set its own lamp, and how long its shadows fall

function urlPref(){
  try{ var m=/[?&]table=(lamp|plain)(&|$)/.exec(location.search); return m?m[1]:''; }catch(e){ return ''; }
}
function pref(){
  var u=urlPref(); if(u)return u;
  try{ return localStorage.getItem(KEY)==='plain'?'plain':'lamp'; }catch(e){ return 'lamp'; }
}
function reduced(){
  try{ return !!(global.matchMedia&&global.matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return false; }
}
function hash32(s){ var h=2166136261; for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul?Math.imul(h,16777619):(h*16777619)|0; } return h>>>0; }

var reg=null, on=null, listeners=[];

// ── THE MAKER'S MARK, woven into the cloth where the table is quiet: a wreath
// of leaves grown from the game's id, the game's name inside it, and the
// studio's name under that. Embroidered, not printed: each stitch is a lighter
// thread with its shadow to the lower right of it, so it reads raised, and it
// sits low enough in value that a card laid over it wins at once.
function drawMark(cv,name,id,px){
  var R=Math.round(px/2), W=px+40, H=px+40, dpr=2;
  cv.width=W*dpr; cv.height=H*dpr; cv.style.width=W+'px'; cv.style.height=H+'px';
  var x=cv.getContext('2d'); x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,W,H);
  var cx=W/2, cy=H/2, h=hash32('mark:'+id);
  function rb(){ h^=h<<13; h^=h>>>17; h^=h<<5; return (h>>>0)/4294967296; }
  var nLeaf=16+Math.floor(rb()*8), tilt=0.5+rb()*0.5;
  function shapes(){
    x.lineWidth=1.6; x.beginPath(); x.arc(cx,cy,R,0,Math.PI*2); x.stroke();
    x.lineWidth=0.9; x.beginPath(); x.arc(cx,cy,R-6,0,Math.PI*2); x.stroke();
    // the wreath: leaves along the outer ring, a gap at the foot for the bloom
    for(var i=0;i<nLeaf;i++){
      var a=Math.PI/2+0.5+(i/(nLeaf-1))*(Math.PI*2-1.0);
      var lx=cx+Math.cos(a)*(R+7), ly=cy+Math.sin(a)*(R+7), out=(i%2?1:-1);
      x.save(); x.translate(lx,ly); x.rotate(a+Math.PI/2+out*tilt);
      x.beginPath(); x.moveTo(0,0); x.quadraticCurveTo(5,-4,11,0); x.quadraticCurveTo(5,4,0,0); x.fill(); x.restore();
    }
    // the bloom at the foot
    for(var p=0;p<5;p++){
      var pa=p/5*Math.PI*2-Math.PI/2;
      x.save(); x.translate(cx,cy+R+2); x.rotate(pa);
      x.beginPath(); x.moveTo(0,0); x.quadraticCurveTo(3,-3,7,0); x.quadraticCurveTo(3,3,0,0); x.fill(); x.restore();
    }
    x.textAlign='center'; x.textBaseline='middle';
    var fs=Math.max(13,Math.round(R*0.25));
    x.font='600 '+fs+'px Georgia,"Times New Roman",serif';
    spaced(String(name||'').toUpperCase(),cx,cy-fs*0.35,fs*0.22);
    x.font='italic '+Math.max(11,Math.round(fs*0.62))+'px Georgia,serif';
    x.fillText('Sky Wolf Studio',cx,cy+fs*0.75);
    x.lineWidth=0.9; x.beginPath(); x.moveTo(cx-R*0.38,cy+fs*0.25); x.lineTo(cx+R*0.38,cy+fs*0.25); x.stroke();
  }
  function spaced(t,mx,my,sp){
    var w=0,i; for(i=0;i<t.length;i++)w+=x.measureText(t[i]).width+(i?sp:0);
    // a long name tightens to fit inside the ring
    var maxW=R*1.5; if(w>maxW){ var k=maxW/w; x.font=x.font.replace(/(\d+)px/,function(m,n){return Math.max(11,Math.floor(n*k))+'px';}); w=0; for(i=0;i<t.length;i++)w+=x.measureText(t[i]).width+(i?sp*k:0); sp*=k; }
    var px0=mx-w/2;
    x.textAlign='left';
    for(i=0;i<t.length;i++){ x.fillText(t[i],px0,my); px0+=x.measureText(t[i]).width+sp; }
    x.textAlign='center';
  }
  // shadow of the stitches (lower right, away from the lamp), then the thread
  x.save(); x.translate(0.9,1.3); x.fillStyle=x.strokeStyle='rgba(0,0,0,0.26)'; shapes(); x.restore();
  x.fillStyle=x.strokeStyle='rgba(255,236,190,0.20)'; shapes();
}

function css(cloth){
  var H='html.cd-lamp ', BR='rgba(226,180,92,';
  return '@font-face{font-family:TableSerif;src:url('+D+'table-serif.woff2) format("woff2");font-weight:400 800;font-display:swap}'
  +'html.cd-lamp,html.cd-lamp body{background:#1d0f07!important}'
  +H+'.shell-footer,'+H+'#shell-install-btn{display:none!important}'
  // ── the top rail: dark wood with a brass line under it, and room for the game's whole name
  +H+'.shell-hdr{background:linear-gradient(180deg,rgba(34,17,7,.90),rgba(22,10,4,.80))!important;border-bottom:0!important;box-shadow:inset 0 1px 0 rgba(255,226,170,.12),inset 0 -1px 0 rgba(20,8,2,.9),0 1px 0 #c1903d,0 2px 0 #7a5420,0 5px 14px rgba(0,0,0,.5);backdrop-filter:none!important;-webkit-backdrop-filter:none!important;position:relative;gap:8px!important}'
  +H+'.shell-title{font-family:TableSerif,Georgia,"Noto Serif",serif!important;font-weight:600!important;color:#fbe7bd!important;letter-spacing:.01em!important;text-shadow:0 1px 0 rgba(0,0,0,.8),0 2px 5px rgba(0,0,0,.6)}'
  // three round brass-rimmed buttons, one drawing each
  +H+'.shell-hdr .shell-back,'+H+'.shell-hdr .shell-howto,'+H+'.shell-hdr #shell-music-btn{position:relative;box-sizing:border-box;flex:0 0 auto;width:42px!important;height:42px!important;min-width:42px!important;min-height:42px!important;margin:0!important;padding:0!important;border-radius:50%!important;font-size:0!important;overflow:visible!important;display:block!important;color:#f3cf86!important;'
  +'background:radial-gradient(circle at 38% 28%,#7a4d2c 0%,#54301a 52%,#341b0c 100%)!important;border:1.5px solid #c1903d!important;box-shadow:inset 0 1px 0 rgba(255,226,170,.35),0 2px 4px rgba(0,0,0,.55)!important}'
  +H+'.shell-hdr .shell-back:active,'+H+'.shell-hdr .shell-howto:active,'+H+'.shell-hdr #shell-music-btn:active{transform:translateY(1px);filter:brightness(1.2)}'
  +H+'.shell-hdr .shell-back::before,'+H+'.shell-hdr .shell-howto::before,'+H+'.shell-hdr #shell-music-btn::before{content:"";position:absolute;inset:0;background:currentColor;filter:drop-shadow(0 1px 0 rgba(0,0,0,.5))}'
  // a bigger place to touch than the ring you see
  +H+'.shell-hdr .shell-back::after,'+H+'.shell-hdr .shell-howto::after,'+H+'.shell-hdr #shell-music-btn::after{content:"";position:absolute;inset:-4px}'
  +H+'.shell-hdr .shell-back::before{-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'black\' stroke-width=\'2.8\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M14.500 5 7.500 12l7 7\'/%3E%3C/svg%3E") 50% 50%/24px 24px no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'black\' stroke-width=\'2.8\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M14.500 5 7.500 12l7 7\'/%3E%3C/svg%3E") 50% 50%/24px 24px no-repeat}'+H+'.shell-hdr .shell-howto::before{-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'black\' stroke-width=\'2.6\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M8.500 9a3.600 3.600 0 1 1 5.300 3.200c-1.300.7-1.800 1.300-1.800 2.600\'/%3E%3Cpath d=\'M12 18.600v.1\'/%3E%3C/svg%3E") 50% 50%/24px 24px no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'black\' stroke-width=\'2.6\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M8.500 9a3.600 3.600 0 1 1 5.300 3.200c-1.300.7-1.800 1.300-1.800 2.600\'/%3E%3Cpath d=\'M12 18.600v.1\'/%3E%3C/svg%3E") 50% 50%/24px 24px no-repeat}'
  +H+'.shell-hdr #shell-feedback::before{-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'black\' stroke-width=\'2.1\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M4 6.500A2.500 2.500 0 0 1 6.500 4h11A2.500 2.500 0 0 1 20 6.500v7a2.500 2.500 0 0 1-2.500 2.500H11l-4.500 4v-4A2.500 2.500 0 0 1 4 13.500z\'/%3E%3C/svg%3E") 50% 50%/24px 24px no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'black\' stroke-width=\'2.1\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M4 6.500A2.500 2.500 0 0 1 6.500 4h11A2.500 2.500 0 0 1 20 6.500v7a2.500 2.500 0 0 1-2.500 2.500H11l-4.500 4v-4A2.500 2.500 0 0 1 4 13.500z\'/%3E%3C/svg%3E") 50% 50%/24px 24px no-repeat}'+H+'.shell-hdr #shell-music-btn::before{-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'black\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M9 17.500V6l9.500-2v11.500\'/%3E%3Cellipse cx=\'6.700\' cy=\'17.600\' rx=\'2.500\' ry=\'2\' fill=\'black\'/%3E%3Cellipse cx=\'16.200\' cy=\'15.600\' rx=\'2.500\' ry=\'2\' fill=\'black\'/%3E%3C/svg%3E") 50% 50%/24px 24px no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'black\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M9 17.500V6l9.500-2v11.500\'/%3E%3Cellipse cx=\'6.700\' cy=\'17.600\' rx=\'2.500\' ry=\'2\' fill=\'black\'/%3E%3Cellipse cx=\'16.200\' cy=\'15.600\' rx=\'2.500\' ry=\'2\' fill=\'black\'/%3E%3C/svg%3E") 50% 50%/24px 24px no-repeat}'
  +H+'.shell-hdr .shell-back *,'+H+'#shell-music-btn img,'+H+'#shell-music-btn .glyph,'+H+'#shell-music-btn .eq{display:none!important}'
  +H+'#shell-music-btn.playing{color:#2b1608!important;background:radial-gradient(circle at 38% 28%,#ffe3a0,#d3a04a 60%,#9c6c22)!important}'
  // the suns: one counter, and what is won goes into it
  +H+'.shell-wallet{gap:8px!important;font-family:TableSerif,Georgia,serif;font-weight:600;position:relative}'
  +H+'.shell-wallet>span:first-of-type{font-size:0!important;display:inline-flex;align-items:center;gap:5px}'
  +H+'.shell-wallet>span:first-of-type::before{content:"";width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 36% 30%,#fff3bf 0%,#ffc94a 42%,#d98f1c 100%);box-shadow:0 0 0 1px #8d5a12,0 0 9px rgba(255,190,70,.55)}'
  +H+'.shell-wallet strong#shell-bal{font-size:17px!important;font-weight:600!important;color:#ffe3a0!important}'
  +H+'.shell-wallet #shell-pend{color:#f0c873!important;font-size:14px!important;font-weight:600}'+H+'.shell-wallet .sb-par{display:none}'
  +H+'.shell-wallet.lt-sun>span:first-of-type::before{animation:ltSun .5s cubic-bezier(.2,1.6,.4,1)}'+H+'.shell-wallet.lt-sun #shell-pend{animation:ltSunN .5s ease}'
  +'@keyframes ltSun{0%{transform:scale(1)}40%{transform:scale(1.45);box-shadow:0 0 0 1px #8d5a12,0 0 20px 6px rgba(255,210,100,.9)}}@keyframes ltSunN{40%{color:#fff6d6;transform:translateY(-2px)}}'
  +'.lt-ray{position:fixed;z-index:80;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 36% 30%,#fff3bf 0%,#ffc94a 42%,#d98f1c 100%);box-shadow:0 0 12px 3px rgba(255,200,90,.7)}'
  +'@media (max-width:480px){'+H+'#shell-feedback{display:none!important}'+H+'.shell-hdr{gap:7px!important;padding:8px 8px!important}'
  +H+'.shell-wallet{gap:7px!important}'+H+'.sb-pend-word{display:none}'+H+'.shell-wallet button#shell-signin{padding:7px 8px!important;font-size:12px!important}}'
  +H+'.shell-mount{position:relative;z-index:1}'
  +H+'#fg-ag{background:none!important}'
  +H+'.lt-pan{background:none!important;border-color:transparent!important;box-shadow:none!important}'
  // ── the table
  +'#lt-table{position:fixed;inset:0;z-index:0;pointer-events:none;background:#5a3520 var(--lt-wood,url('+D+'table.webp)) 50% 0/max(560px,62vw) auto repeat;overflow:hidden}'
  +'#lt-table .lt-cl{position:absolute;left:var(--lt-l,5px);top:var(--lt-t,62px);right:var(--lt-r,5px);bottom:var(--lt-b,5px);border-radius:14px;overflow:hidden;'
  +'background:var(--lt-cloth,'+cloth+') url('+D+'felt.webp) 0 0/128px 128px;background-blend-mode:soft-light;'
  +'box-shadow:0 0 0 1px rgba(20,8,2,.85),0 0 0 3px #a9792f,0 0 0 4px rgba(20,8,2,.7),0 0 0 5px rgba(255,220,150,.10),inset 0 5px 14px rgba(0,0,0,.50),inset 0 0 0 1px rgba(0,0,0,.35)}'
  // gold piping sewn just inside the edge
  +'#lt-table .lt-cl::after{content:"";position:absolute;inset:6px;border-radius:9px;border:1px solid rgba(240,204,124,.30);box-shadow:0 1px 0 rgba(0,0,0,.25)}'
  +'#lt-table .lt-lp{position:absolute;inset:0;background:radial-gradient(ellipse 105% 70% at 40% 24%,rgba(255,232,168,.34) 0%,rgba(255,222,150,.20) 36%,rgba(255,210,130,.05) 68%,rgba(0,0,0,0) 84%)}'
  +'#lt-table .lt-mk{position:absolute;left:50%;top:var(--lt-my,60%);transform:translate(-50%,-50%);opacity:1}'
  +'#lt-table .lt-dk{position:absolute;inset:0;background:'
  +'radial-gradient(ellipse 95% 60% at 36% 14%,rgba(255,196,110,.20) 0%,rgba(255,190,100,0) 100%),'
  +'radial-gradient(ellipse 135% 105% at 40% 22%,rgba(18,7,0,.10) 20%,rgba(18,7,0,.34) 56%,rgba(18,7,0,.62) 86%,rgba(18,7,0,.74) 100%)}'
  // two small things somebody left on the table; they make way for a long column
  +'#lt-table .lt-pr{position:absolute;width:128px;height:128px;background:50% 50%/contain no-repeat;opacity:0;transition:opacity .35s ease;filter:brightness(.92) saturate(.96)}#lt-table .lt-pr.on{opacity:1}'
  +'#lt-table .lt-pa{left:calc(var(--lt-l,5px) + 6px);bottom:calc(var(--lt-b,5px) + 4px)}#lt-table .lt-pb{right:calc(var(--lt-r,5px) + 6px);bottom:calc(var(--lt-b,5px) + 4px);width:104px;height:104px}'
  +'@media (orientation:landscape) and (max-height:520px){#lt-table .lt-pa{left:calc(var(--lt-l,5px) + 14px);bottom:calc(var(--lt-b,5px) + 8px);width:112px;height:112px}#lt-table .lt-pb{display:none}}'
  // the layer where a card that has just left waits for the one that is landing on it
  +'#lt-under{position:fixed;inset:0;z-index:0;pointer-events:none}'
  +'#lt-fly{position:fixed;inset:0;z-index:70;pointer-events:none}'
  +'#lt-win{position:fixed;inset:0;z-index:100001;pointer-events:none}.lt-ring{position:fixed;border-radius:7px;box-shadow:0 0 0 2.5px #ffdf8a,0 0 18px 6px rgba(255,206,90,.75);pointer-events:none}.lt-fleck{position:fixed;width:7px;height:4px;margin:-2px 0 0 -3px;border-radius:50%;background:#ffe08a;box-shadow:0 0 5px rgba(255,214,110,.9);pointer-events:none}'
  // ── the rails: score line on the wood, controls as brass-edged walnut plates
  +H+'.shell-wallet button#shell-signin{font-family:TableSerif,Georgia,serif!important;font-weight:600!important;background:linear-gradient(180deg,#e2ba66,#b98a3e)!important;color:#2b1608!important;box-shadow:inset 0 1px 0 rgba(255,244,210,.6),0 1px 3px rgba(0,0,0,.5)!important}'
  +H+'#fg-ag>.gu-bar{background:none!important;border:0!important;font-family:TableSerif,Georgia,"Noto Serif",serif!important;color:#ffeccb!important;text-shadow:0 1px 1px rgba(0,0,0,.6);font-weight:600}'
  +'html.cd-lamp.shell-locked-fill #fg-ag>.gu-bar{height:32px!important;line-height:24px!important;padding:6px 8px 0!important;overflow:visible!important;font-size:14px!important}'
  +H+'#fg-ag>.gu-bar .gu-left{display:inline-block;padding:0 14px;border-radius:12px;background:rgba(18,8,2,.50);box-shadow:inset 0 0 0 1px rgba(240,204,124,.28)}'
  +H+'#fg-ag>.gu-bar strong{color:#ffd98a!important;letter-spacing:.02em;font:inherit!important}'
  +H+'#fg-ag .gm{font-family:TableSerif,Georgia,"Noto Serif",serif!important;color:#fff0d2!important;text-shadow:0 1px 2px rgba(0,0,0,.75)}'
  +H+'#fg-ag .gcr .gb,'+H+'#fg-ag .gcr .gsl,'+H+'.lt-btn{font-family:TableSerif,Georgia,"Noto Serif",serif!important;font-weight:600!important;font-size:14px!important;letter-spacing:0!important;text-transform:none!important;color:#ffeccb!important;'
  +'background:linear-gradient(180deg,#6d4326 0%,#54301a 48%,#432512 100%)!important;border:1px solid #b98a3e!important;border-radius:11px!important;text-shadow:0 1px 1px rgba(0,0,0,.6)!important;'
  +'box-shadow:inset 0 1px 0 rgba(255,226,170,.28),inset 0 -2px 3px rgba(0,0,0,.28),0 2px 5px rgba(0,0,0,.45)!important;transition:transform .08s,filter .08s}'
  +H+'#fg-ag .gcr .gb:active,'+H+'.lt-btn:active{transform:translateY(1px) scale(.985);filter:brightness(1.18)}'
  +H+'#fg-ag select.gsl{-webkit-appearance:none;appearance:none;text-align:center;text-align-last:center;padding:0 26px 0 12px!important;min-height:48px;'
  +'background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'8\'%3E%3Cpath d=\'M1 1l5 5 5-5\' fill=\'none\' stroke=\'%23f0cf8a\' stroke-width=\'2\' stroke-linecap=\'round\'/%3E%3C/svg%3E") right 10px center/12px 8px no-repeat,linear-gradient(180deg,#6d4326 0%,#54301a 48%,#432512 100%)!important}'
  +H+'#fg-ag select.gsl option{background:#3a2110;color:#ffeccb}'
  +H+'#fg-ag .gcr .gb:disabled{opacity:.8!important;color:rgba(255,236,203,.6)!important;border-color:rgba(185,138,62,.5)!important}'
  // ── the toast's seat: a brass plate let into the top rail, where the title is
  +'#lt-plate{position:absolute;top:50%;z-index:3;transform:translate(-50%,-50%) scale(.96);opacity:0;pointer-events:none;transition:opacity .22s,transform .22s;'
  +'padding:5px 12px;border-radius:5px;font:600 14px/1.15 TableSerif,Georgia,serif;letter-spacing:.03em;color:#2b1d08;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-sizing:border-box;'
  +'background:linear-gradient(160deg,#f1d694 0%,#d0a650 42%,#a37e32 100%);text-shadow:0 1px 0 rgba(255,236,190,.55);'
  +'box-shadow:inset 0 1px 0 rgba(255,244,210,.6),inset 0 -1px 0 rgba(80,52,12,.5),1px 2px 3px rgba(0,0,0,.55)}'
  +'#lt-plate.show{opacity:1;transform:translate(-50%,-50%) scale(1)}'
  +H+'.shell-title{transition:opacity .1s}'
  +H+'.shell-hdr.lt-plating .shell-title{opacity:0}'
  +H+'#shell-toast{display:none!important}'
  // ── the end of a game: a card of heavy paper under the lamp
  +H+'#LWGE,'+H+'#LWCE{background:radial-gradient(ellipse at 45% 32%,rgba(30,14,5,.40) 0%,rgba(14,6,2,.80) 78%)!important;padding:20px!important;animation:ltFade .3s ease both}'
  // the trick games' own panels: their labels, plates and trays in the table's lettering and wood
  +H+'#fg-ag:not([data-game="set"]) .lt-pan :not(.cd-lpt):not(.cd-lpt *){font-family:TableSerif,Georgia,"Noto Serif",serif!important;letter-spacing:0!important}'
  +H+'#fg-ag:not([data-game="set"]) .lt-pan [style*="DM Mono"],'+H+'#fg-ag:not([data-game="set"]) .lt-pan [style*="Bebas"]{color:#f0dcb6!important;opacity:1!important;font-weight:600}'
  +H+'#fg-ag:not([data-game="set"]) .lt-pan [style*="color:#7ab356"],'+H+'#fg-ag:not([data-game="set"]) .lt-pan [style*="color:var(--sage)"],'+H+'#fg-ag:not([data-game="set"]) .lt-pan .bg-lbl{color:#dcefae!important}'+H+'#fg-ag:not([data-game="set"]) .lt-pan [style*="color:#dc8a8a"]{color:#ffc4b4!important}'
  +H+'#fg-ag:not([data-game="set"]) .lt-pan button:not([class*="cd-"]):not(.cd-lpt){background:linear-gradient(180deg,#6d4326,#432512)!important;border:1px solid #b98a3e!important;border-radius:12px!important;color:#ffeccb!important;font-weight:600!important;text-shadow:0 1px 1px rgba(0,0,0,.6);box-shadow:inset 0 1px 0 rgba(255,220,160,.28),0 3px 7px rgba(0,0,0,.45)!important}'
  +H+'#fg-ag:not([data-game="set"]) .lt-pan button:not([class*="cd-"]):not(.cd-lpt) *{color:inherit!important;opacity:1!important}'
  +H+'#fg-ag:not([data-game="set"]) .lt-pan button:not([class*="cd-"]):disabled{opacity:.6!important}'
  +H+'#fg-ag:not([data-game="set"]) .lt-pan [style*="#3f6b2d"]{display:none!important}'
  +H+'#fg-ag:not([data-game="set"]) .lt-pan .bg-trick{background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,.22),rgba(0,0,0,0) 70%)!important}'
  +H+'#fg-ag:not([data-game="set"]) .lt-pan [style*="rgba(255,220,112,0.08)"]{background:linear-gradient(180deg,rgba(94,56,32,.96),rgba(58,31,16,.96))!important;border:1.5px solid #b98a3e!important;box-shadow:inset 0 2px 8px rgba(0,0,0,.45),0 5px 12px rgba(0,0,0,.4)!important}'
  +H+'#fg-ag:not([data-game="set"]) .lt-pan button:not([class*="cd-"]){white-space:nowrap;padding-left:12px!important;padding-right:12px!important}'
  +'html.cd-lamp #fg-ag:not([data-game="freecell"])>div:not(.lt-pan) [style*="DM Mono"]{font-family:TableSerif,Georgia,serif!important;color:#ffeccb!important;font-size:13px!important;letter-spacing:0!important;margin-right:10px;text-shadow:0 1px 2px rgba(0,0,0,.6)}'
  // the solitaires' small side labels say what the brass pill already says, so they go; an empty free cell is a pressed place, not a green word
  +'html.cd-lamp #fg-ag[data-game="freecell"] .gc span[style*="DM Mono"]{color:rgba(10,30,18,.55)!important;font-family:TableSerif,Georgia,serif!important;letter-spacing:0!important}'
  // the deck and table chooser
  +'html.cd-lamp:not(.lt-sc) #cdStyleOV{background:rgba(18,8,2,.72)!important;backdrop-filter:none!important}'
  +'html.cd-lamp:not(.lt-sc) #cdStyleOV>div{background:linear-gradient(rgba(50,26,12,.35),rgba(30,14,6,.55)),url('+D+'table.webp) 50% 0/560px auto!important;border:1.5px solid #b98a3e!important;box-shadow:0 18px 50px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,226,170,.25)}'
  +'html.cd-lamp:not(.lt-sc) #cdStyleOV div:not([style*="absolute"]):not([style*="size:8px"]),html.cd-lamp:not(.lt-sc) #cdStyleOV button,html.cd-lamp:not(.lt-sc) #cdStyleOV button>span span:not([style*="0.12em"]){font-family:TableSerif,Georgia,"Noto Serif",serif!important;letter-spacing:0!important;color:#ffeccb!important}'
  +'html.cd-lamp:not(.lt-sc) #cdStyleOV button{border-radius:12px!important;border:1px solid rgba(185,138,62,.55)!important;background:rgba(24,10,3,.45)!important;font-size:14px!important;text-transform:none!important}'
  +'html.cd-lamp:not(.lt-sc) #cdStyleOV button[style*="0.22"]{background:rgba(222,176,86,.28)!important;border:2px solid #e9c677!important}html.cd-lamp:not(.lt-sc) #cdStyleOV button span[style*="gold"]{color:#f0c873!important}'
  // the directions page: the same table, the words on it in lamplight
  +H+'.shell-dir{background:linear-gradient(rgba(26,12,4,.55),rgba(20,9,3,.78)),url('+D+'table.webp) 50% 0/max(560px,62vw) auto;font-family:TableSerif,Georgia,"Noto Serif",serif}'
  +H+'.shell-dir-kicker{color:#e2b45c;font-weight:600;letter-spacing:.16em}'+H+'.shell-dir h2{color:#ffeccb;font-weight:600;text-shadow:0 2px 4px rgba(0,0,0,.6)}'+H+'.shell-dir-h{color:#f0c873;font-weight:600;letter-spacing:0}'
  +H+'.shell-dir-sec p,'+H+'.shell-dir-sec li{color:#fbeed6;font-weight:500}'+H+'.shell-dir-tip{color:#dcc29a}'
  +H+'.shell-dir-play{background:linear-gradient(180deg,#e9c677,#c0923f);color:#2b1608;font-weight:600;letter-spacing:.02em;box-shadow:inset 0 1px 0 rgba(255,246,216,.7),0 4px 0 #6d4a1a,0 9px 20px rgba(0,0,0,.45)}'
  +H+'.ge-card{width:min(86vw,340px);box-sizing:border-box;padding:22px 20px 18px;border-radius:16px;display:flex;flex-direction:column;align-items:center;'
  +'background:#fbf4e2 url('+D+'felt.webp) 0 0/128px 128px;background-blend-mode:soft-light;box-shadow:0 0 0 1px #8f6a2a,0 0 0 5px #fbf4e2,0 0 0 6px #b98a3e,0 18px 44px rgba(0,0,0,.6);animation:ltDrop .5s cubic-bezier(.2,1.2,.35,1) both}'
  +H+'.ge-card .ge-ic{font-size:0!important;width:112px;height:104px;background:url('+D+'trophy.webp) 50% 50%/contain no-repeat;margin:-58px 0 2px}'
  +H+'.ge-card.lost .ge-ic{background-image:none;height:0;margin:0}'
  +H+'.ge-card .ge-t{color:#5a2a12!important;font-size:1.55rem!important;letter-spacing:.01em!important;line-height:1.15}'
  +H+'.ge-card .ge-l{color:#4a3626!important}'+H+'.ge-card .ge-s{color:#7b634b!important;font-size:.86rem!important}'
  +H+'.ge-card,'+H+'.ge-card div{font-family:TableSerif,Georgia,"Noto Serif",serif!important}'
  +H+'.ge-card button{width:100%;font-family:TableSerif,Georgia,"Noto Serif",serif!important}'
  +H+'.ge-card button.ge-a{background:linear-gradient(180deg,#3f8a55,#276138)!important;border:1px solid #1b4a29!important;color:#fff7e2!important;font-size:1.02rem!important;border-radius:12px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 3px 0 #17401f!important;margin-top:16px!important}'
  +H+'.ge-card button.ge-b{border:0!important;color:#6b4c30!important;font-size:.88rem!important;text-decoration:underline;margin-top:8px!important;min-height:48px!important}'
  +'html.lt-won #fg-ag>.gu-bar,html.lt-won #fg-ag>.gcr,html.lt-won #fg-ag .gc-empty,html.lt-won #fg-ag .lw-say{opacity:0;transition:opacity .35s}html.lt-won .shell-hdr{opacity:.35;transition:opacity .35s}@keyframes ltFade{from{opacity:0}}@keyframes ltDrop{from{opacity:0;transform:translateY(-26px) rotate(-2deg) scale(.96)}}'
  +'@media (prefers-reduced-motion:reduce){#lt-plate,'+H+'.shell-title,'+H+'#LWGE,'+H+'.ge-card{transition:none!important;animation:none!important}}'
  // ── A PLACE (25 Dec 2026): the table fills the whole screen, one picture of a real place lit by
  // its own light, and the shade that light throws lies over the cards as well as the cloth
  +'html.lt-sc{--lt-shc:26,8,56}html.lt-sc #lt-table{background:#1a1024 var(--lt-scu) 50% 100%/cover no-repeat}@media (orientation:landscape){html.lt-sc #lt-table{background-image:var(--lt-scl)}}'
  +'html.lt-sc #lt-table .lt-cl,html.lt-sc #lt-table .lt-cl::after{background:none;box-shadow:none;border:0}html.lt-sc #lt-table .lt-mk,html.lt-sc #lt-table .lt-lp{display:none}'
  +'html.lt-sc #lt-table .lt-dk{background:linear-gradient(180deg,rgba(18,8,30,.62),rgba(18,8,30,.30) 74px,rgba(18,8,30,0) 150px),linear-gradient(0deg,rgba(18,8,30,.42),rgba(18,8,30,0) 120px)}'
  +'#lt-shade{position:fixed;inset:-4%;z-index:60;pointer-events:none;background:var(--lt-shu) 50% 100%/cover no-repeat;transform-origin:50% 0;-webkit-mask-image:linear-gradient(180deg,transparent 80px,#000 190px,#000 calc(100% - 230px),transparent calc(100% - 130px));mask-image:linear-gradient(180deg,transparent 80px,#000 190px,#000 calc(100% - 230px),transparent calc(100% - 130px));animation:ltDrift 16s ease-in-out infinite alternate;will-change:transform;filter:opacity(.24)}@media (orientation:landscape){#lt-shade{background-image:var(--lt-shl);-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 220px),transparent calc(100% - 130px));mask-image:linear-gradient(90deg,#000 calc(100% - 220px),transparent calc(100% - 130px))}}'
  +'#lt-shade.s-cherry{animation:ltSwing 5.5s ease-in-out infinite alternate}#lt-shade.s-brass{animation:ltRoll 7s ease-in-out infinite alternate}#lt-shade.s-oak{animation:ltFlick 3.1s linear infinite}#lt-shade.s-walnut,#lt-shade.s-ebony{animation-duration:24s}'
  +'@keyframes ltDrift{from{transform:translate(-5px,-2px)}to{transform:translate(6px,3px)}}@keyframes ltSwing{from{transform:rotate(-.9deg) translateX(-3px)}to{transform:rotate(1deg) translateX(5px)}}@keyframes ltRoll{from{transform:translate(-9px,3px)}to{transform:translate(9px,-3px)}}@keyframes ltFlick{0%,100%{opacity:1}11%{opacity:.88}17%{opacity:.97}34%{opacity:.86}41%{opacity:1}63%{opacity:.92}70%{opacity:.99}86%{opacity:.87}}'
  +'html.lt-sc #lt-table .lt-pr{filter:none}html.lt-sc #lt-table .lt-pa{width:min(46vw,190px);height:min(46vw,190px);left:-14px;bottom:calc(var(--lt-b,5px) + 0px)}html.lt-sc #lt-table .lt-pb{width:min(38vw,156px);height:min(38vw,156px);right:-6px;bottom:calc(var(--lt-b,5px) + 2px)}'
  +'@media (orientation:landscape) and (max-height:520px){html.lt-sc #lt-table .lt-pa{width:136px;height:136px;left:-8px;bottom:-6px}}'
  // the candle burns
  +'.lt-fire{position:absolute;left:50%;top:50%;width:0;height:0}.lt-fire::before{content:"";position:absolute;left:-190px;top:-200px;width:380px;height:380px;border-radius:50%;background:radial-gradient(circle,rgba(255,214,120,.62),rgba(255,176,72,.26) 34%,rgba(255,160,60,0) 68%);animation:ltFlick 3.1s linear infinite}'
  +'.lt-fire::after{content:"";position:absolute;left:-17px;top:-62px;width:34px;height:57px;background:url('+D+'flame.webp) 50% 100%/contain no-repeat;transform-origin:50% 92%;animation:ltFlame 1.3s ease-in-out infinite alternate}'
  +'@keyframes ltFlame{0%{transform:scale(1,.96) rotate(-2deg)}30%{transform:scale(.94,1.07) rotate(1deg)}62%{transform:scale(1.04,.95) rotate(2.500deg)}100%{transform:scale(.97,1.05) rotate(-1deg)}}'
  // the head of the screen belongs to the place: no board across it
  +'html.lt-sc .shell-hdr{background:none!important;box-shadow:none!important}'
  +'html.lt-sc .shell-hdr .shell-back,html.lt-sc .shell-hdr .shell-howto,html.lt-sc .shell-hdr #shell-music-btn{color:#ffeccb!important;background:radial-gradient(circle at 38% 28%,#4a3566,#24163a 62%,#170c28)!important;border:2px solid #ffeccb!important;box-shadow:0 3px 0 rgba(16,6,28,.55),0 5px 9px rgba(16,6,28,.4)!important}'
  +'html.lt-sc #shell-music-btn.playing{color:#2b1608!important;background:radial-gradient(circle at 38% 28%,#ffe9ae,#f0b944 62%,#c98a24)!important}'
  +'html.lt-sc .shell-title{color:#fff3d8!important;text-shadow:0 2px 0 rgba(20,8,34,.85),0 0 10px rgba(20,8,34,.6)}'
  +'html.lt-sc .shell-wallet button#shell-signin{background:rgba(26,14,42,.62)!important;color:#ffeccb!important;border:1.5px solid rgba(255,236,203,.7)!important;box-shadow:none!important;border-radius:18px!important}'
  +'html.lt-sc .shell-wallet.lt-nil>span:first-of-type{display:none!important}'
  // the score in small dark plates of its own
  +'html.lt-sc #fg-ag>.gu-bar .gu-left{background:none;box-shadow:none;padding:0}'
  +'@media (orientation:portrait){html.lt-sc #fg-ag .gm{display:block!important;min-height:28px!important;line-height:28px!important;margin:4px auto!important;box-sizing:border-box;position:relative;top:3px}}html.lt-sc #fg-ag .gm:not(:empty){width:fit-content!important;max-width:calc(100% - 16px);margin:4px auto!important;padding:0 16px!important;text-wrap:balance;animation:ltFade .16s ease both;border-radius:13px;background:rgba(24,12,40,.66);color:#fff3d8!important;text-shadow:none;font-weight:600;transition:opacity .5s ease}html.lt-sc #fg-ag .gm.lt-q{opacity:0}'
  // the four homes: the suit pressed into the cloth in warm gold thread
  +'html.lt-sc #fg-ag .gc-fnd:not(.cd-lp)::after{background:linear-gradient(180deg,rgba(255,214,120,.78),rgba(240,178,74,.62))!important}'
  // the card style sheet wears the same clothes as the table
  +'html.lt-sc #cdStyleOV{background:rgba(20,9,34,.62)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}html.lt-sc #cdStyleOV *{font-family:TableSerif,Georgia,"Noto Serif",serif!important;letter-spacing:0!important;hyphens:none!important}html.lt-sc #cdStyleOV>div{background:linear-gradient(178deg,#fffaf0,#f3e3c1)!important;border:0!important;border-radius:22px!important;box-shadow:0 0 0 3px #fff3d8,0 7px 0 2px rgba(16,6,28,.5),0 22px 40px rgba(16,6,28,.55)}'
  +'html.lt-sc #cdStyleOV>div>div{color:#4a2a12!important;font-size:.95rem!important}html.lt-sc #cdStyleOV>div>div:first-child>div{font-size:1.5rem!important;font-weight:600;color:#3a1f0b!important}html.lt-sc #cdStyleOV button.gb{background:#fffdf6!important;border:0!important;border-radius:16px!important;box-shadow:inset 0 0 0 1.5px #d9bd86!important;color:#3a1f0b!important}html.lt-sc #cdStyleOV button.gb>div:last-child *,html.lt-sc #cdStyleOV button.gb>span:last-child *{color:#4a2a12!important;opacity:1!important}html.lt-sc #cdStyleOV button.gb div>div:first-child,html.lt-sc #cdStyleOV button.gb span>span:first-child{font-size:1.1rem!important;font-weight:600}html.lt-sc #cdStyleOV button.gb div>div,html.lt-sc #cdStyleOV button.gb span>span{font-size:.88rem}html.lt-sc #cdStyleOV button.gb[style*="0.22"]{background:linear-gradient(180deg,#ffe9ae,#f3cb6c)!important;box-shadow:0 0 0 2.5px #c98a24,0 4px 0 1px rgba(110,60,10,.35)!important}html.lt-sc #cdStyleOV>div>div:first-child>button.gb{border-radius:24px!important;padding:0 20px!important;color:#fff3d8!important;background:linear-gradient(180deg,#5a4180,#33204f 70%,#2a1942)!important;box-shadow:0 0 0 2px #1a0c2a,0 3px 6px rgba(12,5,20,.35),inset 0 1.5px 0 rgba(255,236,203,.45)!important}'
  +'html.lt-sc .sb-pend-word{display:none}'
  // the way to an account is one small round door
  +'html.lt-sc .shell-wallet:not(:has(.shell-cta-visit)):has(#shell-pend:not(:empty)) #shell-bal{display:none}html.lt-sc .shell-wallet:not(:has(.shell-cta-visit)) #shell-pend{font-size:.95rem!important;font-weight:600;color:#ffe9a8!important;opacity:1!important}'
  +'html.lt-sc .shell-wallet button#shell-signin{box-sizing:border-box;width:48px!important;height:48px!important;min-width:48px!important;min-height:48px!important;padding:0!important;border-radius:50%!important;font-size:0!important;border:3px solid transparent!important;box-shadow:inset 0 0 0 2px #ffeccb!important;background:radial-gradient(circle at 50% 36%,#ffeccb 0 6px,transparent 6.8px),radial-gradient(ellipse 12px 9px at 50% 78%,#ffeccb 0 92%,transparent 100%),radial-gradient(circle at 38% 28%,#4a3566,#24163a 62%,#170c28)!important;background-clip:padding-box!important;background-repeat:no-repeat!important}'
  // round dark controls with a cream ring, the word under each
  +'html.lt-sc #fg-ag .gcr{gap:4px!important}'
  +'html.lt-sc #fg-ag .gcr .gb:has(svg){display:flex!important;flex-direction:column;align-items:center;justify-content:flex-start;gap:4px;height:auto!important;min-height:72px!important;padding:0!important;overflow:visible!important;background:none!important;border:0!important;box-shadow:none!important;color:#fff3d8!important;font-size:14px!important;line-height:1.1!important;text-shadow:0 1px 0 #1a0c2a,0 0 6px rgba(20,8,34,.9),0 0 3px rgba(20,8,34,.9)!important}'
  +'html.lt-sc #fg-ag .gcr .gb:has(svg) svg{box-sizing:border-box;width:52px!important;height:52px!important;flex:0 0 auto;margin:0!important;padding:12px;border-radius:50%;color:#fff3d8;border:2.500px solid #ffeccb;background:radial-gradient(circle at 38% 26%,#523b70,#271840 60%,#170c28);box-shadow:0 4px 0 rgba(16,6,28,.6),0 8px 12px rgba(16,6,28,.42);stroke-width:2.300}'
  +'html.lt-sc #fg-ag .gcr .gb:has(svg):active svg{transform:translateY(3px);box-shadow:0 1px 0 rgba(16,6,28,.6)}html.lt-sc #fg-ag .gcr .gb:has(svg):active{transform:none}'
  +'html.lt-sc #fg-ag .gcr .gb:has(svg):disabled{opacity:1!important}html.lt-sc #fg-ag .gcr .gb:has(svg):disabled svg{opacity:.62}'
  +'html.lt-sc #fg-ag .gcr .gb.lw-ready:has(svg){background:none!important;color:#ffe08a!important}html.lt-sc #fg-ag .gcr .gb.lw-ready svg{color:#3a1f0b;border-color:#fff6d8;background:radial-gradient(circle at 38% 26%,#fff0b8,#f3bd48 56%,#c98a24)}'
  +'@media (prefers-reduced-motion:reduce){#lt-shade,.lt-fire::before,.lt-fire::after{animation:none!important}}'
  // the shared deal's own pop gives way to cards that travel from the deck
  +H+'.cd-deal-in,'+H+'.cd-flip,'+H+'.bg-deal-in{animation:none!important}';
}

// ── where the cloth goes: between the rails the game already has.
// Top rail = the header, plus the score line if the game shows one first.
// Bottom rail = a control strip across the foot. Side rail = a control column
// at the right (a landscape phone). Measured on render and resize only.
function measure(){
  if(!on)return;
  fitTitle();
  var wl=document.querySelector('.shell-wallet'), bl=document.getElementById('shell-bal'), pn=document.getElementById('shell-pend');
  if(wl&&bl)wl.classList.toggle('lt-nil',!(parseInt(bl.textContent.replace(/\D/g,''),10)>0)&&!(pn&&/[1-9]/.test(pn.textContent)));
  if(reg&&reg.kind==='board'){ on.zoom=1; return; }
  var W=global.innerWidth, H=global.innerHeight, ag=document.getElementById('fg-ag');
  var hdr=document.querySelector('.shell-hdr');
  var t=hdr?Math.round(hdr.getBoundingClientRect().bottom):0, b=6, r=6, l=6, z=1;
  if(ag){
    z=parseFloat(ag.style.zoom)||1;
    var kids=ag.children, i, el, rc;
    for(i=0;i<kids.length;i++){
      el=kids[i]; if(!el.classList)continue;
      if(el.classList.contains('gu-bar')||el.classList.contains('gm')){
        rc=el.getBoundingClientRect();
        // only a score line on top, not one between the table and its controls
        continue;   // the score is written on the cloth's own margin
      }
      break;
    }
    var rail=reg&&reg.rail?ag.querySelector(reg.rail):null;
    if(!rail){ for(i=0;i<kids.length;i++)if(kids[i].classList&&kids[i].classList.contains('gcr')){ rail=kids[i]; break; } }
    if(rail){
      rc=rail.getBoundingClientRect();
      if(rc.height>8&&rc.width>8){
        if(rc.left>W*0.5&&rc.height>H*0.3)r=Math.max(6,Math.round(W-rc.left+8));       // a column at the right
        else if(rc.top>H*0.5&&rc.width>W*0.4)b=Math.max(6,Math.round(H-rc.top+8));     // a strip at the foot
      }
    }
  }
  var tb=on.tb.style;
  tb.setProperty('--lt-t',(t+7)+'px'); tb.setProperty('--lt-b',b+'px'); tb.setProperty('--lt-r',r+'px'); tb.setProperty('--lt-l',l+'px');
  // the mark sits in the middle of the lower cloth, where the table is quiet
  var ch=H-b-(t+7), cw=W-r-l, mk=Math.round(Math.max(120,Math.min(cw*0.5,ch*0.42,240)));
  var key=mk+'|'+cw+'x'+ch;
  if(on.markKey!==key){ on.markKey=key; drawMark(on.mk,reg.name||(global.LW_PLAY&&global.LW_PLAY.name)||'',reg.id,mk); }
  tb.setProperty('--lt-my',Math.round(ch*0.66)+'px');
  on.zoom=z;
}

// ── shadows that know where the lamp is: every card's shadow falls straight
// away from it, longer and softer the farther the card lies from the lamp.
// One read of each card's box per render, written as three variables.
function shadows(){
  if(!on)return;
  var ag=document.getElementById('fg-ag'); if(!ag)return;
  var W=global.innerWidth, H=global.innerHeight, Lx=W*LAMP_X, Ly=H*LAMP_Y, diag=Math.sqrt(W*W+H*H);
  var cards=ag.querySelectorAll('.cd-lp,.cd-lp-dn,.cd-lpt'+(reg&&reg.cards?','+reg.cards:'')), z=on.zoom||1;
  // ALL the reads first, then all the writes: a write between two reads would
  // make the browser lay the page out again for every card (measured: 2.5 s a
  // render on a slow phone instead of a few ms)
  var rs=[], i;
  for(i=0;i<cards.length;i++)rs.push(cards[i].getBoundingClientRect());
  for(i=0;i<cards.length;i++){
    var c=cards[i], r=rs[i]; if(!r.width)continue;
    var vx=r.left+r.width/2-Lx, vy=r.top+r.height/2-Ly, d=Math.sqrt(vx*vx+vy*vy)||1, f=d/diag;
    var len=(2+7*f)*LEN/z, ux=vx/d, uy=vy/d;
    // one string, one write; unchanged cards are left alone
    var v='--shx:'+(ux*len).toFixed(1)+'px;--shy:'+(uy*len).toFixed(1)+'px;--shb:'+((4+9*f)/z).toFixed(1)+'px;--sha:'+(0.42-0.16*f).toFixed(2);
    if(c._ltSh===v)continue; c._ltSh=v;
    c.style.setProperty('--shx',(ux*len).toFixed(1)+'px');
    c.style.setProperty('--shy',(uy*len).toFixed(1)+'px');
    c.style.setProperty('--shb',((4+9*f)/z).toFixed(1)+'px');
    c.style.setProperty('--sha',(0.42-0.16*f).toFixed(2));
  }
}
var pend=0;
// while a card is in the hand, or on its way back out of it, the table waits: a card is only measured where it lies
function later(){ if(pend||!on)return; pend=requestAnimationFrame(function(){ pend=0; if(!on)return; if(document.querySelector('#fg-ag .lw-lift')){ setTimeout(later,40); return; } measure(); makeWay(); pass(); }); }

// the game's whole name, always: the title steps down a size before it is ever cut
function fitTitle(){
  var t=document.getElementById('shell-title'); if(!t)return;
  var k=t.textContent+'|'+t.clientWidth; if(t._ltK===k)return;
  var s=17; t.style.fontSize=s+'px'; t.style.whiteSpace='nowrap';
  while(s>11.5&&t.scrollWidth>t.clientWidth+1){ s-=0.5; t.style.fontSize=s+'px'; }
  if(t.scrollWidth>t.clientWidth+1){ t.style.fontSize='12px'; t.style.whiteSpace='normal'; t.style.lineHeight='1.1'; }
  t._ltK=t.textContent+'|'+t.clientWidth;
}

// ═══ THE MOTION ═══════════════════════════════════════════════════════════
// After every redraw: list what lies on the table now, match it with what lay
// there before, and let each thing travel from its old place to its new one.
// A game that rebuilds its whole board mid-flight does no harm: a card still in
// the air is picked up again at the moment it had reached.
//   item = {t: what it is, el, r: its box, up: face up}
// Cards know themselves (data-k). Board pieces are matched by kind, nearest first.
var rm=null;
var mo={last:[],still:1,deck:null,count:null,off:null};
var SPD=230, EASE='cubic-bezier(.25,.8,.3,1)';
function now(){ return global.performance&&performance.now?performance.now():Date.now(); }
function num(el){ var m=/\d+/.exec(el?el.textContent:''); return m?+m[0]:null; }
var RKI={A:0,'2':1,'3':2,'4':3,'5':4,'6':5,'7':6,'8':7,'9':8,'10':9,J:10,Q:11,K:12};
// the trick games print rank and pip into their own div; the house deck's face goes over it
function dress(el){
  var rk=el.querySelector('.cd-rk'), pp=el.querySelector('.cd-pp'); if(!rk||!pp)return;
  var r=RKI[(rk.textContent||'').trim()], m=/cd-s(\d)/.exec(pp.className); if(r==null||!m)return;
  el._ltF=m[1]+'-'+r; el.style.setProperty('--cx',(r/12*100).toFixed(3)+'%'); el.style.setProperty('--cy',(m[1]/3*100).toFixed(3)+'%'); el.classList.add('cd-hh');
}
function itemsNow(){
  var ag=document.getElementById('fg-ag'), out=[], i, el, r; if(!ag)return out;
  if(reg.items)return reg.items(ag)||out;
  var els=ag.querySelectorAll('[data-k],.cd-lpt');
  for(i=0;i<els.length;i++){ el=els[i]; if(!el.hasAttribute('data-k')&&!el._ltF)dress(el); }
  for(i=0;i<els.length;i++){
    el=els[i]; r=el.getBoundingClientRect(); if(!r.width)continue;
    out.push({t:el.getAttribute('data-k')||('f'+el._ltF),el:el,r:r,up:!el.classList.contains('cd-lp-dn')});
  }
  return out;
}
function deckNow(){
  var ag=document.getElementById('fg-ag'), d=ag&&ag.querySelector('.cd-deck,.lt-stock,.gc-dn:not([data-k])'); if(!d)return null;
  var r=d.getBoundingClientRect(); return r.width?{r:r,n:num(d)}:null;
}
function near(a,b,d){ return Math.abs(a.left-b.left)<d&&Math.abs(a.top-b.top)<d; }
function travel(c,fx,fy,o){
  // o: {d, delay, at (ms already flown), flip, lift, drop}
  o=o||{}; var z=on.zoom||1, d=o.d||SPD, el=c.el, k;
  if(!el.animate)return null;
  fx=fx/z; fy=fy/z;
  if(o.held)k=[{translate:fx+'px '+fy+'px',scale:'1.08',rotate:(o.tilt||0)+'deg',easing:'cubic-bezier(.3,.7,.3,1)'},{translate:'0px 0px',scale:'1',rotate:'0deg',offset:0.5,easing:'ease-out'},{translate:'0px 0px',scale:'.96',rotate:'0deg',offset:0.66,easing:'ease-in-out'},{translate:'0px 0px',scale:'1.018',rotate:'0deg',offset:0.84,easing:'ease-in-out'},{translate:'0px 0px',scale:'1',rotate:'0deg'}];   // laid down out of the hand, pressed, at rest
  else if(o.lift){ var ti=Math.max(-3,Math.min(3,-fx*0.02)); k=[{translate:fx+'px '+fy+'px',scale:'1',rotate:'0deg',easing:'cubic-bezier(.35,.1,.6,1)'},{translate:(fx*0.42)+'px '+(fy*0.42-o.lift)+'px',scale:'1.06',rotate:ti+'deg',offset:0.45,easing:'cubic-bezier(.4,0,.5,1)'},{translate:'0px 0px',scale:'1.05',rotate:'0deg',offset:0.8,easing:'ease-out'},{translate:'0px 0px',scale:'.975',rotate:'0deg',offset:0.91,easing:'ease-out'},{translate:'0px 0px',scale:'1',rotate:'0deg'}]; }
  else if(o.turn)k=[{translate:'0px 0px',scale:'1',easing:'ease-out'},{translate:'0px -10px',scale:'1.05',offset:0.5,easing:'ease-in'},{translate:'0px 0px',scale:'1'}];
  else if(o.drop)k=[{translate:'0px '+(-o.drop)+'px',scale:'1.16',opacity:0},{opacity:1,offset:0.35},{translate:'0px 0px',scale:'1',opacity:1}];
  else if(o.spin)k=[{translate:fx+'px '+fy+'px',rotate:(fx>0?7:-7)+'deg'},{translate:'0px 0px',rotate:'0deg',offset:0.82},{translate:'0px 2px',rotate:'0deg',offset:0.91},{translate:'0px 0px',rotate:'0deg'}];
  else k=[{translate:fx+'px '+fy+'px'},{translate:'0px 0px'}];
  var w=el.animate(k,{duration:d,delay:o.delay||0,easing:o.drop?'cubic-bezier(.4,0,.7,1)':(o.held||o.lift||o.turn)?'linear':EASE,fill:'backwards'});
  var ws=[w], left=d+(o.delay||0)-(o.at||0), w2, w3;
  if(o.at)w.currentTime=o.at;
  if(o.flip){
    var tm={duration:o.late?220:d,delay:(o.delay||0)+(o.late?d+50:0),easing:'linear',fill:'backwards'}, bk=document.createElement('i'); bk.className='lt-bkf'; unback(el); el.appendChild(bk);
    w2=el.animate([{transform:'perspective(700px) rotateY(0deg)',easing:'ease-in'},{transform:'perspective(700px) rotateY(90deg)',offset:0.5},{transform:'perspective(700px) rotateY(-90deg)',offset:0.5,easing:'ease-out'},{transform:'perspective(700px) rotateY(0deg)'}],tm);
    w3=bk.animate([{opacity:1},{opacity:1,offset:0.5},{opacity:0,offset:0.5},{opacity:0}],tm); w3.onfinish=function(){ if(bk.parentNode)bk.parentNode.removeChild(bk); };
    ws.push(w2,w3); if(o.at){ w2.currentTime=o.at; w3.currentTime=o.at; }
  }
  var oz=el.style.zIndex; el.style.zIndex=String(400+(o.z||0));
  if(o.late)left+=270;
  setTimeout(function(){ if(el.style.zIndex>=400)el.style.zIndex=oz; },Math.max(0,left));
  return {fx:fx*z,fy:fy*z,o:o,t0:now()-(o.at||0),d:d+(o.delay||0),ws:ws};
}
// a back that lies over a turning card never outlives its turn
function unback(el){ var l=el.querySelectorAll('.lt-bkf'), i; for(i=0;i<l.length;i++)l[i].parentNode.removeChild(l[i]); }
function flying(p){   // its own clock, not the wall's: a slow phone's card is where it is
  var w=p.a&&p.a.ws[0]; if(!w||w.playState!=='running'&&w.playState!=='paused')return false;
  var t=w.currentTime; if(t==null)t=0; if(t>=p.a.d-12)return false; p.at=t; return true;
}
// a small buzz in the hand, on a phone that has one; the player's own switch keeps it off
function buzz(p){
  try{ if(reduced()||localStorage.getItem('lw_table_buzz')==='0'||!navigator.vibrate)return; if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return; navigator.vibrate(p); }catch(e){}
}
var heard=0, tones=0, toneAt=0;
function audible(){ return ac&&ac.state==='running'&&Date.now()-heard<700; }
// a card has come home: it gives a little, a gold ring opens round it, a note climbs with its rank
function homeFx(c,ms,held){
  var el=c.el, r=c.r, z=on.zoom||1; if(!el.animate)return;
  el.animate([{scale:'1'},{scale:'.95',offset:0.18,easing:'ease-in-out'},{scale:'1.06',offset:0.54,easing:'ease-in-out'},{scale:'1'}],{duration:270,delay:ms,easing:'ease-out'});
  var g=document.createElement('i'), i, a, f; g.className='lt-ring'; g.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px'; on.fl.appendChild(g);
  g.animate([{opacity:held?1:0,scale:held?'1':'.96'},{opacity:1,scale:'1.02',offset:0.18},{opacity:0,scale:'1.42'}],{duration:320,delay:ms,easing:'ease-out',fill:'both'}); gone(g,ms+430);
  var sc=el._s===1||el._s===2?'#e2503f':'#ffd76a'; for(i=0;i<11;i++){ a=i*0.571+0.4; f=document.createElement('i'); f.className='lt-fleck'; if(i%2)f.style.background=sc; f.style.left=(r.left+r.width/2+Math.cos(a)*r.width*0.42)+'px'; f.style.top=(r.top+r.height/2+Math.sin(a)*r.height*0.42)+'px'; on.fl.appendChild(f);
    f.animate([{opacity:0,translate:'0px 0px',rotate:'0deg'},{opacity:1,offset:0.15},{opacity:0,translate:(Math.cos(a)*(30+i%3*9))+'px '+(Math.sin(a)*(30+i%3*9)+8)+'px',rotate:'200deg'}],{duration:440,delay:ms+30,easing:'cubic-bezier(.1,.7,.4,1)',fill:'both'}); gone(f,ms+490); }
  setTimeout(function(){
    buzz(12); if(!audible())return; var n=el._r; if(n==null)n=tones++;
    var P=[0,2,4,7,9], q=392*Math.pow(2,(P[n%5]+12*Math.floor(n/5))/12), t=ac.currentTime+0.004; ring(t,q,0.42,0.075,'triangle'); ring(t,q*2,0.22,0.022); },ms+10);
}
function ghost(p,host){
  var g=p.el.isConnected?p.el.cloneNode(true):p.el, s=g.style;
  if(g.getAnimations)g.getAnimations().forEach(function(a){ a.cancel(); });
  g.removeAttribute('id'); g.removeAttribute('data-g'); g.removeAttribute('data-c'); g.removeAttribute('onclick'); g.onclick=null; g.classList.remove('gc-sel','gc-legal'); unback(g);
  s.position='fixed'; s.left=p.r.left+'px'; s.top=p.r.top+'px'; s.width=p.r.width+'px'; s.height=p.r.height+'px'; s.margin='0'; s.zIndex='auto'; s.maxWidth='none'; s.right='auto'; s.bottom='auto'; s.zoom='1';
  host.appendChild(g); return g;
}
function gone(g,ms){ setTimeout(function(){ var l=g.getAnimations?g.getAnimations():[], i; for(i=0;i<l.length;i++)if(l[i].playState==='running'){ gone(g,80); return; } if(g.parentNode)g.parentNode.removeChild(g); },ms); }
function pass(){
  var prev=mo.last, i, j, c, p;
  // a piece still flying in the same element: take it off its wings to measure it
  for(i=0;i<prev.length;i++){ p=prev[i]; p.fly=flying(p); if(p.fly&&p.el.isConnected)p.ct=p.a.ws.map(function(w){ var t=w.currentTime; w.cancel(); return t; }); }
  var cur=itemsNow(), dk=deckNow(), cards=reg.kind!=='board';
  if(cards)shadows();
  if(mo.still||reduced()||(!prev.length&&!dk)){ mo.still=0; mo.last=cur; if(dk){mo.deck=dk.r;mo.count=dk.n;} if(reg.after)reg.after(cur); return; }
  var by={}, n=cur.length;
  for(i=0;i<prev.length;i++){ p=prev[i]; p.u=0; (by[p.t]=by[p.t]||[]).push(p); }
  for(i=0;i<n;i++){ c=cur[i]; var g=by[c.t]||[]; for(j=0;j<g.length;j++)if(!g[j].u&&near(g[j].r,c.r,3)){ g[j].u=1; c.p=g[j]; break; } }
  for(i=0;i<n;i++){ c=cur[i]; if(c.p)continue; var gg=by[c.t]||[], best=null, bd=1e9; for(j=0;j<gg.length;j++){ p=gg[j]; if(p.u)continue; var dd=Math.abs(p.r.left-c.r.left)+Math.abs(p.r.top-c.r.top); if(dd<bd){ bd=dd; best=p; } } if(best){ best.u=2; c.p=best; } }
  var drk=dk?dk.r:mo.deck, back=dk&&mo.count!=null&&dk.n!=null&&dk.n>mo.count&&dk.n-mo.count<4, stag=0, dealt=0, movers=[], landed=[], turned=[];
  for(i=0;i<n;i++){
    c=cur[i]; p=c.p;
    if(p){
      var dx=p.r.left-c.r.left, dy=p.r.top-c.r.top;
      if(Math.abs(dx)+Math.abs(dy)<4){
        if(p.fly&&p.el===c.el){ p.a.ws.forEach(function(w,n){ if(p.ct[n]==null)return; w.play(); w.currentTime=p.ct[n]; }); c.a=p.a; }
        else if(p.fly){ var o2={}; for(var q in p.a.o)o2[q]=p.a.o[q]; o2.at=p.at; c.a=travel(c,p.a.fx,p.a.fy,o2); movers.push(c); }
        else if(c.up&&!p.up){ c.a=travel(c,0,0,{flip:1,turn:1,d:240,delay:70}); turned.push(80+turned.length*45); }
        else if(reg.changed)reg.changed(c,p);
      }else{
        if(p.fly){ var e=Math.pow(1-p.at/p.a.d,3); dx+=p.a.fx*e; dy+=p.a.fy*e; }
        var dist=Math.sqrt(dx*dx+dy*dy);
        var held=p.held&&cards, mid=p.fly&&p.a.o.flip&&!p.a.o.late&&p.at<(p.a.d-(p.a.o.delay||0))*0.5+(p.a.o.delay||0), flp=cards&&(c.up!==p.up||(c.up&&(mid||p.fly&&p.a.o.late)))?1:0, D=held?270:Math.min(360,SPD+dist*0.16), wait=Math.min(130,stag*(reg.stag!=null?reg.stag:held?18:cards?25:14));
        if(p.fly&&p.el===c.el)unback(c.el);
        c.a=travel(c,dx,dy,{d:D,flip:flp,held:held?1:0,tilt:p.tilt||0,lift:!held&&!flp&&dist>20&&(cards||reg.lift)?Math.min(22,8+dist*0.08):0,delay:wait,z:i%99}); stag++; movers.push(c);
        if(cards){ var at=wait+(held?150:D*0.84); landed.push(at); if(!back&&c.up&&/^f,/.test(c.el.getAttribute('data-g')||''))homeFx(c,at,held); }
      }
    }else if(cards){
      // was it lying under a card that has just moved away? then it was always there
      var hid=false; for(j=0;j<prev.length;j++)if(prev[j].u===2&&near(prev[j].r,c.r,12)){ hid=true; break; }
      if(hid||back)continue;
      if(drk&&(dk||c.el.hasAttribute('data-k'))){ c.a=travel(c,drk.left-c.r.left,drk.top-c.r.top,{d:270,spin:1,flip:c.up?1:0,late:c.up&&/^t/.test(c.el.getAttribute('data-g')||'')?1:0,delay:dealt*Math.min(42,1100/n),z:i%99}); dealt++; movers.push(c); }
      else if(!dk&&c.el.classList.contains('cd-lpt')){
        var ag=document.getElementById('fg-ag').getBoundingClientRect(), vx=c.r.left+c.r.width/2-(ag.left+ag.width/2), vy=c.r.top+c.r.height/2-(ag.top+ag.height*0.46);
        if(Math.abs(vx)>Math.abs(vy)){ vx=vx>0?150:-150; vy=0; }else{ vy=vy>0?150:-150; vx=0; }
        c.a=travel(c,vx,vy,{d:280,z:i%99}); movers.push(c);
      }
    }else{ if(reg.arrive){ c.a=reg.arrive(c,travel)||null; if(c.a)movers.push(c); } }
  }
  // what left the table
  var left=[], gather=0;
  for(i=0;i<prev.length;i++)if(!prev[i].u)left.push(prev[i]);
  gather=cards&&left.length>=10&&!!dk;
  for(i=0;i<left.length;i++){
    p=left[i]; var under=null;
    for(j=0;j<movers.length;j++)if(near(movers[j].r,p.r,10)){ under=movers[j]; break; }
    if(under&&!(back)&&!reg.leave){ gone(ghost(p,on.un),under.a.d+20); continue; }
    if(gather||(back&&drk)){
      var gh=ghost(p,on.fl), tx=drk.left+drk.width/2-(p.r.left+p.r.width/2), ty=drk.top+drk.height/2-(p.r.top+p.r.height/2);
      gh.animate([{translate:'0px 0px',scale:'1',opacity:1},{opacity:1,offset:0.85},{translate:tx+'px '+ty+'px',scale:String((drk.width/p.r.width).toFixed(2)),opacity:0}],{duration:300,delay:gather?(i%7)*18:0,easing:'cubic-bezier(.5,0,.7,.4)',fill:'both'}); gone(gh,430); continue;
    }
    if(reg.leave){ reg.leave(p,ghost,gone,on); continue; }
    if(left.length>16)continue;
    var g2=ghost(p,on.fl); g2.animate([{opacity:1,scale:'1',translate:'0px 0px'},{opacity:1,scale:'1.07',translate:'0px -7px',offset:0.35},{opacity:0,scale:'.86',translate:'0px -26px'}],{duration:340,delay:i*30,easing:'ease-out',fill:'both'}); gone(g2,400+i*30);
  }
  if(dealt)sfx('deal');
  if(landed.length||turned.length)setTimeout(function(){   // each card is heard as it lands, if the table is to be heard
    if(!audible())return; var t=ac.currentTime+0.004, i; for(i=0;i<Math.min(5,landed.length);i++)snap(t+landed[i]/1000,0.72-i*0.1);
    for(i=0;i<Math.min(3,turned.length);i++){ hiss(t+turned[i]/1000,0.08,1500,3900,1.1,0.15); snap(t+turned[i]/1000+0.24,0.42); } },0);
  mo.last=cur; if(dk){ mo.deck=dk.r; mo.count=dk.n; }
  if(reg.after)reg.after(cur);
}

// ═══ THE SOUND: card, wood, stone, dice. Short noises and struck modes, made here. ═══
var ac=null, nb=null, lastDeal=0;
function actx(){
  if(ac)return ac; try{ ac=new (global.AudioContext||global.webkitAudioContext)(); }catch(e){ return null; }
  nb=ac.createBuffer(1,ac.sampleRate*0.5,ac.sampleRate); var d=nb.getChannelData(0); for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1; return ac;
}
function hiss(t,dur,f0,f1,q,g,type){
  var s=ac.createBufferSource(); s.buffer=nb; var b=ac.createBiquadFilter(); b.type=type||'bandpass'; b.Q.value=q; b.frequency.setValueAtTime(f0,t); b.frequency.exponentialRampToValueAtTime(f1,t+dur);
  var v=ac.createGain(); v.gain.setValueAtTime(0.0001,t); v.gain.linearRampToValueAtTime(g,t+Math.min(0.012,dur*0.25)); v.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  s.connect(b); b.connect(v); v.connect(ac.destination); s.start(t,Math.random()*0.3); s.stop(t+dur+0.02);
}
function ring(t,f,dur,g,type){
  var o=ac.createOscillator(), v=ac.createGain(); o.type=type||'sine'; o.frequency.setValueAtTime(f,t); v.gain.setValueAtTime(g,t); v.gain.exponentialRampToValueAtTime(0.0001,t+dur); o.connect(v); v.connect(ac.destination); o.start(t); o.stop(t+dur+0.02);
}
function knock(t,k,g){
  var j=0.94+Math.random()*0.12;
  if(k==='stone'){ ring(t,1750*j,0.05,0.10*g); ring(t,3150*j,0.028,0.07*g); ring(t,620*j,0.05,0.10*g); hiss(t,0.012,5200,3000,0.7,0.30*g); }
  else if(k==='disc'){ ring(t,320*j,0.07,0.16*g); ring(t,860*j,0.045,0.09*g); hiss(t,0.016,3600,1800,0.7,0.26*g); }
  else{ ring(t,196*j,0.10,0.22*g); ring(t,455*j,0.06,0.13*g); ring(t,1080*j,0.03,0.06*g); hiss(t,0.014,2600,1100,0.8,0.30*g); }
}
function snap(t,g){ hiss(t,0.024,4200,1900,0.8,0.34*g); ring(t,175,0.05,0.10*g); }
function sfx(name){
  if(!on)return false; var a=actx(); if(!a)return true; if(a.state==='suspended')a.resume();
  heard=Date.now(); var t=a.currentTime+0.005, v=reg.sound||'card', i, land=(reg.land==null?0.2:reg.land);
  if(name==='win'){ [392,493.9,587.3,784,987.8].forEach(function(f,n){ ring(t+n*0.085,f,0.9,0.10,'triangle'); ring(t+n*0.085,f*2,0.5,0.03); }); return true; }
  if(name==='lose'){ ring(t,293.7,0.5,0.09,'triangle'); ring(t+0.16,220,0.7,0.09,'triangle'); return true; }
  if(name==='match'||name==='hash'){ ring(t,880,0.35,0.07,'triangle'); ring(t+0.07,1174.7,0.45,0.06,'triangle'); return true; }
  if(name==='buzz'){ ring(t,130,0.16,0.16); ring(t+0.02,98,0.18,0.12); return true; }
  if(name==='dice'){ for(i=0;i<7;i++)knock(t+i*0.055+Math.random()*0.03,'disc',0.75-i*0.06); return true; }
  if(name==='deal'){ if(t-lastDeal<0.06)return true; lastDeal=t; hiss(t,0.06,2300,3800,1.1,0.16); snap(t+0.13,0.32); return true; }
  if(v==='card'){
    if(name==='click'){ hiss(t,0.03,3000,4200,1,0.14); return true; }
    if(name==='flip'){ hiss(t,0.07,1800,4200,1.1,0.18); return true; }
    hiss(t,0.09,1700,3200,1.1,0.13); if(reduced())snap(t+0.05,0.75); return true;
  }
  if(name==='click'){ knock(t,v,0.32); return true; }
  if(name==='flip'){ knock(t+land,v,0.7); return true; }
  if(name==='dig'){ knock(t+land,v,1); knock(t+land+0.07,v,0.5); return true; }
  knock(t+land,v,0.9); return true;
}

// ═══ THE WIN: the whole deck leaves the table by itself; on a board, gold leaf falls. ═══
var winUntil=0;
function win(){
  if(!on)return false; if(reduced())return true;
  var old=document.getElementById('lt-win'); if(old)old.parentNode.removeChild(old);
  var cv=document.createElement('canvas'), W=global.innerWidth, H=global.innerHeight, q=Math.min(2,global.devicePixelRatio||1), x; cv.id='lt-win'; cv.width=W*q; cv.height=H*q; cv.style.width=W+'px'; cv.style.height=H+'px'; document.body.appendChild(cv); x=cv.getContext('2d');
  var cards=reg.kind!=='board'&&!reg.leafWin, im=cards?faces.s:null, bits=[], i, t0=now(), last=t0, T=cards?3500:2300, LEAD=cards?420:0, thuds=0;
  winUntil=Date.now()+T-250; document.documentElement.classList.add('lt-won'); setTimeout(function(){ document.documentElement.classList.remove('lt-won'); },T+300);
  if(cards&&im&&im.width){
    var f=document.querySelectorAll('#fg-ag .gc-fnd,#fg-ag [data-g^="f,"]'), rs=[], side=W>H&&H<=520; for(i=0;i<f.length;i++){ var r=f[i].getBoundingClientRect(); if(r.width){ rs.push({left:r.left,top:r.top,width:r.width,height:r.height,s:f[i]._s}); } }
    var cw=(rs.length?rs[0].width:58)*1.1, ch=cw*1.4;
    var KG=rs.length>=4; document.documentElement.classList.toggle('lt-kings',KG);
    for(i=0;i<(KG?48:52);i++){ var pl=KG?(i/12)|0:i%4, o=rs.length?rs[pl%rs.length]:{left:W/2-cw/2+(pl-1.5)*cw,top:H*0.3}, dir=i%2?1:-1, st=(i>>1)%6; bits.push({t:LEAD+i*45,p:pl,x:o.left+cw*0.45,y:o.top+ch*0.45,vx:(side?-(70+((i*5+pl*7)%12)*W*0.075)*(i%12===11?-0.3:1):dir*(50+st*W*0.13))*(0.8+((i*37)%41)/100),vy:(side?-190-((i*7+pl*5)%12)*34:-250-(5-st)*52)*(0.8+((i*53)%43)/100),a:0,va:dir*(0.5+((i*29)%23)/10),s:o.s==null?pl:o.s,r:KG?11-(i%12):12-(i>>2),w:0,wv:0}); }
    var rd=document.createElement('canvas'), rx=rd.getContext('2d'), aw=Math.ceil(cw*q), ah=Math.ceil(ch*q), rr0=aw*0.075, ri, rj; rd.width=aw*13; rd.height=ah*4;   // the deck once, at flying size, with its corners rounded
    rx.beginPath(); for(ri=0;ri<13;ri++)for(rj=0;rj<4;rj++){ var ax=ri*aw, ay=rj*ah; rx.moveTo(ax+rr0,ay); rx.arcTo(ax+aw,ay,ax+aw,ay+ah,rr0); rx.arcTo(ax+aw,ay+ah,ax,ay+ah,rr0); rx.arcTo(ax,ay+ah,ax,ay,rr0); rx.arcTo(ax,ay,ax+aw,ay,rr0); rx.closePath(); } rx.clip(); rx.drawImage(im,0,0,rd.width,rd.height);
    var rain=[], cg=['#f3cf74','#ffe9ad','#e7b04c','#c9503f','#fff6dc']; for(i=0;i<44;i++)rain.push({t:LEAD+500+Math.random()*2400,x:Math.random()*W,y:-24,vx:(Math.random()-0.5)*50,vy:150+Math.random()*170,a:Math.random()*6,va:(Math.random()-0.5)*6,c:cg[i%5],z:5+Math.random()*7,w:Math.random()*6,wv:4+Math.random()*7});
    var sh=document.createElement('canvas'), sx=sh.getContext('2d'); sh.width=Math.ceil(cw+36); sh.height=Math.ceil(ch+36); sx.shadowColor='rgba(0,0,0,.55)'; sx.shadowBlur=13; sx.shadowOffsetX=sh.width*2; sx.fillStyle='#000'; sx.fillRect(18-sh.width*2,18,cw,ch);   // one soft shadow, drawn once
  }else{
    cards=false; var col=['#f3cf74','#e7b04c','#fff1c4','#c9503f','#4e9a62'];
    for(i=0;i<90;i++)bits.push({t:Math.random()*500,x:Math.random()*W,y:-20-Math.random()*60,vx:(Math.random()-0.5)*60,vy:120+Math.random()*190,a:Math.random()*6,va:(Math.random()-0.5)*6,c:col[i%5],z:5+Math.random()*7,w:Math.random()*6,wv:4+Math.random()*7});
  }
  function leaf(b){
    x.setTransform(q*Math.cos(b.a),q*Math.sin(b.a),-q*Math.sin(b.a)*Math.cos(b.w),q*Math.cos(b.a)*Math.cos(b.w),q*b.x,q*b.y);
    x.fillStyle=b.c; x.beginPath(); x.moveTo(-b.z,0); x.quadraticCurveTo(0,-b.z*0.8,b.z,0); x.quadraticCurveTo(0,b.z*0.8,-b.z,0); x.fill();
  }
  buzz([20,60,20,60,40]);
  (function frame(){
    var t=now(), gap=Math.min(0.4,(t-last)/1000), e=t-t0, k; last=t;
    if(e>(cards?T+2600:T)||!cv.parentNode){ if(cv.parentNode)cv.parentNode.removeChild(cv); return; }
    x.setTransform(q,0,0,q,0,0); x.clearRect(0,0,W,H); var END=cards?T+2600:T; x.globalAlpha=e>END-400?Math.max(0,(END-e)/400):1;
    var gl=x.createRadialGradient(W/2,H*0.36,10,W/2,H*0.36,Math.max(W,H)*0.6), ga=Math.min(1,e/300)*0.42*(cards&&e>T-500?Math.max(0,(T-e)/500):1); gl.addColorStop(0,'rgba(255,214,120,'+ga+')'); gl.addColorStop(1,'rgba(255,190,80,0)'); x.fillStyle=gl; x.fillRect(0,0,W,H);
    if(cards){ x.save(); if(e>T){ x.beginPath(); x.rect(0,0,side?W*0.395:W,side?H:H*0.36); x.clip(); }   // over the sheet the leaves keep to the cup's own stage
    for(k=0;k<rain.length;k++){ var l=rain[k]; if(e<l.t||l.y>H+30)continue; var ds=Math.min(0.05,gap); l.x+=l.vx*ds+Math.sin(l.w)*0.7; l.y+=l.vy*ds; l.a+=l.va*ds; l.w+=l.wv*ds; leaf(l); } x.restore(); }
    x.setTransform(q,0,0,q,0,0);
    if(cards)x.globalAlpha=Math.max(0,Math.min(1,(T-20-e)/90));   // the last of the deck is off the table before the cup stands on it
    for(var n=0;n<bits.length;n++){
      var b=bits[n]; if(e<b.t||(cards&&b.y>H+ch*1.2))continue;
      for(k=Math.min(gap,(e-b.t)/1000);k>0;k-=0.016){ var dt=Math.min(0.016,k);   // small steps, so a slow phone sees the same flight
        b.x+=b.vx*dt; b.y+=b.vy*dt; b.a+=b.va*dt; b.w+=b.wv*dt;
        if(cards){ b.vy+=(e>T-800?5600:1500)*dt; if(b.y>H-ch*0.45&&b.vy>0&&e<T-800){ b.y=H-ch*0.45; b.vy*=-0.72; b.va*=0.6; if(thuds++<8&&audible())knock(ac.currentTime,'wood',0.16); } }
      }
      if(cards){
        x.setTransform(q*Math.cos(b.a),q*Math.sin(b.a),-q*Math.sin(b.a),q*Math.cos(b.a),q*b.x,q*b.y);
        x.drawImage(sh,-cw/2-13,-ch/2-10);
        x.drawImage(rd,b.r*aw,b.s*ah,aw,ah,-cw/2,-ch/2,cw,ch);
      }else{
        b.x+=Math.sin(b.w)*0.7; leaf(b);
      }
    }
    x.globalAlpha=1; if(cards&&KG&&e>300&&e<T+540)for(k=0;k<4;k++){   // the kings lie on their piles, then fly up one after another into the fan
      var ki=k, R=rs.filter(function(q){ return q.s===ki; })[0]||rs[k], u=Math.max(0,Math.min(1,(e-(T-330)-k*55)/460)), v=u*u*(3-2*u), wide=W>H&&H<=520, dn=wide?0:H>=800?H*0.02:0, cu=wide?Math.min(H*0.6,262):Math.min(H*(H>=800?0.31:0.33),300), FA=[-48,-17,17,48][k]*Math.PI/180, an=FA*v, fw=cu*0.46, fh=cu*0.644, cx=wide?W*0.2:W/2, cy=cu*(wide?0.14:0.07)+dn+fh*1.22, rr=fh*0.72, X=cx+Math.sin(FA)*rr, Y=cy-Math.cos(FA)*rr, hf=u<=0?1:Math.abs(Math.cos(u*Math.PI)), tn=u>0.5, nw=R.width+(fw-R.width)*v, nh=R.height+(fh-R.height)*v, px=R.left+R.width/2, py=R.top+R.height/2;
      x.setTransform(q*Math.cos(an)*hf,q*Math.sin(an)*hf,-q*Math.sin(an),q*Math.cos(an),q*(px+(X-px)*v),q*(py+(Y-py)*v-Math.sin(u*Math.PI)*46));
      if(u>0)x.drawImage(sh,-nw/2-13,-nh/2-8,nw+36,nh+36); x.drawImage(im,(tn?[10,11,12,0][k]:12)*im.width/13,(tn?[3,1,0,2][k]:R.s==null?k:R.s)*im.height/4,im.width/13,im.height/4,-nw/2,-nh/2,nw,nh);   // each king turns over once on the way: knave, queen, king and ace land as the fan
    }
    requestAnimationFrame(frame);
  })();
  return true;
}

// the house deck's two sheets of faces: s = tall columns (rank and suit on one line), h = hands (suit under rank)
var faces={s:null,h:null};
function loadFaces(){
  if(faces.s)return; ['s','h'].forEach(function(k){ var i=new Image(); i.src=D+'deck-'+k+'.webp'; faces[k]=i; i.onerror=function(){ document.documentElement.classList.add('cd-noart'); if(on&&reg&&reg.redraw)try{reg.redraw();}catch(e){} }; });
}


function mount(){
  if(on||!reg)return;
  if(reg.kind!=='board')loadFaces();
  var root=document.documentElement;
  root.classList.add('cd-lamp');
  var st=document.createElement('style'); st.id='lt-css'; st.textContent=css(CLOTH[reg.cloth]||CLOTH.moss); document.head.appendChild(st);
  var tb=document.createElement('div'); tb.id='lt-table'; tb.setAttribute('aria-hidden','true');
  var board=reg.kind==='board';
  tb.innerHTML=(board?'':'<div class="lt-cl"><div class="lt-lp"></div></div>')+'<div class="lt-dk"></div>';
  var mk=null;
  if(!board){ mk=document.createElement('canvas'); mk.className='lt-mk'; tb.firstChild.appendChild(mk); }
  document.body.insertBefore(tb,document.body.firstChild);
  var un=document.createElement('div'); un.id='lt-under'; un.setAttribute('aria-hidden','true'); tb.parentNode.insertBefore(un,tb.nextSibling);
  var fl=document.createElement('div'); fl.id='lt-fly'; fl.setAttribute('aria-hidden','true'); document.body.appendChild(fl);
  on={tb:tb,un:un,fl:fl,st:st,mk:mk,pr:[],markKey:''};
  var hdr=document.querySelector('.shell-hdr');
  if(hdr){ var pl=document.createElement('div'); pl.id='lt-plate'; pl.setAttribute('aria-hidden','true'); hdr.appendChild(pl); on.plate=pl; on.hdr=hdr; }
  var rt=0;
  on.onRs=function(){ clearTimeout(rt); rt=setTimeout(function(){ mo.still=1; later(); },120); };
  global.addEventListener('resize',on.onRs);
  global.addEventListener('lw-lock-resize',on.onRs);
  var ag=document.getElementById('shell-mount')||document.getElementById('fg-ag');
  if(ag&&global.MutationObserver){ on.mo=new MutationObserver(later); on.mo.observe(ag,reg.watch||{childList:true,subtree:true}); }
  if(ag&&global.ResizeObserver){ on.ro=new ResizeObserver(later); on.ro.observe(ag); }
  if(rm)room(rm); later();
}
function unmount(){
  each3(['--cd-rm-back','--lt-cloth','--lt-wood','--lt-scu','--lt-scl','--lt-shu','--lt-shl','--cd-paper','--lt-lost']); document.documentElement.classList.remove('lt-sc');
  if(!on)return;
  if(pend){ cancelAnimationFrame(pend); pend=0; }
  global.removeEventListener('resize',on.onRs);
  global.removeEventListener('lw-lock-resize',on.onRs);
  if(on.mo)on.mo.disconnect(); if(on.ro)on.ro.disconnect();
  mo.last=[]; mo.deck=null;
  var ns=[on.tb,on.un,on.fl,on.st,on.shade,on.plate];
  for(var i=0;i<ns.length;i++)if(ns[i]&&ns[i].parentNode)ns[i].parentNode.removeChild(ns[i]);
  if(on.hdr)on.hdr.classList.remove('lt-plating');
  document.documentElement.classList.remove('cd-lamp');
  on=null;
}
function apply(want){
  var was=!!on;
  if(want)mount(); else unmount();
  if(was===!!on)return;
  for(var i=0;i<listeners.length;i++){ try{ listeners[i](!!on); }catch(e){} }
  if(reg&&typeof reg.redraw==='function'){ try{ reg.redraw(); }catch(e){} }
  later();
}

// The toast on the rail: a brass plate where the title was, gone in 1.5 s.
// It covers no control. Returns false when the table is off (the shell then
// shows its own toast).
var plT=0;
function each3(l){ for(var i=0;i<l.length;i++)document.documentElement.style.removeProperty(l[i]); }
// A game with rooms dresses the table: {cloth, wood, back, a, b}; null gives the house table back.
function room(o){
  rm=o||null; var root=document.documentElement.style, i, p;
  root[rm?'setProperty':'removeProperty']('--cd-rm-back',rm?"url('"+D+'back-'+rm.back+".webp')":undefined);
  root[rm?'setProperty':'removeProperty']('--lt-cloth',rm?rm.cloth:undefined);
  root[rm?'setProperty':'removeProperty']('--lt-wood',rm?"url('"+D+rm.wood+".webp')":undefined);
  var sc=rm&&rm.scene, set=function(k,v){ if(v)root.setProperty(k,v); else root.removeProperty(k); }, u=function(n){ return sc?"url('"+D+n+".webp')":''; };
  set('--lt-scu',u('scene-'+sc+'-up')); set('--lt-scl',u('scene-'+sc+'-land')); set('--lt-shu',u('shade-'+sc+'-up')); set('--lt-shl',u('shade-'+sc+'-land')); set('--cd-paper',rm&&rm.paper); set('--lt-lost',u('lost-'+sc));
  LAMP_X=rm&&rm.lamp?rm.lamp[0]:0.16; LAMP_Y=rm&&rm.lamp?rm.lamp[1]:-0.06; LEN=sc?1.5:1;
  if(!on)return;
  document.documentElement.classList.toggle('lt-sc',!!sc);
  if(sc&&!on.shade){ on.shade=document.createElement('div'); on.shade.id='lt-shade'; on.shade.setAttribute('aria-hidden','true'); document.body.appendChild(on.shade); }
  if(on.shade){ on.shade.className=sc?'s-'+sc:''; on.shade.style.display=sc?'':'none'; }
  for(i=0;i<2;i++){ p=on.pr[i]; if(!p){ if(!rm)continue; p=on.pr[i]=document.createElement('div'); p.className='lt-pr '+(i?'lt-pb':'lt-pa'); on.tb.appendChild(p); } p.style.backgroundImage=rm?"url('"+D+(i?rm.b:rm.a)+".webp')":'none'; if(!i)p.innerHTML=sc==='oak'?'<i class="lt-fire"></i>':''; p.style.scale=sc==='cherry'?'.74':''; p.style.transformOrigin=i?'100% 100%':'0 100%'; if(!rm)p.classList.remove('on'); }
  later();
}
// a thing on the table shows only while no card lies near it
function makeWay(){
  if(!on||!rm)return; var ag=document.getElementById('fg-ag'); if(!ag)return;
  var c=ag.querySelectorAll('.gc,[data-g]'), i, j, r, q, m;
  for(i=0;i<2;i++){ q=on.pr[i]; if(!q)continue; r=q.getBoundingClientRect(); if(!r.width)continue; m=r.width*.14;
    for(j=0;j<c.length;j++){ var k=c[j].getBoundingClientRect(); if(k.right>r.left+m&&k.left<r.right-m&&k.bottom>r.top+m&&k.top<r.bottom-m)break; }
    q.classList.toggle('on',j===c.length); }
}
// what a game pays flies into the counter, so nothing covers the game's name
function sun(){
  var w=document.querySelector('.shell-wallet'); if(!w)return;
  w.classList.remove('lt-sun'); void w.offsetWidth; w.classList.add('lt-sun'); setTimeout(function(){ w.classList.remove('lt-sun'); },560);
}
function toast(msg){
  if(!on||!on.plate||!on.hdr)return false;
  if(/^\s*\+\d+\s*\S{0,3}\s*$/.test(String(msg))){ sun(); return true; }
  var t=document.getElementById('shell-title'), hr=on.hdr.getBoundingClientRect(), pl=on.plate;
  var tr=t?t.getBoundingClientRect():null;
  // the free span of the rail is the title's own box (it is the one item in
  // the header that yields); the plate never leaves it, so it covers no control
  var cx=tr&&tr.width>30?tr.left+tr.width/2-hr.left:hr.width/2;
  var maxW=tr&&tr.width>30?Math.floor(tr.width):120, txtW=0;
  try{ if(t&&t.firstChild){ var rg=document.createRange(); rg.selectNodeContents(t); txtW=rg.getBoundingClientRect().width; } }catch(e){}
  // ...and is wide enough to hide the title's letters while the title fades
  pl.style.left=cx+'px'; pl.style.maxWidth=maxW+'px'; pl.style.minWidth=Math.min(maxW,Math.ceil(txtW)+20)+'px';
  pl.textContent=msg;
  pl.style.fontSize=String(msg).length>12?'12px':'14px';
  pl.style.whiteSpace=String(msg).length>12?'normal':'nowrap';
  on.hdr.classList.add('lt-plating'); pl.classList.add('show');
  clearTimeout(plT);
  plT=setTimeout(function(){ if(!on)return; pl.classList.remove('show'); on.hdr.classList.remove('lt-plating'); },1500);
  return true;
}

global.LW_TABLE={
  CLOTH:CLOTH,
  LAMP:{x:LAMP_X,y:LAMP_Y},
  pref:pref,
  isOn:function(){ return !!on; },
  // a game's one call. o = {id, cloth, name, redraw, rail, pan, cards}
  //   cards = a selector for a game's own card faces, so they take the lamp's shadows too
  //   pan = the game's own felt panel, if it paints one (it is cleared under the lamp)
  register:function(o){
    reg=o||{};
    if(reg.pan&&reg.pan.classList)reg.pan.classList.add('lt-pan');
    if(global._lwRegisterGameCleanup)global._lwRegisterGameCleanup(function(){ unmount(); reg=null; });
    if(pref()==='lamp'){ mount(); for(var i=0;i<listeners.length;i++){ try{ listeners[i](true); }catch(e){} } }
    return !!on;
  },
  // the Style sheet's choice, remembered per device; the address no longer wins once the player chooses
  set:function(v){
    v=v==='lamp'?'lamp':'plain';
    try{ localStorage.setItem(KEY,v); }catch(e){}
    try{ if(urlPref()&&global.history&&history.replaceState){ history.replaceState(null,'',location.pathname+location.search.replace(/([?&])table=(lamp|plain)(&|$)/,function(m,a,b,c){ return c?a:''; }).replace(/[?&]$/,'')+location.hash); } }catch(e){}
    apply(v==='lamp');
  },
  onChange:function(fn){ if(listeners.indexOf(fn)<0)listeners.push(fn); },
  relayout:later,
  room:room,
  toast:toast,
  kind:function(){ return reg&&reg.kind||'cards'; },
  sfx:sfx,
  win:win,
  winMs:function(){ return Math.max(0,winUntil-Date.now()); },
  still:function(){ mo.still=1; },
  // cards let go by a finger: the next pass sends them on from where the finger left them ({data-k: rect})
  buzz:buzz,
  from:function(map,tilt){ for(var i=0;i<mo.last.length;i++){ var m=mo.last[i], k=m.el.getAttribute&&m.el.getAttribute('data-k'); if(k&&map[k]){ m.r=map[k]; m.a=null; m.held=1; m.tilt=tilt||0; } } }
};
})(window);
