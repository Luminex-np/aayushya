'use strict';
/* ================= Gold dust ================= */
var dust = $('dust'), dctx = dust.getContext('2d'), DW=0, DH=0, DD=1, dustP=[], dustLast=0;
function dustLayout(){ DD = Math.min(window.devicePixelRatio||1,2); DW = window.innerWidth; DH = window.innerHeight; dust.width = Math.round(DW*DD); dust.height = Math.round(DH*DD);
  var n = Math.round(Math.min(70, DW*DH/16000)), rnd = rng(77); dustP = [];
  for(var i=0;i<n;i++) dustP.push({x:rnd()*DW, y:rnd()*DH, r:.6+Math.pow(rnd(),2)*1.8, v:5+rnd()*12, ph:rnd()*6, sw:6+rnd()*14, a:.18+rnd()*.4, st:rnd()<.16}); }
function dustFrame(now){
  var dt = Math.min(.05, (now - (dustLast||now))/1000); dustLast = now;
  dctx.setTransform(DD,0,0,DD,0,0); dctx.clearRect(0,0,DW,DH);
  for(var i=0;i<dustP.length;i++){ var p = dustP[i]; p.y -= p.v*dt; if(p.y < -10){ p.y = DH + 10; p.x = Math.random()*DW; }
    var x = p.x + Math.sin(now/2400 + p.ph)*p.sw, a = p.a*(.6 + .4*Math.sin(now/900 + p.ph*2)), g = dctx.createRadialGradient(x,p.y,0,x,p.y,p.r*3);
    g.addColorStop(0,'rgba(201,170,104,'+a+')'); g.addColorStop(1,'rgba(201,170,104,0)'); dctx.fillStyle = g; dctx.beginPath(); dctx.arc(x,p.y,p.r*3,0,Math.PI*2); dctx.fill();
    if(p.st){ var tw = Math.max(0, Math.sin(now/1300 + p.ph*3)), fl = p.r*(3 + 6*tw); dctx.strokeStyle = 'rgba(201,170,104,'+(a*1.5*tw)+')'; dctx.lineWidth = .7; dctx.beginPath(); dctx.moveTo(x-fl,p.y); dctx.lineTo(x+fl,p.y); dctx.moveTo(x,p.y-fl); dctx.lineTo(x,p.y+fl); dctx.stroke(); } }
  if(!document.hidden && !reduce) requestAnimationFrame(dustFrame);
}
document.addEventListener('visibilitychange', function(){ if(!document.hidden && !reduce){ dustLast = 0; requestAnimationFrame(dustFrame); } });

/* ================= Reveal ================= */
var ro = ('IntersectionObserver' in window && !reduce) ? new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); ro.unobserve(e.target); } }); }, {rootMargin:'0px 0px -8% 0px'}) : null;
function observeReveals(root){ (root||document).querySelectorAll('.reveal:not(.in)').forEach(function(e){ if(ro) ro.observe(e); else e.classList.add('in'); }); }
observeReveals();
