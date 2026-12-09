'use strict';
/* ================= Our Moments: a heart that turns ================= */
var hs = $('heartStage'), hMain = $('heartMain'), hItems = [], hThumbs = [], hOff = .5, hTarget = null, hActive = -1, hDrag = null, hVisible = false, hLast = 0, hHover = false;
function momentsList(){ var m = sorted(S.moments); if(m.length) return m; var out = []; for(var i=0;i<12;i++) out.push({id:'ph'+i, placeholder:true}); return out; }
function renderMoments(){
  hItems = momentsList(); hThumbs.forEach(function(t){ t.remove(); }); hThumbs = [];
  hItems.forEach(function(it, i){
    var b = el('button','pol'); b.type = 'button'; b.setAttribute('aria-label', 'Moment ' + (i+1) + (it.caption ? ': ' + it.caption : ''));
    var inner = el('div','in'); inner.appendChild(media(it.photo,false,it.caption) || placeholder()); b.appendChild(inner);
    b.style.setProperty('--rot', ((i*37)%9 - 4) + 'deg');
    b.addEventListener('click', function(){ if(hDrag && hDrag.moved) return; openViewer(i); });
    hs.appendChild(b); hThumbs.push(b);
  });
  hActive = -1; hOff = .5; hTarget = null; placeThumbs(); updateHeartMain(0);
}
(function(){ var d = ''; for(var i=0;i<=240;i++){ var p = heartAt(i/240); d += (i ? 'L' : 'M') + (.5 + p.x*.45).toFixed(4) + ',' + (.54 + p.y*.45).toFixed(4); } d += 'Z';
  $('heartString').querySelectorAll('path').forEach(function(p){ p.setAttribute('d', d); p.setAttribute('pathLength', '1'); }); })();
var floatT = 0;
function floatHeart(){ if(reduce) return; var f = document.createElementNS('http://www.w3.org/2000/svg','svg'); f.setAttribute('viewBox','0 0 24 24'); f.setAttribute('class','fh'); f.innerHTML = '<use href="#i-heart"/>';
  f.style.left = (44 + Math.random()*12) + '%'; f.style.top = (50 + Math.random()*8) + '%'; f.style.setProperty('--dx', ((Math.random()*80 - 40)|0) + 'px'); f.style.setProperty('--rt', ((Math.random()*40 - 20)|0) + 'deg');
  var s = .7 + Math.random()*.8; f.style.width = f.style.height = (12*s) + 'px'; $('floaters').appendChild(f); setTimeout(function(){ f.remove(); }, 4300); }
function idxFrom(off){ var n = hItems.length, raw = (.5 - off)*n; return ((Math.round(raw)%n)+n)%n; }
function goTo(i){ var a = .5 - i/hItems.length; hTarget = a + Math.round(hOff - a); }
function placeThumbs(){
  var Wd = hs.clientWidth, n = hItems.length, sc = Wd*.45, tw = Wd*.14;
  for(var i=0;i<n;i++){
    var u = i/n + hOff, p = heartAt(u), dist = Math.abs(((u - .5)%1 + 1.5)%1 - .5)*n, sz = 1 + .3*Math.max(0, 1 - dist/1.2), op = clamp(1 - Math.max(0, dist - 3)*.06, .55, 1);
    var rot = hThumbs[i].style.getPropertyValue('--rot') || '0deg';
    hThumbs[i].style.transform = 'translate3d('+(Wd/2 + p.x*sc - tw/2)+'px,'+(Wd/2 + p.y*sc - tw/2 + Wd*.04)+'px,0) rotate('+rot+') scale('+sz.toFixed(3)+')';
    hThumbs[i].style.opacity = op; hThumbs[i].style.zIndex = dist < .6 ? 3 : 2; }
}
function updateHeartMain(i){
  if(i === hActive) return; hActive = i; var it = hItems[i];
  hThumbs.forEach(function(t,k){ t.classList.toggle('active', k===i); });
  hMain.textContent = ''; hMain.appendChild(media(it && it.photo,false,it && it.caption) || placeholder());
  $('heartCap').textContent = (it && it.caption) || ''; $('heartDate').textContent = (it && it.date) || '';
}
function heartLoop(now){
  if(!hVisible) return;
  var dt = Math.min(.05, (now - (hLast||now))/1000); hLast = now;
  if(hTarget !== null){ hOff = reduce ? hTarget : smooth(hOff, hTarget, dt, 5); if(Math.abs(hOff - hTarget) < .0005){ hOff = hTarget; hTarget = null; } }
  else if(!hDrag && !hHover && !reduce){ hOff -= dt*.012; }
  placeThumbs(); updateHeartMain(idxFrom(hOff));
  if(now - floatT > 1300){ floatT = now; floatHeart(); }
  requestAnimationFrame(heartLoop);
}
hs.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse') hHover = true; });
hs.addEventListener('pointerleave', function(){ hHover = false; });
hs.addEventListener('pointerdown', function(e){ hDrag = {x:e.clientX, off:hOff, moved:false}; hTarget = null; });
hs.addEventListener('pointermove', function(e){ if(!hDrag) return; var dx = e.clientX - hDrag.x; if(Math.abs(dx) > 6){ hDrag.moved = true; try{ hs.setPointerCapture(e.pointerId); }catch(err){} } if(hDrag.moved) hOff = hDrag.off - dx/hs.clientWidth*.35; });
function endDrag(){ if(!hDrag) return; var moved = hDrag.moved; if(moved) goTo(idxFrom(hOff)); setTimeout(function(){ hDrag = null; }, moved ? 40 : 0); }
hs.addEventListener('pointerup', endDrag); hs.addEventListener('pointercancel', endDrag);
hs.addEventListener('keydown', function(e){ var n = hItems.length; if(e.key==='ArrowRight'){ goTo((idxFrom(hOff)+1)%n); e.preventDefault(); } if(e.key==='ArrowLeft'){ goTo((idxFrom(hOff)-1+n)%n); e.preventDefault(); } if(e.key==='Enter' && e.target === hs) openViewer(hActive); });
hMain.addEventListener('click', function(){ if(hDrag && hDrag.moved) return; openViewer(hActive); });
if('IntersectionObserver' in window){ new IntersectionObserver(function(es){ var v = es[0].isIntersecting; if(v && !hVisible){ hVisible = true; hLast = 0; requestAnimationFrame(heartLoop); } hVisible = v; }).observe(hs); }
var vIdx = 0, viewer = $('viewer');
function showViewer(i){ var n = hItems.length; vIdx = ((i % n) + n) % n; var it = hItems[vIdx], st = $('vStage'); st.textContent = ''; var pic = media(it.photo, false, it.caption) || placeholder(); if(it.photo) makeZoomable(pic, asPhotoItems(hItems), vIdx, it.caption); st.appendChild(pic); $('vCap').textContent = it.caption || ''; $('vDate').textContent = it.date || ''; $('vCount').textContent = (vIdx+1) + ' / ' + n; goTo(vIdx); }
function openViewer(i){ lastFocus = document.activeElement; showViewer(i); viewer.classList.add('open'); setTimeout(function(){ $('vClose').focus(); }, 50); }
function closeViewer(){ viewer.classList.remove('open'); if(lastFocus && lastFocus.focus) lastFocus.focus(); }
$('vClose').addEventListener('click', closeViewer);
$('vNext').addEventListener('click', function(){ showViewer(vIdx+1); }); $('vPrev').addEventListener('click', function(){ showViewer(vIdx-1); });
swipeHandler($('vStage'), function(){ showViewer(vIdx+1); }, function(){ showViewer(vIdx-1); });
