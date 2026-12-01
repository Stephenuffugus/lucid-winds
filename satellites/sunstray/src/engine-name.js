/* SUNSTRAY: the engine's one global name in a page. The engine (engine/src/*.js) defines window.SUNSTRAY; the art kit
   (art/sunart.js) and the game both reach it as window.SunEngine, set here and nowhere else. Load after the engine, before art/. */
(function (W) { 'use strict'; if (!W.SUNSTRAY) throw new Error('engine not loaded'); W.SunEngine = W.SUNSTRAY; })(window);
