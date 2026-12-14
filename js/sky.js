'use strict';
/* ================= Night sky: one fixed sky behind the whole page, so the stars carry through every transition ================= */
function makeLayers(w, h, seed){
  var rand = rng(seed), layers = [];
  [[5200,.25,.7,.012,.04],[3600,.35,1,.025,.09],[9000,.6,1.6,.05,.18]].forEach(function(c){ var n = Math.min(280, Math.round(w*h/c[0])), a = [];
    for(var i=0;i<n;i++) a.push({x:rand()*w, y:rand()*h, r:c[1] + Math.pow(rand(),2)*c[2], a:.15+rand()*.65, s:.3+rand()*1.3, p:rand()*6, warm: rand() < .3});
    layers.push({stars:a, speed:c[3], par:c[4]}); });
  return layers;
}
function drawLayers(ctx, layers, w, h, t, fade, scrollOff){
  for(var L=0;L<layers.length;L++){ var lay = layers[L], off = reduce ? 0 : (t*lay.speed/1000)*10, py = (scrollOff||0)*lay.par;
    for(var i=0;i<lay.stars.length;i++){ var s = lay.stars[i], tw = reduce ? 1 : (.55+.45*Math.sin(t/1000*s.s+s.p)), a = s.a*tw*fade, x = ((s.x + off) % w + w) % w, y = ((s.y - py) % h + h) % h, col = s.warm ? '255,228,196' : '238,240,252';
      if(s.r > 1.1){ var g = ctx.createRadialGradient(x,y,0,x,y,s.r*5); g.addColorStop(0,'rgba('+col+','+(a*.35)+')'); g.addColorStop(1,'rgba('+col+',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x,y,s.r*5,0,Math.PI*2); ctx.fill(); }
      ctx.fillStyle = 'rgba('+col+','+a+')'; ctx.beginPath(); ctx.arc(x, y, s.r, 0, Math.PI*2); ctx.fill();
      if(s.r > 1.45 && !reduce){ var fl = s.r*(4 + 5*tw*tw); ctx.strokeStyle = 'rgba('+col+','+(a*.5*tw)+')'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(x-fl,y); ctx.lineTo(x+fl,y); ctx.moveTo(x,y-fl); ctx.lineTo(x,y+fl); ctx.stroke(); } } }
}
function makeShooter(){ return {t0:0, next:2500, x:0, y:0, a:0}; }
function drawShooter(ctx, sh, w, h, t){
  if(reduce) return;
  if(!sh.t0 && t > sh.next){ sh.t0 = t; sh.x = Math.random()*w*.7; sh.y = Math.random()*h*.35; sh.a = Math.PI*(.12 + Math.random()*.16); }
  if(!sh.t0) return;
  var k = (t - sh.t0)/1000; if(k > 1){ sh.t0 = 0; sh.next = t + 4000 + Math.random()*7000; return; }
  var len = 150, hx = sh.x + Math.cos(sh.a)*k*440, hy = sh.y + Math.sin(sh.a)*k*440, al = Math.sin(Math.PI*k);
  var g = ctx.createLinearGradient(hx, hy, hx - Math.cos(sh.a)*len, hy - Math.sin(sh.a)*len); g.addColorStop(0,'rgba(255,246,226,'+(.85*al)+')'); g.addColorStop(1,'rgba(255,246,226,0)');
  ctx.strokeStyle = g; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(hx,hy); ctx.lineTo(hx - Math.cos(sh.a)*len, hy - Math.sin(sh.a)*len); ctx.stroke();
  ctx.fillStyle = 'rgba(255,250,236,'+al+')'; ctx.beginPath(); ctx.arc(hx,hy,1.4,0,Math.PI*2); ctx.fill();
}
function drawSpark(ctx, x, y, r, a){ ctx.fillStyle = 'rgba(255,232,190,'+a+')'; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }

/* ================= Opening: two moons drift together and become one ================= */
var sky = $('sky'), nightEl = $('night'), horizonEl = $('horizon'), cv = $('skyCanvas'), cx = cv.getContext('2d');
var opening = $('opening'), merged = $('merged'), nameEl = $('namefuse');
var mA = $('mA'), mB = $('mB'), mT = $('mT'), mL = $('mL'), flashEl = $('flash'), ringEl = $('ring');
var skipBtn = $('skipBtn'), replayBtn = $('replayBtn'), cue = $('scrollCue');
var W=0,H=0,VW=0,VH=0,DPR=1,L={},layers=[],motes=[],sparks=[],shooter=makeShooter(),shooter2=makeShooter(),state='idle',last=0,running=false,nightOp=1,timers=[];
var spin = 0, spinV = 0, spinTarget = 0, dragX = null;
var EASE_IN = 'cubic-bezier(.55,0,.9,.35)', EASE_OUT = 'cubic-bezier(.22,1,.36,1)';
function place(elm, x, y, size){ elm.style.setProperty('--s', size + 'px'); elm.style.left = (x - size/2) + 'px'; elm.style.top = (y - size/2) + 'px'; }
function renderMoonInto(wrap, size, view, sp){ var c = wrap.querySelector('.mimg'), d = Math.min(1024, Math.round(size*DPR)); if(c.width !== d){ c.width = c.height = d; } var g = c.getContext('2d'); g.clearRect(0,0,d,d); paintMoon(g, d/2, d/2, d/2, view, sp || 0); }
function renderMoons(){ renderMoonInto(mA, L.s0, MV.A); renderMoonInto(mB, L.s0, MV.B); renderMoonInto(mT, L.sT, MV.T, spin); renderMoonInto(mL, L.sT, MV.T); }
function layout(){
  DPR = Math.min(window.devicePixelRatio||1,1.5); W = sky.clientWidth; H = sky.clientHeight; VW = window.innerWidth; VH = window.innerHeight;
  cv.width = Math.round(VW*DPR); cv.height = Math.round(VH*DPR);
  var mobile = W < 720 || H > W*1.15; L.mobile = mobile;
  L.s0 = mobile ? Math.min(W*.32, 130) : Math.min(H*.22, W*.15);
  L.A0 = mobile ? {x:W*.5, y:H*.2} : {x:W*.24, y:H*.42};
  L.B0 = mobile ? {x:W*.5, y:H*.68} : {x:W*.76, y:H*.42};
  L.sT = mobile ? Math.min(W*.5, H*.27) : Math.min(H*.34, W*.26);
  L.C = {x:W*.5, y: mobile ? H*.27 : H*.31};
  place(mA, L.A0.x, L.A0.y, L.s0); place(mB, L.B0.x, L.B0.y, L.s0); place(mT, L.C.x, L.C.y, L.sT); place(mL, L.C.x, L.C.y, L.sT);
  place(flashEl, L.C.x, L.C.y, L.sT*1.1); place(ringEl, L.C.x, L.C.y, L.sT*.9);
  opening.style.setProperty('--otop', (mobile ? (L.A0.y + L.B0.y)/2 : H*.42) + 'px');
  var top = (L.C.y + L.sT/2 + 26) + 'px'; merged.style.setProperty('--mtop', top); $('mergedLoop').style.setProperty('--mtop', top);
  layers = makeLayers(VW, VH, 11);
  var rm = rng(5); motes = []; for(var i=0;i<Math.round(VW*VH/36000)+8;i++) motes.push({x:rm()*VW, y:rm()*VH, vx:(rm()-.5)*4, vy:-(3+rm()*6), r:.5+rm()*1, a:.1+rm()*.3});
  renderMoons(); drawSky(performance.now());
}
function fuseText(stage){ nameEl.classList.remove('stage0','stage1','stage2','stage3'); nameEl.classList.add('stage'+stage); }
function clearAnims(){ [mA,mB,mT,flashEl,ringEl].forEach(function(e){ if(e.getAnimations) e.getAnimations().forEach(function(a){ a.cancel(); }); }); }
function npStage(n){ var e = $('mNep'); if(n === 2){ var w1 = e.querySelector('.w1'), nb = e.querySelector('.np-b'); e.style.setProperty('--dx', (nb.getBoundingClientRect().left - w1.getBoundingClientRect().left) + 'px'); } e.classList.remove('s0','s1','s2'); e.classList.add('s' + n); }
function setDone(){
  timers.forEach(clearTimeout); timers = []; clearAnims();
  state = 'done'; sky.classList.add('going'); mA.style.opacity = 0; mB.style.opacity = 0; mT.style.opacity = 1; mT.style.filter = 'none'; mT.classList.add('live');
  merged.classList.add('final'); npStage(2); fuseText(2); nameEl.classList.add('on'); ['mNep','mTag','mQuote'].forEach(function(id){ $(id).classList.add('on'); });
  opening.classList.add('gone'); skipBtn.classList.remove('on'); replayBtn.classList.add('on'); cue.classList.add('on');
  document.documentElement.classList.remove('locked'); $('topnav').classList.add('on'); $('dock').classList.add('on');
  if(!ls('aayushya_dragged')){ $('dragHint').classList.add('on'); setTimeout(function(){ $('dragHint').classList.remove('on'); }, 6000); }
  curSec = ''; onScroll(); ensureRunning();
}
function at(ms, fn){ timers.push(setTimeout(function(){ if(state === 'merge') fn(); }, ms)); }
function startMerge(){
  if(state !== 'idle' || opening.classList.contains('wait')) return; sky.classList.remove('idle'); opening.classList.add('gone');
  if(reduce){ setDone(); return; }
  state = 'merge'; sparks = []; sky.classList.add('going');
  at(900, function(){ skipBtn.classList.add('on'); });
  at(700, function(){
    var k = (L.sT*.6)/L.s0;
    [[mA, L.A0], [mB, L.B0]].forEach(function(p){
      p[0].animate([{transform:'translate3d(0,0,0) scale(1)'},{transform:'translate3d('+(L.C.x-p[1].x)+'px,'+(L.C.y-p[1].y)+'px,0) scale('+k+')'}], {duration:2200, easing:EASE_IN, fill:'forwards'});
    });
  });
  at(2900, function(){
    [mA, mB].forEach(function(e){ e.animate([{opacity:1},{opacity:0}], {duration:500, easing:'ease-out', fill:'forwards'}); });
    flashEl.animate([{transform:'scale(.3)', opacity:0},{transform:'scale(1.7)', opacity:.85, offset:.35},{transform:'scale(2.2)', opacity:0}], {duration:1400, easing:'ease-out', fill:'forwards'});
    ringEl.animate([{transform:'scale(.25)', opacity:0},{transform:'scale(2)', opacity:.45, offset:.3},{transform:'scale(3.4)', opacity:0}], {duration:1800, easing:EASE_OUT, fill:'forwards'});
    mT.animate([{opacity:0, transform:'scale(1.3)', filter:'blur(16px)'},{opacity:1, transform:'scale(1)', filter:'blur(0px)'}], {duration:1900, easing:EASE_OUT, fill:'forwards'});
    for(var i=0;i<70;i++){ var a = Math.random()*Math.PI*2, sp = 40+Math.random()*140; sparks.push({x:L.C.x, y:L.C.y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, r:.5+Math.random()*1.1, life:0, max:1.6+Math.random()*1.4}); }
  });
  at(3700, function(){ fuseText(0); nameEl.classList.add('on'); requestAnimationFrame(function(){ requestAnimationFrame(function(){ fuseText(1); nameEl.classList.add('on'); }); }); });
  at(4000, function(){ $('mNep').classList.add('on'); requestAnimationFrame(function(){ requestAnimationFrame(function(){ npStage(1); }); }); });
  at(5100, function(){ fuseText(2); nameEl.classList.add('on'); });
  at(5500, function(){ npStage(2); });
  at(6000, function(){ nameEl.classList.add('stage3'); });
  at(6300, function(){ $('mTag').classList.add('on'); });
  at(7000, function(){ $('mQuote').classList.add('on'); });
  at(8200, setDone);
  ensureRunning();
}
function replay(){
  timers.forEach(clearTimeout); timers = []; clearAnims(); window.scrollTo({top:0, behavior:'instant'});
  document.documentElement.classList.add('locked');
  mA.style.opacity = 1; mB.style.opacity = 1; mT.style.opacity = 0; mT.style.transform = ''; mT.classList.remove('live');
  merged.classList.remove('final'); merged.style.transform = ''; merged.style.opacity = ''; fuseText(0); npStage(0); sky.classList.add('idle'); nameEl.classList.remove('on','stage3'); ['mNep','mTag','mQuote'].forEach(function(id){ $(id).classList.remove('on'); }); sky.classList.remove('going');
  cue.classList.remove('on'); skipBtn.classList.remove('on'); replayBtn.classList.remove('on'); $('topnav').classList.remove('on'); $('dock').classList.remove('on');
  state = 'idle'; sparks = []; spin = 0; onScroll();
  setTimeout(startMerge, 350);
}
function starOff(){ var y = window.scrollY, lt = $('loop').offsetTop; return y > lt - VH*2 ? y - lt : y; }
function drawSky(now){
  var dt = Math.min(.05,(now-(last||now))/1000); last = now;
  cx.setTransform(DPR,0,0,DPR,0,0); cx.clearRect(0,0,VW,VH);
  drawLayers(cx, layers, VW, VH, now, 1, starOff()); drawShooter(cx, shooter, VW, VH, now); drawShooter(cx, shooter2, VW, VH, now + 6000);
  for(var i=0;i<motes.length;i++){ var m = motes[i]; if(!reduce){ m.x += m.vx*dt; m.y += m.vy*dt; if(m.y < -6){ m.y = VH+6; m.x = Math.random()*VW; } } drawSpark(cx, m.x, m.y, m.r, m.a); }
  var sy = window.scrollY;
  for(var j=sparks.length-1;j>=0;j--){ var s = sparks[j]; s.life += dt; if(s.life > s.max){ sparks.splice(j,1); continue; } var damp = Math.pow(.35,dt); s.vx *= damp; s.vy *= damp; s.x += s.vx*dt; s.y += s.vy*dt - 6*dt; drawSpark(cx, s.x, s.y - sy, s.r, .85*(1 - s.life/s.max)); }
  // the moon of our night sways slowly and can be turned by hand
  if(state === 'done' && sy < H){
    if(dragX === null){ spinV *= Math.pow(.05, dt); spinTarget = reduce ? 0 : Math.sin(now/7000)*.12; spin = smooth(spin + spinV*dt, spinTarget, dt, 1.2); }
    /* the moon is drawn with WebGL: only redraw it when it has actually turned */
    if(moonSpinDrawn === null || Math.abs(spin - moonSpinDrawn) > .0015){ moonSpinDrawn = spin; renderMoonInto(mT, L.sT, MV.T, spin); }
  }
}
var skyLastDraw = 0, moonSpinDrawn = null;
function skyFrame(now){
  /* the intro merge and dragging the moon stay at full speed; the idle sky drifts slowly, so 30 fps is enough */
  var smooth60 = state === 'merge' || dragX !== null;
  if((nightOp > .005 || state === 'merge') && !(window.__bgPaused && window.__bgPaused()) && (smooth60 || now - skyLastDraw >= 30)){ skyLastDraw = now; drawSky(now); } if(running) requestAnimationFrame(skyFrame); }
function ensureRunning(){
  var want = (nightOp > .005 || state === 'merge') && (!reduce || state === 'merge') && !document.hidden;
  if(want && !running){ running = true; last = 0; requestAnimationFrame(skyFrame); }
  if(!want && running){ running = false; }
}
document.addEventListener('visibilitychange', ensureRunning);
mT.addEventListener('pointerdown', function(e){ if(state !== 'done') return; dragX = e.clientX; spinV = 0; try{ mT.setPointerCapture(e.pointerId); }catch(err){} $('dragHint').classList.remove('on'); ls('aayushya_dragged', true); });
mT.addEventListener('pointermove', function(e){ if(dragX === null) return; var dx = e.clientX - dragX; dragX = e.clientX; var d = -dx/(L.sT/2)*1.2; spin += d; spinV = d*60; });
function endSpin(){ dragX = null; }
mT.addEventListener('pointerup', endSpin); mT.addEventListener('pointercancel', endSpin);
window.__moonReady = function(){ renderMoons(); if(typeof aDraw === 'function') aDraw(performance.now()); };
$('enterBtn').addEventListener('click', startMerge);
/* ----- sign-in on the landing (one profile, local server and Supabase) ----- */
var gateUser = 'aayush', gateInfo = {};
function openingReady(){ opening.classList.remove('wait'); try{ if(sessionStorage.getItem('aay_go')){ sessionStorage.removeItem('aay_go'); setTimeout(startMerge, 600); } }catch(e){} }
function showGate(m){
  gateInfo = m || {}; state = 'gate'; sky.classList.remove('idle','gate-open'); sky.classList.add('gated'); opening.classList.remove('wait'); opening.classList.add('gating');
  var setup = gateInfo.setup && (gateInfo.setup.aayush || gateInfo.setup === true), pw = $('gatePw');
  pw.placeholder = setup ? 'Choose a password' : 'Password'; pw.autocomplete = setup ? 'new-password' : 'current-password';
  $('gateErr').textContent = '';
}
function revealGate(){ if(state !== 'gate') return; sky.classList.add('gate-open'); setTimeout(function(){ $('gatePw').focus(); }, 80); }
$('gate').addEventListener('submit', function(e){
  e.preventDefault(); var pw = $('gatePw').value, go = $('gateGo');
  if(!pw){ $('gatePw').focus(); return; }
  go.disabled = true; $('gateErr').textContent = '';
  BACKEND.login(gateUser, pw).then(function(){ ls('aayushya_user', gateUser); try{ sessionStorage.setItem('aay_go', '1'); }catch(err){} location.reload(); })
    .catch(function(err){ go.disabled = false; $('gateErr').textContent = err.message || 'Could not sign in.'; var g = $('gate'); g.classList.remove('shake'); void g.offsetWidth; g.classList.add('shake'); $('gatePw').select(); });
});
sky.addEventListener('click', function(e){
  if(state === 'gate'){ revealGate(); return; }
  if(state === 'idle' && !e.target.closest('a,button:not(#enterBtn)')) startMerge();
});
document.addEventListener('keydown', function(e){ if(state === 'idle' && (e.key === 'Enter' || e.key === ' ') && !e.target.closest('input,textarea,select,button,a')){ e.preventDefault(); startMerge(); } });
skipBtn.addEventListener('click', setDone);
replayBtn.addEventListener('click', replay);
cue.addEventListener('click', function(){ $('time').scrollIntoView({behavior: reduce?'auto':'smooth'}); });
document.querySelectorAll('[data-go="top"]').forEach(function(b){ b.addEventListener('click', function(){ setMenu(false); window.scrollTo({top:0, behavior: reduce?'auto':'smooth'}); }); });

/* ================= Scroll: night fades to day and back, the nav follows along ================= */
var secIds = ['sky','time','moments','memories','chapters','bucket','travel','future','letters','surprises','always','loop'], curSec = '';
var NAV_SHORT = {memories:'Memories', chapters:'Chapters', bucket:'Bucket', travel:'Travel', future:'Future', surprises:'Surprises'};
function moveLiquid(liq, target, instant){
  if(!target || !target.offsetWidth){ liq.style.opacity = 0; liq._on = false; return; }
  var l = target.offsetLeft, w = target.offsetWidth;
  clearTimeout(liq._k);
  if(liq._on && !instant && !reduce){ var ol = parseFloat(liq.style.left)||l, ow = parseFloat(liq.style.width)||w, a = Math.min(ol, l), b = Math.max(ol+ow, l+w);
    liq.style.left = a+'px'; liq.style.width = (b-a)+'px'; liq._k = setTimeout(function(){ liq.style.left = l+'px'; liq.style.width = w+'px'; }, 190); }
  else { liq.style.transition = 'none'; liq.style.left = l+'px'; liq.style.width = w+'px'; void liq.offsetWidth; liq.style.transition = ''; }
  liq.style.opacity = 1; liq._on = true;
}
function updateNav(cur, instant){
  var tl = document.querySelector('#navLinks a[data-s="'+cur+'"]');
  document.querySelectorAll('#navLinks a').forEach(function(a){ a.classList.toggle('active', a === tl); if(a === tl) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current'); });
  moveLiquid($('navLiquid'), tl, instant);
  var box = $('navLinks'); if(tl && box.scrollWidth > box.clientWidth) box.scrollTo({left: tl.offsetLeft - (box.clientWidth - tl.offsetWidth)/2, behavior: reduce||instant ? 'auto' : 'smooth'});
  var key = (cur === 'sky' || cur === 'always' || cur === 'loop') ? 'top' : (['time','moments','letters'].indexOf(cur) > -1 ? cur : 'more');
  var di = document.querySelector('#dock [data-k="'+key+'"]');
  document.querySelectorAll('#dock [data-k]').forEach(function(a){ a.classList.toggle('active', a === di); });
  $('dockMoreLabel').textContent = key === 'more' ? (NAV_SHORT[cur] || 'More') : 'More';
  moveLiquid($('dockLiquid'), di, instant);
}
function onScroll(){
  var y = window.scrollY, vh = window.innerHeight, max = document.documentElement.scrollHeight - vh;
  if(state === 'done' && max > H && y >= max - 2){ window.scrollTo({top:0, behavior:'instant'}); return; }
  var p = clamp((y - vh*.25)/(vh*1.15), 0, 1), rev = $('duskEnd').getBoundingClientRect(), q = clamp((vh - rev.top)/(rev.height + vh*.35), 0, 1);
  nightOp = Math.max(1 - ease(p), ease(q)); nightEl.style.opacity = nightOp.toFixed(3);
  var mid = Math.max(Math.sin(Math.PI*p), Math.sin(Math.PI*q)); horizonEl.style.opacity = (mid*.85).toFixed(3); $('dawn').style.opacity = (mid*.92).toFixed(3);
  var dark = nightOp > .45; $('topnav').classList.toggle('ondark', dark); $('dock').classList.toggle('ondark', dark);
  var cur = 'sky'; secIds.forEach(function(id){ if($(id).getBoundingClientRect().top <= vh*.45) cur = id; });
  if(cur !== curSec){ var first = !curSec; curSec = cur; updateNav(cur, first); }
  if(state === 'done'){ var sp = clamp(y / H, 0, 1.4); mT.style.transform = 'translate3d(0,'+(-sp*H*.28)+'px,0) scale('+(1-Math.min(sp,1)*.35)+')'; merged.style.transform = 'translate3d(0,'+(-sp*90)+'px,0)'; merged.style.opacity = clamp(1 - sp*1.5, 0, 1); }
  ensureRunning();
}
var scrollQueued = false;
window.addEventListener('scroll', function(){ if(scrollQueued) return; scrollQueued = true; requestAnimationFrame(function(){ scrollQueued = false; onScroll(); }); }, {passive:true});
window.addEventListener('resize', function(){ layout(); aLayout(); placeThumbs(); dustLayout(); renderWishes(); gLayout(); gDraw(); updateNav(curSec, true); onScroll(); });
var menu = $('menu');
function setMenu(open){ menu.classList.toggle('open', open); }
$('dockMenu').addEventListener('click', function(){ setMenu(true); menu.querySelector('a').focus(); });
$('menuClose').addEventListener('click', function(){ setMenu(false); });
document.querySelectorAll('a[href^="#"]').forEach(function(a){ a.addEventListener('click', function(ev){
  var h = a.getAttribute('href'); ev.preventDefault(); setMenu(false);
  if(h === '#room'){ openRoom(); return; }
  var t = document.querySelector(h); if(t) t.scrollIntoView({behavior: reduce?'auto':'smooth'}); }); });
