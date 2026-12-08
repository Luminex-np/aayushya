'use strict';
/* ================= Always You ================= */
var ac = $('alwaysCanvas'), actx = ac.getContext('2d'), AW=0, AH=0, aLayers=[], aShoot=makeShooter(), aRun=false, aStart=0, aPlayed=false, aTimers=[];
function renderFinal(){
  var q = $('finalQuote'); q.textContent = ''; var lines = String(S.cfg.finalText || DEFAULT_FINAL).split('\n'), gap = false;
  lines.forEach(function(line){ if(!line.trim()){ gap = true; return; } var s = el('span', gap ? 'gap' : null, line); gap = false; q.appendChild(s); });
  if(aPlayed || reduce) q.querySelectorAll('span').forEach(function(s){ s.classList.add('on'); });
}
function aLayout(){ var d = Math.min(window.devicePixelRatio||1,2); AW = ac.clientWidth; AH = ac.clientHeight; ac.width = Math.round(AW*d); ac.height = Math.round(AH*d); ac._d = d; aLayers = makeLayers(AW, AH, 9); aDraw(performance.now()); }
function aDraw(now){
  if(!ac._d) return; actx.setTransform(ac._d,0,0,ac._d,0,0); actx.clearRect(0,0,AW,AH);
  
  var r = Math.min(AW*.26, AH*.34, 150), k = aStart ? clamp((now - aStart)/7500, 0, 1) : (aPlayed ? 1 : 0), ke = ease(k);
  var y = AH*.54 + (1-ke)*AH*.14 + (reduce?0:Math.sin(now/3000)*4);
  var g = actx.createRadialGradient(AW/2, y, r*.9, AW/2, y, r*2.4); g.addColorStop(0,'rgba(255,246,228,'+(.12*ke+.03)+')'); g.addColorStop(1,'rgba(255,246,228,0)'); actx.fillStyle = g; actx.beginPath(); actx.arc(AW/2, y, r*2.4, 0, Math.PI*2); actx.fill();
  actx.save(); actx.scale(1/ac._d, 1/ac._d); paintMoon(actx, AW/2*ac._d, y*ac._d, r*ac._d, MV.T, 0, reduce ? MV.T.e : lerp(6, MV.T.e, ke)); actx.restore();
}
function aLoop(now){ if(!aRun) return; aDraw(now); requestAnimationFrame(aLoop); }
function playFinal(){
  aTimers.forEach(clearTimeout); aTimers = [];
  var spans = $('finalQuote').querySelectorAll('span'), names = $('finalNames'), line = $('alwaysLine');
  if(reduce){ spans.forEach(function(s){ s.classList.add('on'); }); names.classList.add('on'); line.classList.add('on'); aPlayed = true; aDraw(performance.now()); return; }
  spans.forEach(function(s){ s.classList.remove('on'); }); names.classList.remove('on'); line.classList.remove('on');
  aStart = performance.now(); var t = 700;
  spans.forEach(function(s){ aTimers.push(setTimeout(function(){ s.classList.add('on'); }, t)); t += s.classList.contains('gap') ? 1600 : 1100; });
  aTimers.push(setTimeout(function(){ names.classList.add('on'); }, t + 400));
  aTimers.push(setTimeout(function(){ line.classList.add('on'); aPlayed = true; }, t + 1400));
}
if('IntersectionObserver' in window){
  new IntersectionObserver(function(es){ var e = es[0];
    if(e.isIntersecting && e.intersectionRatio > .3 && !aPlayed && !aStart) playFinal();
    if(e.isIntersecting && !reduce && !aRun){ aRun = true; requestAnimationFrame(aLoop); }
    if(!e.isIntersecting){ aRun = false; aStart = 0; aPlayed = false; }
  }, {threshold:[0,.3,.6]}).observe($('always'));
} else playFinal();
