'use strict';
/* ================= Little Surprises ================= */
// Us, being silly: a messy pile of random photos, throw the top one away for the next
var sillyPile = $('sillyPile'), sillyLast = -1, sillyBusy = false;
function sillyList(){ return sorted(S.silly).filter(function(s){ return s.photo; }); }
function pickSilly(){ var l = sillyList(); if(!l.length) return null; var i = 0; if(l.length > 1){ do { i = Math.floor(Math.random()*l.length); } while(i === sillyLast); } sillyLast = i; return l[i]; }
function sillyCard(it, list){
  var f = el('figure','spol'); f.style.setProperty('--r', (Math.random()*16-8).toFixed(1)+'deg'); f.style.setProperty('--x', ((Math.random()*18-9)|0)+'px'); f.style.setProperty('--y', ((Math.random()*12-6)|0)+'px');
  var inn = el('div','in'); inn.appendChild(media(it && it.photo, false, it && it.caption) || placeholder()); f.appendChild(inn); f.appendChild(el('figcaption', null, (it && it.caption) || ''));
  if(it && it.photo) makeZoomable(inn, asPhotoItems(list || [it]), list ? Math.max(0, list.indexOf(it)) : 0, it.caption);
  var sx = null;
  f.addEventListener('pointerdown', function(e){ if(this !== sillyPile.lastElementChild) return; sx = e.clientX; });
  f.addEventListener('pointerup', function(e){ if(sx === null) return; var dx = e.clientX - sx; sx = null; if(Math.abs(dx) > 60) tossSilly(dx < 0 ? -1 : 1); });
  f.addEventListener('pointercancel', function(){ sx = null; });
  return f;
}
function renderSilly(){ sillyPile.textContent = ''; var list = sillyList(); for(var k=0;k<3;k++) sillyPile.appendChild(sillyCard(pickSilly(), list)); }
function tossSilly(dir){
  var top = sillyPile.lastElementChild; if(sillyBusy || !top) return; sillyBusy = true;
  var list = sillyList(), done = function(){ top.remove(); sillyPile.insertBefore(sillyCard(pickSilly(), list), sillyPile.firstChild); sillyBusy = false; };
  if(reduce || !top.animate){ done(); return; }
  top.animate([{transform:getComputedStyle(top).transform, opacity:1},{transform:'translate('+(dir*120)+'%,-24%) rotate('+(dir*38)+'deg)', opacity:0}], {duration:620, easing:'cubic-bezier(.5,0,.75,0)', fill:'forwards'}).onfinish = done;
}
$('sillyBtn').addEventListener('click', function(){ tossSilly(Math.random() < .5 ? -1 : 1); });

// Love coupons: real tickets, a red stamp when one is used
var tkCur = null;
function stampEl(k){ var s = el('span','stamp'); s.appendChild(document.createTextNode('Used')); if(k.usedAt){ s.appendChild(el('br')); s.appendChild(document.createTextNode(fmtDay.format(new Date(k.usedAt + NPT)))); } return s; }
function ticketEl(k, i, tag){
  var b = el(tag || 'button', 'ticket' + (k.used ? ' used' : '')); if(!tag) b.type = 'button';
  b.innerHTML = '<span class="stub"><span>No. ' + pad(i+1) + '</span></span><span class="tbody"><span class="date-tag">Good for</span><span class="tt"></span><span class="tf">Valid forever</span></span>';
  b.querySelector('.tt').textContent = k.text || ''; if(k.used) b.appendChild(stampEl(k)); return b;
}
function renderCoupons(){
  var box = $('coupons'); box.textContent = '';
  sorted(S.coupons).forEach(function(k, i){ var b = ticketEl(k, i); b.style.setProperty('--r', ((i%2 ? 1 : -1)*(.8 + (i%3)*.5)).toFixed(1)+'deg'); b.setAttribute('aria-label', 'Coupon: ' + (k.text||'') + (k.used ? ', used' : ''));
    b.addEventListener('click', function(){ openTicket(k, i); }); box.appendChild(b); });
  if(CAN_WRITE){ var a = el('button','ticket add'); a.type = 'button'; a.innerHTML = '<b>+</b>New coupon'; a.addEventListener('click', function(){ openRoom('coupons','new'); }); box.appendChild(a); }
}
$('sillyAdd').addEventListener('click', function(){ openRoom('silly','new'); });
function openTicket(k, i){ tkCur = k; var big = $('tkBig'); big.textContent = ''; big.appendChild(ticketEl(k, i, 'div')); $('tkUse').hidden = !!k.used; openModal('tkModal','tkClose'); }
$('tkUse').addEventListener('click', function(){
  var k = tkCur; if(!k) return; if(!CAN_WRITE){ toast('Only the two of you can use a coupon.'); return; }
  var t = $('tkBig').firstChild, now = Date.now();
  save('coupons', k.id, {used:true, usedAt:now}, true).then(function(ok){ if(!ok) return; $('tkUse').hidden = true; t.classList.add('used'); var s = stampEl({usedAt:now}); s.classList.add('in'); t.appendChild(s); });
});

// What should we do next
var spinning = false;
$('spinBtn').addEventListener('click', function(){
  var ideas = sorted(S.ideas).map(function(x){ return x.text; }).filter(Boolean), box = $('roulette'); if(!ideas.length || spinning) return; spinning = true;
  var steps = reduce ? 1 : 18, k = 0, pick = Math.floor(Math.random()*ideas.length); box.classList.add('spin');
  (function next(){ k++; box.textContent = ideas[(pick + k) % ideas.length]; if(k < steps){ setTimeout(next, 40 + k*k*1.6); } else { box.classList.remove('spin'); box.classList.add('landed'); setTimeout(function(){ box.classList.remove('landed'); }, 900); spinning = false; } })();
});

// Five hidden hearts
function heartBurst(x, y, n){
  if(reduce || !document.body.animate) return;
  for(var i=0;i<(n||8);i++){
    var h = document.createElementNS('http://www.w3.org/2000/svg','svg'); h.setAttribute('viewBox','0 0 24 24'); h.setAttribute('class','hb2');
    h.innerHTML = '<use href="#i-heart"/>'; h.style.left = x + 'px'; h.style.top = y + 'px'; document.body.appendChild(h);
    var a = Math.random()*Math.PI*2, d = 45 + Math.random()*95;
    var anim = h.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:1},{transform:'translate(calc(-50% + '+(Math.cos(a)*d).toFixed(0)+'px), calc(-50% + '+(Math.sin(a)*d).toFixed(0)+'px)) scale(1.15) rotate('+((Math.random()*90-45)|0)+'deg)',opacity:0}], {duration:750+Math.random()*500, easing:'ease-out'});
    anim.onfinish = function(){ h.remove(); };
  }
}
var found = ls('aayushya_hearts') || [];
function renderHunt(pop){
  var row = $('heartRow'); row.textContent = '';
  for(var i=1;i<=5;i++){ var on = found.indexOf(String(i)) > -1, s = document.createElementNS('http://www.w3.org/2000/svg','svg'); s.setAttribute('viewBox','0 0 24 24'); s.setAttribute('class', 'hslot' + (on ? ' on' : '') + (pop === String(i) ? ' pop' : '')); s.innerHTML = '<use href="#i-heart"/>'; row.appendChild(s); }
  row.setAttribute('aria-label', found.length + ' of 5 hearts found');
  $('secretBtn').hidden = found.length < 5; $('heartHint').hidden = found.length >= 5;
  document.querySelectorAll('.hh').forEach(function(h){ h.classList.toggle('found', found.indexOf(h.dataset.h) > -1); });
}
function openSecret(){ var b = $('smBody'); b.textContent = ''; b.appendChild(words(S.cfg.secret, 'Write the secret in the Private room, under Dates and words.')); openModal('secretModal','smClose'); }
$('secretBtn').addEventListener('click', openSecret);
document.querySelectorAll('.hh').forEach(function(h){ h.addEventListener('click', function(e){
  if(found.indexOf(h.dataset.h) === -1){ found.push(h.dataset.h); ls('aayushya_hearts', found); renderHunt(h.dataset.h); heartBurst(e.clientX, e.clientY, found.length === 5 ? 22 : 8); toast(found.length < 5 ? 'You found a heart. ' + (5 - found.length) + ' to go.' : 'All five found.'); if(found.length === 5) setTimeout(openSecret, 900); }
}); });
renderHunt();

// Hint: take you to the section holding the next heart and make it glow for a moment
$('heartHint').addEventListener('click', function(){
  var next = ['1','2','3','4','5'].filter(function(id){ return found.indexOf(id) === -1; })[0];
  if(!next){ toast('You found them all.'); return; }
  var h = document.querySelector('.hh[data-h="' + next + '"]'); if(!h) return;
  var sec = h.closest('section'), title = sec && sec.querySelector('h2') ? sec.querySelector('h2').textContent.trim().replace(/[.\s]+$/, '') : '';
  if(sec && sec.scrollIntoView) sec.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block:'center'});
  h.classList.add('hint'); toast('Look in: ' + (title || 'the page') + '.');
  setTimeout(function(){ h.classList.remove('hint'); }, 3500);
});

// Catch the hearts: a small 20-second game, no data or login needed
var catchTimer = null, catchSpawn = null, catchScore = 0, catchLeft = 0, catchRunning = false;
function catchBest(){ return Number(ls('aayushya_catch_best') || 0); }
function showCatchBest(){ $('catchBest').textContent = 'Best: ' + catchBest(); }
function spawnHeart(){
  var a = $('catchArea'), s = document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.setAttribute('viewBox','0 0 24 24'); s.setAttribute('class','cath'); s.innerHTML = '<use href="#i-heart"/>';
  s.style.left = (8 + Math.random()*Math.max(1, a.clientWidth - 60)) + 'px';
  s.style.top = (8 + Math.random()*Math.max(1, a.clientHeight - 60)) + 'px';
  s.addEventListener('click', function(){
    if(!catchRunning) return; catchScore++; $('catchScore').textContent = catchScore;
    if(reduce || !s.animate){ s.remove(); return; }
    s.style.pointerEvents = 'none';
    s.animate([{transform:'scale(1)',opacity:1},{transform:'scale(1.8)',opacity:0}], {duration:300, easing:'ease-out'}).onfinish = function(){ s.remove(); };
  });
  a.appendChild(s);
  setTimeout(function(){ if(s.parentNode) s.remove(); }, 1200);
}
function startCatch(){
  if(catchRunning) return; catchRunning = true; catchScore = 0; catchLeft = 20;
  $('catchScore').textContent = '0'; $('catchMsg').textContent = 'Go!'; $('catchStart').textContent = 'Playing…';
  catchSpawn = setInterval(spawnHeart, 420); spawnHeart();
  catchTimer = setInterval(function(){
    catchLeft--; $('catchMsg').textContent = catchLeft + 's left';
    if(catchLeft <= 0){
      clearInterval(catchTimer); clearInterval(catchSpawn); catchRunning = false;
      var prev = catchBest(); if(catchScore > prev) ls('aayushya_catch_best', catchScore);
      var word = catchScore === 1 ? ' heart' : ' hearts';
      $('catchStart').textContent = 'Play again'; $('catchMsg').textContent = catchScore + word + ' caught!'; showCatchBest();
      toast(catchScore > prev ? 'New best: ' + catchScore + '!' : 'You caught ' + catchScore + word + '.');
    }
  }, 1000);
}
$('catchStart').addEventListener('click', startCatch); showCatchBest();
