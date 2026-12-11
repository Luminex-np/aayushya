'use strict';
/* ================= Birthday letter: slow writing, pauses for gifts, scratch surprises ================= */
var bdLetter = null, bdParts = [], bdTyping = false, bdTimer = null, bdPart = 0, bdChar = 0;
var bdPranked = false, bdSlide = 0, bdAudios = [], bdHearts = null;
function bdShow(id, on){ var e = $(id); if(e) e.hidden = !on; }
function bdCleanup(){
  bdTyping = false; clearTimeout(bdTimer);
  bdAudios.forEach(function(a){ try{ a.pause(); }catch(e){} }); bdAudios = [];
  if(bdHearts){ clearInterval(bdHearts); bdHearts = null; }
  $('bdHearts').textContent = '';
}
function bdGiftBox(kind){
  var b = el('button','bd-giftbox'); b.type = 'button';
  b.appendChild(el('span','bd-gift-ribbon','🎁'));
  b.appendChild(el('span','bd-gift-text', kind === 'first' ? 'Open your gift' : 'One last gift for you'));
  b.addEventListener('click', function(){ if(kind === 'first' && !bdPranked) bdPrank(b); else bdFinalGift(b); });
  return b;
}
function bdTypeFrom(start){
  bdPart = start; bdChar = 0; bdTyping = true;
  var p = el('p'); $('bdBody').appendChild(p);
  (function step(){
    if(!bdTyping) return;
    var chars = Array.from(bdParts[bdPart] || '');
    if(bdChar < chars.length){
      var ch = chars[bdChar++]; p.textContent += ch;
      $('bdPaper').scrollTop = $('bdPaper').scrollHeight;
      var d = 40 + Math.random()*30;
      if(/[.,!?…]/.test(ch)) d += 220 + Math.random()*160;
      else if(ch === ' ') d += 15;
      else if(ch === '\n') d += 150;
      bdTimer = setTimeout(step, d); return;
    }
    bdPart++;
    if(bdPart === 3){ bdTyping = false; $('bdBody').appendChild(bdGiftBox('first')); $('bdPaper').scrollTop = $('bdPaper').scrollHeight; return; }
    if(bdPart >= bdParts.length){ bdTyping = false; bdAddFinalGift(); return; }
    p = el('p'); $('bdBody').appendChild(p); bdChar = 0;
    $('bdPaper').scrollTop = $('bdPaper').scrollHeight;
    bdTimer = setTimeout(step, 600 + Math.random()*300);
  })();
}
function bdAddFinalGift(){
  $('bdBody').appendChild(el('p','bd-cont','Lah aba chai gift heram hai kuchuri 😘'));
  $('bdBody').appendChild(bdGiftBox('final'));
  $('bdPaper').scrollTop = $('bdPaper').scrollHeight;
}
function bdType(){
  bdParts = String(bdLetter.body || '').split(/\n\s*\n/).map(function(s){ return s.trim(); }).filter(Boolean);
  if(!bdParts.length) bdParts = [''];
  $('bdBody').textContent = ''; $('bdPaper').scrollTop = 0;
  bdShow('bdSkip', true); bdTypeFrom(0);
}
function bdSkip(){
  bdTyping = false; clearTimeout(bdTimer); $('bdBody').textContent = '';
  bdParts.forEach(function(t, i){ $('bdBody').appendChild(el('p', null, t)); if(i === 2) $('bdBody').appendChild(bdGiftBox('first')); });
  bdAddFinalGift(); bdShow('bdSkip', false);
}
function drumRoll(){
  try{
    var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return;
    var ac = new AC(), dur = 1.6, len = Math.floor(ac.sampleRate*dur), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for(var i=0;i<len;i++) d[i] = (Math.random()*2-1) * (.25 + .75*i/len);
    var src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buf; f.type = 'lowpass'; f.frequency.setValueAtTime(700, ac.currentTime); f.frequency.exponentialRampToValueAtTime(3200, ac.currentTime+dur);
    g.gain.setValueAtTime(.0001, ac.currentTime); g.gain.exponentialRampToValueAtTime(.18, ac.currentTime+.25); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime+dur);
    src.connect(f); f.connect(g); g.connect(ac.destination); src.start();
    for(var k=0;k<8;k++){
      var t = ac.currentTime + k*.19, o = ac.createOscillator(), og = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(45, t+.17);
      og.gain.setValueAtTime(.14, t); og.gain.exponentialRampToValueAtTime(.001, t+.18);
      o.connect(og); og.connect(ac.destination); o.start(t); o.stop(t+.2);
    }
  }catch(e){}
}
function bdDrumOverlay(){
  var roll = el('div','dr-roll','Drum roll please…'); document.body.appendChild(roll); drumRoll();
  return function(){ roll.remove(); };
}
function bdPrank(btn){
  btn.remove(); bdShow('bdLetterView', false);
  var done = bdDrumOverlay();
  setTimeout(function(){
    done(); bdShow('bdPrankView', true); bdPranked = true; ls('aayushya_bd_pranked', true);
  }, reduce ? 200 : 1650);
}
function bdBack(){
  bdShow('bdPrankView', false); bdShow('bdLetterView', true); bdTypeFrom(3);
}
function bdSlides(){
  var p = (bdLetter.photos || []).filter(Boolean);
  return [
    {id:p[0] || null, cap:'A little something just for you ♡', pop:''},
    {id:p[1] || null, cap:'The thing I have been planning…', pop:'You thought this much?? 🤣❤️'},
    {id:p[2] || null, cap:'And the best part is still coming.', pop:'Coming soon to your location... once this man arrives by your side. 🤭❤️'}
  ];
}
function bdRenderSlide(i){
  var s = bdSlides()[i], st = $('bdStage'); st.textContent = '';
  if(s.id) st.appendChild(frame(s.id, '4/3', s.cap));
  else {
    var ph = el('div','bd-ph'), art = el('div','bd-ph-art');
    art.innerHTML = '<svg viewBox="0 0 24 24"><use href="#i-' + (i === 1 ? 'moon' : 'heart') + '"/></svg>';
    ph.appendChild(art); ph.appendChild(el('p','bd-ph-msg', s.cap));
    ph.appendChild(el('small',null,'Add your real photo in Private room ♡')); st.appendChild(ph);
  }
  if(i === 0){ var hint = el('span','bd-hint','Swipe to see what is next →'); st.appendChild(hint); }
  var dots = $('bdDots'); dots.textContent = '';
  bdSlides().forEach(function(_, k){
    var d = el('i', k === i ? 'on' : ''); d.setAttribute('role','button'); d.setAttribute('aria-label','Surprise ' + (k+1));
    d.addEventListener('click', function(){ bdGo(k); }); dots.appendChild(d);
  });
  $('bdPrev').disabled = i === 0; $('bdNext').disabled = i === 2;
  if(s.pop){ $('bdPop').textContent = s.pop; bdShow('bdPop', true); } else bdShow('bdPop', false);
  if(i === 2) bdFinale(); else { bdShow('bdFinal', false); bdShow('bdReplay', false); }
}
function bdScratch(i){
  var st = $('bdStage'), cv = el('canvas','bd-scratch'), w = st.clientWidth || 400, h = st.clientHeight || 300;
  cv.width = w; cv.height = h; st.appendChild(cv);
  var ctx = cv.getContext('2d'); if(!ctx){ cv.remove(); return; }
  ctx.fillStyle = '#8e1616'; ctx.fillRect(0,0,w,h);
  ctx.fillStyle = '#ffe2b0'; ctx.font = 'italic 20px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(i === 0 ? 'Scratch to reveal our photo ♡' : 'Scratch for the last surprise ♡', w/2, h/2);
  var drawing = false;
  function pt(e){ var r = cv.getBoundingClientRect(); return {x:e.clientX-r.left, y:e.clientY-r.top}; }
  function sw(e){ if(!drawing) return; var p = pt(e); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(p.x,p.y,30,0,Math.PI*2); ctx.fill(); }
  function check(){
    var data = ctx.getImageData(0,0,w,h).data, clear = 0, total = 0;
    for(var k=3;k<data.length;k+=160){ total++; if(data[k] < 40) clear++; }
    if(total && clear/total > .42){ cv.remove(); if(i === 1) setTimeout(bdFinale, 300); }
  }
  cv.addEventListener('pointerdown', function(e){ drawing = true; try{ cv.setPointerCapture(e.pointerId); }catch(err){} sw(e); });
  cv.addEventListener('pointermove', function(e){ sw(e); check(); });
  cv.addEventListener('pointerup', function(){ drawing = false; check(); });
  cv.addEventListener('pointercancel', function(){ drawing = false; check(); });
}
function bdStageSlide(i, scratch){
  bdSlide = i; bdRenderSlide(i);
  if(scratch && !reduce){ var done = bdDrumOverlay(); setTimeout(function(){ done(); bdScratch(i); }, 1400); }
  else if(scratch) bdScratch(i);
}
function bdGo(i){
  if(i < 0 || i > 2) return;
  if(i > bdSlide && i <= 2) bdStageSlide(i, i <= 1);
  else bdStageSlide(i, false);
}
function bdFinalGift(btn){
  btn.remove(); bdShow('bdLetterView', false); bdShow('bdGiftView', true);
  bdStageSlide(0, true);
}
function bdFloatHearts(){
  $('bdHearts').textContent = ''; if(reduce) return;
  if(bdHearts) clearInterval(bdHearts);
  bdHearts = setInterval(function(){
    var h = el('span','bd-heart','♥'); h.style.left = (8 + Math.random()*84) + '%'; h.style.animationDelay = (Math.random()*.8) + 's';
    $('bdHearts').appendChild(h); setTimeout(function(){ h.remove(); }, 5000);
  }, 260);
}
function bdPlayAudio(path, next){
  if(!path){ if(next) next(); return; }
  var a = el('audio'); a.src = path; a.preload = 'auto'; bdAudios.push(a);
  a.addEventListener('ended', function(){ if(next) next(); });
  a.addEventListener('error', function(){ if(next) next(); });
  try{ var p = a.play(); if(p && p.catch) p.catch(function(){ if(next) next(); }); }
  catch(e){ if(next) next(); }
}
function bdFinale(){
  bdShow('bdFinal', true); bdShow('bdReplay', true); bdFloatHearts();
  bdPlayAudio(String(S.cfg.birthdayVoice || '').trim(), function(){ bdPlayAudio(String(S.cfg.birthdayTune || '').trim()); });
}
function openBirthday(l, env){
  if(isSealed(l, Date.now())){ toast('Sealed until ' + fmtLong.format(l.unlockAt) + '.'); return; }
  bdCleanup(); bdLetter = l; bdSlide = 0;
  $('bdPaper').classList.remove('opened');
  bdShow('bdLetterView', true); bdShow('bdPrankView', false); bdShow('bdGiftView', false); bdShow('bdSkip', true);
  bdShow('bdFinal', false); bdShow('bdReplay', false); $('bdBody').textContent = '';
  if(env && env.animate && !reduce) env.animate([{transform:'rotateY(0deg)'},{transform:'rotateY(-25deg)'}], {duration:600, easing:'ease-in-out'});
  if(!$('birthdayModal').classList.contains('open')) openModal('birthdayModal','bdClose', bdCleanup);
  setTimeout(function(){ $('bdPaper').classList.add('opened'); bdType(); }, reduce ? 0 : 650);
}
$('bdClose').addEventListener('click', function(){ closeModal('birthdayModal'); });
$('bdSkip').addEventListener('click', bdSkip);
$('bdBack').addEventListener('click', bdBack);
$('bdPrev').addEventListener('click', function(){ if(bdSlide > 0) bdGo(bdSlide-1); });
$('bdNext').addEventListener('click', function(){ if(bdSlide < 2) bdGo(bdSlide+1); });
$('bdReplay').addEventListener('click', function(){
  bdAudios.forEach(function(a){ try{ a.pause(); }catch(e){} }); bdAudios = [];
  bdShow('bdFinal', false); bdShow('bdReplay', false); bdSlide = 0; bdStageSlide(0, true);
});
swipeHandler($('bdStage'), function(){ if(!$('bdStage .bd-scratch') && bdSlide < 2) bdGo(bdSlide+1); }, function(){ if(!$('bdStage .bd-scratch') && bdSlide > 0) bdGo(bdSlide-1); });
