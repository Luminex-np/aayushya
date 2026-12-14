'use strict';
/* ================= Gold dust ================= */
var dust = $('dust'), dctx = dust.getContext('2d'), DW=0, DH=0, DD=1, dustP=[], dustLast=0;
function dustLayout(){ DD = Math.min(window.devicePixelRatio||1,1.5); DW = window.innerWidth; DH = window.innerHeight; dust.width = Math.round(DW*DD); dust.height = Math.round(DH*DD);
  var n = Math.round(Math.min(70, DW*DH/16000)), rnd = rng(77); dustP = [];
  for(var i=0;i<n;i++) dustP.push({x:rnd()*DW, y:rnd()*DH, r:.6+Math.pow(rnd(),2)*1.8, v:5+rnd()*12, ph:rnd()*6, sw:6+rnd()*14, a:.18+rnd()*.4, st:rnd()<.16}); }
var dustSpr = null;
function dustSprite(){
  if(dustSpr) return dustSpr;
  dustSpr = document.createElement('canvas'); dustSpr.width = dustSpr.height = 32;
  var c = dustSpr.getContext('2d'), g = c.createRadialGradient(16,16,0,16,16,16);
  g.addColorStop(0,'rgba(201,170,104,1)'); g.addColorStop(1,'rgba(201,170,104,0)'); c.fillStyle = g; c.fillRect(0,0,32,32);
  return dustSpr;
}
function dustFrame(now){
  if(window.__bgPaused && window.__bgPaused()){ dustLast = 0; if(!document.hidden && !reduce) requestAnimationFrame(dustFrame); return; }
  /* slow drifting dust: 30 frames a second is plenty, and halves the work */
  if(dustLast && now - dustLast < 30){ if(!document.hidden && !reduce) requestAnimationFrame(dustFrame); return; }
  var dt = Math.min(.05, (now - (dustLast||now))/1000); dustLast = now;
  dctx.setTransform(DD,0,0,DD,0,0); dctx.clearRect(0,0,DW,DH);
  for(var i=0;i<dustP.length;i++){ var p = dustP[i]; p.y -= p.v*dt; if(p.y < -10){ p.y = DH + 10; p.x = Math.random()*DW; }
    var x = p.x + Math.sin(now/2400 + p.ph)*p.sw, a = p.a*(.6 + .4*Math.sin(now/900 + p.ph*2)), rr = p.r*3;
    dctx.globalAlpha = Math.max(0, Math.min(1, a)); dctx.drawImage(dustSprite(), x - rr, p.y - rr, rr*2, rr*2); dctx.globalAlpha = 1;
    if(p.st){ var tw = Math.max(0, Math.sin(now/1300 + p.ph*3)), fl = p.r*(3 + 6*tw); dctx.strokeStyle = 'rgba(201,170,104,'+(a*1.5*tw)+')'; dctx.lineWidth = .7; dctx.beginPath(); dctx.moveTo(x-fl,p.y); dctx.lineTo(x+fl,p.y); dctx.moveTo(x,p.y-fl); dctx.lineTo(x,p.y+fl); dctx.stroke(); } }
  if(!document.hidden && !reduce) requestAnimationFrame(dustFrame);
}
document.addEventListener('visibilitychange', function(){ if(!document.hidden && !reduce){ dustLast = 0; requestAnimationFrame(dustFrame); } });

/* ================= Reveal ================= */
var ro = ('IntersectionObserver' in window && !reduce) ? new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); ro.unobserve(e.target); } }); }, {rootMargin:'0px 0px -8% 0px'}) : null;
function observeReveals(root){ (root||document).querySelectorAll('.reveal:not(.in)').forEach(function(e){ if(ro) ro.observe(e); else e.classList.add('in'); }); }
observeReveals();
