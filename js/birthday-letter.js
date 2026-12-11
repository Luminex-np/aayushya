'use strict';
/* ================= Birthday letter: typing, prank, gift slides and final audio ================= */
var bdLetter = null, bdTyping = false, bdTimer = null, bdPranked = false, bdSlide = 0, bdParts = [], bdPart = 0, bdChar = 0, bdAudios = [], bdHearts = null;
function bdShow(id, on){ var e = $(id); if(e) e.hidden = !on; }
function bdCleanup(){
  bdTyping = false; clearTimeout(bdTimer);
  bdAudios.forEach(function(a){ try{ a.pause(); }catch(e){} }); bdAudios = [];
  if(bdHearts){ clearInterval(bdHearts); bdHearts = null; }
  $('bdHearts').textContent = '';
}
function bdTypeDone(skip){
  bdTyping = false; clearTimeout(bdTimer); $('bdBody').classList.remove('typing');
  if(skip){
    $('bdBody').textContent = '';
    bdParts.forEach(function(t){ $('bdBody').appendChild(el('p', null, t)); });
  }
  bdShow('bdSkip', false); bdShow('bdActions', true);
}
function bdType(){
  bdParts = String(bdLetter.body || '').split(/\n\s*\n/).map(function(s){ return s.trim(); }).filter(Boolean);
  if(!bdParts.length) bdParts = [''];
  $('bdBody').textContent = ''; $('bdBody').classList.add('typing');
  bdPart = 0; bdChar = 0; bdTyping = true;
  var p = el('p'); $('bdBody').appendChild(p);
  (function step(){
    if(!bdTyping) return;
    var chars = Array.from(bdParts[bdPart] || '');
    if(bdChar < chars.length){
      var ch = chars[bdChar++]; p.textContent += ch;
      $('bdPaper').scrollTop = $('bdPaper').scrollHeight;
      var delay = 18 + Math.random()*16;
      if(/[.,!?…]/.test(ch)) delay += 130 + Math.random()*110;
      else if(ch === ' ') delay += 8;
      else if(ch === '\n') delay += 90;
      bdTimer = setTimeout(step, delay); return;
    }
    bdPart++;
    if(bdPart >= bdParts.length){ bdTypeDone(false); return; }
    p = el('p'); $('bdBody').appendChild(p); bdChar = 0;
    $('bdPaper').scrollTop = $('bdPaper').scrollHeight;
    bdTimer = setTimeout(step, 420 + Math.random()*180);
  })();
}
function drumRoll(){
  try{
    var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return;
    var ac = new AC(), dur = 1.5, len = Math.floor(ac.sampleRate*dur), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for(var i=0;i<len;i++) d[i] = (Math.random()*2-1) * (.25 + .75*i/len);
    var src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buf; f.type = 'lowpass'; f.frequency.setValueAtTime(700, ac.currentTime); f.frequency.exponentialRampToValueAtTime(3200, ac.currentTime+dur);
    g.gain.setValueAtTime(.0001, ac.currentTime); g.gain.exponentialRampToValueAtTime(.18, ac.currentTime+.25); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime+dur);
    src.connect(f); f.connect(g); g.connect(ac.destination); src.start();
    for(var k=0;k<7;k++){
      var t = ac.currentTime + k*.19, o = ac.createOscillator(), og = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(45, t+.17);
      og.gain.setValueAtTime(.14, t); og.gain.exponentialRampToValueAtTime(.001, t+.18);
      o.connect(og); og.connect(ac.destination); o.start(t); o.stop(t+.2);
    }
  }catch(e){}
}
function bdPrank(){
  bdShow('bdActions', false);
  var roll = el('div','dr-roll', 'Drum roll please…'); document.body.appendChild(roll);
  drumRoll();
  setTimeout(function(){
    roll.remove(); bdShow('bdLetterView', false); bdShow('bdPrankView', true);
    bdPranked = true; ls('aayushya_bd_pranked', true);
  }, reduce ? 200 : 1600);
}
function bdSlides(){
  var p = (bdLetter.photos || []).filter(Boolean);
  return [
    {id:p[0] || null, cap:'A little something just for you ♡', pop:''},
    {id:p[1] || null, cap:'The thing I have been planning…', pop:'You thought this much?? 🤣❤️'},
    {id:p[2] || null, cap:'And the best part is still coming.', pop:'Coming soon to your location... once this man arrives by your side. 🤭❤️'}
  ];
}
function bdStageSlide(){
  var s = bdSlides()[bdSlide], st = $('bdStage'); st.textContent = '';
  if(s.id) st.appendChild(frame(s.id, '4/3', s.cap));
  else {
    var ph = el('div','bd-ph'), art = el('div','bd-ph-art');
    art.innerHTML = '<svg viewBox="0 0 24 24"><use href="#i-' + (bdSlide === 1 ? 'moon' : 'heart') + '"/></svg>';
    ph.appendChild(art); ph.appendChild(el('p','bd-ph-msg', s.cap));
    ph.appendChild(el('small',null,'Add your real photo in Private room ♡')); st.appendChild(ph);
  }
  if(bdSlide === 0){ var hint = el('span','bd-hint','Swipe to see what is next →'); st.appendChild(hint); }
  if(!reduce && st.animate) st.animate([{opacity:.25,transform:'translateX(18px)'},{opacity:1,transform:'none'}], {duration:450,easing:'ease-out'});
  var dots = $('bdDots'); dots.textContent = '';
  bdSlides().forEach(function(_, k){
    var d = el('i', k === bdSlide ? 'on' : ''); d.setAttribute('role','button'); d.setAttribute('aria-label','Surprise ' + (k+1));
    d.addEventListener('click', function(){ bdSlide = k; bdStageSlide(); }); dots.appendChild(d);
  });
  $('bdPrev').disabled = bdSlide === 0; $('bdNext').disabled = bdSlide === 2;
  if(s.pop){ $('bdPop').textContent = s.pop; bdShow('bdPop', true); } else bdShow('bdPop', false);
  if(bdSlide === 2) bdFinale(); else { bdShow('bdFinal', false); bdShow('bdReplay', false); }
}
function bdFloatHearts(){
  $('bdHearts').textContent = '';
  if(reduce) return;
  bdHearts = setInterval(function(){
    var h = el('span','bd-heart','♥');
    h.style.left = (8 + Math.random()*84) + '%'; h.style.animationDelay = (Math.random()*.8) + 's';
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
function bdRealGift(){
  bdShow('bdLetterView', false); bdShow('bdContinue', false); bdShow('bdPrankView', false); bdShow('bdGiftView', true);
  bdSlide = 0; bdStageSlide();
}
function openBirthday(l, env){
  if(isSealed(l, Date.now())){ toast('Sealed until ' + fmtLong.format(l.unlockAt) + '.'); return; }
  bdCleanup(); bdLetter = l; bdSlide = 0; bdPranked = ls('aayushya_bd_pranked') === true;
  $('bdPaper').classList.remove('opened');
  bdShow('bdLetterView', true); bdShow('bdPrankView', false); bdShow('bdContinue', false); bdShow('bdGiftView', false);
  bdShow('bdActions', false); bdShow('bdSkip', true); bdShow('bdFinal', false); bdShow('bdReplay', false); $('bdBody').textContent = '';
  if(env && env.animate && !reduce) env.animate([{transform:'rotateY(0deg)'},{transform:'rotateY(-25deg)'}], {duration:600, easing:'ease-in-out'});
  if(!$('birthdayModal').classList.contains('open')) openModal('birthdayModal','bdClose', bdCleanup);
  setTimeout(function(){ $('bdPaper').classList.add('opened'); bdType(); }, reduce ? 0 : 650);
}
$('bdClose').addEventListener('click', function(){ closeModal('birthdayModal'); });
$('bdSkip').addEventListener('click', function(){ bdTypeDone(true); });
$('bdGift').addEventListener('click', function(){ if(bdPranked) bdRealGift(); else bdPrank(); });
$('bdBack').addEventListener('click', function(){ bdShow('bdPrankView', false); bdShow('bdLetterView', true); bdShow('bdContinue', true); bdShow('bdActions', true); });
$('bdPrev').addEventListener('click', function(){ if(bdSlide > 0){ bdSlide--; bdStageSlide(); } });
$('bdNext').addEventListener('click', function(){ if(bdSlide < 2){ bdSlide++; bdStageSlide(); } });
$('bdReplay').addEventListener('click', function(){ bdAudios.forEach(function(a){ try{ a.pause(); }catch(e){} }); bdAudios = []; bdShow('bdFinal', false); bdShow('bdReplay', false); bdSlide = 0; bdStageSlide(); });
swipeHandler($('bdStage'), function(){ if(bdSlide < 2){ bdSlide++; bdStageSlide(); } }, function(){ if(bdSlide > 0){ bdSlide--; bdStageSlide(); } });
