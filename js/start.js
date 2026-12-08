'use strict';
/* ================= Start ================= */
dustLayout(); if(!reduce) requestAnimationFrame(dustFrame);
layout(); aLayout();
if('scrollRestoration' in history) history.scrollRestoration = 'manual'; window.scrollTo(0,0);
renderAll(); onScroll();
ensureRunning();
tick();
setTimeout(function(){ tick(); setInterval(tick, 1000); }, 1000 - (Date.now()%1000));
setInterval(renderCelebrations, 60000);
connect();
if(location.hash === '#room'){ setDone(); setTimeout(function(){ openRoom(); }, 900); }
